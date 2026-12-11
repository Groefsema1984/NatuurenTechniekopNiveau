# Natuur & Techniek op Niveau

Eén adaptieve leerlijn natuur en techniek van **groep 3 tot en met klas 3**, gebouwd op het leergebied mens en natuur van de
SLO-kerndoelen (definitieve conceptkerndoelen mens en natuur, november 2025; zie VERANTWOORDING.md). Een losse app van Op Niveau, met dezelfde motor als Geschiedenis,
Taal en Rekenen op Niveau (adaptief oefenen, foutenbank, herhaalplanning, instaptoets, niveautoets, oefentoetsen, docentenscherm,
ouders, offline wachtrij) en de huisstijl Op Niveau v1 (vakkleur natuur #2E7D32, banner #8FD67E).

**Status: niet live.** Geen domein, geen GitHub Pages, `robots.txt` met `Disallow: /` en `noindex` in de pagina. De koppeling met de
ouderomgeving staat uit (`GEZIN.url` is leeg in `src/gezin.js`) tot de lancering.

| Niveau | Doelgroep | Voorbeelden |
|---|---|---|
| 1 | groep 3 | je lichaam en zintuigen, dieren en planten om je heen, het weer (alles wordt voorgelezen) |
| 2 | groep 4 | groeien, eten en drinken, drijven en zinken, dag en nacht (voorgelezen) |
| 3 | groep 5 | skelet en spieren, levenscycli, vast en vloeibaar, magneten |
| 4–5 | groep 6 | organen, voedselketens, licht en schaduw, de stroomkring, een eerlijke proef |
| 6–7 | groep 7 | bloedsomloop en ademhaling, ecosystemen, oplossen, energie, waterkringloop, zonnestelsel |
| 8 | groep 8 | puberteit, evolutie, verbranden, elektriciteit, duurzaamheid |
| 9–11 | klas 1–3 | cellen, fotosynthese, deeltjesmodel, dichtheid, reacties, hefboom, formules voor snelheid en vermogen |
| 12 | klas 3 havo/vwo | alles door elkaar |

Doel per schooltype: vmbo tot niveau 11, havo en vwo tot niveau 12.

Zes domeinen met elk drie onderdelen (achttien in totaal):

- **Mens en gezondheid**: bouw van je lichaam; zintuigen, zenuwen en bewegen; gezond leven en groeien
- **Dieren en planten**: dieren; planten; samenleven in de natuur (voedselketens, ecosystemen, evolutie)
- **Stoffen en materialen**: eigenschappen; vast, vloeibaar en gas; mengen, scheiden en reacties
- **Krachten en energie**: krachten en bewegen; licht en geluid; energie en elektriciteit
- **Aarde en heelal**: weer en klimaat; aarde, water en duurzaamheid; zon, maan en heelal
- **Techniek en onderzoek**: onderzoeken en proefjes; ontwerpen en maken; techniek om je heen

Vraagvormen: meerkeuze, koppelen, volgorde, zelf invullen (vanaf groep 5) en rekenen met formules met een uitgewerkt voorbeeld (klas 1–3).

Elke vraag hoort bij een band (groep 3–4, 5–6, 7–8, klas 1–3). Een leerdoel op een niveau kiest uit de eigen band en de band
eronder, zodat de stof steeds terugkomt (spiraal) maar nooit vooruitloopt.

Extra in deze app:

- **Jouw natuurkaart** op het dashboard: zes balken die vollopen, met een bolletje per onderdeel.
- **Leg het uit** (`src/leguit.js`, vanaf groep 5): 49 verschijnselen (minstens 5 per domein): bij elke bekende denkfout één. Het kind legt in eigen woorden uit waarom iets
  gebeurt (typen of hardop), vinkt daarna zelf de kernpunten aan en ziet hoe je het kunt uitleggen. De getypte tekst wordt nergens
  bewaard of verstuurd.
- **Lees en ontdek** (`src/leesontdek.js`, teksten in `src/leesontdek-teksten.js`, vanaf groep 5): korte vakteksten met
  vragen in het formaat van Begrijpend Lezen op Niveau (leesniveau, vraaghandeling, meerkeuze, waar/niet waar/staat er niet,
  klik de zin of het woord). 18 teksten, één per onderdeel, van groep 5 tot en met klas 3. Voor groep 3 en 4 heet het **Kijk en ontdek**: 6 korte teksten met een plaatje dat niet wordt voorgelezen. Na een vraag licht de bewijszin op. Voorlezen kan altijd. Alleen welke teksten zijn uitgelezen staat op het apparaat (sleutel ntniveau-gelezen).
- **Plaatjes voor groep 3 tot en met 6** (`src/inhoud/n8zy-plaatjes.js`): 87 vragen tonen het onderwerp als plaatje (`{p_id}vraag`), nooit het antwoord.
- **Begrippen** (`src/begrippen.js`, lijst in `begrippen/begrippen.json`): 221 vakbegrippen (59 voor klas 1-3) met korte uitleg en voorlezen; in de uitleg na een antwoord aantikbaar. Met het begrippenspel koppel je woord en uitleg (3 rondes van 4, bewaart niets). Test: `node tools/begrippentest.js`.
- **Jouw denkfouten** (`src/denkfoutenik.js`): op de pagina "Leer van je fouten" een kaart met de denkfouten die je vaker maakte, met de weerlegging, een passend proefje en de knop "Oefen deze denkfout" (3 vragen waarin die denkfout als keuze staat; elke denkfout heeft vanaf groep 5 minstens 3 vragen). Alleen op het apparaat (eigen sleutel `ntniveau-denkfouten`), gaat nooit naar de server. Test: `node tools/denkfoutenik-test.js`.
- **Proefjes**: dertig veilige proefjes met gewone spullen (verwachting, proef, uitkomst, waarom), per band vrijgegeven. Een gedaan proefje telt mee als oefentijd (echte tijd, hoogstens 15 minuten, één keer per proefje per dag) en daarna volgt een check van 5 vragen.
- **Natuur buiten**: praktijkopdrachten per natuurgebied voor ouders en scholen (`src/natuurbuiten.js`). Kies een gebied en een
  leeftijdsgroep (groep 3–4, 5–6, 7–8, klas 1–3); je krijgt een seizoenszoekkaart om te printen, een sporendetective, luisteren in de
  natuur, water onderzoeken (bij gebieden met water), een natuurdagboek op papier, een terugkom-opdracht en de natuurregels, plus
  opdrachten die bij het gebied horen. Eerste regio: Noord-Holland (Schoorlse Duinen, Noordhollands Duinreservaat, Noordzeestrand met
  vloedlijn, eb en vloed en schelpen, polders rond Alkmaar). Gebieden aan zee of water hebben eigen veiligheidsregels. Het
  **natuurpaspoort** geeft een stempel per gedane opdracht per seizoen, met mijlpalen en de stempel Vier seizoenen; het staat
  alleen op het apparaat (`ntniveau-paspoort`, alleen opdracht + seizoen, geen datum of plaats). Anoniem door ontwerp: alleen een leeftijdsgroep, geen locatie, geen uploads. Eigen teksten; alleen links naar beheerders
  en Waarneming.nl. Vragen over duin en polder staan in `src/inhoud/n8z-buiten.js`. Controle: `node tools/buitentest.js` en `node tools/paspoorttest.js` (browser).
- **Natuurflits**: twee minuten korte vragen, vlot en foutloos.
- **Oefentoetsen**: eindtoets basisschool en een toets per leerjaar in de onderbouw.
- **Uitleg vooraf**: begint een leerling aan een onderwerp in een nieuwe leeftijdsgroep, dan ziet hij eerst een korte introductie
  (waar gaat het over, belangrijke woorden), 72 in totaal: 18 onderwerpen × 4 leeftijdsgroepen. Hoogstens één per oefenronde; ook terug te
  lezen op de domeinpagina. Code in `src/intro.js`, teksten in `src/inhoud/n8y-*.js`. Groep 3–4 krijgt de uitleg vanzelf voorgelezen.
- **Instaptoets met Leer van je fouten**: na de instaptoets klik je elke foute vraag open. In instaptoets en toetsen nooit drie keer
  meerkeuze achter elkaar en nooit twee keer dezelfde vraag (afspraak voor alle vakken). Controle: `node tools/instaptest.js`.
- **Denkfoutenlijn**: 32 bekende denkfouten (zoals "zware dingen vallen sneller"), elk in minstens vier vragen. Een fout antwoord
  dat een denkfout is, krijgt een weerlegging ("Veel mensen denken …, maar …"), en de docent ziet de N&T-denkfouten per klas.
  Inhoud in `src/inhoud/n8zz-denkfouten.js`, controle: `node tools/denkfouttest.js`.
- **Schema's bij vragen**: 9 eigen tekeningen (plant, waterkringloop, stroomkring open en dicht, dag en nacht, insect, deeltjes in
  vast/vloeibaar/gas, hefboom, voedselketen) bij 28 vragen. Een vraag die begint met `{id}` krijgt `SCHEMA[id]` erbij
  (`src/inhoud/n8zx-schemas.js`); elke tekening heeft een beschrijving voor schermlezers.
