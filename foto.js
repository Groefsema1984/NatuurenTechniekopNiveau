const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 360, height: 740 } });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(`http://127.0.0.1:8765/index.html`); await p.waitForTimeout(1200);
  await p.evaluate(() => { FIT = { lds: [LD['K6.kracht']], start: Date.now(), goed: 0, fout: [], n: 0, it: null }; go('fit'); clearInterval(FIT.tik); for (let i = 0; i < 20; i++) { fitVolgende(); if (FIT.it.fig) break } });
  await p.screenshot({ path: process.argv[2] }); await b.close() })();
