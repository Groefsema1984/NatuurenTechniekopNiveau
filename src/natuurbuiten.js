// ===== Natuur buiten: praktijkopdrachten per natuurgebied, voor ouders en scholen =====
// Kies een natuurgebied en een leeftijd; de opdrachten, de zoekkaart en het natuurdagboek passen zich daaraan aan.
// Anoniem door ontwerp: er wordt alleen een leeftijdsgroep gekozen (geen naam, geen geboortedatum), de app vraagt
// nooit om de locatie, en het natuurdagboek blijft op papier (er wordt niets geüpload). Alleen het gekozen gebied en
// de leeftijdsgroep worden op dit apparaat onthouden, zodat je de volgende keer verder kunt.
// Alle teksten zijn eigen teksten. Bij elk gebied staan links naar de beheerder en naar Waarneming.nl; we nemen
// geen tekst of beelden van die sites over.
// Nieuwe regio's en gebieden toevoegen: zet het gebied in GEBIEDEN en het id in de lijst van zijn regio in REGIOS.

const BUITEN_KEY = 'ntniveau-buiten';
let BUITEN = (()=>{ try{ return JSON.parse(localStorage.getItem(BUITEN_KEY)||'null')||{} }catch(e){ return {} } })();
const buitenBewaar = () => { try{ localStorage.setItem(BUITEN_KEY,JSON.stringify({g:BUITEN.g||'',b:BUITEN.b||0})) }catch(e){} };

// Leeftijdsgroepen: dezelfde vier banden als de vragenbank (zie n0-basis.js).
const LEEFTIJDEN = [
  {b:1, naam:'groep 3 en 4', jaar:'6 tot 8 jaar'},
  {b:2, naam:'groep 5 en 6', jaar:'8 tot 10 jaar'},
  {b:3, naam:'groep 7 en 8', jaar:'10 tot 12 jaar'},
  {b:4, naam:'klas 1 tot en met 3', jaar:'12 tot 15 jaar'}
];
// Seizoen uit de datum van het apparaat (geen locatie nodig).
const SEIZOENEN = [{id:'l',naam:'lente',mnd:[3,4,5]},{id:'z',naam:'zomer',mnd:[6,7,8]},{id:'h',naam:'herfst',mnd:[9,10,11]},{id:'w',naam:'winter',mnd:[12,1,2]}];
const seizoenNu = (d=new Date()) => SEIZOENEN.find(s=>s.mnd.includes(d.getMonth()+1));

// Bronnen: alleen links, geen overgenomen tekst of beelden.
const BRON = {
  sbb:   ['Staatsbosbeheer','https://www.staatsbosbeheer.nl/'],
  pwn:   ['PWN (beheerder van het Noordhollands Duinreservaat)','https://www.pwn.nl/'],
  nm:    ['Natuurmonumenten','https://www.natuurmonumenten.nl/'],
  lnh:   ['Landschap Noord-Holland','https://www.landschapnoordholland.nl/'],
  wrn:   ['Waarneming.nl (zelf soorten op naam brengen en tellen)','https://waarneming.nl/'],
  ivn:   ['IVN Natuureducatie (natuuractiviteiten bij jou in de buurt)','https://www.ivn.nl/'],
  teek:  ['Tekenradar (wat te doen bij een tekenbeet)','https://www.tekenradar.nl/'],
  rws:   ['Rijkswaterstaat Waterinfo (tijden van hoog en laag water)','https://waterinfo.rws.nl/'],
  eco:   ['Ecomare (zeehond op het strand: wat moet je doen?)','https://ecomare.nl/verdiep/blog/zeehond-op-het-strand'],
  ww:    ['Nationaal Park Weerribben-Wieden','https://www.np-weerribbenwieden.nl/'],
  npo:   ['Nationaal Park Oosterschelde','https://www.np-oosterschelde.nl/'],
  dwv:   ['Nationaal Park Dwingelderveld','https://www.nationaalpark-dwingelderveld.nl/'],
  wv:    ['Waddenvereniging (over de Waddenzee en wadlopen met een gids)','https://www.waddenvereniging.nl/'],
  npuh:  ['Nationaal Park Utrechtse Heuvelrug','https://www.np-utrechtseheuvelrug.nl/'],
  npb:   ['Nationaal Park De Biesbosch','https://www.np-debiesbosch.nl/'],
  naf:   ['Nationaal Park De Alde Feanen','https://www.np-aldefeanen.nl/'],
  ifg:   ['It Fryske Gea','https://www.itfryskegea.nl/'],
  ldd:   ['Natuurmonumenten: Loonse en Drunense Duinen','https://www.natuurmonumenten.nl/natuurgebieden/nationaal-park-loonse-en-drunense-duinen'],
  nvdn:  ['Nacht van de Nacht (over het donker en nachtdieren)','https://nachtvandenacht.nl/']
};

// Natuurregio's. Gebieden zonder uitwerking staan er nog niet in; die komen er stap voor stap bij.
const REGIOS = [
  {id:'nh', naam:'Noord-Holland', gebieden:['schoorl','nhd','strand','schermer','ilperveld']},
  {id:'zh', naam:'Zuid-Holland', gebieden:['biesbosch']},
  {id:'ut', naam:'Utrecht', gebieden:['heuvelrug']},
  {id:'fl', naam:'Flevoland', gebieden:['oostvaardersplassen']},
  {id:'gl', naam:'Gelderland', gebieden:['veluwezoom','millingerwaard']},
  {id:'ov', naam:'Overijssel', gebieden:['weerribben']},
  {id:'dr', naam:'Drenthe', gebieden:['dwingelderveld']},
  {id:'gr', naam:'Groningen', gebieden:['waddenkust']},
  {id:'fr', naam:'Friesland', gebieden:['aldefeanen']},
  {id:'ze', naam:'Zeeland', gebieden:['oosterschelde']},
  {id:'nb', naam:'Noord-Brabant', gebieden:['loonsedrunense']},
  {id:'li', naam:'Limburg', gebieden:['pietersberg']}
];

// Zoekkaart: [icoon, wat zoek je, seizoenen (l z h w)]. Algemene dingen die je bijna overal vindt staan in ZOEK_ALGEMEEN.
// Eigen plaatje: er is geen emoji van een mossel tot en met versie 11 (oude iPads).
const MOSSEL_IC='<svg viewBox="0 0 40 24" width="1.2em" height="1em" style="vertical-align:-.15em"><path d="M3 13 C8 3 26 1 37 8 C30 20 12 23 3 13 Z" fill="#1f2a44"/><path d="M5 13 C12 8 25 7 34 9" stroke="#5b6b8c" stroke-width="1.5" fill="none"/></svg>';
const NONNETJE_IC='<svg viewBox="0 0 40 32" width="1.1em" height="1em" style="vertical-align:-.15em"><path d="M20 4 C31 4 37 14 35 22 C33 28 7 28 5 22 C3 14 9 4 20 4 Z" fill="#f2a7b8"/><path d="M20 26 V8 M14 26 L17 8 M26 26 L23 8" stroke="#d97a92" stroke-width="1.4" fill="none"/></svg>';
const ZOEK_ALGEMEEN = [
  ['🕊️','een veer','lzhw'],['🐾','een pootafdruk','lzhw'],['🕸️','een spinnenweb','lzh'],['🐦','een vogel die zingt','lzhw'],
  ['💚','mos op een stam of steen','lzhw'],['🍂','een dood blad','hw'],['🌸','een bloeiende bloem','lz'],['🐞','een kever of lieveheersbeestje','lz'],
  ['🦋','een vlinder','lz'],['🍄','een paddenstoel','h'],['🐌','een slak of slakkenhuisje','lzh'],['☁️','een wolk met een vorm','lzhw'],
  ['🗑️','afval dat je opruimt (met handschoen)','lzhw'],['🌫️','rijp op gras of blad','w'],['🌳','een dode boomstam of tak','lzhw']
];

