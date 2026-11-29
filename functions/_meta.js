import {ensure} from './_db.js';
export const slug=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export async function leggi(env,k){
  if(!env.DB) return {v:null,agg:null};
  await ensure(env.DB);
  const r=await env.DB.prepare("SELECT v,aggiornato FROM kv WHERE k=?").bind(k).first();
  if(!r) return {v:null,agg:null};
  try{return {v:JSON.parse(r.v),agg:r.aggiornato}}catch(e){return {v:null,agg:r.aggiornato}}
}
export const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
