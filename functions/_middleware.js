// Dentro l'app iPhone (riconosciuta dal nome del browser "ConfrontaVacanzeApp") le pagine
// arrivano senza pubblicità (AdSense), senza Google Analytics e senza banner dei cookie:
// l'app non traccia gli utenti. Il sito per i browser resta com'è.
class Togli{element(e){e.remove()}}
export async function onRequest({request,next}){
  const res=await next();
  const ua=request.headers.get('user-agent')||'';
  if(!/ConfrontaVacanzeApp/.test(ua))return res;
  const ct=res.headers.get('content-type')||'';
  if(!ct.includes('text/html'))return res;
  const out=new HTMLRewriter()
    .on('script[src*="googlesyndication"]',new Togli())
    .on('script[src*="googletagmanager"]',new Togli())
    .on('script#consenso',new Togli())
    .on('#cc',new Togli())
    .transform(res);
  const h=new Headers(out.headers);h.set('Cache-Control','private, no-store');h.append('Vary','User-Agent');
  return new Response(out.body,{status:out.status,statusText:out.statusText,headers:h});
}
