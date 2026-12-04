import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ locale: 'it-IT', viewport: { width: 1366, height: 900 }, userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
const p = await ctx.newPage();
const dati = await (await fetch('https://confrontavacanze.it/api/dati')).json();
const M = dati.META; console.log('META', Object.keys(M).length, JSON.stringify(M.sharm).slice(0, 600));
const urls = {
  futura: 'https://www.futuravacanze.it/cerca-vacanza/volo_soggiorno/sharm-el-sheikh-(mar-rosso)?id=748&dtype=localita&type=volo_soggiorno&t=volo_soggiorno&date[date]=2027-01-13T12:00:00.000Z&date[days]=7&guest[]=2_0_0&airports[]=MXP',
  valtur: 'https://booking.valtur.com/risultati-ricerca?destinations=EGITTO&checkin=2027-01-13&checkout=2027-01-20&flies=MXP&smartflies=MXP&ships=&nrooms=1&paxrooms[0][ad]=2&paxrooms[0][ch]=0&valtur=true'
};
for (const [k, u] of Object.entries(urls)) {
  try { const r = await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(14000);
    for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 1500); await p.waitForTimeout(400); }
    const t = await p.innerText('body'); console.log('=====', k, r && r.status(), '\n' + t.slice(0, 6000));
  } catch (e) { console.log('=====', k, 'ERR', String(e).slice(0, 300)); }
}
await b.close();
