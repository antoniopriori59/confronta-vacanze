import {ensure,json,CHIAVI} from '../../_db.js';
import {controlla,tabella} from '../../_avvisi.js';
import {tabConteggi,giornoIt} from '../../_conteggi.js';
const enc=new TextEncoder();
async function token(pw){
  const key=await crypto.subtle.importKey('raw',enc.encode(pw),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const sig=await crypto.subtle.sign('HMAC',key,enc.encode('confronta-vacanze-admin'));
  return [...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
function cookie(req,name){const c=req.headers.get('cookie')||'';const m=c.match(new RegExp('(?:^|; )'+name+'=([^;]+)'));return m?m[1]:null}
function uguali(a,b){if(!a||!b||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
const ora=()=>new Date().toISOString();

export async function onRequest({request,env,params,waitUntil}){
  const path=(params.path||[]).join('/');
  if(!env.DB) return json({errore:'Database non collegato'},503);
  if(!env.ADMIN_PASSWORD) return json({errore:'Password amministratore non impostata'},503);
  await ensure(env.DB);
  const tk=await token(env.ADMIN_PASSWORD);

  if(path==='login' && request.method==='POST'){
    const b=await request.json().catch(()=>({}));
    if(!uguali(await token(String(b.password||'')),tk)) return json({errore:'Password errata'},401);
    return json({ok:true},200,{'set-cookie':`cv_admin=${tk}; Path=/; Max-Age=7776000; HttpOnly; Secure; SameSite=Strict`});
  }
  if(path==='logout') return json({ok:true},200,{'set-cookie':'cv_admin=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict'});
  if(!uguali(cookie(request,'cv_admin'),tk)) return json({errore:'Accesso richiesto'},401);

  if(path==='stato' && request.method==='GET'){
    const kv=(await env.DB.prepare("SELECT k,v,aggiornato FROM kv").all()).results;
    const reg=(await env.DB.prepare("SELECT ts,attivita,esito,nota FROM registro ORDER BY id DESC LIMIT 60").all()).results;
    const dati={},agg={};
    for(const r of kv){try{dati[r.k]=JSON.parse(r.v)}catch(e){};agg[r.k]=r.aggiornato}
    return json({dati,aggiornato:agg,registro:reg});
  }
  if(path==='salva' && request.method==='POST'){
    const b=await request.json().catch(()=>null);
    if(!b||typeof b!=='object') return json({errore:'Dati non validi'},400);
    const st=[],fatte=[];
    for(const k of CHIAVI){ if(b[k]!==undefined){ st.push(env.DB.prepare("INSERT INTO kv(k,v,aggiornato) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, aggiornato=excluded.aggiornato").bind(k,JSON.stringify(b[k]),ora())); fatte.push(k);} }
    const L=b._registro;
    if(L) st.push(env.DB.prepare("INSERT INTO registro(ts,attivita,esito,nota) VALUES(?,?,?,?)").bind(ora(),String(L.attivita||''),String(L.esito||''),String(L.nota||'')));
    else if(fatte.length) st.push(env.DB.prepare("INSERT INTO registro(ts,attivita,esito,nota) VALUES(?,?,?,?)").bind(ora(),'Modifica dal pannello','ok','Aggiornati: '+fatte.join(', ')));
    if(!st.length) return json({errore:'Niente da salvare'},400);
    await env.DB.batch(st);
    if(fatte.includes('PREZZI')||fatte.includes('CAL')) waitUntil(controlla(env).then(r=>env.DB.prepare("INSERT INTO registro(ts,attivita,esito,nota) VALUES(?,?,?,?)").bind(ora(),'Avvisi di prezzo','ok',`controllati ${r.controllati}, notifiche inviate ${r.inviati}${r.apns?'':' (notifiche Apple non ancora configurate)'}`).run()).catch(()=>{}));
    return json({ok:true,aggiornati:fatte});
  }
  if(path==='avvisi' && request.method==='GET'){
    await tabella(env.DB);
    const r=(await env.DB.prepare("SELECT meta,apt,COUNT(*) AS n FROM avvisi GROUP BY meta,apt ORDER BY n DESC").all()).results;
    const t=(await env.DB.prepare("SELECT COUNT(DISTINCT token) AS c FROM avvisi").first()).c;
    return json({utenti:t,per_meta:r});
  }
  if(path==='conteggi' && request.method==='GET'){
    await tabConteggi(env.DB);
    const gg=Math.min(Math.max(parseInt(new URL(request.url).searchParams.get('giorni'))||7,1),365);
    const dal=giornoIt(new Date(Date.now()-(gg-1)*864e5));
    const q=(s)=>env.DB.prepare(s).bind(dal).all().then(r=>r.results);
    const [voci,giorni,app]=await Promise.all([
      q("SELECT tipo,a,b,SUM(n) AS n FROM conteggi WHERE giorno>=? GROUP BY tipo,a,b ORDER BY n DESC LIMIT 1000"),
      q("SELECT giorno,tipo,SUM(n) AS n FROM conteggi WHERE giorno>=? GROUP BY giorno,tipo ORDER BY giorno"),
      q("SELECT tipo,app,SUM(n) AS n FROM conteggi WHERE giorno>=? GROUP BY tipo,app")
    ]);
    return json({dal,giorni:gg,voci,per_giorno:giorni,app});
  }
  if(path==='avvisi-controlla' && request.method==='POST'){
    return json(await controlla(env));
  }
  return json({errore:'Non trovato'},404);
}
