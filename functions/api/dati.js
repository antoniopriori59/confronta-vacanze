import {ensure,json,CHIAVI} from '../_db.js';
export async function onRequestGet({env}){
  if(!env.DB) return json({},200);
  await ensure(env.DB);
  const {results}=await env.DB.prepare("SELECT k,v,aggiornato FROM kv").all();
  const out={};
  for(const r of results){ if(CHIAVI.includes(r.k)){ try{out[r.k]=JSON.parse(r.v)}catch(e){} } }
  return json(out,200,{'cache-control':'public, max-age=60'});
}
