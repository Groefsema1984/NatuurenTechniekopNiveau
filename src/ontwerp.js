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
    opdracht: 'Maak een brug van papier tussen twee stapels boeken. De stapels staan 20 centimeter uit elkaar. Een speelgoedauto moet eroverheen kunnen.',
    spullen: 'Papier, plakband, twee stapels boeken, een speelgoedauto, een liniaal.',
    vragen: [
      { vorm: 'mc', v: 'Wat is het probleem dat je ontwerp moet oplossen?', o: [['Een auto moet over een gat van 20 cm kunnen', 1], ['Je moet een zo mooi mogelijke tekening maken', 0, 'Mooi mag, maar het gaat erom dat de auto over het gat kan.'], ['Je moet zo veel mogelijk papier gebruiken', 0, 'Hoeveel papier je gebruikt, is niet het probleem. De auto moet over het gat.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen voor deze brug? Kies er 3.', o: [['De brug is minstens 20 cm lang', 1, 'Het gat is 20 cm, dus de brug moet minstens zo lang zijn.'], ['De brug draagt de speelgoedauto', 1, 'Dat is juist waar het om gaat: de auto moet eroverheen.'], ['De brug is rood', 0, 'De kleur staat niet in de opdracht. Dat is geen eis.'], ['Je maakt de brug van papier', 1, 'De opdracht zegt: een brug van papier. Dat is een eis.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest tussen drie ideeën. Tik de stappen aan in de goede volgorde.', o: ['Lees de eisen nog eens', 'Kijk bij elk idee of het aan de eisen voldoet', 'Kies het idee dat het best past'] },
      { vorm: 'mc', v: 'Je test twee bruggen. Wat is een eerlijke test?', o: [['Elke brug met dezelfde auto en hetzelfde gat', 1], ['De ene auto hard duwen en de andere zacht', 0, 'Dan verander je twee dingen tegelijk. Test elke brug op dezelfde manier.'], ['Alleen de brug testen die je het mooist vindt', 0, 'Dan weet je niet of de andere brug misschien sterker is.']] },
      { vorm: 'meer', v: 'De brug zakt in het midden door. Welke verbeteringen kunnen helpen? Kies er 2.', o: [['Het papier vouwen als een harmonica', 1, 'Gevouwen papier buigt veel minder door dan plat papier.'], ['De zijkanten omhoog vouwen tot randen', 1, 'Randen maken de brug stijver, net als bij een goot.'], ['Het papier eerst nat maken', 0, 'Nat papier wordt slap en scheurt sneller.'], ['De brug korter maken dan 20 cm', 0, 'Dan haalt de brug de overkant niet meer. Dat is een eis.']] }
    ] },
  { id: 'bootje', b: 2, titel: 'Een bootje van folie', ic: '⛵',
    opdracht: 'Maak een bootje van één vel aluminiumfolie van 20 bij 20 centimeter. Het bootje draagt zo veel mogelijk knikkers zonder te zinken.',
    spullen: 'Aluminiumfolie, een bak water, knikkers, een liniaal.',
    vragen: [
      { vorm: 'mc', v: 'Wanneer is je bootje goed gelukt?', o: [['Als het veel knikkers draagt en blijft drijven', 1], ['Als het lijkt op een echte boot met zeil', 0, 'Hoe het eruitziet, is niet de opdracht. Het moet veel knikkers dragen.'], ['Als het in één minuut klaar is', 0, 'Snel klaar zijn is geen doel van deze opdracht.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen voor het bootje? Kies er 2.', o: [['Je gebruikt één vel folie van 20 bij 20 cm', 1, 'Dat staat in de opdracht, dus het is een eis.'], ['Het bootje blijft drijven met knikkers erin', 1, 'Dat is het doel van het ontwerp.'], ['Het bootje heeft een zeil', 0, 'Een zeil staat niet in de opdracht.'], ['Het bootje is zo zwaar mogelijk', 0, 'Zwaar helpt niet. Dan zakt het bootje juist dieper.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest de vorm van je bootje. Tik de stappen aan in de goede volgorde.', o: ['Lees de eisen nog eens', 'Kijk bij elke schets hoe breed de bodem en hoe hoog de randen zijn', 'Kies de vorm die het meeste water opzij kan duwen'] },
      { vorm: 'mc', v: 'Bij je test rollen alle knikkers naar één kant en het bootje kantelt. Wat verander je?', o: [['Je legt de knikkers verspreid over de bodem', 1], ['Je gebruikt voortaan grotere knikkers', 0, 'Grotere knikkers zijn zwaarder. Het kantelen komt doordat ze aan één kant liggen.'], ['Je doet minder water in de bak', 0, 'De hoeveelheid water in de bak maakt voor het kantelen niet uit.']] },
      { vorm: 'meer', v: 'Je bootje zinkt al bij 10 knikkers. Welke verbeteringen kunnen helpen? Kies er 2.', o: [['De bodem breder maken', 1, 'Een bredere bodem duwt meer water opzij, dus het bootje draagt meer.'], ['De randen een stukje hoger maken', 1, 'Met hogere randen kan het bootje dieper zakken voordat er water in loopt.'], ['Een gaatje in de bodem prikken', 0, 'Door een gaatje loopt water naar binnen en zinkt het bootje sneller.'], ['De folie dubbelvouwen tot een kleiner bootje', 0, 'Een kleiner bootje duwt minder water opzij en draagt minder.']] }
    ] },
  { id: 'ei', b: 3, titel: 'Een ei dat een val overleeft', ic: '🥚',
    opdracht: 'Ontwerp een verpakking waarmee een rauw ei een val van 2 meter heel overleeft. Je mag alleen papier, rietjes, plakband en elastiekjes gebruiken.',
    spullen: 'Rauwe eieren, papier, rietjes, plakband, elastiekjes, een vuilniszak om op te vangen. Een volwassene laat het ei vallen.',
    vragen: [
      { vorm: 'mc', v: 'Wat moet je ontwerp vooral doen?', o: [['De klap opvangen zodat het ei heel blijft', 1], ['Het ei zo snel mogelijk laten vallen', 0, 'Snel vallen maakt de klap juist harder.'], ['Het ei de hele tijd warm houden', 0, 'Warmte speelt geen rol. Het gaat om de klap op de grond.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen? Kies er 2.', o: [['Het ei blijft heel na een val van 2 meter', 1, 'Dat is het doel van de opdracht.'], ['Je gebruikt alleen de genoemde materialen', 1, 'De opdracht noemt welke materialen mogen. Dat is een eis.'], ['De verpakking is van glas', 0, 'Glas staat niet in de lijst met materialen, en het breekt zelf.'], ['Je mag een gekookt ei gebruiken', 0, 'De opdracht zegt: een rauw ei.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest tussen je ideeën. Tik de stappen aan in de goede volgorde.', o: ['Lees de eisen nog eens', 'Bedenk bij elk idee hoe het de klap opvangt', 'Kies het idee dat het ei het best beschermt'] },
      { vorm: 'mc', v: 'Waarom test je je ontwerp een paar keer, steeds met een nieuw ei?', o: [['Eén keer kan toevallig goed of fout gaan', 1], ['Zo heb je meer eieren nodig voor de proef', 0, 'Dat is geen reden. Je herhaalt om toeval uit te sluiten.'], ['Eieren worden sterker als ze vaker vallen', 0, 'Een ei wordt niet sterker door te vallen.']] },
      { vorm: 'meer', v: 'Het ei breekt als de verpakking op een hoek valt. Wat kan helpen? Kies er 2.', o: [['Aan alle kanten iets veerkrachtigs maken', 1, 'Dan wordt de klap opgevangen, op welke kant hij ook valt.'], ['Een parachute van papier, zodat hij trager valt', 1, 'Trager vallen betekent een kleinere klap.'], ['De verpakking kleiner en harder maken', 0, 'Hard en klein vangt de klap juist minder op.'], ['Het ei van een grotere hoogte laten vallen', 0, 'Dat maakt de klap groter en is geen verbetering.']] }
    ] },
  { id: 'filter', b: 4, titel: 'Een waterfilter uit een fles', ic: '💧',
    opdracht: 'Ontwerp een filter van een plastic fles waarmee je modderig water helderder maakt. Drink het water nooit op: een filter haalt geen bacteriën weg.',
    spullen: 'Een plastic fles zonder bodem, watten of een stukje doek, fijn zand, grind, modderig water, twee glazen. Laat een volwassene de bodem van de fles afsnijden.',
    vragen: [
      { vorm: 'mc', v: 'Welk probleem lost je filter op?', o: [['Het haalt zand en vuil uit modderig water', 1], ['Het maakt water veilig om te drinken', 0, 'Nee: bacteriën gaan er gewoon doorheen. Je maakt het water alleen helderder.'], ['Het maakt modderig water snel warmer', 0, 'Een filter verandert de temperatuur niet. Het houdt vuil tegen.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen voor je filter? Kies er 2.', o: [['Het water is na het filter helderder', 1, 'Dat is het doel van het ontwerp.'], ['Je gebruikt een plastic fles als buis', 1, 'Dat staat in de opdracht, dus het is een eis.'], ['Het water is daarna veilig om te drinken', 0, 'Dat kan dit filter niet. Het water blijft ondrinkbaar.'], ['Het filter is gemaakt van glas', 0, 'De opdracht zegt: een plastic fles.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest hoe je de lagen in de fles legt. Tik ze aan van boven naar beneden.', o: ['grind', 'fijn zand', 'watten'], na: 'Het grove grind bovenin houdt de grote stukken tegen. Het fijne zand vangt kleine deeltjes. De watten onderin houden het zand vast.' },
      { vorm: 'mc', v: 'Je wilt weten of een dikkere zandlaag beter filtert. Wat houd je gelijk?', o: [['De hoeveelheid en soort modderwater', 1], ['De dikte van de laag fijn zand', 0, 'Dat is juist wat je verandert. Al het andere houd je gelijk.'], ['Niets, je verandert alles tegelijk', 0, 'Dan weet je niet waardoor het verschil komt. Verander maar één ding.']] },
      { vorm: 'meer', v: 'Het gefilterde water is nog troebel. Wat kan helpen? Kies er 2.', o: [['Een dikkere laag fijn zand', 1, 'Een dikkere zandlaag houdt meer kleine deeltjes tegen.'], ['Het water nog een keer door het filter laten lopen', 1, 'Bij de tweede keer blijft er nog meer vuil achter.'], ['De watten onderin weglaten', 0, 'Zonder watten spoelt het zand mee naar beneden.'], ['Er meer modder in doen', 0, 'Dan wordt het water juist troebeler.']] }
    ] },
  // ===== grote ronde 22-12: van 4 naar 12 opdrachten, 4 per band (groep 5-6, groep 7-8, klas 1-3) =====
  { id: 'kas', b: 2, titel: 'Een minikas voor zaadjes', ic: '🌱',
    opdracht: 'Maak een minikas voor tuinkers. In de kas groeit de tuinkers hoger dan zonder kas. Gebruik een plastic bakje of fles.',
    spullen: 'Tuinkerszaadjes, watten, water en twee schoteltjes. Een doorzichtig bakje of een fles zonder bodem, en een liniaal. Laat een volwassene de bodem van de fles afknippen.',
    vragen: [
      { vorm: 'mc', v: 'Wat moet je minikas doen?', o: [['Tuinkers hoger laten groeien', 1], ['Zaadjes in het donker bewaren', 0, 'In het donker groeien kiemplantjes slap en geel. Een kas laat juist licht door.'], ['Zo veel mogelijk water erin gieten', 0, 'Te veel water laat zaadjes rotten. De watten moeten vochtig zijn, niet nat.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen voor je minikas? Kies er 2.', o: [['De kas laat licht door', 1, 'Planten hebben licht nodig. Daarom is een kas doorzichtig.'], ['De kas houdt warmte en vocht vast', 1, 'Daardoor ontkiemen de zaadjes sneller.'], ['De kas is van karton', 0, 'Karton laat geen licht door. Dat past niet bij een kas.'], ['De kas heeft een kleurtje', 0, 'De kleur staat niet in de opdracht. Dat is geen eis.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je zet je proef op. Tik de stappen aan in de goede volgorde.', o: ['Leg op twee schoteltjes zaadjes op vochtige watten', 'Zet de kas over één schoteltje', 'Kijk na vijf dagen en meet de kiemplantjes'] },
      { vorm: 'mc', v: 'Hoe test je eerlijk of je kas helpt?', o: [['Eén met en één zonder kas, verder alles gelijk', 1], ['De kas in de zon en het andere schoteltje in de kast', 0, 'Dan verander je ook het licht. Je weet dan niet of de kas het verschil maakt.'], ['Alleen het schoteltje met de kas bekijken', 0, 'Zonder vergelijking weet je niet of de kas helpt.']] },
      { vorm: 'meer', v: 'Binnen in je kas gaan de zaadjes schimmelen. Wat kan helpen? Kies er 2.', o: [['Een paar gaatjes in de kas prikken voor frisse lucht', 1, 'Met wat frisse lucht wordt het minder benauwd en vochtig.'], ['Minder water op de watten doen', 1, 'Schimmel groeit snel als het heel nat is.'], ['De kas in een donkere kast zetten', 0, 'Zonder licht groeien de kiemplantjes slecht.'], ['Meer zaadjes op een hoopje leggen', 0, 'Op een hoopje schimmelen zaadjes juist sneller.']] }
    ] },
  { id: 'doos', b: 2, titel: 'Een waterdichte doos', ic: '📦',
    opdracht: 'Ontwerp een doosje. Een briefje erin moet droog blijven. Je giet er een minuut lang water over.',
    spullen: 'Een klein doosje of bakje, plasticfolie en aluminiumfolie. Plakband, elastiekjes en een papieren briefje. Een beker water en een bak.',
    vragen: [
      { vorm: 'mc', v: 'Wanneer is je ontwerp gelukt?', o: [['Als het briefje droog blijft', 1], ['Als de doos zo groot mogelijk is', 0, 'De grootte is niet het doel. Het briefje moet droog blijven.'], ['Als de doos er mooi uitziet', 0, 'Mooi mag. Maar er mag geen water bij het briefje komen.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen? Kies er 2.', o: [['Het briefje blijft droog', 1, 'Dat is het doel van het ontwerp.'], ['Er gaat een minuut lang water overheen', 1, 'Zo staat het in de opdracht. Daarmee test je het.'], ['De doos drijft op het water', 0, 'Drijven staat niet in de opdracht. Je giet er water over.'], ['De doos is van ijzer', 0, 'IJzer staat niet bij de spullen. Dat is geen eis.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest welk materiaal je gebruikt. Tik de stappen aan in de goede volgorde.', o: ['Lees de eisen nog eens', 'Test van elk materiaal of water erdoorheen gaat', 'Kies het materiaal dat geen water doorlaat'] },
      { vorm: 'mc', v: 'Waar komt bij een doos het water meestal binnen?', o: [['Bij de naden en de randen', 1], ['Midden door de plasticfolie', 0, 'Plasticfolie laat geen water door. Water vindt de kieren bij de naden.'], ['Door het briefje zelf', 0, 'Het briefje zit binnenin. Het water moet eerst door de doos heen.']] },
      { vorm: 'meer', v: 'Bij de test is het briefje nat aan één kant. Wat kan helpen? Kies er 2.', o: [['De naden dubbel afplakken', 1, 'Bij de naden komt het water het snelst binnen.'], ['De doos eerst in plasticfolie wikkelen en dan dichtbinden', 1, 'Een laag zonder naden aan de bovenkant houdt water buiten.'], ['Gaatjes in de bodem prikken zodat het water wegloopt', 0, 'Door gaatjes komt het water juist naar binnen.'], ['Het briefje groter maken', 0, 'Een groter briefje wordt niet minder nat.']] }
    ] },
  { id: 'windmolen', b: 3, titel: 'Een windmolen die iets optilt', ic: '🌬️',
    opdracht: 'Ontwerp een windmolen die een theezakje 30 centimeter omhoog trekt. De wind komt van een föhn of ventilator.',
    spullen: 'Karton, een rietje, een satéprikker, plakband en garen. Een theezakje, een liniaal en een ventilator of föhn op koude stand. Knip eerst de punt van de satéprikker af.',
    vragen: [
      { vorm: 'mc', v: 'Wat moet je windmolen kunnen?', o: [['Met wind een theezakje 30 cm omhoog trekken', 1], ['Zo snel mogelijk draaien, ook zonder dat er iets aan zit', 0, 'Snel draaien zonder last is niet de opdracht. Hij moet iets optillen.'], ['Elektriciteit maken voor een lampje', 0, 'Dat is een andere opdracht. Deze molen trekt een theezakje omhoog.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen? Kies er 2.', o: [['Het garen wordt om de as opgerold', 1, 'Zo trekt de draaiende as het theezakje omhoog.'], ['Het theezakje komt 30 cm omhoog', 1, 'Dat staat in de opdracht en kun je meten.'], ['De molen is zo hoog als een echte molen', 0, 'Dat kan niet en staat niet in de opdracht.'], ['De wieken zijn van metaal', 0, 'De spullen zijn karton en plakband. Metaal is geen eis.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je bouwt je molen. Tik de stappen aan in de goede volgorde.', o: ['Maak de wieken vast aan de as', 'Zet de molen voor de ventilator', 'Meet hoe hoog het theezakje komt'] },
      { vorm: 'mc', v: 'Je wilt weten welk aantal wieken het best werkt. Wat houd je gelijk?', o: [['De afstand en de stand van de ventilator', 1], ['Het aantal wieken', 0, 'Dat is juist wat je verandert. De rest houd je gelijk.'], ['Niets, je probeert gewoon alles door elkaar', 0, 'Dan weet je niet waardoor het beter of slechter gaat.']] },
      { vorm: 'meer', v: 'De wieken draaien, maar het theezakje komt niet omhoog. Wat kan helpen? Kies er 2.', o: [['Grotere wieken maken', 1, 'Grotere wieken vangen meer wind en geven meer kracht.'], ['Het rietje minder strak om de as, zodat hij makkelijker draait', 1, 'Minder wrijving betekent dat er meer kracht overblijft voor het optillen.'], ['Een zwaarder theezakje nemen', 0, 'Dan heb je juist meer kracht nodig.'], ['De ventilator verder weg zetten', 0, 'Dan krijgt de molen minder wind en minder kracht.']] }
    ] },
  { id: 'alarm', b: 3, titel: 'Een deuralarm met een stroomkring', ic: '🚨',
    opdracht: 'Ontwerp een alarm voor een deur of doos. Gaat hij open, dan gaat er een lampje of zoemer aan.',
    spullen: 'Een batterij van 4,5 volt, een lampje of zoemer en snoertjes. Die krijg je uit een bouwdoos of van school. Aluminiumfolie, paperclips, karton en plakband. Gebruik nooit het stopcontact. Verbind de polen van de batterij nooit direct met folie: dan wordt alles heet. Haal de batterij los als je klaar bent.',
    vragen: [
      { vorm: 'mc', v: 'Wat moet je alarm doen?', o: [['Een lampje of zoemer aanzetten als de deur opengaat', 1], ['Het lampje de hele tijd laten branden, ook bij een dichte deur', 0, 'Dan zie je niet of iemand de deur opendoet. Het moet pas aangaan bij openen.'], ['De deur op slot doen', 0, 'Een alarm waarschuwt alleen. Het doet de deur niet op slot.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen? Kies er 2.', o: [['Bij een dichte deur is de kring open', 1, 'Dan brandt er niets zolang de deur dicht is.'], ['Bij een open deur is de kring gesloten', 1, 'Dan loopt er stroom en gaat het alarm af.'], ['Het alarm werkt op het stopcontact', 0, 'Het stopcontact is gevaarlijk. Gebruik alleen de batterij.'], ['Het lampje is groen', 0, 'De kleur van het lampje is geen eis.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je maakt de schakelaar. Tik de stappen aan in de goede volgorde.', o: ['Maak twee contactjes van folie die elkaar kunnen raken', 'Zet ze in de kring en test of het lampje brandt als ze raken', 'Maak de contactjes vast bij de deur'] },
      { vorm: 'mc', v: 'Bij je test brandt het lampje niet, ook niet bij een open deur. Wat kijk je eerst na?', o: [['Of er ergens een snoertje los zit', 1], ['Of de deur wel groot genoeg is', 0, 'De deur maakt niet uit. Stroom loopt alleen in een gesloten kring.'], ['Of het lampje de goede kleur heeft', 0, 'De kleur maakt niet uit. Kijk of de kring overal dicht is.']] },
      { vorm: 'meer', v: 'Het alarm gaat soms vanzelf af. Wat kan helpen? Kies er 2.', o: [['De contactjes verder uit elkaar zetten bij een dichte deur', 1, 'Dan raken ze elkaar niet per ongeluk.'], ['De snoertjes goed vastplakken zodat ze niet schuiven', 1, 'Losse snoertjes kunnen de kring per ongeluk sluiten.'], ['Een tweede batterij erbij zetten', 0, 'Meer spanning maakt het lampje feller, maar lost het vanzelf afgaan niet op.'], ['Het lampje vervangen door een groter lampje', 0, 'Het lampje is niet het probleem. Het gaat om de contactjes.']] }
    ] },
  { id: 'toren', b: 3, titel: 'Een toren van spaghetti', ic: '🗼',
    opdracht: 'Bouw een zo hoog mogelijke toren van 20 droge spaghettistokjes en plakband. Bovenop moet een marshmallow blijven liggen. De toren staat los op tafel.',
    spullen: '20 stokjes droge spaghetti, een meter plakband, een marshmallow, een meetlint.',
    vragen: [
      { vorm: 'mc', v: 'Wanneer is je toren goed gelukt?', o: [['Als hij hoog is en de marshmallow draagt', 1], ['Als je zo veel mogelijk plakband gebruikt', 0, 'Plakband is een hulpmiddel, geen doel. Het gaat om hoogte en dragen.'], ['Als de toren zo breed mogelijk is', 0, 'Breed helpt soms, maar het doel is hoog bouwen.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen? Kies er 2.', o: [['Je gebruikt hoogstens 20 spaghettistokjes', 1, 'Dat staat in de opdracht.'], ['De marshmallow blijft bovenop liggen', 1, 'Dat is de last die de toren moet dragen.'], ['De toren zit vastgeplakt aan het plafond', 0, 'De opdracht zegt: de toren staat los op tafel.'], ['De spaghetti is gekookt', 0, 'De opdracht zegt droge spaghetti. Gekookt is slap.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je bouwt je toren. Tik de stappen aan in de goede volgorde.', o: ['Maak een stevige brede voet', 'Bouw de toren op met driehoeken', 'Leg de marshmallow erop en meet de hoogte'] },
      { vorm: 'mc', v: 'Waarom bouw je met driehoeken?', o: [['Een driehoek wordt niet scheef', 1], ['Driehoeken zijn mooier dan vierkanten', 0, 'Het gaat niet om mooi. Driehoeken zijn stijver.'], ['Met driehoeken heb je meer spaghetti nodig', 0, 'Dat is juist een nadeel. Het voordeel is dat ze niet scheef worden, zoals een vierkant wel.']] },
      { vorm: 'meer', v: 'Je toren buigt door als de marshmallow erop ligt. Wat kan helpen? Kies er 2.', o: [['Twee stokjes samen plakken waar de toren buigt', 1, 'Twee stokjes samen buigen veel minder door.'], ['Schuine stokjes toevoegen die driehoeken maken', 1, 'Driehoeken maken de toren stijver.'], ['De voet smaller maken', 0, 'Een smalle voet maakt de toren juist wankel.'], ['Een tweede marshmallow erop leggen', 0, 'Dan wordt de last zwaarder en buigt hij nog meer.']] }
    ] },
  { id: 'koelbox', b: 4, titel: 'Een koelbox voor een ijsblokje', ic: '🧊',
    opdracht: 'Ontwerp een koelbox van een beker of doosje waarin een ijsblokje zo lang mogelijk blijft. Vergelijk met een ijsblokje in een gewone beker.',
    spullen: 'Bekers of kleine doosjes, krantenpapier, aluminiumfolie, wol of een oude sok, piepschuim, plakband, ijsblokjes van gelijke grootte, een klok.',
    vragen: [
      { vorm: 'mc', v: 'Wat moet je koelbox tegenhouden?', o: [['Dat warmte van buiten erbij komt', 1], ['Dat kou van het ijsblokje naar buiten lekt', 0, 'Kou is geen stof die lekt. Warmte stroomt van warm naar koud, dus van buiten naar binnen.'], ['Dat het ijsblokje gaat bewegen', 0, 'Bewegen maakt niet uit. Het gaat om warmte die naar binnen komt.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen of meetafspraken? Kies er 2.', o: [['Elk ijsblokje is even groot', 1, 'Anders is de vergelijking niet eerlijk.'], ['Je meet hoe lang het duurt tot het ijs gesmolten is', 1, 'Zo weet je welke koelbox het best isoleert.'], ['De koelbox staat in de zon en de gewone beker in de schaduw', 0, 'Dan verander je twee dingen tegelijk. Zet ze op dezelfde plek.'], ['De koelbox is zo zwaar mogelijk', 0, 'Zwaar is geen eis. Het gaat om isoleren.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je kiest een isolatiemateriaal. Tik de stappen aan in de goede volgorde.', o: ['Bedenk welke materialen veel lucht vasthouden', 'Test ze in gelijke bekers met gelijke ijsblokjes', 'Kies het materiaal waarbij het ijs het langst blijft'] },
      { vorm: 'mc', v: 'Waarom isoleren wol en piepschuim goed?', o: [['Ze houden veel stilstaande lucht vast', 1], ['Ze maken zelf kou, net als een koelkast', 0, 'Wol en piepschuim maken geen kou. Ze remmen alleen de warmtestroom.'], ['Ze zijn zwaar en daardoor dicht', 0, 'Ze zijn juist licht. Dat komt door de lucht erin, en lucht geleidt warmte slecht.']] },
      { vorm: 'meer', v: 'Het ijs in je koelbox smelt bijna net zo snel als in de gewone beker. Wat kan helpen? Kies er 2.', o: [['Een deksel erop, zodat er geen warme lucht binnenkomt', 1, 'Door een open bovenkant stroomt veel warmte naar binnen.'], ['Een dikkere laag isolatie om de beker', 1, 'Hoe dikker de laag, hoe langzamer de warmte erdoorheen gaat.'], ['Een zwarte buitenkant', 0, 'Zwart neemt juist meer warmte van licht op.'], ['Een dunne metalen beker gebruiken', 0, 'Metaal geleidt warmte heel goed. Het ijs smelt dan juist sneller.']] }
    ] },
  { id: 'kraan', b: 4, titel: 'Een hijskraan met een katrol', ic: '🏗️',
    opdracht: 'Ontwerp een hijskraan die een flesje water van 500 gram 30 centimeter optilt. Je moet zo weinig mogelijk kracht nodig hebben.',
    spullen: 'Karton of houten latjes, garen, satéprikkers en plakband. Twee of drie lege klossen of doppen met een gat als katrollen. Een flesje van 500 gram en een bagageweger of veerunster. Heb je die niet? Meet dan hoe ver een elastiekje uitrekt. Knip de punten van de satéprikkers af en houd je voeten weg onder het flesje.',
    vragen: [
      { vorm: 'mc', v: 'Wat wil je met je hijskraan bereiken?', o: [['Optillen met zo weinig mogelijk kracht', 1], ['Het flesje zo snel mogelijk de lucht in trekken', 0, 'Snelheid is niet het doel. Het gaat om zo weinig mogelijk kracht.'], ['Zo veel mogelijk garen gebruiken', 0, 'Garen is een middel. Het doel is minder kracht.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen of metingen? Kies er 2.', o: [['Het flesje komt 30 cm omhoog', 1, 'Dat staat in de opdracht.'], ['Je meet de kracht, bijvoorbeeld met een bagageweger', 1, 'Zo kun je ontwerpen eerlijk vergelijken.'], ['De kraan staat buiten in de wind', 0, 'Wind verstoort je meting. Dat is geen eis.'], ['Het flesje is leeg', 0, 'De opdracht zegt 500 gram. Een leeg flesje is lichter.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je test je kraan. Tik de stappen aan in de goede volgorde.', o: ['Bouw de kraan met een katrol', 'Maak het flesje vast aan het touw', 'Trek het flesje 30 cm omhoog en lees de kracht af'] },
      { vorm: 'mc', v: 'Met een losse katrol heb je ongeveer de helft van de kracht nodig. Wat is het nadeel?', o: [['Je moet twee keer zo veel touw intrekken', 1], ['De katrol maakt het flesje twee keer zo zwaar', 0, 'Het flesje blijft 500 gram. Je verdeelt de kracht over twee stukken touw.'], ['Er is geen nadeel', 0, 'Er is wel een nadeel: je trekt aan een langere lengte touw.']] },
      { vorm: 'meer', v: 'Je hebt nog veel kracht nodig. Wat kan helpen? Kies er 2.', o: [['Meer katrollen gebruiken, zoals bij een takel', 1, 'Hoe meer touwen de last dragen, hoe minder kracht je nodig hebt.'], ['De katrollen beter laten draaien met minder wrijving', 1, 'Wrijving kost extra kracht.'], ['Een dikker en zwaarder touw nemen', 0, 'Een zwaarder touw moet je ook optillen. Dat kost juist meer kracht.'], ['Het flesje voller maken', 0, 'Dan wordt de last zwaarder.']] }
    ] },
  { id: 'zonneoven', b: 4, titel: 'Een zonneoven', ic: '☀️',
    opdracht: 'Ontwerp een zonneoven van een doos. Een bakje water moet in 30 minuten zon zo warm mogelijk worden. Doe het liefst tussen april en september, rond het middaguur.',
    spullen: 'Een schoenendoos of pizzadoos, aluminiumfolie, zwart papier, plasticfolie en plakband. Een donker bakje water en een thermometer. Laat een volwassene de flap in de doos snijden. Pas op: het bakje en de folie kunnen heet worden, dus pak het bakje met een ovenwant. Kijk nooit in de zon of in het licht van de folie.',
    vragen: [
      { vorm: 'mc', v: 'Wat moet je zonneoven doen?', o: [['Zonlicht opvangen en de warmte binnen houden', 1], ['De zon tegenhouden zodat het water koel blijft', 0, 'Dat is het omgekeerde. Een zonneoven vangt juist zonlicht op.'], ['Het water aan de kook brengen met een vlam', 0, 'Er is geen vlam. De warmte komt alleen van de zon.']] },
      { vorm: 'meer', v: 'Welke zinnen zijn eisen of meetafspraken? Kies er 2.', o: [['Je meet de temperatuur van het water na 30 minuten', 1, 'Zo kun je ontwerpen vergelijken.'], ['Je zet een bakje water zonder oven ernaast in de zon', 1, 'Dat is je vergelijking. Zo zie je wat de oven toevoegt.'], ['Je zet de oven in de schaduw', 0, 'Zonder zon werkt een zonneoven niet.'], ['Je kijkt in de zon om te zien of hij schijnt', 0, 'Kijk nooit in de zon. Dat beschadigt je ogen.']] },
      OW_IDEEEN,
      { vorm: 'volg', v: 'Je bouwt je zonneoven. Tik de stappen aan in de goede volgorde.', o: ['Laat een volwassene een flap in het deksel snijden', 'Bekleed de flap met aluminiumfolie', 'Dek de opening af met plasticfolie'] },
      { vorm: 'mc', v: 'Waarom leg je zwart papier op de bodem?', o: [['Zwart maakt van licht warmte', 1], ['Zwart weerkaatst het licht naar buiten', 0, 'Dat doet aluminiumfolie. Zwart neemt het licht juist op.'], ['Zwart houdt het water koel', 0, 'Zwart wordt juist warm in de zon.']] },
      { vorm: 'meer', v: 'Het water wordt bijna niet warmer dan zonder oven. Wat kan helpen? Kies er 2.', o: [['De folieflappen zo zetten dat ze zonlicht naar binnen kaatsen', 1, 'Dan komt er meer licht in de oven.'], ['De plasticfolie goed dichtplakken', 1, 'Dan ontsnapt de warme lucht minder snel.'], ['Een wit bakje in plaats van een donker bakje', 0, 'Wit weerkaatst licht. Een donker bakje wordt warmer.'], ['De oven elke vijf minuten openmaken om te kijken', 0, 'Bij elke keer openen ontsnapt warme lucht.']] }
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
    ${meer && !OW.af ? `<button class="knop" style="margin-top:8px" ${set.length === q.o.filter(o => o[1] === 1).length ? '' : 'disabled'} onclick="owCheck()">Kijk na</button>` : ''}`;
}
function owTeken() { const x = ONTWERPEN.find(o => o.id === OW.id), el = document.getElementById('owVraag'); if (el) el.innerHTML = owVraagHtml(x.vragen[OW.s]); }
function owKies(i) {
  const x = ONTWERPEN.find(o => o.id === OW.id), q = x.vragen[OW.s]; if (OW.af) return;
  if (q.vorm === 'meer') { const set = OW.k || [], n = q.o.filter(o => o[1] === 1).length;   // precies zoveel aan te klikken als er gevraagd wordt (vaste regel 21-12)
    if (!set.includes(i) && set.length >= n) return;
    OW.k = set.includes(i) ? set.filter(j => j !== i) : set.concat(i); owTeken(); return; }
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
