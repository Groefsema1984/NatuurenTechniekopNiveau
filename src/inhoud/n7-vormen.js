// ===== Meer vraagvormen: koppelen, volgorde en invullen =====
// Zo is niet elke vraag meerkeuze. De leerdoelen in n9-leerdoelen.js krijgen er een koppel- en volgordevorm bij als er
// genoeg materiaal is voor hun onderdeel en band; invulvragen worden een eigen leerdoel per onderdeel (vanaf groep 5).

// ---------- koppelen: 'band|domein|onderdeel|links|rechts' (binnen een onderdeel is elk links en elk rechts uniek) ----------
const KOPPEL = [
 // Mens
 '1|M|lichaam|hart|pompt bloed rond','1|M|lichaam|longen|ademen lucht in','1|M|lichaam|maag|verteert je eten','1|M|lichaam|hersenen|denken en onthouden','1|M|lichaam|botten|geven je stevigheid',
 '3|M|lichaam|nieren|maken urine van afvalstoffen','3|M|lichaam|lever|maakt gal en ruimt gif op','3|M|lichaam|dunne darm|neemt voedingsstoffen op','3|M|lichaam|slokdarm|brengt eten naar de maag','3|M|lichaam|longblaasjes|wisselen zuurstof en koolstofdioxide',
 '4|M|lichaam|rode bloedcellen|vervoeren zuurstof','4|M|lichaam|witte bloedcellen|bestrijden ziekteverwekkers','4|M|lichaam|bloedplaatjes|laten bloed stollen','4|M|lichaam|celkern|bevat het DNA','4|M|lichaam|celmembraan|grens van de cel',
 '1|M|zintuig|ogen|zien','1|M|zintuig|oren|horen','1|M|zintuig|neus|ruiken','1|M|zintuig|tong|proeven','1|M|zintuig|huid|voelen',
 '3|M|zintuig|netvlies|vangt licht op','3|M|zintuig|trommelvlies|trilt mee met geluid','3|M|zintuig|ruggenmerg|verbindt hersenen en zenuwen','3|M|zintuig|pees|maakt een spier vast aan een bot','3|M|zintuig|gewricht|plek waar botten bewegen',
 '1|M|gezond|tanden poetsen|twee keer per dag','1|M|gezond|handen wassen|na de wc','1|M|gezond|slapen|je lichaam rust uit','1|M|gezond|water drinken|geen suiker','1|M|gezond|buiten spelen|sterke spieren',
 '3|M|gezond|eiwitten|bouwstof voor spieren','3|M|gezond|koolhydraten|brandstof voor energie','3|M|gezond|vaccinatie|je afweer leert een ziekte herkennen','3|M|gezond|antibiotica|doden bacteriën','3|M|gezond|hormonen|boodschappers in je bloed',
 '4|M|gezond|insuline|regelt suiker in je bloed','4|M|gezond|adrenaline|maakt je klaar voor actie','4|M|gezond|antistoffen|maken ziekteverwekkers onschadelijk','4|M|gezond|testosteron|geslachtshormoon van jongens','4|M|gezond|oestrogeen|geslachtshormoon van meisjes',
 // Dieren en planten
 '1|D|dier|koe|kalf','1|D|dier|paard|veulen','1|D|dier|schaap|lam','1|D|dier|kip|kuiken','1|D|dier|varken|big','1|D|dier|hond|pup',
 '2|D|dier|kikker|amfibie','2|D|dier|hagedis|reptiel','2|D|dier|walvis|zoogdier','2|D|dier|haai|vis','2|D|dier|pinguïn|vogel','2|D|dier|mier|insect',
 '4|D|dier|soort|kunnen samen vruchtbare jongen krijgen','4|D|dier|aangeboren gedrag|hoeft niet geleerd te worden','4|D|dier|camouflage|niet opvallen in de omgeving','4|D|dier|warmbloedig|maakt zelf warmte','4|D|dier|koudbloedig|temperatuur volgt de omgeving',
 '1|D|plant|wortel|neemt water op','1|D|plant|blad|vangt licht','1|D|plant|bloem|lokt bijen','1|D|plant|zaadje|wordt een nieuwe plant','1|D|plant|stengel|houdt de plant rechtop',
 '3|D|plant|bestuiving|stuifmeel op de stempel','3|D|plant|fotosynthese|suiker maken met licht','3|D|plant|ontkieming|zaad begint te groeien','3|D|plant|vrucht|daar zitten de zaden in','3|D|plant|uitloper|nieuwe plant zonder zaad',
 '4|D|plant|bladgroenkorrel|plek van fotosynthese','4|D|plant|huidmondje|opening voor gassen','4|D|plant|celwand|stevige wand van een plantencel','4|D|plant|zetmeel|opgeslagen glucose','4|D|plant|vaatbundel|vervoert water en voedsel',
 '1|D|samen|uil|muizen','1|D|samen|koe|gras','1|D|samen|eekhoorn|nootjes','1|D|samen|merel|wormen','1|D|samen|reiger|vissen',
 '3|D|samen|producent|plant die zelf voedsel maakt','3|D|samen|consument|eet planten of dieren, maakt zelf geen voedsel','3|D|samen|reducent|breekt dode resten af','3|D|samen|roofdier|jaagt op andere dieren','3|D|samen|alleseter|eet planten en vlees',
 '4|D|samen|parasiet|leeft ten koste van een ander','4|D|samen|symbiose|samenleven met voordeel voor allebei','4|D|samen|mutatie|verandering in het DNA','4|D|samen|natuurlijke selectie|best aangepast overleeft vaker','4|D|samen|biodiversiteit|verscheidenheid aan soorten',
 // Stoffen
 '1|S|eigen|raam|glas','1|S|eigen|trui|wol','1|S|eigen|tafel|hout','1|S|eigen|sleutel|metaal','1|S|eigen|regenjas|plastic',
 '3|S|eigen|geleider|laat stroom of warmte goed door','3|S|eigen|isolator|laat stroom of warmte slecht door','3|S|eigen|doorzichtig|laat licht door','3|S|eigen|dichtheid|massa per volume','3|S|eigen|roest|ijzer met water en zuurstof',
 '4|S|eigen|element|één soort atomen','4|S|eigen|verbinding|twee of meer soorten atomen gebonden','4|S|eigen|legering|mengsel van metalen','4|S|eigen|smeltpunt|van vast naar vloeibaar','4|S|eigen|kookpunt|van vloeibaar naar gas',
 '2|S|fase|smelten|vast wordt vloeibaar','2|S|fase|stollen|vloeibaar wordt vast','2|S|fase|verdampen|vloeibaar wordt gas','2|S|fase|condenseren|gas wordt vloeibaar','2|S|fase|sublimeren|vast wordt direct gas',
 '4|S|fase|vaste stof|deeltjes op een vaste plek','4|S|fase|vloeistof|deeltjes schuiven langs elkaar','4|S|fase|gas|deeltjes ver uit elkaar en snel','4|S|fase|oplossing|stof verdeeld in een vloeistof','4|S|fase|verzadigd|er kan niets meer oplossen',
 '2|S|reactie|zand uit water|filtreren','2|S|reactie|zout uit zout water|indampen','2|S|reactie|ijzer uit zand|magneet','2|S|reactie|stenen uit zand|zeven','2|S|reactie|vuur doven|zuurstof weghalen',
 '4|S|reactie|alcohol uit water|destilleren','4|S|reactie|kleurstoffen uit inkt|chromatografie','4|S|reactie|klei uit water|bezinken','4|S|reactie|geur uit lucht|adsorberen aan koolstof','4|S|reactie|olie van water|afschenken',
 // Krachten en energie
 '2|K|kracht|zwaartekracht|trekt alles naar beneden','2|K|kracht|wrijving|remt beweging af','2|K|kracht|magnetische kracht|trekt ijzer aan','2|K|kracht|opwaartse kracht|duwt omhoog in water','2|K|kracht|spierkracht|duwen of trekken met je lichaam',
 '4|K|kracht|newton|eenheid van kracht','4|K|kracht|pascal|eenheid van druk','4|K|kracht|kilogram|eenheid van massa','4|K|kracht|meter per seconde|eenheid van snelheid','4|K|kracht|joule|eenheid van energie',
 '2|K|licht|spiegel|kaatst licht terug','2|K|licht|schaduw|licht wordt tegengehouden','2|K|licht|echo|teruggekaatst geluid','2|K|licht|prisma|splitst licht in kleuren','2|K|licht|loep|maakt dingen groter',
 '4|K|licht|hertz|trillingen per seconde','4|K|licht|decibel|hoe hard geluid is','4|K|licht|brandpunt|waar lichtstralen samenkomen','4|K|licht|breking|licht verandert van richting','4|K|licht|terugkaatsing|licht kaatst terug van een spiegel',
 '2|K|energie|zonnepaneel|licht wordt stroom','2|K|energie|lamp|stroom wordt licht','2|K|energie|windmolen|beweging wordt stroom','2|K|energie|kachel|stroom of gas wordt warmte','2|K|energie|batterij|chemische energie wordt stroom',
 '4|K|energie|volt|spanning','4|K|energie|ampère|stroomsterkte','4|K|energie|watt|vermogen','4|K|energie|ohm|weerstand','4|K|energie|kilowattuur|energie op je energierekening',
 // Aarde en heelal
 '1|A|weer|thermometer|temperatuur','1|A|weer|regenmeter|neerslag','1|A|weer|windvaan|windrichting','1|A|weer|barometer|luchtdruk','1|A|weer|windzak|wind op een vliegveld',
 '3|A|weer|broeikaseffect|warmte wordt vastgehouden','3|A|weer|klimaat|gemiddeld weer over jaren','3|A|weer|hagel|ijsbolletjes uit een buienwolk','3|A|weer|mist|wolk op de grond','3|A|weer|dauw|druppels op het gras in de ochtend',
 '2|A|aarde|grondwater|water in de bodem','2|A|aarde|dijk|houdt het water tegen','2|A|aarde|riool|voert vies water af','2|A|aarde|recyclen|nieuw van oud materiaal','2|A|aarde|zwerfafval|afval in de natuur',
 '4|A|aarde|vulkaan|magma komt naar boven','4|A|aarde|aardbeving|aardplaten verschuiven','4|A|aarde|sedimentgesteente|samengeperste lagen','4|A|aarde|grondstof|materiaal uit de natuur','4|A|aarde|circulaire economie|zo weinig mogelijk afval',
 '2|A|heelal|zon|ster','2|A|heelal|maan|draait om de aarde','2|A|heelal|aarde|planeet waar wij wonen','2|A|heelal|Jupiter|grootste planeet','2|A|heelal|Mars|rode planeet',
 '4|A|heelal|lichtjaar|afstand die licht in een jaar aflegt','4|A|heelal|Melkweg|ons sterrenstelsel','4|A|heelal|satelliet|draait in een baan om een planeet','4|A|heelal|kernfusie|energiebron van de zon','4|A|heelal|komeet|ijsbal met een staart',
 // Techniek en onderzoek
 '2|T|onderzoek|liniaal|lengte','2|T|onderzoek|weegschaal|massa','2|T|onderzoek|thermometer|temperatuur','2|T|onderzoek|stopwatch|tijd','2|T|onderzoek|maatbeker|volume',
 '3|T|onderzoek|hypothese|verwachting die je kunt toetsen','3|T|onderzoek|conclusie|antwoord op de onderzoeksvraag','3|T|onderzoek|variabele|iets wat kan veranderen','3|T|onderzoek|waarneming|wat je ziet of meet','3|T|onderzoek|controlegroep|daarmee vergelijk je',
 '2|T|ontwerp|prototype|eerste proefversie','2|T|ontwerp|programma van eisen|waar het ontwerp aan moet voldoen','2|T|ontwerp|testen|kijken of het werkt','2|T|ontwerp|schets|eerste tekening van je idee','2|T|ontwerp|verbeteren|het ontwerp beter maken na de test',
 '1|T|techniek|schaar|knippen','1|T|techniek|hamer|spijker in hout slaan','1|T|techniek|schroevendraaier|schroef draaien','1|T|techniek|zaag|hout doorzagen','1|T|techniek|lijm|dingen vastplakken',
 '3|T|techniek|sensor|neemt iets waar','3|T|techniek|motor|maakt beweging','3|T|techniek|dynamo|maakt stroom van beweging','3|T|techniek|tandwiel|brengt draaiing over','3|T|techniek|thermostaat|regelt de temperatuur'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} });

