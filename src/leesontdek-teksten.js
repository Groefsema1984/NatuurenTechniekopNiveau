// ===== Lees en ontdek: korte vakteksten bij natuur en techniek, met leesvragen =====
// Zelfde vorm als Begrijpend Lezen (doorsturen-op-niveau, begrijpend-lezen/bl-teksten.js), zodat BL deze teksten later als
// vaktekst kan aanbieden (afspraak thread 6 en 16, 11-12):
// - niv = BL-leesniveau (3 = groep 5, 4 = groep 6, 5 = groep 7, 6 = groep 8, 7 = klas 1, 8 = klas 2, 9 = klas 3)
// - al = alinea's met losse zinnen; bw = [alinea, zin] is de bewijszin; klik ok = [[alinea, zin]] of [[alinea, zin, woord]]
// - vh = deelvaardigheid: woord, verwijzen, signaal, structuur, infereren, bewaken, kritisch (kritisch pas vanaf niveau 5)
// - vormen: mc (foute optie met denkfout f), wn (waar / niet / staat), klik (doel zin of woord)
// - f: eigen, deel, letterlijk, verwijs, signaal, omgekeerd, structuur, verkeerdeplek, kritisch
// Extra voor N&T: dom en sub (het onderdeel) en ld (begrippen uit begrippen.json die in de tekst staan).
// Controle: node tools/leesontdektest.js (leesbaarheid volgens BL-normen, vormen, nooit drie keuzevragen achter elkaar).
const LO_TEKSTEN = [
  { id: 'nt-zonnebloem', dom: 'D', sub: 'plant', niv: 3, titel: 'Van zaadje tot zonnebloem', struct: 'tijd',
    sam: 'Een zonnebloempit kiemt in de grond, groeit uit tot een hoge plant met een grote bloem en maakt aan het eind van de zomer weer nieuwe pitten.',
    al: [
      ['In de lente stop je een zonnebloempit in de grond.', 'De pit is een zaadje.', 'Er zit een heel klein plantje in.', 'Ook zit er eten in voor dat plantje.'],
      ['Na een paar dagen gaat het zaadje open.', 'Eerst groeit er een worteltje naar beneden.', 'Daarna komt er een stengel met twee blaadjes boven de grond.', 'Dat heet kiemen.'],
      ['Nu heeft het plantje licht, water en lucht nodig.', 'Met de wortels haalt het water uit de grond.', 'Met de bladeren vangt het zonlicht.', 'Zo maakt de plant zelf zijn eten.'],
      ['In de zomer is de zonnebloem soms wel twee meter hoog.', 'Bovenaan zit een grote gele bloem.', 'Bijen halen er nectar en nemen stuifmeel mee naar een andere bloem.', 'Daarna groeien er in het hart van de bloem nieuwe pitten.', 'Vogels eten er graag van.']
    ],
    vragen: [
      { vh: 'structuur', vorm: 'mc', v: 'Waar gaat de tekst vooral over?',
        o: [{ t: 'Hoe een zonnebloem groeit van zaadje tot bloem', ok: 1 }, { t: 'Waarom vogels graag zonnebloempitten eten', f: 'deel' }, { t: 'Hoe bijen honing maken van nectar', f: 'eigen' }],
        hint: 'Kijk naar het begin en het eind van de tekst. Wat gebeurt er van de lente tot de zomer?',
        uitleg: 'De tekst begint met een pit in de grond en eindigt met nieuwe pitten. Hij vertelt hoe een zonnebloem groeit.' },
      { vh: 'woord', vorm: 'klik', doel: 'zin', v: 'Klik op de zin die zegt welk woord je gebruikt als een zaadje gaat groeien.',
        ok: [[1, 3]], al: 1,
        hint: 'Lees alinea 2. In welke zin staat een woord met "heet" erin?',
        uitleg: 'In alinea 2 staat: "Dat heet kiemen." Kiemen is: een zaadje gaat open en begint te groeien.' },
      { vh: 'bewaken', vorm: 'wn', v: 'Eerst komt de stengel boven de grond, en daarna groeit het worteltje.', ok: 'niet', bw: [1, 1],
        hint: 'Zoek in alinea 2 wat er eerst groeit.',
        uitleg: 'In alinea 2 staat: "Eerst groeit er een worteltje naar beneden." De stengel komt daarna.' },
      { vh: 'verwijzen', vorm: 'klik', doel: 'woord', v: 'In alinea 4 staat: "Vogels eten er graag van." Klik op het woord waar "er" naar verwijst.',
        ok: [[3, 3, 'pitten']], al: 3,
        hint: 'Lees de zin vóór "Vogels eten er graag van." Waar eten vogels van?',
        uitleg: 'De zin ervoor gaat over nieuwe pitten. Vogels eten graag van die pitten.' },
      { vh: 'infereren', vorm: 'mc', v: 'Waarom staat een zonnebloem graag op een zonnige plek?',
        o: [{ t: 'Met zonlicht maakt de plant zijn eigen eten', ok: 1 }, { t: 'In de zon groeit het worteltje naar beneden', f: 'verkeerdeplek' }, { t: 'Bijen houden niet van schaduw en regen', f: 'eigen' }],
        bw: [2, 3], hint: 'Lees alinea 3. Wat doet de plant met het zonlicht?',
        uitleg: 'In alinea 3 staat dat de bladeren zonlicht vangen en dat de plant zo zelf zijn eten maakt. Meer zon is dus meer eten.' }
    ] },

  { id: 'nt-skelet', dom: 'M', sub: 'lichaam', niv: 4, titel: 'Wat je skelet allemaal doet', struct: 'opsomming',
    sam: 'Je skelet geeft je lichaam steun, beschermt je organen en helpt je bewegen, samen met je spieren.',
    al: [
      ['Een volwassene heeft ongeveer tweehonderd botten.', 'Samen heten ze het skelet.', 'Een baby heeft er zelfs meer, maar een deel groeit later aan elkaar vast.', 'Je skelet heeft drie belangrijke taken.'],
      ['De eerste taak is steun geven.', 'Zonder botten zou je in elkaar zakken, net als een tent zonder stokken.', 'Je ruggengraat houdt je rechtop.', 'Hij bestaat uit een rij kleine botjes boven elkaar: de wervels.'],
      ['De tweede taak is beschermen.', 'Je schedel is een harde helm om je hersenen.', 'Je ribben vormen een kooi rond je hart en je longen.', 'Als je valt, vangen die botten de klap op.'],
      ['De derde taak is bewegen.', 'Op de plek waar twee botten beweeglijk aan elkaar zitten, heb je een gewricht.', 'Je knie en je elleboog zijn gewrichten.', 'Spieren zitten met pezen aan je botten vast.', 'Als een spier korter wordt, trekt hij aan het bot en beweeg je.', 'Botten kunnen dus niet zelf bewegen.']
    ],
    vragen: [
      { vh: 'structuur', vorm: 'mc', v: 'Hoe is de tekst opgebouwd?',
        o: [{ t: 'Na de inleiding komt elke alinea een taak van het skelet', ok: 1 }, { t: 'Elke alinea vertelt over een ander bot', f: 'structuur' }, { t: 'De tekst vertelt hoe een baby groeit tot een volwassene', f: 'deel' }],
        hint: 'Lees de eerste zin van alinea 2, 3 en 4. Wat valt je op?',
        uitleg: 'Alinea 1 zegt dat het skelet drie taken heeft. Daarna begint elke alinea met een taak: de eerste, de tweede en de derde.' },
      { vh: 'woord', vorm: 'klik', doel: 'woord', v: 'Klik in alinea 2 op het woord voor de kleine botjes van je ruggengraat.',
        ok: [[1, 3, 'wervels']], al: 1,
        hint: 'Het woord staat achter een dubbele punt.',
        uitleg: 'Er staat: "een rij kleine botjes boven elkaar: de wervels." De botjes van je ruggengraat heten wervels.' },
      { vh: 'bewaken', vorm: 'wn', v: 'Een baby heeft minder botten dan een volwassene.', ok: 'niet', bw: [0, 2],
        hint: 'Zoek in alinea 1 wat er over een baby staat.',
        uitleg: 'Er staat: "Een baby heeft er zelfs meer." Een baby heeft dus juist méér botten.' },
      { vh: 'signaal', vorm: 'klik', doel: 'zin', v: 'Klik op de zin die zegt waardoor je beweegt.',
        ok: [[3, 4]], al: 3,
        hint: 'Zoek in alinea 4 een zin met "Als ... dan" of "en beweeg je".',
        uitleg: '"Als een spier korter wordt, trekt hij aan het bot en beweeg je." Die zin geeft de oorzaak van bewegen.' },
      { vh: 'infereren', vorm: 'mc', v: 'Waarom draag je een helm als je gaat skaten?',
        o: [{ t: 'Om je schedel extra te helpen je hersenen te beschermen', ok: 1 }, { t: 'Omdat je schedel nog zacht is, net als bij een baby', f: 'omgekeerd' }, { t: 'Om je ruggengraat bij het skaten rechtop te houden', f: 'verkeerdeplek' }],
        bw: [2, 1], hint: 'Lees alinea 3. Wat beschermt je hersenen al?',
        uitleg: 'Je schedel is al een harde helm om je hersenen. Een skatehelm geeft bij een harde val extra bescherming.' }
    ] },

  { id: 'nt-onweer', dom: 'K', sub: 'licht', niv: 5, titel: 'Eerst de flits, dan de knal', struct: 'oorzaak',
    sam: 'Bij onweer zie je de bliksem eerder dan je de donder hoort, omdat licht veel sneller gaat dan geluid; zo kun je ook uitrekenen hoe ver het onweer is.',
    al: [
      ['Bij onweer ontstaan bliksem en donder op precies hetzelfde moment.', 'De bliksem is een enorme vonk van elektriciteit tussen een wolk en de grond.', 'Die vonk maakt de lucht in een flits gloeiend heet.', 'De hete lucht zet zo snel uit dat er een harde knal ontstaat: de donder.'],
      ['Toch zie je eerst de flits en hoor je pas later de knal.', 'Dat komt doordat licht en geluid niet even snel gaan.', 'Licht gaat zo snel dat het bijna meteen bij je is.', 'Geluid is veel trager.', 'Het legt ongeveer een kilometer af in drie seconden.'],
      ['Daarom kun je zelf uitrekenen hoe ver het onweer is.', 'Tel de seconden vanaf de flits tot je de donder hoort.', 'Deel dat getal door drie.', 'Tel je negen seconden, dan is het onweer ongeveer drie kilometer ver weg.', 'Wordt het aantal seconden steeds kleiner, dan komt het onweer dichterbij.'],
      ['Hoor je de donder vrijwel meteen na de flits, dan is het onweer heel dichtbij.', 'Zoek dan een veilige plek op, zoals een huis of een auto.', 'Ga niet onder een boom staan en blijf uit het water.']
    ],
    vragen: [
      { vh: 'signaal', vorm: 'mc', v: 'Waarom hoor je de donder later dan je de bliksem ziet?',
        o: [{ t: 'Geluid gaat veel langzamer dan licht', ok: 1 }, { t: 'De donder ontstaat pas na de bliksem', f: 'omgekeerd' }, { t: 'De wolk houdt het geluid even tegen', f: 'eigen' }, { t: 'De lucht wordt gloeiend heet', f: 'deel' }],
        bw: [1, 1], hint: 'Zoek in alinea 2 de zin met "Dat komt doordat".',
        uitleg: '"Dat komt doordat licht en geluid niet even snel gaan." Bliksem en donder ontstaan tegelijk, maar het geluid is trager.' },
      { vh: 'verwijzen', vorm: 'klik', doel: 'woord', v: 'In alinea 1 staat: "Die vonk maakt de lucht in een flits gloeiend heet." Klik in de zin ervoor op het woord waar "Die vonk" naar verwijst.',
        ok: [[0, 1, 'bliksem']], al: 0,
        hint: 'Welk ding wordt in de zin ervoor een enorme vonk genoemd?',
        uitleg: 'In de zin ervoor staat: "De bliksem is een enorme vonk." Met "Die vonk" wordt de bliksem bedoeld.' },
      { vh: 'infereren', vorm: 'wn', v: 'Tel je twaalf seconden tussen flits en donder, dan is het onweer ongeveer vier kilometer ver.', ok: 'waar', bw: [2, 2],
        hint: 'Gebruik de regel uit alinea 3: deel het aantal seconden door drie.',
        uitleg: 'Twaalf gedeeld door drie is vier. Het onweer is dus ongeveer vier kilometer ver.' },
      { vh: 'bewaken', vorm: 'klik', doel: 'zin', v: 'Klik op de zin die vertelt hoe je merkt dat het onweer dichterbij komt.',
        ok: [[2, 4]], al: 2,
        hint: 'Het gaat over het aantal seconden dat steeds verandert.',
        uitleg: '"Wordt het aantal seconden steeds kleiner, dan komt het onweer dichterbij."' },
      { vh: 'kritisch', vorm: 'mc', v: 'Jesse zegt: "Bliksem en donder ontstaan niet tegelijk, want je hoort de donder later." Wat vind je daarvan?',
        o: [{ t: 'Klopt niet: ze ontstaan tegelijk, maar geluid is trager', ok: 1 }, { t: 'Klopt: wat je later hoort, is ook echt later ontstaan', f: 'kritisch' }, { t: 'Klopt: de donder ontstaat pas als de wolk weer afkoelt', f: 'eigen' }],
        bw: [0, 0], hint: 'Lees de eerste zin van de tekst nog eens.',
        uitleg: 'De tekst zegt dat ze op precies hetzelfde moment ontstaan. Dat je de donder later hoort, komt door de snelheid van geluid.' }
    ] },

  { id: 'nt-waterdruppel', dom: 'A', sub: 'aarde', niv: 6, titel: 'De lange reis van een waterdruppel', struct: 'tijd',
    sam: 'Water gaat steeds rond in de waterkringloop: het verdampt, condenseert tot wolken, valt als neerslag en stroomt terug naar zee.',
    al: [
      ['Het water dat je vandaag drinkt, is heel oud.', 'Misschien zat een druppel ervan ooit in de zee bij Afrika of in een gletsjer in de bergen.', 'Er komt op aarde namelijk bijna geen nieuw water bij.', 'Hetzelfde water gaat steeds opnieuw rond in de waterkringloop.'],
      ['De reis begint vaak in zee.', 'De zon verwarmt het water aan het oppervlak.', 'Daardoor verdampt een deel: het wordt onzichtbare waterdamp.', 'Het zout blijft in de zee achter, dus waterdamp is zoet.', 'Ook uit meren, rivieren en de bladeren van planten verdampt water.'],
      ['Warme lucht met waterdamp stijgt op.', 'Hoger in de lucht is het kouder.', 'Daar condenseert de waterdamp tot heel kleine druppeltjes of ijskristallen.', 'Miljarden van die druppeltjes samen vormen een wolk.', 'Botsen ze tegen elkaar, dan worden ze groter en zwaarder.'],
      ['Uiteindelijk zijn de druppels te zwaar om te blijven zweven.', 'Dan vallen ze als regen, hagel of sneeuw naar beneden.', 'Dat heet neerslag.', 'Een deel zakt in de grond en wordt grondwater.', 'Een ander deel stroomt via sloten en rivieren terug naar zee.'],
      ['In zee begint de reis opnieuw.', 'Zo kan een druppel in een paar weken rondgaan, maar ook duizenden jaren vastzitten in ijs of diep in de grond.']
    ],
    vragen: [
      { vh: 'structuur', vorm: 'mc', v: 'Welke volgorde past bij de reis van de druppel in deze tekst?',
        o: [{ t: 'verdampen, condenseren, neerslag, terug naar zee', ok: 1 }, { t: 'condenseren, verdampen, terug naar zee, neerslag', f: 'structuur' }, { t: 'neerslag, verdampen, grondwater, gletsjer', f: 'verkeerdeplek' }, { t: 'verdampen, zout, wolk, gletsjer', f: 'deel' }],
        hint: 'Kijk per alinea wat er met het water gebeurt. Alinea 2, 3 en 4 zijn de stappen.',
        uitleg: 'Alinea 2: verdampen. Alinea 3: condenseren tot een wolk. Alinea 4: neerslag en terug naar zee. Daarna begint het opnieuw.' },
      { vh: 'bewaken', vorm: 'wn', v: 'Waterdamp die uit zee opstijgt, is zout.', ok: 'niet', bw: [1, 3],
        hint: 'Zoek in alinea 2 wat er met het zout gebeurt.',
        uitleg: 'Er staat: "Het zout blijft in de zee achter, dus waterdamp is zoet."' },
      { vh: 'woord', vorm: 'klik', doel: 'woord', v: 'Klik in alinea 3 op het woord dat betekent: van waterdamp weer water worden.',
        ok: [[2, 2, 'condenseert']], al: 2,
        hint: 'Het gebeurt als de waterdamp hoger in de lucht afkoelt.',
        uitleg: '"Daar condenseert de waterdamp tot heel kleine druppeltjes." Condenseren is van gas weer vloeistof worden.' },
      { vh: 'infereren', vorm: 'mc', v: 'Waarom zegt de tekst dat het water dat je drinkt heel oud is?',
        o: [{ t: 'Hetzelfde water gaat al heel lang steeds rond', ok: 1 }, { t: 'Drinkwater komt altijd uit een gletsjer in de bergen', f: 'letterlijk' }, { t: 'Water wordt pas drinkbaar als het duizenden jaren in ijs zat', f: 'eigen' }],
        bw: [0, 2], hint: 'Lees de zin met "namelijk" in alinea 1.',
        uitleg: '"Er komt op aarde namelijk bijna geen nieuw water bij." Het water is dus al heel lang rondgegaan.' },
      { vh: 'signaal', vorm: 'klik', doel: 'zin', v: 'Klik op de zin die zegt waardoor de druppels naar beneden vallen.',
        ok: [[3, 0]], al: 3,
        hint: 'Zoek in alinea 4 de zin over de druppels die niet meer kunnen zweven.',
        uitleg: '"Uiteindelijk zijn de druppels te zwaar om te blijven zweven." Daarom vallen ze als neerslag.' },
      { vh: 'kritisch', vorm: 'wn', v: 'Volgens de tekst duurt de reis van een druppel altijd een paar weken.', ok: 'niet', bw: [4, 1],
        hint: 'Lees de laatste zin van de tekst.',
        uitleg: 'Er staat dat het een paar weken kan duren, maar ook duizenden jaren. "Altijd een paar weken" klopt dus niet.' }
    ] },

  { id: 'nt-deeltjes', dom: 'S', sub: 'fase', niv: 7, titel: 'Vast, vloeibaar of gas: het zit in de deeltjes', struct: 'vergelijking',
    sam: 'De fase van een stof wordt bepaald door hoe dicht de deeltjes bij elkaar zitten en hoe snel ze bewegen; verwarmen of afkoelen verandert de fase.',
    al: [
      ['Alle stoffen bestaan uit deeltjes die veel te klein zijn om te zien, zelfs met een gewone microscoop.', 'Met dat idee, het deeltjesmodel, kun je verklaren waarom een stof vast, vloeibaar of gas is.', 'Het verschil zit niet in de deeltjes zelf, maar in hoe ze zich gedragen.'],
      ['In een vaste stof, zoals ijs, zitten de deeltjes dicht op elkaar in een vaste ordening.', 'Ze trekken elkaar sterk aan en kunnen alleen op hun plek trillen.', 'Daardoor heeft een vaste stof een eigen vorm en een vast volume.'],
      ['In een vloeistof, zoals water, zitten de deeltjes ook dicht bij elkaar, maar niet op een vaste plek.', 'Ze kunnen langs elkaar heen schuiven.', 'Daarom heeft een vloeistof wel een vast volume, maar neemt hij de vorm aan van de fles of het glas waar hij in zit.'],
      ['In een gas, zoals waterdamp, zitten de deeltjes ver uit elkaar en bewegen ze snel alle kanten op.', 'Ze trekken elkaar bijna niet aan.', 'Een gas heeft daarom geen eigen vorm en geen vast volume: het vult de hele ruimte.'],
      ['Als je een stof verwarmt, gaan de deeltjes sneller bewegen.', 'Bij het smeltpunt laten ze hun vaste plek los en wordt de stof vloeibaar.', 'Bij het kookpunt ontsnappen ze uit de vloeistof en ontstaat een gas.', 'Bij afkoelen gebeurt het omgekeerde.', 'Let op: de deeltjes zelf worden bij verwarmen niet groter, ze bewegen alleen sneller en hebben meer ruimte nodig.']
    ],
    vragen: [
      { vh: 'structuur', vorm: 'mc', v: 'Welke tekststructuur past het best bij alinea 2, 3 en 4?',
        o: [{ t: 'Vergelijking: drie fasen worden naast elkaar gezet', ok: 1 }, { t: 'Tijdsvolgorde: eerst ijs, dan water, dan waterdamp', f: 'structuur' }, { t: 'Probleem en oplossing: hoe je ijs laat smelten', f: 'eigen' }, { t: 'Opsomming van stoffen die je kunt verwarmen', f: 'deel' }],
        hint: 'Kijk waar elke alinea over gaat en wat er steeds wordt vergeleken.',
        uitleg: 'Elke alinea beschrijft dezelfde dingen (afstand, beweging, vorm en volume) voor een andere fase. Zo worden de fasen vergeleken.' },
      { vh: 'bewaken', vorm: 'klik', doel: 'zin', v: 'Klik op de zin die een veelgemaakte denkfout over verwarmen rechtzet.',
        ok: [[4, 4]], al: 4,
        hint: 'Zoek een zin die begint met een waarschuwing.',
        uitleg: '"Let op: de deeltjes zelf worden bij verwarmen niet groter." Veel mensen denken dat wel.' },
      { vh: 'infereren', vorm: 'wn', v: 'Je kunt een gas in een kleine spuit samendrukken, maar water bijna niet.', ok: 'waar', bw: [3, 0],
        hint: 'Vergelijk alinea 3 en 4. Waar zit veel lege ruimte tussen de deeltjes?',
        uitleg: 'In een gas zitten de deeltjes ver uit elkaar, dus je kunt ze dichter op elkaar drukken. In water zitten ze al dicht bij elkaar.' },
      { vh: 'woord', vorm: 'klik', doel: 'woord', v: 'Klik in alinea 1 op het woord voor het idee dat alle stoffen uit kleine deeltjes bestaan.',
        ok: [[0, 1, 'deeltjesmodel']], al: 0,
        hint: 'Het woord staat tussen twee komma’s.',
        uitleg: '"Met dat idee, het deeltjesmodel, kun je verklaren ..." Het deeltjesmodel is het idee dat stoffen uit deeltjes bestaan.' },
      { vh: 'signaal', vorm: 'mc', v: 'Waarom neemt een vloeistof de vorm aan van het glas?',
        o: [{ t: 'De deeltjes zitten niet vast en schuiven langs elkaar', ok: 1 }, { t: 'De deeltjes trekken elkaar helemaal niet aan', f: 'verkeerdeplek' }, { t: 'De deeltjes worden groter als het glas warm is', f: 'omgekeerd' }, { t: 'Een vloeistof heeft geen vast volume', f: 'letterlijk' }],
        bw: [2, 2], hint: 'In alinea 3 staat "Daarom". Wat staat er vlak daarvoor?',
        uitleg: 'De deeltjes kunnen langs elkaar heen schuiven. Daarom past een vloeistof zich aan de vorm van het glas aan.' }
    ] },

  { id: 'nt-zakdoek', dom: 'T', sub: 'onderzoek', niv: 8, titel: 'Welke zakdoek is het sterkst? Een eerlijke proef', struct: 'probleem',
    sam: 'Noor ontdekt dat ze haar proef met natte zakdoeken pas kan vertrouwen als ze maar één ding verandert en elke meting herhaalt.',
    al: [
      ['Noor ergert zich: haar papieren zakdoek scheurt altijd zodra hij nat wordt.', 'In de winkel staan drie merken, en op alle drie de pakjes staat dat ze extra sterk zijn.', 'Ze besluit het zelf te onderzoeken.', 'Haar onderzoeksvraag is: welk merk zakdoek houdt nat het meeste gewicht?'],
      ['Haar eerste proef gaat mis.', 'Ze maakt van merk A een klein hoekje nat en van merk B de hele zakdoek.', 'Daarna legt ze er knikkers op tot hij scheurt.', 'Merk A wint ruim, maar haar broer wijst haar op een probleem: ze heeft twee dingen tegelijk veranderd.', 'Is merk A echt sterker, of was die zakdoek gewoon minder nat?'],
      ['Noor bedenkt daarom een eerlijke proef.', 'Ze verandert maar één ding: het merk.', 'Al het andere houdt ze gelijk: even grote stukken, steeds vijf theelepels water en dezelfde knikkers.', 'Ze spant elke zakdoek over een beker met een elastiekje en legt de knikkers één voor één in het midden.', 'Wat ze meet, is het aantal knikkers tot de zakdoek scheurt.'],
      ['Ook doet ze elke meting drie keer.', 'Eén keer meten kan toevallig een rare uitkomst geven, bijvoorbeeld door een zwakke plek in het papier.', 'Ze schrijft alles op in een tabel en berekent per merk het gemiddelde.', 'Merk C houdt gemiddeld twaalf knikkers, merk A negen en merk B zeven.'],
      ['Haar conclusie is dat merk C nat het sterkst is.', 'Wel schrijft ze erbij dat ze maar één pakje per merk heeft getest.', 'Een volgende keer wil ze pakjes uit verschillende winkels proberen, om te zien of de uitkomst dan hetzelfde blijft.']
    ],
    vragen: [
      { vh: 'structuur', vorm: 'mc', v: 'Wat was het probleem met Noors eerste proef?',
        o: [{ t: 'Ze veranderde het merk én hoe nat de zakdoek was', ok: 1 }, { t: 'Ze gebruikte knikkers in plaats van gewichtjes', f: 'eigen' }, { t: 'Merk A won te ruim', f: 'letterlijk' }, { t: 'Ze deed elke meting drie keer', f: 'verkeerdeplek' }],
        bw: [1, 3], hint: 'Lees wat haar broer zegt in alinea 2.',
        uitleg: 'Haar broer zegt dat ze twee dingen tegelijk heeft veranderd: het merk en hoe nat de zakdoek was. Dan weet je niet waardoor het verschil komt.' },
      { vh: 'woord', vorm: 'klik', doel: 'zin', v: 'Klik op de zin die zegt wat Noor in haar eerlijke proef meet.',
        ok: [[2, 4]], al: 2,
        hint: 'Zoek in alinea 3 de zin met "meet".',
        uitleg: '"Wat ze meet, is het aantal knikkers tot de zakdoek scheurt." Dat is wat ze meet.' },
      { vh: 'signaal', vorm: 'wn', v: 'Noor doet elke meting drie keer omdat één meting toevallig een rare uitkomst kan geven.', ok: 'waar', bw: [3, 1],
        hint: 'Lees alinea 4. Welke reden geeft de tekst voor het herhalen?',
        uitleg: '"Eén keer meten kan toevallig een rare uitkomst geven." Daarom herhaalt ze elke meting.' },
      { vh: 'verwijzen', vorm: 'klik', doel: 'woord', v: 'In alinea 2 staat: "Is merk A echt sterker, of was die zakdoek gewoon minder nat?" Klik in de zin over haar eerste proef op het woord dat laat zien waarom die zakdoek minder nat was.',
        ok: [[1, 1, 'hoekje']], al: 1,
        hint: 'Hoeveel van merk A maakte ze nat?',
        uitleg: 'Van merk A maakte ze maar een klein hoekje nat. "Die zakdoek" is de zakdoek van merk A.' },
      { vh: 'kritisch', vorm: 'mc', v: 'Waarom schrijft Noor erbij dat ze maar één pakje per merk heeft getest?',
        o: [{ t: 'Haar conclusie geldt misschien niet voor alle pakjes', ok: 1 }, { t: 'Ze wil laten zien dat merk C toch niet het sterkst is', f: 'kritisch' }, { t: 'Op de pakjes stond al dat ze extra sterk zouden zijn', f: 'verkeerdeplek' }],
        bw: [4, 1], hint: 'Lees de laatste alinea. Wat wil ze een volgende keer doen?',
        uitleg: 'Een goede onderzoeker noemt de grenzen van haar onderzoek. Met één pakje per merk weet ze niet zeker of het voor elk pakje geldt.' },
      { vh: 'infereren', vorm: 'wn', v: 'Merk B is volgens Noors metingen nat het zwakst.', ok: 'waar', bw: [3, 3],
        hint: 'Kijk naar de gemiddelden in alinea 4.',
        uitleg: 'Merk B houdt gemiddeld zeven knikkers, minder dan A (negen) en C (twaalf). B is dus het zwakst.' }
    ] }
];
if (typeof module !== 'undefined') module.exports = { LO_TEKSTEN };
