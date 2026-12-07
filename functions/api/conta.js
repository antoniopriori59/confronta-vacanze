import {json} from '../_db.js';
import {TIPI,tabConteggi,giornoIt} from '../_conteggi.js';
const pulisci=s=>String(s==null?'':s).replace(/[^\p{L}\p{N} .,'’()\/_-]/gu,'').replace(/\s+/g,' ').trim().slice(0,60);
export async function onRequestPost({request,env}){
  if(!env.DB) return new Response(null,{status:204});
  const b=await request.json().catch(()=>null);
  if(!b||!TIPI.includes(b.t)) return json({errore:'Richiesta non valida'},400);
  const a=pulisci(b.a);
  if(!a) return json({errore:'Richiesta non valida'},400);
  await tabConteggi(env.DB);
  await env.DB.prepare("INSERT INTO conteggi(giorno,tipo,a,b,c,app,n) VALUES(?,?,?,?,?,?,1) ON CONFLICT(giorno,tipo,a,b,c,app) DO UPDATE SET n=n+1")
    .bind(giornoIt(),b.t,a,pulisci(b.b),pulisci(b.c),b.app?1:0).run();
  return new Response(null,{status:204,headers:{'cache-control':'no-store'}});
}
