# Verantwoording: kerndoelen en privacy

## Op welke kerndoelen is Natuur & Techniek op Niveau gebaseerd?

De inhoud volgt het leergebied **mens en natuur** uit de nieuwe kerndoelen van SLO. Dat leergebied vervangt het oude
"oriëntatie op jezelf en de wereld" (natuur en techniek) op de basisschool en "mens en natuur" in de onderbouw van het
voortgezet onderwijs.

**Bron:** SLO, *Definitieve conceptkerndoelen mens en natuur, inclusief toelichtingsdocument* (21 november 2025),
slo.nl/publish/pages/23184/kerndoelen-en-toelichtingsdocument-mens-en-natuur.pdf. De kerndoelen zijn opgeleverd aan OCW, maar
nog niet vastgelegd in wet- en regelgeving. De PO-set heeft 4 kerndoelen (29–32), de VO-onderbouwset 5 (29–33) met aanvullingen
voor havo/vwo. De kerndoelen maken geen onderscheid naar niveau of leerweg. Het onderdeel "Te denken valt aan" is niet wettelijk
en is niet gebruikt.

### Kerndoelen en de app

| Kerndoel (PO / VO) | Doelzinnen | Waar in de app |
|---|---|---|
| PO 29 / VO 29 Natuurwetenschappen en technologie | A leefomgeving en beroepen, B denkwijzen, C werkwijzen, D aard van natuurwetenschap, (VO) E gevaren en noodhulp | Techniek en onderzoek (onderzoeken, ontwerpen, beroepen, feit en mening, eerlijk werken), Proefjes, denkvragen over oorzaak en gevolg, systemen en kringlopen in alle domeinen; gevaren en noodhulp in Mens (112, verbranding, stroom) en Aarde (onweer, code rood) |
| PO 30 / VO 30 Natuurkundige verschijnselen en technische systemen | A technische systemen, B stoffen (PO), C licht, geluid, energie en krachten; VO: B krachten en beweging, C schakelingen en energie, D optica (havo/vwo) | Krachten en energie (krachten, licht en geluid, energie en elektriciteit, rekenen met snelheid, druk, vermogen en energie), Techniek om je heen, lenzen en beeldvorming op niveau 9–12 |
| VO 31 Scheikundige verschijnselen | A deeltjes, fasen, scheiden, reacties, reactiesnelheid (havo/vwo: atoombouw), B chemische processen en circulariteit | Stoffen en materialen (eigenschappen, fasen en deeltjesmodel, scheiden, reacties, reactiesnelheid, katalysator, circulaire productie, atoombouw, rekenen met dichtheid) |
| PO 31 / VO 32 Organismen en gezondheid | PO: A organismen (bouw, werking, levenscyclus, voortplanting), B leefstijl, gezondheid en ziekte. VO: A bouw en werking (cellen, organen, micro-organismen, voedselproductie, biotechnologie), B voortbestaan (voortplanting, evolutie; havo/vwo DNA, celdeling), C leefstijl en gezondheid, D relationele en seksuele gezondheid. De PO-indeling volgt de kerndoelen van 21-11-2025 (EK-document, SLO juli 2026) en is pas definitief bij de vaststelling van de AMvB | Mens en gezondheid, Dieren en planten. Relationele en seksuele gezondheid alleen met feitelijke, leeftijdsgeschikte vragen: grenzen en toestemming, soa en hiv (alleen klas 1–3), hulp (Kindertelefoon, Helpwanted) |
| PO 32 / VO 33 Systeem aarde | A aarde (dag en nacht, seizoenen, getijden, landschap, plaattektoniek, verwering, erosie), B weer, klimaat en water, C ecosystemen (voedselrelaties, kringlopen, successie, evenwicht) | Aarde en heelal, Dieren en planten (samenleven in de natuur) |

Per leerdoel staat de koppeling in `kerndoelen/koppeling.json` (zelfde vorm als bij Rekenen, Taal en Engels), gemaakt met
`node tools/kerndoelen.js`. Niveau 1–8 krijgt de PO-kerndoelen, niveau 9–12 de VO-kerndoelen. Op de domeinpagina staat bij elk
onderdeel welk kerndoel en welke doelzin erbij hoort.

