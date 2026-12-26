import {slug,leggi,esc,combinazioni,MESI,proposteMese} from './_meta.js';
import {GRUPPI} from './_gruppi.js';
import {PORTI} from './_crociere.js';
export async function onRequestGet({env}){
  const {v:META}=await leggi(env,'META');
  const {agg}=await leggi(env,'PREZZI');
  const {v:CAL}=await leggi(env,'CAL'),{v:CALM}=await leggi(env,'CALM');
  const lm=(agg||new Date().toISOString()).slice(0,10);
  const u=['https://confrontavacanze.it/','https://confrontavacanze.it/chi-siamo','https://confrontavacanze.it/come-funziona','https://confrontavacanze.it/contatti','https://confrontavacanze.it/crociere',...MESI.map(x=>'https://confrontavacanze.it/crociere/'+x),...Object.keys(PORTI).map(x=>'https://confrontavacanze.it/crociere/da-'+x),...MESI.map(x=>'https://confrontavacanze.it/dove-andare/'+x),...Object.keys(GRUPPI).flatMap(g=>MESI.map(x=>`https://confrontavacanze.it/confronto/${g}/${x}`)),...Object.values(META||{}).flatMap(m=>['https://confrontavacanze.it/vacanze/'+slug(m.n),'https://confrontavacanze.it/vacanze/'+slug(m.n)+'/guida']),...combinazioni(META,CAL,CALM).flatMap(({k,m,a,A})=>MESI.map((x,mi)=>Object.keys(proposteMese(k,A,mi,CAL,CALM)).length?`https://confrontavacanze.it/vacanze/${slug(m.n)}/${x}-da-${a}`:null).filter(Boolean))];
  // le pagine mese + aeroporto entrano solo quando il mese ha proposte con prezzo (circa i prossimi 3 mesi)
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+u.map(x=>`  <url><loc>${esc(x)}</loc><lastmod>${lm}</lastmod></url>`).join('\n')+'\n</urlset>\n';
  return new Response(xml,{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=3600'}});
}
