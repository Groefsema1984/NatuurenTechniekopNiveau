// Synoniemen bij zelf invullen (keuring 16, 27-12): een synoniem uit SYNONIEMEN (n9-leerdoelen.js) mag nooit het goede
// antwoord zijn van een andere invulvraag uit hetzelfde domein. Zo vangt deze test valse goede antwoorden, zoals
// "koolstofdioxide" bij "Wat is de formule van koolstofdioxide?" of "zweten" bij verdamping van een plant.
// Gebruik: POORT=8795 node tools/synoniemtest.js [--lijst]
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8795, LIJST = process.argv.includes('--lijst');
// nagekeken: synoniem is hier echt goed, ook al is het het antwoord op een verwante vraag
const TOEGESTAAN = new Set(require('./synoniem-toegestaan.json'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(`http://127.0.0.1:${POORT}/index.html?test=1`, { waitUntil: 'load' }); await p.waitForTimeout(800);
  const uit = await p.evaluate(() => {
    const k = x => String(x).trim().toLowerCase(), goedPerDom = {}, extraLijst = [], fout = [];
    for (const q of INVUL) (goedPerDom[q.dom] = goedPerDom[q.dom] || []).push({ q, goed: [q.antw].concat(q.alt || []).map(k) });
    for (const q of INVUL) {
      const extra = altMetSynoniemen(q.antw, q.alt, q.fout, q.vraag).slice((q.alt || []).length);
      for (const w of extra) { extraLijst.push(q.dom + ' | ' + q.vraag + ' [' + q.antw + '] + ' + w);
        for (const o of goedPerDom[q.dom]) { if (o.q === q || o.goed.includes(k(q.antw)) || SYNONIEMEN.some(g => g.some(x => k(x) === k(q.antw)) && g.some(x => k(x) === k(o.q.antw)))) continue;
          if (o.goed.includes(k(w))) fout.push(q.vraag + ' [' + q.antw + '] krijgt "' + w + '", het goede antwoord van: ' + o.q.vraag) } }
      for (const w of extra) if (k(q.vraag).includes(k(w))) fout.push(q.vraag + ' krijgt "' + w + '", dat in de vraag staat') }
    return { extra: extraLijst, fout, n: INVUL.length };
  });
  uit.fout = uit.fout.filter(f => !TOEGESTAAN.has(f));
  if (LIJST) console.log(uit.extra.join('\n'));
  uit.fout.forEach(f => console.log('✗ ' + f));
  console.log(uit.fout.length ? `${uit.fout.length} valse goede antwoorden via synoniemen` : `✓ synoniemen: ${uit.extra.length} extra goede antwoorden bij ${uit.n} invulvragen, geen valse`);
  await b.close(); process.exit(uit.fout.length ? 1 : 0);
})();
