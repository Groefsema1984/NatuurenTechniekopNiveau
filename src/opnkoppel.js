// ===== Koppelen en de Op Niveau-app: haakjes voor Natuur & Techniek · © 2026 Op Niveau =====
// ui.js blijft gelijk aan de motor; daarom haken gezin.js (koppellink, iPad-beginscherm) en opnapp.js (winkel-app, startscherm,
// gratis instaptoets ?test=1, Slimme Start) hier aan go() en start() vast, net als in ui.js van Taal.
const _goZonderOpn = go;
go = function (naam, p) {
  const r = _goZonderOpn.apply(this, arguments);
  try { if (typeof opnKnop === 'function') opnKnop(scherm, scherm === 'welkom' || scherm === 'voorpagina'); } catch (e) { }
  return r;
};
// opstart: een koppelcode uit de link of het cookie gaat via gezinOpstart (al gekoppeld: gewoon verder of terug naar op-niveau.nl)
const _startZonderOpn = start;
start = function () {
  // gratis instaptoets (opnapp.js): een Gast-toestand op dit apparaat mag de gewone site niet overnemen
  try {
    const metTest = /[?&]test=1/.test(location.search);
    laad();
    if (S && S.opnTest && !metTest) {
      // Uitleg of de gewone site: geen instaptoets, gewoon de voorpagina (de uitslag blijft bewaard)
      OPN_TEST = false; try { sessionStorage.removeItem('opn-test'); } catch (e) { }
      S = null; return go(location.hash === '#inloggen' ? 'inloggen' : 'welkom');
    }
    // demo ("Probeer de demo"): er wordt niets bewaard, dus bij opnieuw openen begint de site weer bij de voorpagina
    if (S && S.demo && !S.opnTest) { S = null; try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-reserve'); } catch (e) { } return go(location.hash === '#inloggen' ? 'inloggen' : 'welkom'); }
    // opnieuw naar de instaptoets terwijl de vorige nog niet af was: altijd opnieuw beginnen met groep of klas kiezen
    if (S && S.opnTest && metTest && !S.niv) { S = null; try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-reserve'); } catch (e) { } }
  } catch (e) { }
  if ((GEZIN_KOPPEL || GEZIN_SLEUTEL) && GEZIN.url) {
    laad();
    if (gezinOpstart()) return;
    // al gekoppeld: de motor mag de code niet nog eens gebruiken, dus even zonder ouderomgeving door de gewone opstart
    const u = GEZIN.url; GEZIN.url = '';
    try { return _startZonderOpn.apply(this, arguments); } finally { GEZIN.url = u; }
  }
  return _startZonderOpn.apply(this, arguments);
};
// schoolkaartje (school.js): het account toont de school en een eigen voornaam (alleen op dit apparaat)
const _accountZonderSchool = SCHERMEN.account;
SCHERMEN.account = function () {
  const h = _accountZonderSchool.apply(this, arguments);
  return S && S.school && typeof schoolAccountHtml === 'function' ? h.replace('<h1>Account</h1>', '<h1>Account</h1>' + schoolAccountHtml()) : h;
};
// uitloggen met een schoolaccount: de leerling heeft geen herstelcode, maar het kaartje
const _uitloggenZonderSchool = uitloggen;
uitloggen = function () {
  if (!(S && S.school)) return _uitloggenZonderSchool.apply(this, arguments);
  if (!confirm('Weet je zeker dat je wilt uitloggen? Met de inlogcode van je kaartje kom je later weer binnen.')) return;
  sync().finally(() => { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-reserve'); localStorage.removeItem(OUTBOX); localStorage.removeItem(SYNC_KEY) } catch (e) { } S = null; go('welkom') });
};
// anoniem door ontwerp: een schoolaccount stuurt geen voornaam mee (de server gooit die ook weg, maar hij hoort het apparaat niet te verlaten)
const _apiZonderSchoolNaam = api;
api = function (actie, data, url) {
  if (actie === 'sync2' && data && data.staat && data.staat.school) data = Object.assign({}, data, { staat: Object.assign({}, data.staat, { naam: '', eigenNaam: '' }) });
  return _apiZonderSchoolNaam.apply(this, [actie, data, url]);
};
// na het opslaan stuurt de server de staat terug zonder school en voornaam (schoonStaat): die zetten we op het apparaat terug
const _syncZonderSchool = sync;
sync = async function () {
  const bew = S && S.school ? { school: S.school, eigenNaam: S.eigenNaam || '', naam: S.naam, srv: S.srv, klasinst: S.klasinst } : null;
  try { return await _syncZonderSchool.apply(this, arguments); }
  finally { if (bew && S && S.id) { Object.assign(S, bew); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } } }
};
// demo begint, net als de instaptoets, met groep of klas kiezen (niet vast op groep 7)
const _demoStartVast = demoStart;
demoStart = function () { _demoStartVast.apply(this, arguments); if (S && S.demo) { S.klas = ''; bewaar(false); go('klasKiezen'); } };
