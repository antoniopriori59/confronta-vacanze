import {json} from '../_db.js';
import {tabella} from '../_avvisi.js';
const tokOk=t=>typeof t==='string'&&/^[0-9a-fA-F]{32,200}$/.test(t);
export async function onRequestPost({request,env}){
  if(!env.DB) return json({errore:'Servizio non disponibile'},503);
  const b=await request.json().catch(()=>null);
  if(!b||!tokOk(b.token)) return json({errore:'Richiesta non valida'},400);
  await tabella(env.DB);
  if(b.azione==='elenco'){
    const r=(await env.DB.prepare("SELECT id,meta,apt,soglia FROM avvisi WHERE token=? ORDER BY id DESC").bind(b.token).all()).results;
    return json({avvisi:r});
  }
  if(b.azione==='elimina'){
    await env.DB.prepare("DELETE FROM avvisi WHERE id=? AND token=?").bind(Number(b.id)||0,b.token).run();
    return json({ok:true});
  }
  if(b.azione==='crea'){
    const meta=String(b.meta||'').slice(0,40),apt=String(b.apt||'').slice(0,5),soglia=Number(b.soglia);
    if(!/^[a-z0-9_-]+$/i.test(meta)||!/^[A-Z]{3}$/.test(apt)||!(soglia>=50&&soglia<=50000)) return json({errore:'Dati non validi'},400);
    const n=(await env.DB.prepare("SELECT COUNT(*) AS c FROM avvisi WHERE token=?").bind(b.token).first()).c;
    if(n>=20) return json({errore:'Hai già 20 avvisi: eliminane uno per aggiungerne altri.'},400);
    await env.DB.prepare("DELETE FROM avvisi WHERE token=? AND meta=? AND apt=?").bind(b.token,meta,apt).run();
    await env.DB.prepare("INSERT INTO avvisi(token,meta,apt,soglia,creato) VALUES(?,?,?,?,?)").bind(b.token,meta,apt,soglia,new Date().toISOString()).run();
    return json({ok:true});
  }
  return json({errore:'Azione sconosciuta'},400);
}
