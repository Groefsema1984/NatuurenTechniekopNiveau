// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Afbeeldingsvragen groep 7-8 en klas 1-3 (Sander 25-12, keuring thread 16) =====
// Alleen functionele plaatjes: het antwoord staat in het schema, de grafiek of de tabel (multimediaprincipe, Mayer;
// schema boven foto voor begrip, Butcher 2006). Letters staan in het plaatje zelf, bij het deel waar ze bij horen.
const SVG_T = (x,y,t,g=14) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${g}px">${t}</text>`;
const SVG_W = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1d3a6e" stroke-width="2"/>`;
// pijl tussen twee middelpunten, aan beide kanten r ingekort
const SVG_PK = (a,b,r=24) => { const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy); return SVG_P(a[0]+dx*r/l,a[1]+dy*r/l,b[0]-dx*r/l,b[1]-dy*r/l) };

// ---------- Mens ----------
SCHEMA.longen = svg(320,270,'Schema van de longen. A: de buis vanaf je keel, B: de twee vertakkingen, C: kleine blaasjes aan het eind, D: de spier onder de longen',
  `<ellipse cx="100" cy="160" rx="68" ry="82" fill="#f8bbd0"/><ellipse cx="220" cy="160" rx="68" ry="82" fill="#f8bbd0"/>
   <rect x="151" y="10" width="18" height="85" rx="6" fill="#e57373"/>
   <path d="M160 92 L105 135 M160 92 L215 135" stroke="#e57373" stroke-width="12" fill="none" stroke-linecap="round"/>
   <path d="M105 135 L80 175 M105 135 L120 185 M215 135 L240 175 M215 135 L200 185" stroke="#e57373" stroke-width="6" fill="none" stroke-linecap="round"/>
   ${[[74,182],[84,190],[70,194],[80,200]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#c2185b"/>`).join('')}
   <path d="M20 258 Q160 222 300 258" stroke="#8d6e63" stroke-width="9" fill="none"/>
   ${SVG_L(220,40,'A')}${SVG_W(207,42,171,45)}${SVG_L(280,95,'B')}${SVG_W(267,100,212,122)}
   ${SVG_L(28,215,'C')}${SVG_W(40,210,66,199)}${SVG_L(296,225,'D')}${SVG_W(286,233,270,245)}`);

SCHEMA.spijs = svg(320,300,'Schema van het spijsverteringskanaal. A: de buis van je mond naar beneden, B: een zak onder je borst, C: een lange opgerolde buis in je buik, D: een dikkere buis die om C heen loopt',
  `<rect x="141" y="8" width="16" height="95" rx="6" fill="#ffab91"/>
   <ellipse cx="180" cy="122" rx="48" ry="27" fill="#ef9a9a"/>
   <path d="M85 275 L85 172 L235 172 L235 275" stroke="#a1887f" stroke-width="18" fill="none" stroke-linejoin="round"/>
   <path d="M175 148 C 110 175, 215 190, 125 205 C 95 215, 215 228, 130 245 C 110 250, 200 262, 226 262" stroke="#f48fb1" stroke-width="9" fill="none"/>
   ${SVG_L(95,40,'A')}${SVG_W(108,42,140,46)}${SVG_L(285,100,'B')}${SVG_W(272,104,226,116)}
   ${SVG_L(40,140,'C')}${SVG_W(52,147,128,205)}${SVG_L(290,250,'D')}${SVG_W(277,252,245,252)}`);

SCHEMA.arm = svg(320,220,'Een gebogen arm van opzij. A: de spier aan de voorkant van de bovenarm, B: de spier aan de achterkant van de bovenarm, C: het gewricht waar boven- en onderarm samenkomen, D: het bot van de bovenarm',
  `<line x1="50" y1="100" x2="200" y2="100" stroke="#e0d6c3" stroke-width="12" stroke-linecap="round"/>
   <line x1="200" y1="100" x2="232" y2="22" stroke="#e0d6c3" stroke-width="12" stroke-linecap="round"/>
   <ellipse cx="125" cy="80" rx="55" ry="18" fill="#e57373"/><ellipse cx="122" cy="121" rx="55" ry="14" fill="#ef9a9a"/>
   <circle cx="200" cy="100" r="11" fill="#bcaaa4"/><circle cx="236" cy="12" r="11" fill="#ffcc80"/>
   ${SVG_L(125,30,'A')}${SVG_W(125,43,125,62)}${SVG_L(122,180,'B')}${SVG_W(122,167,122,135)}
   ${SVG_L(272,125,'C')}${SVG_W(259,121,211,104)}${SVG_L(30,55,'D')}${SVG_W(38,66,58,96)}`);

SCHEMA.tVoeding = meetTabel('Wat zit er in 100 gram ontbijt?',['per 100 gram','cornflakes','havermout'],[['energie (kcal)','380','370'],['suiker (g)','8','1'],['vezels (g)','3','10'],['zout (g)','1,2','0']]);
SCHEMA.gHartRen = lijnGrafiek('Lijngrafiek van de hartslag van een kind: minuut 0: 70, 2: 70, 4: 150, 6: 155, 8: 110, 10: 80 slagen per minuut','tijd (minuten)','hartslag (per minuut)',[[0,70],[2,70],[4,150],[6,155],[8,110],[10,80]],160,20);

SCHEMA.reflex = svg(420,190,'Schema van een reflex. Vakje A: een zintuig in de huid. Pijl B gaat naar vakje C: het ruggenmerg. Pijl D gaat naar vakje E: een spier in de arm. Een stippellijn gaat van C naar de hersenen',
  `${[[60,'A','huid'],[210,'C','ruggenmerg'],[360,'E','spier']].map(([x,l,t])=>`<rect x="${x-52}" y="30" width="104" height="50" rx="10" fill="#e3f2fd" stroke="#1d3a6e" stroke-width="2"/>${SVG_T(x,61,t)}${SVG_L(x,18,l)}`).join('')}
   <rect x="158" y="135" width="104" height="44" rx="10" fill="#f3e5f5" stroke="#7b1fa2" stroke-width="2"/>${SVG_T(210,163,'hersenen')}
   <line x1="210" y1="82" x2="210" y2="132" stroke="#7b1fa2" stroke-width="2" stroke-dasharray="6 5"/>
   ${SVG_P(114,55,154,55)}${SVG_L(135,100,'B')}${SVG_P(264,55,304,55)}${SVG_L(285,100,'D')}`);

// ---------- Dieren en planten ----------
const WEB_P = {gras:[90,232],eik:[310,232],konijn:[50,150],muis:[180,150],rups:[320,150],mees:[320,85],vos:[80,35],uil:[240,35]};
SCHEMA.web = svg(400,260,'Voedselweb. Onderaan gras en eik. Pijlen: gras naar konijn, gras naar muis, eik naar rups, rups naar mees, konijn naar vos, muis naar vos, muis naar uil, mees naar uil',
  `${[['gras','konijn'],['gras','muis'],['eik','rups'],['rups','mees'],['konijn','vos'],['muis','vos'],['muis','uil'],['mees','uil']].map(([a,b])=>SVG_PK(WEB_P[a],WEB_P[b],26)).join('')}
   ${Object.entries(WEB_P).map(([n,[x,y]])=>`<rect x="${x-34}" y="${y-14}" width="68" height="28" rx="8" fill="${n==='gras'||n==='eik'?'#c8e6c9':'#fff3e0'}" stroke="#555"/>${SVG_T(x,y+5,n)}`).join('')}`);

SCHEMA.cel = svg(420,220,'Links een plantencel, rechts een dierencel. In de plantencel: A de stevige rand eromheen, B groene korreltjes, C een paars bolletje, D een grote ruimte met vocht. In de dierencel alleen een paars bolletje en een dunne rand',
  `<rect x="20" y="30" width="180" height="150" rx="6" fill="#c5e1a5" stroke="#33691e" stroke-width="7"/>
   <rect x="30" y="40" width="160" height="130" rx="4" fill="#e8f5e9" stroke="#558b2f" stroke-width="1.5"/>
   <rect x="95" y="58" width="85" height="72" rx="20" fill="#b3e5fc"/>
   ${[[50,60],[60,150],[50,110],[75,85],[150,47],[180,145]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#2e7d32"/>`).join('')}
   <circle cx="120" cy="150" r="12" fill="#8e24aa"/>
   <ellipse cx="320" cy="105" rx="80" ry="65" fill="#ffe0b2" stroke="#ef6c00" stroke-width="1.5"/><circle cx="320" cy="105" r="15" fill="#8e24aa"/>
   ${SVG_T(110,210,'plantencel')}${SVG_T(320,210,'dierencel')}
   ${SVG_L(110,14,'A')}${SVG_W(110,27,110,30)}${SVG_L(220,70,'B')}${SVG_W(207,68,160,49)}
   ${SVG_L(220,150,'C')}${SVG_W(207,150,133,150)}${SVG_L(137,94,'D')}`);

SCHEMA.bloem = svg(320,260,'Doorsnede van een bloem. A: dunne steeltjes met een knopje bovenop, B: het middelste steeltje, C: gekleurde blaadjes, D: een dik deel onderaan in het midden',
  `<rect x="154" y="190" width="12" height="70" fill="#558b2f"/>
   <path d="M160 195 C 80 190, 50 110, 70 70 C 110 120, 130 160, 160 175 C 190 160, 210 120, 250 70 C 270 110, 240 190, 160 195 Z" fill="#f48fb1"/>
   <ellipse cx="160" cy="175" rx="22" ry="18" fill="#9ccc65"/>
   <rect x="156" y="95" width="8" height="70" fill="#7cb342"/><ellipse cx="160" cy="92" rx="11" ry="7" fill="#7cb342"/>
   <path d="M140 170 L118 95 M180 170 L202 95" stroke="#fbc02d" stroke-width="3"/><ellipse cx="117" cy="90" rx="9" ry="6" fill="#f9a825"/><ellipse cx="203" cy="90" rx="9" ry="6" fill="#f9a825"/>
   ${SVG_L(70,30,'A')}${SVG_W(81,38,110,86)}${SVG_L(160,30,'B')}${SVG_W(160,43,160,84)}
   ${SVG_L(285,120,'C')}${SVG_W(272,124,240,128)}${SVG_L(260,215,'D')}${SVG_W(247,210,182,180)}`);

SCHEMA.gZuurstof = staafGrafiek('Staafgrafiek: aantal belletjes zuurstof per minuut uit een waterplant. Lamp op 10 cm: 40, op 20 cm: 22, op 30 cm: 12, op 40 cm: 6','belletjes per minuut',[['10 cm',40],['20 cm',22],['30 cm',12],['40 cm',6]],40,10,'afstand tot de lamp');
SCHEMA.gKonijnen = lijnGrafiek('Lijngrafiek van het aantal konijnen in een duingebied: jaar 1: 200, jaar 2: 350, jaar 3: 500, jaar 4: 150, jaar 5: 250','jaar','aantal konijnen',[[1,200],[2,350],[3,500],[4,150],[5,250]],500,100);

// ---------- Stoffen ----------
SCHEMA.gOpwarm = lijnGrafiek('Lijngrafiek van ijs dat in een pan wordt verwarmd: minuut 0: 0 °C, 4: 0, 8: 50, 12: 100, 16: 100','tijd (minuten)','temperatuur (°C)',[[0,0],[4,0],[8,50],[12,100],[16,100]],100,20);

SCHEMA.filter = svg(320,270,'Filtreren. Uit glas A wordt modderig water in een trechter gegoten. In het filtreerpapier blijft zand achter, B. Onder de trechter vangt beker C helder water op',
  `<path d="M40 40 L95 40 L90 100 L45 100 Z" fill="#d7ccc8" stroke="#555" stroke-width="2" transform="rotate(35 70 70)"/>
   <path d="M110 92 Q 125 105 140 118" stroke="#a1887f" stroke-width="4" fill="none" stroke-dasharray="3 4"/>
   <path d="M120 110 L240 110 L190 175 L170 175 Z" fill="#fafafa" stroke="#555" stroke-width="2"/>
   <path d="M132 116 L228 116 L184 168 L176 168 Z" fill="#fffde7" stroke="#bdbdbd"/>
   <path d="M160 152 L200 152 L186 166 L174 166 Z" fill="#bcaaa4"/>
   <rect x="173" y="175" width="14" height="40" fill="#fafafa" stroke="#555" stroke-width="2"/>
   <rect x="130" y="200" width="100" height="62" fill="none" stroke="#555" stroke-width="2"/><rect x="132" y="232" width="96" height="28" fill="#b3e5fc"/>
   ${SVG_L(40,140,'A')}${SVG_W(52,133,68,110)}${SVG_L(272,150,'B')}${SVG_W(259,152,196,158)}${SVG_L(272,240,'C')}${SVG_W(259,242,230,245)}`);

SCHEMA.destil = svg(420,250,'Destilleren. A: een kolf met vloeistof boven een brander, B: een thermometer bovenin de kolf, C: een schuine buis met koud water eromheen, D: een beker waarin druppels vallen',
  `<path d="M70 70 L90 70 L90 110 C 135 125, 135 205, 80 205 C 25 205, 25 125, 70 110 Z" fill="#e1f5fe" stroke="#555" stroke-width="2"/>
   <path d="M40 170 C 45 200, 115 200, 120 170 Z" fill="#81d4fa"/>
   <path d="M65 215 L95 215 L90 240 L70 240 Z" fill="#ff7043"/>
   <line x1="80" y1="20" x2="80" y2="100" stroke="#b71c1c" stroke-width="3"/>
   <line x1="90" y1="82" x2="300" y2="170" stroke="#555" stroke-width="4"/>
   <polygon points="150,90 290,150 280,172 140,112" fill="#b3e5fc" opacity="0.6" stroke="#0277bd"/>
   <rect x="315" y="180" width="70" height="60" fill="none" stroke="#555" stroke-width="2"/><rect x="317" y="220" width="66" height="18" fill="#e1f5fe"/>
   <circle cx="305" cy="190" r="3" fill="#0277bd"/>
   ${SVG_L(20,120,'A')}${SVG_L(120,25,'B')}${SVG_W(107,25,83,30)}${SVG_L(220,85,'C')}${SVG_L(400,205,'D')}`);

const MAATCIL = (x,ml,steen) => `<rect x="${x}" y="30" width="60" height="180" fill="#fafafa" stroke="#555" stroke-width="2"/>
   <rect x="${x+2}" y="${210-ml*1.8}" width="56" height="${ml*1.8-2}" fill="#b3e5fc"/>
   ${[10,20,30,40,50,60,70,80,90].map(v=>`<line x1="${x}" y1="${210-v*1.8}" x2="${x+14}" y2="${210-v*1.8}" stroke="#333"/><text x="${x+18}" y="${214-v*1.8}" style="font-size:11px">${v}</text>`).join('')}
   ${steen?`<path d="M${x+18} 205 Q${x+15} 185 ${x+30} 182 Q${x+48} 184 ${x+44} 205 Z" fill="#757575"/>`:''}`;
SCHEMA.maatcil = svg(320,250,'Twee maatcilinders met een schaal in milliliter (ml). Links staat het water bij 50. Rechts ligt er een steen in en staat het water bij 70',
  `${MAATCIL(60,50,false)}${MAATCIL(200,70,true)}${SVG_T(73,24,'ml',12)}${SVG_T(213,24,'ml',12)}${SVG_T(90,235,'zonder steen',13)}${SVG_T(230,235,'met steen',13)}`);

SCHEMA.tDichtheid = meetTabel('Dichtheid van stoffen (g/cm³)',['stof','dichtheid'],[['kurk','0,24'],['ijs','0,92'],['water','1,00'],['aluminium','2,7'],['ijzer','7,9']]);

const DT2 = [[30,40],[75,50],[50,85],[90,105],[30,120],[70,130]];
SCHEMA.deeltjes2 = svg(390,180,'Drie bakjes met deeltjes. A: alleen blauwe bolletjes. B: blauwe en rode bolletjes los door elkaar. C: alleen deeltjes van een blauw en een rood bolletje aan elkaar',
  `${[0,130,260].map((dx,k)=>`<g transform="translate(${dx+10} 0)"><rect x="10" y="20" width="100" height="125" rx="4" fill="#f3f7fb" stroke="#333" stroke-width="3"/>
   ${DT2.map(([x,y],i)=>k===0?`<circle cx="${x}" cy="${y}" r="9" fill="#1e88e5"/>`:k===1?`<circle cx="${x}" cy="${y}" r="9" fill="${i%2?'#e53935':'#1e88e5'}"/>`:`<circle cx="${x-6}" cy="${y}" r="8" fill="#1e88e5"/><circle cx="${x+8}" cy="${y}" r="8" fill="#e53935"/>`).join('')}</g>${SVG_L(dx+70,165,['A','B','C'][k])}`).join('')}`);

// ---------- Krachten en energie ----------
const KRING2 = (dx,par) => `<g transform="translate(${dx} 0)"><rect x="20" y="40" width="150" height="120" fill="none" stroke="#333" stroke-width="3"/>
   <rect x="80" y="152" width="30" height="16" fill="#fff" stroke="#333" stroke-width="2"/><line x1="86" y1="148" x2="86" y2="172" stroke="#333" stroke-width="3"/><line x1="100" y1="154" x2="100" y2="166" stroke="#333" stroke-width="3"/>
   ${par?`<line x1="20" y1="90" x2="170" y2="90" stroke="#333" stroke-width="3"/><circle cx="95" cy="40" r="12" fill="#fff59d" stroke="#333" stroke-width="2"/><circle cx="95" cy="90" r="12" fill="#fff59d" stroke="#333" stroke-width="2"/>`
        :`<circle cx="65" cy="40" r="12" fill="#fff59d" stroke="#333" stroke-width="2"/><circle cx="125" cy="40" r="12" fill="#fff59d" stroke="#333" stroke-width="2"/>`}</g>`;
SCHEMA.schakel = svg(400,200,'Twee stroomkringen met elk een batterij en twee lampjes. A: de lampjes zitten achter elkaar in één kring. B: elk lampje zit in een eigen tak',
  `${KRING2(0,false)}${KRING2(200,true)}${SVG_L(95,190,'A')}${SVG_L(295,190,'B')}`);

SCHEMA.spiegel = svg(360,220,'Een spiegel onderaan met een stippellijn recht omhoog op het punt waar een lichtstraal van linksboven de spiegel raakt. De hoek tussen de inkomende straal en de stippellijn is 40 graden. Drie mogelijke stralen terug: A naar rechtsboven met dezelfde hoek als de inkomende straal, B steiler omhoog, C terug langs de weg van de inkomende straal',
  `<rect x="20" y="180" width="320" height="10" fill="#90a4ae"/><line x1="20" y1="191" x2="340" y2="191" stroke="#455a64" stroke-width="3"/>
   <line x1="180" y1="180" x2="180" y2="30" stroke="#555" stroke-width="2" stroke-dasharray="6 5"/>
   ${SVG_P(77,57,176,175,'#f9a825')}
   <line x1="184" y1="175" x2="283" y2="57" stroke="#1d3a6e" stroke-width="3"/><line x1="182" y1="175" x2="220" y2="30" stroke="#1d3a6e" stroke-width="3"/>
   <line x1="176" y1="170" x2="100" y2="80" stroke="#1d3a6e" stroke-width="3" stroke-dasharray="2 4"/>
   <path d="M180 130 A 45 45 0 0 0 151 141" fill="none" stroke="#f9a825" stroke-width="2"/>${SVG_T(150,122,'40°',14)}${SVG_L(300,45,'A')}${SVG_L(228,20,'B')}${SVG_L(95,100,'C')}`);

SCHEMA.krachten = svg(360,230,'Een doos op een tafel met vier krachtpijlen. A wijst naar rechts, B wijst naar links, C wijst omlaag, D wijst omhoog',
  `<rect x="20" y="150" width="320" height="14" fill="#a1887f"/><rect x="130" y="90" width="100" height="60" fill="#ffcc80" stroke="#8d6e63" stroke-width="2"/>
   ${SVG_P(230,120,320,120)}${SVG_P(130,145,60,145)}${SVG_P(180,120,180,215)}${SVG_P(180,92,180,20)}
   ${SVG_L(330,95,'A')}${SVG_L(40,125,'B')}${SVG_L(205,212,'C')}${SVG_L(205,30,'D')}`);

SCHEMA.gFiets = lijnGrafiek('Afstand-tijdgrafiek van een fietstocht: minuut 0: 0 km, 10: 3, 20: 6, 30: 6, 40: 10','tijd (minuten)','afstand (km)',[[0,0],[10,3],[20,6],[30,6],[40,10]],10,2);

SCHEMA.schaduw = svg(380,200,'Links een lamp, in het midden een blokje, rechts een scherm. Twee lijnen van de lamp langs de randen van het blokje lopen naar het scherm, waar een donkere schaduw is',
  `<circle cx="50" cy="100" r="14" fill="#fff176" stroke="#f9a825" stroke-width="3"/>
   <rect x="170" y="80" width="20" height="40" fill="#795548"/>
   <rect x="330" y="20" width="12" height="160" fill="#eceff1" stroke="#90a4ae"/><rect x="330" y="52" width="12" height="96" fill="#455a64"/>
   <line x1="50" y1="100" x2="330" y2="52" stroke="#f9a825" stroke-width="2"/><line x1="50" y1="100" x2="330" y2="148" stroke="#f9a825" stroke-width="2"/>
   ${SVG_T(50,140,'lamp',13)}${SVG_T(180,140,'blokje',13)}${SVG_T(336,196,'scherm',13)}`);

SCHEMA.tLampen = meetTabel('Wat twee lampen maken van 100 J elektrische energie',['lamp','licht','warmte'],[['gloeilamp','5 J','95 J'],['ledlamp','40 J','60 J']]);

// ---------- Aarde en heelal ----------
const AARDE = (x,l) => `<circle cx="${x}" cy="110" r="28" fill="#64b5f6"/><line x1="${x+14}" y1="72" x2="${x-14}" y2="148" stroke="#333" stroke-width="2"/>${SVG_T(x+16,66,'N',12)}${SVG_L(x,182,l)}`;
SCHEMA.seizoen = svg(410,200,'De zon in het midden. Links de aarde op plek A, rechts op plek B. De as van de aarde staat op beide plekken even scheef: de noordpool wijst steeds naar rechtsboven',
  `<ellipse cx="200" cy="110" rx="160" ry="40" fill="none" stroke="#bbb" stroke-dasharray="5 5"/><circle cx="200" cy="110" r="30" fill="#fdd835"/>
   ${AARDE(360,'B')}${AARDE(40,'A')}`);

SCHEMA.gNeerslag = staafGrafiek('Staafgrafiek: neerslag per maand in een stad in Nederland. Januari 70 mm, april 40 mm, juli 80 mm, oktober 90 mm','neerslag (mm)',[['jan',70],['apr',40],['jul',80],['okt',90]],100,20,'maand');

SCHEMA.lagen = svg(320,240,'Doorsnede van de grond met vier lagen. A: de bovenste laag met gras, B: een laag zand, C: een laag klei met een schelp erin, D: de onderste laag veen',
  `<rect x="20" y="20" width="250" height="40" fill="#6d4c41"/>${[30,60,90,120,150,180,210,240].map(x=>`<path d="M${x} 20 l4 -12 l4 12" stroke="#43a047" stroke-width="3" fill="none"/>`).join('')}
   <rect x="20" y="60" width="250" height="55" fill="#ffe082"/><rect x="20" y="115" width="250" height="55" fill="#b0bec5"/>
   <path d="M120 150 Q135 128 150 150 Z" fill="#fafafa" stroke="#757575"/><rect x="20" y="170" width="250" height="55" fill="#4e342e"/>
   ${SVG_L(295,40,'A')}${SVG_L(295,88,'B')}${SVG_L(295,142,'C')}${SVG_L(295,198,'D')}`);

SCHEMA.gDaglengte = lijnGrafiek('Lijngrafiek van hoeveel uur het licht is in Nederland per maand. 1 januari 8, 2: 9,7, 3: 11,8, 4: 13,7, 5: 15,4, 6: 16,5, 7: 16, 8: 14,5, 9: 12,5, 10: 10,5, 11: 8,8, 12: 7,7','maand (1 = januari)','uren licht',[[1,8],[2,9.7],[3,11.8],[4,13.7],[5,15.4],[6,16.5],[7,16],[8,14.5],[9,12.5],[10,10.5],[11,8.8],[12,7.7]],18,2);

// ---------- Techniek en onderzoek ----------
const TANDWIEL = (cx,cy,r,n,k) => `<g>${Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return `<rect x="${cx-5}" y="${cy-r-9}" width="10" height="12" fill="${k}" transform="rotate(${a*180/Math.PI} ${cx} ${cy})"/>`}).join('')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${k}"/><circle cx="${cx}" cy="${cy}" r="6" fill="#fff"/></g>`;
SCHEMA.tandwiel = svg(380,220,'Twee tandwielen die in elkaar grijpen. Links het grote tandwiel A met 30 tanden, rechts het kleine tandwiel B met 10 tanden',
  `${TANDWIEL(130,110,80,30,'#90a4ae')}${TANDWIEL(250,110,30,10,'#ffb74d')}${SVG_T(130,150,'30 tanden',13)}${SVG_T(250,170,'10 tanden',13)}${SVG_L(40,30,'A')}${SVG_L(320,50,'B')}`);

SCHEMA.vakwerk = svg(380,200,'Twee frames van staven met scharnieren in de hoeken. A: een vierkant, met een stippellijn die laat zien dat het scheef kan worden tot een ruit. B: een driehoek. Bij allebei duwt een pijl opzij tegen de bovenkant',
  `<rect x="40" y="60" width="110" height="110" fill="none" stroke="#5d4037" stroke-width="6"/>
   <path d="M40 170 L80 60 L190 60 L150 170" fill="none" stroke="#5d4037" stroke-width="2" stroke-dasharray="6 5"/>
   <polygon points="230,170 340,170 285,60" fill="none" stroke="#5d4037" stroke-width="6"/>
   ${[[40,60],[150,60],[40,170],[150,170],[230,170],[340,170],[285,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="#333" stroke-width="2"/>`).join('')}
   ${SVG_P(5,60,32,60)}${SVG_P(245,60,276,60)}${SVG_L(95,190,'A')}${SVG_L(285,190,'B')}`);

SCHEMA.gGroei = staafGrafiek('Staafgrafiek: lengte van kiemplantjes na een week. Geen water: 0 cm, 1 keer water per dag: 4 cm, 2 keer: 6 cm, 3 keer: 3 cm','lengte (cm)',[['0 keer',0],['1 keer',4],['2 keer',6],['3 keer',3]],8,2,'water per dag');
SCHEMA.tProef = meetTabel('Een proef met drie potjes tuinkers',['potje','licht','water per dag','temperatuur'],[['A','zon','1 keer','20 °C'],['B','donker','1 keer','20 °C'],['C','zon','2 keer','25 °C']]);

SCHEMA.regel = svg(420,200,'Regelkring van een verwarming. Vakje A: de thermostaat meet de temperatuur. Pijl naar vakje B: vergelijken met de gewenste temperatuur. Pijl naar vakje C: de ketel. Pijl naar vakje D: de kamer warmt op. Een pijl gaat van D terug naar A',
  `${[[90,45,'A','thermostaat meet'],[320,45,'B','vergelijken'],[320,150,'C','ketel'],[90,150,'D','kamer']].map(([x,y,l,t])=>`<rect x="${x-70}" y="${y-22}" width="140" height="44" rx="10" fill="#e3f2fd" stroke="#1d3a6e" stroke-width="2"/>${SVG_T(x,y+5,t)}${SVG_L(x-58,y-22,l)}`).join('')}
   ${SVG_P(162,45,248,45)}${SVG_P(320,69,320,126)}${SVG_P(248,150,162,150)}${SVG_P(90,126,90,69)}`);

vragen('M',[
 '3|lichaam|{longen}Bij welke letter gaat de lucht als eerste naar binnen, op weg naar je longen?|A|C § C wijst de kleine blaasjes aan het eind aan: de longblaasjes. Daar komt de lucht als laatste.|D § D is de spier onder je longen, het middenrif. Daar gaat geen lucht doorheen.|B § B zijn de vertakkingen, de bronchiën. Die komen pas na de luchtpijp.|A is de luchtpijp. Daar gaat de lucht eerst doorheen. Daarna gaat het via de bronchiën (B) naar de longblaasjes (C).',
 '3|lichaam|{longen}Bij welke letter gaat zuurstof uit de lucht naar je bloed?|C|A § A is de luchtpijp. Die brengt de lucht alleen naar binnen.|D § D is het middenrif, een spier. Die neemt geen zuurstof op.|B § B zijn de bronchiën: buizen naar de blaasjes toe.|C zijn de longblaasjes. Ze hebben dunne wandjes met bloedvaatjes eromheen. Daar gaat zuurstof je bloed in.',
 '4|lichaam|{longen}Wat doet spier D als je inademt?|Hij trekt samen en gaat omlaag|Hij ontspant en gaat omhoog § Dat gebeurt bij uitademen. Bij inademen trekt het middenrif (D) samen en gaat omlaag.|Hij duwt lucht door luchtpijp A naar buiten § Lucht naar buiten duwen hoort bij uitademen. Bij inademen gaat het middenrif omlaag.|Hij blijft op dezelfde plek § Het middenrif beweegt wel. Bij inademen gaat het omlaag, zodat je longen ruimte krijgen.|Bij inademen trekt het middenrif (D) samen en gaat omlaag. Je borstholte wordt groter en er stroomt lucht naar binnen.',
 '3|lichaam|{spijs}Welke letter wijst het langste stuk van je darmen aan?|C|D § D is de dikke darm. Die is dikker, maar veel korter.|B § B is de maag. Dat is een zak en geen darm.|A § A is de slokdarm. Die loopt van je mond naar je maag.|C is de dunne darm: dun maar heel lang, bij een volwassene ongeveer 6 meter. Hij ligt opgerold in je buik.',
 '3|lichaam|{spijs}Welke letter wijst de slokdarm aan?|A|B § B is de maag: de zak onder je borst.|C § C is de dunne darm: de lange opgerolde buis.|D § D is de dikke darm. Die loopt om de dunne darm heen.|De slokdarm (A) is de buis van je mond naar je maag.',
 '4|lichaam|{spijs}Bij welke letter wordt vooral water uit de resten van je eten gehaald?|D|C § C is de dunne darm. Die neemt vooral voedingsstoffen op.|B § B is de maag. Die kneedt het eten en maakt het zuur.|A § A is de slokdarm. Die brengt het eten naar de maag.|D is de dikke darm. Die haalt water uit wat over is. Daardoor wordt de ontlasting steviger.',
 '4|lichaam|{spijs}Bij welke letter werkt maagsap met zuur en enzymen op eiwitten?|B|A § A is de slokdarm. Daar wordt het eten alleen doorgeschoven.|D § D is de dikke darm. Daar wordt vooral water opgenomen.|C § C is de dunne darm. Daar werken andere verteringssappen.|B is de maag. Het zuur doodt veel bacteriën en de enzymen breken eiwitten af.',
 '3|lichaam|{arm}Welke letter wijst de spier aan die samentrekt als je je arm buigt?|A|B § B is de spier aan de achterkant. Die trekt samen als je je arm strekt.|D § D is het bot van de bovenarm. Een bot trekt niet samen.|C § C is het gewricht. Daar draait de arm, maar het is geen spier.|A ligt aan de voorkant van de bovenarm. Die spier trekt samen als je buigt.',
 '3|lichaam|{arm}Welke letter wijst het gewricht aan?|C|A § A is een spier aan de voorkant van de bovenarm.|B § B is een spier aan de achterkant van de bovenarm.|D § D is het bot van de bovenarm.|Een gewricht is de plek waar twee botten samenkomen en kunnen bewegen. Bij C is dat de elleboog.',
 '3|gezond|{tVoeding}Welk ontbijt heeft de meeste vezels per 100 gram?|Havermout|Cornflakes § Cornflakes heeft 3 gram vezels. Havermout heeft er 10.|Ze hebben evenveel § Kijk naar de rij vezels: 3 gram tegen 10 gram.|Dat staat niet in de tabel § De vezels staan wel in de tabel, in de derde rij.|Kijk in de rij vezels. Havermout heeft 10 gram en cornflakes 3 gram.',
 '3|gezond|{tVoeding}Hoeveel gram suiker zit er meer in 100 gram cornflakes dan in havermout?|7 gram|8 gram § 8 gram zit er in cornflakes. Havermout heeft er ook 1. 8 - 1 = 7 gram.|9 gram § Je moet aftrekken, niet optellen.|1 gram § 1 gram is wat er in havermout zit, niet het verschil.|Cornflakes heeft 8 gram en havermout 1 gram. Het verschil is 8 - 1 = 7 gram.',
 '4|gezond|{tVoeding}De energie is bijna gelijk. Waarom is havermout toch de gezondere keuze?|Meer vezels en minder suiker|Het heeft veel minder energie § Het verschil in energie is maar 10 kcal. Het verschil zit in vezels en suiker.|Het heeft meer suiker voor energie § Havermout heeft juist minder suiker: 1 gram tegen 8 gram.|Het heeft juist meer zout § Havermout heeft bijna geen zout. Cornflakes heeft 1,2 gram.|Havermout heeft meer vezels en minder suiker. Ook zit er bijna geen zout in. Vezels geven lang een vol gevoel.',
 '4|gezond|{tVoeding}Je eet 50 gram cornflakes. Hoeveel gram zout krijg je dan binnen?|0,6 gram|1,2 gram § 1,2 gram zit in 100 gram. 50 gram is de helft.|2,4 gram § Dat is het dubbele. Je eet maar de helft van 100 gram.|0,12 gram § Dat is een tiende. 50 gram is de helft: 1,2 : 2 = 0,6.|In 100 gram zit 1,2 gram zout. 50 gram is de helft, dus 0,6 gram.',
 '3|gezond|{gHartRen}Een kind rent van minuut 2 tot minuut 6. Wat is de hartslag in rust?|70 per minuut|155 per minuut § 155 is de hartslag tijdens het rennen. In rust, bij minuut 0, is het 70.|110 per minuut § 110 is bij minuut 8. Het hart is dan nog aan het herstellen.|80 per minuut § 80 is bij minuut 10. Het kind is dan nog niet helemaal terug.|Kijk aan het begin, bij minuut 0 en 2. Daar rust het kind: 70 slagen per minuut.',
 '3|gezond|{gHartRen}Een kind rent van minuut 2 tot minuut 6. Wanneer klopt het hart het snelst?|Bij minuut 6|Bij minuut 4 § Bij minuut 4 is het 150. Bij minuut 6 is het nog iets hoger.|Bij minuut 8 § Bij minuut 8 rust het kind al weer. Het hart klopt dan 110 keer.|Bij minuut 2 § Bij minuut 2 begint het rennen pas. Het hart klopt dan 70 keer.|Het hoogste punt van de lijn staat bij minuut 6: 155 slagen per minuut.',
 '4|gezond|{gHartRen}Een kind rent van minuut 2 tot minuut 6. Hoeveel slagen per minuut daalt de hartslag van minuut 6 tot minuut 8?|45|35 § Bij minuut 8 is het 110, niet 120. 155 - 110 = 45.|85 § 85 is het verschil tussen 155 en 70, de rusthartslag.|110 § 110 is de hartslag bij minuut 8, niet de daling.|Bij minuut 6 is het 155 en bij minuut 8 is het 110. De daling is 155 - 110 = 45.',
 '4|gezond|{gHartRen}Een kind rent van minuut 2 tot minuut 6. Hoeveel minuten na het stoppen is de hartslag weer onder de 100?|Ongeveer 3 minuten|Ongeveer 1 minuut § Eén minuut na het stoppen, bij minuut 7, zit de lijn nog ruim boven de 100.|Ongeveer 6 minuten § Bij minuut 10 is het al 80. Onder de 100 kwam de lijn eerder.|Meteen na het stoppen § Bij minuut 6 is het nog 155. Het hart heeft tijd nodig om te herstellen.|Het kind stopt bij minuut 6. Tussen minuut 8 (110) en minuut 10 (80) zakt de lijn onder de 100. Dat is ongeveer 3 minuten na het stoppen.',
 '3|zintuig|{reflex}Je raakt iets heets aan. Welke weg gaat het signaal bij een reflex?|Huid, ruggenmerg, spier|Huid, hersenen, spier § Bij een reflex gaat het signaal niet eerst naar je hersenen. Het ruggenmerg stuurt de spier meteen aan.|Spier, ruggenmerg, huid § Dat is achterstevoren. Het signaal begint in de huid (A).|Huid, spier, ruggenmerg § De spier komt als laatste. Eerst gaat het signaal naar het ruggenmerg (C).|Bij een reflex gaat het signaal van de huid (A) naar het ruggenmerg (C). Daarna gaat het naar de spier (E). Daarom reageer je heel snel.',
 '4|zintuig|{reflex}Wat doet zenuw D?|Een signaal van het ruggenmerg naar de spier brengen|Een signaal van de huid naar het ruggenmerg brengen § Dat doet zenuw B. Zenuw D gaat van het ruggenmerg (C) naar de spier (E).|Bloed naar de spier brengen § Zenuwen brengen geen bloed. Ze brengen signalen.|De hitte opvangen § Hitte opvangen doet het zintuig in de huid (A).|Zenuw B brengt het signaal naar het ruggenmerg. Zenuw D brengt de opdracht naar de spier.',
 '3|zintuig|{reflex}In welk vakje begint het signaal bij een reflex?|A|C § C is het ruggenmerg. Daar komt het signaal pas daarna.|E § E is de spier. Daar eindigt het signaal.|In de hersenen § De hersenen staan met een stippellijn. Het signaal begint niet daar.|Het signaal begint in vakje A, het zintuig in de huid. Volg daarna pijl B.'
]);

vragen('D',[
 '3|samen|{web}Welke dieren eten de muis in dit voedselweb?|De vos en de uil|Alleen de vos § Volg alle pijlen vanaf de muis. Er gaat er ook een naar de uil.|Het gras § Het gras wordt juist door de muis gegeten.|Het konijn en de mees § Het konijn en de mees eten geen muizen.|Een pijl wijst naar wie eet. Vanaf de muis gaan pijlen naar de vos en de uil.',
 '3|samen|{web}Hoeveel dieren in dit web eten alleen planten?|3|2 § Tel ook de rups mee. Die eet blad van de eik.|4 § De mees eet rupsen. Dat is geen plant.|5 § De vos en de uil eten dieren, geen planten.|Het konijn, de muis en de rups eten alleen planten. Dat zijn er 3. Je ziet het aan de pijlen vanaf het gras en de eik.',
 '3|samen|{web}Er komen veel minder rupsen. Welk dier merkt dat als eerste?|De mees|De vos § De vos eet geen rupsen. De pijl vanaf de rups gaat naar de mees.|Het konijn § Het konijn eet gras, geen rupsen.|De muis § De muis eet gras. Er gaat geen pijl van de rups naar de muis.|De pijl vanaf de rups gaat naar de mees. De mees heeft dan minder eten.',
 '4|samen|{web}Er komen veel minder rupsen. Wat gebeurt er dan waarschijnlijk met de muizen?|Uilen eten meer muizen|Er komen meer muizen § Muizen eten geen rupsen, dus ze krijgen niet meer eten. Wel jagen uilen dan meer op muizen.|Er verandert niets aan de muizen § Via de uil verandert er wel iets. Minder rupsen geeft minder mezen.|Er komen meer vossen § Vossen eten geen rupsen of mezen in dit web. Het effect loopt via de uil.|Minder rupsen geeft minder mezen. De uil eet dan vaker muizen. Zo werkt een verandering door in het hele web.',
 '4|samen|{web}Welke voedselketen in dit web heeft de meeste schakels?|Eik, rups, mees, uil|Gras, konijn, vos § Het konijn staat tussen gras en vos. Dat zijn maar drie schakels.|Gras, muis, uil § De muis wordt meteen door de uil gegeten. Ook dat zijn drie schakels.|Gras, muis, vos § Van gras via muis naar vos is één schakel minder dan de langste keten.|De keten eik, rups, mees, uil heeft vier schakels. De andere ketens hebben er drie.',
 '4|samen|{web}Hoeveel voedselketens lopen er van het gras naar de vos?|2|1 § Er is ook een tweede weg: via de muis.|3 § Tel alleen de wegen die bij de vos eindigen. Via de uil kom je niet bij de vos.|4 § Er zijn niet zoveel wegen. Van gras naar vos kan via het konijn of via de muis.|Gras, konijn, vos en gras, muis, vos. Dat zijn twee voedselketens.',
 '4|plant|{cel}Welk deel van de plantencel heeft de dierencel ook?|C|A § A is de celwand. Die heeft een dierencel niet.|B § B zijn de bladgroenkorrels. Die zitten alleen in plantencellen.|D § D is de grote vacuole. Die zie je alleen in de plantencel.|C is de celkern. Die zit in beide cellen: ook de dierencel heeft een paars bolletje.',
 '4|plant|{cel}Bij welke letter maakt de plantencel voedsel met zonlicht?|B|C § C is de celkern. Die stuurt de cel aan.|A § A is de celwand. Die geeft stevigheid.|D § D is de vacuole, met vooral vocht erin.|B zijn de groene bladgroenkorrels. Daarmee maakt de plant met zonlicht suiker.',
 '4|plant|{cel}Welke letter geeft de plantencel zijn vaste, hoekige vorm?|A|C § C is de celkern. Die zit binnenin en stuurt de cel.|B § B zijn de bladgroenkorrels. Die maken voedsel.|D § D is de vacuole. Die is gevuld met vocht.|A is de stevige celwand. Een dierencel heeft die niet en is minder vast van vorm.',
 '3|plant|{bloem}Bij welke letter wordt stuifmeel gemaakt?|A|B § B is de stamper. Daar kan stuifmeel op landen, maar het wordt er niet gemaakt.|C § C zijn de kroonbladen. Die lokken insecten met hun kleur.|D § D is het vruchtbeginsel, met de zaadbeginsels erin.|A zijn de meeldraden. Een insect neemt hun stuifmeel mee naar een andere bloem.',
 '4|plant|{bloem}Uit welk deel groeit na de bevruchting de vrucht met zaden?|D|A § A zijn de meeldraden. Die maken stuifmeel en verdorren daarna.|C § C zijn de kroonbladen. Die vallen meestal af.|B § B is de stamper. Daar landt het stuifmeel op de stempel.|D is het vruchtbeginsel. Na de bevruchting groeit het uit tot een vrucht.',
 '4|plant|{bloem}Op welk deel moet stuifmeel landen om een bloem te bestuiven?|B|A § A zijn de meeldraden. Daar komt het stuifmeel juist vandaan.|C § C zijn de kroonbladen. Daar heeft stuifmeel niets te doen.|D § D is het vruchtbeginsel. Dat zit lager, onder de stamper.|Bij bestuiving komt stuifmeel op de stempel, bovenop de stamper (B).',
 '3|plant|{gZuurstof}Een lamp schijnt op een waterplant. Bij welke afstand maakt de plant de meeste belletjes?|Bij 10 cm|Bij 40 cm § Bij 40 cm zijn het er maar 6.|Bij 20 cm § Bij 20 cm zijn het er 22. Bij 10 cm zijn het er meer.|Bij alle afstanden evenveel § De staven zijn niet even hoog.|Zoek de hoogste staaf. Die staat bij 10 cm: 40 belletjes per minuut.',
 '4|plant|{gZuurstof}Een lamp schijnt op een waterplant. Het water blijft steeds 20 °C. Welke conclusie past bij deze proef?|Meer licht geeft meer fotosynthese|Een warmere lamp geeft meer belletjes § Het water bleef steeds 20 °C. Warmte is hier dus niet de oorzaak.|Alleen bij 10 cm maakt de plant zuurstof § Ook bij 40 cm komen er nog belletjes. Het zijn er alleen minder.|De plant groeit het snelst bij 40 cm § Groei is niet gemeten. Bij 40 cm komen er juist de minste belletjes.|Dichter bij de lamp is er meer licht. Er komen dan meer belletjes zuurstof: de fotosynthese gaat sneller.',
 '4|plant|{gZuurstof}Een lamp schijnt op een waterplant. Wat is hier de onafhankelijke variabele?|De afstand tot de lamp|Het aantal belletjes § Het aantal belletjes meet je. Dat is de afhankelijke variabele.|De soort waterplant § De plantsoort blijft in deze proef gelijk.|De kleur van het water § Daar gaat deze proef niet over.|De onafhankelijke variabele kies je zelf: de afstand. Wat je meet, het aantal belletjes, is de afhankelijke variabele.',
 '3|dier|{gKonijnen}In welk jaar waren er de meeste konijnen?|In jaar 3|In jaar 5 § In jaar 5 waren er 250. In jaar 3 waren er 500.|In jaar 1 § In jaar 1 waren er 200.|In jaar 4 § In jaar 4 waren er juist weinig: 150.|Zoek het hoogste punt van de lijn. Dat is in jaar 3: 500 konijnen.',
 '4|dier|{gKonijnen}Met hoeveel konijnen groeide de groep van jaar 4 naar jaar 5?|100|250 § 250 is het aantal in jaar 5 zelf.|150 § 150 is het aantal in jaar 4.|350 § 350 is de daling van jaar 3 naar jaar 4.|In jaar 4 waren er 150, in jaar 5 250. Dat is 250 - 150 = 100 meer.',
 '3|dier|{gKonijnen}Na jaar 3 brak er een ziekte uit. Hoeveel konijnen minder waren er in jaar 4 dan in jaar 3?|350|150 § 150 is wat er in jaar 4 over was. 500 - 150 = 350.|500 § 500 waren er in jaar 3. Niet alle konijnen verdwenen.|200 § Lees de punten goed af: 500 in jaar 3 en 150 in jaar 4.|In jaar 3 waren er 500 en in jaar 4 nog 150. Dat zijn er 500 - 150 = 350 minder.',
 '4|dier|{gKonijnen}De vossen in het gebied eten konijnen. Wat gebeurt er waarschijnlijk in jaar 4 met de vossen?|Ze vinden minder voedsel en worden minder|Ze worden meer, want ze hoeven minder te jagen § Minder konijnen betekent minder voedsel voor vossen. Dan krijgen ze minder jongen.|Er verandert niets voor de vossen § Konijnen zijn hun voedsel. Minder konijnen geeft dus minder voedsel.|Alle vossen krijgen dezelfde ziekte § Een konijnenziekte gaat niet zomaar over op vossen. Het grootste gevolg is minder voedsel.|In jaar 4 zijn er weinig konijnen. Vossen vinden minder voedsel en krijgen minder jongen.'
]);

vragen('S',[
 '3|fase|{gOpwarm}Wat gebeurt er van minuut 0 tot 4, als de temperatuur 0 °C blijft?|Het ijs smelt|Het water kookt § Koken gebeurt bij 100 °C. Bij 0 °C smelt het ijs.|Er gebeurt niets § Er gebeurt wel iets. De warmte gaat in het smelten zitten.|Het water bevriest § Bevriezen gebeurt bij afkoelen. Hier wordt de pan verwarmd.|Bij 0 °C smelt ijs. Zolang het smelt, blijft de temperatuur 0 °C.',
 '3|fase|{gOpwarm}Bij welke temperatuur loopt de lijn aan het eind vlak?|100 °C|50 °C § Bij 50 °C stijgt de lijn nog.|0 °C § Bij 0 °C loopt de lijn aan het begin vlak, niet aan het eind.|120 °C § Zo hoog komt de lijn niet.|Aan het eind kookt het water. Dan blijft de temperatuur 100 °C.',
 '3|fase|{gOpwarm}Hoeveel minuten duurt het smelten van het ijs?|4 minuten|8 minuten § Na 8 minuten is het water al 50 °C. Het smelten is dan al voorbij.|16 minuten § 16 minuten duurt de hele proef.|12 minuten § Na 12 minuten kookt het water al.|Het ijs smelt zolang de lijn bij 0 °C vlak loopt. Dat is van minuut 0 tot 4.',
 '4|fase|{gOpwarm}Hoeveel graden stijgt de temperatuur per minuut tussen minuut 4 en minuut 12?|12,5 °C|25 °C § Dat is twee keer te veel. Van 0 naar 100 °C in 8 minuten: 100 : 8 = 12,5.|100 °C § 100 °C is de hele stijging in 8 minuten, niet per minuut.|8 °C § 8 is het aantal minuten. 100 : 8 = 12,5.|Van minuut 4 tot 12 gaat het van 0 naar 100 °C. Dat is 100 : 8 = 12,5 °C per minuut.',
 '3|reactie|{filter}Bij welke letter blijft het zand achter?|B|A § A is het glas waaruit je giet. Daar zit het mengsel eerst in.|C § C is de beker eronder. Daar komt het water dat door het papier gaat.|In A, B en C § Het zand komt alleen in het filtreerpapier terecht.|Het filtreerpapier in de trechter (B) houdt de zandkorrels tegen.',
 '4|reactie|{filter}Welke letter wijst het filtraat aan?|C|B § B is het residu: wat in het filter achterblijft.|A § A is het mengsel voordat je filtreert.|Geen enkele letter § Het filtraat staat er wel bij: het heldere water dat door het filter ging.|Het filtraat is wat door het filter gaat: het heldere water in beker C.',
 '4|reactie|{destil}Bij welke letter wordt de damp weer vloeibaar?|C|A § A is de kolf. Daar verdampt de vloeistof juist.|B § B is de thermometer. Die meet alleen.|D § D is de beker. Daar komt vloeistof aan die al vloeibaar is.|In de koeler (C) stroomt koud water om de buis. De damp condenseert en druppelt in beker D.',
 '4|reactie|{destil}Je destilleert zout water. Bij welke letter blijft het zout achter?|A|D § In beker D komt het zuivere water. Zout verdampt niet mee.|C § Door de koeler gaat alleen damp. Daar komt geen zout.|B § B is de thermometer. Die steekt in de damp, niet in het zout.|Water verdampt, zout niet. Het zout blijft dus achter in de kolf (A).',
 '4|reactie|{destil}Waarvoor dient de thermometer (B)?|Om de temperatuur van de damp te meten|Om het vuur te regelen § De thermometer regelt niets. Hij meet alleen.|Om te meten hoe warm het koelwater is § De thermometer zit boven de kolf, bij de damp.|Om te zien of de beker vol is § Een thermometer meet temperatuur, niet hoeveel er in een beker zit.|Bovenaan de kolf meet je hoe warm de damp is. Zo weet je welke stof er verdampt.',
 '3|eigen|{maatcil}Hoeveel water zit er in de linker maatcilinder?|50 ml|70 ml § 70 ml staat in de rechter, met de steen erin.|40 ml § Kijk goed naar de streepjes. Het water staat hoger dan 40.|60 ml § Het water komt niet tot het streepje van 60.|Lees af tot waar het water komt: bij het streepje van 50 ml.',
 '3|eigen|{maatcil}Hoe groot is het volume van de steen?|20 cm³|70 cm³ § 70 ml is water en steen samen. Haal het water eraf: 70 - 50 = 20.|50 cm³ § 50 ml is alleen het water.|120 cm³ § Je moet aftrekken, niet optellen.|Het water stijgt van 50 naar 70 ml. De steen neemt dus 20 ml in. 1 ml is 1 cm³, dus dat is 20 cm³.',
 '4|eigen|{maatcil}De steen weegt 60 gram. Wat is de dichtheid van de steen?|3 g/cm³|1,2 g/cm³ § Je deelde door 50, het water. Deel door het volume van de steen.|0,33 g/cm³ § Je deelde andersom. Dichtheid is massa gedeeld door volume.|20 g/cm³ § 20 is het volume van de steen, niet de dichtheid.|Volume van de steen: 70 - 50 = 20 cm³. Dichtheid = 60 : 20 = 3 g/cm³.',
 '4|eigen|{tDichtheid}Welke stoffen uit de tabel drijven op water?|Kurk en ijs|Alleen kurk § Ook ijs heeft een kleinere dichtheid dan water: 0,92 is minder dan 1,00.|Aluminium en ijzer § Die hebben een grotere dichtheid dan water. Ze zinken.|Kurk, ijs en aluminium § Aluminium heeft 2,7. Dat is meer dan water.|Een stof met een kleinere dichtheid dan water (1,00) drijft. Dat zijn kurk (0,24) en ijs (0,92).',
 '4|eigen|{tDichtheid}Een blok van 10 cm³ heeft een massa van 27 gram. Van welke stof is het?|Aluminium|IJzer § IJzer heeft 7,9 g/cm³. Dan heeft 10 cm³ een massa van 79 gram.|Kurk § Kurk heeft 0,24 g/cm³. Dan heeft 10 cm³ maar 2,4 gram.|Water § Water heeft 1,00 g/cm³. Dan heeft 10 cm³ een massa van 10 gram.|27 : 10 = 2,7 g/cm³. In de tabel hoort 2,7 bij aluminium.',
 '4|eigen|{tDichtheid}Hoeveel keer zo groot is de dichtheid van ijzer als die van water, ongeveer?|8 keer|3 keer § Ongeveer 3 keer zo groot is aluminium (2,7).|1 keer § Dan zouden ze gelijk zijn. IJzer is 7,9 en water 1,00.|80 keer § Dat is tien keer te veel. 7,9 : 1,00 is ongeveer 8.|IJzer heeft 7,9 g/cm³ en water 1,00 g/cm³. Dat is ongeveer 8 keer zo groot.',
 '4|eigen|{deeltjes2}Welk bakje laat een mengsel zien?|B|A § In A zit maar één soort deeltjes. Dat is een zuivere stof.|C § In C zijn alle deeltjes hetzelfde, ook al bestaan ze uit twee bolletjes.|Geen enkel bakje § In B zitten wel twee soorten losse deeltjes door elkaar.|In een mengsel zitten verschillende soorten deeltjes door elkaar. Dat zie je in bakje B.',
 '4|eigen|{deeltjes2}Welke bakjes laten een zuivere stof zien?|A en C|Alleen A § Ook in C zijn alle deeltjes gelijk.|A en B § In B zitten twee soorten deeltjes door elkaar.|B en C § B is een mengsel van twee soorten losse deeltjes.|Een zuivere stof heeft maar één soort deeltjes. Dat is zo in A en in C.',
 '3|eigen|{deeltjes2}In welk bakje zitten deeltjes die uit twee bolletjes aan elkaar bestaan?|C|A § In A zitten alleen losse blauwe bolletjes.|B § In B zitten de blauwe en rode bolletjes los.|In geen enkel bakje § Kijk goed naar bakje C. Daar zitten bolletjes aan elkaar.|In bakje C zit steeds een blauw en een rood bolletje aan elkaar vast.'
]);

vragen('K',[
 '3|energie|{schakel}In welke stroomkring gaan beide lampjes uit als er één kapotgaat?|In A|In B § In B heeft elk lampje een eigen tak. Het andere lampje brandt dan door.|In allebei § In een van de twee heeft elk lampje een eigen tak.|In geen van beide § In A is er maar één weg voor de stroom.|In A zitten de lampjes achter elkaar in één kring. Gaat er één kapot, dan is de kring open.',
 '3|energie|{schakel}Hoeveel wegen heeft de stroom in kring B om terug te komen bij de batterij?|2|1 § Eén weg heeft kring A. In B splitst de draad zich.|3 § Er zijn maar twee lampjes, elk in een eigen tak.|4 § Tel de takken met een lampje: dat zijn er minder.|In B splitst de draad zich in twee takken, elk met een lampje. De stroom heeft dus twee wegen.',
 '4|energie|{schakel}Alle lampjes en batterijen zijn gelijk. In welke stroomkring branden de lampjes feller?|In B|In A § In A delen de lampjes de spanning van de batterij. Ze branden daarom minder fel.|Even fel in A en B § In een van de twee krijgt elk lampje de volle spanning.|Dat kun je niet zeggen § Dat kun je wel. Je ziet aan de tekening hoe de lampjes geschakeld zijn.|In B, de parallelschakeling, krijgt elk lampje de volle spanning. In A delen ze die en branden ze zwakker.',
 '3|licht|{spiegel}Een lichtstraal valt op een spiegel. Welke pijl laat de teruggekaatste straal zien?|A|B § Bij B is de hoek met de stippellijn kleiner dan bij de straal die binnenkomt.|C § C gaat terug langs dezelfde weg. Dat gebeurt alleen als de straal recht op de spiegel valt.|Geen enkele pijl § Een spiegel kaatst het licht wel terug.|Bij een spiegel is de hoek van inval even groot als de hoek van terugkaatsing. Dat is bij A.',
 '4|licht|{spiegel}De stippellijn is de normaal. Hoe groot is de hoek van terugkaatsing bij straal A?|40°|50° § 50° is de hoek met de spiegel zelf, niet met de normaal.|80° § 80° is de hoek tussen de twee stralen samen.|20° § De hoek wordt niet gehalveerd.|In het plaatje staat bij de straal die binnenkomt 40°. De hoek van terugkaatsing is even groot: 40°.',
 '3|kracht|{krachten}Iemand trekt een doos naar rechts. Welke pijl is de zwaartekracht?|C|A § Pijl A wijst naar rechts. Dat is de trekkracht.|B § Pijl B wijst naar links. Dat is de wrijving.|D § Pijl D wijst omhoog. Dat is de kracht van de tafel op de doos.|Zwaartekracht trekt naar het midden van de aarde, dus omlaag. Dat is pijl C.',
 '3|kracht|{krachten}Iemand trekt een doos naar rechts. Welke pijl is de wrijving?|B|A § A is de trekkracht. Die wijst de kant op waar je trekt.|C § C is de zwaartekracht. Die trekt omlaag.|D § D is de kracht van de tafel. Die duwt omhoog.|De doos gaat naar rechts. Wrijving werkt tegen de beweging in, dus naar links: pijl B.',
 '3|kracht|{krachten}Welke pijl laat zien dat de tafel tegen de doos duwt?|D|C § C is de zwaartekracht. Die trekt de doos omlaag.|A § A is de trekkracht naar rechts.|B § B is de wrijving tegen de beweging in.|De tafel duwt de doos omhoog. Anders zou de doos door de tafel zakken. Dat is pijl D.',
 '4|kracht|{krachten}De doos schuift met een constante snelheid naar rechts. Wat weet je dan van A en B?|A en B zijn even groot|A is groter dan B § Als A groter is, gaat de doos steeds sneller.|B is groter dan A § Dan zou de doos steeds langzamer gaan.|B is nul § Over een tafel is er wel wrijving.|Bij een constante snelheid heffen de krachten elkaar op. De trekkracht A is dan even groot als de wrijving B.',
 '3|kracht|{gFiets}Tussen welke tijden stond de fietser stil?|Tussen 20 en 30 minuten|Tussen 0 en 10 minuten § Toen ging de afstand van 0 naar 3 km.|Tussen 30 en 40 minuten § Toen ging het van 6 naar 10 km. Dat is juist het snelste stuk.|Tussen 10 en 20 minuten § Toen ging het van 3 naar 6 km.|Als de lijn vlak loopt, verandert de afstand niet. Dat is tussen 20 en 30 minuten.',
 '3|kracht|{gFiets}Hoe ver fietste de fietser in totaal?|10 km|6 km § Na 30 minuten was het 6 km. Daarna ging de fietser nog verder.|40 km § 40 is de tijd in minuten, niet de afstand.|16 km § Je hoeft niets op te tellen. Lees het laatste punt af.|Het laatste punt staat bij 10 km. Dat is de totale afstand.',
 '3|kracht|{gFiets}Hoe ver had de fietser na 10 minuten gefietst?|3 km|6 km § 6 km was het na 20 minuten.|10 km § 10 km was het pas aan het eind.|1 km § Kijk bij minuut 10 hoe hoog de lijn staat.|Zoek minuut 10 op de onderste as. Daar staat de lijn bij 3 km.',
 '4|kracht|{gFiets}In welk deel van de tocht ging de fietser het snelst?|Tussen 30 en 40 minuten|Tussen 0 en 10 minuten § Toen ging het 3 km in 10 minuten. Tussen 30 en 40 minuten was het 4 km.|Tussen 20 en 30 minuten § Toen stond de fietser stil.|Overal even snel § De lijn is niet overal even steil.|Hoe steiler de lijn, hoe sneller. Tussen 30 en 40 minuten ging het 4 km in 10 minuten.',
 '4|kracht|{gFiets}Wat was de gemiddelde snelheid over de hele tocht?|15 km/h|10 km/h § 10 km is de afstand, maar de tocht duurde geen uur.|25 km/h § Dat is te snel voor 10 km in 40 minuten.|0,25 km/h § 0,25 is het aantal km per minuut. Keer 60 geeft km/h.|40 minuten is 2/3 uur. 10 km in 2/3 uur is 15 km/h.',
 '3|licht|{schaduw}Je schuift de lamp dichter naar het blokje. Wat gebeurt er met de schaduw op het scherm?|Hij wordt groter|Hij wordt kleiner § Dichter bij het blokje lopen de randstralen verder uit elkaar.|Hij blijft even groot § De lichtstralen langs de randen veranderen van richting.|Hij verdwijnt § Het blokje houdt nog steeds licht tegen.|Hoe dichter de lamp bij het blokje, hoe schuiner de randstralen. Daardoor wordt de schaduw op het scherm groter.',
 '3|energie|{tLampen}Welke lamp maakt van 100 J de meeste warmte?|De gloeilamp|De ledlamp § De ledlamp maakt 60 J warmte. De gloeilamp maakt 95 J.|Ze maken evenveel § Kijk in de kolom warmte: 95 J en 60 J.|Geen van beide § Allebei maken ze warmte.|In de kolom warmte staat bij de gloeilamp 95 J. Dat is meer dan de 60 J van de ledlamp.',
 '3|energie|{tLampen}Hoeveel J licht maakt de gloeilamp van 100 J?|5 J|95 J § 95 J wordt warmte, geen licht.|40 J § 40 J licht maakt de ledlamp.|60 J § 60 J is de warmte van de ledlamp.|Kijk in de rij van de gloeilamp, in de kolom licht. Daar staat 5 J.',
 '4|energie|{tLampen}Wat is het rendement van de ledlamp?|40%|60% § 60 J wordt warmte. Dat is energie die je niet wilt.|5% § 5% is het rendement van de gloeilamp.|100% § Niet alle energie wordt licht.|Rendement is nuttige energie gedeeld door de totale energie. 40 J van de 100 J is 40%.',
 '4|energie|{tLampen}Waarom bespaart een ledlamp energie?|Hij maakt meer licht en minder warmte|Hij gebruikt helemaal geen stroom § Een ledlamp gebruikt wel stroom.|Hij maakt juist meer warmte § De gloeilamp maakt meer warmte: 95 J van de 100 J.|Hij brandt maar de helft van de tijd § Een ledlamp brandt net zo lang als je hem aanzet.|De ledlamp maakt van 100 J 40 J licht, de gloeilamp maar 5 J. Voor hetzelfde licht heb je dus minder energie nodig.'
]);

vragen('A',[
 '3|heelal|{seizoen}Op welke plek van de aarde is het zomer in Nederland?|Bij A|Bij B § Bij B wijst het noorden van de aarde van de zon af.|Bij allebei § De aardas wijst steeds dezelfde kant op. Daardoor verschilt het seizoen bij A en B.|Bij geen van beide § Bij een van de twee wijst het noorden naar de zon.|Bij A staat het noordelijk halfrond schuin naar de zon. De zon staat dan hoog en de dagen zijn lang.',
 '4|heelal|{seizoen}Op welke plek van de aarde is het winter in Australië?|Bij A|Bij B § Bij B wijst de zuidkant van de aarde naar de zon. Dan is het daar zomer.|Bij allebei § De aardas wijst steeds dezelfde kant op. Daardoor verschilt het seizoen bij A en B.|Bij geen van beide § Op een van de twee plekken wijst de zuidkant van de zon af.|Australië ligt op de onderste helft van de aarde. Bij A wijst die helft van de zon af: dan is het daar winter.',
 '3|weer|{gNeerslag}In welke maand viel de meeste neerslag?|Oktober|Juli § In juli viel 80 mm. In oktober was het 90 mm.|Januari § In januari viel 70 mm.|April § April had juist het minst: 40 mm.|De hoogste staaf staat bij oktober: 90 mm.',
 '3|weer|{gNeerslag}Hoeveel mm neerslag viel er meer in juli dan in april?|40 mm|80 mm § 80 mm viel er in juli zelf, niet meer dan in april.|120 mm § Je moet aftrekken, niet optellen.|20 mm § Lees de staven goed af: 80 en 40.|Juli 80 mm min april 40 mm is 40 mm meer.',
 '4|weer|{gNeerslag}Hoeveel mm neerslag viel er in deze vier maanden samen?|280 mm|90 mm § 90 mm viel alleen in oktober.|240 mm § Tel alle vier de staven: 70, 40, 80 en 90.|320 mm § Lees de staven goed af. Samen is het minder.|Tel de staven op: 70 + 40 + 80 + 90 = 280 mm.',
 '4|weer|{gNeerslag}Hoeveel cm hoog zou het water in oktober in een regenmeter staan?|9 cm|90 cm § 90 is het aantal millimeter. 10 mm is 1 cm.|0,9 cm § Dat is tien keer te weinig.|8 cm § Lees de staaf van oktober goed af.|Bij oktober staat de staaf op 90 mm. 10 mm is 1 cm, dus het water staat 9 cm hoog.',
 '3|aarde|{lagen}Is de laag met de schelp ouder of jonger dan de zandlaag?|Ouder, want hij ligt eronder|Jonger, want hij ligt eronder § Het is andersom. Wat onder ligt, was er meestal eerder.|Even oud § Lagen ontstaan na elkaar, niet tegelijk.|Jonger, want er zit een schelp in § Een schelp zegt niets over de leeftijd van de laag.|De laag met de schelp (C) ligt onder het zand (B). Wat onder ligt, is meestal eerder ontstaan en dus ouder.',
 '3|aarde|{lagen}In welke laag zit een schelp?|C|A § In A groeit gras. Daar zie je geen schelp.|B § In B zie je alleen zand.|D § D is de onderste laag, zonder schelp.|De schelp is getekend in laag C. Die laag ligt onder het zand.',
 '3|heelal|{gDaglengte}In welke maand zijn de dagen in Nederland het langst?|Juni|December § In december zijn de dagen juist het kortst.|Maart § In maart is het ongeveer 12 uur licht.|Augustus § In augustus is het ongeveer 14,5 uur licht.|Het hoogste punt van de lijn staat bij maand 6, juni: ongeveer 16,5 uur licht.',
 '3|heelal|{gDaglengte}Hoeveel uur is het in december ongeveer licht?|Bijna 8 uur|Bijna 12 uur § Zo lang is het licht in maart en september.|Bijna 16 uur § Zo lang is het licht in de zomer.|Bijna 4 uur § Zo kort is het in Nederland niet.|Bij maand 12 staat het punt net onder de 8. In december is het bijna 8 uur licht.',
 '4|heelal|{gDaglengte}In welke twee maanden duren dag en nacht ongeveer even lang?|Maart en september|Juni en december § Dan is het verschil juist het grootst.|Januari en mei § In januari is het 8 uur licht en in mei ruim 15 uur.|Augustus en november § Dat is 14,5 en bijna 9 uur licht.|Dag en nacht zijn even lang bij ongeveer 12 uur licht. Dat is rond maart en september.',
 '4|heelal|{gDaglengte}Hoeveel uur is het in juni ongeveer langer licht dan in december?|Ongeveer 9 uur|Ongeveer 5 uur § Lees beide punten goed af: 16,5 en 7,7 uur.|Ongeveer 16 uur § 16,5 uur is de daglengte in juni zelf.|Ongeveer 24 uur § Een dag heeft maar 24 uur. Het verschil is kleiner.|In juni is het 16,5 uur licht, in december 7,7 uur. Het verschil is 16,5 - 7,7 = 8,8 uur: ongeveer 9 uur.'
]);

vragen('T',[
 '3|techniek|{tandwiel}Welk tandwiel draait de meeste rondjes?|B|A § A heeft meer tanden. Voor één rondje van A moet B meerdere rondjes draaien.|Ze draaien evenveel rondjes § Ze hebben niet evenveel tanden.|Geen van beide draait § Als het ene tandwiel draait, draait het andere mee.|B is het kleine tandwiel met minder tanden. Het moet vaker rond om de tanden van A bij te houden.',
 '4|techniek|{tandwiel}A draait één keer rond. Hoe vaak draait B dan rond?|3 keer|1 keer § B is kleiner, dus B draait vaker rond.|10 keer § 10 is het aantal tanden van B, niet het aantal rondjes.|300 keer § Je moet delen, niet vermenigvuldigen.|In het plaatje heeft A 30 tanden en B 10. Bij één rondje van A gaan er 30 tanden voorbij, dus B draait 30 : 10 = 3 keer.',
 '3|ontwerp|{vakwerk}Je duwt opzij tegen beide frames. Welk frame houdt zijn vorm?|B|A § Het vierkant kan scheef worden tot een ruit. Dat zie je aan de stippellijn.|Allebei § Het vierkant (A) vervormt wel.|Geen van beide § De driehoek (B) blijft wel stevig.|Een driehoek kan niet van vorm veranderen zolang de zijden even lang blijven. Daarom zie je driehoeken in bruggen en torens.',
 '4|ontwerp|{vakwerk}Hoe maak je het vierkant (A) stevig met maar één extra staaf?|Een schuine staaf van hoek naar hoek|Een staaf van boven naar beneden in het midden § Dan krijg je twee rechthoeken. Die kunnen nog steeds scheef gaan.|De staven dikker maken § Dikkere staven helpen niet als de hoeken kunnen draaien.|Een extra staaf naast de linkerkant § Dan blijft het een vierkant met draaiende hoeken.|Een schuine staaf verdeelt het vierkant in twee driehoeken. Driehoeken houden hun vorm.',
 '3|onderzoek|{gGroei}Kiemplantjes krijgen verschillend veel water. Bij hoe vaak water per dag werden ze het langst?|2 keer per dag|3 keer per dag § Bij 3 keer werden ze maar 3 cm.|1 keer per dag § Bij 1 keer werden ze 4 cm.|Geen water § Zonder water groeiden ze helemaal niet.|De hoogste staaf staat bij 2 keer per dag: 6 cm.',
 '4|onderzoek|{gGroei}Hoeveel cm langer werden de plantjes bij 2 keer water dan bij 1 keer?|2 cm|6 cm § 6 cm is de lengte bij 2 keer water, niet het verschil.|4 cm § 4 cm is de lengte bij 1 keer water.|3 cm § 3 cm is de lengte bij 3 keer water.|Bij 2 keer water is het 6 cm, bij 1 keer 4 cm. Het verschil is 6 - 4 = 2 cm.',
 '4|onderzoek|{gGroei}Kiemplantjes krijgen verschillend veel water. Welke conclusie past bij de grafiek?|Meer water helpt, maar tot een grens|Hoe meer water, hoe langer § Bij 3 keer water werden de plantjes juist korter dan bij 2 keer.|Water maakt niets uit § Zonder water groeiden ze niet, met water wel.|Ze groeien vooral door licht § Licht is in deze proef niet veranderd.|Tot 2 keer per dag groeien ze beter. Bij 3 keer groeien ze minder. Te veel water helpt dus niet.',
 '3|onderzoek|{tProef}Welk potje staat in het donker?|B|A § Potje A staat in de zon.|C § Potje C staat ook in de zon.|Geen enkel potje § Kijk in de kolom licht.|In de kolom licht staat bij potje B: donker.',
 '3|onderzoek|{tProef}Welk potje krijgt 2 keer per dag water?|C|A § Potje A krijgt 1 keer per dag water.|B § Potje B krijgt ook 1 keer per dag water.|Alle potjes § Alleen in één rij staat 2 keer.|In de kolom water per dag staat bij C: 2 keer.',
 '4|onderzoek|{tProef}Welke twee potjes vergelijk je om te weten of licht invloed heeft?|A en B|A en C § Tussen A en C verschillen water en temperatuur. Licht is gelijk.|B en C § Tussen B en C verschillen drie dingen tegelijk.|Alle drie § In C verschillen meer dingen tegelijk.|A en B verschillen alleen in licht. De rest is gelijk. Zo kun je het effect van licht zien.',
 '4|onderzoek|{tProef}Waarom kun je A en C niet goed vergelijken?|Er verschillen twee dingen tegelijk|Er is te weinig water gegeven § Het gaat niet om de hoeveelheid water.|Potje C staat in het donker § C staat in de zon, net als A.|De potjes zijn te klein § De grootte staat niet in de tabel.|Tussen A en C verschillen water en temperatuur. Zie je een verschil, dan weet je niet welke van de twee het veroorzaakt.',
 '3|techniek|{regel}Welk vakje meet de temperatuur in de kamer?|A|C § C is de ketel. Die maakt warmte, maar meet niets.|D § D is de kamer. Daar wordt het warm, maar de kamer meet niets.|B § B vergelijkt. Dat kan pas als er eerst gemeten is.|In vakje A meet de thermostaat de temperatuur. Daarna vergelijkt hij die met wat je wilt (B).',
 '4|techniek|{regel}De thermostaat meet 18 °C en je wilt 20 °C. Naar welk vakje gaat na het vergelijken het signaal aan?|C|D § D is de kamer. Die warmt pas op als de ketel aan is.|A § A meet alleen. Die krijgt het signaal niet.|B § B is het vergelijken zelf. Daarna gaat het signaal verder.|Na het vergelijken (B) gaat het signaal naar de ketel (C). Die gaat aan en de kamer warmt op.',
 '4|techniek|{regel}Waarom gaat de pijl van D terug naar A?|De thermostaat meet steeds opnieuw|Zo stroomt de warmte terug naar de ketel § De pijl gaat niet over warmte. Hij laat zien dat er opnieuw gemeten wordt.|De pijl is er alleen voor de vorm § De pijl betekent wel iets. Hij maakt er een kring van.|Zo kan de ketel de kamer zien § De ketel ziet niets. De thermostaat meet.|In een regelkring meet de thermostaat na het verwarmen opnieuw. Zo blijft de kamer op de temperatuur die je wilt.'
]);
