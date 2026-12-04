// Robot Confronta Vacanze: calendario prezzi Veratour, Futura e Valtur (Milano Malpensa e Roma Fiumicino).
// Uso: node robot/calendario.mjs <veratour|futura|valtur>   → scrive robot/out-<operatore>.json
import { chromium } from 'playwright';
import fs from 'fs';

const OP = process.argv[2];
const SETTIMANE = +(process.env.SETTIMANE || 13);
const PARALLELE = +(process.env.PARALLELE || 3);
const SOLO = (process.env.SOLO_METE || '').split(',').filter(Boolean);
const APT = { MXP: { v: 45, nome: 'MALPENSA' }, FCO: { v: 48, nome: 'FIUMICINO' } };
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const MAB = ['GEN', 'FEB', 'MAR', 'APR', 'MAG', 'GIU', 'LUG', 'AGO', 'SET', 'OTT', 'NOV', 'DIC'];
const VP = { 2: { p: '2%2C6%2C33%2C7', t: 'OVER18%2CPACKAGE' }, 3: { p: '778%2C453%2C761%2C666', t: 'PACKAGE%2CSLAND%2CPACKAGE5' }, 4: { p: '7219%2C2650', t: 'OVER18%2CPACKAGE' }, 5: { p: '2637', t: 'PACKAGE' } };