- **Proefjes met onderzoekscyclus** (`src/natuurkaart.js`): 30 proefjes, allemaal met een meetkaart (eigen metingen of waarnemingen, bij getallen een eigen grafiek), elk met onderzoeksvraag, eigen verwachting kiezen,
  de proef, en pas daarna de uitleg (met de denkfout als die erbij hoort). Rooktest controleert de volgorde.
- **Grafieken en tabellen lezen**: 5 grafieken (lijn en staaf) en 2 meettabellen met meetgegevens uit proefjes, bij 23 vragen:
  aflezen (groep 5-6), verband zien (groep 7-8), conclusie en eerlijke proef (klas 1-3). Zelfde woorden als Rekenen.
- **Voorlezen met de stem Aoede** (`src/aoede.js`, hetzelfde bestand als in de andere vakken) en een meeloopbalk.

## Bestanden

- **App:** `index.html` met de app-code in `app.<bouwcode>.js`, gebouwd uit `src/` met `python3 src/build.py` (commit ze samen)
- **Vragenbank:** `src/inhoud/` (`n0-basis.js` hulpfuncties, `n1` t/m `n6` één bestand per domein, `n6x-kerndoelen.js` aanvulling na de kerndoelencheck, `n7-vormen.js` koppelen, volgorde en invullen, `n8-rekenen.js` rekenen met formules, `n8y-*.js` verdieping per domein met uitleg vooraf en extra vragen (10-12-2026), `n8zw-invul.js` extra invulvragen groep 7 t/m klas 3, `n9-leerdoelen.js` maakt de 411 leerdoelen)
- **Natuurkaart en proefjes:** `src/natuurkaart.js`
- **Huisstijl:** `huisstijl/` en `src/huisstijl-app.css`
- **Verantwoording kerndoelen en privacy:** [VERANTWOORDING.md](VERANTWOORDING.md)