// Landschap: dezelfde ids en namen als de set "Landschappen van Nederland" in Topo op Niveau
// (RVO Fysisch Geografische Regio's). Een gebied kan in twee landschappen liggen.
const LANDSCHAPPEN = {duinen:'Duinen',zeeklei:'Zeekleigebied',laagveen:'Laagveengebied',rivieren:'Rivierengebied',zand:'Hogere zandgronden',heuvelland:'Heuvelland'};
const landschapTekst = g => (g.landschap||[]).map(l=>LANDSCHAPPEN[l]).filter(Boolean).join(' en ');
const GEBIEDEN = {
  schoorl: {
    naam:'Schoorlse Duinen', landschap:['duinen'], soort:'duinen en bos', plaats:'bij Schoorl en Groet, ten noorden van Alkmaar', beheer:'Staatsbosbeheer', water:false,
    kort:'Het breedste duingebied van Nederland, met de hoogste duinen. Er is kaal stuifzand, heide en veel naaldbos. Het Klimduin bij Schoorl mag je beklimmen.',
    jong:'Hier liggen hele hoge zandheuvels: duinen. Er groeien veel dennenbomen en je mag op het Klimduin klimmen.',
    zoek:[['🌾','helm (stug duingras)','lzhw'],['🌰','een dennenappel','lzhw'],['🌲','een naaldboom','lzhw'],['💜','bloeiende heide','zh'],
      ['🕳️','een konijnenhol','lzhw'],['🐜','een mierenhoop','lz'],['⛰️','kaal stuifzand','lzhw'],['〰️','ribbels in het zand door de wind','lzhw'],['🦌','sporen van een ree','lzhw'],['🐾','sporen in rijp of sneeuw op het zand','w']],
    eigen:[
      {id:'zand', ic:'⛰️', titel:'Zand onder je voeten', stappen:{
        1:['Voel met je hand het zand bovenop het Klimduin. Is het warm of koud? Los of vast?','Voel daarna de grond in het bos.','Wat is het verschil? Vertel het aan elkaar.'],
        2:['Neem een klein beetje zand van het kale duin op een wit papiertje. Leg het daarna terug.','Doe hetzelfde met grond uit het bos.','Vergelijk de kleur, de korrels en hoe nat het is.','Waarom is de bosgrond donkerder? Bedenk samen een antwoord.'],
        3:['Vergelijk kaal duinzand met bosgrond: kleur, korrels, geur en vocht.','De bosgrond is donkerder door humus: half vergane naalden en blaadjes.','Zoek een plek waar je de grond van opzij ziet, bijvoorbeeld langs een pad. Zie je lagen?'],
        4:['Zoek langs een pad een plek waar je de grond van opzij ziet. Graaf niet zelf.','Teken de lagen die je ziet en geef ze een naam: humus, lichter zand, donkerder zand.','Leg uit waarom er bovenop het stuifduin bijna geen humus is.']},
       waarom:'Op kaal stuifzand groeit bijna niets: de wind blaast het steeds weg. In het bos vallen elk jaar naalden en blaadjes op de grond. Kleine dieren, schimmels en bacteriën breken die af tot humus. Daardoor wordt de grond donker en kunnen er meer planten groeien.'},
      {id:'wind', ic:'🌬️', titel:'De wind als bouwer', stappen:{
        1:['Kijk naar het zand. Zie je golfjes of ribbels?','Gooi een klein beetje zand omhoog. Waar waait het naartoe?','Zoek het stugge duingras: helm. Voel aan de sprieten.'],
        2:['Zoek ribbels in het zand en kijk welke kant ze op lopen.','Bepaal met een handje zand waar de wind vandaan komt.','Kijk naar een pol helm: ligt er rondom meer zand opgehoopt?'],
        3:['Zoek ribbels in het zand en bepaal de windrichting.','Kijk hoe helm het zand vasthoudt: het groeit gewoon door als het onder het zand raakt.','Waarom hebben mensen hier vroeger helm en dennenbos geplant? Bedenk het samen.'],
        4:['Bepaal de windrichting met de ribbels en met een kompas of de zon.','Vroeger werd hier helm en naaldbos aangeplant om de dorpen te beschermen tegen opstuivend zand. Tegenwoordig laat de beheerder op sommige plekken het zand juist weer stuiven. Bedenk waarom.','Bespreek: wat is beter voor de natuur, een vastgelegd of een stuivend duin?']},
       waarom:'De wind blaast zand op en legt het ergens anders weer neer: zo groeien en verschuiven duinen. Helm houdt het zand vast. Stuivend zand geeft ruimte aan planten en dieren die van kaal zand houden, zoals bepaalde insecten en zandhagedissen.'}
    ],
    bron:['sbb','wrn','ivn','teek']
  },
  nhd: {
    naam:'Noordhollands Duinreservaat', landschap:['duinen'], soort:'duinen, struweel en duinvalleien', plaats:'tussen Bergen en Wijk aan Zee, bij Egmond en Castricum', beheer:'PWN', water:false,
    kort:'Een groot duingebied langs de kust. Grote grazers zoals Schotse hooglanders houden het open. Er groeien veel doornige struiken, zoals duindoorn, en je vindt er veel soorten vlinders.',
    jong:'Een groot duingebied langs de zee. Er lopen grote koeien met lange haren: Schotse hooglanders. Er groeien struiken met prikkels en oranje bessen.',
    zoek:[['🌾','helm (stug duingras)','lzhw'],['🔶','duindoorn met oranje bessen','hw'],['🐂','een grote grazer (van ver!)','lzhw'],['🐇','een konijn of konijnenkeutels','lzhw'],
      ['🦎','een hagedis op een zonnig plekje','lz'],['🌿','een braamstruik','zh'],['🐚','een schelpje in het duinzand','lzhw'],['🦊','sporen van een vos','lzhw'],['🌳','een boom die scheef staat door de wind','lzhw']],
    eigen:[
      {id:'grazers', ic:'🐂', titel:'Wie maait hier het gras?', stappen:{
        1:['Zoek de grote dieren met lange haren. Blijf ver weg en blijf op het pad.','Wat doen ze? Eten, liggen, lopen?','Wat eten ze? Kijk goed.'],
        2:['Zoek de grazers. Blijf op het pad en op ruime afstand: minstens 25 meter.','Kijk vijf minuten: wat eten ze, en wat laten ze staan?','Vergelijk een stuk waar ze grazen met een stuk waar ze niet komen.'],
        3:['Kijk van ruime afstand naar de grazers en schrijf op wat ze eten.','Vergelijk een begraasd stuk met een stuk waar struiken dicht groeien: waar zie je meer bloemen?','Waarom laat de beheerder hier koeien en paarden lopen? Bedenk een antwoord.'],
        4:['Maak twee proefvlakjes van ongeveer één bij één meter (alleen kijken, niet betreden buiten het pad): een begraasd stuk en een dichtgegroeid stuk.','Tel in elk vlak hoeveel verschillende planten je ziet.','Leg uit hoe begrazing de biodiversiteit beïnvloedt.']},
       waarom:'Zonder grazers groeien de duinen dicht met gras en struiken. Dan verdwijnen kleine bloemen en de vlinders die daarvan leven. Grote grazers eten het gras en een deel van de struiken. Zo blijft het duin open en is er plek voor veel verschillende soorten.'},
      {id:'struweel', ic:'🔶', titel:'Een doornig hotel', stappen:{
        1:['Zoek een struik met prikkels: de duindoorn. Raak hem niet aan.','Zie je oranje bessen? Die zijn voor de vogels. Pluk ze niet.','Hoor je vogels in de struik?'],
        2:['Zoek een duindoornstruik en kijk er rustig naar van dichtbij, zonder aan te raken.','Welke dieren zie je in of bij de struik? Vogels, insecten, spinnen?','Waarom zijn de doorns handig voor een vogel die er een nest maakt?'],
        3:['Kijk tien minuten naar een duindoornstruik en noteer elk dier dat je ziet.','Bedenk een voedselketen met de duindoorn erin.','Waarom eten vogels de bessen vooral in de winter?'],
        4:['Kijk tien minuten naar een duindoornstruik en noteer elk dier dat je ziet of hoort.','Teken een voedselweb met de duindoorn, de bessen, insecten, vogels en een roofdier.','Bespreek: wat gebeurt er als het hele duin dichtgroeit met struiken?']},
       waarom:'Struiken met doorns zijn een veilige plek voor vogels om te broeden: katten en andere rovers kunnen er moeilijk bij. De bessen zijn in de winter belangrijk voedsel voor vogels, zoals lijsters.'}
    ],
    bron:['pwn','wrn','ivn','teek']
  },
  strand: {
    naam:'Noordzeestrand', landschap:['duinen'], soort:'strand, vloedlijn en zee', plaats:'het strand bij Egmond aan Zee, Castricum aan Zee en Bergen aan Zee', beheer:'de gemeente en Rijkswaterstaat (strand), PWN (duinen erachter)', water:false,
    algemeen:['🕊️','🐾','🐦','☁️','🗑️'],
    kort:'Het strand verandert elke dag. Twee keer per dag komt het water hoog (vloed) en twee keer per dag zakt het weer (eb). Waar het water het hoogst kwam, laat de zee een streep achter: de vloedlijn. Daar vind je schelpen, zeewier, eikapsels van roggen en helaas ook plastic.',
    jong:'Aan zee komt het water een paar keer per dag dichterbij en gaat het weer weg. Waar het water het verst kwam, ligt een streep met schelpen en wier. Daar kun je van alles vinden.',
    zoek:[['🐚','een kokkel (schelp met ribbels)','lzhw'],[MOSSEL_IC,'een mossel (blauwzwarte schelp)','lzhw'],['📏','een scheermes (lange smalle schelp)','lzhw'],[NONNETJE_IC,'een nonnetje (klein roze schelpje)','lzhw'],
      ['🕳️','een schelp met een rond gaatje','lzhw'],['⚫','een eikapsel van een rog (zwart zakje met vier punten)','lzhw'],['🌿','zeewier','lzhw'],['🦀','het schild van een krab','lzhw'],
      ['〰️','de vloedlijn','lzhw'],['🌊','schuim op het strand','lzh'],['⚠️','een kwal (niet aanraken)','z'],['🐦','een scholekster (zwart-wit met oranje snavel)','lzhw'],
      ['🏃','strandlopertjes die langs het water rennen','lhw'],['🔭','een zeehond (alleen van ver bekijken)','lhw'],['🌾','helm op de duinvoet','lzhw'],['🏝️','een zandribbel of geultje met water bij eb','lzhw']],
    eigen:[
      {id:'vloedlijn', ic:'〰️', titel:'Vloedlijn-detective', stappen:{
        1:['Zoek de streep met schelpen en wier op het strand: de vloedlijn.','Wat vind je daar? Schelpen, wier, veren, het schild van een krab?','Leg alles weer terug, behalve afval: dat gooi je in een bak.'],
        2:['Loop langs de vloedlijn en zoek tien verschillende dingen.','Verdeel ze in drie groepen: van een dier, van een plant, van mensen (afval).','Van welke groep vind je het meest? Leg alles van dieren en planten terug.'],
        3:['Loop honderd grote passen langs de vloedlijn en turf wat je vindt: schelpen, wier, eikapsels, veren, plastic.','Zoek een zwart zakje met vier punten: het eikapsel van een rog. Wat zat erin?','Hoe komt plastic in zee, denk je? Bedenk drie manieren.'],
        4:['Turf honderd passen lang wat er in de vloedlijn ligt en maak er thuis een staafdiagram van.','Zoek bij een paar schelpen het ronde gaatje. Dat boorde een roofslak, de tepelhoorn, om de schelp leeg te eten.','Herhaal de telling na een storm of in een ander seizoen. Wat is er anders, en hoe verklaar je dat?']},
       waarom:'Bij vloed spoelt de zee van alles aan. Waar het water het hoogst kwam, blijft het liggen: de vloedlijn. Vogels en strandvlooien zoeken daar voedsel. Een eikapsel van een rog was een soort eierzakje: er groeide een jonge rog in.'},
      {id:'getij', ic:'🌊', titel:'Eb en vloed meten', stappen:{
        1:['Zet met een volwassene een stok in het zand, net waar de golven komen. Ga niet het water in.','Ga een half uur iets anders doen op het strand.','Kijk weer bij je stok: is het water dichterbij gekomen of verder weg?'],
        2:['Zet een stok in het zand op de plek waar de golven net komen.','Zet elk kwartier een nieuwe stok waar de golven dan komen.','Na een uur: komt het water op (vloed) of gaat het weg (eb)? Meet met grote passen hoeveel.'],
        3:['Zoek thuis op Waterinfo op wanneer het hoog en laag water is bij jouw strand.','Zet op het strand elk kwartier een stok waar de golven komen en meet de afstand in passen.','Klopt wat je zag met wat er op Waterinfo stond?'],
        4:['Zoek op Waterinfo de tijden van hoog en laag water op.','Meet twee uur lang elk kwartier waar de waterlijn ligt (in passen vanaf een vast punt) en zet het in een tabel.','Maak er thuis een lijngrafiek van en leg uit waarom er ongeveer zes uur tussen hoog en laag water zit.']},
       waarom:'Eb en vloed komen vooral door de maan. De maan trekt aan het water van de aarde. Daardoor is het ongeveer twee keer per dag hoog water en twee keer per dag laag water. Tussen hoog en laag water zit ongeveer zes uur.'},
      {id:'schelpen', ic:'🐚', titel:'Schelpen sorteren', stappen:{
        1:['Zoek tien schelpen.','Leg ze op een rij van klein naar groot.','Welke schelp vind je het mooist? Leg ze daarna terug op het strand.'],
        2:['Zoek twintig schelpen en verdeel ze in groepjes die op elkaar lijken.','Zoek de namen op de zoekkaart: kokkel, mossel, scheermes, nonnetje.','Van welke soort vind je het meest? Leg ze daarna terug.'],
        3:['Verzamel dertig schelpen en sorteer ze op soort.','Tel per soort en zoek schelpen met een rond gaatje: wie heeft dat gemaakt?','Waarom vind je de ene soort veel vaker dan de andere? Bedenk twee redenen.'],
        4:['Sorteer dertig schelpen op soort en maak een tabel met het aantal per soort.','Tel hoeveel schelpen een rond boorgat hebben en reken uit welk percentage dat is.','Bespreek: wat zegt jouw telling over de dieren die in de zeebodem voor de kust leven?']},
       waarom:'Een schelp was het huisje van een weekdier dat in of op de zeebodem leefde. Na zijn dood spoelt de lege schelp aan. Een rond gaatje in een schelp is geboord door een roofslak, de tepelhoorn. Die eet het dier in de schelp op.'}
    ],
    regels:[
      ['🌊','Ga nooit alleen de zee in, en zwem alleen bij een strandpost met strandwacht.','In zee kan een sterke stroming staan die je van het strand af trekt: een mui. Bij een rode vlag zwem je niet.'],
      ['🔭','Houd ruim afstand van een zeehond.','Een zeehond op het strand rust vaak gewoon uit. Ga er niet naartoe en houd honden aan de lijn. Twijfel je of hij ziek is, kijk dan bij Ecomare wat je kunt doen.'],
      ['⚠️','Raak kwallen niet aan, ook niet als ze dood op het strand liggen.','Sommige kwallen kunnen ook op het strand nog prikken.'],
      ['🧱','Klim niet op de strekdammen (palen en stenen in zee).','Ze zijn glad en de golven kunnen je eraf spoelen.']
    ],
    bron:['rws','eco','pwn','wrn']
  },
  veluwezoom: {
    naam:'Nationaal Park Veluwezoom', landschap:['zand'], soort:'bos en heide op de heuvels', plaats:'tussen Arnhem, Rheden en Dieren, met de Posbank', beheer:'Natuurmonumenten', water:false,
    kort:'De Veluwezoom ligt op de zuidrand van de Veluwe. De heuvels zijn heel lang geleden opgestuwd door het landijs. Op de arme zandgrond groeien bos en heide. De heide bloeit paars in de nazomer. Er leven grote dieren zoals edelherten en wilde zwijnen.',
    jong:'Hier zijn hoge heuvels van zand, met bos en paarse heide. In het bos wonen herten en wilde zwijnen. Als je stil bent, zie je ze misschien.',
    zoek:[['💜','bloeiende heide','z'],['🌲','een dennenboom','lzhw'],['🌰','een eikel of beukennootje','h'],['🦌','een hert of het spoor van een hert','lzhw'],
      ['🐗','omgewoelde grond van wilde zwijnen','lzhw'],['🐑','schapen met een herder','lzh'],['🐜','een mierenhoop van bosmieren','lz'],['🐿️','een dennenappel die een eekhoorn heeft afgeknaagd','lzhw'],
      ['⛰️','een heuvel waar je ver vanaf kijkt','lzhw'],['🏜️','zandgrond op het pad','lzhw'],['🐦','een specht of het getik van een specht','lw'],['🍄','een vliegenzwam (rood met witte stippen, niet aanraken)','h']],
    eigen:[
      {id:'heide', ic:'💜', titel:'Heide en zand', stappen:{
        1:['Voel aan de grond op het pad. Is het zand, klei of modder?','Zoek een heidestruikje. Hoe voelen de blaadjes?','Bloeit de heide? Welke kleur heeft hij dan?'],
        2:['Neem een handje zand van het pad en kijk er met een loep naar.','Zoek een heidestruikje en tel de kleine blaadjes aan één takje.','Waarom groeien hier zo weinig verschillende planten, denk je?'],
        3:['Vergelijk de grond op de heide met de grond in het bos ernaast: kleur, geur, wat ligt erop?','Waar zie je de meeste verschillende planten?','Op de heide lopen soms schapen. Wat zouden die doen voor de heide?'],
        4:['Vergelijk de bodem van heide en bos: kleur, dikte van de strooisellaag, geur.','Leg uit waarom heide zonder grazers of maaien vanzelf bos wordt.','Bespreek: is heide natuur of door mensen gemaakt? Gebruik wat je hebt gezien.']},
       waarom:'Op arme zandgrond groeit heide goed. Zonder schapen, grazers of maaien komen er na een tijd berken en dennen op, en wordt de heide langzaam bos. Daarom laten natuurbeheerders er schapen grazen.'},
      {id:'groot', ic:'🦌', titel:'Grote dieren zoeken', stappen:{
        1:['Blijf op het pad en wees heel stil.','Zoek pootafdrukken van een hert: twee halve maantjes naast elkaar.','Zie je een plek waar de grond is omgewoeld? Dat deden wilde zwijnen.'],
        2:['Ga vroeg in de ochtend of tegen de avond, dan zijn de dieren actiever.','Zoek sporen van herten en zwijnen en teken ze.','Houd altijd afstand als je een dier ziet en ga er nooit naartoe.'],
        3:['Zoek sporen van grote dieren: afdrukken, omgewoelde grond, afgevreten takken, schuurplekken aan bomen.','Schrijf op wat je vond en welk dier het volgens jou was.','In de herfst kun je edelherten horen burlen. Waarom doen ze dat?'],
        4:['Maak een sporenlijst van grote dieren met tekening, maat en plek (bos, heide, rand).','Waar vond je de meeste sporen? Bedenk een verklaring.','Bespreek waarom natuurbeheerders het aantal herten en zwijnen in de gaten houden.']},
       waarom:'Edelherten en wilde zwijnen zijn schuw en zie je vooral in de ochtend en avond. Hun sporen zie je de hele dag. In de herfst burlen de mannetjes edelherten: met hun harde roep laten ze andere mannetjes en de vrouwtjes horen dat ze er zijn.'}
    ],
    regels:[
      ['🐗','Ga nooit naar wilde zwijnen toe, zeker niet als er jongen bij zijn.','Een moederzwijn beschermt haar jongen. Blijf rustig, houd afstand en loop rustig de andere kant op.']
    ],
    bron:['nm','wrn','ivn','teek']
  },
  millingerwaard: {
    naam:'Millingerwaard in de Gelderse Poort', landschap:['rivieren'], soort:'uiterwaard met rivierduinen, ooibos en grazers', plaats:'langs de Waal bij Millingen aan de Rijn en Kekerdom', beheer:'Staatsbosbeheer', water:true,
    kort:'Waar de Rijn Nederland binnenkomt, ligt de Gelderse Poort. De Millingerwaard is een uiterwaard: het land tussen de rivier en de dijk. Bij hoog water stroomt de rivier eroverheen. Het rivierwater legt zand neer, en de wind blaast dat op tot rivierduinen. Grote grazers zoals runderen en paarden houden het landschap open. Ook de bever leeft hier.',
    jong:'Hier ligt een grote rivier. Soms komt het water heel hoog en stroomt het over het land. Er lopen koeien en paarden die het hele jaar buiten zijn, en de bever bouwt hier.',
    zoek:[['🌊','de rivier met een groot schip','lzhw'],['🧱','de dijk','lzhw'],['🐄','een grazer: rund of paard','lzhw'],['🌳','een boom die een bever heeft afgeknaagd (punt als een potlood)','lzhw'],
      ['🌳','een wilg of populier langs het water','lzhw'],['🏖️','een zandstrandje langs de rivier','lzh'],['🌾','een rivierduin met zand','lzhw'],['🐦','een aalscholver (zwarte vogel die zijn vleugels droogt)','lzhw'],
      ['🐦','ganzen in een grote groep','hw'],['🌼','bloemen op de dijk','lz'],['🐚','een schelp van een zoetwatermossel','lzhw'],['⚪','een steen die door de rivier is rondgeslepen','lzhw']],
    eigen:[
      {id:'uiterwaard', ic:'🌊', titel:'Lees de uiterwaard', stappen:{
        1:['Ga op de dijk staan. Waar is de rivier, en waar wonen de mensen?','Zoek takjes en afval die hoog in de struiken zitten. Hoe zijn die daar gekomen?','Waarom is de dijk zo hoog, denk je?'],
        2:['Ga op de dijk staan en kijk naar beide kanten: de rivierkant en de kant van de huizen.','Zoek sporen van hoog water: aangespoelde takken, zand op het gras, een streep op een boom.','Teken de dijk, de uiterwaard en de rivier.'],
        3:['Maak een doorsnede-tekening: dorp, dijk, uiterwaard, rivier.','Zoek sporen van het laatste hoge water. Tot hoe hoog kwam het ongeveer?','Waarom mag het water in de uiterwaard wel komen en achter de dijk niet?'],
        4:['Maak een doorsnede met dijk, uiterwaard, nevengeul en rivier.','Zoek de rivierduinen en leg uit hoe ze zijn ontstaan: rivier en wind samen.','Bespreek waarom de rivier hier meer ruimte heeft gekregen en wat dat doet bij hoog water.']},
       waarom:'Een uiterwaard is het land tussen de rivier en de dijk. Bij veel regen in de bergen stijgt het water en stroomt het over de uiterwaard. De dijk houdt het water weg bij de huizen. Hoe meer ruimte de rivier heeft, hoe minder hoog het water komt.'},
      {id:'bever', ic:'🐾', titel:'Bever-sporen', stappen:{
        1:['Zoek langs het water een boompje met een punt als een potlood.','Dat heeft een bever geknaagd! Hoe groot zijn de tandsporen?','Een bever zie je bijna nooit overdag. Waar zou hij nu zijn?'],
        2:['Zoek vraatsporen van de bever: punten aan boompjes, afgeknaagde takken, schors die eraf is.','Meet hoe dik de dikste afgeknaagde stam is.','Zoek een glijbaantje van modder waar de bever het water in gaat.'],
        3:['Zoek beversporen en teken ze: de punt aan een boompje, takken, pad naar het water.','Welke bomen knaagt de bever het meest? Kijk naar de soort.','Waarom eet een bever schors en takken?'],
        4:['Maak een lijst van beversporen met plek, boomsoort en dikte.','Leg uit waarom de bever vooral wilgen en populieren langs het water kiest.','De bever was in Nederland uitgestorven en is teruggezet. Bespreek wat hij doet met het landschap.']},
       waarom:'De bever eet schors, twijgen en waterplanten. Met zijn sterke tanden knaagt hij bomen om. Hij is vooral in de schemering en de nacht actief. De bever was in Nederland uitgestorven en is in 1988 in de Biesbosch teruggezet. Nu leeft hij ook in de Gelderse Poort.'}
    ],
    regels:[
      ['🌊','Ga niet in de rivier zwemmen.','In de Waal stroomt het water hard, ook als het rustig lijkt, en grote schepen maken zuiging en golven.'],
      ['🐄','Loop rustig langs de grazers en ga er niet tussendoor.','De runderen en paarden lopen hier vrij rond. Houd afstand, zeker als er jongen bij zijn.']
    ],
    bron:['sbb','wrn','ivn','teek']
  },
  weerribben: {
    naam:'Nationaal Park Weerribben-Wieden', landschap:['laagveen'], soort:'laagveen met riet, petgaten en plassen', plaats:'in de kop van Overijssel, bij Giethoorn, Ossenzijl en Kalenberg', beheer:'Staatsbosbeheer en Natuurmonumenten', water:true,
    kort:'Weerribben-Wieden is een groot laagveengebied. Vroeger staken mensen hier turf als brandstof. Ze lieten de turf drogen op smalle stroken land: de legakkers. Waar turf was weggehaald, ontstonden lange sloten en plassen: de petgaten. Nu groeien er riet en moerasplanten, en leven er de otter, de purperreiger en veel libellen.',
    jong:'Hier is heel veel water, met riet en smalle stukjes land ertussen. Vroeger haalden mensen hier turf uit de grond om te stoken. Nu leven er otters, reigers en libellen.',
    zoek:[['🌾','riet','lzhw'],['🛶','een punter of kano op het water','lzh'],['🌸','een waterlelie','z'],['🐉','een libel','z'],
      ['🐸','een kikker of kikkerdril','l'],['🦢','een zwaan','lzhw'],['🐦','een reiger','lzhw'],['⬛','een stukje veen of turf langs de kant','lzhw'],
      ['🌉','een houten bruggetje','lzhw'],['🦆','een fuut met kuifje','lzh'],['🧱','een smalle strook land tussen twee sloten','lzhw'],['❄️','ijs op de sloot (niet op lopen!)','w']],
    eigen:[
      {id:'veen', ic:'⬛', titel:'Veen en turf', stappen:{
        1:['Druk met je voet op de grond naast het pad. Voelt het zacht en veerkrachtig?','Zoek een stukje donkere grond. Dat is veen: oude, natte plantenresten.','Ruik eraan. Hoe ruikt het?'],
        2:['Kijk naar de lange, smalle sloten naast elkaar. Hoe zijn die ontstaan, denk je?','Zoek de smalle stroken land ertussen: de legakkers.','Teken de sloten en legakkers van bovenaf.'],
        3:['Vroeger staken mensen hier turf om te stoken. Zoek uit hoe dat ging en waarom de sloten zo recht zijn.','Bekijk een stukje veen met een loep. Zie je nog plantendelen?','Waarom vergaan planten in nat veen bijna niet?'],
        4:['Maak een tekening van petgaten en legakkers en leg uit hoe ze door turfwinning zijn ontstaan.','Leg uit waarom veen in water bewaard blijft en verdwijnt als het droog komt te liggen.','Bespreek wat het droogvallen van veen betekent voor het klimaat (koolstof).']},
       waarom:'Veen bestaat uit plantenresten die in nat, zuurstofarm water bijna niet vergaan. Mensen staken het veen uit, lieten het drogen en verbrandden het als turf. De petgaten die overbleven, groeien langzaam weer dicht met riet en moerasplanten.'},
      {id:'libellen', ic:'🐉', titel:'Libellen kijken', alleen:'z', stappen:{
        1:['Ga op een zonnige dag bij het water staan.','Zoek een libel. Welke kleur heeft hij?','Tel zijn vleugels.'],
        2:['Zoek op een zonnige dag libellen bij het water.','Let op: zitten de vleugels in rust open of dicht? Open = echte libel, dicht = waterjuffer.','Tel hoeveel van elk je ziet.'],
        3:['Tel tien minuten libellen en waterjuffers op een vaste plek.','Zoek een leeg velletje aan een rietstengel: een larvenhuidje.','Waarom zie je libellen vooral bij schoon water met veel planten?'],
        4:['Tel tien minuten op een vaste plek libellen en waterjuffers, gesorteerd op kleur en vorm.','Zoek larvenhuidjes en leg de levenscyclus van een libel uit.','Bespreek waarom libellen iets zeggen over de waterkwaliteit.']},
       waarom:'Een libel leeft eerst als larve onder water, soms een paar jaar. Dan klimt hij langs een rietstengel omhoog en kruipt uit zijn huidje. Libellen hebben schoon water met veel planten nodig. Veel soorten libellen betekent meestal gezond water.'}
    ],
    regels:[
      ['🛶','Vaar alleen met een volwassene en draag een zwemvest.','Het water lijkt ondiep, maar de bodem is zacht veen waar je in wegzakt.']
    ],
    bron:['ww','sbb','nm','wrn','teek']
  },
  pietersberg: {
    naam:'Sint-Pietersberg bij Maastricht', landschap:['heuvelland'], soort:'kalkheuvel met hellingen, bos en een oude groeve', plaats:'aan de zuidkant van Maastricht, tussen de Maas en het Jekerdal', beheer:'Natuurmonumenten', water:false,
    kort:'De Sint-Pietersberg is een heuvel van mergel: een zachte, gele kalksteen. Die is miljoenen jaren geleden ontstaan op de bodem van een warme zee, uit kalk van schelpen en kleine zeediertjes. Daarom vind je er fossielen. Mensen hakten eeuwenlang mergel uit de berg, waardoor er lange gangen in zitten. Op de warme kalkhellingen groeien orchideeën, en in de oude groeve broedt de oehoe.',
    jong:'Deze berg is gemaakt van zachte, gele steen. Heel lang geleden lag hier een zee. Daarom vind je in de steen soms schelpen van toen.',
    zoek:[['💛','mergel: zachte gele steen','lzhw'],['🐚','een fossiel of afdruk van een schelp in de steen','lzhw'],['⛰️','een helling waar je ver vanaf kijkt','lzhw'],['🌸','een orchidee (alleen kijken)','lz'],
      ['🦋','een vlinder op een bloemrijke helling','z'],['🌳','een eik of beuk op de helling','lzhw'],['🧱','een muur of huis van mergelsteen','lzhw'],['🌊','de Maas','lzhw'],
      ['🦉','een uil of het geluid van een uil','hw'],['🐑','schapen of geiten op de helling','lzh'],['🍇','een wijngaard op de helling','zh'],['🕳️','de ingang van een oude mergelgang (niet zelf in gaan)','lzhw']],
    eigen:[
      {id:'mergel', ic:'💛', titel:'Mergel en fossielen', stappen:{
        1:['Zoek langs het pad een stukje gele mergelsteen.','Kras er zachtjes met je nagel over. Is de steen hard of zacht?','Zie je een schelpje of een afdruk in de steen?'],
        2:['Zoek een stukje mergel op het pad en bekijk het met een loep.','Zoek naar resten van schelpen of andere zeediertjes.','Teken wat je ziet. Hoe kan een schelp in een berg terechtkomen?'],
        3:['Bekijk mergel met een loep en zoek fossielen. Hak niet in de wand: kijken mag, slopen niet.','Teken een fossiel zo precies mogelijk.','Leg uit hoe uit een zeebodem een berg kan worden.'],
        4:['Bekijk mergel met een loep en zoek fossielen. Hak niet in de wand.','Mergel is kalksteen. Test thuis hoe kalk reageert: druppel azijn op een schelp of een stukje eierschaal. Wat zie je?','Leg uit hoe oud deze laag ongeveer is en waarom je juist hier zoveel fossielen van zeedieren vindt.']},
       waarom:'Mergel is een zachte kalksteen. Hij is ontstaan uit kalk van schelpen en heel kleine zeediertjes, die miljoenen jaren geleden op de bodem van een warme zee lagen. Later kwam het land omhoog en zakte de zee weg. Daarom vind je nu fossielen van zeedieren in een heuvel. Kalk bruist als er azijn op komt.'},
      {id:'helling', ic:'🌸', titel:'Warme en koele helling', stappen:{
        1:['Zoek een helling waar de zon op schijnt, en een stuk in de schaduw.','Voel met je hand aan de grond. Waar is het warmer?','Waar zie je meer bloemen?'],
        2:['Vergelijk een zonnige helling met een schaduwkant: welke planten en dieren zie je?','Tel de bloemen in een stukje van één bij één meter, op beide plekken (vanaf het pad).','Waar zijn de meeste vlinders en sprinkhanen?'],
        3:['Vergelijk een helling op het zuiden met een helling op het noorden. Gebruik een kompas of de zon.','Turf op beide plekken bloemen, vlinders en sprinkhanen.','Waarom houden veel planten en insecten van een warme kalkhelling?'],
        4:['Vergelijk een zuid- en een noordhelling: temperatuur (thermometer), aantal plantensoorten en insecten.','Zet je metingen in een tabel.','Leg uit waarom de schapen en geiten van de beheerder nodig zijn om de kalkgraslanden bloemrijk te houden.']},
       waarom:'Een helling op het zuiden krijgt veel zon en wordt warm. Kalkgrond laat regen snel wegzakken. Daardoor groeien er planten en leven er insecten die het elders in Nederland te koud of te nat vinden. Grazende schapen en geiten houden het gras kort, zodat kleine bloemen niet worden overwoekerd.'}
    ],
    regels:[
      ['🕳️','Ga nooit zelf een mergelgang of grot in.','In de gangen kun je verdwalen. Ze zijn alleen open met een gids.'],
      ['⛰️','Blijf weg van de rand van de groeve en van steile wanden.','Mergel brokkelt af, en een val van een steile wand is levensgevaarlijk.']
    ],
    bron:['nm','wrn','ivn','teek']
  },
  oosterschelde: {
    naam:'Nationaal Park Oosterschelde', landschap:['zeeklei'], soort:'zeearm met slikken, schorren en dijken', plaats:'tussen Schouwen-Duiveland, Noord-Beveland en Tholen, bijvoorbeeld bij Zierikzee of Yerseke', beheer:'Rijkswaterstaat, Staatsbosbeheer, Natuurmonumenten en Het Zeeuwse Landschap', water:true,
    kort:'De Oosterschelde is een zeearm in Zeeland en het grootste nationale park van Nederland. Bij de stormvloedkering kan de zee dicht, maar meestal staan de deuren open. Daardoor komt elke dag eb en vloed binnen. Bij eb vallen de slikken droog: modderige platen met wormen, krabben en schelpdieren. Daar zoeken wadvogels hun eten. De schorren liggen hoger en lopen alleen bij heel hoog water onder. Op de zandplaten rusten zeehonden.',
    jong:'Hier komt de zee twee keer per dag hoog en gaat hij weer weg. Bij laag water zie je modder met wormen en krabbetjes. Daar eten veel vogels van.',
    zoek:[['🌊','de stormvloedkering of een dijk','lzhw'],['⬛','het slik bij eb (modder met gaatjes)','lzhw'],['🌀','hoopjes van een zeepier (zandkrulletjes)','lzhw'],['🦀','een strandkrab','lzh'],
      ['🐚','een oester of mossel','lzhw'],['🐦','een scholekster (zwart-wit met oranje snavel)','lzhw'],['🥄','een lepelaar (witte vogel met lepelsnavel)','lz'],['🌿','zeekraal of lamsoor op het schor','zh'],
      ['🔭','een zeehond op een zandplaat (van ver)','lzhw'],['⛵','een boot of een mosselkotter','lzhw'],['⚪','stenen met wier en zeepokken aan de dijkvoet','lzhw'],['🐦','rotganzen (kleine donkere ganzen)','hw']],
    eigen:[
      {id:'slik', ic:'⬛', titel:'Leven in het slik', stappen:{
        1:['Ga met een volwassene bij eb naar een plek waar je het slik vanaf de dijk of de rand ziet. Loop er niet zelf op.','Zie je kleine hoopjes zandkrulletjes? Daaronder woont een zeepier.','Welke vogels lopen op het slik te eten?'],
        2:['Kijk bij eb vanaf de rand naar het slik. Tel de hoopjes van zeepieren in een stukje zo groot als een tafel.','Zoek vogels die in het slik prikken. Hoe lang zijn hun snavels?','Waarom hebben vogels met een lange snavel hier een voordeel?'],
        3:['Kijk bij eb naar het slik en vergelijk de snavels van drie vogelsoorten: kort, middel en lang.','Bedenk per vogel welk dier hij in het slik kan pakken: een dier vlak onder de modder of dieper.','Waarom komen hier in de herfst en winter zoveel vogels?'],
        4:['Maak een doorsnede van het slik: wormen, schelpdieren en krabben op verschillende diepte.','Koppel elke vogelsnavel aan een prooi op een diepte.','Bespreek wat er met de vogels gebeurt als er minder slik droogvalt (bijvoorbeeld doordat de zeespiegel stijgt).']},
       waarom:'In het slik leven heel veel wormen, schelpdieren en krabbetjes. Bij eb kunnen vogels erbij. Elke vogel heeft een snavel die past bij zijn eten: een kort snaveltje pakt wat bovenop ligt, een lange snavel komt bij dieren die dieper zitten. Zo kunnen veel soorten naast elkaar eten.'},
      {id:'schor', ic:'🌿', titel:'Planten die tegen zout kunnen', stappen:{
        1:['Zoek op het schor (het hogere, begroeide stuk) een plantje met dikke, sappige blaadjes.','Voel er voorzichtig aan. Pluk het niet.','Waarom zou een plant hier dikke blaadjes hebben, denk je?'],
        2:['Zoek op het schor drie verschillende planten. Teken ze.','Hoe hoog staan ze ten opzichte van het water?','Groeien ze ook op het slik? Waarom niet, denk je?'],
        3:['Vergelijk het lage schor (vaak nat) met het hoge schor (bijna nooit nat): welke planten groeien waar?','Teken een lijn van het water naar de dijk met de planten erop.','Waarom groeien er op het lage schor maar een paar soorten?'],
        4:['Maak een zonering: van slik via laag schor naar hoog schor, met de planten op elke hoogte.','Leg uit welke aanpassingen planten hebben om tegen zout water te kunnen.','Bespreek waarom schorren belangrijk zijn voor vogels en voor de bescherming van de kust.']},
       waarom:'Op het schor komt soms zout zeewater. De meeste planten gaan daar dood, maar sommige planten kunnen ertegen, zoals zeekraal en lamsoor. Hoe vaker een plek onder water staat, hoe minder soorten er groeien. Zo ontstaan banen met verschillende planten van het water naar de dijk.'}
    ],
    regels:[
      ['🌊','Loop nooit zelf het slik op en ga alleen wadlopen met een gids.','Het water komt bij vloed snel terug, en in de modder kun je wegzakken.'],
      ['⚠️','Draag waterschoenen bij de dijkvoet.','Oesters en zeepokken zijn vlijmscherp.']
    ],
    bron:['npo','sbb','nm','wrn']
  },
  heuvelrug: {
    naam:'Utrechtse Heuvelrug bij de Amerongse Berg', landschap:['zand'], soort:'heuvels met bos, heide en zandpaden', plaats:'tussen Amerongen, Leersum en Maarn', beheer:'Staatsbosbeheer en Utrechts Landschap', water:false,
    kort:'De Utrechtse Heuvelrug is een stuwwal. In de voorlaatste ijstijd schoof dik landijs vanuit het noorden over Nederland. Het ijs duwde zand en grind voor zich uit, zoals een bulldozer. Zo ontstonden heuvels. De Amerongse Berg is met bijna 70 meter het hoogste punt. Op de zandgrond groeien bossen met eiken, beuken en dennen, en hier en daar ligt heide.',
    jong:'Hier zijn heuvels van zand. Heel lang geleden heeft ijs dat zand bij elkaar geschoven. Nu staan er grote bossen op.',
    zoek:[['⛰️','een heuvel die je op moet klimmen','lzhw'],['🌳','een dikke beuk (gladde grijze stam)','lzhw'],['🌰','een eikel of beukennootje','h'],['🌲','een den met dennenappels','lzhw'],
      ['🏜️','geel of wit zand op het pad','lzhw'],['⚪','een kiezelsteentje of keitje in het zand','lzhw'],['🐿️','een eekhoorn of een aangevreten dennenappel','lzhw'],['🍄','een vliegenzwam (rood met witte stippen)','h'],
      ['💜','bloeiende heide','z'],['🐦','een specht of het geroffel van een specht','lw'],['🦌','een ree of het spoor van een ree','lzhw'],['🌿','varens langs het pad','lzh']],
    eigen:[
      {id:'stuwwal', ic:'⛰️', titel:'Een heuvel van de ijstijd', stappen:{
        1:['Loop met een volwassene de heuvel op.','Is het zwaar? Merk je dat je omhoog gaat?','Kijk naar het pad: is het zand, modder of steen?'],
        2:['Loop naar boven en weer naar beneden. Waar is het pad het steilst?','Zoek steentjes in het zand. Zijn ze rond of hoekig?','Dit zand is door ijs hier naartoe geschoven. Waar zou het ijs vandaan zijn gekomen?'],
        3:['Kijk bij een uitkijkpunt naar beneden. Zie je het verschil tussen de hoge heuvelrug en het lage land ernaast?','Zoek steentjes in het zand van het pad en vergelijk ze: kleur, grootte, rond of hoekig.','Leg uit hoe een stuwwal ontstaat.'],
        4:['Maak een doorsnede: landijs, stuwwal, lager land ernaast.','Zoek op wanneer de voorlaatste ijstijd was en hoe dik het landijs ongeveer was.','Bespreek waarom de bodem hier droog en zanderig is en wat dat betekent voor de planten.']},
       waarom:'In de voorlaatste ijstijd schoof landijs over het noorden van Nederland. Het ijs duwde de grond voor zich uit, zoals een bulldozer zand opstuwt. Zo ontstond een lange rij heuvels: een stuwwal. Regenwater zakt hier snel weg in het zand.'},
      {id:'heuvelbos', ic:'🌳', titel:'Bomen herkennen in het heuvelbos', stappen:{
        1:['Zoek drie verschillende bomen.','Voel aan de stam: is hij glad of ruw?','Zoek onder de boom: ligt er een eikel, een nootje of een dennenappel?'],
        2:['Zoek een eik, een beuk en een den.','Vergelijk de bladeren of naalden en de schors.','Welke boom laat in de herfst zijn bladeren vallen, en welke niet?'],
        3:['Maak een tabel: boom, blad of naald, schors, vrucht.','Kijk onder een beuk: groeit er veel onder of weinig? Waarom zou dat zijn?','Zoek een omgevallen boom. Wie wonen er in het dode hout?'],
        4:['Vergelijk een stuk loofbos met een stuk dennenbos: licht op de grond, planten, dieren.','Leg uit waarom dood hout belangrijk is in een bos.','Bespreek waarom natuurbeheerders sommige naaldbossen omvormen tot gemengd bos.']},
       waarom:'Een beuk heeft een dicht bladerdak. Daardoor komt er weinig licht op de grond en groeit er weinig onder. Een eik laat meer licht door. Naaldbomen houden hun naalden meestal in de winter. In dood hout wonen kevers, schimmels en spechten zoeken er hun eten.'}
    ],
    bron:['npuh','sbb','wrn','teek']
  },
  biesbosch: {
    naam:'Hollandse Biesbosch bij Dordrecht', landschap:['rivieren'], soort:'zoetwatergetijdengebied met kreken, griendbos en rietland', plaats:'tussen Dordrecht en de Nieuwe Merwede', beheer:'Staatsbosbeheer', water:true,
    kort:'De Biesbosch is een van de grootste zoetwatergetijdengebieden van Europa. Het water is zoet, want het komt van de rivieren. Toch gaat het water nog een beetje op en neer met eb en vloed, al is dat minder sinds de Haringvlietdam er ligt. Tussen de kreken staan grienden: bossen van wilgen die vroeger werden geknot voor hout. De bever is hier teruggezet en leeft er nu weer.',
    jong:'Hier is heel veel water met kleine riviertjes, riet en wilgenbomen. Het water gaat een beetje op en neer. Er wonen bevers.',
    zoek:[['💧','een kreek (smal water tussen het land)','lzhw'],['🌳','een wilg met veel rechte takken','lzhw'],['🌿','riet langs het water','lzhw'],['🐾','een spoor van een bever (afgeknaagde tak of boom)','lzhw'],
      ['🦆','een eend of meerkoet','lzhw'],['🐦','ganzen in een grote groep','hw'],['🐦','een blauwe reiger','lzhw'],['🐟','een visdief of aalscholver die vist','lz'],
      ['⛵','een fluisterboot of kano','lzh'],['📏','een paal of steiger waar je ziet hoe hoog het water kwam','lzhw'],['🥾','modder van de rivier op de oever','lzhw'],['🌸','bloeiend moerasspirea of kattenstaart','z']],
    eigen:[
      {id:'getijzoet', ic:'🌊', titel:'Eb en vloed in zoet water', stappen:{
        1:['Ga met een volwassene naar een steiger of oever.','Kijk naar het water: staat het hoog of laag?','Zie je een natte rand op de paal of de oever?'],
        2:['Zoek een paal of steiger in het water.','Kijk waar de natte rand zit. Tot hoe hoog kwam het water?','Kom een uur later terug. Is het water gestegen of gezakt?'],
        3:['Zet een takje bij de waterlijn en kijk na een uur of anderhalf uur opnieuw.','Meet met je hand of een liniaal hoeveel het water is gestegen of gezakt.','Waarom gaat zoet rivierwater hier toch op en neer?'],
        4:['Zoek op Waterinfo de waterstanden bij Dordrecht voor vandaag op en vergelijk ze met wat je ziet.','Leg uit waarom het getij hier kleiner is geworden na de bouw van de Haringvlietdam.','Bespreek wat een kleiner getij betekent voor de planten en dieren die op slikplaten leven.']},
       waarom:'De rivieren stromen hier naar zee. Bij vloed duwt de zee het water terug, zodat het rivierwater even hoger komt te staan. Bij eb zakt het weer. Het water blijft zoet, maar gaat wel op en neer. Sinds de Haringvlietdam is dat verschil veel kleiner.'},
      {id:'griend', ic:'🌳', titel:'Het griendbos en de bever', stappen:{
        1:['Zoek een wilg met heel veel rechte takken.','Kijk aan de oever: zie je een tak met een puntje, alsof hij is afgeknaagd?','Wie zou dat gedaan hebben?'],
        2:['Zoek een griend: een stuk bos met wilgen.','Zoek sporen van een bever: afgeknaagde takken of boompjes met een punt, en paadjes naar het water.','Meet hoe dik een afgeknaagde tak is.'],
        3:['Maak een tekening van een knotwilg of een wilg uit de griend en schrijf erbij waarvoor mensen de takken vroeger gebruikten.','Zoek drie beversporen en noteer wat je ziet.','Waarom knaagt een bever juist aan wilgen langs het water?'],
        4:['Zoek op waarom de bever in Nederland was verdwenen en wanneer hij in de Biesbosch werd teruggezet.','Leg uit hoe de bever het landschap verandert.','Bespreek waarom grienden nu minder worden geknot en wat dat betekent voor het gebied.']},
       waarom:'Vroeger knotten mensen de wilgen in de grienden. De lange rechte takken gebruikten ze voor manden, hekken en dijken. Een bever eet bast en takjes, vooral van wilgen. Hij knaagt een tak af met een punt. Door te knagen en dammen te maken verandert de bever het land langs het water.'}
    ],
    regels:[
      ['🐾','Blijf uit de buurt van een beverburcht en wees stil.','Een bever is vooral in de schemering actief en overdag rust hij in zijn burcht. Hij heeft rust nodig.']
    ],
    bron:['npb','sbb','rws','wrn']
  },
  oostvaardersplassen: {
    naam:'Oostvaardersplassen', landschap:['zeeklei'], soort:'moeras, plassen en grasland met grote grazers', plaats:'tussen Almere en Lelystad', beheer:'Staatsbosbeheer', water:true,
    kort:'De Oostvaardersplassen liggen in een polder die pas in 1968 droogviel. Het laagste deel bleef nat en werd een groot moeras met plassen en riet. Op het grasland eromheen lopen grote grazers zoals konikpaarden, edelherten en heckrunderen. Er broeden veel moerasvogels, en sinds 2006 ook de zeearend, de grootste roofvogel van Nederland.',
    jong:'Dit land was vroeger zee. Nu is het een groot moeras met wilde paarden, herten en heel veel vogels. Hier woont ook een grote arend.',
    zoek:[['🐴','een konikpaard (wild paard)','lzhw'],['🦌','een edelhert','lzhw'],['🐂','een heckrund (rund met grote horens)','lzhw'],['🌿','een rietveld','lzhw'],
      ['💧','een plas','lzhw'],['🦅','een zeearend (van ver, met een verrekijker)','lzhw'],['🦢','een zwaan','lzhw'],['🐦','grauwe ganzen','lzhw'],
      ['🐦','een blauwe of grote zilverreiger','lzhw'],['🦆','een eend die dobbert','lzhw'],['🏠','een kijkhut','lzhw'],['🌳','een vlier of wilg aan de rand','lzh'],['❄️','ijs op een plas (niet op lopen!)','w']],
    eigen:[
      {id:'kijkhut', ic:'🏠', titel:'Stil in de kijkhut', stappen:{
        1:['Loop met een volwassene naar een kijkhut.','Ben heel stil en kijk naar buiten.','Hoeveel vogels zie je? Zijn het grote of kleine?'],
        2:['Zit tien minuten stil in een kijkhut.','Tel hoeveel verschillende vogels je ziet.','Welke vogel staat in het water, welke zwemt en welke vliegt?'],
        3:['Maak een lijst met elke vogel die je ziet en wat hij doet: eten, rusten, vliegen, zwemmen.','Vergelijk de snavels: lang en dun, plat of krom. Wat eten ze daarmee?','Waarom is een kijkhut handig voor jou én voor de vogels?'],
        4:['Tel tien minuten vanuit de kijkhut per soort en zet het in een tabel.','Leg uit welke vogel waar eet: in diep water, ondiep water of in het riet.','Bespreek waarom er in een moeras zo veel verschillende vogels samen kunnen leven.']},
       waarom:'In een kijkhut zien de vogels je niet. Zo kun je ze van dichtbij bekijken zonder ze op te schrikken. Elke vogel eet op zijn eigen manier: een reiger vist in ondiep water, een eend grondelt en een fuut duikt. Zo kunnen veel soorten in hetzelfde moeras leven.'},
      {id:'grazersveld', ic:'🐴', titel:'Wie grazen er?', stappen:{
        1:['Zoek de paarden of de herten, van ver.','Wat doen ze? Eten, lopen of rusten?','Zijn ze alleen of in een groep?'],
        2:['Kijk met een verrekijker naar een groep konikpaarden of edelherten.','Tel ongeveer hoeveel dieren er in de groep zijn.','Kijk naar het gras waar ze lopen. Is het kort of lang?'],
        3:['Vergelijk een stuk grasland met grazers met een stuk zonder grazers: hoogte van het gras, struiken, bloemen.','Waarom zijn er hier haast geen jonge boompjes op het grasland?','Wie eten er nog meer van het gras?'],
        4:['Leg uit hoe grote grazers het landschap open houden.','Zoek op waarom het aantal grote grazers hier in 2018 is verminderd.','Bespreek: hoe kies je hoeveel grazers een natuurgebied kan hebben?']},
       waarom:'Grote grazers eten gras, struikjes en jonge boompjes. Daardoor blijft het land open en groeit het niet dicht met bos. Daar profiteren ganzen en andere dieren van. Zijn er te veel grazers, dan is er in de winter te weinig eten.'}
    ],
    regels:[
      ['🐴','Blijf op de paden en bij de kijkhutten. Het gebied met de grote grazers is alleen toegankelijk bij een excursie.','De dieren leven hier wild. Ze kunnen schrikken, en wilde dieren hebben rust nodig.']
    ],
    bron:['sbb','wrn','ivn']
  },
  aldefeanen: {
    naam:'Nationaal Park De Alde Feanen', landschap:['laagveen'], soort:'laagveenmoeras met petgaten, riet en meertjes', plaats:'bij Earnewâld, tussen Leeuwarden en Drachten', beheer:'It Fryske Gea', water:true,
    kort:'De Alde Feanen (de oude venen) is een laagveengebied. Vroeger staken mensen hier turf uit de grond als brandstof. Zo ontstonden lange smalle sloten en plassen: petgaten. Langs het water groeit riet, en een deel van het riet wordt nog gemaaid voor rieten daken. Er leven veel moerasvogels, en de otter leeft hier weer, al zie je hem bijna nooit.',
    jong:'Hier was vroeger veen. Mensen hebben het weggegraven om te stoken. Nu is er heel veel water en riet, met vogels en otters.',
    zoek:[['💧','een petgat (lange smalle plas)','lzhw'],['🌿','riet','lzhw'],['🌾','een bos gemaaid riet','hw'],['🌀','een molen (soms een Amerikaanse windmotor)','lzhw'],
      ['⛵','een fluisterboot of kano','lzh'],['🦆','een eend of meerkoet','lzhw'],['🐦','een aalscholver die zijn vleugels droogt','lzhw'],['🐦','ganzen in een grote groep','hw'],
      ['🦢','een zwaan','lzhw'],['🌳','een berk of els langs het water','lzhw'],['🐸','een kikker of kikkerdril','l'],['🐉','een libel','z'],['❄️','ijs op het water (niet op lopen!)','w']],
    eigen:[
      {id:'petgat', ic:'💧', titel:'Water van weggegraven veen', stappen:{
        1:['Zoek een lange, smalle plas.','Is het water bruin of helder?','Hier haalden mensen vroeger turf uit de grond om te stoken.'],
        2:['Zoek een petgat en kijk hoe recht het is.','Waarom zou het zo recht zijn?','Kijk naar de oever: welke planten groeien er in het water en welke op de kant?'],
        3:['Teken van bovenaf een paar petgaten en de smalle stroken land ertussen.','Leg uit hoe een petgat ontstond.','Wat gebeurt er met een petgat als het niet wordt onderhouden? Kijk naar planten die het water in groeien.'],
        4:['Maak een doorsnede: veenlaag, petgat, legakker.','Leg uit hoe een petgat langzaam weer dichtgroeit tot rietland en later bos (verlanding).','Bespreek waarom beheerders soms nieuwe petgaten graven.']},
       waarom:'Turf is gedroogd veen. Mensen groeven het veen in lange rechte stroken uit om als brandstof te gebruiken. In de gaten liep water: zo ontstonden petgaten. Als je niets doet, groeien planten het water in en wordt het petgat langzaam weer land.'},
      {id:'rietland', ic:'🌾', titel:'Het rietland', stappen:{
        1:['Zoek een rietveld.','Hoe hoog is het riet? Hoger dan jij?','Luister: hoor je vogels in het riet?'],
        2:['Voel aan een rietstengel (pluk niets): is hij hol of vol?','Zoek een stuk waar het riet is gemaaid.','Waarvoor gebruiken mensen riet?'],
        3:['Vergelijk gemaaid en ongemaaid riet: hoogte, kleur, vogels.','Waarom wordt riet in de winter gemaaid en niet in de lente?','Welke vogels leven in het riet? Zoek er twee op.'],
        4:['Leg uit waarom rietland alleen blijft bestaan als het wordt gemaaid.','Bespreek hoe het maaien van riet voor daken en natuurbeheer samen kunnen gaan.','Zoek op welke vogels het rietland nodig hebben om te broeden.']},
       waarom:'Riet groeit in ondiep water. Wordt het niet gemaaid, dan komen er struiken en bomen op. Rietsnijders maaien het riet in de winter, als het droog en hard is. Dan stoor je ook geen broedende vogels. Van het riet worden rieten daken gemaakt.'}
    ],
    bron:['naf','ifg','wrn','teek']
  },
  loonsedrunense: {
    naam:'Nationaal Park Loonse en Drunense Duinen', landschap:['zand'], soort:'stuifzand, bos en heide', plaats:'tussen Tilburg, Waalwijk en Den Bosch', beheer:'Natuurmonumenten', water:false,
    kort:'Midden in Brabant ligt een van de grootste stuifzandgebieden van West-Europa. Vroeger lieten boeren hier te veel schapen grazen en haalden ze hei en plaggen weg. Toen er niets meer op de grond groeide, kon de wind het zand meenemen. Zo ontstonden zandvlaktes en duinen ver van zee. Aan de randen staat bos, en op het zand groeien eerst mossen en korstmossen.',
    jong:'Hier ligt heel veel zand, net als in een woestijn, maar dan midden in Brabant. De wind blaast het zand over de grond.',
    zoek:[['🏜️','een zandvlakte','lzhw'],['🌬️','zand dat waait of rimpels in het zand','lzhw'],['🌲','een vliegden (laag, scheef dennetje)','lzhw'],['🌱','mos op het zand','lzhw'],
      ['⚪','korstmos (grijs en krokant)','lzhw'],['🐾','een pootafdruk in het zand','lzhw'],['🐜','een mierenhoop','lz'],['🦎','een hagedis in de zon','lz'],
      ['💜','bloeiende heide','z'],['🌳','een berk','lzhw'],['🐦','een boompieper of andere vogel op een tak','lz'],['🍄','een paddenstoel aan de bosrand','h'],['🌳','een omgevallen boom','lzhw'],['🐾','sporen in rijp of sneeuw op het zand','w']],
    eigen:[
      {id:'stuifzand', ic:'🌬️', titel:'De wind maakt duinen', stappen:{
        1:['Ga op de zandvlakte staan. Voel je de wind?','Laat een handje zand vallen. Waar waait het naartoe?','Zie je rimpels in het zand?'],
        2:['Kijk welke kant de wind op waait.','Zoek een plek achter een struik of graspol. Ligt daar meer zand?','Teken de rimpels in het zand en zet er een pijl bij voor de wind.'],
        3:['Zoek een duin. Welke kant is steil en welke kant is flauw?','Leg uit aan welke kant de wind het zand opblaast en waar het weer neervalt.','Waarom waait het zand hier wel en in het bos niet?'],
        4:['Maak een doorsnede van een duin met de windrichting.','Leg uit hoe overbegrazing en plaggen vroeger tot stuifzand leidden.','Bespreek waarom beheerders nu soms bos weghalen om het zand weer te laten stuiven.']},
       waarom:'Waar niets op de grond groeit, neemt de wind het zand mee. Achter een struik of graspol waait het minder hard en valt het zand neer. Zo groeit een duin. Waar planten groeien, houden de wortels het zand vast.'},
      {id:'vliegden', ic:'🌲', titel:'Overleven op zand', stappen:{
        1:['Zoek een klein, scheef dennetje op het zand.','Is het hoog of laag? Recht of krom?','Zoek ook mos op het zand. Voel je hoe droog het is?'],
        2:['Vergelijk een dennetje op het zand met een den in het bos.','Zoek mos en korstmos. Wat is het verschil?','Waarom groeien hier zo weinig planten?'],
        3:['Maak een lijst: wat groeit er midden op het zand, aan de rand en in het bos?','Leg uit waarom mos en korstmos als eerste op kaal zand groeien.','Waarom is een vliegden zo laag en krom?'],
        4:['Beschrijf de stappen van kaal zand naar bos (successie).','Leg uit waarom zand zo weinig water en voedingsstoffen vasthoudt.','Bespreek wat stikstof uit de lucht doet met het stuifzand.']},
       waarom:'Op stuifzand is het droog en er zijn weinig voedingsstoffen. Mos en korstmos kunnen dat aan en groeien als eerste. Daarna volgen grassen en dennen. Een vliegden is een den die alleen op het zand opgroeide: wind en zand maakten hem laag en krom.'}
    ],
    regels:[
      ['☀️','Neem op warme dagen water en een pet mee.','Op het open zand is geen schaduw en het zand wordt heet. Je droogt er snel uit.']
    ],
    bron:['ldd','nm','wrn','teek']
  },
  ilperveld: {
    naam:'Ilperveld', landschap:['laagveen'], soort:'veenweide met sloten, legakkers en rietland', plaats:'tussen Amsterdam-Noord, Landsmeer en Purmerend', beheer:'Landschap Noord-Holland', water:true,
    kort:'Het Ilperveld is een oud veenweidegebied vlak bij Amsterdam. Vroeger groeven mensen hier veen af. Tussen de sloten liggen smalle stroken land: legakkers. Veel van het gebied ontdek je met een kano of fluisterboot, maar er zijn ook wandelpaden. Er groeit riet en veenmos, en in het voorjaar broeden er weidevogels.',
    jong:'Hier is heel veel water met smalle stukjes land ertussen. Je kunt er varen in een kano. In de lente zie je vogels in het gras.',
    zoek:[['💧','een sloot','lzhw'],['🌿','riet langs het water','lzhw'],['🌾','een smal stuk land tussen twee sloten (legakker)','lzhw'],['🛶','een kano of fluisterboot','lzh'],
      ['🐦','een kievit (vogel met een kuifje)','lz'],['🐦','een grutto (lange snavel, lange poten)','l'],['🦆','een eend of meerkoet','lzhw'],['🦢','een zwaan','lzhw'],
      ['🐄','een koe in de wei','lzh'],['🐸','kikkerdril of een kikker','l'],['🐉','een libel boven het water','z'],['🐦','ganzen in een grote groep','hw'],['❄️','ijs op de sloot (niet op lopen!)','w'],['🌳','een wilg of els langs de sloot','lzhw']],
    eigen:[
      {id:'legakker', ic:'🌾', titel:'Smalle stroken land', stappen:{
        1:['Zoek een smal stuk land met aan beide kanten water.','Hoe breed is het, denk je? Breder dan een auto?','Wat groeit erop?'],
        2:['Tel hoeveel smalle stroken land je naast elkaar ziet.','Kijk of ze allemaal dezelfde kant op lopen.','Waarom zouden mensen die stroken hebben laten liggen?'],
        3:['Teken van bovenaf de sloten en de legakkers.','Vergelijk een legakker met riet en een legakker met gras: wat is het verschil?','Leg uit hoe de legakkers zijn ontstaan.'],
        4:['Maak een doorsnede: veenlaag, legakker, sloot.','Zoek op waarom legakkers langzaam afbrokkelen in het water.','Bespreek hoe natuurbeheerders legakkers beschermen.']},
       waarom:'Vroeger groeven mensen veen af om turf te maken. Ze lieten smalle stroken liggen om het veen op te drogen: legakkers. Daartussen ontstonden sloten en plassen. Golven en wind laten de randen langzaam afbrokkelen.'},
      {id:'veenbodem', ic:'🌿', titel:'Een bodem die veert', stappen:{
        1:['Loop met een volwassene over een pad door het gras.','Voelt de grond hard of een beetje zacht?','Is de grond nat of droog?'],
        2:['Spring voorzichtig op het pad (niet in het weiland). Voel je de grond een beetje meegeven?','Kijk naar het water in de sloot: staat het hoog of laag?','Waarom zou de grond hier zacht zijn?'],
        3:['Vergelijk de grond hier met de grond bij jou thuis: hard, zacht, nat, droog?','Leg uit wat veen is.','Waarom moet het water in een veenweide hoog blijven?'],
        4:['Leg uit waarom veen inklinkt als het droog wordt, en wat dat met de hoogte van het land doet.','Bespreek waarom er bij inklinkend veen ook gassen vrijkomen.','Zoek op wat boeren en waterschappen doen om veen nat te houden.']},
       waarom:'Veen bestaat uit resten van planten. Het zit vol water en is daarom zacht. Wordt veen droog, dan vergaat het en zakt de bodem. Daarom houden waterschappen het water in een veenweide hoog.'}
    ],
    regels:[
      ['🛶','Vaar alleen met een volwassene en blijf op de vaarroutes.','In het voorjaar broeden er vogels in het riet en langs de oevers. Ze hebben rust nodig.']
    ],
    bron:['lnh','wrn','ivn','teek']
  },
  dwingelderveld: {
    naam:'Nationaal Park Dwingelderveld', landschap:['zand'], soort:'natte en droge heide, vennen en bos', plaats:'tussen Dwingeloo, Ruinen en Spier', beheer:'Natuurmonumenten en Staatsbosbeheer', water:true,
    kort:'Het Dwingelderveld is een van de grootste natte heidegebieden van West-Europa. Tussen de heide liggen tientallen vennen: meertjes met regenwater op een laag die het water vasthoudt. Langs de vennen groeien veenmos en de zonnedauw, een plantje dat insecten vangt. In het voorjaar kleuren de mannetjes van de heikikker een paar dagen blauw. Een schaapskudde houdt de heide open.',
    jong:'Hier is heel veel heide met kleine meertjes ertussen: vennen. Er groeit een plantje dat vliegjes vangt, en in de lente zijn sommige kikkers blauw.',
    zoek:[['💜','bloeiende heide','z'],['💧','een ven','lzhw'],['🌿','veenmos (zacht en sponzig, niet op stappen)','lzhw'],['🔴','zonnedauw (klein rood plantje met kleverige haartjes)','z'],
      ['🐸','een kikker of kikkerdril','l'],['🐑','de schaapskudde met herder','lzh'],['🐝','een bij op de heide','z'],['🦎','een hagedis die in de zon ligt','lz'],
      ['🌲','een grove den','lzhw'],['🌾','pijpenstrootje (gras op natte heide)','zh'],['🐦','een roodborsttapuit of een andere vogel op een takje heide','lz'],['🌉','een vlonderpad of bruggetje','lzhw'],
      ['🦌','een ree of het spoor van een ree','lzhw'],['🐦','ganzen die overvliegen','hw'],['❄️','ijs op een ven (niet op lopen!)','w']],
    eigen:[
      {id:'ven', ic:'💧', titel:'Het geheim van het ven', stappen:{
        1:['Zoek een ven en blijf op het pad of het vlonderpad.','Is het water helder of bruin?','Zie je mos aan de rand dat er zacht en sponzig uitziet?'],
        2:['Kijk naar de rand van een ven: welke planten groeien in het water, welke aan de kant?','Zoek veenmos. Het kan veel water vasthouden, net als een spons.','Waarom zou het water in een ven bruin kunnen zijn?'],
        3:['Vergelijk twee vennen: kleur van het water, planten langs de rand, dieren die je ziet.','Een ven krijgt bijna alleen regenwater. Wat betekent dat voor de voedingsstoffen in het water?','Zoek op waarom zonnedauw juist hier insecten vangt.'],
        4:['Maak een doorsnede van een ven: regenwater, een laag die water vasthoudt, veenmos aan de rand.','Leg uit waarom er in een ven weinig voedingsstoffen zijn en welke planten daar goed tegen kunnen.','Bespreek wat er gebeurt als er mest of stikstof in een ven terechtkomt.']},
       waarom:'Een ven is een meertje met vooral regenwater. Onder het ven ligt een laag die het water vasthoudt. Er zitten weinig voedingsstoffen in het water. Zonnedauw vangt daarom insecten: zo krijgt het plantje toch genoeg voedingsstoffen.'},
      {id:'schaapskudde', ic:'🐑', titel:'De schaapskudde aan het werk', stappen:{
        1:['Zoek de schaapskudde of de schaapskooi.','Hoeveel schapen zie je ongeveer?','Wat eten de schapen?'],
        2:['Kijk hoe de herder en de honden de kudde sturen.','Zoek een stuk heide waar de schapen net hebben gegraasd. Wat is er anders?','Waarom laat de beheerder hier schapen lopen?'],
        3:['Vergelijk een stuk heide waar de schapen grazen met een stuk waar jonge boompjes opkomen.','Tel het aantal boompjes in een stukje van tien bij tien passen (vanaf het pad).','Wat zou er over twintig jaar gebeuren zonder schapen?'],
        4:['Vergelijk begraasde en onbegraasde heide: boompjes, grassen en heide.','Leg uit hoe begrazing de heide in stand houdt.','Bespreek waarom stikstof uit de lucht het voor de heide moeilijker maakt, ook met schapen.']},
       waarom:'Op heide komen vanzelf grassen, berken en dennen op. Schapen eten het gras en de jonge boompjes. Zo blijft de heide open. Stikstof uit de lucht werkt als mest, waardoor grassen sneller groeien dan de heide.'}
    ],
    regels:[
      ['🌿','Stap niet op het veenmos en blijf op de vlonderpaden.','Veenmos groeit heel langzaam en kan diep wegzakken. Een voetstap blijft er jaren zichtbaar.']
    ],
    bron:['dwv','nm','sbb','wrn','teek']
  },
  waddenkust: {
    naam:'Waddenkust bij Noordpolderzijl', landschap:['zeeklei'], soort:'wad, kwelder en zeedijk', plaats:'aan de Groninger kust, bij het kleine haventje van Noordpolderzijl', beheer:'Rijkswaterstaat (wad) en natuurorganisaties (kwelders)', water:true,
    kort:'De Waddenzee is werelderfgoed. Bij eb valt een groot deel van de zeebodem droog: het wad. Daarin leven wadpieren, schelpdieren en krabben, en daar eten honderdduizenden vogels van. Voor de dijk ligt de kwelder: land dat alleen bij heel hoog water onderloopt. Met rijen paaltjes en takken laten mensen hier slib bezinken, zodat er langzaam nieuw land groeit.',
    jong:'Bij laag water ligt de zeebodem hier droog. Daar wonen wormen en krabben, en heel veel vogels komen ze opeten. Achter de dijk liggen de boerderijen.',
    zoek:[['🌊','de Waddenzee bij hoog of laag water','lzhw'],['🌀','hoopjes van een wadpier (zandkrulletjes)','lzhw'],['🦀','een strandkrab','lzh'],['🐚','een kokkel of nonnetje','lzhw'],
      ['🌿','zeekraal of lamsoor op de kwelder','zh'],['🐦','een scholekster of wulp','lzhw'],['🐦','een grote groep ganzen','hw'],['🔭','een zeehond (van ver, met een verrekijker)','lzhw'],
      ['🧱','de zeedijk','lzhw'],['🌊','rijen paaltjes met takken in het slik','lzhw'],['⛵','een boot in het haventje','lzh'],['🐑','schapen op de dijk','lzh']],
    eigen:[
      {id:'landmaken', ic:'🌾', titel:'Land maken van zee', stappen:{
        1:['Ga op de dijk staan en kijk naar de zee.','Zie je de rijen paaltjes met takken in het slik?','Waar is het water rustig, en waar zijn er golven?'],
        2:['Zoek de vakken met paaltjes en takken voor de kwelder.','Achter de takken is het water rustig. Wat gebeurt er dan met het modder in het water?','Teken de dijk, de kwelder en de vakken met paaltjes.'],
        3:['Leg uit waarom het slib bezinkt als het water rustig is.','Vergelijk het slik vlak bij de paaltjes met het slik verderop: is het hoger of lager?','Waarom zou je hier nieuw land willen laten groeien?'],
        4:['Maak een doorsnede: wad, vakken met paaltjes, kwelder, dijk, polder.','Leg uit hoe de kwelder de dijk beschermt tegen golven.','Bespreek of de kwelder kan meegroeien als de zeespiegel stijgt.']},
       waarom:'In stromend water zweeft fijn slib. Waar het water stil wordt, zakt dat slib naar de bodem. De paaltjes en takken maken het water rustig, waardoor er laagje voor laagje slib bijkomt. Zo groeit de kwelder. Een kwelder voor de dijk breekt de golven.'},
      {id:'hoogwater', ic:'🐦', titel:'Vogels bij hoog water', stappen:{
        1:['Ga met een volwassene naar de dijk als het bijna hoog water is.','Zie je grote groepen vogels bij elkaar?','Waar zitten ze: op het water, op de kwelder of op de dijk?'],
        2:['Zoek op wanneer het hoog water is en ga dan naar de dijk.','Tel ongeveer hoeveel vogels er in één groep zitten.','Waarom zitten ze bij hoog water allemaal op één plek?'],
        3:['Kom een uur voor hoog water en blijf tot een uur erna.','Schrijf elk kwartier op hoeveel vogels er ongeveer op de kwelder zitten.','Wat doen de vogels als het water weer zakt?'],
        4:['Tel bij hoog water de vogels per soort, of schat het aantal in groepjes van tien.','Leg uit waarom vogels bij hoog water rust nodig hebben.','Bespreek wat er gebeurt als mensen of honden de vogels bij hoog water opschrikken.']},
       waarom:'Bij hoog water staat het wad onder water en kunnen vogels er niet eten. Ze rusten dan samen op een hoge plek: een hoogwatervluchtplaats. Worden ze opgeschrikt, dan verliezen ze energie die ze nodig hebben voor de lange trektocht.'}
    ],
    regels:[
      ['🌊','Ga nooit zelf het wad op. Wadlopen mag alleen met een erkende gids.','Het water komt bij vloed snel terug, geulen lopen vol en in mist raak je de weg kwijt.'],
      ['🐦','Blijf in het voorjaar van de kwelder af en houd honden aan de lijn.','Op de kwelder broeden vogels, en bij hoog water rusten er duizenden vogels.']
    ],
    bron:['wv','rws','wrn','sbb']
  },
  schermer: {
    naam:'Polders rond Alkmaar: de Schermer en de Eilandspolder', landschap:['zeeklei','laagveen'], soort:'polder, sloten en veenweide', plaats:'tussen Alkmaar, Schermerhorn, Grootschermer en Graft', beheer:'boeren en natuurbeheerders samen', water:true,
    kort:'De Schermer was een groot meer. Tussen 1633 en 1635 werd het drooggemalen met tientallen windmolens. Midden in de Schermer ligt de Eilandspolder: een waterrijk veenweidegebied met brede sloten, riet en weidevogels zoals de grutto en de kievit.',
    jong:'Hier was vroeger een groot meer. Met molens hebben mensen het water weggepompt. Nu zijn er weilanden, sloten, koeien en vogels.',
    zoek:[['🌀','een molen','lzhw'],['💧','een sloot','lzhw'],['🌿','riet langs het water','lzhw'],['🦆','een eend of meerkoet','lzhw'],
      ['🦢','een zwaan','lzhw'],['🐦','een kievit (vogel met een kuifje)','lz'],['🐦','een grutto (lange snavel, lange poten)','l'],['🐄','een koe of schaap in de wei','lzh'],
      ['🐸','kikkerdril of een kikker','l'],['🐦','ganzen in een grote groep','hw'],['🧱','een dijk','lzhw'],['🌼','een paardenbloem of boterbloem','l'],['❄️','ijs op de sloot (niet op lopen!)','w']],
    eigen:[
      {id:'polder', ic:'🌀', titel:'Lees de polder', stappen:{
        1:['Ga op de dijk staan. Ligt het land lager of hoger dan het water?','Zoek een molen. Waar was die vroeger voor?','Tel hoeveel sloten je ziet.'],
        2:['Ga op de dijk staan en vergelijk de hoogte van het water met het land.','Zoek een molen of een gemaal. Wat doen die met het water?','Teken de polder van bovenaf: dijk, sloten, weilanden, molen.'],
        3:['Ga op de dijk staan: aan de ene kant de ringvaart, aan de andere kant de polder. Hoeveel lager ligt de polder, denk je?','Volg een sloot met je ogen: waar gaat het water naartoe?','Hoe werd de Schermer tussen 1633 en 1635 droog gemaakt? Zoek het samen op.'],
        4:['Maak een doorsnede-tekening: ringvaart, dijk, polder, sloot, molen of gemaal.','Waarom moet er in een polder altijd water worden weggepompt?','Veengrond klinkt in als hij droog wordt: de bodem zakt. Bespreek wat dat betekent voor de toekomst van de polder.']},
       waarom:'Een polder is land dat lager ligt dan het water eromheen. Regen en kwel stromen via de sloten naar een molen of gemaal, en die pompen het water omhoog naar de ringvaart. Zonder pompen loopt de polder weer vol.'},
      {id:'weidevogels', ic:'🐦', titel:'Weidevogels tellen', alleen:'l', stappen:{
        1:['Blijf op de weg of het fietspad. Ga nooit het weiland in.','Zoek een vogel met een kuifje op zijn kop: de kievit.','Hoor je hem roepen? Probeer het na te doen.'],
        2:['Blijf op de weg: in het voorjaar broeden de vogels in het gras.','Tel hoeveel kieviten en grutto\'s je ziet.','Zie je een vogel die luid roept en naar je toe vliegt? Dan ben je dicht bij een nest. Loop rustig verder.'],
        3:['Kies een vaste plek langs de weg en tel tien minuten alle weidevogels.','Schrijf per soort op hoeveel je er ziet.','Waarom hebben weidevogels nat, laat gemaaid grasland nodig?'],
        4:['Tel tien minuten weidevogels vanaf een vaste plek langs de weg.','Zet je telling op Waarneming.nl als je ouders dat goed vinden (met een account van een volwassene).','Bespreek waarom het aantal grutto\'s in Nederland is afgenomen en wat boeren en natuurbeheerders eraan doen.']},
       waarom:'Weidevogels zoals de grutto en de kievit leggen hun eieren op de grond in het weiland. Ze hebben nat grasland nodig met veel insecten en wormen voor de kuikens, en grasland dat pas laat gemaaid wordt.'}
    ],
    bron:['sbb','lnh','wrn','ivn','teek']
  }
};

