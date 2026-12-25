import {json} from '../_db.js';
import {TIPI,tabConteggi,giornoIt} from '../_conteggi.js';
const pulisci=s=>String(s==null?'':s).replace(/[^\p{L}\p{N} .,'’()\/_-]/gu,'').replace(/\s+/g,' ').trim().slice(0,60);
// Nome leggibile per le provenienze dagli assistenti IA (es. claude.ai -> claude, chatgpt.com -> chatgpt)
const ORIGINI=[['claude','claude'],['anthropic','claude'],['chatgpt','chatgpt'],['openai','chatgpt'],['perplexity','perplexity'],['copilot','copilot']];
const origine=a=>{const x=a.toLowerCase();const n=ORIGINI.find(([s])=>x.includes(s));return n?n[1]:a;};
export async function onRequestPost({request,env}){
  if(!env.DB) return new Response(null,{status:204});
  const b=await request.json().catch(()=>null);
  if(!b||!TIPI.includes(b.t)) return json({errore:'Richiesta non valida'},400);
  const a=b.t==='arrivo'?origine(pulisci(b.a)):pulisci(b.a);
  if(!a) return json({errore:'Richiesta non valida'},400);
  await tabConteggi(env.DB);
  await env.DB.prepare("INSERT INTO conteggi(giorno,tipo,a,b,c,app,n) VALUES(?,?,?,?,?,?,1) ON CONFLICT(giorno,tipo,a,b,c,app) DO UPDATE SET n=n+1")
    .bind(giornoIt(),b.t,a,pulisci(b.b),pulisci(b.c),b.app?1:0).run();
  return new Response(null,{status:204,headers:{'cache-control':'no-store'}});
}
