// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Schema's: eenvoudige tekeningen bij vragen (plant, waterkringloop, stroomkring, dag en nacht, insect, deeltjes,
// hefboom, voedselketen). Zelf getekend in SVG, zonder externe plaatjes. Een vraag die begint met '{id}' krijgt SCHEMA[id].
// Letters in een rondje (A, B, C, D) wijzen de delen aan waar de vraag over gaat.
const SVG_L = (x,y,t) => `<circle cx="${x}" cy="${y}" r="13" fill="#1d3a6e"/><text x="${x}" y="${y+5}" text-anchor="middle" class="op" style="font-size:15px">${t}</text>`;
const SVG_P = (x1,y1,x2,y2,k='#1d3a6e') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${k}" stroke-width="3" marker-end="url(#pijl)"/>`;
const SVG_DEFS = `<defs><marker id="pijl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1d3a6e"/></marker></defs>`;
const svg = (w,h,label,binnen) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${SVG_DEFS}${binnen}</svg>`;

SCHEMA.plant = svg(320,250,'Tekening van een plant met vier delen: A, B, C en D',
  `<rect x="0" y="175" width="320" height="75" fill="#c9a77c"/>
   <line x1="160" y1="175" x2="160" y2="70" stroke="#3f8f3a" stroke-width="6"/>
   <ellipse cx="125" cy="125" rx="32" ry="13" fill="#4caf50" transform="rotate(-25 125 125)"/>
   <ellipse cx="195" cy="110" rx="32" ry="13" fill="#4caf50" transform="rotate(25 195 110)"/>
   ${[0,72,144,216,288].map(a=>`<ellipse cx="${160+16*Math.cos(a*Math.PI/180)}" cy="${55+16*Math.sin(a*Math.PI/180)}" rx="12" ry="9" fill="#f06292" transform="rotate(${a} ${160+16*Math.cos(a*Math.PI/180)} ${55+16*Math.sin(a*Math.PI/180)})"/>`).join('')}
   <circle cx="160" cy="55" r="9" fill="#fdd835"/>
   <path d="M160 175 L140 215 M160 175 L160 225 M160 175 L182 212 M148 198 L132 205 M171 195 L190 200" stroke="#7b5e3b" stroke-width="3" fill="none"/>
   ${SVG_L(240,45,'A')}<line x1="227" y1="47" x2="180" y2="54" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(60,105,'B')}<line x1="73" y1="108" x2="100" y2="120" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(240,145,'C')}<line x1="227" y1="147" x2="165" y2="150" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(240,215,'D')}<line x1="227" y1="214" x2="186" y2="210" stroke="#1d3a6e" stroke-width="2"/>`);

SCHEMA.water = svg(400,250,'Waterkringloop met zon, zee, wolk, berg en rivier, en vier pijlen A, B, C en D',
  `<rect x="0" y="0" width="400" height="250" fill="#e8f4fb"/>
   <circle cx="45" cy="40" r="24" fill="#fdd835"/>
   <rect x="0" y="195" width="170" height="55" fill="#4fa3d1"/>
   <path d="M170 250 L170 200 L280 110 L400 190 L400 250 Z" fill="#8d6e63"/>
   <path d="M282 125 C 260 170, 230 190, 170 205" stroke="#4fa3d1" stroke-width="7" fill="none"/>
   <g fill="#ffffff" stroke="#9fb4c7" stroke-width="2"><ellipse cx="210" cy="45" rx="45" ry="20"/><ellipse cx="245" cy="38" rx="35" ry="18"/></g>
   ${SVG_P(90,185,120,85)}${SVG_L(78,130,'A')}
   ${SVG_P(140,60,170,50)}${SVG_L(150,95,'B')}
   <g stroke="#2b7bb9" stroke-width="2">${[255,270,285,300].map(x=>`<line x1="${x}" y1="70" x2="${x-6}" y2="95"/>`).join('')}</g>
   ${SVG_P(320,70,320,108)}${SVG_L(345,85,'C')}
   ${SVG_P(230,185,190,200)}${SVG_L(240,215,'D')}`);

const KRING = (dicht,label) => svg(360,220,label,
  `<rect x="40" y="35" width="280" height="150" rx="6" fill="none" stroke="#333" stroke-width="4"/>
   <rect x="30" y="85" width="20" height="50" fill="#fff"/>
   <rect x="22" y="92" width="36" height="12" fill="#e53935"/><rect x="22" y="108" width="36" height="22" fill="#424242"/>
   <text x="68" y="100" style="font-size:14px">+</text><text x="68" y="132" style="font-size:16px">−</text>
   <rect x="150" y="25" width="60" height="20" fill="#fff"/>
   <circle cx="150" cy="35" r="5" fill="#333"/><circle cx="210" cy="35" r="5" fill="#333"/>
   ${dicht?'<line x1="150" y1="35" x2="210" y2="35" stroke="#333" stroke-width="4"/>':'<line x1="150" y1="35" x2="200" y2="8" stroke="#333" stroke-width="4"/>'}
   <rect x="300" y="85" width="40" height="50" fill="#fff"/>
   <circle cx="320" cy="110" r="22" fill="${dicht?'#fff59d':'#f5f5f5'}" stroke="#333" stroke-width="3"/>
   <path d="M306 110 L312 100 L318 118 L324 100 L330 118 L334 110" stroke="#333" stroke-width="2" fill="none"/>
   ${dicht?'<g stroke="#f9a825" stroke-width="3"><line x1="350" y1="85" x2="358" y2="77"/><line x1="352" y1="110" x2="360" y2="110"/><line x1="350" y1="135" x2="358" y2="143"/></g>':''}
   <text x="180" y="72" text-anchor="middle" class="zacht" style="font-size:13px">schakelaar</text>
   <text x="70" y="205" class="zacht" style="font-size:13px">batterij</text><text x="240" y="115" class="zacht" style="font-size:13px">lampje</text>
   ${dicht?`${SVG_P(250,185,200,185)}${SVG_L(225,205,'A')}`:''}`);
SCHEMA.kringopen = KRING(false,'Stroomkring met een batterij, een open schakelaar en een lampje');
SCHEMA.kringdicht = KRING(true,'Stroomkring met een batterij, een gesloten schakelaar en een brandend lampje, en een pijl A in de draad na het lampje');

SCHEMA.dagnacht = svg(400,200,'De zon links en de aarde rechts. De linkerhelft van de aarde is licht, de rechterhelft donker. Punt A ligt aan de lichte kant, punt B aan de donkere kant',
  `<rect width="400" height="200" fill="#0d1b3d"/>
   <circle cx="40" cy="100" r="50" fill="#fdd835"/>
   <g stroke="#fdd835" stroke-width="2" opacity=".8">${[50,80,100,120,150].map(y=>`<line x1="100" y1="${y}" x2="230" y2="${y}"/>`).join('')}</g>
   <circle cx="290" cy="100" r="60" fill="#1e3a5f"/>
   <path d="M290 40 A60 60 0 0 0 290 160 Z" fill="#64b5f6"/>
   <circle cx="250" cy="90" r="5" fill="#fff"/>${SVG_L(250,120,'A')}
   <circle cx="330" cy="90" r="5" fill="#fff"/>${SVG_L(330,120,'B')}
   <text x="40" y="180" text-anchor="middle" class="op" style="font-size:14px">zon</text><text x="290" y="185" text-anchor="middle" class="op" style="font-size:14px">aarde</text>`);

SCHEMA.insect = svg(360,200,'Tekening van een insect met drie lichaamsdelen A, B en C en zes poten',
  `<g stroke="#5d4037" stroke-width="3" fill="none">
     ${[[150,112,118,150,104,166],[170,114,168,156,160,174],[190,112,218,150,236,164]].map(([x,y,a,b,c,d])=>`<path d="M${x} ${y} L${a} ${b} L${c} ${d}"/><path d="M${x} ${200-y} L${a} ${200-b} L${c} ${200-d}"/>`).join('')}
     <path d="M95 90 Q80 55 60 45 M95 92 Q75 70 50 68"/></g>
   <ellipse cx="100" cy="100" rx="22" ry="20" fill="#6d4c41"/>
   <ellipse cx="170" cy="100" rx="35" ry="22" fill="#795548"/>
   <ellipse cx="260" cy="100" rx="60" ry="30" fill="#8d6e63"/>
   ${SVG_L(100,170,'A')}<line x1="100" y1="157" x2="100" y2="121" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(205,170,'B')}<line x1="200" y1="158" x2="180" y2="122" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(300,170,'C')}<line x1="295" y1="157" x2="275" y2="128" stroke="#1d3a6e" stroke-width="2"/>`);

const DEELTJES = (pos) => pos.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#1b8fb0"/>`).join('');
const DT_VAST=[]; for(let r=0;r<4;r++) for(let k=0;k<5;k++) DT_VAST.push([30+k*16,75+r*16]);
const DT_VLOEI=[[28,118],[44,124],[60,117],[76,124],[92,119],[36,104],[52,108],[68,103],[86,106],[30,90],[48,92],[72,90],[90,92],[58,78]];
const DT_GAS=[[30,40],[85,55],[50,90],[95,110],[25,125],[65,130]];
SCHEMA.fasen = svg(390,180,'Drie bakjes met deeltjes. A: deeltjes dicht op elkaar in vaste rijen. B: deeltjes dicht bij elkaar maar door elkaar. C: weinig deeltjes ver uit elkaar',
  [[0,DT_VAST,'A'],[130,DT_VLOEI,'B'],[260,DT_GAS,'C']].map(([dx,p,t])=>`<g transform="translate(${dx+10} 0)"><rect x="10" y="20" width="100" height="125" rx="4" fill="#f3f7fb" stroke="#333" stroke-width="3"/>${DEELTJES(p)}</g>${SVG_L(dx+70,165,t)}`).join(''));

