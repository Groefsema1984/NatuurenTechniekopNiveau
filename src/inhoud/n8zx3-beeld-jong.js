// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Plaatjesvragen groep 3 en 4 (Sander 28-12: de schemavragen moeten echt voorkomen, keuring thread 16) =====
// Alleen functionele plaatjes: je hebt het plaatje nodig voor het antwoord. Geen letters en geen woorden in de tekening,
// want een kind in groep 3 leest nog niet vlot en letters botsen met de keuzeletters. Links en rechts mag wel.
const KL = {huid:'#f3c9a0', haar:'#6d4c41', lijn:'#5d4037', groen:'#4caf50', lucht:'#e8f4fb', grond:'#c9a77c', water:'#4fa3d1'};
const POP = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-58" r="16" fill="${KL.huid}"/><path d="M-16 -64 Q0 -84 16 -64" fill="${KL.haar}"/><rect x="-14" y="-40" width="28" height="42" rx="8" fill="#1b8fb0"/><line x1="-8" y1="2" x2="-10" y2="40" stroke="#37474f" stroke-width="8" stroke-linecap="round"/><line x1="8" y1="2" x2="10" y2="40" stroke="#37474f" stroke-width="8" stroke-linecap="round"/></g>`;

// ---------- Mens ----------
SCHEMA.jBeen = svg(320,240,'Een been van opzij. Het been is in het midden gebogen. Een pijl wijst naar de plek waar het buigt',
  `<rect width="320" height="240" fill="${KL.lucht}"/>
   <path d="M110 20 L150 120 L110 215" stroke="${KL.huid}" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M98 215 L165 215" stroke="${KL.lijn}" stroke-width="18" stroke-linecap="round"/>
   ${SVG_P(260,120,175,120)}`);
SCHEMA.jArm = svg(320,220,'Een arm van opzij. De arm is in het midden gebogen. Een pijl wijst naar de plek waar hij buigt',
  `<rect width="320" height="220" fill="${KL.lucht}"/>
   <path d="M40 160 L160 160 L200 50" stroke="${KL.huid}" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
   <circle cx="205" cy="38" r="20" fill="${KL.huid}"/>
   ${SVG_P(160,215,160,182)}`);
SCHEMA.jTand = svg(320,200,'Een mond met een rij witte tanden. In een van de tanden zit een zwart gaatje',
  `<rect width="320" height="200" fill="${KL.lucht}"/>
   <path d="M30 70 Q160 10 290 70 L290 130 Q160 190 30 130 Z" fill="#e57373"/>
   ${[60,100,140,180,220,260].map((x,i)=>`<rect x="${x-17}" y="70" width="34" height="46" rx="8" fill="#fff" stroke="#bdbdbd" stroke-width="2"/>${i===3?`<circle cx="${x}" cy="88" r="8" fill="#212121"/>`:''}`).join('')}`);

SCHEMA.jRuik = svg(320,220,'Een gezicht. Een pijl wijst naar de neus',
  `<rect width="320" height="220" fill="${KL.lucht}"/>
   <circle cx="150" cy="110" r="70" fill="${KL.huid}"/><path d="M80 95 Q150 5 220 95" fill="${KL.haar}"/>
   <circle cx="125" cy="98" r="7" fill="#212121"/><circle cx="175" cy="98" r="7" fill="#212121"/>
   <path d="M150 105 L140 130 L158 130" stroke="${KL.lijn}" stroke-width="4" fill="none"/><path d="M128 150 Q150 162 172 150" stroke="${KL.lijn}" stroke-width="4" fill="none"/>
   <ellipse cx="78" cy="112" rx="10" ry="18" fill="${KL.huid}"/><ellipse cx="222" cy="112" rx="10" ry="18" fill="${KL.huid}"/>
   ${SVG_P(300,172,160,124)}`);
SCHEMA.jOren = svg(360,220,'Naast een grote trommel staat een kind. Het kind houdt de handen tegen de oren',
  `<rect width="360" height="220" fill="${KL.lucht}"/><rect y="200" width="360" height="20" fill="${KL.grond}"/>
   <rect x="25" y="120" width="110" height="70" fill="#e53935"/><ellipse cx="80" cy="190" rx="55" ry="14" fill="#c62828"/><ellipse cx="80" cy="120" rx="55" ry="18" fill="#ef9a9a"/>
   <line x1="40" y1="60" x2="70" y2="114" stroke="#8d6e63" stroke-width="6"/>
   <g stroke="#1d3a6e" stroke-width="3" fill="none">${[18,34,50].map(r=>`<path d="M${150+r} ${110-r} Q${162+r} 110 ${150+r} ${110+r}"/>`).join('')}</g>
   <circle cx="270" cy="70" r="28" fill="${KL.huid}"/><path d="M242 64 Q270 30 298 64" fill="${KL.haar}"/>
   <rect x="252" y="100" width="36" height="62" rx="9" fill="#1b8fb0"/><line x1="262" y1="162" x2="260" y2="198" stroke="#37474f" stroke-width="8"/><line x1="278" y1="162" x2="280" y2="198" stroke="#37474f" stroke-width="8"/>
   <path d="M260 70 Q266 64 272 70 M280 70 Q286 64 292 70" stroke="#212121" stroke-width="3" fill="none" transform="translate(-6 0)"/>
   <path d="M254 106 L232 92 L240 72" stroke="${KL.huid}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M286 106 L308 92 L300 72" stroke="${KL.huid}" stroke-width="9" fill="none" stroke-linecap="round"/>
   <circle cx="241" cy="70" r="10" fill="#e0a87c"/><circle cx="299" cy="70" r="10" fill="#e0a87c"/>`);
SCHEMA.jStank = svg(360,220,'Een kind staat bij een open vuilnisbak met vliegjes erboven. Het kind knijpt in de eigen neus',
  `<rect width="360" height="220" fill="${KL.lucht}"/><rect y="200" width="360" height="20" fill="${KL.grond}"/>
   <path d="M40 110 L60 200 L140 200 L160 110 Z" fill="#78909c"/><rect x="32" y="98" width="136" height="14" rx="4" fill="#546e7a"/>
   <path d="M60 98 Q75 70 95 98 M100 98 Q115 75 130 98" fill="#8d6e63"/>
   ${[[70,55],[110,40],[140,65],[90,30]].map(([x,y])=>`<ellipse cx="${x-4}" cy="${y-4}" rx="4" ry="2" fill="#b0bec5"/><ellipse cx="${x+4}" cy="${y-4}" rx="4" ry="2" fill="#b0bec5"/><circle cx="${x}" cy="${y}" r="4" fill="#212121"/>`).join('')}
   <circle cx="270" cy="70" r="28" fill="${KL.huid}"/><path d="M242 64 Q270 30 298 64" fill="${KL.haar}"/>
   <rect x="252" y="100" width="36" height="62" rx="9" fill="#1b8fb0"/><line x1="262" y1="162" x2="260" y2="198" stroke="#37474f" stroke-width="8"/><line x1="278" y1="162" x2="280" y2="198" stroke="#37474f" stroke-width="8"/>
   <path d="M256 64 L266 68 M284 64 L274 68" stroke="#212121" stroke-width="3"/>
   <path d="M258 108 L244 98 L266 82" stroke="${KL.huid}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="269" cy="80" r="8" fill="#e0a87c"/>`);

