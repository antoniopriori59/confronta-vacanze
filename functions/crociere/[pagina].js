import {esc,MESI} from '../_meta.js';
import {ZONE,PORTI} from '../_crociere.js';
import {paginaLeggera,faqLd} from '../_leggera.js';
const am=x=>(/^a/.test(x)?'ad ':'a ')+x;
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const elenco=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const comp=l=>elenco([...new Set(l.map(([t])=>t.split(' ')[0]))]);
const STILE=`<style>.cro .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin:12px 0 26px}.cro .cm{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--card)}.cro .cm h3{margin:0 0 6px;font-size:19px}.cro .cm p{margin:0 0 6px;font-size:15px}.cro .cm .v{color:var(--mute);font-size:14px}.cro a{color:var(--lag);font-weight:600}.cro .ml{line-height:1.9}.cro .ml span{font-weight:800;text-decoration:underline}.cro .nota{font-size:14px;color:var(--mute)}</style>`;
const link=l=>l.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join(' · ');
const navMesi=att=>`<p class="ml">${MESI.map(x=>x===att?`<span aria-current="page">${x}</span>`:`<a href="/crociere/${x}">${x}</a>`).join(' · ')}</p>`;
const navPorti=att=>`<p class="ml">${Object.entries(PORTI).map(([s,p])=>s===att?`<span aria-current="page">${esc(p.n)}</span>`:`<a href="/crociere/da-${s}">${esc(p.n)}</a>`).join(' · ')}</p>`;
const FINE=`<p class="nota">Confronta Vacanze non vende crociere: date, itinerari e prezzi sono quelli pubblicati da Costa Crociere e MSC Crociere, e la prenotazione avviene sul loro sito o in agenzia di viaggi. I siti delle compagnie si aprono a parte.</p>`;
export async function onRequestGet({request,env,params}){
  const p=String(params.pagina||''),mi=MESI.indexOf(p);
  const og='https://confrontavacanze.it/og/crociere.png?v=6';
  if(mi>=0){
    const mese=p,zone=ZONE.filter(z=>z.mesi.includes(mi));
    const titolo=`Crociere ${am(mese)}: dove andare e da quali porti | Confronta Vacanze`;
    const h1=`Crociere ${am(mese)}`;
    const intro=`Le zone dove Costa Crociere e MSC Crociere fanno crociere ${am(mese)} e i porti italiani da cui si parte. Scegli la zona e apri gli itinerari sul sito della compagnia.`;
    const desc=`Crociere ${am(mese)}: ${elenco(zone.map(z=>z.n))}. Le zone di Costa e MSC e i porti italiani di partenza, da Genova a Venezia.`;
    let b=`${STILE}<section class="band cro" id="crociere-mese"><div class="wrap"><h2>Dove si va in crociera ${am(mese)}</h2><div class="cg">${zone.map(z=>`<div class="cm"><h3>${esc(z.n)}</h3><p>${esc(cap(z.t))}.</p><p class="v">Periodo: ${esc(z.nota)}.</p><p>${link(z.l)}</p></div>`).join('')}</div>`;
    b+=`<h2>Da quali porti italiani</h2><p>Le crociere nel Mediterraneo e le minicrociere partono anche dai porti italiani: ci si arriva in auto o in treno, senza volo.</p>${navPorti('')}`;
    b+=`<h2>Gli altri mesi</h2>${navMesi(mese)}<p class="ml"><a href="/crociere">Tutte le crociere di Costa e MSC</a> · <a href="/dove-andare/${mese}">Vacanze al caldo ${am(mese)}</a></p>${FINE}</div></section>`;
    const faq=[{q:`Dove andare in crociera ${am(mese)}?`,a:`${cap(am(mese))} Costa Crociere e MSC Crociere propongono crociere in queste zone: ${elenco(zone.map(z=>z.n))}.`}];
    return paginaLeggera({request,env,titolo,desc,url:`https://confrontavacanze.it/crociere/${mese}`,h1,intro,blocco:b,jsonld:faqLd(faq),og});
  }
  const mp=/^da-(.+)$/.exec(p),po=mp&&PORTI[mp[1]];
  if(po){
    const s=mp[1],nn=po.n+(po.x||''),c=comp(po.l);
    const titolo=`Crociere da ${po.n}${po.x||''}: le partenze di ${c} | Confronta Vacanze`;
    const h1=`Crociere da ${nn}`;
    const intro=`Le crociere che partono dal porto di ${po.n}${po.l.length>1?' con Costa Crociere e MSC Crociere':' con Costa Crociere'}: si arriva in auto o in treno, senza volo. Apri le partenze sul sito della compagnia e scegli date e itinerario.`;
    const desc=`Crociere da ${nn}: le partenze di ${c} dal porto di ${po.n}, nel Mediterraneo e minicrociere, con i periodi delle altre zone.`;
    const med=ZONE.filter(z=>['mediterraneo','minicrociere'].includes(z.id));
    let b=`${STILE}<section class="band cro" id="crociere-porto"><div class="wrap"><h2>Le partenze da ${esc(po.n)}</h2><div class="cg"><div class="cm"><h3>${esc(nn)}</h3><p>Compagnie che partono da questo porto: ${esc(c)}.</p><p>${link(po.l)}</p></div></div>`;
    const cs=po.l.map(([t])=>t.split(' ')[0]);
    b+=`<h2>Le crociere che partono dai porti italiani</h2><div class="cg">${med.map(z=>`<div class="cm"><h3>${esc(z.n)}</h3><p>${esc(cap(z.t))}.</p><p class="v">Periodo: ${esc(z.nota)}.</p><p>${link(z.l.filter(([t])=>cs.includes(t.split(' ')[0])))}</p></div>`).join('')}</div>`;
    b+=`<p>Gli itinerari e le date di partenza cambiano con la nave e la stagione: li trovi aggiornati sul sito della compagnia.</p>`;
    b+=`<h2>Gli altri porti</h2>${navPorti(s)}<h2>Crociere mese per mese</h2>${navMesi('')}<p class="ml"><a href="/crociere">Tutte le crociere di Costa e MSC</a></p>${FINE}</div></section>`;
    const faq=[{q:`Quali compagnie fanno crociere da ${po.n}?`,a:`Dal porto di ${po.n} partono crociere di ${c}.`}];
    return paginaLeggera({request,env,titolo,desc,url:`https://confrontavacanze.it/crociere/da-${s}`,h1,intro,blocco:b,jsonld:faqLd(faq),og});
  }
  return Response.redirect(new URL('/crociere',request.url).toString(),302);
}
