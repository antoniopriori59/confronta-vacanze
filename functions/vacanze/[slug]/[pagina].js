import {paginaGuida} from '../../_guidaPagina.js';
import {gruppoDi} from '../../_gruppi.js';
import {EXTRA} from '../../_guida.js';
import {slug,leggi,esc,pa,MESI,APTS,linkMesi,combinazioni,STILE_MESI,proposteMese} from '../../_meta.js';
class Testo{constructor(t){this.t=t}element(e){e.setInnerContent(this.t)}}
class Attr{constructor(a,v){this.a=a;this.v=v}element(e){e.setAttribute(this.a,this.v)}}
const eur=p=>{const [i,d]=(Number.isInteger(p)?String(p):p.toFixed(2)).split('.');return i.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(d?','+d:'')+'\u00a0€'};
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const am=x=>(/^a/.test(x)?'ad ':'a ')+x;
const pad=n=>String(n).padStart(2,'0');
export async function onRequestGet({request,env,params}){
  const home=()=>Response.redirect(new URL('/',request.url).toString(),302);
  if(params.pagina==='guida'){
    const [{v:META},{v:CAL},{v:CALM}]=await Promise.all(['META','CAL','CALM'].map(k=>leggi(env,k)));
    const hit=Object.entries(META||{}).find(([k,m])=>slug(m.n)===params.slug);
    if(!hit) return home();
    return paginaGuida({request,env,key:hit[0],m:hit[1],sd:params.slug,CAL,CALM});
  }
  const mt=/^([a-z]+)-da-(milano|roma)$/.exec(params.pagina||'');
  const mi=mt?MESI.indexOf(mt[1]):-1;
  if(mi<0) return home();
  const a=mt[2],A=APTS[a];
  const [{v:META},{v:CAL},{v:CALM},{v:RIL}]=await Promise.all(['META','CAL','CALM','RIL'].map(k=>leggi(env,k)));
  const hit=Object.entries(META||{}).find(([k,m])=>slug(m.n)===params.slug);
  if(!hit) return home();
  const [key,m]=hit,sd=params.slug;
  const ok=combinazioni({[key]:m},CAL,CALM).map(x=>x.a);
  if(!ok.includes(a)) return Response.redirect(new URL('/vacanze/'+sd,request.url).toString(),302);
  const mese=MESI[mi],oggi=new Date(),anno=oggi.getUTCFullYear()+(mi<oggi.getUTCMonth()?1:0),ym=`${anno}-${pad(mi+1)}`;
  // un esempio per tour operator: la prima partenza disponibile del mese
  const prop=proposteMese(key,A,mi,CAL,CALM,oggi);
  const ops=Object.keys(prop).sort((x,y)=>x.localeCompare(y,'it'));
  // prezzo "da": il più basso tra gli esempi mostrati nella pagina, a persona
  const da=ops.length?Math.round(Math.min(...ops.map(o=>prop[o].p))/2):0;
  const titolo=da?`${m.n} ${am(mese)} ${anno} da ${A.cit}: da ${eur(da)} a persona | Confronta Vacanze`:`${m.n} ${am(mese)} da ${A.cit}: le proposte di 8 tour operator | Confronta Vacanze`;
  const h1=`Confronta vacanze ${m.n} ${am(mese)} da ${A.cit}`;
  const desc=`Confronta vacanze ${pa(m.n)} ${am(mese)} con volo da ${A.n}: le proposte di 8 tour operator${da?`, da ${eur(da)} a persona`:''}. Prezzi aggiornati ogni settimana, con il clima di ${mese}, il volo e i documenti.`;
  const intro=`Le proposte di 8 tour operator per ${m.n} ${am(mese)}, con volo da ${A.n}: scegli data, notti e persone e vai direttamente alle offerte. Ogni proposta è diversa per albergo e trattamento. Più sotto trovi un esempio per ogni tour operator, il clima di ${mese} e le informazioni utili.`;
  const url=`https://confrontavacanze.it/vacanze/${sd}/${mese}-da-${a}`;
  const tm=Array.isArray(m.tm)?m.tm:null,prec=MESI[(mi+11)%12],succ=MESI[(mi+1)%12];
  const cond=((RIL&&RIL.cond)||'2 adulti, 7 notti, prezzo a persona').replace(/volo da [^,]+/,'volo da '+A.n).replace('prezzo totale','prezzo a persona');
  const quando=new Date(Date.UTC(anno,mi-6,1)),dalMese=MESI[quando.getUTCMonth()];
  let b=`${STILE_MESI}<section class="band mmese" id="mese"><div class="wrap"><h2>${esc(cap(m.n))} ${am(mese)} da ${esc(A.n)}</h2>`;
  if(ops.length){
    b+=`<h3 class="csub">🏝️ Un esempio per ogni tour operator</h3><ul class="prop">${ops.map(op=>{const x=prop[op];return `<li><b>${esc(op)}</b>${esc(x.h||'')}<br>${x.d?esc(x.d)+' · ':''}da ${eur(Math.round(x.p/2))} a persona</li>`}).join('')}</ul><p class="ril">Prezzi rilevati${(()=>{const r=ops.map(o=>prop[o].r).find(Boolean)||(RIL&&RIL.data);return r?(/^(8|11) /.test(r)?" l'":' il ')+esc(r):''})()} sui siti dei tour operator: ${esc(cond)}. Per ogni tour operator è indicata la prima partenza del mese: per le altre date e gli altri alberghi usa la ricerca qui sopra.</p>`;
  }else{
    const vicino=Date.UTC(anno,mi,1)<=Date.UTC(oggi.getUTCFullYear(),oggi.getUTCMonth()+6,oggi.getUTCDate());
    const alt=Object.entries(APTS).find(([x])=>x!==a&&ok.includes(x));
    if(vicino) b+=`<p>Per ${mese}, al momento, i tour operator non hanno proposte per ${esc(m.n)} con volo da ${esc(A.n)}.${alt?` Puoi vedere le partenze <a href="/vacanze/${sd}/${mese}-da-${alt[0]}">da ${esc(alt[1].n)}</a> o un altro mese qui sotto.`:' Puoi provare un altro mese qui sotto.'} I prezzi si aggiornano ogni settimana.</p>`;
    else b+=`<p>Le proposte per ${mese} vengono verificate circa 6 mesi prima della partenza: le trovi qui a partire da ${dalMese}; intanto i prezzi non ancora verificati sono disponibili sul sito del tour operator. Intanto puoi leggere il clima e le informazioni utili.</p>`;
  }
  b+=`<h3 class="csub">🌡️ Il clima ${am(mese)}</h3>`;
  // dati del mese: aria, mare, alba e tramonto (gli stessi delle guide), così ogni pagina mese ha i suoi numeri
  const X=EXTRA[key]||{},n1=v=>String(v).replace('.',','),mr=Array.isArray(X.mare)&&X.mare.length===12?X.mare[mi]:null,lu=Array.isArray(X.luce)&&X.luce.length===12?X.luce[mi]:null;
  const fonti=[X.ariaFonte?'aria: '+X.ariaFonte:'',mr!=null&&X.mareFonte?'mare: '+X.mareFonte:''].filter(Boolean).join('; ');
  if(tm||mr!=null||lu) b+=`<p>${tm?`${cap(am(mese))} la temperatura massima media dell'aria ${pa(m.n)} è di circa ${tm[mi]} °C (${am(prec)} ${tm[(mi+11)%12]} °C, ${am(succ)} ${tm[(mi+1)%12]} °C).`:''}${mr!=null?` Il mare è intorno ai ${n1(mr)} °C.`:''}${lu?` Il sole sorge verso le ${esc(lu[0])} e tramonta verso le ${esc(lu[1])}: circa ${n1(lu[2])} ore di luce.`:''}${fonti?` <span class="mute">Fonte ${esc(fonti)}.</span>`:''}</p>`;
  {const r=[];if(tm)r.push(`<li><b>Aria:</b> ${tm[mi]} °C</li>`);if(mr!=null)r.push(`<li><b>Mare:</b> ${n1(mr)} °C</li>`);if(lu)r.push(`<li><b>Alba e tramonto:</b> ${esc(lu[0])} – ${esc(lu[1])}</li>`);if(m.volo)r.push(`<li><b>Volo da ${esc(A.n)}:</b> ${esc(m.volo)}</li>`);
  if(r.length) b+=`<h3 class="csub">📅 ${cap(mese)} ${pa(m.n)} in breve</h3><ul class="facts2">${r.join('')}</ul>`;}
  const f=[];if(m.volo)f.push(`<li><b>Volo:</b> ${esc(m.volo)}</li>`);if(m.fuso)f.push(`<li><b>Fuso orario rispetto all'Italia:</b> ${esc(m.fuso)}</li>`);if(m.doc)f.push(`<li><b>Documenti per i cittadini italiani:</b> ${esc(m.doc)}. Prima di partire verifica sempre su viaggiaresicuri.it.</li>`);
  if(f.length) b+=`<h3 class="csub">🧳 Informazioni utili</h3><ul class="facts2">${f.join('')}</ul>`;
  const gr=gruppoDi(key);if(gr)b+=`<p class="mlink"><a href="/confronto/${gr[0]}/${mese}">${esc(gr[1].n)} ${am(mese)}: le mete a confronto</a></p>`;
  b+=`<p class="mlink"><a href="/dove-andare/${mese}">Dove andare al caldo ${am(mese)}: tutte le mete con le temperature</a></p>`+linkMesi(sd,m,ok,mese+'-'+a)+`<p class="mlink"><a href="/vacanze/${sd}">Tutte le informazioni su ${esc(m.n)}</a></p></div></section>`;
  // data di partenza preimpostata: la prima domenica del mese, se rientra nei prossimi 12 mesi (ricerca possibile fino a 12 mesi)
  let dt=new Date(Date.UTC(anno,mi,1));while(dt.getUTCDay()!==0)dt.setUTCDate(dt.getUTCDate()+1);
  const t0=new Date(Date.UTC(oggi.getUTCFullYear(),oggi.getUTCMonth(),oggi.getUTCDate()+1)),max=new Date(Date.UTC(oggi.getUTCFullYear(),oggi.getUTCMonth()+12,oggi.getUTCDate()));
  if(dt<t0){dt=new Date(t0);while(dt.getUTCDay()!==0)dt.setUTCDate(dt.getUTCDate()+1);if(dt.getUTCMonth()!==mi)dt=null}
  const data=dt&&dt<=max?dt.toISOString().slice(0,10):'';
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
    .on('#t_tit',new Testo(h1+': le proposte di 8 tour operator'))
    .on('#t_intro',new Testo(intro))
    .on('main.band',{element(e){e.after(b,{html:true})}})
    .on('#mappa-casa',{element(e){e.remove()}})
    .on('head',{element(e){if(!ops.length)e.append('<meta name="robots" content="noindex,follow">',{html:true});e.append(`<script>window.CV_DEST=${JSON.stringify(key)};window.CV_APT=${JSON.stringify(A.c)};window.CV_DATA=${JSON.stringify(data)}</script>`,{html:true});e.append(`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Confronta Vacanze',item:'https://confrontavacanze.it/'},{'@type':'ListItem',position:2,name:m.n,item:'https://confrontavacanze.it/vacanze/'+sd},{'@type':'ListItem',position:3,name:`${cap(mese)} da ${A.cit}`,item:url}]}).replace(/</g,'\\u003c')}</script>`,{html:true})}})
    .transform(base);
  const h=new Headers(out.headers);h.set('content-type','text/html; charset=utf-8');h.set('cache-control','public, max-age=300');
  return new Response(out.body,{status:200,headers:h});
}