// ---------- opdrachten die bij elk gebied passen (de creatieve basis) ----------
// stappen per leeftijdsgroep; ontbreekt een groep, dan geldt de groep eronder.
const BUITEN_OPDRACHTEN = [
  {id:'kaart', ic:'🔎', titel:'Seizoenszoekkaart', stappen:{
    1:['Print de zoekkaart of neem hem mee op de telefoon.','Zet een kruisje bij alles wat je vindt.','Heb je een hele rij? Roep dan: bingo!'],
    2:['Print de zoekkaart.','Zet een kruisje bij alles wat je vindt, en schrijf erbij waar je het zag.','Wie heeft als eerste een rij, en wie de hele kaart?'],
    3:['Print de zoekkaart.','Zet een kruisje bij alles wat je vindt en schrijf de echte naam erbij als je die weet.','Zoek namen die je niet weet thuis op, bijvoorbeeld op Waarneming.nl.']},
   waarom:'Door gericht te zoeken, zie je veel meer. Elk seizoen staat er iets anders op de kaart, dus elke keer is het een nieuwe tocht.'},
  {id:'sporen', ic:'🐾', titel:'Sporendetective', stappen:{
    1:['Zoek pootafdrukken in het zand of de modder.','Hoeveel tenen zie je? Is het een vogel, een hond of iets anders?','Teken het spoor na op papier.'],
    2:['Zoek sporen: pootafdrukken, uitwerpselen, haren, veren of aangevreten dennenappels.','Teken elk spoor en meet het met een liniaal.','Raad welk dier het was en waarom je dat denkt.'],
    3:['Zoek minstens drie soorten sporen en teken ze met de maat erbij.','Volg een spoor een stukje (op het pad): liep het dier rustig of rende het?','Zoek thuis op welk dier het was en hoe zeker je bent.'],
    4:['Zoek sporen en maak van elk spoor een tekening met maten en een beschrijving.','Bedenk per spoor wat het dier deed: eten, lopen, rennen, rusten.','Vergelijk met een sporengids of Waarneming.nl en noteer hoe zeker je determinatie is.']},
   waarom:'Veel dieren zijn schuw en laten zich overdag niet zien. Hun sporen vertellen wie er was en wat ze deden. Een pootafdruk is het duidelijkst in nat zand, modder of sneeuw.'},
  {id:'geluid', ic:'👂', titel:'Luisteren in de natuur', stappen:{
    1:['Ga stil staan en doe je ogen dicht.','Steek een vinger op voor elk geluid dat je hoort.','Welke geluiden komen van dieren, welke van de wind en welke van mensen?'],
    2:['Ga op een rustige plek staan en luister twee minuten heel stil.','Teken een geluidenkaart: jij in het midden, en elk geluid op de plek waar het vandaan kwam.','Welk geluid was het hardst en welk het zachtst?'],
    3:['Luister op twee plekken drie minuten, bijvoorbeeld in het bos en op een open stuk.','Maak van elke plek een geluidenkaart.','Op welke plek hoor je meer natuurgeluiden? Hoe komt dat?'],
    4:['Luister op twee plekken drie minuten en turf natuurgeluiden en geluiden van mensen.','Vergelijk de twee plekken.','Bespreek wat lawaai kan betekenen voor vogels die met zang hun gebied laten horen.']},
   waarom:'Je oren zijn een goed natuurinstrument. Vogels zingen vooral in het voorjaar en vroeg in de ochtend, om een partner te lokken en hun gebied te laten horen.'},
  {id:'water', ic:'💧', titel:'Water onderzoeken', water:true, stappen:{
    1:['Ga altijd met een volwassene naar het water en blijf op de kant.','Schep met een bakje een beetje water en kijk erin. Zie je beestjes bewegen?','Giet het water en de beestjes daarna voorzichtig terug.'],
    2:['Neem een witte bak, een zeef of schepnetje en een loep mee. Ga met een volwassene en blijf op de kant.','Schep langs de rand, tussen de planten, en doe alles in de bak met wat slootwater.','Tel hoeveel verschillende beestjes je ziet en teken er twee.','Doe alles daarna voorzichtig terug.'],
    3:['Maak thuis een helderheidsmeter: een wit deksel aan een touw met elke 10 centimeter een knoop.','Laat het deksel vanaf een brug of steiger langzaam zakken (met een volwassene) en tel bij welke knoop je het niet meer ziet.','Schep waterbeestjes en tel hoeveel soorten je vindt.','Doe alles daarna voorzichtig terug.'],
    4:['Meet de helderheid met een zelfgemaakte meter: een wit deksel aan een touw met knopen om de 10 centimeter.','Schep waterbeestjes en zoek ze op met een zoekkaart of Waarneming.nl.','Herhaal dit in een ander seizoen of bij een andere sloot en vergelijk.','Bespreek: wat zeggen de helderheid en het aantal soorten over de waterkwaliteit?']},
   waarom:'Hoe meer verschillende waterbeestjes je vindt, hoe gezonder het water meestal is. Troebel water kan komen door veel algen of door modder die opgewoeld is.'},
  {id:'nacht', ic:'🌙', titel:'Nachtwandeling', donker:true, stappen:{
    1:['Ga altijd met een volwassene, op een pad dat je kent. In de winter is het al vroeg donker.','Doe de zaklamp even uit en wacht. Na een tijdje zie je in het donker steeds meer.','Luister: wat hoor je in het donker dat je overdag niet hoort?'],
    2:['Ga met een volwassene op een pad waar het in het donker mag. Neem een zaklamp mee, met rood plakband ervoor.','Doe de lamp uit en wacht tien minuten. Wat kun je na tien minuten zien dat je eerst niet zag?','Luister naar uilen. In de lente, zomer en vroege herfst zie je misschien vleermuizen bij een lantaarn of boven water.'],
    3:['Loop met een volwassene een vaste route op een pad waar het in het donker mag.','Doe de lamp uit en tel na één minuut en na vijftien minuten hoeveel sterren je ziet.','Schrijf op welke geluiden je hoort en van welk dier je denkt dat ze zijn.'],
    4:['Loop met een volwassene een vaste route waar het in het donker mag, en kies twee plekken: een donkere en een plek bij lantaarns.','Tel op beide plekken een minuut lang de sterren en de nachtvlinders of vleermuizen.','Bespreek wat kunstlicht doet met nachtdieren en wat mensen ertegen kunnen doen.']},
   waarom:'In het donker worden je ogen steeds gevoeliger. Na ongeveer twintig minuten zie je veel meer dan in het begin. Fel wit licht maakt dat meteen weer ongedaan; rood licht stoort veel minder. Veel dieren zijn juist \'s nachts actief, zoals uilen, vleermuizen en nachtvlinders. Vleermuizen houden in de winter een winterslaap.'},
  {id:'dagboek', ic:'📓', titel:'Natuurdagboek', stappen:{
    1:['Neem een schrift en potloden mee.','Teken één ding dat je mooi vond.','Schrijf de datum erbij (je ouder mag helpen).'],
    2:['Schrijf de datum, het weer en waar je was.','Teken twee dingen die je zag, zo precies mogelijk.','Schrijf erbij wat je hoorde, rook of voelde.'],
    3:['Gebruik het dagboekblad of een schrift.','Schrijf datum, weer en temperatuur op.','Maak een nauwkeurige tekening van een plant of dier, met pijltjes en namen van de delen.','Schrijf een vraag op die je nog hebt.'],
    4:['Gebruik het dagboekblad of een schrift.','Noteer datum, weer, temperatuur en windrichting.','Maak een wetenschappelijke tekening met schaal en benoemde delen.','Formuleer een onderzoeksvraag voor je volgende bezoek.']},
   waarom:'Door te tekenen kijk je veel beter dan door een foto te maken. Het dagboek blijft van jou: op papier, niet online.'},
  {id:'terug', ic:'🔁', titel:'Wat is er veranderd?', stappen:{
    1:['Kies een vaste boom of struik die je makkelijk terugvindt.','Teken hem nu.','Kom over een paar weken terug en teken hem opnieuw. Wat is anders?'],
    2:['Kies een vaste plek: een boom, een struik of een stukje oever.','Teken of beschrijf wat je ziet. Let op bladeren, bloemen, vruchten en dieren.','Kom in een ander seizoen terug en vergelijk.'],
    3:['Kies een vaste plek die je makkelijk terugvindt.','Noteer elke keer: datum, weer, bladeren, bloemen of vruchten, dieren.','Kom minstens drie keer terug in verschillende seizoenen en maak een overzicht.'],
    4:['Kies een vaste plek en houd daar een jaar lang een logboek bij.','Noteer telkens dezelfde dingen, zodat je eerlijk kunt vergelijken.','Maak aan het eind een tijdlijn en verklaar de veranderingen met wat je weet over seizoenen.']},
   waarom:'De natuur verandert de hele tijd. Wie steeds op dezelfde plek kijkt, ziet hoe een boom uitloopt, bloeit, vruchten maakt en zijn blad verliest. Natuuronderzoekers doen precies hetzelfde.'}
];

