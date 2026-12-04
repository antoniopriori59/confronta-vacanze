// Prova: legge i prezzi Veratour per Sharm el Sheikh (Milano Malpensa) e controlla se gli altri siti rispondono.
import { chromium } from 'playwright';
import fs from 'fs';
const out = { quando: new Date().toISOString(), veratour: [], siti: {} };
const browser = await chromium.launch();
const ctx = await browser.newContext({ locale: 'it-IT', viewport: { width: 1366, height: 900 },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
const page = await ctx.newPage();
const mese = process.env.MESE || '202701';
const url = 'https://www.veratour.it/booking/booking.cfm?tick=1&search_prp_1=2303%2C1496%2C2304%2C2305&search_prp_4=45&search_destinazione=Sharm%20el%20Sheikh&search_codrisorsa=SSHVERAREEF%2CSSHVERASHARM%2CSSHSENTIDO&search_vendibile=false%2Ctrue&search_tipoprodotto=PACKAGE%2CSLAND%2CCRO&search_qtafigli=&search_tipologiecms=&search_pknodidestcms=1&search_pknodocms=&search_startdate=' + mese + '&search_enddate=&search_durata=&search_listapax=2_0_0&search_numcamere=1&search_eta=';
try {
  const r = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  out.veratourStato = r && r.status();
  await page.waitForTimeout(12000);
  for (let i = 0; i < 15; i++) { await page.mouse.wheel(0, 1500); await page.waitForTimeout(400); }
  const arts = await page.$$eval('article', as => as.map(a => a.innerText.replace(/\s+/g, ' ')));
  out.veratourArticoli = arts.length;
  for (const t of arts) {
    const h = t.match(/((?:Experience )?Veraclub .+?) AEROPORTO/i);
    const d = t.match(/DAL: \w+ (\d+ \w+) AL: \w+ (\d+ \w+)/i);
    const p = t.match(/€ ([\d.]+,\d\d) PREZZO FINITO/i);
    const ap = t.match(/AEROPORTO:? ([A-Za-zÀ-ú .]+?) (?:DAL|PARTENZA)/i);
    if (h && p) out.veratour.push({ hotel: h[1], dal: d && d[1], al: d && d[2], prezzo: p[1], aeroporto: ap && ap[1] });
  }
  if (!arts.length) out.veratourTesto = (await page.innerText('body')).slice(0, 1500);
  await page.screenshot({ path: 'robot/veratour.png', fullPage: false });
} catch (e) { out.veratourErrore = String(e); }
for (const [nome, u] of Object.entries({
  alpitour: 'https://www.alpitour.it/',
  eden: 'https://www.edenviaggi.it/',
  futura: 'https://www.futuravacanze.it/',
  valtur: 'https://booking.valtur.com/',
  msc: 'https://www.msccrociere.it/search?area=MED',
  costa: 'https://www.costacrociere.it/destinazioni/mediterraneo-occidentale.html'
})) {
  try { const r = await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 45000 }); await page.waitForTimeout(4000);
    out.siti[nome] = { stato: r && r.status(), titolo: await page.title() };
  } catch (e) { out.siti[nome] = { errore: String(e).slice(0, 200) }; }
}
await browser.close();
fs.writeFileSync('robot/risultato.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