## Testen

- `node tools/feedbackmeting.js --min 90 --min2 90`: aandeel meerkeuzevragen met uitleg bij een foute keuze (denkfout `!id!tekst` of eigen uitleg `tekst § waarom niet`), per onderdeel en band; nu 100%; vanaf groep 5 bij minstens twee foute keuzes (nu 824 van 824, 60% van alle foute keuzes); ook invulvragen (`fout;fout § uitleg;fout`), nu 432 van 432
- `node tools/lengtecheck.js`: bij meerkeuze is het goede antwoord niet opvallend het langst (norm ≤ 15% totaal, ≤ 40% per onderdeel en band)
- `node tools/leesontdektest.js` (browser + statisch): BL-formaat, leesniveau, afwisseling vraagvormen, lengte goed antwoord, Lees en ontdek-scherm
- `node tools/leguittest.js` (browser): Leg het uit (49 verschijnselen, zelf nakijken, getypte tekst nergens bewaard)
- `node tools/dubbelcheck.js` (browser): geen bijna-dubbele vragen in hetzelfde onderdeel en aangrenzende banden, ook niet meerkeuze tegen invul. Bewuste tegenstellingen (slagader/ader) staan in `tools/dubbel-akkoord.txt`
- `node tools/denkfouttest.js`: de denkfoutenlijn
- `node tools/kerndoelen.js`: maakt `kerndoelen/koppeling.json` en `src/kerndoelen-nt.js` (kerndoel per leerdoel; `--check` in de controle)
- `node tools/controleer.js`: elke vraag, 300 keer per leerdoel (precies één goed antwoord, geen dubbele opties, dekking per niveau)
- `python3 -m http.server 8765` en dan `node tools/rooktest.js`, `node tools/voorpaginatest.js`, `node tools/installtest.js`, `node tools/instaptest.js`
- Deze controles draaien bij elke wijziging op GitHub (`.github/workflows/controle.yml`)

Zonder server-URL draait de app in testmodus (alles blijft op het apparaat). Een schoolserver (Google Apps Script) is er nog niet;
die komt bij de lancering, op dezelfde manier als bij de andere apps.

## Aantal vragen per onderdeel en band

| Domein | Onderdeel | groep 3–4 | groep 5–6 | groep 7–8 | klas 1–3 |
|---|---|---|---|---|---|
| Mens en gezondheid | Bouw van je lichaam | 13 | 20 | 25 | 23 |
| Mens en gezondheid | Zintuigen, zenuwen en bewegen | 12 | 20 | 26 | 26 |
| Mens en gezondheid | Gezond leven en groeien | 11 | 20 | 28 | 29 |
| Dieren en planten | Dieren | 16 | 25 | 23 | 23 |
| Dieren en planten | Planten | 14 | 23 | 24 | 22 |
| Dieren en planten | Samenleven in de natuur | 13 | 27 | 27 | 24 |
| Stoffen en materialen | Eigenschappen van stoffen | 15 | 26 | 26 | 25 |
| Stoffen en materialen | Vast, vloeibaar en gas | 12 | 23 | 26 | 23 |
| Stoffen en materialen | Mengen, scheiden en reacties | 12 | 17 | 21 | 20 |
| Krachten en energie | Krachten en bewegen | 13 | 23 | 25 | 24 |
| Krachten en energie | Licht en geluid | 13 | 18 | 21 | 19 |
| Krachten en energie | Energie en elektriciteit | 14 | 21 | 22 | 20 |
| Aarde en heelal | Weer en klimaat | 12 | 20 | 25 | 21 |
| Aarde en heelal | Aarde, water en duurzaamheid | 13 | 23 | 22 | 20 |
| Aarde en heelal | Zon, maan en heelal | 15 | 25 | 30 | 25 |
| Techniek en onderzoek | Onderzoeken en proefjes | 12 | 21 | 25 | 23 |
| Techniek en onderzoek | Ontwerpen en maken | 14 | 22 | 23 | 23 |
| Techniek en onderzoek | Techniek om je heen | 13 | 23 | 26 | 24 |

Totaal: 1061 meerkeuzevragen, 432 invulvragen, 362 koppelparen en 68 volgordevragen. In de tabel: meerkeuze- en invulvragen samen.
