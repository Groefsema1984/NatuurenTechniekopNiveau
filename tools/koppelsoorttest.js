// Natuur & Techniek op Niveau © 2026 Op Niveau. node tools/koppelsoorttest.js [poort] (server: python3 -m http.server <poort>)
// Tweede controle 1-1-2027 (blind-nt-2:2-4): een koppelvraag mengt nooit begrippen met uitleg ("smelten = vast wordt vloeibaar")
// en voorbeelden met uitkomst ("ijsje in de zon = smelt"), en ook niet "walvis = zoogdier" met "koe = kalf" of "grazer" met "koe = gras".
// Regel: de vier paren komen uit één band. Alleen als die band geen vier paren heeft, mag de koppelvraag mengen.
const { chromium } = require('playwright');
const poort = process.argv[2] || 8765;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const fouten = []; p.on('pageerror', e => fouten.push(e.message));
  await p.goto(`http://127.0.0.1:${poort}/?schil=0`); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const uit = { trekkingen: 0, gemengd: 0, toegestaan: 0, per: {}, voorbeeld: '' };
    for (let n = 1; n <= 12; n++) for (const d of DOMEINEN) for (const s of SUBDOMEINEN[d.id]) {
      const kp = voorBand(KOPPEL, d.id, s.id, n); if (kp.length < 4) continue;
      const id = d.id + n + '.' + s.id, alle = nivPool(KOPPEL, kp, n, 4);
      for (let i = 1; i <= 300; i++) {
        const k = koppelKies(kp, n, RNG(i * 7 + n)); uit.trekkingen++;
        const banden = new Set(k.map(x => x.b)); if (banden.size === 1) continue;
        const genoeg = [...new Set(alle.map(x => x.b))].some(bd => new Set(alle.filter(x => x.b === bd)).size >= 4);
        if (genoeg) { uit.gemengd++; uit.per[id] = (uit.per[id] || 0) + 1; if (!uit.voorbeeld) uit.voorbeeld = id + ': ' + k.map(x => x.l + ' = ' + x.r).join(' | ') }
        else uit.toegestaan++;
      }
    }
    return uit;
  });
  let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++ };
  console.log(r.trekkingen + ' koppelvragen getrokken, ' + r.toegestaan + ' gemengd omdat geen band vier paren heeft');
  for (const id of ['S3.fase', 'S4.fase', 'D3.samen', 'D3.dier', 'D4.dier']) ok(!r.per[id], id + ': geen gemengde koppelvraag (' + (r.per[id] || 0) + ' van 300)');
  ok(r.gemengd === 0, 'nergens gemengd als het ook kan met één band (' + r.gemengd + ')' + (r.voorbeeld ? ', bijv. ' + r.voorbeeld : ''));
  ok(!fouten.length, 'geen JavaScript-fouten' + (fouten.length ? ': ' + fouten[0] : ''));
  console.log(f ? f + ' fout(en)' : 'Alle koppelsoorttests geslaagd'); await b.close(); process.exit(f ? 1 : 0);
})();
