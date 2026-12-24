// Master-ontwikkelaarscode (keuring 16 P09, 24-12): de code staat nergens leesbaar, alleen een sleutel die niet uit te lezen is.
// Gebruikt een eigen testcode met eigen hash (route op app.js), zodat ook het narekenen na herladen echt loopt.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/mastertest.js [poort]
const { chromium } = require('playwright');
const poort = process.argv[2] || 8765, URL = `http://127.0.0.1:${poort}/index.html`;
let fout = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fout++; };
(async () => {
  const b = await chromium.launch(), errs = [];
  const MC = 'test-master-code-1234', mz = '00112233445566778899aabbccddeeff';
  const mh = require('crypto').pbkdf2Sync(MC, Buffer.from(mz, 'hex'), 310000, 32, 'sha256').toString('hex');
  const klaar = async (pg, f) => { for (let i = 0; i < 120; i++) { try { if (await pg.evaluate(f)) return true } catch (e) {} await pg.waitForTimeout(250) } return false };
  const c = await b.newContext({ serviceWorkers: 'block' });
  await c.route(/supabase|script\.google|unsplash/, r => r.abort());
  await c.route(/\/app\.[0-9a-f]+\.js/, async r => { const a = await r.fetch(), t = await a.text(); await r.fulfill({ response: a, body: t.replace(/(GS_MASTER = \{ zout:')[0-9a-f]+('.*?hash:')[0-9a-f]+'/, (_, x, y) => x + mz + y + mh + "'") }) });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL + '#docent'); await p.waitForSelector('#dCode');
  await p.fill('#dCode', 'Fout-Code-0000-xx'); await p.evaluate(() => docentIn()); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => !gsMaster() && !DEV), 'foute code ontgrendelt niets');
  await p.goto(URL + '#docent'); await p.waitForSelector('#dCode');
  await p.fill('#dCode', ' Test-Master-Code-1234'); await p.evaluate(() => docentIn()).catch(() => {});
  ok(await klaar(p, () => typeof DEV !== 'undefined' && DEV && gsMaster()), 'goede code: ontwikkelaarsmodus staat aan');
  ok(await p.evaluate(mc => !JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]).toLowerCase().includes(mc), MC), 'de code staat nergens leesbaar in de opslag');
  ok(await p.evaluate(() => gsOpslag(o => o.get('m')).then(s => s instanceof CryptoKey && !s.extractable)), 'de bewaarde sleutel is niet uit te lezen');
  const p2 = await c.newPage(); await p2.goto(URL).catch(() => {});
  ok(await klaar(p2, () => typeof DEV !== 'undefined' && DEV && gsMaster()), 'nieuw tabblad: na het narekenen meteen open');
  const c5 = await b.newContext({ serviceWorkers: 'block' }); const p5 = await c5.newPage(); await p5.goto(URL);
  await p5.evaluate(() => { localStorage.setItem('opn-master-sleutel', 'aan'); sessionStorage.setItem('opn-master-ok', '1'); localStorage.setItem('gs-master', 'oude-code') }); await p5.reload().catch(() => {});
  ok(await klaar(p5, () => typeof DEV !== 'undefined' && !gsMaster() && !localStorage.getItem('opn-master-sleutel') && !localStorage.getItem('gs-master')), 'vlaggen zonder sleutel gaan meteen op slot, en de oude leesbare code is weg');
  { // P09 herkeuring: de ontwikkelaarsvlag of vervalste master-vlaggen openen zonder code niets, ook niet na herladen
    const c6=await b.newContext({serviceWorkers:'block'}); await c6.route(/supabase|script\.google|unsplash/, r=>r.abort()); const p6=await c6.newPage(); await p6.goto(URL);
    await p6.evaluate(()=>{ localStorage.setItem(DEV_VLAG,'1') }); await p6.reload().catch(()=>{}); await p6.waitForTimeout(1500);
    const a=await p6.evaluate(()=>typeof DEV!=='undefined'&&DEV);
    await p6.evaluate(()=>{ localStorage.setItem(DEV_VLAG,'1'); localStorage.setItem('opn-master-sleutel','aan'); sessionStorage.setItem('opn-master-ok','1') }); await p6.reload().catch(()=>{});
    const dicht=await klaar(p6,()=>typeof DEV!=='undefined'&&!gsMaster()&&!localStorage.getItem('opn-master-sleutel')); await p6.reload().catch(()=>{}); await p6.waitForTimeout(1500);
    const b2=await p6.evaluate(()=>typeof DEV!=='undefined'&&DEV);
    ok(!a&&dicht&&!b2,'master: de ontwikkelaarsvlag of vervalste vlaggen zonder code geven geen ontwikkelaarsmodus'); await c6.close(); }
  ok(!errs.length, 'geen JavaScript-fouten ' + errs.slice(0, 3).join(' | '));
  await b.close(); console.log(fout ? fout + ' fout(en)' : 'Alle mastertests geslaagd'); process.exit(fout ? 1 : 0);
})();