// ---------- volgorde: 'band|domein|onderdeel|vraag|stap > stap > stap' ----------
const VOLGORDE = [
 '2|M|lichaam|Zet de weg van je eten in de goede volgorde.|mond > slokdarm > maag > dunne darm > dikke darm',
 '3|M|lichaam|Zet de weg van de lucht bij het inademen in de goede volgorde.|neus of mond > luchtpijp > longen > longblaasjes',
 '4|M|lichaam|Zet op volgorde van klein naar groot.|cel > weefsel > orgaan > orgaanstelsel > organisme',
 '3|M|zintuig|Je vangt een bal. Zet in de goede volgorde.|ogen zien de bal > zenuwen geven het door > hersenen beslissen > spieren bewegen je handen',
 '4|M|zintuig|Zet de weg van geluid in je oor in de goede volgorde.|oorschelp > gehoorgang > trommelvlies > gehoorbeentjes > slakkenhuis',
 '1|M|gezond|Zet in volgorde: handen wassen.|handen nat maken > zeep erop > goed wrijven > afspoelen > afdrogen',
 '3|M|gezond|Zet in de goede volgorde: zo groeit een mens.|baby > peuter > kind > puber > volwassene',
 '1|D|dier|Zet de vlinder in de goede volgorde. Begin bij het eitje.|eitje > rups > pop > vlinder',
 '2|D|dier|Zet de kikker in de goede volgorde. Begin bij de kikkerdril.|kikkerdril > kikkervisje > jonge kikker > kikker',
 '2|D|dier|Zet de kip in de goede volgorde. Begin bij het ei.|ei > kuiken > jonge kip > kip',
 '1|D|plant|Zet in volgorde: zo groeit een plant. Begin bij het zaadje.|zaadje > kiemplantje > plantje > plant met bloem',
 '3|D|plant|Zet in de goede volgorde: van bloem tot nieuwe plant. Begin bij de bestuiving.|bestuiving > bevruchting > zaad in een vrucht > ontkieming',
 '1|D|samen|Zet de voedselketen in de goede volgorde.|gras > konijn > vos',
 '2|D|samen|Zet de voedselketen in de goede volgorde.|bladeren > rups > mees > sperwer',
 '3|D|samen|Zet de voedselketen in de goede volgorde.|alg > watervlo > stekelbaars > reiger',
 '1|S|fase|Zet in volgorde: van ijs tot waterdamp.|ijs > water > waterdamp',
 '3|S|reactie|Zout water met zand: zet in volgorde hoe je zuiver zout krijgt.|filtreren > het heldere water opvangen > indampen > zoutkristallen over',
 '2|K|energie|In deze zaklamp zit de schakelaar vlak na de batterij. Zet de stroomkring in de goede volgorde.|batterij > schakelaar > lampje > terug naar de batterij',
 '4|K|energie|Zet de energieomzetting in een waterkrachtcentrale in de goede volgorde.|hoogte-energie van water > bewegingsenergie > turbine draait > generator maakt elektrische energie',
 '1|A|weer|Zet de seizoenen in volgorde. Begin bij de lente.|lente > zomer > herfst > winter',
 '2|A|aarde|Zet de waterkringloop in de goede volgorde. Begin bij: water verdampt.|water verdampt > waterdamp stijgt op > wolken ontstaan > regen valt > water stroomt naar zee',
 '2|A|heelal|Zet de planeten in volgorde vanaf de zon.|Mercurius > Venus > Aarde > Mars',
 '3|A|heelal|Zet de planeten in volgorde vanaf de zon.|Mars > Jupiter > Saturnus > Uranus > Neptunus',
 '2|T|onderzoek|Zet de stappen van een onderzoek in de goede volgorde.|onderzoeksvraag > verwachting > proef doen > meten en opschrijven > conclusie',
 '4|T|onderzoek|Een onderzoeker toetst een hypothese. Zet zijn stappen in volgorde.|onderzoeksvraag > hypothese > werkplan > uitvoeren en meten > resultaten verwerken > conclusie en discussie',
 '2|T|ontwerp|Zet de ontwerpcyclus in de goede volgorde. Begin bij het probleem.|probleem > eisen > ideeën > ontwerp maken > testen > verbeteren',
 '1|T|techniek|Zet in volgorde: een tosti maken.|brood pakken > kaas ertussen > in het tostiapparaat > wachten tot hij klaar is'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} });

// ---------- invullen: 'band|domein|onderdeel|vraag|antwoord|ook goed;ook goed|fout;fout;fout|uitleg' ----------
// invulregel: 'band|domein|onderdeel|vraag|antwoord|ook goed;…|fout;fout;fout|uitleg'
// een fout antwoord als 'tekst § uitleg' geeft eigen uitleg als de leerling precies dat antwoord typt of kiest
function invulRegel(x){ const d=x.split('|'); if(d.length!==8) throw new Error('INVUL: '+x);
  const ofb={}; const fout=d[6].split(';').map(f=>{ const [t,u]=f.split('§').map(y=>y.trim()); if(u) ofb[t]=u; return t });
  return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],antw:d[4],alt:d[5]?d[5].split(';'):[],fout,uitleg:d[7],ofb:Object.keys(ofb).length?ofb:null} }
