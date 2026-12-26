// Dentro l'app iPhone (riconosciuta dal nome del browser "ConfrontaVacanzeApp") le pagine
// arrivano senza pubblicità (AdSense), senza Google Analytics e senza banner dei cookie:
// l'app non traccia gli utenti. Il sito per i browser resta com'è.
class Togli{element(e){e.remove()}}
// Il blocco con l'elenco delle mete (#homemete) resta solo nella home: dalle altre pagine viene tolto.
export async function onRequest({request,next}){
  const res=await next();
  const ct=res.headers.get('content-type')||'';
  if(!ct.includes('text/html'))return res;
  const p=new URL(request.url).pathname,casa=p==='/'||p==='/index.html';
  const ua=request.headers.get('user-agent')||'';
  if(!/ConfrontaVacanzeApp/.test(ua))return casa?res:new HTMLRewriter().on('#homemete',new Togli()).transform(res);
  let rw=new HTMLRewriter();if(!casa)rw=rw.on('#homemete',new Togli());
  const out=rw
    .on('script[src*="googlesyndication"]',new Togli())
    .on('script[src*="googletagmanager"]',new Togli())
    .on('script#consenso',new Togli())
    .on('#cc',new Togli())
    .transform(res);
  const h=new Headers(out.headers);h.set('Cache-Control','private, no-store');h.append('Vary','User-Agent');
  return new Response(out.body,{status:out.status,statusText:out.statusText,headers:h});
}