SCHEMA.jBord = svg(340,220,'Een bord met een appel, een snoepje en een zakje chips',
  `<rect width="340" height="220" fill="${KL.lucht}"/>
   <ellipse cx="170" cy="120" rx="150" ry="85" fill="#fff" stroke="#bdbdbd" stroke-width="3"/>
   <circle cx="100" cy="115" r="32" fill="#e53935"/><path d="M100 84 Q104 70 112 66" stroke="${KL.lijn}" stroke-width="4" fill="none"/><ellipse cx="118" cy="78" rx="10" ry="5" fill="${KL.groen}"/>
   <path d="M160 120 L150 105 L150 135 Z M220 120 L230 105 L230 135 Z" fill="#ab47bc"/><circle cx="190" cy="120" r="22" fill="#ec407a"/>
   <rect x="245" y="80" width="55" height="75" rx="6" fill="#ffb300"/><path d="M245 92 L300 92" stroke="#e65100" stroke-width="4"/>`);
SCHEMA.jHanden = svg(340,200,'Twee paar handen. De handen links zijn vies, met bruine vlekken. De handen rechts zijn schoon',
  `<rect width="340" height="200" fill="${KL.lucht}"/>
   ${[[85,true],[255,false]].map(([x,vies])=>`<g>${[-30,30].map(d=>`<rect x="${x+d-22}" y="70" width="44" height="70" rx="14" fill="${KL.huid}"/>${[-15,-5,5,15].map(v=>`<rect x="${x+d+v-4}" y="40" width="8" height="36" rx="4" fill="${KL.huid}"/>`).join('')}`).join('')}${vies?[[-40,90],[-20,120],[25,100],[40,80],[10,130],[-30,60]].map(([a,b])=>`<circle cx="${x+a}" cy="${b}" r="7" fill="#795548"/>`).join(''):''}</g>`).join('')}`);

// ---------- Stoffen ----------
SCHEMA.jMagneet = svg(360,200,'Een magneet. Een paperclip zit tegen de magneet aan. Een blokje hout en een gum liggen er een eind vanaf',
  `<rect width="360" height="200" fill="${KL.lucht}"/>
   <path d="M60 40 L60 130 Q60 170 100 170 Q140 170 140 130 L140 40 L115 40 L115 130 Q115 145 100 145 Q85 145 85 130 L85 40 Z" fill="#e53935"/>
   <rect x="60" y="40" width="25" height="22" fill="#cfd8dc"/><rect x="115" y="40" width="25" height="22" fill="#cfd8dc"/>
   <path d="M66 12 L66 34 Q66 38 72 38 Q78 38 78 34 L78 16 Q78 12 74 12 L70 12" stroke="#78909c" stroke-width="3" fill="none"/>
   <rect x="210" y="130" width="50" height="40" fill="#a1887f"/><rect x="290" y="140" width="45" height="28" rx="4" fill="#f48fb1"/>`);
SCHEMA.jBak = svg(340,220,'Een bak met water. Een kurk drijft bovenop het water. Een steen ligt op de bodem',
  `<rect width="340" height="220" fill="${KL.lucht}"/>
   <rect x="40" y="60" width="260" height="140" fill="${KL.water}" opacity=".8"/>
   <path d="M40 40 L40 200 L300 200 L300 40" stroke="#607d8b" stroke-width="6" fill="none"/>
   <rect x="100" y="48" width="40" height="24" rx="6" fill="#d7a35e"/>
   <ellipse cx="220" cy="185" rx="34" ry="16" fill="#757575"/>`);

SCHEMA.jIjs = svg(320,220,'De zon schijnt op een ijsblokje. Om het ijsblokje ligt een plasje water',
  `<rect width="320" height="220" fill="${KL.lucht}"/>
   <circle cx="60" cy="50" r="30" fill="#fdd835"/>
   <ellipse cx="190" cy="175" rx="95" ry="20" fill="${KL.water}" opacity=".7"/>
   <rect x="160" y="130" width="60" height="50" rx="8" fill="#e1f5fe" stroke="#81d4fa" stroke-width="3"/>
   <g stroke="#fdd835" stroke-width="3">${[[95,70,140,110],[100,45,150,60],[85,85,120,130]].map(([a,b,c,d])=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join('')}</g>`);
SCHEMA.jPan = svg(320,220,'Een pan met water op een vuur. Het water borrelt en er komt damp uit',
  `<rect width="320" height="220" fill="${KL.lucht}"/>
   <path d="M120 200 Q130 170 140 200 Q150 160 160 200 Q170 170 180 200 Q190 165 200 200 Z" fill="#ff7043"/>
   <rect x="85" y="110" width="150" height="70" rx="8" fill="#78909c"/><rect x="235" y="125" width="55" height="10" rx="4" fill="#455a64"/>
   <rect x="92" y="105" width="136" height="20" fill="${KL.water}"/>
   ${[110,140,170,200].map(x=>`<circle cx="${x}" cy="112" r="7" fill="#e1f5fe"/>`).join('')}
   <g stroke="#b0bec5" stroke-width="5" fill="none" stroke-linecap="round">${[120,160,200].map(x=>`<path d="M${x} 90 Q${x-12} 70 ${x} 50 Q${x+12} 30 ${x} 15"/>`).join('')}</g>`);

SCHEMA.jKaars = svg(340,220,'Links een nieuwe, lange kaars die niet brandt. Rechts dezelfde kaars na een avond branden: hij is heel kort',
  `<rect width="340" height="220" fill="${KL.lucht}"/>
   <rect x="70" y="50" width="40" height="140" fill="#fff8e1" stroke="#ffcc80" stroke-width="2"/><line x1="90" y1="50" x2="90" y2="38" stroke="#212121" stroke-width="3"/>
   <rect x="230" y="160" width="40" height="30" fill="#fff8e1" stroke="#ffcc80" stroke-width="2"/><line x1="250" y1="160" x2="250" y2="148" stroke="#212121" stroke-width="3"/>
   <path d="M250 146 Q240 130 250 112 Q260 130 250 146 Z" fill="#ffa726"/>
   <rect x="40" y="190" width="260" height="10" fill="#8d6e63"/>${SVG_P(140,120,200,120)}`);
