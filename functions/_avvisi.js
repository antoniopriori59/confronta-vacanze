// Avvisi di prezzo: tabella, controllo e invio delle notifiche Apple (APNs).
export async function tabella(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS avvisi (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL, meta TEXT NOT NULL, apt TEXT NOT NULL, soglia REAL NOT NULL, creato TEXT NOT NULL, ultimo_prezzo REAL, ultimo_invio TEXT)").run();
}
const lunedi=d=>{const x=new Date(d);x.setUTCHours(12,0,0,0);x.setUTCDate(x.getUTCDate()-((x.getUTCDay()+6)%7));return x.toISOString().slice(0,10)};
export function prezzoMinimo(dati,meta,apt){
  const oggi=lunedi(new Date());let min=Infinity;
  const cal=(((dati.CAL||{})[meta]||{})[apt])||{};
  for(const [w,ops] of Object.entries(cal)){ if(w<oggi) continue; for(const o of Object.values(ops||{})){ if(o&&o.p>0&&o.p<min) min=o.p } }
  const mesi=(((dati.CALM||{})[meta]||{})[apt])||{};const ora=new Date().toISOString().slice(0,7);
  for(const [m,ops] of Object.entries(mesi)){ if(m<ora) continue; for(const o of Object.values(ops||{})){ if(o&&o.p>0&&o.p<min) min=o.p } }
  if(apt==='MXP'){ for(const o of Object.values((dati.PREZZI||{})[meta]||{})){ if(o&&o.p>0&&o.p<min) min=o.p } }
  return isFinite(min)?min:null;
}
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64uTxt=t=>b64u(new TextEncoder().encode(t));
async function jwtApns(env){
  const pem=String(env.APNS_KEY).replace(/-----[^-]+-----/g,'').replace(/\s+/g,'');
  const der=Uint8Array.from(atob(pem),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('pkcs8',der,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const h=b64uTxt(JSON.stringify({alg:'ES256',kid:env.APNS_KEY_ID})), p=b64uTxt(JSON.stringify({iss:env.APNS_TEAM_ID,iat:Math.floor(Date.now()/1000)}));
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(h+'.'+p));
  return h+'.'+p+'.'+b64u(sig);
}
export const apnsPronto=env=>!!(env.APNS_KEY&&env.APNS_KEY_ID&&env.APNS_TEAM_ID&&env.APNS_TOPIC);
async function invia(env,jwt,token,titolo,testo,dati){
  const host=env.APNS_SANDBOX==='1'?'https://api.sandbox.push.apple.com':'https://api.push.apple.com';
  const r=await fetch(host+'/3/device/'+token,{method:'POST',headers:{authorization:'bearer '+jwt,'apns-topic':env.APNS_TOPIC,'apns-push-type':'alert','apns-priority':'10','content-type':'application/json'},
    body:JSON.stringify({aps:{alert:{title:titolo,body:testo},sound:'default'},...dati})});
  return r.status;
}
const eur=v=>'€ '+Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
export async function controlla(env){
  if(!env.DB) return {errore:'db'};
  await tabella(env.DB);
  const kv=(await env.DB.prepare("SELECT k,v FROM kv WHERE k IN ('META','PREZZI','CAL','CALM')").all()).results;
  const dati={};for(const r of kv){try{dati[r.k]=JSON.parse(r.v)}catch(e){}}
  const lista=(await env.DB.prepare("SELECT * FROM avvisi").all()).results;
  const APTN={MXP:'Milano Malpensa',FCO:'Roma Fiumicino',NAP:'Napoli'};
  let jwt=null,inviati=0,controllati=0,errori=0;const st=[];
  for(const a of lista){
    controllati++;
    const min=prezzoMinimo(dati,a.meta,a.apt);
    if(min==null||min>a.soglia) continue;
    if(a.ultimo_prezzo!=null&&min>=a.ultimo_prezzo) continue;
    if(!apnsPronto(env)) continue;
    jwt=jwt||await jwtApns(env);
    const m=(dati.META||{})[a.meta]||{n:a.meta};
    const s=await invia(env,jwt,a.token,`${m.n} da ${APTN[a.apt]||a.apt}`,`Prezzo sceso a ${eur(min/2)} a persona (2 adulti, 7 notti). Il tuo avviso era sotto ${eur(a.soglia/2)} a persona.`,{meta:a.meta,apt:a.apt});
    if(s===200){inviati++;st.push(env.DB.prepare("UPDATE avvisi SET ultimo_prezzo=?, ultimo_invio=? WHERE id=?").bind(min,new Date().toISOString(),a.id))}
    else if(s===400||s===410){st.push(env.DB.prepare("DELETE FROM avvisi WHERE token=?").bind(a.token))}
    else errori++;
  }
  if(st.length) await env.DB.batch(st);
  return {controllati,inviati,errori,apns:apnsPronto(env)};
}