// Regels: de natuur en jezelf beschermen. Bij elke regel staat waarom.
const BUITEN_REGELS = [
  ['🥾','Blijf op de paden.','Zo vertrap je geen planten en stoor je geen dieren die in het gras of de struiken wonen of broeden.'],
  ['🌷','Pluk niets en neem niets mee, behalve afval.','Bloemen, bessen en zaden zijn voedsel voor dieren en zorgen voor nieuwe planten.'],
  ['🐕','Houd de hond aan de lijn.','Een loslopende hond jaagt vogels van hun nest en schrikt dieren op.'],
  ['🍞','Geef dieren geen eten.','Brood en ander mensenvoedsel is slecht voor dieren.'],
  ['🐂','Houd afstand van grote grazers en raak wilde dieren niet aan.','Ook rustige dieren kunnen schrikken. Zeker bij jonge dieren in de buurt.'],
  ['🕷️','Controleer jezelf na afloop op teken.','Draag een lange broek en dichte schoenen. Kijk na de wandeling je hele lichaam na, ook achter je oren en in je knieholtes.'],
  ['💧','Ga nooit alleen naar het water.','Kinderen gaan altijd met een volwassene naar een sloot, plas of meer, en lopen nooit op ijs als dat niet is toegestaan.'],
  ['🌙','Wandel in het donker alleen waar het mag, en altijd met een volwassene.','Veel natuurgebieden zijn na zonsondergang dicht, zodat de dieren rust hebben. Kies een pad bij huis, een park, of een nachtwandeling met een gids van IVN of de beheerder.'],
  ['🔥','Kijk vooraf bij de beheerder of het gebied open is.','In het broedseizoen of bij brandgevaar zijn soms paden of delen gesloten.']
];

