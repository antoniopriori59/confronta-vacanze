// Meta più cercata: somma dei clic verso i tour operator (meta nel campo b) degli ultimi 30 giorni. Solo il nome della meta, nessun dato di chi visita.
import {json} from '../_db.js';
import {tabConteggi,giornoIt} from '../_conteggi.js';
export async function onRequestGet({env}){
  if(!env.DB) return json({meta:null},200,{'cache-control':'public, max-age=3600'});
  await tabConteggi(env.DB);
  const da=giornoIt(new Date(Date.now()-30*864e5));
  const r=await env.DB.prepare("SELECT b AS meta,SUM(n) AS n FROM conteggi WHERE tipo='clic' AND b<>'' AND giorno>=? GROUP BY b ORDER BY n DESC LIMIT 1").bind(da).first();
  return json({meta:r&&r.n>=3?r.meta:null},200,{'cache-control':'public, max-age=3600'});
}
