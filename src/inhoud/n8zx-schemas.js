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
   <line x1="40" y1="85" x2="40" y2="102" stroke="#333" stroke-width="4"/><line x1="40" y1="118" x2="40" y2="135" stroke="#333" stroke-width="4"/>
   <line x1="20" y1="102" x2="60" y2="102" stroke="#333" stroke-width="3"/><line x1="30" y1="118" x2="50" y2="118" stroke="#333" stroke-width="8"/>
   <text x="66" y="100" style="font-size:16px">+</text><text x="66" y="126" style="font-size:18px">−</text>
   <rect x="150" y="25" width="60" height="20" fill="#fff"/>
   <circle cx="150" cy="35" r="5" fill="#333"/><circle cx="210" cy="35" r="5" fill="#333"/>
   ${dicht?'<line x1="150" y1="35" x2="210" y2="31" stroke="#555" stroke-width="6" stroke-linecap="round"/><circle cx="210" cy="31" r="7" fill="#555"/>':'<line x1="150" y1="35" x2="200" y2="8" stroke="#333" stroke-width="4"/>'}
   <rect x="300" y="85" width="40" height="50" fill="#fff"/>
   <circle cx="320" cy="110" r="22" fill="${dicht?'#fff59d':'#f5f5f5'}" stroke="#333" stroke-width="3"/>
   <line x1="304" y1="94" x2="336" y2="126" stroke="#333" stroke-width="3"/><line x1="336" y1="94" x2="304" y2="126" stroke="#333" stroke-width="3"/>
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
   <circle cx="338" cy="100" r="5" fill="#fff"/>${SVG_L(322,128,'B')}
   <text x="40" y="180" text-anchor="middle" class="op" style="font-size:14px">zon</text><text x="290" y="185" text-anchor="middle" class="op" style="font-size:14px">aarde</text>`).replace(/r="13" fill="#1d3a6e"\/>/g,'r="13" fill="#1d3a6e" stroke="#fff" stroke-width="2"/>');

SCHEMA.insect = svg(360,200,'Tekening van een insect met lichaamsdelen A, B en C',
  `<g stroke="#5d4037" stroke-width="3" fill="none">
     ${[[150,112,126,144,116,156],[170,114,168,150,160,162],[190,112,214,146,230,158]].map(([x,y,a,b,c,d])=>`<path d="M${x} ${y} L${a} ${b} L${c} ${d}"/><path d="M${x} ${200-y} L${a} ${200-b} L${c} ${200-d}"/>`).join('')}
     <path d="M95 90 Q80 55 60 45 M95 92 Q75 70 50 68"/></g>
   <ellipse cx="100" cy="100" rx="22" ry="20" fill="#6d4c41"/>
   <ellipse cx="170" cy="100" rx="35" ry="22" fill="#795548"/>
   <ellipse cx="260" cy="100" rx="60" ry="30" fill="#8d6e63"/>
   ${SVG_L(100,184,'A')}<line x1="100" y1="171" x2="100" y2="121" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(205,184,'B')}<line x1="201" y1="171" x2="182" y2="122" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(300,184,'C')}<line x1="296" y1="171" x2="276" y2="128" stroke="#1d3a6e" stroke-width="2"/>`);
// zonder letters, voor groep 3 en 4: letters in de tekening botsen anders met de keuzeletters A tot en met D
const ZONDER_LETTERS = (h,label) => h.replace(/<circle cx="\d+" cy="\d+" r="13" fill="#1d3a6e"\/><text[^>]*>[A-D]<\/text>/g,'').replace(/<line x1="250" y1="185" x2="200" y2="185"[^>]*\/>/g,'').replace(/<line [^>]*stroke="#1d3a6e" stroke-width="2"\/>/g,'').replace(/aria-label="[^"]*"/,`aria-label="${label}"`);
SCHEMA.insectkaal = ZONDER_LETTERS(SCHEMA.insect,'Tekening van een insect');
SCHEMA.kringdichtkaal = ZONDER_LETTERS(SCHEMA.kringdicht,'Stroomkring met een batterij, een gesloten schakelaar en een brandend lampje');
SCHEMA.dagnachtstip = ZONDER_LETTERS(SCHEMA.dagnacht,'De zon links en de aarde rechts. De linkerhelft van de aarde is licht, de rechterhelft donker. Er staat een rode stip op de lichte kant').replace('<circle cx="250" cy="90" r="5" fill="#fff"/>','<circle cx="250" cy="100" r="9" fill="#e53935" stroke="#fff" stroke-width="2"/>').replace('<circle cx="338" cy="100" r="5" fill="#fff"/>','');
SCHEMA.plantkaal = ZONDER_LETTERS(SCHEMA.plant,'Tekening van een plant met bloem, blad, stengel en wortels');

const DEELTJES = (pos) => pos.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#1b8fb0"/>`).join('');
const DT_VAST=[]; for(let r=0;r<4;r++) for(let k=0;k<5;k++) DT_VAST.push([30+k*16,75+r*16]);
const DT_VLOEI=[[28,118],[44,124],[60,117],[76,124],[92,119],[36,104],[52,108],[68,103],[86,106],[30,90],[48,92],[72,90],[90,92],[58,78]];
const DT_GAS=[[30,40],[85,55],[50,90],[95,110],[25,125],[65,130]];
SCHEMA.fasen = svg(390,180,'Drie bakjes met deeltjes. A: deeltjes dicht op elkaar in vaste rijen. B: deeltjes dicht bij elkaar maar door elkaar. C: weinig deeltjes ver uit elkaar',
  [[0,DT_VAST,'A'],[130,DT_VLOEI,'B'],[260,DT_GAS,'C']].map(([dx,p,t])=>`<g transform="translate(${dx+10} 0)"><rect x="10" y="20" width="100" height="125" rx="4" fill="#f3f7fb" stroke="#333" stroke-width="3"/>${DEELTJES(p)}</g>${SVG_L(dx+70,165,t)}`).join(''));

const HEFBOOM = (b,label) => svg(400,200,label,
  `<rect x="0" y="160" width="400" height="30" fill="#c9a77c"/>
   <polygon points="${b-20},160 ${b},125 ${b+20},160" fill="#607d8b"/>
   <rect x="30" y="115" width="340" height="10" fill="#a1887f" transform="rotate(-4 ${b} 120)"/>
   <path d="M40 112 Q35 80 70 78 Q100 76 100 108 Z" fill="#757575"/>
   ${SVG_P(350,40,350,95)}<text x="300" y="35" style="font-size:14px" class="zacht">duwen</text>
   ${SVG_L(70,50,'A')}${SVG_L(b,180,'B')}${SVG_L(325,70,'C')}`);
// hefboom: van B tot C (waar je duwt, x 350) is vier keer zo ver als van A (midden van de steen, x 70) tot B: 224 tegen 56
SCHEMA.hefboom = HEFBOOM(126,'Een plank op een steuntje. Links ligt een zware steen bij punt A, het steuntje is punt B, rechts duwt een hand bij punt C naar beneden. Van B tot C is vier keer zo ver als van A tot B');
// steuntje in het midden: bij de vraag waar het steuntje moet liggen verraadt de tekening het antwoord dan niet
SCHEMA.hefboommidden = HEFBOOM(210,'Een plank op een steuntje in het midden. Links ligt een zware steen bij punt A, het steuntje is punt B, rechts duwt een hand bij punt C naar beneden');

