// Pagina "leggera": prende lo stile della home, tiene testata, piè di pagina e banner cookie, toglie ricerca e sezioni della home.
class Testo{constructor(t){this.t=t}element(e){e.setInnerContent(this.t)}}
class Attr{constructor(a,v){this.a=a;this.v=v}element(e){e.setAttribute(this.a,this.v)}}
const CONTA=`<script>(function(){var C=window.Capacitor,NATIVE=!!(C&&C.isNativePlatform&&C.isNativePlatform());
function conta(t,a,b,c){try{var d=JSON.stringify({t:t,a:a,b:b,c:c,app:NATIVE?1:0});if(!(navigator.sendBeacon&&navigator.sendBeacon('/api/conta',d)))fetch('/api/conta',{method:'POST',body:d,keepalive:true}).catch(function(){})}catch(e){}}
var r='';try{r=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
if(!/(^|\\.)confrontavacanze\\.it$/.test(r)){var u=new URLSearchParams(location.search),p=NATIVE?'app':(u.get('utm_source')||(u.has('fbclid')?'facebook':u.has('gclid')?'google':'')||r.replace(/^(www|m|l|lm)\\./,'')||'diretto').toLowerCase();
[['facebook','facebook'],['fb.','facebook'],['instagram','instagram'],['google','google'],['bing','bing']].some(function(x){if(p.indexOf(x[0])>=0){p=x[1];return true}});conta('arrivo',p,location.pathname,'')}
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="http"]');if(!a)return;var h;try{h=new URL(a.href).hostname}catch(_){return}if(/(^|\\.)confrontavacanze\\.it$/.test(h))return;
var card=a.closest('.cm'),t=card&&card.querySelector('h3');var host=h.replace(/^www\\./,'');if(/costacrociere|msccrociere/.test(host))conta('crociera',host,t?t.textContent.trim():'',location.pathname);else conta('clic',host,t?t.textContent.trim():'',location.pathname);
var B=NATIVE&&C.Plugins&&C.Plugins.Browser;if(B){e.preventDefault();B.open({url:a.href,presentationStyle:'fullscreen'}).catch(function(){window.open(a.href,'_blank')})}});})();</script>`;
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
    .on('body',{element(e){e.append(CONTA,{html:true})}})
    .on('head',{element(e){if(jsonld)e.append(`<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g,'\\u003c')}</script>`,{html:true})}});
  if(og) rw=rw.on('meta[property="og:image"]',new Attr('content',og));
  for(const s of via) rw=rw.on(s,{element(e){if(e.tagName==='script'&&e.getAttribute('id')==='consenso')return;e.remove()}});
  const out=rw.transform(base);
  const h=new Headers(out.headers);h.set('content-type','text/html; charset=utf-8');h.set('cache-control','public, max-age=300');
  return new Response(out.body,{status:200,headers:h});
}
export const faqLd=faq=>({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(q=>({'@type':'Question',name:q.q,acceptedAnswer:{'@type':'Answer',text:q.a}}))});