### Werkwijzen en denkwijzen

- **Werkwijzen:** onderzoeken, ontwerpen en modelleren. In de app: domein *Techniek en onderzoek*, de pagina *Proefjes* en
  volgordevragen over de stappen van onderzoek en ontwerp.
- **Denkwijzen:** patronen, oorzaak en gevolg, structuur en functie, schaal, systemen en modellen, kringlopen. In de app:
  vragen over voedselwebben en ecosystemen, kringlopen (water, koolstof), regelsystemen (thermostaat, terugkoppeling),
  het deeltjesmodel, en waarom-vragen in alle domeinen.

### Vraagvormen

Meerkeuze, koppelen, volgorde, zelf invullen (vanaf groep 5) en rekenen met formules (klas 1–3, met eerst een uitgewerkt
voorbeeld en een invulstap). In groep 3 en 4 eerst tikken, daarna pas typen.

### Denkfouten en weerleggende uitleg

Bij natuur en techniek hebben kinderen vaak een eigen verklaring die logisch voelt maar niet klopt, zoals "zware dingen vallen
sneller" of "de maan geeft zelf licht". De app heeft een vaste lijst van 32 van zulke denkfouten (`src/inhoud/n8zz-denkfouten.js`),
elk met minstens vier vragen waarin de denkfout als fout antwoord staat. Wie dat antwoord kiest, krijgt een weerlegging: de
denkfout wordt één keer genoemd en direct gevolgd door de juiste uitleg met het waarom ("Veel mensen denken …, maar …").
Weerleggende teksten helpen leerlingen beter een denkfout los te laten dan gewone uitleg
([Schroeder & Kucera, 2022](https://link.springer.com/article/10.1007/s10648-021-09656-z)). De docent ziet per klas welke
denkfouten het vaakst voorkomen, met een tip voor een korte instructie. Controle: `node tools/denkfouttest.js`.

Ook bij de andere meerkeuzevragen krijgt een leerling die fout kiest uitleg over díe keuze: waarom dat antwoord niet klopt en
wat wel klopt, in één of twee korte zinnen (`'tekst § uitleg'` in de vraagbestanden). Zo is bij alle meerkeuzevragen minstens
één foute keuze voorzien van eigen uitleg; de meest verleidelijke foute keuze krijgt die uitleg. Vanaf groep 5 hebben alle
vragen uitleg bij minstens twee foute keuzes; zo krijgt ongeveer 60% van alle foute keuzes een eigen uitleg. Uitgewerkte feedback die
ingaat op het gekozen antwoord werkt beter dan alleen "goed" of "fout" laten zien
([Van der Kleij, Feskens & Eggen, 2015](https://journals.sagepub.com/doi/10.3102/0034654314564881)).
Bij invulvragen werkt het net zo: typt een leerling een veelgemaakt fout antwoord (bijvoorbeeld "magma" waar "lava" hoort),
dan legt de app uit waarom dat woord hier niet past. Dat geldt voor alle 432 invulvragen. Vanaf groep 7 zijn er extra invulvragen bijgekomen (per onderdeel drie in groep 7-8 en drie in klas 1-3): zelf een woord ophalen helpt beter onthouden dan het herkennen tussen keuzes (Roediger & Karpicke, 2006).
Controle: `node tools/feedbackmeting.js --min 90 --min2 90` (in de automatische controle).

### Proefjes met een vaste onderzoekscyclus

Elk proefje (30, van groep 3 tot klas 3) volgt dezelfde stappen: onderzoeksvraag, eerst je eigen verwachting kiezen, de proef
doen, en pas daarna de uitleg, met de vraag of je verwachting klopte. Hoort er een bekende denkfout bij, dan staat de weerlegging
erbij. Dit is de werkwijze voorspellen, waarnemen, verklaren (White & Gunstone, *Probing Understanding*, 1992) en sluit aan bij de
werkwijze onderzoeken uit kerndoel 29C. De gekozen verwachting wordt niet bewaard.

### Meetkaart: eigen metingen en een eigen grafiek

Bij negen proefjes schrijft de leerling zijn metingen in een meetkaart (een tabel met vaste rijen). Waar het kan, rekent de app
het gemiddelde uit en tekent hij met één tik een staaf- of lijngrafiek van de eigen metingen, in dezelfde stijl als de
grafiekvragen. Daarna volgt de vraag "Kijk naar je grafiek: past dat bij wat je verwachtte?". Basisschoolleerlingen houden uit
zichzelf weinig en rommelig gegevens bij, en een vaste tabel helpt hen om meer op te schrijven en daar conclusies uit te trekken
(García-Mila, Andersen & Rojo, *International Journal of Science Education*, 2011). Conclusies trekken uit eigen meetgegevens is
ook in de peiling natuur en techniek van Cito (PPON) een zwak punt. De meetkaart staat alleen in het geheugen van het scherm:
er wordt niets bewaard of verstuurd.

### Eerlijke proef: variabelen benoemen

Bij zes vergelijkende proefjes (vanaf groep 5) beantwoordt de leerling vóór de proef drie vragen: wat verander je, wat meet je
en wat houd je gelijk. Hij krijgt meteen feedback. Een eerlijke proef opzetten (één ding veranderen, de rest gelijk houden) is
een kern van onderzoekend leren en een bekend zwak punt bij leerlingen (Chen & Klahr, *Child Development*, 1999: expliciete
uitleg van de "control of variables strategy" werkt beter dan alleen zelf ontdekken). De antwoorden worden niet bewaard.

### Tekeningen van het lichaam en het heelal

Het oog, het oor, de bloedsomloop en de standen van de maan staan als tekening met letters bij de vragen (groep 7 tot klas 3).
Bij de bloedsomloop en de maanstanden horen de denkfouten "bloed in je aders is blauw" en "maanfasen komen door de schaduw van de
aarde", met weerleggende uitleg.

### Opbouw over de jaren

Elk domein komt op elk niveau terug, een stap dieper. Vragen zijn ingedeeld in vier banden: groep 3–4, groep 5–6, groep 7–8 en
klas 1–3. Op niveau 1 en 2 (groep 3 en 4) wordt elke vraag automatisch voorgelezen.

De kerndoelen zijn aanbodsdoelen: ze schrijven niet voor wat een kind per groep moet kennen. De verdeling over groepen in deze
app is daarom een eigen keuze, in lijn met wat gangbare methodes in die groepen behandelen. Op dezelfde manier zijn de
normen voor de niveautoets (80%) en de oefentoetsen eigen normen.

## Proefjes en veiligheid

De vijftien proefjes gebruiken alleen huishoudelijke spullen. Proefjes met vuur (de kaars onder een glas) vragen uitdrukkelijk om
een volwassene. Proefjes met stroom gebruiken alleen een batterij van 4,5 volt; de app waarschuwt dat het stopcontact
levensgevaarlijk is.

## Privacy

Zelfde opzet als de andere apps van Op Niveau. In testmodus blijft alles op het apparaat. Met een ouderaccount gaat de voortgang
naar de ouderomgeving (Supabase, EU), gekoppeld met een koppelcode; het kind heeft geen e-mailadres of wachtwoord nodig. Die
koppeling staat uit tot de lancering.

## Begrippenlijst

Vaktaal is voor veel leerlingen de grootste drempel bij natuuronderwijs; begrippen expliciet uitleggen en herhalen helpt
(Wellington & Osborne, 2001, *Language and Literacy in Science Education*). De app heeft daarom een begrippenlijst met 221
vakbegrippen, elk met een uitleg van hoogstens 20 woorden in kindertaal, het eerste niveau waarop het begrip voorkomt en het
domein. In de uitleg na een antwoord zijn hoogstens drie begrippen aantikbaar; een tik toont de uitleg, die de app kan
voorlezen. Woorden met een tweede betekenis (zoals *weer* en *vast*) worden niet vanzelf aantikbaar gemaakt.
De lijst staat in `begrippen/begrippen.json` in de vakoverstijgende vorm van Op Niveau (veld `ook`: andere vakken die het
begrip gebruiken, met hetzelfde woord, zoals *grafiek* bij Rekenen en *polder* bij Topo). Voor klas 1 tot en met 3 staan er 59
begrippen in de lijst (zoals *enzym*, *rendement*, *katalysator* en *sterrenstelsel*): vaktaal is bij de overstap naar het
voortgezet onderwijs een grote drempel. Elk van die begrippen komt ook echt in de vragen voor. Opzoeken alleen is niet genoeg: wie een woord zelf ophaalt,
onthoudt het beter (Roediger & Karpicke, 2006). Daarom is er een begrippenspel waarin je woord en uitleg koppelt, in drie
rondes van vier paren uit je eigen band en de band eronder. In één ronde noemt geen uitleg een ander woord uit die ronde,
zodat er maar één goede koppeling is. Het spel bewaart niets. Controle: `node tools/begrippentest.js`.

## Jouw denkfouten

Een misvatting verdwijnt pas als de leerling merkt dat het eigen idee niet klopt (Posner e.a., 1982, *conceptual change*).
De app houdt daarom bij welke denkfouten een leerling vaker kiest. Op de pagina "Leer van je fouten" staat een kaart
"Jouw denkfouten" met per denkfout de weerlegging en, waar dat kan, een proefje om het zelf te zien. Wie daarna twee keer
goed antwoordt op een vraag met die denkfout, ziet hem bij "Overwonnen". Met de knop "Oefen deze denkfout" krijgt de leerling
meteen drie vragen waarin die denkfout als keuze staat: eerst de weerlegging, dan direct toepassen. Weerleggende teksten werken
het best als de leerling het nieuwe idee daarna gebruikt (Schroeder & Kucera, 2022, *Educational Psychology Review*). Deze lijst staat alleen op het apparaat en gaat
nooit naar de server of naar het leerlingdossier. Controle: `node tools/denkfoutenik-test.js`.

## Plaatjes voor groep 3 tot en met 6

Jonge kinderen lezen nog moeizaam. Woord en beeld samen helpen om te begrijpen waar een vraag over gaat (Mayer,
*Multimedia Learning*). Daarom tonen 42 vragen van groep 3 en 4 het onderwerp als plaatje: een koe bij "Hoe heet een jonge koe?",
een citroen bij "Hoe proeft een citroen?". Het plaatje laat nooit het antwoord zien; vragen waarbij je het antwoord op het
plaatje kunt tellen (zoals de poten van een spin) hebben daarom geen plaatje. Elk plaatje heeft een beschrijving voor schermlezers.

In ronde 8 kregen ook 45 vragen voor groep 5 en 6 een plaatje, vooral waarom-vragen over iets uit het dagelijks leven: een
skateboard bij de vraag over een helm, een kompas bij de kompasnaald, een glijbaan bij wrijving. Vragen waarbij het plaatje het
antwoord geeft (een longvleugel bij "Welk orgaan haalt zuurstof uit de lucht?", Saturnus bij de planeet met ringen) hebben geen
plaatje. De test controleert dat de beschrijving van een plaatje geen woord uit het goede antwoord bevat dat niet al in de vraag staat.

## Geen bijna-dubbele vragen

Een leerdoel oefent zijn eigen band én de band eronder. Twee vragen die hetzelfde feit met bijna dezelfde woorden vragen, kunnen
dan vlak na elkaar komen; de tweede overhoort niets nieuws en het kind kan het antwoord van het scherm ervoor overnemen. Een
invulvraag verschijnt op lage niveaus bovendien ook als meerkeuze. `tools/dubbelcheck.js` zoekt daarom in elk onderdeel en in
aangrenzende banden naar vragen met veel dezelfde woorden of met hetzelfde antwoord en een gelijke aanwijzing. In ronde 8 zijn zo
ruim vijftig vragen vervangen of vanuit een andere kant gevraagd (bijvoorbeeld "Welke planeet heeft een enorme storm, de Grote
Rode Vlek?" in plaats van een tweede keer "Welke planeet is de grootste?"). Hetzelfde feit vanuit een andere aanwijzing
ophalen versterkt het onthouden juist (gevarieerd oefenen). Bewuste tegenstellingen, zoals slagader en ader, staan op een
nagekeken lijst.

## Natuur buiten: strand en natuurpaspoort

Het Noordzeestrand is toegevoegd als gebied met drie eigen opdrachten: de vloedlijn onderzoeken, eb en vloed meten en schelpen
sorteren. De feiten zijn nagekeken: het is ongeveer twee keer per dag hoog water en daartussen zit ongeveer zes uur; ronde gaatjes
in schelpen worden geboord door de tepelhoorn, een roofslak; het zwarte zakje met vier punten is het eikapsel van een rog. Omdat
het strand aan zee ligt, krijgt het eigen veiligheidsregels (alleen zwemmen bij een strandpost, ruim afstand tot zeehonden (advies Ecomare), kwallen
niet aanraken, niet op strekdammen klimmen). De tijden van hoog en laag water zoeken kinderen op bij Rijkswaterstaat (Waterinfo).

Het natuurpaspoort beloont terugkomen in een ander seizoen: dezelfde opdracht levert elk seizoen een nieuwe stempel op. Dat sluit
aan bij de terugkom-opdracht en bij hoe natuuronderzoekers werken (fenologie: dezelfde plek steeds opnieuw bekijken). Het
paspoort staat alleen op het apparaat en bewaart per opdracht alleen in welk seizoen die gedaan is: geen datum, plaats of naam.

## Leg het uit

Wie in eigen woorden uitlegt waarom iets gebeurt, begrijpt en onthoudt het beter dan wie alleen de uitleg leest: het
zelfuitleg-effect (Chi e.a., 1994) en leren door uitleggen (Fiorella en Mayer, *Learning as a Generative Activity*, 2015).
Daarom heeft de app vanaf groep 5 negenenveertig verschijnselen om zelf uit te leggen, minstens vijf per domein, zoals "Waarom drijft een
ijsblokje op water?". Het kind schrijft of zegt de uitleg, vinkt daarna zelf aan welke kernpunten erin zaten en ziet dan een
voorbeelduitleg. Zelf nakijken met een duidelijke lijst kernpunten werkt beter dan een cijfer van de computer, en de app kan
een vrij geschreven uitleg niet betrouwbaar nakijken. De getypte tekst blijft alleen op het scherm en wordt nergens bewaard of
verstuurd.

## Lees en ontdek

Natuur & Techniek is ook een leesvak: kinderen lezen informatieve teksten en moeten daar dingen uit halen. Begrijpend lezen
gaat beter als je al iets weet van het onderwerp (Recht en Leslie, 1988) en kennis groeit door veel over echte onderwerpen
te lezen. Daarom heeft de app vanaf groep 5 korte
vakteksten, één per onderdeel, bijvoorbeeld over de zonnebloem, je skelet, onweer, slaap, roest en een robotstofzuiger. Op het apparaat staat alleen welke teksten het kind heeft uitgelezen, zodat het een vinkje ziet; antwoorden en scores worden niet bewaard.

De teksten en vragen volgen hetzelfde formaat als Begrijpend Lezen op Niveau, zodat beide vakken elkaar versterken: elke
tekst heeft een leesniveau (zinslengte en LIX volgens dezelfde norm), elke vraag oefent een vaste leeshandeling (woord,
verwijzen, signaalwoord, structuur, afleiden, bewaken, kritisch lezen) en elke foute keuze hoort bij een bekende denkfout
van lezers. Na het antwoord licht de zin op waar het bewijs staat. Nooit drie keuzevragen achter elkaar, en het goede
antwoord is niet opvallend het langst. De test `tools/leesontdektest.js` controleert dat bij elke wijziging.

Voorlezen mag altijd, net als bij Begrijpend Lezen op Niveau: er is een knop voor de tekst en een knop voor de vraag met
de keuzes. We toetsen hier het begrijpen en het leren over natuur, niet het technisch lezen. Zo hoeven kinderen met
leesproblemen niets aan te zetten.

**Weet je het nog?** Kennis uit een tekst onthoud je beter als je die later nog eens ophaalt (gespreid ophalen). We maken
daarvoor geen eigen planning: komt een leerdoel terug op een van de vaste herhaalmomenten (2 dagen, 1 week, 2 weken, 1 maand,
2 maanden) en heeft het kind een tekst van hetzelfde onderdeel gelezen, dan volgt na de feedback één vraag over die tekst.
Er is geen score en er wordt niets bewaard.