SCHEMA.keten = svg(420,120,'Voedselketen: gras, pijl naar konijn, pijl naar vos',
  `${[['gras','#7cb342',60],['konijn','#bcaaa4',210],['vos','#ff8a65',360]].map(([t,k,x])=>`<rect x="${x-50}" y="35" width="100" height="50" rx="10" fill="${k}"/><text x="${x}" y="66" text-anchor="middle" style="font-size:17px;font-weight:700">${t}</text>`).join('')}
   ${SVG_P(112,60,155,60)}${SVG_P(262,60,305,60)}`);

vragen('D',[
 '1|plant|{plantkaal}Welk deel haalt water uit de grond?|De wortels|De bloem § De bloem zit boven. Water halen doen de wortels.|Het blad § Het blad maakt voedsel. Water halen doen de wortels.|De stengel § De stengel brengt water omhoog. Opnemen doen de wortels.|De wortels zuigen water op uit de grond.',
 '2|plant|{plant}Bij welke letter maakt de plant met zonlicht zijn voedsel?|B|A § In de bloem (A) groeien zaadjes. Voedsel maken met zonlicht gebeurt in het blad (B).|C § De stengel vervoert water. Voedsel maken gebeurt in het blad.|!plantvoedsel!D|Het groene blad maakt suiker met zonlicht, water en koolstofdioxide.',
 '2|plant|{plant}Bij welke letter groeien later de zaadjes?|A|B § Het blad (B) maakt voedsel, maar geen zaadjes. Zaadjes groeien uit de bloem (A).|C § De stengel draagt de bloem. De zaadjes groeien in de bloem.|D § Wortels halen water uit de grond. Zaadjes komen uit de bloem.|Na de bestuiving groeien uit de bloem vruchten met zaadjes.',
 '1|plant|{plantkaal}Welk deel brengt water naar boven?|De stengel|De bloem § De bloem zit bovenaan. De stengel brengt het water omhoog.|Het blad § In het blad wordt voedsel gemaakt. Het water gaat via de stengel omhoog.|De grond § De grond is geen deel van de plant. De stengel brengt het water.|Via de stengel gaat water naar het blad.',
 '2|dier|{insect}Bij welke letter zitten de zes poten van het insect?|B|A § Aan de kop zitten de ogen en voelsprieten. De poten zitten aan het borststuk.|C § Aan het achterlijf (C) zitten geen poten. Alle zes poten zitten aan het borststuk (B).|Aan alle drie de delen § De kop en het achterlijf hebben geen poten.|Bij een insect zitten alle poten aan het borststuk.',
 '1|dier|{insectkaal}Hoeveel poten heeft dit insect?|Zes|Acht § Acht poten heeft een spin. Een insect heeft er zes.|Vier § Vier poten heeft een hond. Een insect heeft er zes.|Tien § Dat zijn er te veel. Een insect heeft zes poten.|Een insect heeft zes poten.',
 '2|dier|{insectkaal}Uit hoeveel delen bestaat het lijf van dit insect?|Drie|Twee § Kop, borststuk en achterlijf: dat zijn drie delen.|Vier § Tel de delen in de tekening: kop, borststuk en achterlijf. Dat zijn er drie, niet vier.|Eén § Eén deel is te weinig. Een insect heeft drie delen.|Kop, borststuk en achterlijf: drie delen.',
 '3|samen|{keten}Wat betekent een pijl in deze voedselketen?|Wordt gegeten door|!pijlketen!Eet|Is groter dan § Een pijl gaat niet over grootte. Hij wijst naar wie het eten opeet: gras wordt gegeten door het konijn.|Woont in hetzelfde bos als § De pijl zegt niet waar een dier woont. Hij betekent: wordt gegeten door.|De pijl wijst van het voedsel naar wie het eet.',
 '2|samen|{keten}Welke soort in deze voedselketen is de producent?|Het gras|Het konijn § Het konijn eet het gras. Het gras maakt zelf voedsel: dat is de producent.|De vos § De vos eet andere dieren en maakt geen voedsel. De producent is het gras.|Geen van drieën § Er is wel een producent. Gras maakt zelf voedsel.|Een producent maakt zelf voedsel met zonlicht. Dat doen planten.',
 '3|samen|{keten}Wat gebeurt er eerst met de konijnen als er veel minder vossen zijn?|Er komen meer konijnen|Er komen minder konijnen § Minder vossen betekent minder konijnen die worden opgegeten. Er komen er dus meer.|Er verandert niets § Er verandert wel iets: minder vossen betekent dat er minder konijnen worden opgegeten.|De konijnen gaan gras planten § Konijnen planten geen gras. Met minder vossen worden er minder konijnen gegeten.|Minder vossen betekent dat er minder konijnen worden opgegeten.',
]);
vragen('A',[
 '2|aarde|{water}Wat gebeurt er bij pijl A?|Water uit de zee verdampt|Het regent § Regen valt uit de wolk. Bij pijl A gaat water van de zee omhoog.|Water bevriest § Bevriezen gebeurt niet boven een warme zee. Bij A verdampt het zeewater door de zon.|Een rivier stroomt naar zee § Pijl A gaat omhoog. Een rivier stroomt over het land.|Door de warmte van de zon wordt water waterdamp.',
 '3|aarde|{water}Bij B wordt waterdamp een wolk. Hoe heet dat?|Condenseren|Verdampen § Verdampen gebeurt bij pijl A. Van waterdamp naar wolkendruppeltjes heet condenseren.|Smelten § Smelten is van vast naar vloeibaar. Waterdamp die een wolk wordt, condenseert.|!stoomzien!Zo heet het niet, een wolk is gewoon waterdamp § Een wolk bestaat uit kleine waterdruppeltjes. Waterdamp zelf kun je niet zien. Van damp naar druppeltjes heet condenseren.|Waterdamp koelt af en wordt kleine waterdruppeltjes: een wolk.',
 '2|aarde|{water}Wat laat pijl C zien?|Neerslag: regen valt op het land|Verdamping: water wordt waterdamp § Verdampen gaat omhoog, van zee naar de lucht. Pijl C gaat naar beneden.|Een wolk ontstaat boven zee § Pijl C gaat van de wolk naar het land. Dat is regen die valt.|De zon verwarmt het water § De zon zelf is geen pijl. Pijl C is vallende regen.|Uit de wolk valt regen of sneeuw.',
 '2|aarde|{water}Wat laat pijl D zien?|Water stroomt via een rivier terug naar zee|Water verdampt uit de rivier naar de wolk § Water verdampt omhoog. Pijl D loopt over de grond van de berg naar zee.|Regen valt in zee en stroomt de berg op § Water stroomt nooit een berg op. Via de rivier stroomt het terug naar zee.|De zee stroomt via de rivier de berg op § Water stroomt omlaag, niet de berg op.|Zo is de kringloop rond: zee, wolk, land en terug.',
 '1|heelal|{dagnachtstip}Kijk naar de rode stip. Is het daar dag of nacht?|Dag|Nacht § De stip ligt aan de zonkant. Daar is het licht, dus dag.|Je kunt het niet weten § Je kunt het wel zien. De stip zit bij de zon.|Het is altijd schemer § Schemer is maar kort. De stip zit in het licht. Dus het is dag.|De kant naar de zon toe heeft dag.',
 '2|heelal|{dagnacht}Waarom is het bij punt B nacht?|Die kant van de aarde is van de zon af gedraaid|!dagnacht!De zon is naar de andere kant van de aarde gegaan|De zon is uit § De zon gaat nooit uit. Die kant van de aarde is van de zon af gedraaid.|Er zit een wolk voor de zon § Achter een wolk is het nog licht. Punt B is van de zon af.|De aarde draait om haar as. Wat van de zon af gedraaid is, heeft nacht.',
 '3|heelal|{dagnacht}Hoe lang duurt het tot het bij punt B midden op de dag is?|Ongeveer een halve dag|Ongeveer een maand § De aarde draait in een dag om haar as. Na ongeveer een halve dag staat B midden voor de zon.|Ongeveer een jaar § Een jaar is één rondje om de zon. De aarde draait in één dag om haar as. Na een halve dag is het bij B dus midden op de dag.|Ongeveer een week § In een week draait de aarde zeven keer om haar as. Zo lang duurt het niet.|De aarde draait in 24 uur één keer rond. B ligt midden in de nacht. Na ongeveer een halve dag is B naar de zon gedraaid. Dan is het daar midden op de dag.',
]);
vragen('K',[
 '1|energie|{kringopen}Brandt het lampje in deze stroomkring?|Nee, de schakelaar is open|Ja, er zit een batterij in § Een batterij is niet genoeg. De kring moet dicht zijn.|Ja, maar heel zwak § Het lampje brandt helemaal niet. De schakelaar is open.|Nee, de batterij zit verkeerd § De batterij zit goed. De schakelaar is open, dus geen licht.|Stroom loopt alleen in een gesloten kring.',
 '1|energie|{kringdichtkaal}Het lampje brandt. Je zet de schakelaar uit. Wat doet het lampje?|Het gaat uit|Het gaat feller branden § Uit betekent: er loopt geen stroom. Het lampje gaat uit.|Het blijft branden § De schakelaar maakt de kring open. Het lampje kan dan niet blijven branden.|Het gaat knipperen § Er loopt geen stroom meer. Het lampje gaat uit.|Schakelaar uit? Dan is de kring open.',
 '2|energie|{kringdicht}Wat gebeurt er met de stroom bij pijl A, na het lampje?|Die gaat verder terug naar de batterij|!stroomop!Daar is de stroom op|Die gaat de lucht in § Stroom gaat niet de lucht in. Hij loopt door de draad terug naar de batterij.|Die stroomt terug naar het lampje § De stroom gaat één kant op, rond naar de batterij.|De stroom gaat de hele kring rond. Het lampje zet energie om in licht.',
 '2|energie|{kringopen}Wat moet je doen zodat het lampje gaat branden?|De schakelaar dichtdoen|Een tweede lampje erbij zetten § Een tweede lampje helpt niet zolang de kring open is. Doe de schakelaar dicht.|De batterij omdraaien § Omdraaien helpt niet. De kring is open, dus de schakelaar moet dicht.|Een draad weghalen § Dan komt er juist een gat. De kring moet dicht.|Pas als de kring gesloten is, loopt er stroom.',
]);
vragen('S',[
 '3|fase|{fasen}Welk bakje laat de deeltjes van een gas zien?|C|A § In bakje A zitten de deeltjes dicht in rijen. Dat is een vaste stof, geen gas.|B § In B liggen de deeltjes nog dicht bij elkaar. Dat is een vloeistof.|Geen van de drie § Eén bakje laat wel een gas zien. In een gas zitten de deeltjes ver uit elkaar.|In een gas zitten de deeltjes ver uit elkaar en bewegen ze snel.',
 '3|fase|{fasen}Welk bakje laat de deeltjes van een vaste stof zien?|A|B § In B liggen de deeltjes door elkaar. Dat is een vloeistof, geen vaste stof.|C § In bakje C zitten de deeltjes ver uit elkaar. Dat is een gas, geen vaste stof.|Geen van de drie § Eén bakje laat wel een vaste stof zien. Daar liggen de deeltjes netjes dicht op elkaar.|In een vaste stof zitten de deeltjes dicht op elkaar op een vaste plek.',
 '4|fase|{fasen}Wat gebeurt er met de deeltjes als een stof van A naar B gaat?|Ze komen los van hun vaste plek: de stof smelt|Ze worden groter § De deeltjes zelf worden niet groter. Ze komen los van hun vaste plek.|Ze verdwijnen § Deeltjes verdwijnen niet. Ze komen los van hun plek: de stof smelt.|Ze gaan verder uit elkaar en vliegen weg: de stof verdampt § Dat gebeurt van B naar C. Van A naar B gaan de deeltjes alleen los van hun plek.|Bij smelten blijven de deeltjes dicht bij elkaar, maar kunnen ze langs elkaar bewegen.',
 '4|fase|{fasen}Bij welk bakje kun je de stof het makkelijkst samenpersen?|C|A § In A zitten de deeltjes al tegen elkaar aan. Samenpersen kan alleen als er ruimte tussen zit, zoals in C.|B § In B zitten de deeltjes al dicht tegen elkaar. In C is veel lege ruimte.|Bij alle drie even makkelijk § Vaste stoffen en vloeistoffen kun je bijna niet samenpersen. Een gas wel.|Tussen de deeltjes van een gas zit veel lege ruimte.',
]);
vragen('T',[
 '3|techniek|{hefboom}Hoe heet punt B?|Het draaipunt|De last § De last is de steen bij A. B is het steuntje waar de plank om draait.|Het krachtpunt § Het krachtpunt is waar je duwt, bij C. Punt B is het draaipunt.|De arm § De arm is de afstand van het draaipunt tot waar je duwt. Punt B is het draaipunt.|Een hefboom draait om het draaipunt.',
 '3|techniek|{hefboommidden}Waar moet het steuntje B liggen om de steen zo makkelijk mogelijk op te tillen?|Dicht bij de steen|Dicht bij je hand § Dicht bij je hand maakt jouw arm juist kort. Dan heb je meer kracht nodig.|Precies in het midden § In het midden moet je even hard duwen als de steen zwaar is. Dicht bij de steen gaat het makkelijker.|Dat maakt niet uit § Het maakt wel uit. Met het steuntje dicht bij de steen heb je de minste kracht nodig.|Hoe langer de arm aan jouw kant, hoe minder kracht je nodig hebt.',
 '4|techniek|{hefboom}Je duwt bij C met 100 N. De afstand van C tot B is vier keer zo groot als van A tot B. Hoe zwaar mag de steen dan ongeveer zijn?|400 N|100 N § Een langere arm vergroot je kracht. 4 keer zo lang geeft 4 x 100 = 400 N.|25 N § Je hebt gedeeld in plaats van vermenigvuldigd. Een vier keer langere arm geeft 4 x 100 = 400 N.|40 N § Je moet vermenigvuldigen, niet delen. 100 N x 4 = 400 N.|Hefboomregel: kracht × arm = last × arm. 100 × 4 = 400.',
]);