// Neem mee: per opdracht een korte lijst, zodat ouders thuis kunnen klaarzetten.
const MEE = {
  zand:['een loep','een potlood en papier'], wind:['een kompas (of de zon)','papier en potlood'], grazers:['een verrekijker als je die hebt','papier en potlood'], struweel:['een verrekijker als je die hebt','papier en potlood'],
  vloedlijn:['een tasje voor afval','handschoenen'], getij:['een paar stokjes of takjes','een horloge of telefoon voor de tijd'], schelpen:['een emmertje','papier en potlood'],
  heide:['een loep'], groot:['papier en potlood','een liniaal of meetlint'], uiterwaard:['papier en potlood'], bever:['een meetlint of liniaal','papier en potlood'],
  veen:['een loep'], libellen:['papier en potlood'], polder:['papier en potlood'], weidevogels:['een verrekijker als je die hebt','papier en potlood'],
  mergel:['een loep','papier en potlood'], ven:['een loep','laarzen of dichte schoenen'], schaapskudde:['papier en potlood'], landmaken:['papier en potlood'], hoogwater:['een verrekijker als je die hebt','de tijd van hoog water (Waterinfo)','warme kleren'], helling:['een thermometer (klas 1-3)','papier en potlood'], slik:['een verrekijker als je die hebt','laarzen of waterschoenen'], schor:['papier en potlood','waterschoenen'],
  stuwwal:['papier en potlood','stevige schoenen'], heuvelbos:['papier en potlood','een loep'], getijzoet:['een takje','een liniaal','een horloge of telefoon voor de tijd'], griend:['een liniaal of meetlint','papier en potlood'],
  kijkhut:['een verrekijker als je die hebt','papier en potlood'], grazersveld:['een verrekijker als je die hebt','papier en potlood'], petgat:['papier en potlood'], rietland:['papier en potlood','warme kleren in de winter'],
  stuifzand:['papier en potlood','water en een pet op warme dagen'], vliegden:['een loep','papier en potlood'],
  legakker:['papier en potlood'], veenbodem:['laarzen of dichte schoenen'],
  kaart:['de geprinte zoekkaart','een potlood'], sporen:['een liniaal','papier en potlood'], geluid:['papier en potlood'], water:['een witte bak','een schepnetje of zeef','een loep'],
  nacht:['een zaklamp met rood plakband ervoor','warme kleren','iets reflecterends'], dagboek:['een schrift of het dagboekblad','potloden'], terug:['papier en potlood','een telefoon voor een foto als geheugensteun']
};
const meeHtml = o => MEE[o.id]?`<p class="zacht klein" style="margin:6px 0 0"><b>Neem mee:</b> ${esc(MEE[o.id].join(', '))}</p>`:'';
// ---------- hulpfuncties ----------
const buitenBand = () => BUITEN.b || (S&&S.niv?band(S.niv):1);
const stapVoor = (o,b) => { for(let x=b;x>=1;x--) if(o.stappen[x]) return o.stappen[x]; return [] };
// Nu te zien: wat je in dit gebied vooral in dít seizoen vindt (niet wat er het hele jaar is), hoogstens 5.
// Proefjes die bij dit seizoen horen (PROEFJES[].seizoen), als knop onder "Nu te zien"
function seizoenProefKnoppen(sz){ const l=typeof PROEFJES!=='undefined'?PROEFJES.filter(p=>p.seizoen===sz.id):[]; return l.length?`<p class="klein" style="margin:8px 0 0">Proefje voor de ${esc(sz.naam)}: ${l.map(p=>`<button class="knop zacht klein" onclick="go('proefjes',{id:'${p.id}'})">🔬 ${esc(p.titel)}</button>`).join(' ')}</p>`:'' }
function nuTeZien(g,sz){ return (GEBIEDEN[g].zoek||[]).filter(x=>x[2].length<4&&x[2].includes(sz.id)).slice(0,5) }
function zoekLijst(g,sz){ const G=GEBIEDEN[g], alg=G.algemeen?ZOEK_ALGEMEEN.filter(x=>G.algemeen.includes(x[0])):ZOEK_ALGEMEEN;   // algemeen: welke algemene dingen bij dit gebied passen (aan zee geen paddenstoelen)
  return G.zoek.concat(alg).filter(x=>x[2].includes(sz.id)) }
