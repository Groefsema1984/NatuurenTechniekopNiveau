// Natuur & Techniek op Niveau © 2026 Op Niveau. node tools/getalkeuzetest.js [poort] (server: python3 -m http.server <poort>)
// Tweede controle 1-1-2027 (speel-nt:17): bij "Hoeveel wegen heeft de stroom in kring B?" was knop 1 het antwoord 3.
// Regel: beginnen alle keuzes met een getal, dan staan ze van klein naar groot.
const { chromium } = require('playwright');
const poort = process.argv[2] || 8765;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const fouten = []; p.on('pageerror', e => fouten.push(e.message));
  await p.goto(`http://127.0.0.1:${poort}/?schil=0`); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const gt = t => { const m = String(t).trim().match(/^-?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(',', '.')) : NaN };
    let getal = 0, mis = 0, vb = '';
    for (const l of LDS) for (let s = 1; s <= 25; s++) { let it; try { it = maakItem(l.id, { seed: s, trede: 3, vorm: 'mc' }) } catch (e) { continue }
      if (!it || !Array.isArray(it.opties) || it.opties.length < 2 || !it.opties.every(o => !isNaN(gt(o.t)))) continue;
      getal++; const w = it.opties.map(o => gt(o.t)); if (w.some((x, i) => i && x < w[i - 1])) { mis++; if (!vb) vb = l.id + ': ' + it.opties.map(o => o.t).join(' / ') } }
    return { getal, mis, vb };
  });
  let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++ };
  ok(r.getal > 100, r.getal + ' meerkeuzevragen met alleen getallen gevonden');
  ok(r.mis === 0, 'keuzes met getallen staan van klein naar groot (' + r.mis + ' niet)' + (r.vb ? ', bijv. ' + r.vb : ''));
  ok(!fouten.length, 'geen JavaScript-fouten' + (fouten.length ? ': ' + fouten[0] : ''));
  console.log(f ? f + ' fout(en)' : 'Alle getalkeuzetests geslaagd'); await b.close(); process.exit(f ? 1 : 0);
})();