// ===== Grafieken en tabellen met meetgegevens (lezen, verband zien, conclusie trekken) =====
// Zelfde woorden als bij Rekenen: lijngrafiek, staafgrafiek, de as, de schaal. Elke grafiek heeft een beschrijving.
function lijnGrafiek(label,xn,yn,pts,ymax,stap){
  const W=380,H=240,L=52,R=16,T=18,B=46, pw=W-L-R, ph=H-T-B, xs=i=>L+i*pw/(pts.length-1), ys=v=>T+ph-v*ph/ymax;
  let g=''; for(let v=0;v<=ymax;v+=stap) g+=`<line x1="${L}" y1="${ys(v)}" x2="${W-R}" y2="${ys(v)}" class="rast"/><text x="${L-6}" y="${ys(v)+5}" text-anchor="end" style="font-size:13px">${v}</text>`;
  pts.forEach(([x],i)=>g+=`<text x="${xs(i)}" y="${H-B+18}" text-anchor="middle" style="font-size:13px">${x}</text>`);
  return svg(W,H,label,`${g}<line x1="${L}" y1="${T}" x2="${L}" y2="${T+ph}" class="ax"/><line x1="${L}" y1="${T+ph}" x2="${W-R}" y2="${T+ph}" class="ax"/>
    <polyline points="${pts.map(([,v],i)=>xs(i)+','+ys(v)).join(' ')}" fill="none" stroke="#2E7D32" stroke-width="3"/>${pts.map(([,v],i)=>`<circle cx="${xs(i)}" cy="${ys(v)}" r="4.5" fill="#2E7D32"/>`).join('')}
    <text x="${L+pw/2}" y="${H-6}" text-anchor="middle" class="zacht" style="font-size:13px">${xn}</text><text x="12" y="${T+ph/2}" text-anchor="middle" class="zacht" style="font-size:13px" transform="rotate(-90 12 ${T+ph/2})">${yn}</text>`);
}
function staafGrafiek(label,yn,staven,ymax,stap,xn){
  const W=380,H=240,L=52,R=16,T=18,B=40, pw=W-L-R, ph=H-T-B, bw=pw/staven.length, ys=v=>T+ph-v*ph/ymax;
  let g=''; for(let v=0;v<=ymax;v+=stap) g+=`<line x1="${L}" y1="${ys(v)}" x2="${W-R}" y2="${ys(v)}" class="rast"/><text x="${L-6}" y="${ys(v)+5}" text-anchor="end" style="font-size:13px">${v}</text>`;
  staven.forEach(([n,v],i)=>g+=`<rect x="${L+i*bw+bw*.2}" y="${ys(v)}" width="${bw*.6}" height="${T+ph-ys(v)}" fill="#1b8fb0"/><text x="${L+i*bw+bw/2}" y="${H-B+18}" text-anchor="middle" style="font-size:13px">${n}</text>`);
  return svg(W,H,label,`${g}<line x1="${L}" y1="${T}" x2="${L}" y2="${T+ph}" class="ax"/><line x1="${L}" y1="${T+ph}" x2="${W-R}" y2="${T+ph}" class="ax"/>
    <text x="12" y="${T+ph/2}" text-anchor="middle" class="zacht" style="font-size:13px" transform="rotate(-90 12 ${T+ph/2})">${yn}</text>${xn?`<text x="${L+pw/2}" y="${H-3}" text-anchor="middle" class="zacht" style="font-size:13px">${xn}</text>`:''}`);
}
const meetTabel = (titel,kop,rijen) => `<table class="meettabel"><caption>${titel}</caption><thead><tr>${kop.map(k=>`<th>${k}</th>`).join('')}</tr></thead><tbody>${rijen.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

SCHEMA.gTemp = lijnGrafiek('Lijngrafiek van de temperatuur op een dag: 6 uur 8 graden, 9 uur 12, 12 uur 17, 15 uur 19, 18 uur 15, 21 uur 11','tijd (uur)','temperatuur (°C)',[[6,8],[9,12],[12,17],[15,19],[18,15],[21,11]],20,5);
SCHEMA.gHart = lijnGrafiek('Lijngrafiek van de hartslag na een minuut springen: minuut 0: 140, 1: 120, 2: 105, 3: 95, 4: 88, 5: 82 slagen per minuut','minuten na het springen','hartslag (slagen per minuut)',[[0,140],[1,120],[2,105],[3,95],[4,88],[5,82]],160,20);
SCHEMA.gPlant = lijnGrafiek('Lijngrafiek van de lengte van een plant: week 0: 0 cm, week 1: 2, week 2: 5, week 3: 9, week 4: 14','week','lengte (cm)',[[0,0],[1,2],[2,5],[3,9],[4,14]],15,5);
SCHEMA.gSmelt = staafGrafiek('Staafgrafiek: hoe lang het duurt tot een ijsblokje gesmolten is. Met zout 6 minuten, in de zon 9 minuten, gewoon 15 minuten','smelttijd (minuten)',[['met zout',6],['in de zon',9],['gewoon',15]],16,4);
SCHEMA.gRol = staafGrafiek('Staafgrafiek: hoe ver een knikker rolt na dezelfde duw. Op tapijt 40 cm, op een houten vloer 120 cm, op een gladde tafel 190 cm','afstand (cm)',[['tapijt',40],['houten vloer',120],['gladde tafel',190]],200,50);
SCHEMA.tSmelt = meetTabel('Hoe lang het duurt tot een ijsblokje gesmolten is',['ijsblokje','smelttijd'],[['met zout','6 min'],['in de zon','9 min'],['gewoon','15 min']]);
SCHEMA.tSlinger = meetTabel('Metingen met een slinger',['lengte touw','gewicht','tijd voor één keer heen en weer'],[['25 cm','sleutel','1,0 s'],['50 cm','sleutel','1,4 s'],['100 cm','sleutel','2,0 s'],['50 cm','sleutelbos (zwaarder)','1,4 s']]);
SCHEMA.tIsoleer = meetTabel('Temperatuur van warm water in drie potjes (°C)',['tijd','met sok','met folie','zonder jasje'],[['0 min','50','50','50'],['10 min','45','43','41'],['20 min','41','37','34'],['30 min','38','33','29']]);

vragen('A',[
 '2|weer|{gTemp}Hoe warm was het om 12 uur?|17 °C|12 °C § 12 °C was het om 9 uur. Zoek 12 uur op de onderste as en kijk omhoog.|19 °C § 19 °C was het om 15 uur. Zoek 12 uur op de onderste as en lees af: 17 °C.|15 °C § Kijk boven 12 uur. Daar staat de lijn hoger dan 15.|Zoek 12 op de onderste as. Ga recht omhoog naar de lijn en lees links de temperatuur af.',
 '2|weer|{gTemp}Hoe laat was het op deze dag het warmst?|Om 15 uur|Om 12 uur § Om 12 uur was het 17 °C. Om 15 uur was het met 19 °C nog warmer.|Om 21 uur § Om 21 uur was het nog maar 11 °C. Het hoogste punt van de lijn staat bij 15 uur.|Om 6 uur § Om 6 uur is de lijn juist laag. Zoek het hoogste punt.|Het hoogste punt van de lijn staat bij 15 uur: 19 °C.',
 '3|weer|{gTemp}Tussen welke twee tijden steeg de temperatuur het meest?|Tussen 9 en 12 uur|Tussen 6 en 9 uur § Van 6 naar 9 uur ging het van 8 naar 12 graden: 4 erbij. Van 9 naar 12 uur was het 5.|Tussen 12 en 15 uur § Van 12 naar 15 uur ging het maar van 17 naar 19 graden. Van 9 naar 12 uur steeg het 5 graden.|Tussen 15 en 18 uur § Tussen 15 en 18 uur daalde de temperatuur juist. De grootste stijging is \'s ochtends.|Van 12 naar 17 °C is 5 graden erbij. Dat is het steilste stuk omhoog.',
 '3|weer|{gTemp}Hoeveel graden koelde het af tussen 15 en 21 uur?|8 graden|4 graden § Om 15 uur 19 °C en om 21 uur 11 °C: 19 - 11 = 8 graden.|11 graden § 11 °C is de temperatuur om 21 uur, niet het verschil. 19 - 11 = 8 graden.|19 graden § 19 is een temperatuur, geen verschil. Je trekt de twee temperaturen van elkaar af.|Van 19 °C naar 11 °C is 8 graden kouder.',
]);
vragen('M',[
 '3|gezond|{gHart}Hoe hoog was de hartslag direct na het springen?|140 slagen per minuut|82 slagen per minuut § 82 is de hartslag na 5 minuten rust. Direct na het springen is minuut 0: 140.|120 slagen per minuut § Kijk naar het hoogste punt van de grafiek, direct na het springen. Dat is 140.|160 slagen per minuut § De grafiek begint bij 140, niet bij 160. Kijk naar minuut 0.|Direct na het springen is minuut 0. Daar staat de lijn op 140.',
 '3|gezond|{gHart}Wat laat deze grafiek zien?|Na het springen wordt de hartslag langzaam weer lager|De hartslag blijft na het springen even hoog § De lijn gaat na het springen steeds omlaag. De hartslag daalt dus.|De hartslag gaat na het springen steeds verder omhoog § De lijn gaat omlaag, niet omhoog. De hartslag wordt na het springen lager.|Springen maakt de hartslag lager § Na het springen is de hartslag juist het hoogst. Daarna wordt hij lager.|De lijn daalt: je hart pompt minder snel als je spieren minder zuurstof nodig hebben.',
 '4|gezond|{gHart}Na hoeveel minuten was de hartslag voor het eerst onder de 100?|Na 3 minuten|Na 1 minuut § Na 1 minuut was het nog 120. Pas na 3 minuten kwam het onder de 100.|Na 2 minuten § Na 2 minuten was het nog 105. Pas na 3 minuten kwam het onder de 100.|Na 5 minuten § Na 5 minuten was hij al langer onder de 100. De eerste keer was na 3 minuten.|Bij minuut 2 is het 105, bij minuut 3 is het 95.',
 '4|gezond|{gHart}Wanneer daalde de hartslag het snelst?|Tussen minuut 0 en 1|Tussen minuut 2 en 3 § Van minuut 2 naar 3 ging het maar van 105 naar 95. Van 0 naar 1 was het 20 slagen.|Tussen minuut 4 en 5 § Tussen minuut 4 en 5 loopt de lijn bijna vlak. Het snelst daalt hij in de eerste minuut.|Elke minuut even snel § De lijn is eerst steil en daarna vlakker. Eerst daalt hij dus het snelst.|Van 140 naar 120 is 20 slagen minder, daarna daalt het steeds minder snel.',
]);
vragen('D',[
 '2|plant|{gPlant}Hoe lang was de plant na week 3?|9 cm|5 cm § 5 cm was hij na week 2. Na week 3 was hij 9 cm.|14 cm § 14 cm was hij na week 4. Na week 3 was hij 9 cm.|3 cm § Kijk boven week 3. De lijn staat daar hoger.|Zoek week 3 op de onderste as. Lees bij de lijn links de lengte af.',
 '3|plant|{gPlant}Groeide de plant elke week evenveel?|Nee, hij groeide elke week sneller|Ja, elke week 2 cm § De stappen zijn 2, 3, 4 en 5 cm. Hij groeide elke week een beetje meer.|Nee, hij groeide steeds langzamer § De stappen worden groter, niet kleiner: 2, 3, 4 en 5 cm. Hij groeide steeds sneller.|Ja, elke week 5 cm § De groei per week verschilt. Elke week groeide hij meer.|De lijn wordt steeds steiler: 2, 3, 4 en 5 cm per week.',
 '3|plant|{gPlant}Hoeveel centimeter groeide de plant tussen week 3 en week 4?|5 cm|14 cm § 14 cm is de hele lengte na week 4. Erbij kwam 14 - 9 = 5 cm.|9 cm § 9 cm was de lengte na week 3. Erbij kwam 14 - 9 = 5 cm.|4 cm § 4 cm groeide hij tussen week 2 en week 3. Tussen week 3 en week 4 was het 5 cm.|Na week 3 was hij 9 cm, na week 4 14 cm. 14 − 9 = 5.',
]);
vragen('S',[
 '2|fase|{gSmelt}Welk ijsblokje was het eerst gesmolten?|Het ijsblokje met zout|Het ijsblokje in de zon § In de zon duurde het 9 minuten, met zout maar 6 minuten.|Het gewone ijsblokje § Het gewone ijsblokje heeft de langste staaf: 15 minuten. Het smolt het laatst.|Ze smolten tegelijk § Kijk naar de staven. Ze zijn niet even lang.|De kortste staaf hoort bij de kortste smelttijd: met zout, 6 minuten.',
 '2|fase|{gSmelt}Het gewone ijsblokje smolt later dan het ijsblokje met zout. Hoeveel minuten later?|9 minuten|6 minuten § 6 minuten is de tijd van het blokje met zout zelf. Het verschil is 15 - 6 = 9 minuten.|15 minuten § 15 minuten is de tijd van het gewone blokje. Trek de tijden van elkaar af.|21 minuten § 21 is 15 + 6. Je zoekt het verschil: 15 - 6 = 9 minuten.|15 − 6 = 9 minuten.',
 '3|fase|{gSmelt}Wat moest gelijk zijn om deze proef eerlijk te maken?|Even grote ijsblokjes|Evenveel zon voor alle blokjes § De zon was juist iets wat je vergeleek. Gelijk moest zijn: even grote blokjes.|Alle blokjes met zout § Als alle blokjes zout krijgen, kun je niet meer vergelijken. De blokjes moesten even groot zijn.|Het moest buiten regenen § Regen heeft niets met deze proef te maken. De ijsblokjes moesten even groot zijn.|Alleen wat je onderzoekt mag verschillen. De blokjes moeten even groot zijn.',
 '3|eigen|{tIsoleer}Welk potje bleef het langst warm?|Het potje met de sok|Het potje met folie § Met folie was het na 30 minuten 33 °C, met de sok nog 38 °C.|Het potje zonder jasje § Het potje zonder jasje was na 30 minuten het koudst: 29 °C. De sok hield het warmst.|Ze bleven even warm § Ze bleven niet even warm. Het potje met de sok bleef het langst warm.|Na 30 minuten was het potje met de sok nog 38 °C. De andere waren kouder.',
 '4|eigen|{tIsoleer}Hoeveel graden koelde het potje zonder jasje af in 30 minuten?|21 graden|29 graden § 29 graden is de eindtemperatuur. Hij koelde 50 - 29 = 21 graden af.|12 graden § 12 graden is de daling bij de sok. Zonder jasje: 50 - 29 = 21 graden.|9 graden § Reken het verschil uit tussen de temperatuur aan het begin en na 30 minuten.|Van 50 °C naar 29 °C is 21 graden.',
 '4|eigen|{tIsoleer}Wat is de beste conclusie uit deze metingen?|De sok houdt de warmte het best vast|!jaswarm!De sok maakt warmte, daarom blijft dat potje warmer|Folie houdt het best warm § Folie werkte minder goed dan de sok: na 30 minuten 33 °C tegen 38 °C.|Alle potjes koelen evenveel af § De potjes koelden niet evenveel af. Die met de sok hield de warmte het best vast.|Alle potjes koelen af. Om het potje met de sok gaat de warmte het langzaamst weg.',
]);
vragen('K',[
 '2|kracht|{gRol}Op welke ondergrond rolde de knikker het verst?|Op de gladde tafel|Op het tapijt § Op tapijt rolde hij maar 40 cm, het minst ver. Op de gladde tafel 190 cm.|Op de houten vloer § Op de vloer rolde hij 120 cm, op de tafel 190 cm.|Overal even ver § De afstanden zijn niet gelijk. Vergelijk de staafjes.|De hoogste staaf hoort bij de gladde tafel: 190 cm.',
 '3|kracht|{gRol}Waarom rolde de knikker op het tapijt het minst ver, met dezelfde duw?|Tapijt geeft de meeste wrijving|!duwbeweging!Op tapijt was de kracht van de duw sneller op|Tapijt trekt de knikker aan § Tapijt is niet magnetisch. Het remt de knikker af door wrijving.|De knikker is op tapijt zwaarder § De knikker weegt overal evenveel. Tapijt geeft meer wrijving.|Wrijving remt de knikker af. Hoe ruwer de ondergrond, hoe meer wrijving.',
 '4|kracht|{tSlinger}Wat is de beste conclusie uit deze metingen?|De lengte bepaalt de slingertijd, het gewicht niet|!zwaarvalt!Een zwaarder gewicht slingert sneller heen en weer|Het gewicht bepaalt de slingertijd, de lengte niet § Andersom: met de zwaardere sleutelbos bleef de tijd 1,4 s. Alleen een ander touw veranderde de tijd.|Een langer touw slingert sneller dan een kort touw § Het is andersom: een langer touw slingert langzamer.|Bij 50 cm is de tijd 1,4 s, met een licht en met een zwaar gewicht.',
]);
vragen('T',[
 '4|onderzoek|{tSlinger}Welke twee metingen moet je vergelijken om te zien of het gewicht uitmaakt?|50 cm met sleutel en 50 cm met sleutelbos|25 cm en 100 cm met sleutel § Bij 25 en 100 cm verandert de lengte. Om het gewicht te testen, moet de lengte gelijk blijven.|25 cm met sleutel en 50 cm met sleutelbos § Dan verander je twee dingen tegelijk. Vergelijk dezelfde lengte met een ander gewicht.|Alle vier tegelijk § Als je alles tegelijk bekijkt, verandert de lengte ook. Vergelijk alleen het gewicht bij 50 cm.|Vergelijk metingen waarin alleen het gewicht verschilt en de lengte gelijk is.',
 '3|onderzoek|{tIsoleer}Waarom begonnen alle potjes met water van 50 °C?|Anders is de proef niet eerlijk|Omdat water altijd 50 °C is § Water is niet altijd 50 °C. Alle potjes moesten hetzelfde beginnen, anders is de proef niet eerlijk.|Zodat het sneller gaat § Het gaat niet om snelheid. Met hetzelfde begin is de proef eerlijk.|Dat maakt niet uit § Als het ene potje warmer begint, kun je niet eerlijk vergelijken.|Bij een eerlijke proef verschilt alleen het jasje, de rest blijft gelijk.',
 '3|onderzoek|{tSmelt}Welke grafiek past het best bij deze metingen?|Een staafgrafiek, want je vergelijkt drie losse proefjes|Een lijngrafiek, want het gaat over tijd § Het gaat niet om tijd die verloopt. Je vergelijkt drie losse proefjes met staven.|Een cirkeldiagram, want het zijn delen van een geheel § Een cirkeldiagram is voor delen van een geheel. Hier vergelijk je drie losse proefjes.|Geen grafiek, alleen een tekening § Een tekening laat geen metingen zien. Voor drie losse proefjes past een staafgrafiek.|Een staafgrafiek gebruik je om losse dingen te vergelijken. Een lijngrafiek laat zien hoe iets verandert.',
]);

// Ronde 3: tekeningen van het oog, het oor, de bloedsomloop en de standen van de maan.
const LIJN = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1d3a6e" stroke-width="2"/>`;
SCHEMA.oog = svg(400,220,'Doorsnede van een oog van opzij met vier delen: A, B, C en D',
  `<path d="M276 100 L360 90 L360 134 L276 122 Z" fill="#ffcc80" stroke="#333" stroke-width="2"/>
   <circle cx="200" cy="110" r="80" fill="#ffffff" stroke="#333" stroke-width="3"/>
   <path d="M226 39 A76 76 0 0 1 226 181" fill="none" stroke="#e57373" stroke-width="6"/>
   <path d="M135 64 Q98 110 135 156" fill="#e3f2fd" stroke="#333" stroke-width="2"/>
   <line x1="135" y1="66" x2="135" y2="98" stroke="#6d4c41" stroke-width="6"/><line x1="135" y1="122" x2="135" y2="154" stroke="#6d4c41" stroke-width="6"/>
   <ellipse cx="152" cy="110" rx="9" ry="24" fill="#bbdefb" stroke="#333" stroke-width="2"/>
   ${SVG_L(60,40,'A')}${LIJN(71,48,132,108)}
   ${SVG_L(120,200,'B')}${LIJN(126,188,149,135)}
   ${SVG_L(290,200,'C')}${LIJN(281,190,260,160)}
   ${SVG_L(372,50,'D')}${LIJN(366,62,345,96)}`);

