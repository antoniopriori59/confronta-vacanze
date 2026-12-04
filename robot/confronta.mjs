// Confronta i risultati del robot con il calendario attuale del sito (solo lettura, non scrive nulla).
import fs from 'fs';
const NOMI = { veratour: 'Veratour', futura: 'Futura', valtur: 'Valtur' };
const dati = await (await fetch('https://confrontavacanze.it/api/dati')).json();
const CAL = dati.CAL || {};
const righe = [];
for (const op of Object.keys(NOMI)) {
  const f = `robot/out-${op}.json`; if (!fs.existsSync(f)) { righe.push(`${NOMI[op]}: nessun risultato`); continue; }
  const o = JSON.parse(fs.readFileSync(f));
  let nuovi = 0, vecchi = 0, uguali = 0, diversi = 0, esempi = [];
  for (const [meta, A] of Object.entries(o.cal)) for (const [apt, W] of Object.entries(A)) for (const [w, v] of Object.entries(W)) {
    nuovi++; const old = CAL[meta]?.[apt]?.[w]?.[NOMI[op]];
    if (old) { vecchi++; if (old.p === v.p) uguali++; else { diversi++; if (esempi.length < 6) esempi.push(`  ${meta} ${apt} ${w}: sito ${old.p} (${old.h}, ${old.d}) → robot ${v.p} (${v.h}, ${v.d})`); } }
    else if (esempi.length < 6) esempi.push(`  ${meta} ${apt} ${w}: nuovo ${v.p} (${v.h}, ${v.d})`);
  }
  let sitoTot = 0; for (const A of Object.values(CAL)) for (const apt of ['MXP', 'FCO']) for (const w of o.settimane) if (A[apt]?.[w]?.[NOMI[op]]) sitoTot++;
  righe.push(`${NOMI[op]}: robot ${nuovi} settimane con prezzo, sito ${sitoTot} nelle stesse settimane; in comune ${vecchi} (uguali ${uguali}, diversi ${diversi})`);
  righe.push(...esempi);
}
console.log(righe.join('\n'));
fs.writeFileSync('robot/confronto.txt', righe.join('\n'));