function kaartMaat(b){ return b===1?3:4 }   // 3×3 voor de jongsten, anders 4×4 (bij te weinig items kleiner)
function zoekKaart(g,b,sz){
  const l=zoekLijst(g,sz); let m=kaartMaat(b); while(m>2&&l.length<m*m) m--;
  const r=l.slice().sort(()=>Math.random()-.5).slice(0,m*m);
  return `<div class="zoekkaart" style="grid-template-columns:repeat(${m},minmax(0,1fr))">${r.map(([ic,t])=>`<div class="zkvak"><span class="zkic" aria-hidden="true">${ic}</span><span>${esc(t)}</span></div>`).join('')}</div>`;
}
function buitenKies(g,b){ if(g!=null) BUITEN.g=g; if(b!=null) BUITEN.b=+b; buitenBewaar(); go('buiten',{}) }

// ---------- Natuurpaspoort: een stempel per opdracht per seizoen ----------
// Alleen op dit apparaat, onder een eigen sleutel (niet in de voortgang S, die naar de server kan gaan). We bewaren
// alleen welke opdracht in welk seizoen gedaan is: geen datum, geen plaats, geen naam.
const PASPOORT_KEY = 'ntniveau-paspoort';
let PAS = (()=>{ try{ const x=JSON.parse(localStorage.getItem(PASPOORT_KEY)||'null'); return x&&x.s?x:{s:{}} }catch(e){ return {s:{}} } })();
const pasBewaar = () => { try{ localStorage.setItem(PASPOORT_KEY,JSON.stringify({s:PAS.s})) }catch(e){} };
const pasSleutel = (g,id) => g+'/'+id;
const pasSeizoenen = (g,id) => PAS.s[pasSleutel(g,id)]||'';
const pasAantal = () => Object.values(PAS.s).reduce((n,v)=>n+v.length,0);
const PAS_MIJLPALEN = [[1,'🌱','Eerste stempel'],[5,'🔎','Natuurverkenner'],[10,'🧭','Natuuronderzoeker'],[20,'🏅','Natuurkenner'],[40,'🌳','Natuurexpert']];
// Vier seizoenen: dezelfde opdracht in de lente, zomer, herfst en winter gedaan.
const pasVierSeizoenen = () => Object.values(PAS.s).some(v=>['l','z','h','w'].every(x=>v.includes(x)));
function pasStempel(g,id){
  const sz=seizoenNu().id, k=pasSleutel(g,id), v=PAS.s[k]||'';
  if(!v.includes(sz)) PAS.s[k]=v+sz;
  pasBewaar(); go('buiten',{id,gestempeld:1});
}
function pasStempelHtml(g,o,nieuw){
  const sz=seizoenNu(), v=pasSeizoenen(g,o.id);
  if(v.includes(sz.id)) return `<p class="pasmelding" role="status">${nieuw?'🎉 ':''}<b>Gestempeld!</b> Deze opdracht staat in je natuurpaspoort (${esc(sz.naam)}). Kom in een ander seizoen terug voor een nieuwe stempel.</p>`;
  return `<button class="knop klein" onclick="pasStempel('${g}','${o.id}')">✅ Gedaan! Stempel in mijn paspoort</button> `;
}
const PAS_SZ = {l:'🌷',z:'☀️',h:'🍂',w:'❄️'};
// Seizoensproefjes (PROEFJES[].seizoen) krijgen ook een stempel: sleutel 'proef/<id>', waarde = seizoenen waarin je het deed.
// Alleen op dit apparaat, net als de andere stempels; geen datum en geen reeks die kan breken.
const pasProefSeizoenen = id => PAS.s['proef/'+id]||'';
if(typeof pjGedaan==='function'){ const _pjGedaanZonderStempel=pjGedaan;
  pjGedaan=function(id){ const p=typeof PROEFJES!=='undefined'&&PROEFJES.find(x=>x.id===id);
    if(p&&p.seizoen){ const sz=seizoenNu().id, v=pasProefSeizoenen(id); if(!v.includes(sz)){ PAS.s['proef/'+id]=v+sz; pasBewaar() } }
    _pjGedaanZonderStempel(id);
    if(p&&p.seizoen&&typeof melding==='function') melding('Gestempeld! Dit proefje staat nu in je natuurpaspoort.',3000) } }