SCHEMA.oor = svg(400,220,'Doorsnede van een oor met vier delen: A, B, C en D',
  `<path d="M60 40 C 10 60, 10 170, 60 200 C 80 190, 70 150, 85 132 L85 100 C 75 80, 90 50, 60 40 Z" fill="#ffcc99" stroke="#333" stroke-width="2"/>
   <rect x="85" y="100" width="110" height="32" fill="#fde0c5" stroke="#333" stroke-width="2"/>
   <line x1="195" y1="92" x2="195" y2="140" stroke="#c62828" stroke-width="4"/>
   <path d="M199 116 L222 100 L240 120 L258 112" fill="none" stroke="#795548" stroke-width="5" stroke-linejoin="round"/>
   <path d="M301 116 A6 6 0 0 0 289 116 A12 12 0 0 0 313 116 A18 18 0 0 0 277 116 A24 24 0 0 0 325 116" fill="none" stroke="#7e57c2" stroke-width="4"/>
   <line x1="322" y1="100" x2="372" y2="66" stroke="#ffb74d" stroke-width="6"/>
   ${SVG_L(28,24,'A')}${LIJN(36,35,44,58)}
   ${SVG_L(195,40,'B')}${LIJN(195,53,195,90)}
   ${SVG_L(232,190,'C')}${LIJN(232,177,229,112)}
   ${SVG_L(320,190,'D')}${LIJN(316,177,303,142)}`);