const iso = d => d.toISOString().slice(0, 10);
const giorno = s => new Date(s + 'T12:00:00Z');
const piu = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };
const lunedi = d => { const x = new Date(d); const g = (x.getUTCDay() + 6) % 7; return piu(x, -g); };
const dTesto = (a, b) => a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}-${b.getUTCDate()} ${MESI[a.getUTCMonth()]}` : `${a.getUTCDate()} ${MESI[a.getUTCMonth()]} - ${b.getUTCDate()} ${MESI[b.getUTCMonth()]}`;
const num = s => +String(s).replace(/\./g, '').replace(',', '.');
const pausa = ms => new Promise(r => setTimeout(r, ms));

// settimane: i prossimi N lunedì a partire dal lunedì successivo a oggi
const oggi = giorno(iso(new Date()));
const primo = piu(lunedi(oggi), 7);
const WEEKS = Array.from({ length: SETTIMANE }, (_, i) => iso(piu(primo, 7 * i)));
const WSET = new Set(WEEKS);

const dati = await (await fetch('https://confrontavacanze.it/api/dati', { headers: { 'cache-control': 'no-cache' } })).json();
const META = dati.META;
const out = { operatore: OP, creato: new Date().toISOString(), settimane: WEEKS, cal: {}, log: [] };
const metti = (meta, apt, dep, ret, h, p) => {
  const w = iso(lunedi(dep));
  if (!WSET.has(w) || !(p > 0)) return;
  const c = ((out.cal[meta] ||= {})[apt] ||= {});
  if (!c[w] || p < c[w].p) c[w] = { h, d: dTesto(dep, ret), p };
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ locale: 'it-IT', viewport: { width: 1366, height: 900 }, userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
await ctx.route('**/*.{png,jpg,jpeg,webp,gif,mp4,woff,woff2}', r => r.abort());

async function apri(page, url, attesa) {
  for (let t = 0; t < 2; t++) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await pausa(attesa);
      for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, 1500); await pausa(300); }
      return true;
    } catch (e) { out.log.push('errore apertura: ' + String(e).slice(0, 120)); await pausa(3000); }
  }
  return false;
}

const lavori = [];
const mete = Object.entries(META).filter(([k]) => !SOLO.length || SOLO.includes(k));

if (OP === 'veratour') {
  const mesi = [...new Set(WEEKS.flatMap(w => [w, iso(piu(giorno(w), 6))]).map(s => s.slice(0, 7).replace('-', '')))];
  for (const [k, m] of mete) if (m.vera) for (const apt of Object.keys(APT)) for (const ym of mesi) lavori.push(async page => {
    const vp = VP[m.vp] || { p: '2303%2C1496%2C2304%2C2305', t: 'PACKAGE%2CSLAND%2CCRO' };
    const url = 'https://www.veratour.it/booking/booking.cfm?tick=1&search_prp_1=' + vp.p + '&search_prp_4=' + APT[apt].v + '&search_destinazione=' + encodeURIComponent(m.n) + '&search_codrisorsa=' + encodeURIComponent(m.vera) + '&search_vendibile=false%2Ctrue&search_tipoprodotto=' + vp.t + '&search_qtafigli=&search_tipologiecms=&search_pknodidestcms=1&search_pknodocms=&search_startdate=' + ym + '&search_enddate=&search_durata=&search_listapax=2_0_0&search_numcamere=1&search_eta=';
    if (!await apri(page, url, 11000)) return;
    const arts = await page.$$eval('article', as => as.map(a => ({ v: a.innerText.replace(/\s+/g, ' '), t: a.textContent.replace(/\s+/g, ' ') })));
    let n = 0;
    const anno = +ym.slice(0, 4), meseCerca = +ym.slice(4) - 1;
    const data = (gg, mab) => { const mi = MAB.indexOf(mab.toUpperCase()); const y = mi < meseCerca - 6 ? anno + 1 : mi > meseCerca + 6 ? anno - 1 : anno; return giorno(`${y}-${String(mi + 1).padStart(2, '0')}-${String(gg).padStart(2, '0')}`); };
    for (const a of arts) {
      const h = a.v.match(/((?:Experience )?Veraclub .+?) AEROPORTO/i); if (!h) continue;
      const ap = a.v.match(/AEROPORTO:\s*([A-ZÀ-Ü ]+?)\s+\d+ NOTTI/i);
      if (ap && !ap[1].toUpperCase().includes(APT[apt].nome)) continue;
      const princ = a.v.match(/DAL: \w+ (\d+) (\w+) AL: \w+ (\d+) (\w+).*?€ ([\d.]+,\d\d) PREZZO FINITO/i);
      if (princ) { const d1 = data(princ[1], princ[2]); metti(k, apt, d1, data(princ[3], princ[4]), h[1].trim(), num(princ[5])); n++; }
      for (const x of a.t.matchAll(/(?:LUN|MAR|MER|GIO|VEN|SAB|DOM)\s*(\d{1,2})\s*(GEN|FEB|MAR|APR|MAG|GIU|LUG|AGO|SET|OTT|NOV|DIC)\s*€\s*([\d.]+,\d\d)\s*7\s*notti/gi)) {
        const d1 = data(x[1], x[2]); metti(k, apt, d1, piu(d1, 7), h[1].trim(), num(x[3])); n++;
      }
    }
    out.log.push(`${k} ${apt} ${ym}: ${arts.length} strutture, ${n} date`);
    if (process.env.DEBUG && !n) out.log.push('   DEBUG ' + (arts[0] ? arts[0].v.slice(0, 500) + ' || ' + arts[0].t.slice(0, 300) : (await page.innerText('body')).slice(0, 400).replace(/\s+/g, ' ')));
  });
}

if (OP === 'futura') {
  for (const [k, m] of mete) if (m.fut) for (const apt of Object.keys(APT)) for (const w of WEEKS) lavori.push(async page => {
    const mer = iso(piu(giorno(w), 2));
    const url = 'https://www.futuravacanze.it/cerca-vacanza/volo_soggiorno/' + m.fut.slug + '?id=' + m.fut.id + '&dtype=' + m.fut.dt + '&type=volo_soggiorno&t=volo_soggiorno&date[date]=' + mer + 'T12:00:00.000Z&date[days]=7&guest[]=2_0_0&airports[]=' + apt;
    if (!await apri(page, url, 9000)) return;
    const L = (await page.innerText('body')).split('\n').map(s => s.trim()).filter(Boolean);
    let n = 0;
    for (let i = 0; i < L.length; i++) {
      const d = L[i].match(/^Date: (\d\d)\/(\d\d)\/(\d{4}) - (\d\d)\/(\d\d)\/(\d{4})/); if (!d) continue;
      const h = L.slice(Math.max(0, i - 4), i).reverse().find(s => /^futura/i.test(s)) || L[i - 3];
      let p = null; for (let j = i + 1; j < Math.min(L.length, i + 15); j++) { const x = L[j].match(/^€\s*([\d.]+)(?:,\d\d)?$/); if (x) { p = num(x[1]); break; } if (/^Date:/.test(L[j])) break; }
      metti(k, apt, giorno(`${d[3]}-${d[2]}-${d[1]}`), giorno(`${d[6]}-${d[5]}-${d[4]}`), h, p); n++;
    }
    out.log.push(`${k} ${apt} ${w}: ${n} offerte`);
    if (process.env.DEBUG && !n) out.log.push('   DEBUG ' + L.slice(0, 60).join(' | ').slice(0, 900));
  });
}

if (OP === 'valtur') {
  for (const [k, m] of mete) if (m.val) for (const apt of Object.keys(APT)) for (const w of WEEKS) lavori.push(async page => {
    const ci = iso(piu(giorno(w), 2)), co = iso(piu(giorno(w), 9));
    const url = 'https://booking.valtur.com/risultati-ricerca?destinations=' + encodeURIComponent(m.val) + '&checkin=' + ci + '&checkout=' + co + '&flies=' + apt + '&smartflies=' + apt + '&ships=&nrooms=1&paxrooms[0][ad]=2&paxrooms[0][ch]=0&valtur=true';
    if (!await apri(page, url, 12000)) return;
    const L = (await page.innerText('body')).split('\n').map(s => s.trim()).filter(Boolean);
    const chiave = m.n.toLowerCase().replace(/^rep\. /, 'repubblica ');
    let n = 0, scartate = 0;
    for (let i = 0; i < L.length; i++) {
      const d = L[i].match(/^Date: Soggiorno dal (\d\d)\/(\d\d)\/(\d{4}) per (\d+) notti/); if (!d) continue;
      const k0 = L.slice(Math.max(0, i - 5), i).findIndex(s => /^VALTUR /.test(s)); if (k0 < 0) continue;
      const base = Math.max(0, i - 5) + k0, h = L[base + 1], loc = (L[base + 2] || '').toLowerCase();
      if (!loc.includes(chiave) && !chiave.split(' ').every(p => loc.includes(p))) { scartate++; continue; }
      let p = null; for (let j = i + 1; j < Math.min(L.length, i + 25); j++) { const x = L[j].match(/^€\s*([\d.]+)$/); if (x) { p = num(x[1]); break; } if (/^Date:/.test(L[j])) break; }
      const d1 = giorno(`${d[3]}-${d[2]}-${d[1]}`); metti(k, apt, d1, piu(d1, +d[4]), h.replace(/\s+\d\*$/, '').trim(), p); n++;
    }
    out.log.push(`${k} ${apt} ${w}: ${n} offerte${scartate ? ', ' + scartate + ' di altre località' : ''}`);
    if (process.env.DEBUG && !n) out.log.push('   DEBUG ' + L.slice(0, 60).join(' | ').slice(0, 900));
  });
}

let idx = 0;
await Promise.all(Array.from({ length: PARALLELE }, async () => {
  const page = await ctx.newPage();
  while (idx < lavori.length) { const f = lavori[idx++]; try { await f(page); } catch (e) { out.log.push('errore: ' + String(e).slice(0, 150)); } }
  await page.close();
}));
await browser.close();
fs.writeFileSync(`robot/out-${OP}.json`, JSON.stringify(out));
const tot = Object.values(out.cal).reduce((s, a) => s + Object.values(a).reduce((t, w) => t + Object.keys(w).length, 0), 0);
console.log(`${OP}: ${lavori.length} ricerche, ${tot} settimane con prezzo`);
console.log(out.log.join('\n'));
