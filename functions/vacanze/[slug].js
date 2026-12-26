import {slug,leggi,esc,faqDati,pa,linkMesi,combinazioni,STILE_MESI} from '../_meta.js';
import {sezioneConosci} from '../_conosci.js';
class Testo{constructor(t){this.t=t}element(e){e.setInnerContent(this.t)}}
const eur=p=>String(p).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+'\u00a0€';
class Attr{constructor(a,v){this.a=a;this.v=v}element(e){e.setAttribute(this.a,this.v)}}
export async function onRequestGet({request,env,params}){
  const {v:META}=await leggi(env,'META');
  const voci=Object.entries(META||{});
  const hit=voci.find(([k,m])=>slug(m.n)===params.slug);
  if(!hit) return Response.redirect(new URL('/',request.url).toString(),302);
  const [key,m]=hit;
  const [{v:CAL},{v:CALM},{v:PREZZI}]=await Promise.all([leggi(env,'CAL'),leggi(env,'CALM'),leggi(env,'PREZZI')]);
  // prezzo "da" come nelle schede della home: il più basso della rilevazione, a persona
  const ps=Object.values((PREZZI||{})[key]||{}).map(x=>+(x&&x.p)).filter(x=>x>0),da=ps.length?Math.round(Math.min(...ps)/2):0;
  const ok=combinazioni({[key]:m},CAL,CALM).map(x=>x.a);
  const lm=linkMesi(params.slug,m,ok,'');
  const blocco=lm?`${STILE_MESI}<section class="band mmese" id="mese"><div class="wrap">${lm}</div></section>`:'';
  const url='https://confrontavacanze.it/vacanze/'+params.slug;
  const titolo=da?`Vacanze ${m.n}: da ${eur(da)} a persona, 8 tour operator | Confronta Vacanze`:`Vacanze ${m.n}: le proposte di 8 tour operator | Confronta Vacanze`;
  const desc=`Confronta vacanze ${pa(m.n)}: volo e soggiorno di 8 tour operator da Roma e Milano${da?`, da ${eur(da)} a persona`:''}. Prezzi aggiornati ogni settimana, con il clima mese per mese, il meteo e i documenti.`;
  const intro=`Le proposte per ${m.n} di 8 tour operator: scegli aeroporto, data e persone e vai direttamente alle offerte. Ogni proposta è diversa per albergo e trattamento. Sotto trovi il clima mese per mese, il meteo e le informazioni utili.`;
  const base=await env.ASSETS.fetch(new URL('/',request.url));
  const out=new HTMLRewriter()
    .on('title',new Testo(titolo))
    .on('meta[name="description"]',new Attr('content',desc))
    .on('link[rel="canonical"]',new Attr('href',url))
    .on('meta[property="og:url"]',new Attr('content',url))
    .on('meta[property="og:title"]',new Attr('content',titolo))
    .on('meta[property="og:image:alt"]',new Attr('content',titolo))
    .on('meta[property="og:description"]',new Attr('content',desc))
    .on('meta[property="og:image"]',new Attr('content','https://confrontavacanze.it/og/'+params.slug+'.png?v=4'))
    .on('#t_tit',new Testo(`Confronta vacanze ${m.n}: le proposte di 8 tour operator`))
    .on('#t_intro',new Testo(intro))
    .on('main.band',{element(e){if(blocco)e.after(blocco,{html:true})}})
    .on('#mappa-casa',{element(e){e.remove()}})
    .on('head',{element(e){e.append(`<script>window.CV_DEST=${JSON.stringify(key)}</script>`,{html:true});const f=faqDati(m);if(f.length)e.append(`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:f.map(x=>({'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:x.a}}))}).replace(/</g,'\\u003c')}</script>`,{html:true})}})
    .on('footer.foot',{element(e){const s=sezioneConosci(key,faqDati(m));if(s)e.before(s,{html:true})}})
    .transform(base);
  const h=new Headers(out.headers);h.set('content-type','text/html; charset=utf-8');h.set('cache-control','public, max-age=300');
  return new Response(out.body,{status:200,headers:h});
}
