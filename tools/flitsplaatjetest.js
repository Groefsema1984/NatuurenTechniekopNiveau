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
  // telefoon 360x740: knoppen in beeld, of de tijd staat stil zolang ze onder de vouw staan
  const p2 = await b.newPage({ viewport: { width: 360, height: 740 } }); await p2.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p2.goto(`http://127.0.0.1:${POORT}/index.html`, { waitUntil: 'load' }); await p2.waitForTimeout(1200);
  const t = await p2.evaluate(() => { const lds = LDS.filter(x => x.flits && x.opties); let n = 0, onder = 0, breed = 0;
    FIT = { lds, start: Date.now(), goed: 0, fout: [], n: 0, it: null }; go('fit'); clearInterval(FIT.tik);
    for (const ld of lds) { FIT.lds = [ld]; for (let k = 0; k < 3; k++) { fitVolgende(); if (!FIT.it || !FIT.it.fig) continue; n++;
      const o = [...document.querySelectorAll('#fitOpties .optie')].pop(); if (o.getBoundingClientRect().bottom > innerHeight + 2) onder++;
      if (document.documentElement.scrollWidth > innerWidth + 1) breed++ } }
    // tijd stil onder de vouw
    scrollTo(0, 0); document.querySelector('#fitSom').style.minHeight = '2000px'; FIT.start = Date.now(); FIT.t0 = Date.now() - 1000; const s0 = FIT.start; fitTik();
    const stil = FIT.start - s0 >= 900; document.querySelector('#fitSom').style.minHeight = ''; return { n, onder, breed, stil } });
  const ok2 = t.onder <= Math.ceil(t.n * 0.06) && t.breed === 0 && t.stil;
  console.log((ok2 ? '✓ ' : '✗ ') + `telefoon: ${t.n} plaatjesvragen, ${t.onder} met knoppen onder de vouw (tijd staat dan stil: ${t.stil}), ${t.breed} te breed`);
  await b.close(); if (!ok || !ok2) process.exit(1);
})();
