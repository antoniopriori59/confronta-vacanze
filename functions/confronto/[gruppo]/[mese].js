import {slug,leggi,esc,MESI,APTS,combinazioni} from '../../_meta.js';
import {EXTRA} from '../../_guida.js';
import {GRUPPI} from '../../_gruppi.js';
import {paginaLeggera,faqLd} from '../../_leggera.js';
const am=x=>(/^a/.test(x)?'ad ':'a ')+x;
const n1=v=>String(v).replace('.',',');
const elenco=(a,c=' o ')=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+c+a[a.length-1];
const STILE=`<style>.conf .tw{overflow-x:auto;margin:10px 0 6px}.conf table{border-collapse:collapse;min-width:100%;font-size:15px}.conf th,.conf td{border-bottom:1px solid var(--line);padding:9px 8px;text-align:left;vertical-align:top}.conf thead th{font-size:16px;color:var(--ink)}.conf tbody th{font-size:13px;color:var(--mute);font-weight:600;white-space:nowrap}.conf td a{color:var(--lag);font-weight:600}.conf .ml{line-height:1.9}.conf .ml a{color:var(--lag);font-weight:600}.conf .ml span{font-weight:800;text-decoration:underline}.conf .cc2{display:none}.conf .cm{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--card);margin:0 0 10px}.conf .cm h3{margin:0 0 6px;font-size:19px}.conf .cm p{margin:0 0 4px;font-size:15px}.conf .cm a{color:var(--lag);font-weight:600}@media(max-width:600px){.conf .tw{display:none}.conf .cc2{display:block}}</style>`;
export async function onRequestGet({request,env,params}){
  const g=GRUPPI[params.gruppo],mese=String(params.mese||''),mi=MESI.indexOf(mese);
  if(!g||mi<0) return Response.redirect(new URL('/',request.url).toString(),302);
  const [{v:META},{v:CAL},{v:CALM}]=await Promise.all(['META','CAL','CALM'].map(k=>leggi(env,k)));
  const comb=combinazioni(META,CAL,CALM);
  const mete=g.k.filter(k=>META&&META[k]).map(k=>{const m=META[k],x=EXTRA[k]||{};return {k,m,sd:slug(m.n),aria:(m.tm||[])[mi],mare:(x.mare||[])[mi],luce:(x.luce||[])[mi],apt:comb.filter(c=>c.k===k).map(c=>c.a)}});
  if(mete.length<2) return Response.redirect(new URL('/',request.url).toString(),302);
  const nomi=mete.map(x=>x.m.n);
  const titolo=`${elenco(nomi)} ${am(mese)}? Clima, mare e volo a confronto | Confronta Vacanze`;
  const h1=`${elenco(nomi)} ${am(mese)}?`;
  const intro=`${g.n} ${am(mese)}: le temperature dell'aria e del mare, le ore di luce, il volo e i documenti di ${elenco(nomi,' e ')}, uno accanto all'altro. Poi guarda le proposte di 8 tour operator per la meta che preferisci.`;
  const desc=`${elenco(nomi)} ${am(mese)}: temperatura dell'aria e del mare, ore di luce, durata del volo, fuso orario e documenti a confronto, con le proposte di 8 tour operator.`;
  const url=`https://confrontavacanze.it/confronto/${params.gruppo}/${mese}`;
  const righe=[
    ['Aria (max media)',x=>x.aria!=null?x.aria+' °C':'–'],
    ['Mare',x=>x.mare!=null?n1(x.mare)+' °C':'–'],
    ['Ore di luce',x=>x.luce?n1(x.luce[2])+' h':'–'],
    ['Volo',x=>esc(x.m.volo||'–')],
    ['Fuso orario',x=>esc(x.m.fuso||'–')],
    ['Documenti',x=>esc(x.m.doc||'–')],
    ['Proposte',x=>[...x.apt.map(a=>`<a href="/vacanze/${x.sd}/${mese}-da-${a}">da ${APTS[a].cit}</a>`),`<a href="/vacanze/${x.sd}/guida">guida</a>`].join('<br>')]
  ];
  let b=`${STILE}<section class="band conf" id="confronto"><div class="wrap"><h2>${esc(g.n)} ${am(mese)}: le mete a confronto</h2><div class="tw"><table><thead><tr><th></th>${mete.map(x=>`<th>${esc(x.m.n)}</th>`).join('')}</tr></thead><tbody>${righe.map(([t,f])=>`<tr><th>${t}</th>${mete.map(x=>`<td>${f(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  b+=`<div class="cc2">${mete.map(x=>`<div class="cm"><h3>${esc(x.m.n)}</h3>${righe.map(([t,f])=>t==='Proposte'?`<p>${f(x).replace(/<br>/g,' · ')}</p>`:`<p><b>${t}:</b> ${f(x)}</p>`).join('')}</div>`).join('')}</div>`;
  b+=`<p class="ril">Valori medi indicativi del mese (fonti: normali climatiche ufficiali WMO 1991-2020 e climieviaggi.it). Documenti per i cittadini italiani: verifica sempre su viaggiaresicuri.it prima di partire.</p>`;
  b+=`<h2>Gli altri mesi</h2><p class="ml">${MESI.map(x=>x===mese?`<span aria-current="page">${x}</span>`:`<a href="/confronto/${params.gruppo}/${x}">${x}</a>`).join(' · ')}</p>`;
  const altri=Object.entries(GRUPPI).filter(([s])=>s!==params.gruppo);
  b+=`<h2>Altri confronti ${am(mese)}</h2><p class="ml">${altri.map(([s,o])=>`<a href="/confronto/${s}/${mese}">${esc(o.n)}</a>`).join(' · ')} · <a href="/dove-andare/${mese}">Dove andare al caldo ${am(mese)}</a></p></div></section>`;
  const faq=[];
  const conA=mete.filter(x=>x.aria!=null);if(conA.length){const mx=Math.max(...conA.map(x=>x.aria));faq.push({q:`Dove fa più caldo ${am(mese)} tra ${elenco(nomi)}?`,a:`${am(mese).charAt(0).toUpperCase()+am(mese).slice(1)} la temperatura massima media più alta è ${elenco(conA.filter(x=>x.aria===mx).map(x=>x.m.n),' e ')}, con circa ${mx} °C. ${conA.filter(x=>x.aria!==mx).map(x=>`${x.m.n}: ${x.aria} °C`).join('; ')}${conA.some(x=>x.aria!==mx)?'.':''}`})}
  const conM=mete.filter(x=>x.mare!=null);if(conM.length)faq.push({q:`Com'è la temperatura del mare ${am(mese)}?`,a:conM.map(x=>`${x.m.n}: ${n1(x.mare)} °C`).join('; ')+'.'});
  return paginaLeggera({request,env,titolo,desc,url,h1,intro,blocco:b,jsonld:faqLd(faq)});
}