const INVUL = [
 '2|M|lichaam|Welk orgaan pompt je bloed rond?|hart|het hart|longen § Met je longen adem je. Het hart pompt het bloed rond.;maag § Je maag verteert je eten. Bloed pompt hij niet rond.;lever § Je lever maakt je bloed schoon. Het pompen doet je hart.|Je hart is een spier die bloed rondpompt.',
 '2|M|lichaam|Hoe heten alle botten van je lichaam samen?|skelet|het skelet;geraamte|spieren § Spieren laten je botten bewegen. Ze zijn zelf geen bot.;ribben § Ribben zijn maar een deel. Alle botten samen heten het skelet.;gewricht § Een gewricht is één plek waar twee botten bewegen.|Al je botten samen vormen je skelet.',
 '2|M|lichaam|Met welk orgaan adem je?|longen|de longen;long|nieren § Je nieren maken je bloed schoon. Ademen doe je met je longen.;hart § Het hart pompt bloed. Ademen doe je met je longen.;maag § Je maag verteert eten. De lucht gaat naar je longen.|In je longen komt zuurstof in je bloed.',
 '2|M|lichaam|Hoe heet de plek waar twee botten kunnen bewegen, zoals je knie?|gewricht|een gewricht|pees § Een pees maakt een spier vast aan een bot. De plek waar botten bewegen is een gewricht.;spier § Een spier trekt aan een bot. De plek ertussen is een gewricht.;wervel § Een wervel is één botje in je rug.|Knie, elleboog en schouder zijn gewrichten.',
 '4|M|lichaam|Waaruit bestaat alles wat leeft, van een boom tot jouw huid?|cel|een cel;cellen;uit cellen|atoom § Een atoom leeft niet. De kleinste levende eenheid is de cel.;orgaan;weefsel|Een cel is de kleinste levende eenheid.',
 '4|M|lichaam|Welke cellen in je bloed halen zuurstof op in je longen?|rode bloedcellen|rode|witte bloedcellen § Witte bloedcellen bestrijden ziektes. Zuurstof vervoeren de rode.;bloedplaatjes;zenuwcellen|Rode bloedcellen bevatten hemoglobine.',
 '4|M|lichaam|Welk deel van een cel stuurt alles aan, als een soort baas?|celkern|de celkern;kern|celmembraan § Het celmembraan is de rand van de cel. Het DNA ligt in de celkern.;cytoplasma;celwand|De celkern bevat het erfelijk materiaal.',
 '4|M|lichaam|Welke cellen in je bloed zorgen voor een korstje?|bloedplaatjes|plaatjes|rode bloedcellen;witte bloedcellen § Witte bloedcellen ruimen ziekteverwekkers op. Bloedplaatjes maken het korstje.;zenuwcellen|Bloedplaatjes laten bloed stollen.',
 '2|M|zintuig|Met welk zintuig ruik je?|neus|de neus|tong § Met je tong proef je. Ruiken doe je met je neus.;oor § Met je oor hoor je geluid.;oog § Met je oog zie je dingen.|Je neus is je reukzintuig.',
 '2|M|zintuig|Hoe heet de stevige band die je kuitspier vastmaakt aan je hiel?|pees|een pees;achillespees;de achillespees|zenuw § Een zenuw geeft berichten door. Een pees maakt de spier vast aan het bot.;ader § Door een ader stroomt bloed.;gewricht § Een gewricht is waar botten bewegen. Een pees maakt spier aan bot vast.|Een pees is een stevige band.',
 '2|M|zintuig|Hoe heet een snelle beweging waar je niet over nadenkt?|reflex|een reflex|reactie § Een reactie kan ook bedacht zijn. Zonder nadenken heet het een reflex.;spier § Een spier doet de beweging. De snelle beweging zelf heet reflex.;gedachte § Bij een reflex denk je juist niet na.|Je hand terugtrekken van iets heets is een reflex.',
 '2|M|zintuig|Wat wordt groter in het donker: je pupil of je iris?|pupil|de pupil|iris § De iris is het gekleurde deel. Het gat in het midden, de pupil, wordt groter.;lens § De lens zit achter de pupil. Hij wordt niet groter.;netvlies § Het netvlies zit achter in je oog. Het vangt het licht op.|De pupil wordt groter zodat er meer licht in je oog valt.',
 '4|M|zintuig|Hoe heet het doorzichtige, bolle voorvlak van je oog?|hoornvlies|het hoornvlies|netvlies § Het netvlies zit achterin je oog en vangt het licht op. De doorzichtige voorkant is het hoornvlies.;iris § De iris is het gekleurde deel achter het hoornvlies.;pupil|Het hoornvlies beschermt je oog en breekt het licht al een beetje, nog voor de lens.',
 '4|M|zintuig|Welk deel van je hersenen regelt vooral je evenwicht en het soepel bewegen?|kleine hersenen|de kleine hersenen|grote hersenen § In de grote hersenen denk je na en voel je bewust. Evenwicht en soepel bewegen regelen de kleine hersenen.;ruggenmerg § Het ruggenmerg geeft signalen door, maar regelt het evenwicht niet.;hersenstam|De kleine hersenen zitten achter in je hoofd en zorgen dat je bewegingen soepel gaan.',
 '4|M|zintuig|Hoe heet een verandering waarop een zintuig reageert?|prikkel|een prikkel|reflex § Een reflex is wat je doet. De verandering waarop je reageert, heet een prikkel.;signaal;impuls|Licht, geluid en warmte zijn prikkels.',
 '4|M|zintuig|Hoe heet een zenuwcel die een signaal van een zintuig naar je hersenen of ruggenmerg brengt?|gevoelszenuwcel|sensorische zenuwcel;gevoelszenuw|bewegingszenuwcel § Een bewegingszenuwcel brengt juist een signaal naar een spier.;spiercel;schakelcel § Een schakelcel zit tussen andere zenuwcellen in, in je hersenen of ruggenmerg.|Gevoelszenuwcellen brengen signalen naar binnen. Bewegingszenuwcellen brengen signalen naar je spieren.',
 '2|M|gezond|Hoeveel keer per dag poets je je tanden?|2|twee;twee keer;2 keer|1 § Eén keer is te weinig. Poets je tanden twee keer per dag.;3 § Twee keer per dag is genoeg: ochtend en avond.;4 § Vier keer is te vaak. Het advies is twee keer.|Twee keer per dag poetsen voorkomt gaatjes.',
 '2|M|gezond|Welke stof in tandpasta maakt je tanden sterker?|fluoride|fluor|suiker § Suiker maakt juist gaatjes in je tanden.;zout § Zout maakt je tanden niet sterker. Fluoride wel.;kalk § Kalk zit niet in tandpasta om je tanden te beschermen. Fluoride wel.|Fluoride helpt tegen gaatjes.',
 '2|M|gezond|Hoe heet het hulpmiddel om gezond te eten, met vijf vakken?|Schijf van Vijf|de Schijf van Vijf;schijf van 5|voedselpiramide § Een voedselpiramide gaat over een voedselketen. Voor gezond eten is er de Schijf van Vijf.;eetkaart § Die naam bestaat niet. Het heet de Schijf van Vijf.;vijfhoek § Een vijfhoek is een vorm met vijf hoeken.|De Schijf van Vijf laat zien wat gezond is.',
 '2|M|gezond|Hoeveel uur per dag moeten kinderen minstens bewegen?|1|een;één;1 uur;een uur|2 § Twee uur is goed, maar het minimum is één uur per dag.;3 § Meer bewegen mag. De richtlijn noemt minstens één uur.;5 § Vijf uur is veel. Eén uur per dag is het minimum.|De beweegrichtlijn is minstens een uur per dag.',
 '4|M|gezond|Welk hormoon maakt de alvleesklier om je bloedsuiker te verlagen?|insuline|de insuline|adrenaline § Adrenaline maakt je klaar voor actie. Insuline regelt je bloedsuiker.;testosteron;groeihormoon|Bij diabetes type 1 maakt je lichaam te weinig insuline.',
 '4|M|gezond|Hoe heet een ziekte die van mens op mens kan overgaan?|besmettelijke ziekte|infectieziekte;besmettelijk|erfelijke ziekte § Een erfelijke ziekte krijg je via je ouders, niet van iemand anders.;allergie § Een allergie is een overgevoelige reactie, je kunt hem niet doorgeven.;suikerziekte|Griep, waterpokken en mazelen zijn besmettelijke ziekten. Ze komen door bacteriën of virussen.',
 '4|M|gezond|Welk hormoon maakt je hart sneller kloppen bij schrik?|adrenaline|de adrenaline|insuline § Insuline regelt je bloedsuiker. Bij schrik maakt je lichaam adrenaline.;melatonine;oestrogeen|Adrenaline maakt je klaar voor actie.',
 '4|M|gezond|Wat maakt je afweer om ziekteverwekkers onschadelijk te maken?|antistoffen|antilichamen|antibiotica § Antibiotica zijn medicijnen. Je afweer maakt zelf antistoffen.;hormonen;enzymen|Witte bloedcellen maken antistoffen.',
 '2|D|dier|Hoe heet een jong paard?|veulen|een veulen|kalf § Een kalf is een jonge koe. Een jong paard heet een veulen.;lam § Een lam is een jong schaap.;big § Een big is een jong varken.|Een jong paard is een veulen.',
 '2|D|dier|Hoe heet een rups als hij zich heeft ingepakt?|pop|een pop|cocon § Een cocon is het omhulsel. De rups zelf heet dan een pop.;larve § Een rups is zelf al een larve. Ingepakt heet hij pop.;eitje § Het eitje komt eerst. Daaruit kruipt de rups.|In de pop verandert de rups in een vlinder.',
 '2|D|dier|Hoeveel poten heeft een insect?|6|zes;6 poten;zes poten|8 § Acht poten heeft een spin. Een insect heeft er zes.;4 § Vier poten hebben bijvoorbeeld een hond en een kat.;10 § Tien poten heeft een kreeft. Een insect heeft er zes.|Insecten hebben zes poten.',
 '2|D|dier|Een vis ademt met rode spleten achter zijn kop. Hoe heten die?|kieuwen|met kieuwen|longen § Een vis heeft geen longen. Hij ademt met kieuwen.;vinnen § Met vinnen zwemt en stuurt een vis.;schubben § Schubben beschermen de huid van een vis.|Kieuwen halen zuurstof uit het water.',
 '4|D|dier|Hoe heet de groep dieren met een vochtige huid die in water beginnen, zoals de kikker?|amfibieën|amfibie;amfibieen|reptielen § Reptielen hebben een droge huid met schubben. Kikkers zijn amfibieën.;vissen;zoogdieren|Amfibieën leven eerst in het water.',
 '4|D|dier|Hoe heet gedrag dat een dier niet hoeft te leren?|aangeboren gedrag|aangeboren|aangeleerd gedrag;imitatie;instinct leren § Instinct hoef je juist niet te leren. Dat heet aangeboren gedrag.|Een spin weet vanzelf hoe hij een web maakt.',
 '4|D|dier|Hoe heet een dier dat zelf warmte maakt?|warmbloedig|een warmbloedig dier|koudbloedig;zoogdier § Er zijn meer warmbloedige dieren, zoals vogels. Het woord is warmbloedig.;wisselwarm|Vogels en zoogdieren zijn warmbloedig.',
 '4|D|dier|Wat hebben gewervelde dieren dat ongewervelde niet hebben?|ruggengraat|een ruggengraat;wervels|schelp § Een slak heeft een schelp en is juist ongewerveld. Het gaat om de ruggengraat.;vacht;veren|Gewervelde dieren hebben een ruggengraat.',
 '2|D|plant|Welk deel van een plant maakt zaadjes en lokt bijen?|bloem|de bloem;bloemen|wortel § De wortel zit in de grond en neemt water op. Bijen komen af op de bloem.;stengel § De stengel draagt de bloem en de bladeren.;blad § Een blad vangt zonlicht op.|In de bloem ontstaan na de bestuiving de zaadjes.',
 '2|D|plant|Wat brengen bijen van bloem naar bloem?|stuifmeel|pollen|nectar § Nectar drinken bijen zelf. Ze brengen stuifmeel van bloem naar bloem.;honing § Honing maken bijen zelf, in hun korf.;water § Bijen dragen geen water van bloem naar bloem.|Stuifmeel zorgt voor bestuiving.',
 '2|D|plant|Waarin zitten de zaden van een plant?|vrucht|de vrucht;een vrucht|blad § In een blad wordt voedsel gemaakt. Zaden zitten in de vrucht.;wortel § De wortel haalt water uit de grond.;stengel § Een stengel is een steel. Er zitten geen zaden in.|In een vrucht zitten zaden.',
 '2|D|plant|Waarom zijn bladeren groen? Door het ...|bladgroen|chlorofyl|water § Water heeft geen kleur. Bladgroen maakt bladeren groen.;zonlicht § Zonlicht is nodig, maar de groene kleur komt van het bladgroen.;suiker § Suiker maakt een plant zelf. Het is niet groen.|Bladgroen vangt licht op.',
 '4|D|plant|Hoe heet het proces waarbij een plant met licht suiker maakt?|fotosynthese|de fotosynthese|verbranding;bestuiving § Bestuiving gaat over stuifmeel. Suiker maken met licht heet fotosynthese.;verdamping|Bij fotosynthese ontstaan glucose en zuurstof.',
 '4|D|plant|Welk gas neemt een plant op voor fotosynthese?|koolstofdioxide|CO2;kooldioxide;co₂|zuurstof § Zuurstof geeft de plant juist af. Hij neemt koolstofdioxide op.;stikstof;waterstof|Planten halen koolstofdioxide uit de lucht.',
 '4|D|plant|Hoe heten de openingen in een blad voor gassen?|huidmondjes|huidmondje|poriën § Poriën heb je in je huid. In een blad heten de openingen huidmondjes.;nerven;haarwortels|Door huidmondjes gaan gassen in en uit.',
 '4|D|plant|Als wat slaat een plant glucose op?|zetmeel|als zetmeel|eiwit;vet;suiker § Glucose is al een suiker. Opgeslagen heet het zetmeel.|Zetmeel is opgeslagen glucose.',
 '2|D|samen|Een koe en een konijn eten alleen planten. Hoe heet zo\'n dier?|planteneter|een planteneter;herbivoor|vleeseter;alleseter § Een alleseter eet ook vlees. Alleen planten: een planteneter.;roofdier|Een planteneter heet ook herbivoor.',
 '2|D|samen|Hoe heet een dier dat planten en vlees eet?|alleseter|een alleseter;omnivoor|planteneter § Een planteneter eet geen vlees. Planten en vlees: een alleseter.;vleeseter § Een vleeseter eet vlees, geen planten.;opruimer § Een opruimer eet dode resten, zoals een worm.|Een varken en een mens zijn alleseters.',
 '2|D|samen|Welke kleine dieren maken de grond luchtig en eten dode bladeren?|regenwormen|wormen;regenworm|mieren § Mieren graven gangen, maar regenwormen eten de dode bladeren.;slakken § Slakken graven geen gangen. Ze maken de grond niet luchtig.;mollen § Mollen graven gangen, maar eten geen dode bladeren. Regenwormen wel.|Regenwormen zijn opruimers.',
 '2|D|samen|Vul aan: gras, konijn, ...|vos|de vos|koe § Een koe eet gras, geen konijnen. Een vos eet het konijn.;muis § Een muis eet geen konijn.;merel § Een merel eet wormen, geen konijn.|Een vos eet konijnen.',
 '4|D|samen|Hoe heet de kringloop waarin koolstof van de lucht naar planten, dieren en weer teruggaat?|koolstofkringloop|de koolstofkringloop|waterkringloop § In de waterkringloop gaat water rond. Koolstof gaat rond in de koolstofkringloop.;voedselketen § Een voedselketen laat zien wie wie eet, maar niet hoe koolstof terug naar de lucht gaat.;stikstofkringloop|Planten halen koolstofdioxide uit de lucht. Bij ademen, rotten en verbranden komt het weer terug.',
 '4|D|samen|Hoe heet een organisme dat ten koste van een ander leeft?|parasiet|een parasiet|symbiont § Een symbiont leeft samen met voordeel voor allebei. Een parasiet doet schade.;reducent;producent|Een teek is een parasiet.',
 '4|D|samen|Hoe heet een verandering in het DNA?|mutatie|een mutatie|selectie;evolutie § Evolutie is verandering over heel veel generaties. Een verandering in het DNA is een mutatie.;bevruchting|Mutaties zorgen voor nieuwe varianten.',
 '4|D|samen|Welke wetenschapper bedacht de evolutietheorie met natuurlijke selectie?|Darwin|Charles Darwin|Linnaeus;Newton;Mendel § Mendel onderzocht erfelijkheid bij erwten. De evolutietheorie is van Darwin.|Darwin beschreef natuurlijke selectie.',
 '2|S|eigen|Van welk materiaal is een kaars gemaakt?|was|kaarsvet;paraffine;kaarsvet (was)|plastic § Een kaars lijkt soms op plastic, maar is van was. Was smelt als het warm wordt.;hout § Hout smelt niet. Een kaars brandt doordat de was smelt.;klei § Klei brandt niet. Een kaars is van was.|Een kaars is van was. Die smelt en brandt.',
 '2|S|eigen|Welk metaal trekt een magneet aan?|ijzer|staal;nikkel;kobalt;van ijzer|koper § Koper is een metaal, maar een magneet trekt het niet aan.;aluminium § Een blikje van aluminium blijft liggen bij een magneet.;goud § Goud is een metaal, maar een magneet trekt het niet aan.|Magneten trekken ijzer aan, en ook staal, want daar zit ijzer in.',
 '2|S|eigen|Welk materiaal maak je van aardolie?|plastic|kunststof|glas § Glas maak je van zand. Plastic maak je van aardolie.;hout § Hout komt van bomen.;wol § Wol komt van schapen.|Plastic wordt van aardolie gemaakt.',
 '2|S|eigen|Hoe heet een materiaal dat warmte of stroom slecht doorlaat?|isolator|een isolator|geleider § Een geleider laat juist veel door. Slecht doorlaten doet een isolator.;magneet § Een magneet trekt ijzer aan.;metaal § Metaal laat warmte en stroom juist goed door.|Plastic en hout zijn isolatoren.',
 '4|S|eigen|Water heeft een dichtheid van ... g/cm³|1|1,0;1 g/cm³;1,0 g/cm³|0;10 § Dat is te veel: 1 cm³ water weegt 1 gram, dus 1 g/cm³.;100|De dichtheid van water is 1,0 g/cm³.',
 '4|S|eigen|Hoe heet een stof die uit één soort atomen bestaat?|element|een element|verbinding § Een verbinding bestaat uit meer soorten atomen. Eén soort is een element.;mengsel;molecuul|Zuurstof en ijzer zijn elementen.',
 '4|S|eigen|Hoe heet een mengsel van metalen, zoals brons?|legering|een legering|oplossing § Een oplossing is iets opgelost in een vloeistof. Metalen mengen heet een legering.;verbinding;element|Brons is koper met tin.',
 '4|S|eigen|Bij welke temperatuur in °C smelt ijs?|0|0 °C;0 graden;nul|100;-10;4 § Bij 4 °C is water het zwaarst. Smelten doet ijs bij 0 °C.|IJs smelt bij 0 °C.',
 '2|S|fase|Hoe heet het als ijs water wordt?|smelten|het smelt;smelt|stollen § Stollen is andersom: van water naar ijs.;verdampen § Bij verdampen wordt water een gas.;condenseren § Bij condenseren wordt damp weer water.|Door warmte wordt ijs vloeibaar.',
 '2|S|fase|Hoe heet het dat er druppels op een koud blikje komen?|condenseren|condensatie|verdampen § Verdampen is andersom: van water naar damp.;smelten § Bij smelten wordt iets vasts vloeibaar.;stollen § Bij stollen wordt iets vloeibaars vast.|Op een koude spiegel condenseert waterdamp.',
 '2|S|fase|Bij hoeveel graden Celsius kookt water?|100|100 °C;100 graden;honderd|0 § Bij 0 graden bevriest water.;50 § Bij 50 graden is water heet, maar het kookt nog niet.;37 § 37 graden is je lichaamstemperatuur. Water kookt bij 100 graden.|Water kookt bij 100 °C.',
 '2|S|fase|Hoe heet het als water een gas wordt?|verdampen|verdamping|condenseren § Condenseren is andersom: van damp naar water.;smelten § Bij smelten wordt ijs water.;stollen § Bij stollen wordt water ijs.|De plas verdwijnt doordat het water verdampt.',
 '4|S|fase|Droogijs wordt meteen damp, zonder eerst te smelten. Hoe heet die faseovergang?|sublimeren|sublimatie|smelten;verdampen § Verdampen begint bij een vloeistof. Van vast meteen naar gas heet sublimeren.;condenseren|Ook sneeuw kan in de vrieskou langzaam sublimeren.',
 '4|S|fase|Hoe heet een oplossing waarin niets meer kan oplossen?|verzadigd|verzadigde oplossing;een verzadigde oplossing|onverzadigd;geconcentreerd § Geconcentreerd betekent veel opgelost, maar er kan nog meer bij. Vol is verzadigd.;neutraal|Wat je erbij doet, blijft liggen.',
 '4|S|fase|Hoe heet het model met kleine bewegende deeltjes?|deeltjesmodel|het deeltjesmodel|atoommodel § Het atoommodel gaat over wat er in een atoom zit. Bewegende deeltjes: deeltjesmodel.;celmodel;golfmodel|Met het deeltjesmodel verklaar je fasen.',
 '4|S|fase|Wat doen de meeste stoffen als je ze verwarmt: uitzetten of krimpen?|uitzetten|ze zetten uit;zetten uit;uitzetting;groter worden;ze worden groter|krimpen § De deeltjes bewegen sneller en hebben meer ruimte nodig. De stof zet dus uit.;smelten|Daarom hebben bruggen naden: in de zomer zet het staal uit.',
 '2|S|reactie|Met welke methode haal je zand uit water?|filtreren|filter;een filter|indampen § Indampen gebruik je voor opgeloste stoffen zoals zout. Zand haal je eruit met een filter.;roeren § Door roeren meng je het zand juist door het water.;smelten § Smelten maakt iets vasts vloeibaar. Het zand blijft zo in het water.|Het zand blijft in het filter.',
 '2|S|reactie|Een kaars onder een omgekeerd glas gaat na een tijdje uit. Welk gas is dan op?|zuurstof|de zuurstof|stikstof § Een vuur gebruikt geen stikstof. Dat gas raakt niet op.;koolstofdioxide § Koolstofdioxide dooft vuur juist. Vuur heeft zuurstof nodig.;helium § Helium zit bijna niet in de lucht.|Zonder zuurstof dooft het vuur.',
 '2|S|reactie|Wat ontstaat er als ijzer lang nat wordt?|roest|het roest|kalk § Kalk komt uit hard water, niet uit ijzer.;zout § Zout ontstaat niet als ijzer nat wordt.;schimmel § Schimmel groeit op eten. Op nat ijzer komt roest.|Roest is een nieuwe stof.',
 '2|S|reactie|Wat blijft er over als hout is verbrand?|as|de as|zand § Zand ontstaat niet uit hout.;roet § Roet is zwarte rook. Wat er overblijft, heet as.;water § Water blijft niet achter. De hitte laat het verdampen.|Na verbranden blijft as over.',
 '4|S|reactie|Met welke methode scheid je alcohol en water?|destilleren|destillatie|filtreren § Alcohol en water gaan samen door een filter. Je scheidt ze door te destilleren.;indampen;bezinken|Ze hebben een verschillend kookpunt.',
 '4|S|reactie|Hoe heet een oplossing met een pH lager dan 7?|zuur|een zuur;zure oplossing|basisch § Een basische oplossing heeft juist een pH hoger dan 7.;neutraal § Neutraal is precies pH 7.;zout|Citroensap en azijn zijn zuur. Hoe lager de pH, hoe zuurder.',
 '4|S|reactie|Een vloeistof heeft pH 7. Is dat zuur, neutraal of basisch?|neutraal|neutraal.|zuur § Zuur is onder pH 7. Precies 7 is neutraal.;basisch;zout|pH 7 is neutraal.',
 '4|S|reactie|Hoe heet een reactie waarbij één stof uiteenvalt in meer stoffen?|ontleding|ontledingsreactie;een ontledingsreactie|verbranding § Bij verbranding reageert een stof met zuurstof. Uiteenvallen heet ontleding.;oplossing;menging|Water ontleden geeft waterstof en zuurstof.',
 '2|K|kracht|Welke kracht trekt alles naar de grond?|zwaartekracht|de zwaartekracht|wrijving § Wrijving remt iets af.;magnetisme § Een magneet trekt alleen ijzer aan. Alles wordt naar de grond getrokken door de zwaartekracht.;spierkracht § Spierkracht maak je zelf met je spieren.|De aarde trekt alles aan.',
 '2|K|kracht|Welke kracht remt een fiets af?|wrijving|wrijvingskracht;de wrijving|zwaartekracht § Zwaartekracht trekt naar beneden. Afremmen doet de wrijving.;magneetkracht § Een magneet remt een gewone fiets niet.;opwaartse kracht § Opwaartse kracht duwt iets omhoog in water.|Remmen werkt door wrijving.',
 '2|K|kracht|Welke magneetpool trekt de noordpool aan?|zuidpool|de zuidpool;zuid|noordpool § Twee noordpolen duwen elkaar weg. De zuidpool trekt aan.;oostpool § Een magneet heeft geen oostpool.;westpool § Een westpool bestaat niet. Er zijn alleen een noordpool en een zuidpool.|Ongelijke polen trekken elkaar aan.',
 '2|K|kracht|Hoe heet een lange stok waarmee je makkelijker iets optilt?|hefboom|een hefboom|katrol § Een katrol is een wiel met een touw. Een lange stok is een hefboom.;tandwiel § Een tandwiel is een wiel met tanden.;wig § Een wig is een spits blok, zoals een bijl.|Een hefboom vergroot je kracht.',
 '4|K|kracht|Op een veerunster staat de letter N. Waar staat die N voor?|newton|N;Newton|kilogram § Kilogram is de eenheid van massa. Kracht meet je in newton.;joule;pascal|Kracht meet je in newton.',
 '4|K|kracht|In welke eenheid meet je druk?|pascal|Pa;Pascal;N/m²|newton;bar § Bar wordt ook gebruikt, maar de officiële eenheid is pascal.;joule|1 Pa = 1 N per m².',
 '4|K|kracht|Hoe heet het dat een lichaam wil blijven doen wat het deed?|traagheid|de traagheid|zwaartekracht;wrijving;versnelling § Versnelling is sneller gaan. Willen blijven doen wat je deed, heet traagheid.|Daarom draag je een gordel.',
 '4|K|kracht|Een appel heeft een massa van 100 gram. Hoeveel newton is de zwaartekracht op de appel ongeveer?|1|één;1 N|100 § Je rekende met gram. Reken eerst om: 100 gram is 0,1 kg, en 0,1 × 10 = 1 newton.;10 § 10 newton is de zwaartekracht op 1 kg. Een appel is 0,1 kg: dat is 1 newton.;1000|Op 1 kg werkt ongeveer 10 newton. 100 gram is 0,1 kg, dus ongeveer 1 newton.',
 '2|K|licht|Wat ontstaat er achter iets dat licht tegenhoudt?|schaduw|een schaduw|spiegel § Een spiegel kaatst licht terug. Achter iets dat licht tegenhoudt, ontstaat schaduw.;regenboog § Een regenboog ontstaat door zon en regendruppels.;echo § Een echo is teruggekaatst geluid.|Een schaduw is een plek waar geen licht komt.',
 '2|K|licht|Hoe heet geluid dat terugkaatst tegen een muur?|echo|een echo|galm § Galm is nagalm in een ruimte. Duidelijk teruggekaatst geluid heet een echo.;trilling § Een trilling maakt geluid. Teruggekaatst geluid heet echo.;toon § Een toon is een hoog of laag geluid.|In een lege hal hoor je een echo.',
 '2|K|licht|Wat gaat sneller: licht of geluid?|licht|het licht|geluid § Geluid is veel langzamer. Daarom hoor je de donder na de bliksem.;even snel § Licht gaat veel sneller. Daarom zie je bliksem eerst.;wind § Wind gaat veel trager dan licht.|Daarom zie je eerst de bliksem.',
 '2|K|licht|Waardoor ontstaat geluid?|trillingen|trilling;door trillingen|licht § Van licht hoor je niets.;warmte § Warmte maakt geen geluid. Iets moet trillen.;wind § Wind kan geluid meenemen, maar geluid ontstaat door trillingen.|Alle geluid ontstaat door trillingen.',
 '4|K|licht|In welke eenheid meet je de frequentie van geluid?|hertz|Hz;Hertz|decibel § In decibel meet je hoe hard geluid is. De frequentie meet je in hertz.;newton;watt|Frequentie is trillingen per seconde.',
 '4|K|licht|Fluisteren is ongeveer 30 en een drilboor 100. In welke eenheid zijn die getallen?|decibel|dB;Decibel|hertz § In hertz meet je de toonhoogte. Hoe hard: decibel.;watt;joule|Boven 80 dB loop je risico op gehoorschade.',
 '4|K|licht|Hoe heet het punt waar een bolle lens lichtstralen samenbrengt?|brandpunt|het brandpunt|focus § Focus is een Engels woord. In het Nederlands zeg je brandpunt.;middelpunt;knooppunt|Daarom kun je met een vergrootglas zonlicht bundelen.',
 '4|K|licht|Hoe heet de lijn die je loodrecht op een spiegel of oppervlak tekent om hoeken van licht te meten?|normaal|de normaal|lichtstraal § De lichtstraal is het licht zelf. De hulplijn loodrecht op het oppervlak heet de normaal.;brandpunt § Het brandpunt is waar lichtstralen samenkomen achter een bolle lens.;as|De hoek van inval en de hoek van terugkaatsing meet je allebei vanaf de normaal.',
 '2|K|energie|Wat stop je in een zaklamp, zodat hij stroom heeft?|batterij|een batterij;batterijen|magneet § Een magneet geeft geen stroom. Een zaklamp heeft een batterij nodig.;water § Water geeft geen stroom. Het kan een zaklamp kapotmaken.;zand § In zand zit geen stroom.|De batterij geeft de stroom.',
 '2|K|energie|Wat maakt een stroomkring open of dicht?|schakelaar|een schakelaar;knop|lampje § Een lampje gebruikt stroom. Open of dicht maken doet de schakelaar.;batterij § De batterij geeft de stroom.;draad § Door de draad loopt de stroom.|Met een schakelaar zet je iets aan of uit.',
 '2|K|energie|Welke energiebron raakt nooit op: zon of aardgas?|zon|de zon;zonne-energie|aardgas § Aardgas raakt op. De zon blijft schijnen.;steenkool § Steenkool is een fossiele brandstof. Die raakt op.;aardolie § Aardolie raakt op. Die ontstond in miljoenen jaren.|Zon, wind en water zijn duurzaam.',
 '2|K|energie|Wat maakt een moderne windmolen?|stroom|elektriciteit;elektrische energie|wind § Wind laat de windmolen draaien. De molen maakt er stroom van.;warmte § Een windmolen geeft geen warmte. Hij wekt stroom op.;licht § Licht komt pas als die stroom naar een lamp gaat.|De wieken draaien een generator.',
 '4|K|energie|In welke eenheid meet je spanning?|volt|V;Volt|ampère § In ampère meet je stroomsterkte. Spanning meet je in volt.;watt;ohm|Een batterij heeft bijvoorbeeld 1,5 V.',
 '4|K|energie|In welke eenheid meet je vermogen?|watt|W;Watt|volt;ampère;joule § In joule meet je energie. Vermogen meet je in watt.|Een lamp van 10 W.',
 '4|K|energie|In welke eenheid meet je stroomsterkte?|ampère|A;ampere;Ampère|volt § In volt meet je spanning. Stroomsterkte meet je in ampère.;watt;ohm|Stroomsterkte meet je met een ampèremeter.',
 '4|K|energie|In welke eenheid meet je energie?|joule|J|watt § Watt is de eenheid van vermogen: energie per seconde.;volt § Volt is de eenheid van spanning.;newton|Eén joule is ongeveer de energie die nodig is om een appel van 100 gram één meter op te tillen.',
 '2|A|weer|Waarmee zie je uit welke richting de wind komt?|windvaan|een windvaan;windwijzer;weerhaan|thermometer § Een thermometer meet de temperatuur, niet waar de wind vandaan komt.;regenmeter § Een regenmeter vangt regen op.;barometer § Een barometer meet de luchtdruk.|De windvaan draait met zijn punt naar de wind toe.',
 '2|A|weer|In welk seizoen worden de blaadjes geel, oranje en bruin?|herfst|de herfst;najaar|lente § In de lente komen er juist nieuwe blaadjes. Ze vallen in de herfst.;zomer § In de zomer zijn de blaadjes groen.;winter § In de winter zijn veel bomen al kaal.|In de herfst vallen de bladeren.',
 '2|A|weer|Hoe heet het gemiddelde weer over vele jaren?|klimaat|het klimaat|weer § Weer is wat het nu is. Het gemiddelde over vele jaren is klimaat.;seizoen § Een seizoen duurt ongeveer drie maanden.;weerbericht § Een weerbericht gaat over het weer van nu.|Nederland heeft een gematigd zeeklimaat.',
 '2|A|weer|Waaruit bestaan wolken?|waterdruppeltjes|water;druppeltjes;kleine waterdruppeltjes|rook § Wolken zijn geen rook. Ze bestaan uit kleine waterdruppeltjes.;stof § Een wolk is niet van stofjes, maar van kleine waterdruppeltjes.;lucht § Lucht zie je niet. Een wolk zie je door druppeltjes.|Wolken zijn heel kleine druppeltjes of ijskristallen.',
 '4|A|weer|Welk sterk broeikasgas komt vrij uit koeienmagen en moerassen?|methaan|methaangas|zuurstof § Zuurstof is geen broeikasgas.;stikstof § Stikstof is het meeste gas in de lucht, maar geen broeikasgas.;waterstof|Methaan houdt veel meer warmte vast dan koolstofdioxide, maar er zit minder van in de lucht.',
 '4|A|weer|Welk instrument meet de luchtdruk?|barometer|een barometer;luchtdrukmeter;een luchtdrukmeter|thermometer § Een thermometer meet de temperatuur. Luchtdruk meet je met een barometer.;hygrometer;anemometer|Hoge druk betekent vaak mooi weer.',
 '4|A|weer|Hoe heet de grens tussen warme en koude lucht op een weerkaart?|front|een front;weerfront|isobaar § Een isobaar is een lijn van gelijke luchtdruk.;horizon § De horizon is waar lucht en aarde elkaar lijken te raken.;evenaar|Bij een front komt vaak regen. Een koufront brengt soms buien en onweer.',
 '4|A|weer|Welk broeikasgas komt vrij bij het verbranden van aardgas?|koolstofdioxide|CO2;kooldioxide;co₂|zuurstof § Zuurstof wordt juist gebruikt bij verbranden. Er komt koolstofdioxide vrij.;stikstof;helium|Bij verbranding ontstaat CO₂.',
 '2|A|aarde|Hoe heet water dat in de bodem zit?|grondwater|het grondwater|zeewater § Zeewater zit in de zee.;regenwater § Regenwater zakt de bodem in. Daar heet het grondwater.;kraanwater § Kraanwater komt uit de kraan.|Regen zakt in de bodem.',
 '2|A|aarde|Wat beschermt Nederland tegen de zee?|dijken|een dijk;dijk;de dijken|bomen § Bomen houden de zee niet tegen. Dat doen dijken en duinen.;wegen § Een weg houdt geen water tegen.;sloten § Een sloot voert juist water af.|Een groot deel van Nederland ligt onder zeeniveau.',
 '2|A|aarde|Hoe heet het maken van nieuwe dingen van oud materiaal?|recyclen|recycling;hergebruik|verbranden § Bij verbranden is het materiaal weg. Iets nieuws maken van oud is recyclen.;weggooien § Bij weggooien maak je niets nieuws.;storten § Storten is afval op een hoop leggen.|Van oud papier maak je nieuw papier.',
 '2|A|aarde|Hoe heet afval dat op straat of in de natuur ligt?|zwerfafval|zwerfvuil|restafval § Restafval gooi je netjes in de bak. Afval dat rondslingert, is zwerfafval.;gft § Gft is groente-, fruit- en tuinafval.;grofvuil § Grofvuil is groot afval, zoals een kast.|Zwerfafval komt vaak in de zee terecht.',
 '4|A|aarde|Hoe heet gesmolten gesteente onder de aardkorst?|magma|het magma|lava § Lava is gesmolten gesteente boven de grond. Onder de korst heet het magma.;basalt;graniet|Boven de grond heet het lava.',
 '4|A|aarde|Hoe heet een economie waarin bijna niets afval wordt?|circulaire economie|circulair;kringloopeconomie|lineaire economie § Lineair is juist maken, gebruiken en weggooien. Zonder afval is circulair.;vrije markt;planeconomie|Grondstoffen gaan steeds opnieuw rond.',
 '4|A|aarde|Welk gesteente ontstaat uit samengeperste lagen zand of schelpen?|sedimentgesteente|sediment|stollingsgesteente § Stollingsgesteente ontstaat uit afgekoelde lava of magma. Samengeperste lagen geven sedimentgesteente.;metamorf gesteente;lava|Zandsteen en kalksteen zijn sedimentgesteenten.',
 '4|A|aarde|Hoe heet de oppervlakte aarde die nodig is voor wat iemand gebruikt?|ecologische voetafdruk|voetafdruk|ecosysteem § Een ecosysteem is een gebied met alles wat er leeft. Wat jij gebruikt is je ecologische voetafdruk.;biodiversiteit;klimaatzone|Nederlanders hebben een grote voetafdruk.',
 '2|A|heelal|In hoeveel dagen draait de aarde om de zon?|365|365 dagen;een jaar;1 jaar|24 § In 24 uur draait de aarde om haar eigen as. Om de zon duurt 365 dagen.;30 § Dertig dagen is ongeveer één maand.;100 § Honderd dagen is te kort. Het duurt een heel jaar.|Een jaar duurt ongeveer 365 dagen.',
 '2|A|heelal|Wat is de zon: een ster of een planeet?|ster|een ster|planeet § Een planeet geeft zelf geen licht. De zon wel, dus de zon is een ster.;maan § Een maan draait om een planeet.;komeet § Een komeet is een brok ijs en stof.|De zon is een ster.',
 '2|A|heelal|Hoeveel planeten heeft ons zonnestelsel?|8|acht|9 § Pluto telde vroeger mee, maar is sinds 2006 een dwergplaneet. Het zijn er acht.;7 § Zeven is één te weinig. Er zijn er acht.;12 § Twaalf is te veel. Ons zonnestelsel heeft acht planeten.|Er zijn acht planeten.',
 '2|A|heelal|Welke planeet heeft een enorme storm, de Grote Rode Vlek?|Jupiter|jupiter|Saturnus § Saturnus is de tweede. Jupiter is de grootste planeet.;Aarde § Op de aarde is geen Grote Rode Vlek.;Mars § Mars is rood, maar de vlek zit op Jupiter.|Jupiter is een gasreus.',
 '4|A|heelal|Hoe heet ons sterrenstelsel?|Melkweg|de Melkweg;melkwegstelsel|Andromeda;zonnestelsel § Het zonnestelsel is alleen de zon met haar planeten. Het sterrenstelsel heet de Melkweg.;Orion|De zon is een van de miljarden sterren in de Melkweg.',
 '4|A|heelal|Hoe heet de afstand die licht in een jaar aflegt?|lichtjaar|een lichtjaar|lichtseconde § Een lichtseconde is wat licht in één seconde aflegt. In een jaar: lichtjaar.;parsec;kilometer|Sterren staan lichtjaren ver weg.',
 '4|A|heelal|Hoe heet het proces waarmee de zon energie maakt?|kernfusie|fusie|kernsplijting § Kernsplijting gebeurt in een kerncentrale. De zon smelt kernen samen: kernfusie.;verbranding;fotosynthese|Waterstof wordt helium.',
 '4|A|heelal|Hoeveel minuten doet zonlicht ongeveer over de reis naar de aarde?|8|8 minuten;acht|1 § Licht is snel, maar de zon is ver weg. Het duurt ongeveer 8 minuten.;60;24|De zon staat 150 miljoen km weg.',
 '2|T|onderzoek|Waarmee meet je hoeveel kilo jij weegt?|weegschaal|een weegschaal|liniaal § Met een liniaal meet je lengte.;thermometer § Met een thermometer meet je temperatuur.;maatbeker § Met een maatbeker meet je hoeveel vloeistof. Hoe zwaar iets is, meet een weegschaal.|Een weegschaal meet de massa.',
 '2|T|onderzoek|Hoeveel dingen verander je in een eerlijke proef?|1|één;een;1 ding|2 § Bij twee dingen tegelijk weet je niet welke het verschil maakte. Verander er maar één.;3 § Met drie veranderingen is de proef niet eerlijk meer.;alles § Verander je alles, dan kun je niets vergelijken.|Je verandert maar één ding.',
 '2|T|onderzoek|Wat schrijf je op als antwoord op je onderzoeksvraag?|conclusie|de conclusie|verwachting § Je verwachting schrijf je vooraf op. Het antwoord achteraf is de conclusie.;meting § Een meting is een getal dat je opschrijft.;vraag § De vraag stel je aan het begin.|In de conclusie geef je antwoord op de vraag.',
 '2|T|onderzoek|Water kookt bij 100 graden. Dat kun je nameten. Hoe heet zoiets?|feit|een feit|mening § Een mening is wat iemand vindt. Iets wat je kunt nameten of opzoeken, is een feit.;verwachting § Een verwachting is wat je vooraf denkt.;conclusie § Een conclusie trek je na je eigen proef.|Een feit klopt voor iedereen. Een mening kan per persoon verschillen.',
 '4|T|onderzoek|Hoe heet een onderzoek waarbij je veel mensen dezelfde vragen laat beantwoorden?|enquête|vragenlijst;enquete|interview § Bij een interview praat je met één persoon. Veel mensen dezelfde vragen laten invullen is een enquête.;proef § Bij een proef meet je zelf iets.;waarneming|Met een enquête verzamel je snel de mening of ervaring van veel mensen.',
 '4|T|onderzoek|Hoe heet de variabele die je zelf verandert?|onafhankelijke variabele|onafhankelijke;de onafhankelijke variabele|afhankelijke variabele § De afhankelijke variabele meet je. Wat je zelf verandert, is de onafhankelijke.;controlevariabele;constante|De afhankelijke variabele meet je.',
 '4|T|onderzoek|Hoe heet de variabele die je meet?|afhankelijke variabele|afhankelijke;de afhankelijke variabele|onafhankelijke variabele § De onafhankelijke variabele verander je zelf. Wat je meet, is de afhankelijke.;controlevariabele;constante|Die verandert door wat jij verandert.',
 '4|T|onderzoek|Hoe heet een meting die ver afwijkt van alle andere metingen?|uitschieter|een uitschieter;afwijker;meetfout|gemiddelde § Het gemiddelde reken je uit met alle metingen. Een meting die ver afwijkt, heet een uitschieter.;conclusie;hypothese|Bij een uitschieter meet je opnieuw om te zien of er iets fout ging.',
 '2|T|ontwerp|Hoe heet een eerste proefversie van een ontwerp?|prototype|een prototype|ontwerp § Een ontwerp is het idee. De eerste proefversie heet een prototype.;tekening § Een tekening is plat. Een prototype kun je testen.;product § Een product is af. Een prototype nog niet.|Met een prototype test je je idee.',
 '2|T|ontwerp|Welke vorm maakt een brug extra stevig?|driehoek|driehoeken;een driehoek|vierkant § Een vierkant kan scheef duwen. Een driehoek houdt zijn vorm.;cirkel § Een rond frame is minder stevig in een brug.;rechthoek § Een rechthoek wordt scheef als je erop duwt.|Een driehoek vervormt niet makkelijk.',
 '2|T|ontwerp|Wat doe je na het testen van een ontwerp?|verbeteren|het verbeteren;verbeteren van het ontwerp|weggooien § Weggooien leert je niets. Na het testen ga je verbeteren.;verkopen § Eerst verbeter je wat niet goed werkte.;niets § Na de test weet je wat beter kan.|Na testen verbeter je.',
 '2|T|ontwerp|Hoe heet de lijst met waar je ontwerp aan moet voldoen?|programma van eisen|eisen;eisenlijst|bouwtekening § Een bouwtekening laat zien hoe je bouwt.;handleiding § Een handleiding legt uit hoe je iets gebruikt. De eisen staan in het programma van eisen.;planning § Een planning zegt wanneer je iets doet.|Bijvoorbeeld: de brug moet 1 kg dragen.',
 '4|T|ontwerp|Hoe heet het afstemmen van een ontwerp op het menselijk lichaam?|ergonomie|ergonomisch|economie § Economie gaat over geld en handel. Passen bij je lichaam heet ergonomie.;ecologie;esthetiek|Een goede stoel past bij je rug.',
 '4|T|ontwerp|Hoe heet een kleine nagebouwde versie van een gebouw?|schaalmodel|een schaalmodel;maquette|prototype § Een prototype is een werkende proefversie. Een klein nagebouwd gebouw is een schaalmodel.;bouwtekening;plattegrond|Een schaalmodel van 1 : 100.',
 '4|T|ontwerp|Hoe heet een ontwerp waarvan je onderdelen los kunt vervangen?|modulair|modulair ontwerp;een modulair ontwerp|circulair § Circulair gaat over hergebruik van grondstoffen. Losse, vervangbare onderdelen: modulair.;digitaal;compact|Een losse accu kun je vervangen.',
 '4|T|ontwerp|Hoe heet een tekening met maten waarmee iemand iets kan maken?|technische tekening|een technische tekening;werktekening|schets § Een schets is snel en zonder maten. Met precieze maten: technische tekening.;schilderij;plattegrond|Met maten kan iedereen hetzelfde bouwen.',
 '2|T|techniek|Wat brengt bij een fiets het trappen naar het wiel?|ketting|de ketting|bel § Met de bel waarschuw je anderen.;zadel § Op het zadel zit je.;stuur § Met het stuur stuur je. De ketting brengt de beweging naar het wiel.|De ketting loopt over tandwielen.',
 '2|T|techniek|Hoe heet een stappenplan voor een computer?|algoritme|een algoritme|programma § Een programma bevat algoritmes, maar het stappenplan zelf heet een algoritme.;robot § Een robot is een machine.;sensor § Een sensor neemt iets waar.|Een recept is ook een soort algoritme.',
 '2|T|techniek|Wat neemt iets waar, zoals licht of beweging?|sensor|een sensor|motor § Een motor maakt beweging. Waarnemen doet een sensor.;lamp § Een lamp geeft licht.;batterij § Een batterij geeft stroom.|Een bewegingssensor zet de lamp aan.',
 '2|T|techniek|Hoe heten wielen met tanden die elkaar laten draaien?|tandwielen|tandwiel|katrollen § Een katrol is een wiel met een touw. Wielen met tanden zijn tandwielen.;wielen § Gewone wielen hebben geen tanden.;assen § Een as is de staaf waar een wiel om draait.|Tandwielen brengen draaiing over.',
 '4|T|techniek|Welk apparaat regelt de verwarming op de goede temperatuur?|thermostaat|de thermostaat|thermometer § Een thermometer meet alleen. De thermostaat zet de verwarming ook aan of uit.;sensor;radiator|Meten, vergelijken en bijsturen.',
 '4|T|techniek|Hoe heet het als de uitvoer gemeten wordt om het systeem bij te sturen?|terugkoppeling|feedback|invoer;verwerking;uitvoer § De uitvoer is wat het systeem doet. Meten en bijsturen heet terugkoppeling.|Een cruisecontrol gebruikt terugkoppeling.',
 '4|T|techniek|Welk apparaat verandert de spanning van wisselstroom?|transformator|een transformator|dynamo § Een dynamo maakt stroom uit beweging. Spanning veranderen doet een transformator.;accu;zekering|Een oplader zet 230 V om naar een lage spanning.',
 '4|T|techniek|Met welke twee cijfers werkt een computer?|0 en 1|1 en 0;nul en een;nul en één|1 en 2;0 en 9 § Wij rekenen met 0 tot en met 9. Een computer gebruikt alleen 0 en 1.;1 en 10|Binair: stroom uit of aan.'
].map(invulRegel);