SCHEMA.hefboom = svg(400,190,'Een plank op een steuntje. Links ligt een zware steen bij punt A, het steuntje is punt B, rechts duwt een hand bij punt C naar beneden',
  `<rect x="0" y="160" width="400" height="30" fill="#c9a77c"/>
   <polygon points="130,160 150,125 170,160" fill="#607d8b"/>
   <rect x="30" y="115" width="340" height="10" fill="#a1887f" transform="rotate(-4 150 120)"/>
   <path d="M40 112 Q35 80 70 78 Q100 76 100 108 Z" fill="#757575"/>
   ${SVG_P(350,40,350,95)}<text x="355" y="35" style="font-size:14px" class="zacht">duwen</text>
   ${SVG_L(70,50,'A')}${SVG_L(150,180,'B')}${SVG_L(320,60,'C')}`);

SCHEMA.keten = svg(420,120,'Voedselketen: gras, pijl naar konijn, pijl naar vos',
  `${[['gras','#7cb342',60],['konijn','#bcaaa4',210],['vos','#ff8a65',360]].map(([t,k,x])=>`<rect x="${x-50}" y="35" width="100" height="50" rx="10" fill="${k}"/><text x="${x}" y="66" text-anchor="middle" style="font-size:17px;font-weight:700">${t}</text>`).join('')}
   ${SVG_P(112,60,155,60)}${SVG_P(262,60,305,60)}`);

