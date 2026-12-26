import {esc,pa,MESI,linkMesi,combinazioni,STILE_MESI,faqDati} from './_meta.js';
import {EXTRA,VALIGIA} from './_guida.js';
import {sezioneConosci} from './_conosci.js';
class Testo{constructor(t){this.t=t}element(e){e.setInnerContent(this.t)}}
class Attr{constructor(a,v){this.a=a;this.v=v}element(e){e.setAttribute(this.a,this.v)}}
const am=x=>(/^a/.test(x)?'ad ':'a ')+x;
const n1=v=>String(v).replace('.',',');
const elenco=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const mesiDi=(arr,v)=>{const l=arr.map((x,i)=>x===v?MESI[i]:null).filter(Boolean);return l.length>3?'':' ('+elenco(l)+')'};
export async function paginaGuida({request,env,key,m,sd,CAL,CALM}){
  const x=EXTRA[key]||{},tm=Array.isArray(m.tm)?m.tm:[],mare=x.mare||[],luce=x.luce||[];
  const ok=combinazioni({[key]:m},CAL,CALM).map(z=>z.a);
  const url=`https://confrontavacanze.it/vacanze/${sd}/guida`;
  const titolo=`${m.n}: quando andare, temperatura del mare, documenti e fuso orario | Confronta Vacanze`;
  const desc=`Quando andare ${pa(m.n)}: temperature dell'aria e del mare mese per mese, alba e tramonto, documenti per i cittadini italiani, fuso orario, moneta e cosa mettere in valigia.`;
  const h1=`${m.n}: quando andare, temperatura del mare e informazioni utili`;
  const intro=`Il clima ${pa(m.n)} mese per mese, con la temperatura dell'aria e del mare, alba e tramonto, i documenti per i cittadini italiani e le informazioni pratiche. Più sotto puoi cercare le proposte di 8 tour operator.`;
  let b=`${STILE_MESI}<style>.mmese table{border-collapse:collapse;width:100%;max-width:720px;font-size:15px;margin:10px 0}.mmese th,.mmese td{border-bottom:1px solid var(--line);padding:7px 5px;text-align:left;white-space:nowrap}.mmese td a{color:var(--lag);font-weight:600}@media(max-width:600px){.mmese table{font-size:13.5px}}.mmese th{font-size:13px;color:var(--mute);font-weight:600}#conosci,.season:has(#strip){display:none!important}</style><section class="band mmese" id="guida"><div class="wrap">`;
  b+=`<h2>Quando andare ${pa(m.n)}</h2>`;
  if(tm.length===12){const mx=Math.max(...tm),mn=Math.min(...tm);b+=`<p>Le temperature massime medie dell'aria vanno da circa ${mn} °C${mesiDi(tm,mn)} a ${mx} °C${mesiDi(tm,mx)}.`;
    if(mare.length===12){const sx=Math.max(...mare),sn=Math.min(...mare);b+=` Il mare va da circa ${n1(sn)} °C${mesiDi(mare,sn)} a ${n1(sx)} °C${mesiDi(mare,sx)}.`}
    b+=` Nella tabella trovi i valori mese per mese: scegli il periodo in base alle temperature che preferisci.</p>`}
  if(tm.length===12){
    b+=`<h3 class="csub">🌡️ Temperatura dell'aria e del mare mese per mese</h3><table><thead><tr><th>Mese</th><th>Aria</th>${mare.length===12?'<th>Mare</th>':''}${luce.length===12?'<th>Alba</th><th>Tramonto</th><th>Luce</th>':''}</tr></thead><tbody>`;
    b+=MESI.map((mm,i)=>`<tr><td>${ok.length?`<a href="/vacanze/${sd}/${mm}-da-${ok[0]}">${mm}</a>`:mm}</td><td>${tm[i]} °C</td>${mare.length===12?`<td>${n1(mare[i])} °C</td>`:''}${luce.length===12?`<td>${esc(luce[i][0])}</td><td>${esc(luce[i][1])}</td><td>${n1(luce[i][2])} h</td>`:''}</tr>`).join('');
    b+=`</tbody></table><p class="ril">Aria: temperatura massima media. Mare: temperatura media. Luce: ore di luce del giorno. Valori medi indicativi${x.ariaFonte?'. Fonte temperatura dell\'aria: '+esc(x.ariaFonte):''}${x.mareFonte?'. Fonte temperatura del mare: '+esc(x.mareFonte):''}. Alba e tramonto: orari indicativi a metà mese, ora locale.</p>`;
  }
  b+=`<h3 class="csub">🛂 Documenti per i cittadini italiani</h3><p>${m.doc?esc(m.doc.charAt(0).toUpperCase()+m.doc.slice(1))+'. ':''}Le regole possono cambiare: prima di partire verifica sempre documenti, vaccinazioni e avvisi di sicurezza sul sito della Farnesina, <a href="https://www.viaggiaresicuri.it/" rel="noopener">viaggiaresicuri.it</a>.</p>`;
  const f=[];if(m.fuso)f.push(`<li><b>Fuso orario rispetto all'Italia:</b> ${esc(m.fuso)}</li>`);if(m.volo)f.push(`<li><b>Volo dall'Italia:</b> ${esc(m.volo)}</li>`);
  for(const [t,v] of (x.info||[])) f.push(`<li><b>${esc(t)}:</b> ${esc(v)}</li>`);
  if(f.length) b+=`<h3 class="csub">🧳 Fuso orario e informazioni pratiche</h3><ul class="facts2">${f.join('')}</ul>`;
  const val=VALIGIA[key]||[];if(val.length) b+=`<h3 class="csub">🎒 Cosa mettere in valigia</h3><ul class="facts2">${val.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
  b+=linkMesi(sd,m,ok,'guida')+`<p class="mlink"><a href="/vacanze/${sd}">Le proposte per ${esc(m.n)}</a></p></div></section>`;
  const faq=faqDati(m);if(mare.length===12){const sx=Math.max(...mare),sn=Math.min(...mare);faq.splice(1,0,{q:`Com'è la temperatura del mare ${pa(m.n)}?`,a:`Il mare va da circa ${n1(sn)} °C${mesiDi(mare,sn)} a ${n1(sx)} °C${mesiDi(mare,sx)}.`})}
  const base=await env.ASSETS.fetch(new URL('/',request.url));
  const out=new HTMLRewriter()
    .on('title',new Testo(titolo))
    .on('meta[name="description"]',new Attr('content',desc))
    .on('link[rel="canonical"]',new Attr('href',url))
    .on('meta[property="og:url"]',new Attr('content',url))
    .on('meta[property="og:title"]',new Attr('content',titolo))
    .on('meta[property="og:image:alt"]',new Attr('content',titolo))
    .on('meta[property="og:description"]',new Attr('content',desc))
    .on('meta[property="og:image"]',new Attr('content','https://confrontavacanze.it/og/'+sd+'.png?v=4'))
    .on('#t_tit',new Testo(h1))
    .on('#t_intro',new Testo(intro))
    .on('header.hero',{element(e){e.after(b,{html:true})}})
    .on('head',{element(e){e.append(`<script>window.CV_DEST=${JSON.stringify(key)}</script>`,{html:true});e.append(`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(q=>({'@type':'Question',name:q.q,acceptedAnswer:{'@type':'Answer',text:q.a}}))}).replace(/</g,'\\u003c')}</script>`,{html:true})}})
    .on('footer.foot',{element(e){const s=sezioneConosci(key,faq);if(s)e.before(s,{html:true})}})
    .transform(base);
  const h=new Headers(out.headers);h.set('content-type','text/html; charset=utf-8');h.set('cache-control','public, max-age=300');
  return new Response(out.body,{status:200,headers:h});
}
