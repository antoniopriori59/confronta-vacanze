import {slug,leggi,esc,MESI,APTS,combinazioni} from '../_meta.js';
import {EXTRA} from '../_guida.js';
class Testo{constructor(t){this.t=t}element(e){e.setInnerContent(this.t)}}
class Attr{constructor(a,v){this.a=a;this.v=v}element(e){e.setAttribute(this.a,this.v)}}
const am=x=>(/^a/.test(x)?'ad ':'a ')+x;
const n1=v=>String(v).replace('.',',');
const elenco=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const STILE=`<style>.caldo .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin:12px 0 26px}.caldo .cm{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--card)}.caldo .cm h3{margin:0 0 6px;font-size:19px}.caldo .cm .t{font-size:15px;margin:0 0 4px}.caldo .cm .v{font-size:14px;color:var(--mute);margin:0 0 8px}.caldo .cm a{color:var(--lag);font-weight:600}.caldo .cm p:last-child{margin:0;font-size:15px}@media(max-width:600px){.caldo .cg{gap:10px}.caldo .cm{padding:12px 14px}}.caldo .ml{line-height:1.9}.caldo .ml a{color:var(--lag);font-weight:600}.caldo .ml span{font-weight:800;text-decoration:underline}</style>`;
export async function onRequestGet({request,env,params}){
  const mese=String(params.mese||''),mi=MESI.indexOf(mese);
  if(mi<0) return Response.redirect(new URL('/',request.url).toString(),302);
  const [{v:META},{v:CAL},{v:CALM}]=await Promise.all(['META','CAL','CALM'].map(k=>leggi(env,k)));
  const comb=combinazioni(META,CAL,CALM);
  const mete=Object.entries(META||{}).filter(([k,m])=>Array.isArray(m.tm)&&m.tm.length===12).map(([k,m])=>({k,m,sd:slug(m.n),aria:m.tm[mi],mare:((EXTRA[k]||{}).mare||[])[mi],apt:comb.filter(c=>c.k===k).map(c=>c.a)}));
  mete.sort((a,b)=>b.aria-a.aria||(b.mare||0)-(a.mare||0)||a.m.n.localeCompare(b.m.n,'it'));
  const gruppi=[['Più di 28 °C',x=>x.aria>28],['Tra 24 e 28 °C',x=>x.aria>=24&&x.aria<=28],['Sotto 24 °C',x=>x.aria<24]];
  const scheda=x=>`<div class="cm"><h3>${esc(x.m.n)}</h3><p class="t">🌡️ Aria ${x.aria} °C${x.mare!=null?` · 🌊 Mare ${n1(x.mare)} °C`:''}</p>${x.m.volo?`<p class="v">✈️ ${esc(x.m.volo)}</p>`:''}<p>${x.apt.map(a=>`<a href="/vacanze/${x.sd}/${mese}-da-${a}">Proposte da ${APTS[a].cit}</a>`).join(' · ')}${x.apt.length?' · ':''}<a href="/vacanze/${x.sd}/guida">Guida</a></p></div>`;
  const caldi=mete.filter(gruppi[0][1]).map(x=>x.m.n);
  const titolo=`Dove andare al caldo ${am(mese)}: mete di mare e temperature | Confronta Vacanze`;
  const h1=`Dove andare al caldo ${am(mese)}`;
  const intro=`Le mete di mare di Confronta Vacanze, con volo da Milano e Roma, e le loro temperature ${am(mese)}: aria e mare. Scegli in base al caldo che cerchi e alla durata del volo, poi guarda le proposte di 6 tour operator.`;
  const desc=`Dove andare al caldo ${am(mese)}: le temperature dell'aria e del mare di ${mete.length} mete di mare con volo da Milano e Roma, la durata del volo e le proposte di 6 tour operator.`;
  const url=`https://confrontavacanze.it/dove-andare/${mese}`;
  let b=`${STILE}<section class="band caldo" id="caldo"><div class="wrap">`;
  for(const [t,f] of gruppi){const l=mete.filter(f);if(l.length)b+=`<h2>${t}</h2><div class="cg">${l.map(scheda).join('')}</div>`}
  b+=`<p class="ril">Aria: temperatura massima media del mese. Mare: temperatura media del mese. Valori indicativi.</p>`;
  b+=`<h2>Gli altri mesi</h2><p class="ml">${MESI.map(x=>x===mese?`<span aria-current="page">${x}</span>`:`<a href="/dove-andare/${x}">${x}</a>`).join(' · ')}</p></div></section>`;
  const faq=[{q:`Dove fa caldo ${am(mese)}?`,a:caldi.length?`Tra le mete di mare con volo da Milano e Roma, ${am(mese)} superano i 28 °C di massima: ${elenco(caldi)}.`:`${am(mese).charAt(0).toUpperCase()+am(mese).slice(1)} nessuna delle mete di Confronta Vacanze supera i 28 °C di massima.`}];
  const base=await env.ASSETS.fetch(new URL('/',request.url));
  const via=['nav.modi','#f','#voce','#copert','#hmap','body > div.trust','body > section','body > main','body > script','header script'];
  let rw=new HTMLRewriter()
    .on('title',new Testo(titolo))
    .on('meta[name="description"]',new Attr('content',desc))
    .on('link[rel="canonical"]',new Attr('href',url))
    .on('meta[property="og:url"]',new Attr('content',url))
    .on('meta[property="og:title"]',new Attr('content',titolo))
    .on('meta[property="og:image:alt"]',new Attr('content',titolo))
    .on('meta[property="og:description"]',new Attr('content',desc))
    .on('#t_tit',new Testo(h1))
    .on('#t_intro',new Testo(intro))
    .on('#backhome',{element(e){e.removeAttribute('hidden')}})
    .on('header.hero',{element(e){e.after(b,{html:true})}})
    .on('head',{element(e){e.append(`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(q=>({'@type':'Question',name:q.q,acceptedAnswer:{'@type':'Answer',text:q.a}}))}).replace(/</g,'\\u003c')}</script>`,{html:true})}});
  for(const s of via) rw=rw.on(s,{element(e){if(e.tagName==='script'&&e.getAttribute('id')==='consenso')return;e.remove()}});
  const out=rw.transform(base);
  const h=new Headers(out.headers);h.set('content-type','text/html; charset=utf-8');h.set('cache-control','public, max-age=300');
  return new Response(out.body,{status:200,headers:h});
}
