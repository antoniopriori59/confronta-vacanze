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
  const mx=Math.max(...m.tm),mn=Math.min(...m.tm);
  const out=[{q:`Che temperature ci sono ${pa(m.n)}?`,a:`Le temperature massime medie vanno da circa ${mn} °C a ${mx} °C: il mese più fresco è ${MESIL[m.tm.indexOf(mn)]}, il più caldo ${MESIL[m.tm.indexOf(mx)]}.`}];
  if(m.volo) out.push({q:`Quanto dura il volo dall'Italia per ${m.n}?`,a:cap(m.volo)+'.'});
  if(m.fuso) out.push({q:`Che differenza di fuso orario c'è con ${m.n}?`,a:cap(m.fuso)+" rispetto all'Italia."});
  if(m.doc) out.push({q:`Quali documenti servono per andare ${pa(m.n)}?`,a:`Per i cittadini italiani: ${m.doc}. Prima di partire verifica sempre le regole aggiornate su viaggiaresicuri.it.`});
  return out;
}
export const MESI=MESIL;
export const APTS={milano:{c:'MXP',n:'Milano Malpensa',cit:'Milano'},roma:{c:'FCO',n:'Roma Fiumicino',cit:'Roma'}};
const haDati=(k,c,CAL,CALM)=>{const w=((CAL||{})[k]||{})[c]||{},m=((CALM||{})[k]||{})[c]||{};return Object.values(w).some(x=>x&&Object.keys(x).length)||Object.values(m).some(x=>x&&Object.keys(x).length)};
export function combinazioni(META,CAL,CALM){const out=[];for(const [k,m] of Object.entries(META||{}))for(const [a,A] of Object.entries(APTS))if(haDati(k,A.c,CAL,CALM)||(Array.isArray(m.ap)&&m.ap.includes(A.c)))out.push({k,m,a,A});return out}
export function linkMesi(sd,m,aptOk,attivo){
  const righe=Object.entries(APTS).filter(([a])=>aptOk.includes(a)).map(([a,A])=>`<p class="mlink"><b>Da ${A.cit}:</b> ${MESIL.map(x=>{const u=`/vacanze/${sd}/${x}-da-${a}`;return attivo===x+'-'+a?`<span aria-current="page">${x}</span>`:`<a href="${u}">${x}</a>`}).join(' · ')}</p>`).join('');
  return (righe?`<h3 class="csub">📅 ${esc(m.n)} mese per mese</h3>${righe}`:'')+(attivo==='guida'?'':`<p class="mlink"><a href="/vacanze/${sd}/guida">Quando andare ${pa(m.n)}: clima, temperatura del mare, documenti e fuso orario</a></p>`);
}
export const STILE_MESI=`<style>.mmese .mlink{line-height:1.9;margin:6px 0}.mmese .mlink a{color:var(--lag);font-weight:600}.mmese .mlink span{font-weight:800;text-decoration:underline}.mmese ul.prop{list-style:none;padding:0;margin:12px 0;display:grid;gap:10px}.mmese ul.prop li{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card)}.mmese ul.prop b{display:block}.mmese .facts2{display:grid;gap:6px;margin:8px 0 0;padding-left:18px}</style>`;

// Proposte di un mese per meta e aeroporto: una per tour operator (prima partenza del mese). Vuoto se il mese non ha ancora prezzi.
export function proposteMese(key,A,mi,CAL,CALM,oggi=new Date()){
  const pad=n=>String(n).padStart(2,'0'),mese=MESI[mi],anno=oggi.getUTCFullYear()+(mi<oggi.getUTCMonth()?1:0),ym=`${anno}-${pad(mi+1)}`;
  const sett=((CAL||{})[key]||{})[A.c]||{},prop={};
  const nelMese=x=>{const t=String(x.d||'').toLowerCase().match(new RegExp(MESI.join('|')));return !t||t[0]===mese};
  const prev=`${mi===0?anno-1:anno}-${pad(mi===0?12:mi)}`;
  for(const w of Object.keys(sett).sort()) if(w.slice(0,7)===ym||w.slice(0,7)===prev) for(const [op,x] of Object.entries(sett[w]||{})) if(x&&x.p&&!prop[op]&&nelMese(x)) prop[op]=x;
  const mm=(((CALM||{})[key]||{})[A.c]||{})[ym]||{};
  for(const [op,x] of Object.entries(mm)) if(x&&x.p&&!prop[op]&&nelMese(x)) prop[op]=x;
  return prop;
}