function pasProefHtml(){ const l=typeof PROEFJES!=='undefined'?PROEFJES.filter(p=>p.seizoen):[]; if(!l.length) return '';
  const gedaan=l.filter(p=>pasProefSeizoenen(p.id)).length;
  return `<div class="kaart passtuk" style="margin-top:12px"><h3 style="margin:0 0 8px">Seizoensproefjes <small class="zacht">${gedaan} van ${l.length}</small></h3>
    <div class="pasraster">${l.map(p=>{ const v=pasProefSeizoenen(p.id);
      return `<div class="passtempel${v?' vol':''}" role="img" aria-label="${esc(p.titel)}: ${v?'gestempeld in '+v.split('').map(x=>SEIZOENEN.find(s=>s.id===x).naam).join(', '):'nog niet gedaan'}"><span class="pasic" aria-hidden="true">${v?'🔬':'○'}</span><span>${esc(p.titel)}</span><span class="passz" aria-hidden="true">${v.split('').map(x=>PAS_SZ[x]).join('')}</span></div>` }).join('')}</div></div>` }
SCHERMEN.paspoort=function(p={}){
  const n=pasAantal(), behaald=PAS_MIJLPALEN.filter(m=>n>=m[0]), volgende=PAS_MIJLPALEN.find(m=>n<m[0]);
  const ids=REGIOS.flatMap(r=>r.gebieden);
  const gebiedHtml=id=>{ const G=GEBIEDEN[id], ops=G.eigen.concat(BUITEN_OPDRACHTEN.filter(o=>!o.water||G.water));
    const gedaan=ops.filter(o=>pasSeizoenen(id,o.id)).length;
    return `<div class="kaart passtuk" style="margin-top:12px"><h3 style="margin:0 0 8px">${esc(G.naam)} <small class="zacht">${gedaan} van ${ops.length}</small></h3>
      <div class="pasraster">${ops.map(o=>{ const v=pasSeizoenen(id,o.id);
        return `<div class="passtempel${v?' vol':''}" role="img" aria-label="${esc(o.titel)}: ${v?'gestempeld in '+v.split('').map(x=>SEIZOENEN.find(s=>s.id===x).naam).join(', '):'nog niet gedaan'}"><span class="pasic" aria-hidden="true">${v?o.ic:'○'}</span><span>${esc(o.titel)}</span><span class="passz" aria-hidden="true">${v.split('').map(x=>PAS_SZ[x]).join('')}</span></div>` }).join('')}</div></div>` };
  const leeg=p.leeg?`<div class="kaart" style="margin-top:12px"><p style="margin-top:0"><b>Weet je het zeker?</b> Alle stempels op dit apparaat gaan weg.</p><button class="knop klein" onclick="PAS={s:{}};pasBewaar();go('paspoort')">Ja, maak leeg</button> <button class="knop zacht klein" onclick="go('paspoort')">Nee</button></div>`:'';
  return `<div class="wrap smal printvel"><div class="top geenprint"><button class="terug" onclick="go('buiten')">← Natuur buiten</button><h1>Mijn natuurpaspoort</h1></div>
    <h1 class="alleenprint" style="margin:0">Mijn natuurpaspoort</h1>
    <div class="kaart"><p style="margin:0"><b style="font-size:28px">${n}</b> ${n===1?'stempel':'stempels'}${volgende?` · nog ${volgende[0]-n} tot ${volgende[1]} ${esc(volgende[2])}`:''}</p>
      ${behaald.length||pasVierSeizoenen()?`<p class="pasmijl">${behaald.map(m=>`<span>${m[1]} ${esc(m[2])}</span>`).join('')}${pasVierSeizoenen()?'<span>🌍 Vier seizoenen</span>':''}</p>`:''}
      <p class="zacht klein" style="margin-bottom:0">Doe een opdracht in Natuur buiten en tik op <b>Gedaan!</b> Dan komt er een stempel in je paspoort. Elk seizoen kun je dezelfde opdracht opnieuw doen voor een nieuwe stempel. Doe je één opdracht in alle vier de seizoenen, dan krijg je de stempel Vier seizoenen. Ook een seizoensproefje dat je deed, krijgt een stempel.</p></div>
    ${(ids.filter(id=>id===BUITEN.g||Object.keys(PAS.s).some(k=>k.startsWith(id+'/'))).length?ids.filter(id=>id===BUITEN.g||Object.keys(PAS.s).some(k=>k.startsWith(id+'/'))):ids.slice(0,1)).map(gebiedHtml).join('')}
    ${pasProefHtml()}
    <p class="zacht klein">Je ziet hier de gebieden waar je al een stempel hebt, en het gebied dat je nu hebt gekozen.</p>
    <p class="zacht klein" style="margin-top:16px">Je paspoort staat alleen op dit apparaat. We bewaren geen datum, plaats of naam.</p>
    <div class="voet geenprint" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button>${n?`<button class="knop zacht klein" onclick="go('paspoort',{leeg:1})">Paspoort leegmaken</button>`:''}</div>${leeg}</div>${VOET()}`;
};