// materiaal voor een leerdoel op niveau n: eigen band en de band eronder (zoals vragenVoor)
const voorBand = (lijst,dom,sub,n) => { const b=band(n); return lijst.filter(x=>x.dom===dom&&x.sub===sub&&(x.b===b||x.b===b-1)) };

// Niveaus binnen een band laten verschillen (ronde 23).
// Elke band dekt meerdere niveaus (band 2 = groep 5, 6 en 6 verder). De vragen van een onderdeel
// worden per band op leeslast gesorteerd (aantal woorden, lange woorden tellen dubbel) en in
// gelijke stukken over de niveaus van de band verdeeld: het lichtste stuk hoort bij het laagste niveau.
// Een leerdoel op niveau n kiest vooral uit zijn eigen stuk, minder uit de rest van de band
// en de band eronder. Zo zijn groep 5, 6 en 6 verder geen kopie meer van elkaar.
const BAND_NIV = {1:[1,2],2:[3,4,5],3:[6,7,8],4:[9,10,11,12]};
const NIV_GEWICHT = {eigen:8, vorig:2, rest:1};
function leeslast(x){
  const t=String((x.vraag||x.l||'')+' '+(x.goed||x.antw||x.r||'')).replace(/<[^>]*>|\{[^}]*\}/g,' ').split(/\s+/).filter(Boolean);
  return t.length + t.filter(w=>w.replace(/[^a-zà-ü]/gi,'').length>=10).length;
}
const _deelKlaar = new WeakSet();
function nivDelen(lijst){
  if(_deelKlaar.has(lijst)) return; _deelKlaar.add(lijst);
  const groep = {};
  lijst.forEach((x,i)=>{ const k=x.dom+'|'+x.sub+'|'+x.b; (groep[k]=groep[k]||[]).push([leeslast(x),i,x]) });
  for(const k in groep){
    const g=groep[k].sort((a,c)=>a[0]-c[0]||a[1]-c[1]), nv=BAND_NIV[g[0][2].b]||[0];
    g.forEach(([, ,x],j)=>{ x.deel = nv[Math.min(nv.length-1, Math.floor(j*nv.length/g.length))] });
  }
}
// gewogen keuzelijst voor niveau n (elke vraag komt 1 tot 8 keer voor; r.pick blijft werken)
// Checkronde 17-12: vragen van ver onder het niveau (meer dan twee niveaus lager) en van boven het niveau (meer dan één
// niveau hoger) vallen weg, zolang er genoeg verschillende vragen overblijven. Zo is groep 7 (verder) geen kopie van groep 7
// en klas 3 havo/vwo geen kopie van klas 3.
const NIV_MIN = 8;
function nivPool(lijst, basis, n, min=NIV_MIN){
  nivDelen(lijst);
  // te weinig in het venster? Dan het venster eerst naar beneden en daarna naar boven verbreden, niet meteen de hele bank
  // groep 3 (niveau 1) kijkt niet omhoog naar het stuk van groep 4: anders krijgt groep 4 vooral dezelfde vragen (panel 28-12)
  let onder=n-2, boven=n===1?1:n+1, bron=basis.filter(x=>x.deel>=onder&&x.deel<=boven);
  while(new Set(bron).size<min && (onder>0||boven<13)){ if(onder>0) onder--; else boven++; bron=basis.filter(x=>x.deel>=onder&&x.deel<=boven) }
  const uit=[];
  for(const x of bron){
    const w = x.deel===n ? NIV_GEWICHT.eigen : x.deel===n-1 ? NIV_GEWICHT.vorig : NIV_GEWICHT.rest;
    for(let i=0;i<w;i++) uit.push(x);
  }
  return uit;
}
// koppelen: vier paren, vooral uit het eigen stuk van het niveau (zelfde verdeling als nivPool)
function koppelKies(kp, n, r){
  const pool = nivPool(KOPPEL, kp, n, 4), uit=[];
  for(let i=0;i<200&&uit.length<4;i++){ const x=r.pick(pool); if(!uit.includes(x)) uit.push(x) }
  return r.shuffle(uit);
}
