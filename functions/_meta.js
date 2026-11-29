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
const MESIL=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const cap=t=>String(t||'').charAt(0).toUpperCase()+String(t||'').slice(1);
export const pa=n=>(/^(Kenya|Tunisia|Messico|Repubblica Dominicana|Madagascar|Marocco|Egitto|Grecia|Spagna|Turchia|Oman|Giordania|Thailandia)$/.test(n)?'in ':/^(Maldive|Seychelles|Canarie|Baleari)$/.test(n)?'alle ':'a ')+n;
export function faqDati(m){
  if(!m||!Array.isArray(m.s)||!Array.isArray(m.tm)) return [];
  const id=m.s.map((v,i)=>v===3?MESIL[i]:null).filter(Boolean),bu=m.s.map((v,i)=>v===2?MESIL[i]:null).filter(Boolean);
  const mx=Math.max(...m.tm),mn=Math.min(...m.tm);
  const out=[{q:`Qual è il periodo migliore per andare ${pa(m.n)}?`,a:id.length?`I mesi ideali sono ${id.join(', ')}.${bu.length?' Buoni anche '+bu.join(', ')+'.':''}`:`Il periodo più favorevole è ${bu.join(', ')}.`},
    {q:`Che temperature ci sono ${pa(m.n)}?`,a:`Le temperature massime medie vanno da circa ${mn} °C a ${mx} °C: il mese più fresco è ${MESIL[m.tm.indexOf(mn)]}, il più caldo ${MESIL[m.tm.indexOf(mx)]}.`}];
  if(m.volo) out.push({q:`Quanto dura il volo dall'Italia per ${m.n}?`,a:cap(m.volo)+'.'});
  if(m.fuso) out.push({q:`Che differenza di fuso orario c'è con ${m.n}?`,a:cap(m.fuso)+" rispetto all'Italia."});
  if(m.doc) out.push({q:`Quali documenti servono per andare ${pa(m.n)}?`,a:`Per i cittadini italiani: ${m.doc}. Prima di partire verifica sempre le regole aggiornate su viaggiaresicuri.it.`});
  return out;
}
