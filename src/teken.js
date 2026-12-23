// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Teken het zelf (grote ronde 22-12, "leren door te tekenen") =====
// Het kind tekent eerst op papier een model (stroomkring, dag en nacht, schaduw, voedselketen, deeltjes).
// Daarna kiest het welke van drie tekeningen klopt en vergelijkt die met de eigen tekening.
// Het lampje is in alle drie de tekeningen uit: anders verklapt de tekening het antwoord.
// Zelf tekenen helpt bij het begrijpen van natuurwetenschap (Fiorella e.a., 2018, Educational Psychology Review).
// Anoniem door ontwerp: de tekening blijft op papier; er wordt niets bewaard of verstuurd (stand alleen in TK).
const TK_SVG = (inhoud,n) => `<svg class="fig" viewBox="0 0 300 160" role="img" aria-label="Tekening ${n}">${SVG_DEFS}<rect width="300" height="160" fill="#f7faf7"/>${inhoud}</svg>`;
const TK_BAT = `<rect x="30" y="55" width="40" height="60" rx="4" fill="#ffe082" stroke="#333" stroke-width="2"/><text x="50" y="78" text-anchor="middle" style="font-size:18px">+</text><text x="50" y="106" text-anchor="middle" style="font-size:20px">−</text>`;
const TK_LAMP = aan => `<circle cx="230" cy="70" r="22" fill="${aan?'#fff59d':'#eeeeee'}" stroke="#333" stroke-width="2"/><rect x="222" y="92" width="16" height="16" fill="#9e9e9e"/>${aan?'<g stroke="#f9a825" stroke-width="3"><line x1="230" y1="40" x2="230" y2="28"/><line x1="258" y1="70" x2="270" y2="70"/><line x1="202" y1="70" x2="190" y2="70"/></g>':''}`;
const TK_DRAAD = d => `<path d="${d}" stroke="#c62828" stroke-width="3" fill="none"/>`;
const TK_ZON = `<circle cx="40" cy="80" r="28" fill="#fdd835"/>`;
const TK_AARDE = kant => `<circle cx="210" cy="80" r="50" fill="#64b5f6"/>${kant==='rechts'?'<path d="M210 30 A50 50 0 0 1 210 130 Z" fill="#1e3a5f"/>':kant==='links'?'<path d="M210 30 A50 50 0 0 0 210 130 Z" fill="#1e3a5f"/>':'<path d="M160 80 A50 50 0 0 1 260 80 Z" fill="#1e3a5f"/>'}`;
const TK_BOOM = `<rect x="146" y="90" width="10" height="40" fill="#795548"/><circle cx="151" cy="78" r="22" fill="#43a047"/>`;
const TK_LAMPJE = `<circle cx="40" cy="40" r="16" fill="#fff59d" stroke="#333" stroke-width="2"/>`;
const TK_GROND = `<rect x="0" y="130" width="300" height="30" fill="#c8e6c9"/>`;
const TK_SCHADUW = (x,w) => `<ellipse cx="${x}" cy="134" rx="${w}" ry="6" fill="#555" opacity=".55"/>`;
const TK_DOOS = (t,x,k) => `<rect x="${x-38}" y="60" width="76" height="40" rx="8" fill="${k}"/><text x="${x}" y="86" text-anchor="middle" style="font-size:15px;font-weight:700">${t}</text>`;
const TK_PIJL = (x1,x2) => SVG_P(x1,80,x2,80);
// Eigen deeltjesposities (geen overlap: deeltjes raken elkaar hooguit, ijs en water ongeveer even vol)
const TK_VAST=[]; for(let r=0;r<4;r++) for(let k=0;k<5;k++) TK_VAST.push([18+k*15,75+r*15]);
const TK_VLOEI=[[16,120],[31,121],[46,119],[62,121],[78,120],[24,106],[40,105],[55,107],[71,105],[17,92],[33,91],[49,93],[66,91],[82,93],[26,77],[57,78],[74,77]];
const TK_GAS=[[24,38],[70,50],[42,82],[78,102],[20,118],[55,125]];
const TK_BAKJE = (dx,pos,r=6) => `<g transform="translate(${dx} 0)"><rect x="5" y="20" width="85" height="110" rx="4" fill="#fff" stroke="#333" stroke-width="2"/>${pos.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#1b8fb0"/>`).join('')}</g>`;
const TK_DTLABELS = `<text x="50" y="150" text-anchor="middle" style="font-size:13px">ijs</text><text x="150" y="150" text-anchor="middle" style="font-size:13px">water</text><text x="250" y="150" text-anchor="middle" style="font-size:13px">waterdamp</text>`;
const TEKEN = [
  { id:'schaduw', b:1, titel:'De schaduw van een boom', ic:'🌳',
    opdracht:'Teken een lamp en een boom. Teken ook de schaduw.',
    keuzes:[
      { goed:1, svg:TK_GROND+TK_LAMPJE+TK_BOOM+TK_SCHADUW(205,45) },
      { svg:TK_GROND+TK_LAMPJE+TK_BOOM+TK_SCHADUW(100,45), uitleg:'De schaduw valt niet naar de lamp toe. De boom houdt het licht tegen. Achter de boom is het donker.' },
      { svg:TK_GROND+TK_LAMPJE+TK_BOOM+TK_SCHADUW(110,30)+TK_SCHADUW(195,30), uitleg:'Met één lamp is er één schaduw. De schaduw valt achter de boom.' } ],
    check:['De schaduw ligt achter de boom.','Aan de kant waar de lamp niet is.'] },
  { id:'kring', b:2, titel:'Een lampje laten branden', ic:'💡',
    opdracht:'Teken een batterij, een lampje en de draden. Teken het zo dat het lampje brandt.',
    keuzes:[
      { goed:1, svg:TK_BAT+TK_LAMP(false)+TK_DRAAD('M50 55 L50 25 L190 25 L190 100 L222 100')+TK_DRAAD('M50 115 L50 140 L230 140 L230 108') },
      { svg:TK_BAT+TK_LAMP(false)+TK_DRAAD('M50 55 L50 25 L190 25 L190 100 L222 100'), uitleg:'Met één draad is de kring niet rond. De stroom gaat via het lampje van pool naar pool.' },
      { svg:TK_BAT+TK_LAMP(false)+TK_DRAAD('M50 55 L50 25 L190 25 L190 100 L222 100')+TK_DRAAD('M60 55 L60 35 L120 35 L120 140 L230 140 L230 108'), uitleg:'Beide draden zitten aan de pluspool. Dan kan de stroom niet rond. Eén draad moet naar de minpool.' } ],
    check:['Er loopt een draad van de pluspool naar het lampje.','Er loopt een draad van het lampje naar de minpool.','De kring is helemaal rond, zonder open plek.'] },
  { id:'dagnacht', b:2, titel:'Dag en nacht op aarde', ic:'🌍',
    opdracht:'Teken de zon en de aarde. Kleur de kant van de aarde waar het nacht is donker.',
    keuzes:[
      { goed:1, svg:TK_ZON+TK_AARDE('rechts') },
      { svg:TK_ZON+TK_AARDE('links'), uitleg:'Aan de kant waar de zon op schijnt, is het dag. Nacht is aan de kant die van de zon af ligt.' },
      { svg:TK_ZON+TK_AARDE('boven'), uitleg:'Nacht is niet boven of onder. Het is nacht aan de kant die van de zon af ligt.' } ],
    check:['De helft van de aarde naar de zon toe is licht.','De helft van de zon af is donker.'] },
  { id:'keten', b:2, titel:'Een voedselketen met pijlen', ic:'🦊',
    opdracht:'Teken een voedselketen met gras, een konijn en een vos. Zet pijlen tussen de plaatjes.',
    keuzes:[
      { goed:1, svg:TK_DOOS('gras',45,'#7cb342')+TK_PIJL(86,110)+TK_DOOS('konijn',150,'#bcaaa4')+TK_PIJL(191,215)+TK_DOOS('vos',255,'#ff8a65') },
      { svg:TK_DOOS('gras',45,'#7cb342')+TK_PIJL(110,86)+TK_DOOS('konijn',150,'#bcaaa4')+TK_PIJL(215,191)+TK_DOOS('vos',255,'#ff8a65'), uitleg:'De pijl wijst naar wie eet. Het konijn eet gras. Dus de pijl gaat van gras naar konijn.' },
      { svg:TK_DOOS('gras',45,'#7cb342')+TK_PIJL(86,110)+TK_DOOS('vos',150,'#ff8a65')+TK_PIJL(191,215)+TK_DOOS('konijn',255,'#bcaaa4'), uitleg:'Een vos eet geen gras. Het konijn eet het gras, en de vos eet het konijn.' } ],
    check:['Je begint bij de plant: het gras.','Elke pijl wijst naar het dier dat eet.'] },
  { id:'deeltjes', b:3, titel:'Deeltjes in ijs, water en waterdamp', ic:'❄️',
    opdracht:'Teken drie bakjes: ijs, water en waterdamp. Teken in elk bakje de deeltjes.',
    keuzes:[
      { goed:1, svg:TK_BAKJE(5,TK_VAST)+TK_BAKJE(105,TK_VLOEI)+TK_BAKJE(205,TK_GAS)+TK_DTLABELS },
      { svg:TK_BAKJE(5,TK_GAS)+TK_BAKJE(105,TK_VLOEI)+TK_BAKJE(205,TK_VAST)+TK_DTLABELS, uitleg:'Het is andersom. In ijs zitten de deeltjes vast in rijen. In waterdamp zitten ze ver uit elkaar.' },
      { svg:TK_BAKJE(5,TK_VAST)+TK_BAKJE(105,TK_VLOEI)+TK_BAKJE(205,TK_GAS,11)+TK_DTLABELS, uitleg:'De deeltjes worden niet groter als water verdampt. Ze komen alleen verder uit elkaar.' } ],
    check:['In ijs zitten de deeltjes vast in rijen.','In water zitten ze dicht bij elkaar, door elkaar.','In waterdamp zitten ze ver uit elkaar.','De deeltjes zijn overal even groot.'] },
];
let TK = null;   // {id, stap: 'teken' | 'kies' | 'klaar', volgorde, fout}
const tkBeschikbaar = () => { const b = band(S && S.niv || 1); return TEKEN.filter(x => x.b <= Math.max(2, b)); };
SCHERMEN.teken = function(p = {}) {
  const x = TEKEN.find(t => t.id === p.id);
  if (!x) return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Teken het zelf</h1></div>
    <p class="zacht">Pak een papier en een potlood. Eerst teken je zelf. Daarna kies je welke tekening klopt. Dan vergelijk je die met jouw tekening.</p>
    <div class="begriplijst">${tkBeschikbaar().map(t => `<button class="begriprij" onclick="go('teken',{id:'${t.id}'})"><b>${t.ic} ${esc(t.titel)}</b></button>`).join('')}</div>
    <p class="zacht klein" style="margin-top:16px">Je tekening blijft op papier. Er wordt niets bewaard of verstuurd.</p></div>${VOET()}`;
  if (!TK || TK.id !== x.id || p.opnieuw) TK = { id: x.id, stap: 'teken', volgorde: shuffle([0, 1, 2]), fout: null };
  const kop = `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('teken')">← Teken het zelf</button><h1>${x.ic} ${esc(x.titel)}</h1></div>`;
  if (TK.stap === 'teken') return kop + `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Stap 1 van 3</span><h2 style="margin-top:4px">Teken het zelf</h2>
    <p>${esc(x.opdracht)}</p><button class="knop zacht klein" onclick="tkLees(TEKEN.find(t=>t.id===TK.id).opdracht)">🔊 Lees voor</button>
    <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="TK.stap='kies';go('teken',{id:TK.id})">Ik ben klaar met tekenen</button></div></div></div>${VOET()}`;
  if (TK.stap === 'kies') return kop + `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Stap 2 van 3</span><h2 style="margin-top:4px">Welke tekening klopt?</h2>
    <button class="knop zacht klein" onclick="tkLees('Welke tekening klopt? Tik op de tekening die goed is.')">🔊 Lees voor</button>
    <div class="tkkeuzes">${TK.volgorde.map((i, n) => `<button class="knop zacht tkkeuze" aria-label="Tekening ${n + 1}" onclick="tkKies(${i})">${TK_SVG(x.keuzes[i].svg, n + 1)}</button>`).join('')}</div>
    <div id="tkFb" aria-live="polite">${TK.fout != null ? `<p class="pasmelding" role="status" style="border-left-color:#c0392b;background:#fdf0ee">Nog niet. ${esc(x.keuzes[TK.fout].uitleg)}</p>` : ''}</div></div></div>${VOET()}`;
  return kop + `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Stap 3 van 3</span><h2 style="margin-top:4px">Vergelijk met jouw tekening</h2>
    ${TK_SVG(x.keuzes.find(k => k.goed).svg, 1).replace('Tekening 1', 'De goede tekening')}
    <p>Kijk in jouw tekening. Klopt dit?</p><ul class="tkcheck">${x.check.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
    <button class="knop zacht klein" onclick="tkLees(['Kijk in jouw tekening. Klopt dit?'].concat(TEKEN.find(t=>t.id===TK.id).check).join(' '))">🔊 Lees voor</button>
    <p class="zacht">Klopt iets niet? Verbeter je tekening met een andere kleur.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="knop" onclick="go('teken',{id:TK.id,opnieuw:1})">Nog een keer</button><button class="knop zacht" onclick="go('teken')">Andere tekening</button></div></div></div>${VOET()}`;
};
function tkKies(i) { const x = TEKEN.find(t => t.id === TK.id); if (x.keuzes[i].goed) { TK.stap = 'klaar'; TK.fout = null } else TK.fout = i; go('teken', { id: TK.id }); }
function tkLees(t) { if (typeof aoedeLees === 'function') aoedeLees([{ taal: 'nl', t }], { tempo: typeof leesTempo === 'function' ? leesTempo() : 1, aoedeTempo: typeof roosTempo === 'function' ? roosTempo() : 1 }); }
