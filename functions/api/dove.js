// Aeroporto più vicino, dedotto solo dalla regione del collegamento (dato di Cloudflare): non salva nulla.
const ROMA=['Lazio','Campania','Abruzzo','Molise','Umbria','Marche','Tuscany','Sardinia','Apulia','Basilicata','Calabria','Sicily'];
export async function onRequestGet({request}){
  const cf=request.cf||{},r=cf.region||'';
  const apt=cf.country==='IT'&&ROMA.includes(r)?'FCO':'MXP';
  return new Response(JSON.stringify({apt}),{headers:{'content-type':'application/json','cache-control':'no-store'}});
}
