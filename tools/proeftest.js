// Werkvormen meten (besluit 25-12, keuring 16 en 19; r2 26-12): proef 'beeldvragen2'. Een thuiskind komt per leerdoel in
// groep n (met en zonder plaatje) of o (alleen zonder plaatje). De groep volgt uit de pseudoniem-id van het kind (S.id): op
// elk apparaat dezelfde, per leerdoel onafhankelijk, en er komt niets nieuws op het apparaat. School, pilot en demo doen niet
// mee en krijgen alles. Het event krijgt alleen proef:{vorm:groep} en pi mee. Ook: apparaatnummer per account (privacy 26-12).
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
    const ids = Object.keys(LD).filter(k => LD[k].proef === 'beeldvragen2');
    const groep = Object.fromEntries(ids.map(k => [k, proefGroep(k, 'beeldvragen2')]));
    const per = {}; for (const k of ids) { let met = 0, zonder = 0;
      for (let s = 1; s <= 120; s++) { const it = maakItem(k, { seed: s * 7919 + 3, vorm: 'mc' }); if (!it.proef || it.proef.beeldvragen2 !== groep[k]) return { fout: 'groep ' + k };
        if (it.pi) met++; else zonder++; if (!!it.pi !== !!it.fig) return { fout: 'pi zonder plaatje ' + k }; }
      per[k] = { met, zonder }; }
    const kz = maakItem(ids[0], { seed: 5, vorm: 'koppel' });
    const ex = itemExtra(maakItem(ids[0], { seed: 9, vorm: 'mc' }), { goed: true }, false);
    /* onafhankelijk per leerdoel: veel kinderen (ids) geven veel verschillende patronen, en twee leerdoelen stemmen ongeveer de helft overeen */
    const oud = S.id, pat = new Set(), gelijk = new Array(20).fill(0), N = 2000;
    for (let i = 0; i < N; i++) { S.id = 'kind-' + i + '-' + (i * 7919 % 1000); const g = ids.map(k => proefGroep(k, 'beeldvragen2')); pat.add(g.join(''));
      for (let j = 0; j < 20; j++) if (g[j] === g[j + 1]) gelijk[j]++ }
    S.id = oud;
    const nAandeel = (() => { let n = 0; for (let i = 0; i < N; i++) { S.id = 'x' + i; if (proefGroep(ids[0], 'beeldvragen2') === 'n') n++ } S.id = oud; return n / N })();
    const andereVorm = ids.filter(k => proefGroep(k, 'beeldvragen2') !== proefGroep(k, 'filmpjes')).length;
    return { ids, groep, per, koppelPi: kz.pi, ex, nogEens: ids.every(k => proefGroep(k, 'beeldvragen2') === groep[k]), patronen: pat.size, N, gelijk: gelijk.map(x => x / N), nAandeel, andereVorm };
  });
  ok(!r.fout, 'groep en pi kloppen per vraag ' + (r.fout || ''));
  ok(r.ids.length >= 10, `leerdoelen met de proef beeldvragen: ${r.ids.length}`);
  const n = r.ids.filter(k => r.groep[k] === 'n'), o = r.ids.filter(k => r.groep[k] === 'o');
  ok(n.length && o.length && Math.abs(n.length - o.length) <= r.ids.length * 0.4, `verdeling over n en o: ${n.length} en ${o.length}`);
  ok(o.every(k => r.per[k].met === 0 && r.per[k].zonder > 0), 'groep o krijgt geen enkele vraag met plaatje, wel lesstof');
  ok(n.every(k => r.per[k].met > 0 && r.per[k].zonder > 0), 'groep n krijgt vragen met en zonder plaatje');
  ok(r.nogEens, 'hetzelfde kind krijgt steeds dezelfde groep');
  ok(r.patronen >= r.N * 0.99, `onafhankelijk per leerdoel: ${r.patronen} verschillende patronen bij ${r.N} kinderen`);
  ok(r.gelijk.every(x => x > 0.44 && x < 0.56), 'twee leerdoelen stemmen bij ongeveer de helft van de kinderen overeen: ' + r.gelijk.map(x => x.toFixed(2)).join(' '));
  ok(r.nAandeel > 0.46 && r.nAandeel < 0.54, 'per leerdoel ongeveer de helft in groep n: ' + r.nAandeel);
  ok(r.andereVorm > r.ids.length * 0.25, 'een andere proefvorm geeft een andere verdeling (' + r.andereVorm + ' van ' + r.ids.length + ')');
  ok(r.koppelPi === 0, 'bij een koppelvraag telt het niet als beeldvraag (pi 0)');
  ok(r.ex.proef && /^[no]$/.test(r.ex.proef.beeldvragen2) && Object.keys(r.ex.proef).length === 1 && [0, 1].includes(r.ex.pi) && Object.keys(r.ex).every(k => ['vc', 'vt', 'kz', 'proef', 'pi'].includes(k)), 'het event krijgt alleen proef en pi erbij: ' + JSON.stringify(r.ex));
  ok(await p.evaluate(() => Object.keys(localStorage).filter(k => /proef/i.test(k)).length === 0), 'er komt geen nieuwe sleutel op het apparaat');
  const tweede = await (async () => { const x = await open(b, kind({ gezin: true }), 'zz71mm04'); await x.p.evaluate(() => { demoModus = false });
    const a = await x.p.evaluate(ids => ids.map(k => proefGroep(k, 'beeldvragen2')).join(''), r.ids); await x.c.close(); return a })();
  ok(tweede === r.ids.map(k => r.groep[k]).join(''), 'hetzelfde kind op een tweede apparaat zit in dezelfde groepen');
  const ander = await (async () => { const x = await open(b, kind({ gezin: true, id: 'T2' }), 'k3x9q2ab'); await x.p.evaluate(() => { demoModus = false });
    const a = await x.p.evaluate(ids => ids.map(k => proefGroep(k, 'beeldvragen2')).join(''), r.ids); await x.c.close(); return a })();
  ok(ander !== r.ids.map(k => r.groep[k]).join(''), 'een ander kind op hetzelfde apparaat krijgt een andere verdeling');
  ok(!errs.length, 'geen fouten op de pagina ' + errs.join(' | '));
  await c.close();
  /* uitzonderingen: zet telkens één vlag op een thuiskind dat wel meedoet; dan moet de groep leeg zijn en komen alle vragen terug */
  ({ p, c } = await open(b, kind({ gezin: true }), 'k3x9q2ab'));
  const uitz = await p.evaluate(ids => {
    demoModus = false; const basis = JSON.parse(JSON.stringify(S)), uit = {};
    const groepen = () => ids.map(k => proefGroep(k, 'beeldvragen2')).join('');
    const metPlaatje = () => ids.some(k => { for (let x = 1; x <= 60; x++) { if (maakItem(k, { seed: x * 31, vorm: 'mc' }).fig) return true } return false });
    uit.thuis = groepen().length === ids.length;
    for (const [naam, zet] of [['pilot', () => { S.pilot = true }], ['schoolaccount', () => { S.school = { naam: 'X' } }], ['demo', () => { S.demo = true }],
      ['schooldemo (democode)', () => { S.demoAcc = true }], ['demomodus', () => { demoModus = true }], ['zonder gezin', () => { delete S.gezin }], ['zonder id', () => { delete S.id }]]) {
      S = JSON.parse(JSON.stringify(basis)); demoModus = false; zet();
      uit[naam] = { groep: groepen(), met: metPlaatje() };
    }
    S = basis; demoModus = false; return uit;
  }, r.ids);
  ok(uitz.thuis, 'het thuiskind zelf doet mee (anders zegt de controle hieronder niets)');
  for (const [naam, s] of Object.entries(uitz)) if (naam !== 'thuis') ok(s.groep === '' && s.met, `${naam}: doet niet mee en krijgt alle vragen, ook met plaatje`);
  await c.close();
  /* privacy 26-12 + keuring 16 r3: school en thuis op één apparaat elk een eigen nummer; het oude gedeelde nummer wordt niet meer
     bijgeschreven en niet weggegooid (de server zet het om); pas na een sync met een omgezet nummer ('o...') haalt de app het weg */
  ({ p, c } = await open(b, kind({ gezin: true, tpa: { k3x9q2ab: { '2026-12-25': 300 } } }), 'k3x9q2ab'));
  const ap = await p.evaluate(() => { demoModus = false; const thuis = apparaatNr(); tijdPerApparaat('2026-12-26', 60);
    const tpa = JSON.parse(JSON.stringify(S.tpa)); const opnieuw = apparaatNr();
    const bewaar = S; S = Object.assign({}, S, { gezin: false, pilot: true, id: 'L9' }); const school = apparaatNr(); S = bewaar;
    const zonderO = tpaNaSync({ tpa: { k3x9q2ab: { d: 1 }, [thuis]: { d: 2 } } }), metO = tpaNaSync({ tpa: { k3x9q2ab: { d: 1 }, o1a2b3c4d: { d: 1 }, [thuis]: { d: 2 }, x: { d: 3 } } });
    return { thuis, opnieuw, school, tpa, oudeSleutel: localStorage.getItem('opn-apparaat'), sleutels: Object.keys(localStorage).filter(k => k.startsWith('opn-apparaat')),
      zonderO: Object.keys(zonderO.tpa).sort(), metO: Object.keys(metO.tpa).sort(), thuisNr: thuis } });
  ok(ap.thuis !== ap.school && ap.thuis !== 'k3x9q2ab' && ap.school !== 'k3x9q2ab', 'school- en thuisaccount op één apparaat krijgen elk een eigen nummer, niet het oude gedeelde');
  ok(ap.thuis === ap.opnieuw, 'hetzelfde account houdt zijn nummer');
  ok(/^p[a-z0-9]{8}$/.test(ap.thuis) && /^p[a-z0-9]{8}$/.test(ap.school), 'nieuwe nummers zijn p + 8 tekens: ' + ap.thuis + ' ' + ap.school);
  ok(ap.oudeSleutel === null, 'het oude gedeelde nummer staat niet meer op het apparaat');
  ok(ap.sleutels.length === 2 && ap.sleutels.every(k => /^opn-apparaat:[0-9a-f]{8}$/.test(k) && !/T1|L9/.test(k)), 'de sleutel op het apparaat bevat alleen een hash van het account: ' + ap.sleutels.join(' '));
  ok(ap.tpa.k3x9q2ab && ap.tpa.k3x9q2ab['2026-12-25'] === 300 && !ap.tpa.k3x9q2ab['2026-12-26'] && ap.tpa[ap.thuis]['2026-12-26'] === 60 && !ap.tpa[ap.thuis]['2026-12-25'], 'oude tijd blijft onder het oude nummer (niet gekopieerd, dus niet dubbel); nieuwe tijd onder het nieuwe: ' + JSON.stringify(ap.tpa));
  ok(ap.zonderO.join() === [ap.thuisNr, 'k3x9q2ab'].sort().join(), 'zonder omgezet nummer van de server blijft het oude nummer staan (anders zakt de tijd)');
  ok(ap.metO.join() === ['o1a2b3c4d', ap.thuisNr, 'x'].sort().join(), 'na een sync met een omgezet nummer haalt de app het oude nummer weg: ' + ap.metO.join());
  await c.close();
  await b.close();
  console.log(fouten ? fouten + ' fout(en)' : 'Werkvormen meten: proef beeldvragen in orde');
  process.exit(fouten ? 1 : 0);
})();
