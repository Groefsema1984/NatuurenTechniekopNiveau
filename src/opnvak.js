// ===== Op Niveau-app: Natuur & Techniek op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// n = niveau op de gezamenlijke schaal van alle vakken (groep 3 = 1 ... groep 8 = 6, brugklas = 7), via opnSchaal in dossier.js.
// p = hoe ver op weg in dat niveau (gemiddelde van de zes domeinen), d = procent per domein (Mens, Natuur, Stoffen, Energie, Aarde, Techniek).
// Het leerlingdossier (opnDossierVak) staat in dossier.js.
const OPN_VAK = {
  id: 'natuur', naam: 'Natuur & Techniek',
  voortgang() {
    if (typeof S === 'undefined' || !S || !S.niv) return null;
    const d = DOMEINEN.map(x => domB(S.niv, x.id));
    return { n: opnSchaal(S.niv), p: d.reduce((a, b) => a + b, 0) / d.length, d, h: this.teHerhalen() };
  },
  // h = hoeveel er klaarstaat om te herhalen: herhalingen die op tijd terug moeten komen + fouten uit de foutenbank
  teHerhalen() { return onderhoudDue(dagEinde()).length + fbDue(dagEinde()).length; },
  slim() { if (S && S.niv) startOefen({ modus: 'slim' }); },
  herhaal() { if (!S || !S.niv) return; startOefen({ modus: onderhoudDue(dagEinde()).length ? 'herhaal' : fbDue(dagEinde()).length ? 'fouten' : 'slim' }); },
  // Slimme Start: de ronde is klaar, maar het blok van 10 minuten loopt nog (opnapp.js opnSlimNaRonde). Na het herhalen
  // nieuwe stof in het onderdeel dat het meest terugkwam (de motor kiest net boven wat je al kunt); daarna gewoon slim oefenen.
  verder(vorig) {
    if (!S || !S.niv) return;
    const c = vorig && vorig.ctx, tel = {};
    if (c && (c.modus === 'herhaal' || c.modus === 'fouten')) for (const k of vorig.recent || []) { const d = LD[k] && LD[k].dom; if (d) tel[d] = (tel[d] || 0) + 1; }
    const dom = Object.keys(tel).sort((a, b) => tel[b] - tel[a])[0];
    // Zelf een lager niveau gekozen (melding Economie 28-12): de Slimme Start gaat verder op dat niveau, niet terug naar het eigen niveau
    // (niet bij een opdracht van de docent; een los leerdoel gaat daarna verder met slim oefenen op dat niveau)
    if (c && c.niv && c.niv < S.niv && !c.opdracht && !['herhaal', 'fouten'].includes(c.modus)) return startOefen(c.modus === 'ld' || vorig.alGehad || c.les ? { modus: 'slim', niv: c.niv } : c, vorig && vorig.vormen);
    startOefen(dom && DOM[dom] ? { modus: 'domein', dom } : { modus: 'slim' }, vorig && vorig.vormen);
  },
  // Gratis instaptoets in de app (zie opnapp.js): een anonieme toestand op dit apparaat ('Gast', demo: er gaat niets naar
  // de server), groep of klas kiezen, de instaptoets, daarna dicht. Uitslag: niveau (gezamenlijke schaal) en per domein.
  test: {
    uitslagScherm: 'uitslag',
    heeftAccount() { return !!(S && !S.opnTest && (S.gezin || S.pilot || S.code || (S.id && S.naam))); },
    isTest() { return !!(S && S.opnTest); },
    start() { S = nieuweStaat(); Object.assign(S, { id: 'TEST-' + Math.random().toString(36).slice(2, 6).toUpperCase(), naam: 'Gast', demo: true, opnTest: true }); bewaar(false); go('klasKiezen'); },
    klaar() { return !!(S && S.opnTest && S.niv); },
    mag(scherm) { return ['klasKiezen', 'instapIntro', 'quiz', 'uitslag'].includes(scherm) || (scherm === 'home' && !S.niv && !!S.klas); },
    uitslag() { const pr = (S.plaatsing && S.plaatsing.profiel) || {}; return { n: opnSchaal(S.niv), delen: DOMEINEN.map(d => [d.naam, opnSchaal(pr[d.id] || S.niv)]) }; }
  }
};
// Naam van een N&T-niveau voor kind en ouder: groep of klas, zoals op het startscherm en in het ouderportaal (alleen tekst).
// N&T heeft twee niveaus in groep 6 en in groep 7, en twee in klas 3.
const NIV_NAMEN = ['', 'Groep 3', 'Groep 4', 'Groep 5', 'Groep 6', 'Groep 6 (verder)', 'Groep 7', 'Groep 7 (verder)', 'Groep 8', 'Klas 1', 'Klas 2', 'Klas 3', 'Klas 3 havo/vwo'];
function nivNaam(n) { return NIV_NAMEN[n] || ('Niveau ' + n); }
function nivKlein(n) { const t = nivNaam(n); return t.charAt(0).toLowerCase() + t.slice(1); }
// kort label voor de niveauladder (12 vakjes): 3 4 5 6 6+ 7 7+ 8 K1 K2 K3 K3+
function nivKort(n) { return ['', '3', '4', '5', '6', '6+', '7', '7+', '8', 'K1', 'K2', 'K3', 'K3+'][n] || String(n); }