vragen('D',[
 '1|plant|{plant}Met welk deel neemt de plant water op uit de grond?|D, de wortels|A, de bloem|B, het blad|C, de stengel|De wortels zuigen water op uit de grond.',
 '2|plant|{plant}In welk deel maakt de plant met zonlicht zijn voedsel?|B, het blad|A, de bloem|C, de stengel|!plantvoedsel!D, de wortels|In het groene blad maakt de plant suiker met zonlicht, water en koolstofdioxide.',
 '2|plant|{plant}Uit welk deel groeien later de zaadjes?|A, de bloem|B, het blad|C, de stengel|D, de wortels|Na de bestuiving groeien uit de bloem vruchten met zaadjes.',
 '1|plant|{plant}Welk deel brengt het water van de wortels naar boven?|C, de stengel|A, de bloem|B, het blad|D, de grond|Door de stengel gaat het water naar het blad en de bloem.',
 '2|dier|{insect}Aan welk deel van het insect zitten de zes poten?|B, het borststuk|A, de kop|C, het achterlijf|Aan alle drie de delen|Bij een insect zitten alle poten aan het borststuk.',
 '1|dier|{insect}Hoeveel poten heeft dit insect?|Zes|Acht|Vier|Tien|Een insect heeft zes poten.',
 '2|dier|{insect}Uit hoeveel delen bestaat het lijf van dit insect?|Drie|Twee|Vier|Eén|Kop, borststuk en achterlijf: drie delen.',
 '3|samen|{keten}Wat betekent een pijl in deze voedselketen?|Wordt gegeten door|Eet|Is groter dan|Woont naast|De pijl wijst van het voedsel naar wie het eet.',
 '2|samen|{keten}Welke soort in deze voedselketen is de producent?|Het gras|Het konijn|De vos|Geen van drieën|Een producent maakt zelf voedsel met zonlicht. Dat doen planten.',
 '3|samen|{keten}Wat gebeurt er eerst met de konijnen als er veel minder vossen zijn?|Er komen meer konijnen|Er komen minder konijnen|Er verandert niets|De konijnen gaan gras planten|Minder vossen betekent dat er minder konijnen worden opgegeten.',
]);
vragen('A',[
 '2|aarde|{water}Wat gebeurt er bij pijl A?|Water uit de zee verdampt|Het regent|Water bevriest|Een rivier stroomt naar zee|Door de warmte van de zon wordt water waterdamp.',
 '3|aarde|{water}Bij B wordt waterdamp een wolk. Hoe heet dat?|Condenseren|Verdampen|Smelten|!stoomzien!Zo heet het niet, een wolk is gewoon waterdamp|Waterdamp koelt af en wordt kleine waterdruppeltjes: een wolk.',
 '2|aarde|{water}Wat laat pijl C zien?|Neerslag: regen valt op het land|Water verdampt|Een wolk ontstaat|De zon schijnt|Uit de wolk valt regen of sneeuw.',
 '2|aarde|{water}Wat laat pijl D zien?|Water stroomt via een rivier terug naar zee|Water verdampt uit de rivier|Regen valt in zee|De zee stroomt de berg op|Zo is de kringloop rond: van zee naar wolk, naar land en terug.',
 '1|heelal|{dagnacht}Is het bij punt A dag of nacht?|Dag|Nacht|Je kunt het niet weten|Het is altijd schemer|De kant van de aarde die naar de zon gekeerd is, heeft dag.',
 '2|heelal|{dagnacht}Waarom is het bij punt B nacht?|Die kant van de aarde is van de zon af gedraaid|!dagnacht!De zon is naar de andere kant van de aarde gegaan|De zon is uit|Er hangt een wolk voor de zon|De aarde draait om haar as. Wat van de zon af gedraaid is, heeft nacht.',
 '3|heelal|{dagnacht}Hoe lang duurt het tot punt B weer dag heeft?|Ongeveer een halve dag|Een maand|Een jaar|Een week|De aarde draait in 24 uur één keer rond. Na ongeveer 12 uur is B naar de zon gedraaid.',
]);
vragen('K',[
 '1|energie|{kringopen}Brandt het lampje in deze stroomkring?|Nee, de schakelaar is open|Ja, er zit een batterij in|Ja, maar heel zwak|Nee, de batterij zit verkeerd|Stroom loopt alleen in een gesloten kring.',
 '1|energie|{kringdicht}Wat gebeurt er met het lampje als je de schakelaar open zet?|Het gaat uit|Het gaat feller branden|Het blijft branden|Het gaat knipperen|Met een open schakelaar is de kring niet meer gesloten.',
 '2|energie|{kringdicht}Wat gebeurt er met de stroom bij pijl A, na het lampje?|Die gaat verder terug naar de batterij|!stroomop!Daar is de stroom op|Die gaat de lucht in|Die stroomt terug naar het lampje|De stroom gaat de hele kring rond. Het lampje zet energie om in licht.',
 '2|energie|{kringopen}Wat moet je doen zodat het lampje gaat branden?|De schakelaar dichtdoen|Een tweede lampje erbij zetten|De batterij omdraaien|Een draad weghalen|Pas als de kring gesloten is, loopt er stroom.',
]);
vragen('S',[
 '3|fase|{fasen}Welk bakje laat de deeltjes van een gas zien?|C|A|B|Geen van de drie|In een gas zitten de deeltjes ver uit elkaar en bewegen ze snel.',
 '3|fase|{fasen}Welk bakje laat de deeltjes van een vaste stof zien?|A|B|C|Geen van de drie|In een vaste stof zitten de deeltjes dicht op elkaar op een vaste plek.',
 '4|fase|{fasen}Wat gebeurt er met de deeltjes als een stof van A naar B gaat?|Ze komen los van hun vaste plek: de stof smelt|Ze worden groter|Ze verdwijnen|Ze gaan verder uit elkaar en vliegen weg: de stof verdampt|Bij smelten blijven de deeltjes dicht bij elkaar, maar kunnen ze langs elkaar bewegen.',
 '4|fase|{fasen}Bij welk bakje kun je de stof het makkelijkst samenpersen?|C|A|B|Bij alle drie even makkelijk|Tussen de deeltjes van een gas zit veel lege ruimte.',
]);
vragen('T',[
 '3|techniek|{hefboom}Hoe heet punt B?|Het draaipunt|De last|De kracht|De arm|Een hefboom draait om het draaipunt.',
 '3|techniek|{hefboom}Waar moet het steuntje B liggen om de steen zo makkelijk mogelijk op te tillen?|Dicht bij de steen|Dicht bij je hand|Precies in het midden|Dat maakt niet uit|Hoe langer de arm aan jouw kant, hoe minder kracht je nodig hebt.',
 '4|techniek|{hefboom}Je duwt bij C met 100 N. De afstand van C tot B is vier keer zo groot als van A tot B. Hoe zwaar mag de steen dan ongeveer zijn?|400 N|100 N|25 N|40 N|Hefboomregel: kracht × arm = last × arm. 100 × 4 = 400.',
]);
