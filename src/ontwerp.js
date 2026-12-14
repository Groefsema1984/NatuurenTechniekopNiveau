// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Ontwerpen in stappen (ronde 25, groep 5 tot en met klas 3) =====
// Een ontwerpopdracht doorloopt de ontwerpcyclus: probleem, eisen, ideeën, kiezen, maken en testen, verbeteren.
// Bij elke stap: wat je doet (op papier of met echte spullen) en één gerichte vraag die checkt of je de stap snapt.
// Vraagvormen wisselen (mc, meer, volg, volg, mc, meer): nooit drie keuzevragen achter elkaar.
//   mc   : o = [[tekst, goed(1/0), uitleg bij fout]]          één goed antwoord
//   meer : o = [[tekst, hoort erbij(1/0), uitleg bij fout]]  kies alle goede, de set moet precies kloppen
//   volg : o = [stap, stap, stap]                            in de goede volgorde aantikken
// Anoniem door ontwerp: er wordt niets bewaard of verstuurd; de stand staat alleen in het geheugen (OW).
const OW_STAPPEN = [
  { id: 'probleem', naam: 'Het probleem', uitleg: 'Een ontwerp lost een probleem op. Zeg eerst precies wat het moet kunnen.', doe: 'Schrijf in één zin op wat je ontwerp moet doen.' },
  { id: 'eisen', naam: 'De eisen', uitleg: 'Eisen zeggen waar het ontwerp aan moet voldoen. Later kijk je met de eisen of het gelukt is.', doe: 'Schrijf de eisen onder elkaar op.' },
  { id: 'ideeen', naam: 'Ideeën bedenken', uitleg: 'Bedenk meerdere ideeën voordat je kiest. Het eerste idee is niet altijd het beste.', doe: 'Maak van minstens drie ideeën een snelle schets.' },
  { id: 'kiezen', naam: 'Kiezen', uitleg: 'Kies het idee dat het best aan de eisen voldoet, niet het idee dat je het leukst vindt.', doe: 'Zet een sterretje bij het idee dat je kiest en schrijf erbij waarom.' },
  { id: 'testen', naam: 'Maken en testen', uitleg: 'Bouw je ontwerp en test het eerlijk: steeds op dezelfde manier, en liefst een paar keer.', doe: 'Bouw je ontwerp, test het en schrijf de uitkomst op.' },
  { id: 'verbeteren', naam: 'Verbeteren', uitleg: 'Een test die mislukt, laat zien wat beter kan. Verander één ding en test opnieuw.', doe: 'Schrijf op wat je verandert, en test nog een keer.' }
];
// Stap 3 (ideeën) is bij elke opdracht gelijk.
const OW_IDEEEN = { vorm: 'volg', v: 'Hoe bedenk je goede ideeën? Tik de stappen aan in de goede volgorde.', o: ['Bedenk zo veel mogelijk ideeën, ook gekke', 'Maak van elk idee een snelle schets', 'Schrijf bij elke schets of hij aan de eisen voldoet'] };
const ONTWERPEN = [
  { id: 'brug', b: 2, titel: 'Een brug van papier', ic: '🌉',
    opdracht: 'Maak een brug van papier tussen twee stapels boeken die 20 centimeter uit elkaar staan. Een speelgoedauto moet eroverheen kunnen.',
    spullen: 'Papier, plakband, twee stapels boeken, een speelgoedauto, een liniaal.',
    vragen: [
      { vorm: 'mc', v: 'Wat is het probleem dat je ontwerp moet oplossen?', o: [['Een auto moet over een gat van 20 cm kunnen', 1], ['Je moet een zo mooi mogelijke tekening maken', 0, 'Mooi mag, maar het gaat erom dat de auto over het gat kan.'], ['Je moet zo veel mogelijk papier gebruiken', 0, 'Hoeveel papier je gebruikt, is niet het probleem. De auto moet over het gat.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen voor deze brug? Kies ze allemaal.', o: [['De brug is minstens 20 cm lang', 1, 'Het gat is 20 cm, dus de brug moet minstens zo lang zijn.'], ['De brug draagt de speelgoedauto', 1, 'Dat is juist waar het om gaat: de auto moet eroverheen.'], ['De brug is rood', 0, 'De kleur staat niet in de opdracht. Dat is geen eis.'], ['Je maakt de brug van papier', 1, 'De opdracht zegt: een brug van papier. Dat is een eis.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest tussen drie ideeën. Tik de stappen aan in de goede volgorde.', o: ['Lees de eisen nog eens', 'Kijk bij elk idee of het aan de eisen voldoet', 'Kies het idee dat het best past'] },
      { vorm: 'mc', v: 'Je test twee bruggen. Wat is een eerlijke test?', o: [['Elke brug met dezelfde auto en hetzelfde gat', 1], ['De ene auto hard duwen en de andere zacht', 0, 'Dan verander je twee dingen tegelijk. Test elke brug op dezelfde manier.'], ['Alleen de brug testen die je het mooist vindt', 0, 'Dan weet je niet of de andere brug misschien sterker is.']] },
      { vorm: 'meer', v: 'De brug zakt in het midden door. Welke verbeteringen kunnen helpen? Kies ze allemaal.', o: [['Het papier vouwen als een harmonica', 1, 'Gevouwen papier buigt veel minder door dan plat papier.'], ['De zijkanten omhoog vouwen tot randen', 1, 'Randen maken de brug stijver, net als bij een goot.'], ['Het papier eerst nat maken', 0, 'Nat papier wordt slap en scheurt sneller.'], ['De brug korter maken dan 20 cm', 0, 'Dan haalt de brug de overkant niet meer. Dat is een eis.']] }
    ] },
  { id: 'bootje', b: 2, titel: 'Een bootje van folie', ic: '⛵',
    opdracht: 'Maak van één vel aluminiumfolie van 20 bij 20 centimeter een bootje dat zo veel mogelijk knikkers draagt zonder te zinken.',
    spullen: 'Aluminiumfolie, een bak water, knikkers, een liniaal.',
    vragen: [
      { vorm: 'mc', v: 'Wanneer is je bootje goed gelukt?', o: [['Als het veel knikkers draagt en blijft drijven', 1], ['Als het lijkt op een echte boot met zeil', 0, 'Hoe het eruitziet, is niet de opdracht. Het moet veel knikkers dragen.'], ['Als het in één minuut klaar is', 0, 'Snel klaar zijn is geen doel van deze opdracht.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen voor het bootje? Kies ze allemaal.', o: [['Je gebruikt één vel folie van 20 bij 20 cm', 1, 'Dat staat in de opdracht, dus het is een eis.'], ['Het bootje blijft drijven met knikkers erin', 1, 'Dat is het doel van het ontwerp.'], ['Het bootje heeft een zeil', 0, 'Een zeil staat niet in de opdracht.'], ['Het bootje is zo zwaar mogelijk', 0, 'Zwaar helpt niet. Dan zakt het bootje juist dieper.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest de vorm van je bootje. Tik de stappen aan in de goede volgorde.', o: ['Lees de eisen nog eens', 'Kijk bij elke schets hoe breed de bodem en hoe hoog de randen zijn', 'Kies de vorm die het meeste water opzij kan duwen'] },
      { vorm: 'mc', v: 'Bij je test rollen alle knikkers naar één kant en het bootje kantelt. Wat verander je?', o: [['Je legt de knikkers verspreid over de bodem', 1], ['Je gebruikt voortaan grotere knikkers', 0, 'Grotere knikkers zijn zwaarder. Het kantelen komt doordat ze aan één kant liggen.'], ['Je doet minder water in de bak', 0, 'De hoeveelheid water in de bak maakt voor het kantelen niet uit.']] },
      { vorm: 'meer', v: 'Je bootje zinkt al bij 10 knikkers. Welke verbeteringen kunnen helpen? Kies ze allemaal.', o: [['De bodem breder maken', 1, 'Een bredere bodem duwt meer water opzij, dus het bootje draagt meer.'], ['De randen een stukje hoger maken', 1, 'Met hogere randen kan het bootje dieper zakken voordat er water in loopt.'], ['Een gaatje in de bodem prikken', 0, 'Door een gaatje loopt water naar binnen en zinkt het bootje sneller.'], ['De folie dubbelvouwen tot een kleiner bootje', 0, 'Een kleiner bootje duwt minder water opzij en draagt minder.']] }
    ] },
  { id: 'ei', b: 3, titel: 'Een ei dat een val overleeft', ic: '🥚',
    opdracht: 'Ontwerp een verpakking waarmee een rauw ei een val van 2 meter heel overleeft. Je mag alleen papier, rietjes, plakband en elastiekjes gebruiken.',
    spullen: 'Rauwe eieren, papier, rietjes, plakband, elastiekjes, een vuilniszak om op te vangen. Een volwassene laat het ei vallen.',
    vragen: [
      { vorm: 'mc', v: 'Wat moet je ontwerp vooral doen?', o: [['De klap opvangen zodat het ei heel blijft', 1], ['Het ei zo snel mogelijk laten vallen', 0, 'Snel vallen maakt de klap juist harder.'], ['Het ei de hele tijd warm houden', 0, 'Warmte speelt geen rol. Het gaat om de klap op de grond.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen? Kies ze allemaal.', o: [['Het ei blijft heel na een val van 2 meter', 1, 'Dat is het doel van de opdracht.'], ['Je gebruikt alleen de genoemde materialen', 1, 'De opdracht noemt welke materialen mogen. Dat is een eis.'], ['De verpakking is van glas', 0, 'Glas staat niet in de lijst met materialen, en het breekt zelf.'], ['Je mag een gekookt ei gebruiken', 0, 'De opdracht zegt: een rauw ei.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest tussen je ideeën. Tik de stappen aan in de goede volgorde.', o: ['Lees de eisen nog eens', 'Bedenk bij elk idee hoe het de klap opvangt', 'Kies het idee dat het ei het best beschermt'] },
      { vorm: 'mc', v: 'Waarom test je je ontwerp een paar keer, steeds met een nieuw ei?', o: [['Eén keer kan toevallig goed of fout gaan', 1], ['Zo heb je meer eieren nodig voor de proef', 0, 'Dat is geen reden. Je herhaalt om toeval uit te sluiten.'], ['Eieren worden sterker als ze vaker vallen', 0, 'Een ei wordt niet sterker door te vallen.']] },
      { vorm: 'meer', v: 'Het ei breekt als de verpakking op een hoek valt. Wat kan helpen? Kies alles wat helpt.', o: [['Aan alle kanten iets veerkrachtigs maken', 1, 'Dan wordt de klap opgevangen, op welke kant hij ook valt.'], ['Een parachute van papier, zodat hij trager valt', 1, 'Trager vallen betekent een kleinere klap.'], ['De verpakking kleiner en harder maken', 0, 'Hard en klein vangt de klap juist minder op.'], ['Het ei van een grotere hoogte laten vallen', 0, 'Dat maakt de klap groter en is geen verbetering.']] }
    ] },
  { id: 'filter', b: 4, titel: 'Een waterfilter uit een fles', ic: '💧',
    opdracht: 'Ontwerp een filter van een plastic fles waarmee je modderig water helderder maakt. Drink het water nooit op: een filter haalt geen bacteriën weg.',
    spullen: 'Een plastic fles zonder bodem, watten of een stukje doek, fijn zand, grind, modderig water, twee glazen. Laat een volwassene de bodem van de fles afsnijden.',
    vragen: [
      { vorm: 'mc', v: 'Welk probleem lost je filter op?', o: [['Het haalt zand en vuil uit modderig water', 1], ['Het maakt water veilig om te drinken', 0, 'Nee: bacteriën gaan er gewoon doorheen. Je maakt het water alleen helderder.'], ['Het maakt modderig water snel warmer', 0, 'Een filter verandert de temperatuur niet. Het houdt vuil tegen.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen voor je filter? Kies ze allemaal.', o: [['Het water is na het filter helderder', 1, 'Dat is het doel van het ontwerp.'], ['Je gebruikt een plastic fles als buis', 1, 'Dat staat in de opdracht, dus het is een eis.'], ['Het water is daarna veilig om te drinken', 0, 'Dat kan dit filter niet. Het water blijft ondrinkbaar.'], ['Het filter is gemaakt van glas', 0, 'De opdracht zegt: een plastic fles.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest hoe je de lagen in de fles legt. Tik ze aan van boven naar beneden.', o: ['grind', 'fijn zand', 'watten'], na: 'Het grove grind bovenin houdt de grote stukken tegen. Het fijne zand vangt kleine deeltjes. De watten onderin houden het zand vast.' },
      { vorm: 'mc', v: 'Je wilt weten of een dikkere zandlaag beter filtert. Wat houd je gelijk?', o: [['De hoeveelheid en soort modderwater', 1], ['De dikte van de laag fijn zand', 0, 'Dat is juist wat je verandert. Al het andere houd je gelijk.'], ['Niets, je verandert alles tegelijk', 0, 'Dan weet je niet waardoor het verschil komt. Verander maar één ding.']] },
      { vorm: 'meer', v: 'Het gefilterde water is nog troebel. Wat kan helpen? Kies alles wat helpt.', o: [['Een dikkere laag fijn zand', 1, 'Een dikkere zandlaag houdt meer kleine deeltjes tegen.'], ['Het water nog een keer door het filter laten lopen', 1, 'Bij de tweede keer blijft er nog meer vuil achter.'], ['De watten onderin weglaten', 0, 'Zonder watten spoelt het zand mee naar beneden.'], ['Er meer modder in doen', 0, 'Dan wordt het water juist troebeler.']] }
    ] }
];
let OW = null;   // {id, s: stap, k: gekozen (mc) | set (meer) | volgorde (volg), af: bool}
const owBeschikbaar = () => { const b = band(S && S.niv || 1); return ONTWERPEN.filter(x => x.b <= Math.max(2, b)); };
function owLees(t) { if (typeof aoedeLees === 'function') aoedeLees([{ taal: 'nl', t }], { tempo: typeof leesTempo === 'function' ? leesTempo() : 1, aoedeTempo: typeof roosTempo === 'function' ? roosTempo() : 1 }); }
SCHERMEN.ontwerp = function (p = {}) {
  const x = ONTWERPEN.find(o => o.id === p.id);
  if (!x) {
    const bnaam = b => b === 2 ? 'vanaf groep 5' : b === 3 ? 'vanaf groep 7' : 'klas 1 tot en met 3';
    return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Ontwerpen</h1></div>
      <p class="zacht">Een ontwerper werkt in stappen: probleem, eisen, ideeën, kiezen, maken en testen, verbeteren. Kies een opdracht en doe het stap voor stap, met echte spullen. Bij elke stap krijg je één vraag.</p>
      <div class="begriplijst">${owBeschikbaar().map(o => `<button class="begriprij" onclick="go('ontwerp',{id:'${o.id}'})"><b>${o.ic} ${esc(o.titel)}</b><span class="zacht klein">${bnaam(o.b)}</span></button>`).join('')}</div>
      <p class="zacht klein" style="margin-top:16px">Er wordt niets bewaard of verstuurd. Je schetsen en uitkomsten maak je op papier.</p></div>${VOET()}`;
  }
  if (p.print) return owPrintKaart(x);
  if (!OW || OW.id !== x.id || p.opnieuw) OW = { id: x.id, s: 0, k: null, af: false };
  return owHtml(x);
};
function owHtml(x) {
  const s = OW.s;
  if (s >= OW_STAPPEN.length) return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('ontwerp')">← Ontwerpen</button><h1>${esc(x.titel)}</h1></div>
    <div class="kaart"><h2 style="margin-top:0">🏆 Je hebt de hele ontwerpcyclus doorlopen</h2><p>Probleem, eisen, ideeën, kiezen, maken en testen, verbeteren: zo werken echte ontwerpers ook. Vaak gaan ze daarna nog een rondje: testen en verbeteren tot het ontwerp aan alle eisen voldoet.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="knop" onclick="go('ontwerp',{id:'${x.id}',opnieuw:1})">Nog een keer</button><button class="knop zacht" onclick="go('ontwerp')">Andere opdracht</button></div></div></div>${VOET()}`;
  const st = OW_STAPPEN[s], q = x.vragen[s];
  const stip = OW_STAPPEN.map((t, i) => `<span class="owstip${i < s ? ' af' : i === s ? ' nu' : ''}" title="${esc(t.naam)}"></span>`).join('');
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('ontwerp')">← Ontwerpen</button><h1>${x.ic} ${esc(x.titel)}</h1></div>
    <div class="kaart"><p style="margin-top:0"><b>De opdracht:</b> ${esc(x.opdracht)}</p><p class="zacht klein"><b>Je hebt nodig:</b> ${esc(x.spullen)}</p><button class="knop zacht klein" onclick="go('ontwerp',{id:'${x.id}',print:1})">🖨️ Werkblad printen</button></div>
    <div class="kaart" style="margin-top:12px"><div class="owstippen" aria-label="Stap ${s + 1} van ${OW_STAPPEN.length}">${stip}</div>
      <span class="eyebrow" style="color:var(--knop)">Stap ${s + 1} van ${OW_STAPPEN.length}</span><h2 style="margin-top:4px">${esc(st.naam)}</h2>
      <p>${esc(st.uitleg)}</p><p class="owdoe"><b>Doe:</b> ${esc(st.doe)}</p>
      <h3 style="margin-bottom:6px">${esc(q.v)}</h3>
      <button class="knop zacht klein" style="margin-bottom:8px" onclick="owLees(owVoorleestekst())">🔊 Lees voor</button>
      <div id="owVraag">${owVraagHtml(q)}</div><div id="owFb" aria-live="polite"></div></div></div>${VOET()}`;
}
function owVoorleestekst() { const x = ONTWERPEN.find(o => o.id === OW.id), st = OW_STAPPEN[OW.s], q = x.vragen[OW.s];
  return [st.naam + '.', st.uitleg, 'Doe: ' + st.doe, q.v].concat(q.vorm === 'volg' ? [] : q.o.map(o => o[0] + '.')).join(' '); }
function owVraagHtml(q) {
  const x = ONTWERPEN.find(o => o.id === OW.id);
  if (q.vorm === 'volg') {
    if (!OW.volg) OW.volg = { rij: shuffle(q.o.map((t, i) => i)), gekozen: [] };
    return `<div class="owvolg">${OW.volg.rij.map(i => { const n = OW.volg.gekozen.indexOf(i); return `<button class="knop zacht owknop${n >= 0 ? ' kies' : ''}" ${OW.af || n >= 0 ? 'disabled' : ''} onclick="owVolg(${i})">${n >= 0 ? `<b>${n + 1}.</b> ` : ''}${esc(q.o[i])}</button>`; }).join('')}</div>
      ${OW.af ? '' : `<p class="zacht klein">Tik eerst de stap aan die als eerste komt.${OW.volg.gekozen.length ? ` <button class="knop zacht klein" onclick="OW.volg.gekozen=[];owTeken()">Opnieuw</button>` : ''}</p>`}`;
  }
  if (!OW.volgorde) OW.volgorde = shuffle(q.o.map((o, i) => i));
  const meer = q.vorm === 'meer', set = OW.k || [];
  return `<div class="owopties">${OW.volgorde.map(i => { const aan = meer ? set.includes(i) : OW.k === i;
    return `<button class="knop zacht owknop${aan ? ' kies' : ''}" ${OW.af ? 'disabled' : ''} aria-pressed="${aan}" onclick="owKies(${i})">${meer ? (aan ? '☑ ' : '☐ ') : ''}${esc(q.o[i][0])}</button>`; }).join('')}</div>
    ${meer && !OW.af ? '<button class="knop" style="margin-top:8px" onclick="owCheck()">Kijk na</button>' : ''}`;
}
function owTeken() { const x = ONTWERPEN.find(o => o.id === OW.id), el = document.getElementById('owVraag'); if (el) el.innerHTML = owVraagHtml(x.vragen[OW.s]); }
function owKies(i) {
  const x = ONTWERPEN.find(o => o.id === OW.id), q = x.vragen[OW.s]; if (OW.af) return;
  if (q.vorm === 'meer') { const set = OW.k || []; OW.k = set.includes(i) ? set.filter(j => j !== i) : set.concat(i); owTeken(); return; }
  OW.k = i; owTeken(); owCheck();
}
function owVolg(i) {
  const x = ONTWERPEN.find(o => o.id === OW.id), q = x.vragen[OW.s]; if (OW.af || OW.volg.gekozen.includes(i)) return;
  OW.volg.gekozen.push(i); owTeken();
  if (OW.volg.gekozen.length === q.o.length) owCheck();
}
// nakijken: bij een fout de uitleg bij die keuze en opnieuw proberen; bij goed door naar de volgende stap
function owCheck() {
  const x = ONTWERPEN.find(o => o.id === OW.id), q = x.vragen[OW.s], fb = document.getElementById('owFb'); if (!fb) return;
  let goed, tekst = '';
  if (q.vorm === 'mc') { goed = q.o[OW.k] && q.o[OW.k][1] === 1; if (!goed && q.o[OW.k]) tekst = q.o[OW.k][2]; }
  else if (q.vorm === 'meer') { const set = OW.k || []; const mis = q.o.map((o, i) => i).filter(i => (q.o[i][1] === 1) !== set.includes(i));
    goed = !mis.length; if (!goed) { const fout = mis.find(i => q.o[i][1] !== 1);   // eerst een foute keuze uitleggen, dan pas een gemiste
      tekst = fout != null ? 'Eén keuze klopt niet. ' + q.o[fout][2] : 'Je mist er nog een.'; } }
  else { goed = OW.volg.gekozen.every((v, j) => v === j); if (!goed) tekst = 'De volgorde klopt nog niet. Denk na: wat moet je weten voordat je de volgende stap kunt doen?'; }
  if (goed) { OW.af = true; owTeken();
    fb.innerHTML = `<p class="pasmelding" role="status">✅ Goed! ${q.vorm === 'meer' ? esc(q.o.filter(o => o[1] === 1).map(o => o[2]).filter(Boolean)[0] || '') : q.na ? esc(q.na) : ''}</p><button class="knop" onclick="owVolgende()">${OW.s + 1 < OW_STAPPEN.length ? 'Volgende stap →' : 'Klaar'}</button>`; }
  else { fb.innerHTML = `<p class="pasmelding" role="status" style="border-left-color:#c0392b;background:#fdf0ee">Nog niet. ${esc(tekst || '')}</p>`;
    if (q.vorm === 'volg') { OW.volg.gekozen = []; owTeken(); } }
}
function owVolgende() { OW.s++; OW.k = null; OW.af = false; OW.volg = null; OW.volgorde = null; go('ontwerp', { id: OW.id }); }

// Printbaar werkblad (ronde 26): de hele ontwerpcyclus op papier, met schrijfruimte per stap.
// Geen naamvak, geen prijs, geen link: het blad is anoniem en werkt ook zonder app.
function owPrintInhoud(x) {
  const ruimte = id => id === 'ideeen' ? '<div class="owschetsen"><div>Idee 1</div><div>Idee 2</div><div>Idee 3</div></div>'
    : id === 'testen' ? '<table class="pjprinttabel"><tr><th>Test</th><th>Wat gebeurde er?</th><th>Voldoet het aan de eisen?</th></tr><tr><td>1</td><td></td><td>☐ ja ☐ nee</td></tr><tr><td>2</td><td></td><td>☐ ja ☐ nee</td></tr><tr><td>3</td><td></td><td>☐ ja ☐ nee</td></tr></table>'
    : '<div class="lijnen"></div>';
  return `<div class="pjprintblad owprintblad">
    <h1 style="margin:0">${esc(x.titel)}</h1><p class="zacht">Ontwerpen · vanaf ${esc(BANDNAAM[x.b])}</p>
    <h2>De opdracht</h2><p>${esc(x.opdracht)}</p>
    <h2>Dit heb je nodig</h2><p>${esc(x.spullen)}</p>
    ${OW_STAPPEN.map((st, i) => `<div class="owprintstap"><h2>Stap ${i + 1}: ${esc(st.naam)}</h2><p class="zacht">${esc(st.uitleg)}</p><p><b>Doe:</b> ${esc(st.doe)}</p>${ruimte(st.id)}</div>`).join('')}
</div>`;
}
function owPrintKaart(x) { return `<div class="wrap smal printvel pjprint"><div class="top geenprint"><button class="terug" onclick="go('ontwerp',{id:'${x.id}'})">← Terug</button></div>
    ${owPrintInhoud(x)}
    <div class="voet geenprint" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button></div></div>`; }
