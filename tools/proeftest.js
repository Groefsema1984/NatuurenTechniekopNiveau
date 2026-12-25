// Werkvormen meten (Sander 25-12, akkoord 16 en 19): proef 'beeldvragen'. Een thuisaccount krijgt per leerdoel toevallig
// groep A (met en zonder plaatje) of B (alleen zonder plaatje). De groep volgt uit de bestaande apparaatcode, dus er komt niets
// extra op het apparaat. Een school- of pilotaccount doet niet mee en krijgt alles. Het event krijgt alleen arm en pi mee.
// Draai: node tools/proeftest.js (server op poort 8765, of POORT=...)
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8765, URL = `http://127.0.0.1:${POORT}/index.html`;
let fouten = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fouten++ };
const kind = extra => JSON.stringify(Object.assign({ id: 'T1', code: 'X', naam: 'Kim', klas: 'groep 8', niv: 8, max: 8, ver: 2, ld: {}, dom: {}, fb: {}, toetsen: [], diplomas: {} }, extra));
async function open(b, staat, app) {
  const c = await b.newContext();
  await c.addInitScript(([s, a]) => { window.TON_ENDPOINT = ''; localStorage.setItem('ntniveau-v1', s); localStorage.setItem('opn-apparaat', a) }, [staat, app]);
  await c.route(/unsplash|script\.google|supabase/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(800); return { p, c, errs };
}
(async () => {
  const b = await chromium.launch();
  let { p, c, errs } = await open(b, kind({ gezin: true }), 'k3x9q2ab');
  await p.evaluate(() => { demoModus = false });
  const r = await p.evaluate(() => {
    const ids = Object.keys(LD).filter(k => LD[k].proef === 'beeldvragen');
    const arm = Object.fromEntries(ids.map(k => [k, proefArm(k)]));
    const per = {}; for (const k of ids) { let met = 0, zonder = 0;
      for (let s = 1; s <= 120; s++) { const it = maakItem(k, { seed: s * 7919 + 3, vorm: 'mc' }); if (it.arm !== arm[k]) return { fout: 'arm ' + k };
        if (it.pi) met++; else zonder++; if (!!it.pi !== !!it.fig) return { fout: 'pi zonder plaatje ' + k }; }
      per[k] = { met, zonder }; }
    const kz = maakItem(ids[0], { seed: 5, vorm: 'koppel' });
    const ex = itemExtra(maakItem(ids[0], { seed: 9, vorm: 'mc' }), { goed: true }, false);
    return { ids, arm, per, koppelPi: kz.pi, ex, nogEens: ids.every(k => proefArm(k) === arm[k]) };
  });
  ok(!r.fout, 'arm en pi kloppen per vraag ' + (r.fout || ''));
  ok(r.ids.length >= 10, `leerdoelen met de proef beeldvragen: ${r.ids.length}`);
  const A = r.ids.filter(k => r.arm[k] === 'A'), B = r.ids.filter(k => r.arm[k] === 'B');
  ok(A.length && B.length && Math.abs(A.length - B.length) <= r.ids.length * 0.4, `verdeling over A en B: ${A.length} en ${B.length}`);
  ok(B.every(k => r.per[k].met === 0 && r.per[k].zonder > 0), 'groep B krijgt geen enkele vraag met plaatje, wel lesstof');
  ok(A.every(k => r.per[k].met > 0 && r.per[k].zonder > 0), 'groep A krijgt vragen met en zonder plaatje');
  ok(r.nogEens, 'dezelfde apparaatcode geeft steeds dezelfde groep');
  ok(r.koppelPi === 0, 'bij een koppelvraag telt het niet als beeldvraag (pi 0)');
  ok(/^[AB]$/.test(r.ex.arm) && [0, 1].includes(r.ex.pi) && Object.keys(r.ex).every(k => ['vc', 'vt', 'kz', 'arm', 'pi'].includes(k)), 'het event krijgt alleen arm en pi erbij: ' + JSON.stringify(Object.keys(r.ex)));
  ok(await p.evaluate(() => Object.keys(localStorage).filter(k => /proef/i.test(k)).length === 0), 'er komt geen nieuwe sleutel op het apparaat');
  const andere = await (async () => { const o = await open(b, kind({ gezin: true }), 'zz71mm04'); await o.p.evaluate(() => { demoModus = false });
    const a = await o.p.evaluate(ids => ids.map(k => proefArm(k)).join(''), r.ids); await o.c.close(); return a })();
  ok(andere !== r.ids.map(k => r.arm[k]).join(''), 'een ander apparaat krijgt een andere verdeling');
  ok(!errs.length, 'geen fouten op de pagina ' + errs.join(' | '));
  await c.close();
  for (const [naam, extra] of [['school (pilot)', { pilot: true }], ['schoolaccount met gezin en pilot', { gezin: true, pilot: true }], ['zonder account', {}]]) {
    ({ p, c } = await open(b, kind(extra), 'k3x9q2ab')); await p.evaluate(() => { demoModus = false });
    const s = await p.evaluate(ids => ({ arm: ids.map(k => proefArm(k)).join(''), met: ids.some(k => { for (let x = 1; x <= 60; x++) { if (maakItem(k, { seed: x * 31, vorm: 'mc' }).fig) return true } return false }) }), r.ids);
    ok(s.arm === '' && s.met, `${naam}: doet niet mee en krijgt alle vragen, ook met plaatje`);
    await c.close();
  }
  await b.close();
  console.log(fouten ? fouten + ' fout(en)' : 'Werkvormen meten: proef beeldvragen in orde');
  process.exit(fouten ? 1 : 0);
})();