// ---------- scherm: Natuur buiten ----------
SCHERMEN.buiten=function(p={}){
  const b=buitenBand(), sz=seizoenNu(), lft=LEEFTIJDEN.find(x=>x.b===b);
  const terug=S&&S.niv?`<button class="terug geenprint" onclick="go('home')">← Dashboard</button>`:`<button class="terug geenprint" onclick="go('welkom')">← Terug</button>`;
  const leeftijdKnoppen=`<div class="buitenkeuze geenprint" role="group" aria-label="Leeftijd">${LEEFTIJDEN.map(x=>`<button class="knop klein${x.b===b?'':' zacht'}" aria-pressed="${x.b===b}" onclick="buitenKies(null,${x.b})">${esc(x.naam)}<small>${esc(x.jaar)}</small></button>`).join('')}</div>`;
  const g=GEBIEDEN[BUITEN.g]?BUITEN.g:'';
  if(!g){
    return `<div class="wrap smal"><div class="top">${terug}<h1>Natuur buiten</h1></div>
      <p class="zacht">Ga met je kind of je klas de natuur in. Kies een natuurgebied en de leeftijd. Je krijgt opdrachten, een zoekkaart voor dit seizoen en een natuurdagboek dat past bij de leeftijd.</p>
      <p class="geenprint"><button class="knop zacht klein" onclick="go('paspoort')">🛂 Mijn natuurpaspoort (${pasAantal()})</button></p>
      <h2 class="sectie">Leeftijd</h2>${leeftijdKnoppen}
      <h2 class="sectie">Kies een natuurgebied</h2>
      ${REGIOS.map(r=>`<div class="kaart" style="margin-top:12px"><h3 style="margin:0 0 8px">${esc(r.naam)}</h3>${r.gebieden.length?r.gebieden.map(id=>`<button class="tlrij nbrij" onclick="buitenKies('${id}')"><span class="tlnaam"><b>${esc(GEBIEDEN[id].naam)}</b><small>${esc(GEBIEDEN[id].soort)} · ${esc(GEBIEDEN[id].plaats)}</small></span></button>`).join(''):`<p class="zacht klein" style="margin:0">Hier komen binnenkort gebieden bij.</p>`}</div>`).join('')}
      <p class="zacht klein" style="margin-top:16px">We vragen alleen een leeftijdsgroep. De app vraagt niet waar je bent en slaat geen namen op. Het natuurdagboek is op papier.</p></div>${VOET()}`;
  }
  const G=GEBIEDEN[g];
  if(p.print==='kaart') return `<div class="wrap smal printvel"><div class="top geenprint"><button class="terug" onclick="go('buiten')">← Terug</button></div>
    <h1 style="margin:0">Zoekkaart ${esc(sz.naam)}</h1><p class="zacht">${esc(G.naam)} · ${esc(lft.naam)}. Zet een kruisje bij alles wat je vindt. Pluk niets en blijf op de paden.</p>
    ${zoekKaart(g,b,sz)}<div class="voet geenprint" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="go('buiten',{print:'kaart'})">Andere kaart</button></div></div>`;
  if(p.print==='dagboek') return `<div class="wrap smal printvel"><div class="top geenprint"><button class="terug" onclick="go('buiten')">← Terug</button></div>
    <h1 style="margin:0">Mijn natuurdagboek</h1><p class="zacht">${esc(G.naam)}</p>
    <div class="dagboek"><p>Datum: ____________________ &nbsp; Weer: ____________________${b>=3?' &nbsp; Temperatuur: ________':''}</p>
    <div class="tekenvak">Teken hier wat je zag${b>=3?' (met namen van de delen)':''}</div>
    <p>Wat ik hoorde, rook of voelde:</p><div class="lijnen"></div>
    ${b>=2?'<p>Wat is er anders dan de vorige keer?</p><div class="lijnen"></div>':''}
    ${b>=3?'<p>Mijn vraag voor de volgende keer:</p><div class="lijnen kort"></div>':''}</div>
    <div class="voet geenprint" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button></div></div>`;
  const opdrachten=G.eigen.concat(BUITEN_OPDRACHTEN.filter(o=>!o.water||G.water));
  const open=p.id;
  const kaart=o=>{ const st=stapVoor(o,b); const isOpen=open===o.id;
    return `<div class="kaart" id="bo-${o.id}" style="margin-top:12px"><h3 style="margin:0 0 6px">${o.ic} ${esc(o.titel)}${o.alleen&&!o.alleen.includes(sz.id)?` <small class="zacht">(vooral in de lente)</small>`:''}</h3>
      ${isOpen?`${meeHtml(o)}<ol class="tlkenmerk">${st.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p><b>Hoe zit dat?</b> ${esc(o.waarom)}</p>
        ${pasStempelHtml(g,o,p.gestempeld)}${o.id==='kaart'?`<button class="knop klein" onclick="go('buiten',{print:'kaart'})">Zoekkaart maken</button> `:''}${o.id==='dagboek'?`<button class="knop klein" onclick="go('buiten',{print:'dagboek'})">Dagboekblad printen</button> `:''}
        <button class="knop zacht klein geenprint" onclick="go('buiten')">Sluiten</button>`
       :`<button class="knop klein geenprint" onclick="go('buiten',{id:'${o.id}'})">Bekijk de opdracht</button>`}</div>` };
  return `<div class="wrap smal"><div class="top"><button class="terug geenprint" onclick="buitenKies('')">← Gebieden</button><h1>${esc(G.naam)}</h1></div>
    <p class="eyebrow" style="color:#2E7D32">${esc(G.soort)} · ${esc(G.plaats)}</p>${G.landschap?`<p class="zacht klein" style="margin:2px 0 0">Landschap: ${esc(landschapTekst(G))}</p>`:''}
    <p>${esc(b===1?G.jong:G.kort)}</p>
    <p class="zacht klein">Beheer: ${esc(G.beheer)}. Nu is het ${esc(sz.naam)}: de zoekkaart past zich daaraan aan.</p>
    ${(l=>l.length?`<div class="kaart nutezien"><h3 style="margin:0 0 6px">Nu te zien in de ${esc(sz.naam)}</h3><ul class="buitenregels">${l.map(([ic,w])=>`<li><span aria-hidden="true">${ic}</span> ${esc(w)}</li>`).join('')}</ul>${seizoenProefKnoppen(sz)}</div>`:'')(nuTeZien(g,sz))}
    ${(l=>l.length?`<p class="geenprint">${l.map(t=>`<button class="knop zacht klein" onclick="LO=null;loStart('${t.id}')">${t.niv<=2?'👀 Kijk eerst':'📖 Lees eerst'}: ${esc(t.titel)}</button>`).join(' ')}</p>`:'')(typeof LO_TEKSTEN!=='undefined'?LO_TEKSTEN.filter(x=>x.gebied===g&&(b===1?x.niv<=2:x.niv>=3)):[])}
    <p class="geenprint"><button class="knop zacht klein" onclick="go('paspoort')">🛂 Mijn natuurpaspoort (${pasAantal()})</button></p>
    <h2 class="sectie">Leeftijd</h2>${leeftijdKnoppen}
    <h2 class="sectie">Opdrachten voor ${esc(lft.naam)}</h2>
    ${opdrachten.map(kaart).join('')}
    <h2 class="sectie">Natuurregels</h2>
    <div class="kaart"><ul class="buitenregels">${(G.regels||[]).concat(BUITEN_REGELS).map(([ic,r,w])=>`<li><span aria-hidden="true">${ic}</span> <b>${esc(r)}</b> ${esc(w)}</li>`).join('')}</ul></div>
    <h2 class="sectie">Meer weten</h2>
    <div class="kaart"><p class="zacht klein" style="margin-top:0">Kijk voor openingstijden, routes en actuele regels altijd op de site van de beheerder.</p><ul>${G.bron.map(k=>`<li><a href="${BRON[k][1]}" target="_blank" rel="noopener">${esc(BRON[k][0])}</a></li>`).join('')}</ul></div>
    <div class="voet geenprint" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="startOefen({modus:'domein',dom:'D'})">Oefen dieren en planten</button>
      <span id="buitenMeld"><button class="knop zacht klein" onclick="buitenMeldOpen()">Klopt hier iets niet?</button></span></div></div>${VOET()}`;
};

// ---------- "Klopt hier iets niet?" voor een gebied (zelfde route als bij vragen, zie kwaliteit.js) ----------
const BUITEN_MELD=[['feit','Een feit klopt niet'],['veilig','Een opdracht is niet veilig'],['dicht','Een pad of gebied is gesloten'],['taal','Er staat een taalfout in']];
function buitenMeldOpen(){
  const v=$('#buitenMeld'); if(!v) return;
  v.innerHTML=`<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>${BUITEN_MELD.map(([k,t],i)=>`<label style="display:block;margin-top:8px"><input type="radio" name="bmReden" value="${k}"${i?'':' checked'}> ${t}</label>`).join('')}
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="knop klein" onclick="buitenMeldStuur()">Versturen</button><button class="knop zacht klein" onclick="go('buiten')">Annuleren</button></div></div>`;
}
function buitenMeldStuur(){
  const r=document.querySelector('input[name="bmReden"]:checked'), g=BUITEN.g||'';
  if(S&&S.id) event({t:'melding',vc:'gb:'+g,sj:'buiten|'+g,ld:'buiten',vorm:'gebied',niv:S.niv||0,reden:r?r.value:'feit',vraag:(GEBIEDEN[g]||{}).naam||g,opties:'',juist:'',gegeven:'',goed:false});
  const v=$('#buitenMeld'); if(v) v.innerHTML=S&&S.id?`<p class="zacht klein">Dank je! We kijken het na.</p>`:`<p class="zacht klein">Dank je! Meld het via Contact onderaan de pagina, dan kijken we het na.</p>`;
}
