// Pagina "leggera": prende lo stile della home, tiene testata, piè di pagina e banner cookie, toglie ricerca e sezioni della home.
class Testo{constructor(t){this.t=t}element(e){e.setInnerContent(this.t)}}
class Attr{constructor(a,v){this.a=a;this.v=v}element(e){e.setAttribute(this.a,this.v)}}
export async function paginaLeggera({request,env,titolo,desc,url,h1,intro,blocco,jsonld,og}){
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
    .on('header.hero',{element(e){e.after(blocco,{html:true})}})
    .on('head',{element(e){if(jsonld)e.append(`<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g,'\\u003c')}</script>`,{html:true})}});
  if(og) rw=rw.on('meta[property="og:image"]',new Attr('content',og));
  for(const s of via) rw=rw.on(s,{element(e){if(e.tagName==='script'&&e.getAttribute('id')==='consenso')return;e.remove()}});
  const out=rw.transform(base);
  const h=new Headers(out.headers);h.set('content-type','text/html; charset=utf-8');h.set('cache-control','public, max-age=300');
  return new Response(out.body,{status:200,headers:h});
}
export const faqLd=faq=>({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(q=>({'@type':'Question',name:q.q,acceptedAnswer:{'@type':'Answer',text:q.a}}))});
