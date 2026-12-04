import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ locale: 'it-IT', viewport: { width: 1366, height: 900 }, userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
const p = await ctx.newPage();
const base = 'https://www.veratour.it/booking/booking.cfm?tick=1&search_prp_1=2303%2C1496%2C2304%2C2305&search_prp_4=45&search_destinazione=Sharm%20el%20Sheikh&search_codrisorsa=SSHVERAREEF%2CSSHVERASHARM%2CSSHSENTIDO&search_vendibile=false%2Ctrue&search_tipoprodotto=PACKAGE%2CSLAND%2CCRO&search_qtafigli=&search_tipologiecms=&search_pknodidestcms=1&search_pknodocms=';
const var_ = { mese: '&search_startdate=202701&search_enddate=', giorni: '&search_startdate=20270111&search_enddate=20270117', giorno: '&search_startdate=20270113&search_enddate=' };
for (const [k, v] of Object.entries(var_)) {
  try { await p.goto(base + v + '&search_durata=&search_listapax=2_0_0&search_numcamere=1&search_eta=', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(12000);
    for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 1500); await p.waitForTimeout(400); }
    const arts = await p.$$eval('article', as => as.map(a => a.innerText.replace(/\s+/g, ' ').slice(0, 400)));
    console.log('=====', k, arts.length); arts.forEach(a => console.log(' -', a));
    const btn = await p.$$eval('button, a', bs => bs.map(x => x.innerText.trim()).filter(t => /altr|carica|mostra|più/i.test(t)).slice(0, 10));
    console.log(' bottoni:', JSON.stringify(btn));
  } catch (e) { console.log('=====', k, 'ERR', String(e).slice(0, 300)); }
}
await b.close();
