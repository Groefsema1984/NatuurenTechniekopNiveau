// Natuurflits toont het plaatje bij een vraag die het plaatje nodig heeft (keuring 16, 27-12)
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8765;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(`http://127.0.0.1:${POORT}/index.html`, { waitUntil: 'load' }); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const lds = LDS.filter(x => x.flits && x.opties); let metFig = 0, getoond = 0;
    FIT = { lds, start: Date.now(), goed: 0, fout: [], n: 0, it: null }; go('fit'); clearInterval(FIT.tik);
    for (const ld of lds) { FIT.lds = [ld]; for (let n = 0; n < 6; n++) { fitVolgende(); if (!FIT.it || !FIT.it.fig) continue; metFig++;
      const el = document.querySelector('#fitSom .fitfig'); if (el && el.innerHTML.trim()) getoond++ } }
    return { metFig, getoond };
  });
  const ok = r.metFig > 0 && r.metFig === r.getoond;
  console.log((ok ? '✓ ' : '✗ ') + `flitsvragen met plaatje: ${r.metFig}, plaatje getoond: ${r.getoond}`);
  await b.close(); if (!ok) process.exit(1);
})();