SCHEMA.bloed = svg(360,260,'De bloedsomloop: bovenaan de longen, in het midden het hart, onderaan het lichaam. Vier pijlen: A rood van het hart naar het lichaam, B blauw van het lichaam naar het hart, C blauw van het hart naar de longen, D rood van de longen naar het hart',
  `<rect x="120" y="12" width="120" height="44" rx="12" fill="#f8bbd0" stroke="#333" stroke-width="2"/><text x="180" y="40" text-anchor="middle" fill="#222" style="font-size:15px">longen</text>
   <rect x="135" y="110" width="90" height="50" rx="12" fill="#ef9a9a" stroke="#333" stroke-width="2"/><line x1="180" y1="110" x2="180" y2="160" stroke="#333" stroke-width="2"/><text x="180" y="181" text-anchor="middle" class="zacht" style="font-size:14px">hart</text>
   <rect x="105" y="204" width="150" height="44" rx="12" fill="#ffe0b2" stroke="#333" stroke-width="2"/><text x="180" y="232" text-anchor="middle" fill="#222" style="font-size:15px">lichaam</text>
   ${SVG_P(212,160,212,200,'#c62828')}${SVG_L(250,182,'A')}
   ${SVG_P(148,204,148,164,'#1565c0')}${SVG_L(110,182,'B')}
   ${SVG_P(148,110,148,60,'#1565c0')}${SVG_L(110,84,'C')}
   ${SVG_P(212,56,212,106,'#c62828')}${SVG_L(250,84,'D')}`);

