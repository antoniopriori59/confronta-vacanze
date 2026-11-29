import {slug,leggi,esc,faqDati} from '../_meta.js';
class Testo{constructor(t){this.t=t}element(e){e.setInnerContent(this.t)}}
class Attr{constructor(a,v){this.a=a;this.v=v}element(e){e.setAttribute(this.a,this.v)}}
export async function onRequestGet({request,env,params}){
  const {v:META}=await leggi(env,'META');
  const voci=Object.entries(META||{});
  const hit=voci.find(([k,m])=>slug(m.n)===params.slug);
  if(!hit) return Response.redirect(new URL('/',request.url).toString(),302);
  const [key,m]=hit;
  const url='https://confrontavacanze.it/vacanze/'+params.slug;
  const titolo=`Vacanze ${m.n}: confronta i prezzi dei tour operator | Confronta Vacanze`;
  const desc=`Vacanze ${m.n}: confronta in una sola ricerca le proposte dei principali tour operator, con il prezzo più basso trovato, il periodo migliore per partire, meteo e documenti.`;
  const intro=`Confronta le proposte per ${m.n} dei principali tour operator: scegli aeroporto, data e persone e vai direttamente alle offerte disponibili. Sotto trovi anche il periodo migliore per partire, il meteo e le informazioni utili prima della partenza.`;
  const base=await env.ASSETS.fetch(new URL('/',request.url));
  const out=new HTMLRewriter()
    .on('title',new Testo(titolo))
    .on('meta[name="description"]',new Attr('content',desc))
    .on('link[rel="canonical"]',new Attr('href',url))
    .on('#t_tit',new Testo(`Vacanze ${m.n}: confronta i tour operator`))
    .on('#t_intro',new Testo(intro))
    .on('head',{element(e){e.append(`<script>window.CV_DEST=${JSON.stringify(key)}</script>`,{html:true});const f=faqDati(m);if(f.length)e.append(`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:f.map(x=>({'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:x.a}}))}).replace(/</g,'\\u003c')}</script>`,{html:true})}})
    .transform(base);
  const h=new Headers(out.headers);h.set('content-type','text/html; charset=utf-8');h.set('cache-control','public, max-age=300');
  return new Response(out.body,{status:200,headers:h});
}
