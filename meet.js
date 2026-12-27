const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 360, height: 740 } });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(`http://127.0.0.1:8765/index.html`, { waitUntil: 'load' }); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const lds = LDS.filter(x => x.flits && x.opties); const mis = []; let n = 0, breed = [];
    FIT = { lds, start: Date.now(), goed: 0, fout: [], n: 0, it: null }; go('fit'); clearInterval(FIT.tik);
    for (const ld of lds) { FIT.lds = [ld]; for (let k = 0; k < 4; k++) { fitVolgende(); if (!FIT.it || !FIT.it.fig) continue; n++;
      const o = [...document.querySelectorAll('#fitOpties .optie')].pop(); const bo = o.getBoundingClientRect().bottom;
      if (bo > innerHeight) mis.push(ld.id + ':' + Math.round(bo));
      if (document.documentElement.scrollWidth > innerWidth + 1) breed.push(ld.id + ':' + [...document.querySelectorAll('#fitScherm *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.tagName + '.' + e.className).slice(0, 3).join(',')) } }
    return { n, mis: [...new Set(mis.map(x => x.split(':')[0]))], voorbeeld: mis.slice(0, 5), breed: [...new Set(breed)] };
  });
  console.log(JSON.stringify(r)); await b.close();
})();