const MAAN = (x,y) => `<circle cx="${x}" cy="${y}" r="13" fill="#455a64" stroke="#333" stroke-width="1.5"/><path d="M${x} ${y-13} A13 13 0 0 0 ${x} ${y+13} Z" fill="#fff59d"/>`;
SCHEMA.maan = svg(400,230,'Links de zon. Rechts de aarde met de maan op vier plekken eromheen: A boven de aarde, B rechts van de aarde (van de zon af), C onder de aarde, D links van de aarde (tussen aarde en zon). De kant van de maan naar de zon is steeds verlicht',
  `<circle cx="30" cy="115" r="26" fill="#fdd835"/>
   <g stroke="#f9a825" stroke-width="2" stroke-dasharray="6 6"><line x1="62" y1="80" x2="120" y2="80"/><line x1="62" y1="115" x2="120" y2="115"/><line x1="62" y1="150" x2="120" y2="150"/></g>
   <circle cx="240" cy="115" r="80" fill="none" stroke="#9fb4c7" stroke-width="1.5" stroke-dasharray="4 5"/>
   <circle cx="240" cy="115" r="20" fill="#4fa3d1" stroke="#333" stroke-width="1.5"/><path d="M232 104 q8 -4 12 4 q-6 8 -12 2 z M246 118 q6 4 2 10 q-8 -2 -2 -10 z" fill="#66bb6a"/>
   ${MAAN(240,35)}${MAAN(320,115)}${MAAN(240,195)}${MAAN(160,115)}
   ${SVG_L(272,30,'A')}${SVG_L(355,115,'B')}${SVG_L(272,200,'C')}${SVG_L(160,78,'D')}`);

