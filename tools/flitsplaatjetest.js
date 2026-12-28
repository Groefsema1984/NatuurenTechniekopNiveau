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
    const stil = FIT.start - s0 >= 900;
    // hooguit 5 seconden stil per vraag
    FIT.stilV = 0; FIT.start = Date.now(); FIT.t0 = Date.now() - 9000; const s1 = FIT.start; fitTik(); const max5 = FIT.start - s1 <= 5000 && FIT.start - s1 >= 4900;
    document.querySelector('#fitSom').style.minHeight = '';
    // alleen stil als de bovenste rij buiten beeld is: met de bovenste rij in beeld loopt de tijd
    scrollTo(0, 0); FIT.stilV = 0; const o1 = document.querySelector('#fitOpties .optie'); const inBeeld = o1.getBoundingClientRect().top < innerHeight - 20; FIT.start = Date.now(); FIT.t0 = Date.now() - 1000; const s2 = FIT.start; fitTik(); const loopt = !inBeeld || FIT.start === s2;
    // lange keuzes: één kolom; tekst in tekeningen minstens 9 px
    let lang = 0, eenKol = 0, klein = 99;
    for (const ld of lds) { FIT.lds = [ld]; for (let k = 0; k < 8; k++) { fitVolgende(); if (!FIT.it) continue;
      if (FIT.it.opties.some(x => zonderHtml(x.t).length > 22)) { lang++; const bs = [...document.querySelectorAll('#fitOpties .optie')]; if (bs.every(x => Math.abs(x.getBoundingClientRect().left - bs[0].getBoundingClientRect().left) < 2)) eenKol++ }
      const svg = document.querySelector('#fitSom .fitfig svg'); if (svg) svg.querySelectorAll('text').forEach(t => { if (!t.textContent.trim()) return; const sc = svg.getScreenCTM(); klein = Math.min(klein, parseFloat(getComputedStyle(t).fontSize) * (sc ? sc.a : 1)) }) } }
    return { n, onder, breed, stil, max5, loopt, lang, eenKol, klein: Math.round(klein * 10) / 10 } });
  const ok2 = t.onder <= Math.ceil(t.n * 0.2) && t.breed === 0 && t.stil;
  console.log((ok2 ? '✓ ' : '✗ ') + `telefoon: ${t.n} plaatjesvragen, ${t.onder} met de onderste knop onder de vouw (tijd staat stil als de bovenste rij buiten beeld is: ${t.stil}), ${t.breed} te breed`);
  const ok3 = t.max5 && t.loopt; console.log((ok3 ? '✓ ' : '✗ ') + `tijd staat hooguit 5 s stil (${t.max5}) en loopt als de bovenste rij in beeld is (${t.loopt})`);
  const ok4 = t.lang > 0 && t.eenKol === t.lang; console.log((ok4 ? '✓ ' : '✗ ') + `lange keuzes in één kolom: ${t.eenKol}/${t.lang}`);
  const ok5 = t.klein >= 9; console.log((ok5 ? '✓ ' : '✗ ') + `kleinste tekst in een tekening op 360 px: ${t.klein} px (minstens 9)`);
  await b.close(); if (!ok || !ok2 || !ok3 || !ok4 || !ok5) process.exit(1);
})();