SCHEMA.jZeef = svg(320,220,'Een zeef boven een kom. In de zeef ligt zand. Er druppelt water uit de zeef in de kom',
  `<rect width="320" height="220" fill="${KL.lucht}"/>
   <path d="M80 50 Q160 150 240 50 Z" fill="#cfd8dc" stroke="#607d8b" stroke-width="4"/><line x1="240" y1="50" x2="300" y2="30" stroke="#607d8b" stroke-width="6"/>
   <path d="M105 60 Q160 115 215 60 Z" fill="#e0c36e"/>
   ${[[150,130],[165,145],[155,160],[170,120]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="7" fill="${KL.water}"/>`).join('')}
   <path d="M90 170 L110 210 L210 210 L230 170 Z" fill="#90a4ae"/><rect x="100" y="172" width="120" height="14" fill="${KL.water}"/>`);

// ---------- Krachten en licht ----------
SCHEMA.jDuw = svg(360,200,'Een kind staat achter een kar en duwt hem vooruit. Een pijl wijst van het kind af',
  `<rect width="360" height="200" fill="${KL.lucht}"/><rect y="180" width="360" height="20" fill="${KL.grond}"/>
   ${POP(90,140)}<line x1="102" y1="95" x2="140" y2="110" stroke="${KL.huid}" stroke-width="8" stroke-linecap="round"/>
   <rect x="140" y="95" width="120" height="60" rx="6" fill="#ff8a65"/><circle cx="165" cy="168" r="12" fill="#37474f"/><circle cx="235" cy="168" r="12" fill="#37474f"/>
   ${SVG_P(275,125,340,125)}`);
SCHEMA.jSlee = svg(360,200,'Een kind loopt voor een slee en heeft een touw in de hand. Het touw gaat naar de slee achter het kind',
  `<rect width="360" height="200" fill="#ffffff"/><rect y="170" width="360" height="30" fill="#e3f2fd"/>
   ${POP(270,130)}<line x1="258" y1="90" x2="232" y2="112" stroke="${KL.huid}" stroke-width="8" stroke-linecap="round"/>
   <line x1="230" y1="112" x2="150" y2="150" stroke="${KL.lijn}" stroke-width="3"/>
   <rect x="40" y="135" width="110" height="22" rx="4" fill="#8d6e63"/><path d="M35 165 L150 165 Q160 165 158 150" stroke="#455a64" stroke-width="5" fill="none"/>
   ${SVG_P(300,60,350,60)}`);
SCHEMA.jHelling = svg(380,220,'Twee hellingen met een bal bovenop. De helling links is steil. De helling rechts loopt bijna plat',
  `<rect width="380" height="220" fill="${KL.lucht}"/><rect y="200" width="380" height="20" fill="${KL.grond}"/>
   <path d="M20 200 L20 50 L160 200 Z" fill="#a1887f"/><circle cx="32" cy="38" r="13" fill="#e53935"/>
   <path d="M200 200 L200 160 L370 200 Z" fill="#a1887f"/><circle cx="212" cy="147" r="13" fill="#e53935"/>`);

SCHEMA.jSchaduw = svg(380,220,'Links staat de zon. In het midden staat een boom. Rechts van de boom ligt een donkere schaduw op het gras',
  `<rect width="380" height="220" fill="${KL.lucht}"/><rect y="170" width="380" height="50" fill="#9ccc65"/>
   <circle cx="45" cy="50" r="30" fill="#fdd835"/>
   <rect x="175" y="110" width="18" height="65" fill="${KL.lijn}"/><circle cx="184" cy="90" r="42" fill="#43a047"/>
   <path d="M193 172 L360 160 L360 186 L193 178 Z" fill="#33691e" opacity=".75"/>`);
SCHEMA.jZaklamp = svg(380,200,'Twee zaklampen. Uit de zaklamp links komt een lichtbundel. De zaklamp rechts geeft geen licht',
  `<rect width="380" height="200" fill="#263238"/>
   <rect x="20" y="85" width="80" height="30" rx="6" fill="#90a4ae"/><rect x="100" y="78" width="20" height="44" fill="#cfd8dc"/>
   <path d="M120 78 L190 40 L190 160 L120 122 Z" fill="#fff59d" opacity=".85"/>
   <rect x="230" y="85" width="80" height="30" rx="6" fill="#90a4ae"/><rect x="310" y="78" width="20" height="44" fill="#cfd8dc"/>`);

// ---------- Aarde en weer ----------
SCHEMA.jRegen = svg(320,220,'Een donkere wolk. Er vallen veel druppels uit. Daaronder staat een open paraplu',
  `<rect width="320" height="220" fill="#cfd8dc"/>
   <g fill="#78909c"><ellipse cx="130" cy="55" rx="70" ry="30"/><ellipse cx="190" cy="45" rx="55" ry="28"/></g>
   ${[[90,100],[130,95],[170,105],[210,98],[110,130],[150,125],[200,135],[240,120]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="9" fill="${KL.water}"/>`).join('')}
   <path d="M100 185 Q160 125 220 185 Z" fill="#e53935"/><line x1="160" y1="185" x2="160" y2="215" stroke="#37474f" stroke-width="4"/>`);
SCHEMA.jSneeuwpop = svg(320,220,'Een sneeuwpop in de tuin. Het gras is wit en er vallen witte vlokjes',
  `<rect width="320" height="220" fill="#b0bec5"/><rect y="175" width="320" height="45" fill="#fff"/>
   <circle cx="160" cy="150" r="40" fill="#fff"/><circle cx="160" cy="88" r="28" fill="#fff"/>
   <circle cx="151" cy="82" r="3" fill="#212121"/><circle cx="169" cy="82" r="3" fill="#212121"/><path d="M160 90 L180 95 L160 96 Z" fill="#ff7043"/>
   <rect x="138" y="52" width="44" height="10" fill="#37474f"/><rect x="146" y="28" width="28" height="26" fill="#37474f"/>
   ${[[40,40],[80,90],[250,50],[280,110],[220,20],[60,140],[290,160],[110,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('')}`);
SCHEMA.jRivier = svg(400,220,'Een berg links. Een rivier stroomt van de berg naar beneden, naar de zee rechts',
  `<rect width="400" height="220" fill="${KL.lucht}"/>
   <path d="M0 220 L0 120 L90 30 L200 160 L260 220 Z" fill="#8d6e63"/><path d="M70 50 L90 30 L110 55 Z" fill="#fff"/>
   <rect x="280" y="170" width="120" height="50" fill="${KL.water}"/>
   <path d="M92 60 C 110 110, 150 130, 190 160 C 230 185, 260 185, 290 185" stroke="${KL.water}" stroke-width="10" fill="none"/>
   ${SVG_P(205,150,250,168)}`);
SCHEMA.jDijk = svg(400,220,'Links hoog water van de zee. In het midden een dijk met gras. Rechts lager land met huizen',
  `<rect width="400" height="220" fill="${KL.lucht}"/>
   <rect x="0" y="90" width="160" height="130" fill="${KL.water}"/>
   <path d="M140 220 L190 70 L240 70 L300 220 Z" fill="#7cb342"/>
   <rect x="250" y="170" width="150" height="50" fill="#9ccc65"/>
   ${[300,355].map(x=>`<rect x="${x-18}" y="135" width="36" height="35" fill="#ffcc80"/><path d="M${x-24} 137 L${x} 115 L${x+24} 137 Z" fill="#c62828"/>`).join('')}`);

// ---------- Techniek ----------
SCHEMA.jPlant2 = svg(380,220,'Twee plantjes. Het plantje links staat in de zon en is groot en groen. Het plantje rechts stond in een donkere doos en is lang, dun en geel',
  `<rect width="380" height="220" fill="${KL.lucht}"/><circle cx="40" cy="40" r="24" fill="#fdd835"/>
   ${[[100,true],[280,false]].map(([x,licht])=>`<path d="M${x-35} 170 L${x-28} 205 L${x+28} 205 L${x+35} 170 Z" fill="#a1662f"/>
     <line x1="${x}" y1="170" x2="${x}" y2="${licht?70:55}" stroke="${licht?'#2e7d32':'#d4c26a'}" stroke-width="5"/>
     ${(licht?[[-25,110],[25,95],[-22,80]]:[[-10,110],[10,75]]).map(([d,y])=>`<ellipse cx="${x+d}" cy="${y}" rx="${licht?24:10}" ry="${licht?10:5}" fill="${licht?KL.groen:'#e6d77a'}"/>`).join('')}`).join('')}
   <rect x="225" y="40" width="110" height="170" fill="#37474f" opacity=".45"/><rect x="225" y="40" width="110" height="170" fill="none" stroke="#263238" stroke-width="5"/>`);
SCHEMA.jIjs2 = svg(380,200,'Twee schoteltjes met een ijsblokje. Links in de zon: het ijsblokje is bijna weg, er ligt veel water. Rechts in de schaduw: het ijsblokje is nog groot',
  `<rect width="190" height="200" fill="#fff9c4"/><rect x="190" width="190" height="200" fill="#cfd8dc"/>
   <circle cx="40" cy="40" r="24" fill="#fdd835"/>
   ${[[95,true],[285,false]].map(([x,zon])=>`<ellipse cx="${x}" cy="165" rx="70" ry="16" fill="#fff" stroke="#bdbdbd" stroke-width="2"/>
     <ellipse cx="${x}" cy="160" rx="${zon?55:25}" ry="${zon?10:6}" fill="${KL.water}" opacity=".7"/>
     <rect x="${x-(zon?10:28)}" y="${zon?145:105}" width="${zon?20:56}" height="${zon?14:54}" rx="6" fill="#e1f5fe" stroke="#81d4fa" stroke-width="3"/>`).join('')}`);
SCHEMA.jTorens = svg(380,220,'Twee torens van blokken. De toren links is onderaan breed en bovenaan smal. De toren rechts is onderaan smal en bovenaan breed',
  `<rect width="380" height="220" fill="${KL.lucht}"/><rect y="200" width="380" height="20" fill="${KL.grond}"/>
   <rect x="40" y="160" width="120" height="40" fill="#42a5f5"/><rect x="60" y="120" width="80" height="40" fill="#66bb6a"/><rect x="80" y="80" width="40" height="40" fill="#ffca28"/>
   <rect x="270" y="160" width="40" height="40" fill="#ffca28"/><rect x="250" y="120" width="80" height="40" fill="#66bb6a"/><rect x="230" y="80" width="120" height="40" fill="#42a5f5"/>`);
SCHEMA.jBrug = svg(400,220,'Twee bruggen over een sloot met een speelgoedauto erop. De brug links is een dikke plank en blijft recht. De brug rechts is van dun papier. Die zakt door en de auto zakt mee in het water',
  `<rect width="400" height="220" fill="${KL.lucht}"/>
   ${[[0,true],[205,false]].map(([x,dik])=>`<rect x="${x}" y="130" width="40" height="90" fill="${KL.grond}"/><rect x="${x+155}" y="130" width="40" height="90" fill="${KL.grond}"/>
     <rect x="${x+40}" y="160" width="115" height="60" fill="${KL.water}"/>
     ${dik?`<rect x="${x+25}" y="118" width="145" height="14" fill="#8d6e63"/>`:`<path d="M${x+25} 128 Q${x+97} 205 ${x+170} 128" stroke="#9e9e9e" stroke-width="5" fill="none"/>`}
     ${dik?`<rect x="${x+77}" y="96" width="40" height="18" rx="5" fill="#e53935"/><circle cx="${x+86}" cy="116" r="5" fill="#212121"/><circle cx="${x+108}" cy="116" r="5" fill="#212121"/>`:`<g transform="rotate(18 ${x+97} 165)"><rect x="${x+77}" y="150" width="40" height="18" rx="5" fill="#e53935"/><circle cx="${x+86}" cy="170" r="5" fill="#212121"/><circle cx="${x+108}" cy="170" r="5" fill="#212121"/></g>`}`).join('')}`);
SCHEMA.jStekker = svg(380,200,'Een lamp op een tafel. Het snoer van de lamp ligt op de vloer. De stekker zit niet in het stopcontact',
  `<rect width="380" height="200" fill="${KL.lucht}"/><rect y="180" width="380" height="20" fill="${KL.grond}"/>
   <path d="M60 60 L140 60 L120 20 L80 20 Z" fill="#f5f5f5" stroke="#9e9e9e" stroke-width="2"/><rect x="96" y="60" width="8" height="80" fill="#757575"/><rect x="70" y="140" width="60" height="10" fill="#757575"/>
   <path d="M130 145 Q200 190 230 170" stroke="#424242" stroke-width="4" fill="none"/><rect x="228" y="160" width="24" height="18" rx="3" fill="#424242"/><line x1="252" y1="165" x2="262" y2="165" stroke="#9e9e9e" stroke-width="3"/><line x1="252" y1="173" x2="262" y2="173" stroke="#9e9e9e" stroke-width="3"/>
   <rect x="320" y="90" width="44" height="44" rx="6" fill="#fff" stroke="#9e9e9e" stroke-width="3"/><circle cx="335" cy="112" r="4" fill="#424242"/><circle cx="349" cy="112" r="4" fill="#424242"/>`);
SCHEMA.jSpijker = svg(360,200,'Een plank. Een spijker steekt half uit de plank omhoog',
  `<rect width="360" height="200" fill="${KL.lucht}"/>
   <rect x="40" y="120" width="280" height="45" fill="#d7a35e"/><path d="M60 135 Q120 128 180 138 M200 150 Q260 142 300 150" stroke="#b07c3c" stroke-width="3" fill="none"/>
   <rect x="176" y="60" width="8" height="62" fill="#9e9e9e"/><rect x="164" y="54" width="32" height="8" rx="3" fill="#757575"/>`);

vragen('M',[
 '1|lichaam|{jBeen}Waar wijst de pijl naar?|Naar de knie|Naar de voet § De voet staat onderaan op de grond.|Naar de heup § De heup zit helemaal bovenaan het been.|Naar de enkel § De enkel zit vlak boven de voet.|De pijl wijst naar het midden. Daar buigt je knie.',
 '1|lichaam|{jArm}Hoe heet de plek bij de pijl?|De elleboog|De knie § Een knie zit in je been. Dit is een arm.|De pols § De pols zit bij je hand. De pijl wijst naar het midden.|De schouder § De schouder zit bovenaan. De pijl wijst naar het midden.|In het midden zit je elleboog. Daar buigt je arm.',
 '1|lichaam|{jTand}Wat zie je in één tand?|Een gaatje|Een losse tand § Alle tanden zitten vast. Kijk naar het zwarte stipje.|Een beugel § Een beugel zit om alle tanden heen.|Niets bijzonders § Kijk goed. In één tand zit een zwart stipje.|Een gaatje komt vaak door snoep. Poets twee keer per dag.',
 '1|zintuig|{jRuik}Wat doe je met dit deel?|Ruiken|Horen § Horen doe je met je oren. De pijl wijst naar je neus.|Proeven § Proeven doe je met je tong. De pijl wijst naar je neus.|Kijken § Kijken doe je met je ogen. De pijl wijst naar je neus.|Met je neus ruik je hoe iets geurt.',
 '1|zintuig|{jOren}Waar heeft dit kind last van?|Van hard geluid|Van fel licht § Dan doe je je ogen dicht. Dit kind houdt zijn oren dicht.|Van een vieze geur § Dan knijp je in je neus. Dit kind houdt zijn oren dicht.|Van de kou § Dan trek je een jas aan. Dit kind houdt zijn oren dicht.|De trommel maakt hard geluid. Daarom houdt het kind zijn oren dicht.',
 '1|zintuig|{jStank}Waarom knijpt dit kind in zijn neus?|Het stinkt hier|Het is hier te koud § Bij kou trek je een jas aan. Kijk naar de vuilnisbak.|Het is hier te lawaaiig § Bij lawaai houd je je oren dicht.|Het is hier te donker § Kijk goed. Het is licht.|Een open vuilnisbak stinkt. Je neus ruikt dat.',
 '1|gezond|{jBord}Welk gezond eten ligt op dit bord?|Een appel|Een banaan § Een banaan is gezond. Maar hij ligt niet op het bord.|Een snoepje § Het snoepje ligt er wel. Snoep is niet gezond.|Een zak chips § De chips liggen er wel. Chips zijn niet gezond.|Fruit is gezond. Snoep en chips eet je af en toe.',
 '1|gezond|{jHanden}Welke handen moet je nog wassen?|De handen links|De handen rechts § De handen rechts zijn al schoon.|Allebei § De handen rechts hebben geen vlekken. Die zijn schoon.|Geen van beide § De handen links zijn vies. Zie je de vlekken?|Was je handen met zeep. Dan zijn ze weer schoon.'
]);
vragen('S',[
 '1|eigen|{jMagneet}Wat trekt de magneet aan?|De paperclip|Het blokje hout § Het hout ligt er los naast. Hout trekt een magneet niet aan.|De gum § De gum ligt er los naast. Een magneet trekt geen gum aan.|Niets § Kijk goed. De paperclip zit tegen de magneet.|Een magneet trekt ijzer aan. Een paperclip is van ijzer.',
 '1|eigen|{jBak}Wat ligt er onderin de bak?|De steen|De kurk § De kurk blijft bovenop het water drijven.|Het water § Water ligt niet op de bodem. Het vult de bak.|Niets § Kijk goed. Onderin de bak ligt iets grijs.|Een steen zinkt. Een kurk drijft.',
 '1|fase|{jIjs}Wat gebeurt er met dit ijsblokje?|Het smelt|Het groeit § Het ijsblokje wordt niet groter. Er komt water omheen.|Het bevriest § Het is al ijs. In de zon wordt het water.|Het kookt § Koken doe je in een hete pan.|In de warmte wordt ijs weer water. Dat heet smelten.',
 '1|fase|{jPan}Wat doet het water in de pan?|Het kookt|Het bevriest § Bevriezen gebeurt in de kou. Deze pan staat op het vuur.|Het smelt § Smelten doet ijs. Dit water borrelt.|Niets § Kijk goed. Er komen bellen en damp uit.|Heet water borrelt en dampt. Dat heet koken.',
 '1|reactie|{jKaars}Wat is er met de kaars gebeurd?|Hij is korter geworden|Hij is gegroeid § De kaars rechts is juist veel korter.|Hij is gesmolten tot water § Kaarsvet wordt geen water. Het brandt op.|Er is niets gebeurd § Kijk goed. De kaars rechts is veel korter.|Een brandende kaars wordt steeds korter. Het vet brandt op.',
 '1|reactie|{jZeef}Wat blijft er in de zeef liggen?|Het zand|Het water § Het water druppelt eruit, in de kom.|De kom § De kom staat onder de zeef.|Niets § Kijk goed. Er ligt geel zand in de zeef.|De gaatjes zijn te klein voor het zand. Water gaat erdoor.'
]);
vragen('K',[
 '1|kracht|{jDuw}Wat doet dit kind met de kar?|Duwen|Trekken § Bij trekken loop je voor de kar. Dit kind staat erachter.|Tillen § De kar blijft op de grond. Het kind tilt niet.|Gooien § Een kar gooi je niet. Het kind duwt hem vooruit.|Het kind duwt de kar van zich af. Dat zie je aan de pijl.',
 '1|kracht|{jSlee}Wat doet dit kind met de slee?|Trekken|Duwen § Bij duwen sta je achter de slee. Dit kind loopt ervoor.|Tillen § De slee blijft op de sneeuw. Het kind tilt niet.|Schoppen § Het kind schopt niet. Het heeft een touw vast.|Het kind trekt de slee met een touw.',
 '1|kracht|{jHelling}Welke bal rolt het hardst naar beneden?|De bal links|De bal rechts § Rechts is de helling bijna plat. Daar rolt de bal langzaam.|Allebei even hard § De hellingen zijn niet even steil.|Geen van beide § Een bal op een helling gaat wel rollen.|Op een steile helling rolt een bal hard.',
 '1|licht|{jSchaduw}Waar ligt de schaduw van de boom?|Rechts van de boom|Links van de boom § Links staat de zon. De schaduw valt aan de andere kant.|Boven de boom § Een schaduw ligt op de grond.|Er is geen schaduw § Kijk goed. Er ligt een donkere plek op het gras.|De boom houdt het licht tegen. Achter de boom komt schaduw.',
 '1|licht|{jZaklamp}Welke zaklamp geeft licht?|De zaklamp links|De zaklamp rechts § Uit de zaklamp rechts komt geen licht.|Allebei § Bij de zaklamp rechts zie je geen lichtbundel.|Geen van beide § Kijk goed. Uit de zaklamp links komt licht.|Waar licht is, zie je een gele bundel.'
]);
vragen('A',[
 '1|weer|{jRegen}Wat voor weer is het?|Het regent|Het sneeuwt § Sneeuw bestaat uit witte vlokjes. Hier vallen druppels.|Het is zonnig § Je ziet geen zon. Je ziet een donkere wolk.|Het mist § Bij mist zie je bijna niets. Hier vallen druppels.|Uit de wolk vallen druppels. Dan heb je een paraplu nodig.',
 '1|weer|{jSneeuwpop}Welk seizoen zie je hier?|De winter|De zomer § In de zomer is het warm. Dan smelt een sneeuwpop.|De lente § In de lente groeien bloemen. Hier ligt sneeuw.|De herfst § In de herfst vallen blaadjes. Hier ligt sneeuw.|Sneeuw en een sneeuwpop horen bij de winter.',
 '1|aarde|{jRivier}Waar stroomt het water van de rivier naartoe?|Naar de zee|Naar de top van de berg § Water stroomt niet omhoog. Het gaat naar beneden.|Naar de wolk § De rivier stroomt over de grond.|Nergens heen § Kijk naar de pijl. Het water stroomt.|Water stroomt van hoog naar laag. Zo komt het in zee.',
 '1|aarde|{jDijk}Wat houdt het water tegen?|De dijk|De huizen § De huizen staan achter de dijk.|Het gras § Het gras groeit op de dijk. De dijk zelf houdt het water tegen.|Niets § Kijk goed. Er ligt een hoge dijk tussen.|Een dijk is een hoge wal. Zo blijft het land droog.'
]);
vragen('T',[
 '1|onderzoek|{jPlant2}Welk plantje kreeg geen licht?|Het plantje rechts|Het plantje links § Het plantje links is groot en groen. Het kreeg licht.|Allebei § Het plantje links stond in de zon.|Geen van beide § Het plantje rechts stond in een donkere doos.|Zonder licht wordt een plant geel en slap.',
 '1|onderzoek|{jIjs2}Welk ijsblokje stond in de zon?|Het ijsblokje links|Het ijsblokje rechts § Rechts is het schaduw. Dat ijsblokje is nog groot.|Allebei § Rechts staat het ijsblokje in de schaduw.|Geen van beide § Links schijnt de zon op het ijsblokje.|In de zon smelt ijs sneller. Links is het bijna weg.',
 '1|ontwerp|{jTorens}Welke toren staat het stevigst?|De toren links|De toren rechts § Die is onderaan smal. Hij valt snel om.|Allebei even stevig § Kijk naar de onderkant. Die is niet even breed.|Geen van beide § De toren links staat stevig.|Een toren met een brede onderkant staat stevig.',
 '1|ontwerp|{jBrug}Welke brug is het stevigst?|De brug links|De brug rechts § Die brug is van dun papier. Hij zakt door.|Allebei § De brug rechts zakt door.|Geen van beide § De dikke plank links blijft recht.|Een dikke plank buigt niet door. Daarop kan de auto staan.',
 '1|techniek|{jStekker}Waarom brandt de lamp niet?|De stekker zit er niet in|De kap is wit § Een witte kap laat licht door. Kijk naar de stekker.|Het snoer is te lang § Een lang snoer geeft ook stroom.|De lamp staat op de grond § Ook op de grond kan een lamp branden.|Een lamp heeft stroom nodig. Doe de stekker in het stopcontact.',
 '1|techniek|{jSpijker}Wat heb je hier nodig?|Een hamer|Een schaar § Een schaar knipt. Een spijker sla je erin.|Een zaag § Een zaag maakt de plank stuk. De spijker gaat er niet in.|Een kwast § Met een kwast verf je. De spijker blijft dan zitten.|Met een hamer sla je de spijker erin.'
]);

// ===== Plaatjesvragen groep 5 en 6 (band 2, Sander 28-12, keuring thread 16) =====
// Letters P, Q, R en S staan in het plaatje bij het deel waar ze bij horen. De keuzes zijn alleen de letter.
const LT = (x,y,t,g=18) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${g}px;font-weight:700" fill="#1d3a6e">${t}</text>`;

SCHEMA.kOog = svg(340,200,'Een oog van dichtbij. Een pijl wijst naar de kleine haartjes aan de rand van het ooglid',
  `<rect width="340" height="200" fill="${KL.lucht}"/>
   <path d="M40 100 Q170 0 300 100 Q170 200 40 100 Z" fill="#fff" stroke="${KL.lijn}" stroke-width="4"/>
   <circle cx="170" cy="100" r="42" fill="#6d9bc3"/><circle cx="170" cy="100" r="18" fill="#212121"/><circle cx="160" cy="90" r="6" fill="#fff"/>
   <path d="M40 100 Q170 0 300 100" fill="none" stroke="${KL.huid}" stroke-width="14"/>
   <g stroke="#3e2723" stroke-width="3">${[70,100,130,160,190,220,250,275].map((x,i)=>{const y=100-Math.sin(Math.PI*(x-40)/260)*50;return `<line x1="${x}" y1="${y}" x2="${x+(x<170?-6:6)}" y2="${y-16}"/>`}).join('')}</g>
   <path d="M60 30 Q170 -20 280 30" stroke="${KL.haar}" stroke-width="10" fill="none"/>
   ${SVG_P(320,15,262,52)}`);
SCHEMA.kNeusDicht = svg(320,200,'Een kind met een doek voor de ogen knijpt met één hand in de eigen neus. Met de andere hand stopt het een stukje appel in de mond',
  `<rect width="320" height="200" fill="${KL.lucht}"/>
   <circle cx="150" cy="100" r="70" fill="${KL.huid}"/><path d="M80 85 Q150 -5 220 85" fill="${KL.haar}"/>
   <rect x="82" y="78" width="136" height="26" rx="8" fill="#5c6bc0"/>
   <path d="M150 105 L140 128 L158 128" stroke="${KL.lijn}" stroke-width="4" fill="none"/>
   <ellipse cx="150" cy="150" rx="18" ry="9" fill="#e57373"/>
   <path d="M232 200 L215 150 L170 122" stroke="#e0a87c" stroke-width="16" fill="none" stroke-linecap="round"/>
   <ellipse cx="136" cy="118" rx="9" ry="14" fill="#e0a87c" stroke="#8d6e63" stroke-width="3"/><ellipse cx="164" cy="118" rx="9" ry="14" fill="#e0a87c" stroke="#8d6e63" stroke-width="3"/>
   <path d="M70 200 L95 160 L128 152" stroke="#e0a87c" stroke-width="16" fill="none" stroke-linecap="round"/>
   <path d="M128 142 L150 150 L128 160 Z" fill="#fff59d" stroke="#c62828" stroke-width="4"/>`);

SCHEMA.kBeweeg = staafGrafiek('Staafgrafiek: zoveel minuten bewegen vier kinderen per dag. P: 30, Q: 75, R: 45, S: 50. Een stippellijn staat bij 60 minuten','minuten per dag',[['P',30],['Q',75],['R',45],['S',50]],80,20,'kind').replace('</svg>','<line x1="52" y1="63.5" x2="364" y2="63.5" stroke="#e53935" stroke-width="3" stroke-dasharray="8 6"/><text x="362" y="56" text-anchor="end" style="font-size:13px" fill="#e53935">60</text></svg>');
SCHEMA.kSuiker = staafGrafiek('Staafgrafiek: ongeveer zoveel suikerklontjes in een glas van 250 milliliter. Cola: 7, appelsap: 6, melk: 3, water: 0','suikerklontjes',[['cola',7],['appelsap',6],['melk',3],['water',0]],8,2,'drankje');

SCHEMA.kStroomStof = svg(420,210,'Drie stroomkringen met een batterij en een lampje. In elke kring zit een andere stof: P, Q en R. Alleen bij Q brandt het lampje',
  `<rect width="420" height="210" fill="${KL.lucht}"/>
   ${[[70,'P',false],[210,'Q',true],[350,'R',false]].map(([x,l,aan])=>`<rect x="${x-50}" y="40" width="100" height="110" fill="none" stroke="#455a64" stroke-width="4"/>
     <rect x="${x-14}" y="140" width="28" height="20" fill="#455a64"/><rect x="${x+14}" y="146" width="5" height="8" fill="#455a64"/>
     <circle cx="${x}" cy="40" r="14" fill="${aan?'#ffeb3b':'#eceff1'}" stroke="#757575" stroke-width="3"/>${aan?`<g stroke="#fbc02d" stroke-width="3">${[[-24,-14],[24,-14],[0,-28]].map(([a,b])=>`<line x1="${x+a*.6}" y1="${40+b*.6}" x2="${x+a}" y2="${40+b}"/>`).join('')}</g>`:''}
     <rect x="${x-62}" y="80" width="24" height="34" fill="${{P:'#a1887f',Q:'#b0bec5',R:'#ce93d8'}[l]}" stroke="#455a64" stroke-width="2"/>${LT(x,195,l,20)}`).join('')}`);
SCHEMA.kBlokjes = svg(380,220,'Een bak water met drie blokjes. Blokje P drijft bovenop. Blokje Q zweeft in het midden. Blokje R ligt op de bodem',
  `<rect width="380" height="220" fill="${KL.lucht}"/>
   <rect x="40" y="60" width="300" height="140" fill="${KL.water}" opacity=".8"/><path d="M40 40 L40 200 L340 200 L340 40" stroke="#607d8b" stroke-width="6" fill="none"/>
   <rect x="85" y="46" width="44" height="30" fill="#ffb74d"/>${LT(107,38,'P')}
   <rect x="168" y="112" width="44" height="30" fill="#81c784"/>${LT(190,104,'Q')}
   <rect x="250" y="166" width="44" height="30" fill="#e57373"/>${LT(272,158,'R')}`);

SCHEMA.kRoest = svg(420,230,'Drie potjes met een spijker. In het plaatje staat het woord olie. Pot P: open, met een laagje water. De spijker is bruin van roest. Pot Q: dicht, zonder water. De spijker is grijs. Pot R: helemaal vol met water en een laagje olie erop. De spijker is grijs',
  `<rect width="420" height="230" fill="${KL.lucht}"/>
   ${[[70,'P','open'],[210,'Q','droog'],[350,'R','olie']].map(([x,l,s])=>`<path d="M${x-45} 50 L${x-45} 190 Q${x} 200 ${x+45} 190 L${x+45} 50" fill="#e3f2fd" stroke="#78909c" stroke-width="4"/>
     ${s==='open'?`<rect x="${x-43}" y="150" width="86" height="42" fill="${KL.water}" opacity=".8"/>`:''}
     ${s==='droog'?`<rect x="${x-50}" y="40" width="100" height="12" rx="3" fill="#455a64"/>`:''}
     ${s==='olie'?`<rect x="${x-43}" y="62" width="86" height="130" fill="${KL.water}" opacity=".8"/><rect x="${x-43}" y="52" width="86" height="12" fill="#fbc02d" opacity=".9"/><text x="${x}" y="42" text-anchor="middle" style="font-size:15px" fill="#795548">olie</text>`:''}
     <rect x="${x-3}" y="80" width="6" height="100" fill="${s==='open'?'#a0522d':'#9e9e9e'}"/><rect x="${x-12}" y="74" width="24" height="7" fill="${s==='open'?'#a0522d':'#757575'}"/>
     ${LT(x,222,l,20)}`).join('')}`);
SCHEMA.kKaarsGlas = svg(380,220,'Twee brandende kaarsjes. Over het kaarsje rechts zet je een glazen pot. Na een tijdje is dat kaarsje uit. Er komt een sliertje rook uit',
  `<rect width="380" height="220" fill="${KL.lucht}"/><rect y="195" width="380" height="25" fill="#8d6e63"/>
   <rect x="85" y="140" width="30" height="55" fill="#fff8e1" stroke="#ffcc80" stroke-width="2"/><line x1="100" y1="140" x2="100" y2="130" stroke="#212121" stroke-width="3"/><path d="M100 128 Q90 112 100 94 Q110 112 100 128 Z" fill="#ffa726"/>
   <rect x="265" y="140" width="30" height="55" fill="#fff8e1" stroke="#ffcc80" stroke-width="2"/><line x1="280" y1="140" x2="280" y2="130" stroke="#212121" stroke-width="3"/>
   <path d="M280 128 Q272 115 282 104 Q290 92 280 80" stroke="#9e9e9e" stroke-width="3" fill="none"/>
   <path d="M220 195 L220 70 Q220 50 240 50 L320 50 Q340 50 340 70 L340 195" fill="#b3e5fc" opacity=".35" stroke="#4fc3f7" stroke-width="4"/>`);

SCHEMA.kPlaten = svg(420,240,'Een lamp schijnt op drie platen P, Q en R. Achter plaat P is het licht. Achter plaat Q is het een beetje licht. Achter plaat R is het donker',
  `<rect width="420" height="240" fill="${KL.lucht}"/>
   <circle cx="45" cy="120" r="22" fill="#ffeb3b" stroke="#fbc02d" stroke-width="3"/>
   ${[[45,'P',.85],[120,'Q',.4],[195,'R',0]].map(([y,l,o],i)=>`<line x1="68" y1="120" x2="200" y2="${y}" stroke="#fdd835" stroke-width="3"/>
     <rect x="200" y="${y-26}" width="12" height="52" fill="${i===0?'#e1f5fe':i===1?'#fffde7':'#8d6e63'}" stroke="#607d8b" stroke-width="2"/>${LT(190,y-30,l)}
     <path d="M214 ${y} L390 ${y-16} L390 ${y+16} Z" fill="${o?'#fff59d':'#455a64'}" opacity="${o||.5}"/>`).join('')}`);
SCHEMA.kSchaduwDag = svg(420,200,'Drie plaatjes van dezelfde paal op één dag. Bij P staat de zon laag links en de schaduw is lang. Bij Q staat de zon hoog en de schaduw is kort. Bij R staat de zon laag rechts en de schaduw is lang',
  `${[[0,'P',25,40,'r'],[140,'Q',70,20,'k'],[280,'R',115,40,'l']].map(([x,l,zx,zy,s])=>`<rect x="${x}" width="138" height="200" fill="${KL.lucht}"/><rect x="${x}" y="150" width="138" height="50" fill="#9ccc65"/>
     <circle cx="${x+zx}" cy="${zy+10}" r="13" fill="#fdd835"/><rect x="${x+66}" y="90" width="6" height="62" fill="${KL.lijn}"/>
     ${s==='r'?`<path d="M${x+72} 150 L${x+136} 150 L${x+136} 156 L${x+72} 156 Z" fill="#33691e"/>`:s==='k'?`<path d="M${x+72} 150 L${x+82} 150 L${x+82} 156 L${x+72} 156 Z" fill="#33691e"/>`:`<path d="M${x+2} 150 L${x+66} 150 L${x+66} 156 L${x+2} 156 Z" fill="#33691e"/>`}
     ${LT(x+69,188,l,20)}`).join('')}`);

SCHEMA.kOneerlijk = svg(400,220,'Twee plantjes in een proef. Plantje P staat in de zon en krijgt water. Plantje Q staat in een donkere kast en krijgt geen water',
  `<rect width="200" height="220" fill="#fff9c4"/><rect x="200" width="200" height="220" fill="#90a4ae"/>
   <circle cx="35" cy="35" r="20" fill="#fdd835"/>
   ${[[100,'P',true],[300,'Q',false]].map(([x,l,w])=>`<path d="M${x-30} 160 L${x-24} 195 L${x+24} 195 L${x+30} 160 Z" fill="#a1662f"/><line x1="${x}" y1="160" x2="${x}" y2="100" stroke="#2e7d32" stroke-width="5"/>
     <ellipse cx="${x-18}" cy="125" rx="18" ry="8" fill="${KL.groen}"/><ellipse cx="${x+18}" cy="112" rx="18" ry="8" fill="${KL.groen}"/>
     ${w?`<path d="M${x+40} 70 L${x+75} 70 L${x+80} 100 L${x+35} 100 Z" fill="#26a69a"/><line x1="${x+35}" y1="80" x2="${x+12}" y2="98" stroke="#26a69a" stroke-width="6"/>${[0,1,2].map(i=>`<ellipse cx="${x+8-i*5}" cy="${108+i*10}" rx="3" ry="5" fill="${KL.water}"/>`).join('')}`:''}
     ${LT(x,214,l,20)}`).join('')}`);
SCHEMA.kAfkoel = lijnGrafiek('Lijngrafiek: de temperatuur van een kop thee. Minuut 0: 80 graden, 10: 60, 20: 45, 30: 35, 40: 28','tijd (minuten)','temperatuur (°C)',[[0,80],[10,60],[20,45],[30,35],[40,28]],80,20);

SCHEMA.kTandwiel = svg(380,220,'Twee tandwielen die in elkaar grijpen. Tandwiel P is groot. Tandwiel Q is klein',
  `<rect width="380" height="220" fill="${KL.lucht}"/>
   ${[[140,110,80,16,'#90a4ae','P'],[262,110,42,8,'#ffb74d','Q']].map(([cx,cy,r,n,k,l])=>`<g fill="${k}">${Array.from({length:n},(_,i)=>{const a=i*360/n;return `<rect x="${cx-7}" y="${cy-r-12}" width="14" height="16" transform="rotate(${a} ${cx} ${cy})"/>`}).join('')}<circle cx="${cx}" cy="${cy}" r="${r}"/></g><circle cx="${cx}" cy="${cy}" r="7" fill="#37474f"/>${LT(cx,cy+28,l,22)}`).join('')}`);
SCHEMA.kDeur = svg(340,240,'Een deur van voren. Links zitten de scharnieren. Op de deur staan drie plekken: P vlak bij de scharnieren, Q in het midden en R aan de rechterkant',
  `<rect width="340" height="240" fill="${KL.lucht}"/><rect x="60" y="10" width="220" height="225" fill="#8d6e63"/>
   <rect x="72" y="20" width="196" height="215" fill="#d7a35e" stroke="#a1662f" stroke-width="3"/>
   <rect x="66" y="45" width="10" height="26" rx="3" fill="#616161"/><rect x="66" y="175" width="10" height="26" rx="3" fill="#616161"/>
   ${[[95,'P'],[170,'Q'],[245,'R']].map(([x,l])=>`<circle cx="${x}" cy="125" r="7" fill="#e53935"/>${LT(x,108,l,20)}`).join('')}`);

vragen('M',[
 '2|zintuig|{kOog}Wat doet het deel bij de pijl voor je oog?|Het houdt stof tegen|Het laat je beter zien § Je ziet met de pupil en het netvlies, niet met haartjes.|Het maakt traanvocht § Traanvocht komt uit een klier boven je oog.|Het geeft je oog kleur § De kleur zit in de iris, de ring om de pupil.|Dit zijn je wimpers. Ze vangen stof en vuil op.',
 '2|zintuig|{kNeusDicht}Dit kind proeft bijna niets van de appel. Waarom niet?|De neus zit dicht|De ogen zijn bedekt § Je proeft niet met je ogen. Kijk naar de neus.|De appel is te klein § Een klein stukje proef je ook gewoon.|De tong werkt niet § De tong werkt wel. Maar voor smaak heb je ook je neus nodig.|Je neus helpt bij proeven. Met een dichte neus proef je bijna niets.',
 '2|gezond|{kBeweeg}Kinderen moeten minstens een uur per dag bewegen. Welk kind haalt dat?|Q|P § P beweegt 30 minuten. Dat is een half uur.|R § R beweegt 45 minuten. Dat is minder dan een uur.|S § S beweegt 50 minuten. Dat is nog net te weinig.|Een uur is 60 minuten. Alleen de staaf van Q komt boven de stippellijn.',
 '2|gezond|{kSuiker}Hoeveel suikerklontjes zitten er meer in cola dan in melk?|4|3 § Melk heeft 3 klontjes. Je zoekt het verschil.|7 § Cola heeft 7 klontjes. Haal die van melk eraf.|10 § Je telde de klontjes op. Je moet ze aftrekken.|Cola heeft 7 klontjes en melk 3. 7 min 3 is 4.'
]);
vragen('S',[
 '2|eigen|{kStroomStof}Welke stof geleidt stroom?|Q|P § Bij P brandt het lampje niet. Daar gaat geen stroom door.|R § Bij R brandt het lampje niet. Daar gaat geen stroom door.|Alle drie § Alleen bij Q brandt het lampje.|Gaat er stroom door een stof, dan brandt het lampje.',
 '2|eigen|{kBlokjes}Welk blokje is gezonken?|R|P § Blokje P drijft bovenop het water.|Q § Blokje Q is niet op de bodem. Het zweeft in het water.|Geen enkel blokje § Kijk goed. Eén blokje ligt op de bodem.|Een blokje dat gezonken is, ligt op de bodem.',
 '2|reactie|{kRoest}Wat heeft een spijker nodig om te roesten, volgens deze proef?|Water en lucht samen|Alleen lucht § In pot Q is lucht, maar geen water. Daar roest hij niet.|Alleen water § In pot R is water, maar de olie houdt lucht tegen.|Een dichte pot § Pot Q is dicht en daar roest hij niet.|Alleen in pot P is er water én lucht. Daar roest de spijker.',
 '2|reactie|{kKaarsGlas}Waarom gaat het kaarsje onder de pot uit?|Er is te weinig zuurstof|Het wordt te koud § Onder de pot wordt het juist warmer.|Er komt te veel licht § Licht dooft geen vlam.|Het kaarsvet is op § Het kaarsje is nog net zo lang.|Vuur heeft zuurstof nodig. Onder de pot komt er geen nieuwe lucht bij. Er is dan te weinig zuurstof.'
]);
vragen('K',[
 '2|licht|{kPlaten}Welke plaat laat geen licht door?|R|P § Achter P is het licht. P laat licht door.|Q § Achter Q is het nog een beetje licht.|Alle drie § Achter P en Q komt wel licht.|Achter R is het donker. R houdt al het licht tegen.',
 '2|licht|{kSchaduwDag}Welk plaatje hoort bij het midden van de dag?|Q|P § Bij P staat de zon laag. Dat is ochtend of avond.|R § Bij R staat de zon laag. Dat is ochtend of avond.|Allemaal § De zon staat niet bij elk plaatje even hoog.|Midden op de dag staat de zon hoog. De schaduw is dan kort.'
]);
vragen('T',[
 '2|onderzoek|{kOneerlijk}Waarom is deze proef niet eerlijk?|Er verschillen twee dingen|Q krijgt te veel water § Q krijgt juist helemaal geen water.|De potten zijn niet gelijk § De potten zijn even groot. Dat is goed.|Het zijn andere planten § Het zijn dezelfde plantjes. Kijk naar licht en water.|Bij een eerlijke proef verschilt er maar één ding.',
 '2|onderzoek|{kAfkoel}Na hoeveel minuten is de thee 45 graden?|20|10 § Na 10 minuten is de thee nog 60 graden.|30 § Na 30 minuten is de thee al 35 graden.|45 § Je las de temperatuur af. Zoek de tijd eronder.|Zoek 45 graden. Ga dan recht naar beneden: 20 minuten.',
 '2|techniek|{kTandwiel}Welk tandwiel draait het vaakst rond?|Q|P § P is groot. Die draait langzamer rond.|Allebei even vaak § Ze hebben niet evenveel tanden.|Geen van beide § Ze grijpen in elkaar. Ze draaien allebei.|Het kleine wiel heeft minder tanden. Het draait daarom vaker rond.',
 '2|techniek|{kDeur}Op welke plek duw je de deur het makkelijkst open?|R|P § P zit vlak bij de scharnieren. Daar moet je hard duwen.|Q § Bij Q gaat het beter. Maar verder weg is nog makkelijker.|Overal even makkelijk § Hoe verder van de scharnieren, hoe makkelijker.|Ver van de scharnieren duw je het lichtst. Daarom zit de klink daar.'
]);