vragen('M',[
 '3|zintuig|{oog}Bij welke letter komt het licht je oog binnen?|A|B § De lens (B) zit achter de pupil. Licht komt eerst binnen door de pupil (A).|C § Het netvlies zit achterin. Het licht komt binnen via de pupil.|D § D is de oogzenuw. Die brengt signalen naar je hersenen.|De pupil is een opening in de gekleurde iris. Daardoor valt het licht je oog in.',
 '3|zintuig|{oog}Wat gebeurt er met de pupil (A) als je in het donker komt?|Hij wordt groter, zodat er meer licht binnenkomt|Hij wordt kleiner, zodat je minder ziet § In het donker wordt de pupil juist groter, zodat er meer licht in kan.|Hij blijft even groot § De pupil blijft niet even groot. In het donker wordt hij groter om meer licht binnen te laten.|Hij gaat helemaal dicht § De pupil gaat in het donker juist verder open. Dan komt er meer licht binnen.|In het donker is er weinig licht. Een grotere pupil laat meer licht door, zodat je toch iets ziet.',
 '3|zintuig|{oog}Bij welke letter valt het beeld van wat je ziet?|C|A § De pupil (A) is de opening vooraan. Het beeld valt achterin op het netvlies (C).|B § De lens breekt het licht. Het beeld valt op het netvlies.|D § D is de oogzenuw. Die brengt signalen naar je hersenen, maar vangt geen beeld op.|Op het netvlies zitten cellen die licht opvangen. Daar komt het beeld terecht.',
 '4|zintuig|{oog}Bij welke letter wordt het beeld scherp gemaakt, zodat het goed op het netvlies valt?|B|A § De pupil laat licht binnen, maar maakt het beeld niet scherp. Dat doet de lens.|C § Het netvlies (C) vangt het beeld op. De lens (B) maakt het scherp.|D § D is de oogzenuw. Die maakt het beeld niet scherp.|De lens buigt de lichtstralen zo dat ze precies op het netvlies samenkomen. Daardoor zie je scherp.',
 '4|zintuig|{oog}Wat gaat er door de oogzenuw (D) naar je hersenen?|Signalen van het netvlies|!zienogen!Lichtstralen die je ogen uitzenden|Bloed met zuurstof § Bloed gaat door bloedvaten, niet door de oogzenuw. De zenuw stuurt signalen naar je hersenen.|Een klein plaatje van wat je ziet § Er gaat geen plaatje door de zenuw. Het netvlies stuurt signalen.|Het netvlies maakt van licht signalen. De oogzenuw brengt die naar je hersenen, en daar ontstaat wat je ziet.',
 '3|zintuig|{oor}Welke letter vangt het geluid op en leidt het je oor in?|A|B § Het trommelvlies (B) zit binnenin je oor. De oorschelp (A) vangt het geluid op.|C § C zijn de gehoorbeentjes, kleine botjes binnenin. Ze vangen geen geluid van buiten op.|D § D is het slakkenhuis, diep in je oor.|De oorschelp werkt als een trechter. Hij vangt geluid op en stuurt het de gehoorgang in.',
 '3|zintuig|{oor}Welke letter wijst het dunne vliesje aan dat gaat trillen als het geluid binnenkomt?|B|A § De oorschelp is van kraakbeen en trilt niet mee. Het trommelvlies wel.|C § De gehoorbeentjes (C) zijn kleine botjes, geen vliesje. Het trommelvlies (B) gaat trillen.|D § D is het slakkenhuis. Dat is een opgerold buisje, geen vliesje.|Geluid is trillende lucht. Die trillingen laten het trommelvlies meetrillen.',
 '4|zintuig|{oor}Wat doen de gehoorbeentjes (C)?|Ze geven de trillingen van het trommelvlies door en maken ze sterker|Ze vangen het geluid op uit de lucht en sturen het je oor in § Opvangen doet de oorschelp. De beentjes geven de trilling door.|Ze maken van trillingen signalen voor je hersenen § Signalen maken gebeurt in het slakkenhuis. De gehoorbeentjes geven trillingen door.|Ze maken zelf geluid als je je hoofd beweegt § Gehoorbeentjes maken zelf geen geluid. Ze geven de trillingen door.|De drie botjes werken als hefboompjes: ze geven de trilling door aan het slakkenhuis en maken hem sterker.',
 '4|zintuig|{oor}Bij welke letter worden trillingen omgezet in signalen voor je hersenen?|D|A § De oorschelp (A) vangt geluid alleen op. In het slakkenhuis (D) worden trillingen signalen.|B § Het trommelvlies trilt alleen. In het slakkenhuis worden signalen gemaakt.|C § C zijn de gehoorbeentjes. Die geven de trilling alleen door.|In het slakkenhuis zitten haarcellen. Die bewegen mee met de trilling en maken er signalen van voor de gehoorzenuw.',
 '3|lichaam|{bloed}Welke pijl laat bloed zien dat net zuurstof heeft gekregen?|D|A § Pijl A gaat van het hart naar het lichaam. Pijl D komt net uit de longen.|B § Pijl B is blauw: dat bloed komt van het lichaam en heeft weinig zuurstof. D komt van de longen.|C § Bij C stroomt bloed met weinig zuurstof. Kijk welke pijl van de longen komt.|In de longen neemt het bloed zuurstof op. Pijl D brengt dat bloed van de longen naar het hart.',
 '3|lichaam|{bloed}Welke pijl brengt bloed met veel zuurstof naar je spieren?|A|B § Pijl B is blauw en gaat naar het hart. Bloed met zuurstof gaat via A naar je spieren.|C § Pijl C is blauw en gaat naar de longen om zuurstof op te halen.|D § Pijl D brengt bloed van de longen naar het hart, niet naar je spieren. Dat doet pijl A.|Het hart pompt zuurstofrijk bloed langs pijl A naar je lichaam. Je spieren hebben die zuurstof nodig om te werken.',
 '3|lichaam|{bloed}Waarom zijn pijl B en C blauw getekend?|Dat bloed heeft weinig zuurstof meer|!blauwbloed!Dat bloed is echt blauw|Dat bloed is koud § Bloed is niet koud. Blauw betekent hier: weinig zuurstof.|Dat bloed gaat niet door het hart § Ook dat bloed gaat door het hart. Blauw betekent: weinig zuurstof.|Op tekeningen kleuren we bloed met weinig zuurstof blauw. Echt bloed is altijd rood; bloed met weinig zuurstof is donkerrood.',
 '4|lichaam|{bloed}Hoe vaak gaat je bloed door het hart als het één keer langs de longen én het lichaam gaat?|Twee keer|Eén keer § Het bloed komt twee keer in het hart: na de longen en na het lichaam.|Drie keer § Tel mee: één keer voor de longen en één keer voor het lichaam. Dat is twee keer.|Vier keer § Vier keer is te veel. Het bloed gaat één keer door elke helft: twee keer.|Eén keer na de longen en één keer na het lichaam. Daarom heet dit de dubbele bloedsomloop.',
]);
vragen('A',[
 '3|heelal|{maan}Bij welke stand van de maan is het volle maan?|B|A § Bij A zie je maar half de verlichte kant. Bij B kijk je recht op de verlichte kant: volle maan.|C § Bij C zie je een ander deel van de maan. Volle maan is als de aarde tussen zon en maan staat.|D § Bij D staat de maan tussen aarde en zon. Dan is het juist nieuwe maan.|Bij B staat de aarde tussen de zon en de maan. Vanaf de aarde kijk je dan precies naar de verlichte kant.',
 '3|heelal|{maan}Bij welke stand van de maan is het nieuwe maan?|D|A § Bij A zie je een halve maan. Bij D staat de maan tussen aarde en zon: nieuwe maan.|B § Bij B staat de aarde tussen zon en maan. Dan is het juist volle maan.|C § Bij C zie je een deel van de maan. Bij nieuwe maan staat de maan tussen de aarde en de zon.|Bij D staat de maan tussen de aarde en de zon. De verlichte kant wijst van ons af, dus je ziet bijna niets.',
 '4|heelal|{maan}De zon verlicht altijd de helft van de maan. Waarom zien we niet altijd een volle maan?|Vanaf de aarde zien we bij elke stand een ander deel van de verlichte helft|!maanfasen!De schaduw van de aarde valt steeds op een ander stuk van de maan|De maan geeft zelf minder licht als hij ver weg is § De maan geeft zelf geen licht. Je ziet steeds een ander deel van de verlichte helft.|Wolken bedekken altijd een deel van de maan § Wolken bedekken de maan niet altijd. We zien bij elke stand een ander deel van de verlichte kant.|De maan draait om de aarde. Daardoor kijken we steeds onder een andere hoek naar de verlichte helft.',
 '4|heelal|{maan}Hoe lang duurt het ongeveer voordat de maan van stand D weer bij stand D is?|Ongeveer een maand|Ongeveer een dag § In een dag draait de aarde om haar as. Een rondje van de maan duurt een maand.|Ongeveer een week § Een week is ongeveer een kwart rondje. Een heel rondje duurt ongeveer een maand.|Ongeveer een jaar § Een jaar is te lang. De maan gaat in ongeveer een maand om de aarde.|Van nieuwe maan tot nieuwe maan duurt ongeveer 29,5 dagen. Daar komt het woord maand vandaan.',
]);
