// ===== Jouw natuurkaart (dashboard) en Proefjes voor thuis en in de klas =====
// Zes balken, één per domein, die vollopen met wat de leerling op het eigen niveau beheerst, met per domein een
// bolletje voor elk onderdeel. Vol = beheerst (80% of meer), half = mee bezig, leeg = nog niet geoefend.
const ondStand = (d,s,n=S.niv) => { const b=subB(n,d,s); return b==null?'nog':b>=DREMPEL?'af':b>0?'bezig':'nog' };
function natuurKaart(){
  const n=S.niv||1; const af=DOMEINEN.filter(d=>domB(n,d.id)>=DREMPEL).length;
  const ond=DOMEINEN.reduce((a,d)=>a+SUBDOMEINEN[d.id].filter(s=>ondStand(d.id,s.id,n)==='af').length,0);
  const rij=d=>{ const b=domB(n,d.id);
    return `<button class="tlrij${b>=DREMPEL?' af':''}" onclick="go('domein',{dom:'${d.id}'})" title="${esc(d.naam)}">
      <span class="tlnr">${d.ic}</span><span class="tlnaam"><b>${esc(d.naam)}</b><small>${SUBDOMEINEN[d.id].map(s=>esc(s.naam)).join(' · ')}</small></span>
      <span class="tlbalk"><i style="width:${b}%;background:${d.k}"></i></span><span class="tlpct">${b>=DREMPEL?'✓':b+'%'}</span>
      <span class="tlvensters">${SUBDOMEINEN[d.id].map(s=>`<i class="${ondStand(d.id,s.id,n)}" title="${esc(s.naam)}"></i>`).join('')}</span></button>` };
  return `<div class="kaart tijdlijn"><div class="tlkop"><h3 class="kaartkop">Jouw natuurkaart</h3><span class="zacht klein">${esc(nivNaam(n))}: ${af} van 6 domeinen beheerst · ${ond} van 18 onderdelen</span></div>
    <div class="tlrijen">${DOMEINEN.map(rij).join('')}</div>
    <p class="tllegenda zacht klein"><span><i class="af"></i>onderdeel beheerst</span><span><i class="bezig"></i>mee bezig</span><span><i class="nog"></i>nog niet geoefend</span>
    <button class="knop zacht klein" style="margin-left:auto" onclick="go('proefjes')">🔬 Proefjes</button><button class="knop zacht klein" onclick="go('buiten')">🌳 Natuur buiten</button><span id="filmKnop">${typeof filmKnop==='function'?filmKnop():''}</span><button class="knop zacht klein" onclick="go('begrippen')">📖 Begrippen</button>${band(n)>=2?`<button class="knop zacht klein" onclick="go('leguit')">💬 Leg het uit</button><button class="knop zacht klein" onclick="go('ontwerp')">🛠️ Ontwerpen</button><button class="knop zacht klein" onclick="go('teken')">✏️ Teken het zelf</button><button class="knop zacht klein" onclick="go('leesontdek')">📰 Lees en ontdek</button>`:`<button class="knop zacht klein" onclick="go('leesontdek')">👀 Kijk en ontdek</button>`}</p></div>`;
}
// ---------- proefjes: veilig, met spullen die je thuis of in de klas hebt ----------
// pl = stappenplaatjes (alleen ter ondersteuning, aria-hidden, worden niet voorgelezen), één per stap
// seizoen = 'w': winterproefje, staat in de winter bij "Nu te zien" in Natuur buiten; veilig = Let op-regel, altijd zichtbaar bij de proef
// b = vanaf welke band (1 = groep 3–4, 2 = groep 5–6, 3 = groep 7–8, 4 = klas 1–3); dom = het domein waar het bij hoort.
const PROEFJES = [
 {id:'drijf',pl:['🍎🔑🧸','🤔','💧','✅'],meet:{rij:'Ding',rijen:['kurk','sleutel','appel','knikker','plastic dopje','lepel'],kies:['Drijft','Zinkt']},ovraag:'Welke spullen drijven en welke zinken?',verwacht:['Zware dingen zinken, lichte drijven','Grote dingen drijven, kleine zinken','Er is iets anders wat telt'],denk:'drijven',b:1,dom:'S',titel:'Drijft het of zinkt het?',nodig:'Een bak water, een kurk, een sleutel, een appel, een knikker, een plastic dopje, een lepel',
  stappen:['Leg alle spullen op tafel.','Raad eerst bij elk ding: drijft het of zinkt het? Leg ze in twee groepjes.','Leg ze een voor een in het water.','Klopte je verwachting?'],
  waarom:'Of iets drijft, komt niet door hoe groot of zwaar het is, maar van hoe zwaar het is voor zijn grootte (de dichtheid). Een appel is groot maar licht voor zijn grootte en drijft.',
  vraag:'Kun je een bolletje klei laten drijven? Probeer er eens een bootje van te maken.'},
 {id:'kiem',pl:['💧','🌱','💦','✏️','📏'],meet:{rij:'Dag',rijen:['Dag 1','Dag 2','Dag 3','Dag 4','Dag 5','Dag 6','Dag 7'],kol:['Lengte worteltje (mm)'],graf:'lijn',xn:'dag',yn:'mm'},ovraag:'Wat komt er het eerst uit een boon: een worteltje of een blaadje?',verwacht:['Eerst een worteltje','Eerst een blaadje','Allebei tegelijk'],b:1,dom:'D',titel:'Een boon laten kiemen',nodig:'Een glazen pot, keukenpapier, water, een paar bruine bonen',
  stappen:['Maak het keukenpapier nat en leg het tegen de binnenkant van de pot.','Stop de bonen tussen het papier en het glas.','Houd het papier steeds een beetje nat.','Kijk elke dag en teken wat je ziet.','Meet elke dag hoe lang het worteltje is en schrijf het op je meetkaart.'],
  waarom:'In een boon zit een klein plantje met voedsel. Met water en warmte gaat het groeien: eerst komt het worteltje, daarna het stengeltje met de eerste blaadjes.',
  vraag:'Wat gebeurt er als je een pot in de koelkast zet?'},
 {id:'schaduw',pl:['🌅🖍️','🕛','🌇','👀'],meet:{rij:'Moment',rijen:['Ochtend','12 uur','Middag'],kol:['Lengte schaduw (voeten)'],graf:'staaf',yn:'voeten'},ovraag:'Hoe verandert je schaduw tijdens de dag?',verwacht:['Hij blijft even lang','Hij is midden op de dag het kortst','Hij is midden op de dag het langst'],denk:'dagnacht',b:1,dom:'K',titel:'Schaduwen meten',nodig:'Stoep- of schoolplein, krijt, een zonnige dag',
  stappen:['Ga \'s ochtends op een vaste plek staan en laat iemand je schaduw omtrekken met krijt.','Doe dat rond 12 uur nog een keer op dezelfde plek.','En nog een keer aan het eind van de middag.','Vergelijk de drie schaduwen.'],
  waarom:'Als de zon laag staat, zijn schaduwen lang. Midden op de dag staat de zon het hoogst en is je schaduw het kortst. De schaduw draait mee met de zon.',
  vraag:'Aan welke kant valt je schaduw \'s ochtends?'},
 {id:'smelt',pl:['❄️❄️❄️','🧂☀️','⏱️','💧'],meet:{rij:'IJsblokje',rijen:['Met zout','In de warmte','Gewoon'],kol:['Gesmolten na (minuten)'],graf:'staaf',yn:'minuten'},ovraag:'Wat laat ijs sneller smelten: zout, warmte of niets?',verwacht:['Zout','Warmte','Ze smelten allemaal even snel'],b:1,dom:'S',titel:'Welk ijsblokje smelt het eerst?',nodig:'Drie ijsblokjes, drie schoteltjes, een beetje zout',
  stappen:['Leg op elk schoteltje een ijsblokje.','Strooi zout op het eerste, zet het tweede in de zon of bij de verwarming, laat het derde gewoon staan.','Kijk om de vijf minuten.','Welk blokje is het eerst gesmolten?'],
  waarom:'Warmte laat ijs smelten. Zout verlaagt het smeltpunt van ijs: daarom strooien ze in de winter zout op de weg.',
  vraag:'Waarom moet je de blokjes even groot nemen?'},
 {id:'kleur',pl:['🎨💧','✂️🌼','⏳','🔍'],meet:{rij:'Deel van de bloem',rijen:['Stengel','Blaadjes','Bloem'],kies:['Gekleurd','Niet gekleurd'],lees:'Kijk naar je meetkaart: tot waar is het gekleurde water gekomen? Welke weg heeft het genomen?'},ovraag:'Gaat het gekleurde water omhoog tot in de bloem?',verwacht:['Ja, tot in de blaadjes','Nee, alleen in de stengel','Nee, de bloem drinkt geen water'],b:2,dom:'D',titel:'Een witte bloem kleuren',nodig:'Een witte bloem (bijvoorbeeld een anjer), een glas water, kleurstof voor taart',
  stappen:['Doe een flinke scheut kleurstof in het water.','Snijd het steeltje schuin af en zet de bloem erin.','Wacht een dag.','Kijk naar de blaadjes en snijd de stengel door.'],
  waarom:'Een plant zuigt water op door kleine buisjes in de stengel (vaatbundels). Het gekleurde water gaat helemaal naar de bloemblaadjes.',
  vraag:'Lukt het ook met een stengel die je in tweeën splijt en in twee kleuren zet?'},
 {id:'kring',pl:['🔋💡','💡✅','🔑','🤔'],vars:[['Wat verander je in deze proef?','Het voorwerp in de kring','De batterij','Het lampje'],['Waar kijk je naar?','Of het lampje brandt','Hoe zwaar het voorwerp is','Hoe groot het voorwerp is'],['Wat houd je gelijk?','De batterij, het lampje en de snoertjes','Het voorwerp in de kring','Niets, dat maakt niet uit']],meet:{rij:'Voorwerp',rijen:['paperclip','gum','sleutel'],kies:['Lampje brandt','Brandt niet']},ovraag:'Welke voorwerpen laten stroom door?',verwacht:['Alleen metalen dingen','Alle harde dingen','Niets, alleen het snoer'],denk:'stroomop',b:2,dom:'K',titel:'Een stroomkring maken',nodig:'Een platte batterij van 4,5 volt, een lampje van 3,5 volt in een fitting, twee snoertjes, paperclip, gum, sleutel, potlood',
  stappen:['Maak een kring: batterij, snoertje, lampje, snoertje, terug naar de batterij.','Brandt het lampje? Dan is de kring gesloten.','Maak de kring open en zet er een voorwerp tussen.','Welke voorwerpen laten de stroom door?'],
  waarom:'Stroom loopt alleen door een gesloten kring. Metalen geleiden stroom, plastic, hout en rubber niet (isolatoren). Het grafiet van een potlood geleidt een beetje.',
  vraag:'Werk nooit met het stopcontact: dat is levensgevaarlijk. Waarom zit er plastic om snoeren?'},
 {id:'eerlijk',pl:['⚽📏','👀','🔁📝','🧮'],vars:[['Wat verander je in deze proef?','De soort bal','De hoogte waarvan je de bal laat vallen','De vloer waar de bal op stuitert'],['Wat meet je?','Hoe hoog de bal terugkomt','Hoe zwaar de bal is','Hoe groot de bal is'],['Wat houd je gelijk?','De valhoogte en de vloer','De soort bal','Niets, dat maakt niet uit']],meet:{rij:'Bal',rijen:['Bal 1','Bal 2','Bal 3'],kol:['Keer 1 (cm)','Keer 2 (cm)','Keer 3 (cm)'],gem:true,graf:'staaf',yn:'cm (gemiddeld)'},ovraag:'Welke bal stuitert het hoogst?',verwacht:['De zwaarste bal','De lichtste bal','De bal met de meeste lucht en het zachtste rubber'],denk:'eerlijkeproef',b:2,dom:'T',titel:'Eerlijke proef: welke bal stuitert het hoogst?',nodig:'Drie verschillende ballen, een meetlint, een maatje',
  stappen:['Laat elke bal van precies dezelfde hoogte vallen (bijvoorbeeld 1 meter).','Laat je maatje kijken hoe hoog de bal terugkomt.','Doe dat drie keer per bal en schrijf alles op in een tabel.','Neem per bal het gemiddelde.'],
  waarom:'In een eerlijke proef verander je maar één ding (de bal) en houd je de rest gelijk (hoogte, vloer). Door vaker te meten, weet je het zekerder.',
  vraag:'Wat gebeurt er als je de valhoogte verandert, maar dezelfde bal gebruikt?'},
 {id:'brug',pl:['📚↔️📚','📄💶','〰️','💪'],vars:[['Wat verander je in deze proef?','De vorm van het papier','De afstand tussen de stapels boeken','De soort muntjes'],['Wat meet je?','Hoeveel muntjes de brug houdt','Hoe lang het papier is','Hoe hoog de stapels zijn'],['Wat houd je gelijk?','Het soort papier en de afstand tussen de boeken','De vorm van het papier','Niets, dat maakt niet uit']],meet:{rij:'Vorm',rijen:['Plat','Harmonica','Koker'],kol:['Aantal muntjes'],graf:'staaf',yn:'muntjes'},ovraag:'Welke vorm papier houdt de meeste muntjes?',verwacht:['Een plat vel','Een harmonica','Een koker'],b:2,dom:'T',titel:'De sterkste papieren brug',nodig:'Een paar A4-papiertjes, twee stapels boeken, muntjes',
  stappen:['Leg de stapels 15 cm uit elkaar.','Leg een plat vel papier erover en zet er muntjes op. Hoeveel houdt hij?','Vouw het papier als een harmonica, of rol het tot een koker, en test opnieuw.','Welke vorm is het sterkst?'],
  waarom:'De vorm bepaalt hoe sterk iets is. Geplooid of opgerold papier buigt veel minder door. Daarom hebben golfkarton en bruggen zulke vormen.',
  vraag:'Hoe zou je je brug nog sterker maken met dezelfde hoeveelheid papier?'},
 {id:'vulkaan',pl:['🍾🍽️','🧴','🥛⬅️','👀✋'],meet:{rij:'Wat zag je?',rijen:['Belletjes','Schuim','Het flesje werd koud'],kies:['Ja','Nee'],lees:'Kijk naar je meetkaart: welke tekens van een reactie zag je? Belletjes betekenen dat er een gas ontstond.'},ovraag:'Wat gebeurt er als je azijn bij baksoda giet?',verwacht:['Er gebeurt niets','Het gaat bruisen en schuimen','Het wordt heet en gaat branden'],b:2,dom:'S',titel:'Een bruisende vulkaan',nodig:'Een flesje of bekertje, een bord, 2 eetlepels baksoda (zuiveringszout), azijn, een druppel afwasmiddel',
  stappen:['Zet het flesje op het bord en doe de baksoda erin.','Doe er een druppel afwasmiddel bij.','Giet er een scheut azijn bij en ga een stapje achteruit.','Kijk wat er gebeurt en voel daarna aan het flesje.'],
  waarom:'Azijn en baksoda reageren met elkaar. Er ontstaat een nieuwe stof: het gas koolstofdioxide. De belletjes maken schuim. Dit is een chemische reactie.',
  vraag:'Komt de baksoda terug als je het schuim laat staan?'},
 {id:'kaars',meet:{rij:'Glas',rijen:['Groot glas','Klein glas'],kol:['Seconden tot het uitgaat'],graf:'staaf',yn:'seconden'},ovraag:'Blijft een kaarsje onder een glas branden?',verwacht:['Ja, het blijft branden','Nee, het gaat na een tijdje uit','Het gaat feller branden'],b:3,dom:'S',titel:'Een kaars onder een glas',nodig:'Een waxinelichtje, een groot glas, lucifers (met een volwassene)',
  stappen:['Laat een volwassene het lichtje aansteken.','Zet het glas er voorzichtig omgekeerd overheen.','Tel hoeveel seconden het vlammetje blijft branden.','Probeer het met een kleiner glas.'],
  waarom:'Vuur heeft zuurstof nodig. Onder het glas raakt de zuurstof op en gaat de vlam uit. Onder een groter glas zit meer lucht, dus brandt het langer.',
  vraag:'Hoort deze proef bij de branddriehoek? Welke hoek haal je weg?'},
 {id:'kringloop',meet:{rij:'Moment',rijen:['Na een paar uur','De volgende dag'],kies:['Druppels bovenin','Geen druppels'],lees:'Kijk naar je meetkaart: waar komen de druppels bovenin de zak vandaan?'},ovraag:'Wat gebeurt er met water in een dichte zak in de zon?',verwacht:['Er gebeurt niets','Er komen druppels bovenin de zak','Het water verdwijnt uit de zak'],denk:'condens',b:3,dom:'A',titel:'Een waterkringloop in een zak',nodig:'Een plastic zakje met rits, water, blauwe kleurstof, plakband, een stift, een zonnig raam',
  stappen:['Teken op de zak een zon, wolken en golven.','Doe een laagje gekleurd water in de zak en sluit hem goed.','Plak de zak tegen een zonnig raam.','Kijk na een paar uur en de volgende dag.'],
  waarom:'De zon verwarmt het water: het verdampt. Tegen het koelere plastic bovenin condenseert de waterdamp tot druppels, die naar beneden glijden: regen. Zo werkt de waterkringloop.',
  vraag:'Waarom wordt het water in de zak niet minder?'},
 {id:'hart',meet:{rij:'Moment',rijen:['Rust','Na springen','1 min later','2 min later','3 min later'],kol:['Slagen per minuut'],graf:'lijn',xn:'moment',yn:'slagen per minuut'},ovraag:'Wat doet je hartslag als je een minuut springt?',verwacht:['Hij gaat omhoog','Hij gaat omlaag','Hij blijft gelijk'],b:3,dom:'M',titel:'Je hartslag meten',nodig:'Een klok met secondewijzer of een stopwatch',
  stappen:['Leg twee vingers in je hals naast je luchtpijp, of aan de binnenkant van je pols.','Tel 15 seconden je hartslag en doe dat keer 4.','Spring één minuut op en neer en meet opnieuw.','Meet elke minuut tot je weer rustig bent.'],
  waarom:'Als je beweegt, hebben je spieren meer zuurstof en energie nodig. Je hart pompt dan sneller. Hoe fitter je bent, hoe sneller je hartslag weer rustig wordt.',
  vraag:'Maak een lijngrafiek van je metingen. Wat zie je?'},
 {id:'zout',meet:{rij:'Plek',rijen:['In het filter','Op het schoteltje'],kies:['Zand','Zout','Niets'],lees:'Kijk naar je meetkaart: welke stof bleef waar achter? Waarom ging de ene stof wel door het filter en de andere niet?'},ovraag:'Kun je zout en zand weer uit water halen?',verwacht:['Alleen het zand','Alleen het zout','Allebei, op een andere manier'],denk:'oplossen',b:4,dom:'S',titel:'Zout terugwinnen uit zout water',nodig:'Water, zout, zand, een koffiefilter, een trechter of zeef, een schoteltje',
  stappen:['Maak een mengsel van water, een lepel zout en een lepel zand. Roer goed.','Giet het door het koffiefilter. Wat blijft achter in het filter?','Giet het heldere water (filtraat) op een schoteltje.','Laat het een paar dagen staan op een warme plek.'],
  waarom:'Zand lost niet op en blijft in het filter (filtreren). Zout is opgelost en gaat door het filter. Als het water verdampt (indampen), blijven zoutkristallen achter.',
  vraag:'Welke stofeigenschap gebruik je bij filtreren, en welke bij indampen?'},
 {id:'chroma',meet:{rij:'Stift',rijen:['Zwart','Bruin','Groen'],kol:['Aantal kleuren'],graf:'staaf',yn:'kleuren'},ovraag:'Uit hoeveel kleuren bestaat zwarte inkt?',verwacht:['Uit één kleur: zwart','Uit meer kleuren','Dat verschilt per stift'],b:4,dom:'S',titel:'Kleuren scheiden (chromatografie)',nodig:'Koffiefilter, zwarte en bruine viltstiften (niet watervast), een glas met een laagje water',
  stappen:['Knip een strook van het koffiefilter.','Zet 2 cm van de onderkant een dikke stip met een stift.','Zet de strook in het glas: de stip boven het water.','Kijk hoe het water omhoog kruipt.','Doe het ook met een bruine en een groene stift en tel hoeveel kleuren je ziet.'],
  waarom:'Zwarte inkt is een mengsel van kleurstoffen. Elke kleurstof wordt anders meegenomen door het water en komt op een andere hoogte terecht.',
  vraag:'Hebben stiften van verschillende merken dezelfde kleurstoffen?'},
 {id:'slinger',vars:[['Wat verander je eerst in deze proef?','De lengte van het touw','Het gewichtje en de lengte tegelijk','Hoe hard je duwt'],['Wat meet je?','De tijd van tien keer heen en weer','Hoe zwaar het gewichtje is','Hoe lang het touw is'],['Wat houd je gelijk als je de lengte verandert?','Het gewichtje en hoe ver je het loslaat','De lengte van het touw','Niets, dat maakt niet uit']],meet:{rij:'Lengte touw',rijen:['25 cm','50 cm','75 cm','100 cm'],kol:['Tijd voor 10 keer (s)'],graf:'lijn',xn:'lengte touw',yn:'seconden'},ovraag:'Wat bepaalt de slingertijd?',verwacht:['Van het gewicht','Van de lengte van het touw','Van allebei'],denk:'zwaarvalt',b:4,dom:'K',titel:'Een slinger onderzoeken',nodig:'Touw, een gewichtje (bijvoorbeeld een sleutelbos), een stopwatch, een meetlint',
  stappen:['Maak het gewichtje vast aan een touw van 50 cm.','Laat het slingeren en meet de tijd van 10 heen-en-weer-bewegingen. Deel door 10.','Herhaal met 25 cm, 75 cm en 100 cm touw.','Herhaal met een zwaarder gewicht en dezelfde lengte.'],
  waarom:'De lengte van het touw bepaalt de slingertijd, het gewicht niet. Door 10 slingeringen te meten en te delen, meet je nauwkeuriger.',
  vraag:'Wat is hier de onafhankelijke en wat de afhankelijke variabele?'},
 {id:'luchtglas',pl:['🧻🥛','🔄','⬇️💧','✋'],meet:{rij:'Papiertje',rijen:['Na de proef'],kies:['Droog','Nat'],lees:'Kijk naar je meetkaart: wat hield het water tegen, terwijl het glas leeg leek?'},b:1,dom:'S',ovraag:'Kun je een papiertje droog onder water houden?',verwacht:['Nee, het wordt nat','Ja, als er lucht omheen zit','Alleen als het papier dik is'],denk:'luchtniets',titel:'Een droog papiertje onder water',nodig:'Een bak water, een glas, een propje keukenpapier',
  stappen:['Prop het papiertje en duw het onderin het glas, zodat het blijft zitten.','Draai het glas om.','Duw het glas recht naar beneden in de bak water, helemaal onder.','Haal het glas er recht weer uit en voel aan het papier.'],
  waarom:'In het glas zit lucht. Lucht neemt ruimte in, dus het water kan het glas niet in. Daarom blijft het papiertje droog.',
  vraag:'Wat gebeurt er als je het glas scheef houdt onder water? Kijk naar de bubbels.'},
 {id:'isoleer',vars:[['Wat verander je in deze proef?','Wat er om het potje zit','Hoeveel water er in elk potje zit','De temperatuur van het water aan het begin'],['Wat meet je?','De temperatuur van het water','Hoe zwaar het potje is','Hoe dik de sok is'],['Wat houd je gelijk?','De hoeveelheid water en de begintemperatuur','Wat er om het potje zit','Niets, dat maakt niet uit']],meet:{rij:'Potje',rijen:['Sok','Folie','Bloot'],kol:['Begin (°C)','10 min (°C)','20 min (°C)','30 min (°C)'],graf:'staaf',yn:'°C na 30 minuten'},b:3,dom:'S',ovraag:'Welke jas houdt warm water het langst warm?',verwacht:['De dikste jas, want die maakt warmte','Een wollen sjaal, want die houdt warmte vast','Geen jas, dan blijft het warmer'],denk:'jaswarm',titel:'Welk jasje houdt het warmst?',nodig:'Drie gelijke flesjes of potjes met warm kraanwater (niet kokend), een wollen sok, aluminiumfolie, een thermometer',
  stappen:['Vul de drie potjes met evenveel water van dezelfde temperatuur. Meet de temperatuur.','Doe om het eerste potje de sok, om het tweede folie, het derde blijft bloot.','Meet na 10, 20 en 30 minuten de temperatuur van elk potje.','Zet je metingen in een tabel en vergelijk.'],
  waarom:'Een jasje maakt zelf geen warmte. Het houdt de warmte van het water vast, zodat die minder snel naar de lucht weglekt. Stilstaande lucht tussen de wolvezels isoleert goed.',
  vraag:'Wat zou er gebeuren als je ijsklontjes in een sok stopt? Smelten ze sneller of langzamer?'},
 {id:'touwtel',meet:{rij:'Touw',rijen:['Strak','Slap'],kies:['Goed te horen','Slecht te horen'],lees:'Kijk naar je meetkaart: wanneer ging het geluid het best door het touw?'},vars:[['Wat verander je in deze proef?','Of het touw strak of slap is','Hoe hard je praat','De soort bekers'],['Wat meet je?','Hoe goed je de ander kunt horen','Hoe lang het touw is','Hoe zwaar de bekers zijn'],['Wat houd je gelijk?','Hoe hard je praat en de bekers','Of het touw strak of slap is','Niets, dat maakt niet uit']],b:3,dom:'K',ovraag:'Kan geluid door een touw gaan?',verwacht:['Nee, geluid gaat alleen door lucht','Ja, als het touw strak staat','Ja, ook als het touw slap is'],titel:'Een touwtelefoon',nodig:'Twee papieren bekers, een lang touw (5 meter), een prikpen (met een volwassene), twee paperclips',
  stappen:['Prik een klein gaatje in de bodem van elke beker.','Haal het touw door de gaatjes en maak aan de binnenkant een paperclip vast.','Ga zo ver uit elkaar staan dat het touw strak staat. Praat zachtjes in de ene beker en luister bij de andere.','Probeer het daarna met een slap touw.'],
  waarom:'Geluid is trillen. Je stem laat de bodem van de beker trillen, het strakke touw geeft de trilling door, en de andere beker trilt mee. Een slap touw geeft de trilling niet goed door.',
  vraag:'Werkt het ook met een metalen draad of een dun visdraadje? Onderzoek het eerlijk.'},
 {id:'condensglas',meet:{rij:'Druppels',rijen:['Kleur van de druppels'],kies:['Blauw','Kleurloos'],lees:'Kijk naar je meetkaart: kwam het water van binnen uit het glas, of uit de lucht?'},b:4,dom:'S',ovraag:'Waar komen de druppels op een koud glas vandaan?',verwacht:['Uit het water in het glas','Uit de lucht om het glas','Uit het glas zelf'],denk:'condens',titel:'Druppels op een koud glas',nodig:'Een droog glas, ijsblokjes, water, blauwe kleurstof, een theedoek',
  stappen:['Droog de buitenkant van het glas goed af.','Doe ijsblokjes, water en een paar druppels blauwe kleurstof in het glas.','Wacht tien minuten.','Veeg met een witte theedoek over de buitenkant. Welke kleur hebben de druppels?'],
  waarom:'De druppels zijn kleurloos, dus ze komen niet uit het glas. Waterdamp uit de lucht koelt af tegen het koude glas en condenseert tot water. Hoe vochtiger de lucht, hoe meer druppels.',
  vraag:'Komen er ook druppels als je het glas met ijswater in de koelkast zet? Leg uit waarom wel of niet.'}
 ,{id:'voelzak',pl:['🙈','✋','🤔','👀'],b:1,dom:'M',ovraag:'Kun je dingen herkennen zonder te kijken?',verwacht:['Nee, dan weet je niets','Ja, met je handen voel je de vorm','Alleen als je ze hoort'],titel:'De voelzak',nodig:'Een kussensloop of stoffen tas, zes kleine spullen (een lepel, een gum, een dennenappel, een knikker, een sok, een sleutel)',
  meet:{rij:'Ding',rijen:['lepel','gum','dennenappel','knikker','sok','sleutel'],kies:['Geraden','Niet geraden']},
  stappen:['Laat een volwassene of maatje de spullen in de zak doen, zonder dat jij kijkt.','Steek je hand in de zak en pak één ding.','Voel goed: is het hard of zacht, glad of ruw, koud of warm? Wat is het?','Haal het eruit en kijk of je het goed had.'],
  waarom:'In je huid zitten heel veel zenuwen. Die voelen of iets hard, zacht, glad, ruw, warm of koud is. Je hersenen zetten dat samen en herkennen zo het ding, ook zonder te kijken.',
  vraag:'Lukt het net zo goed met een handschoen aan? Probeer het.'}
 ,{id:'regen',pl:['🍶','💧📏','🌳❌','📅📏'],b:1,dom:'A',ovraag:'Valt er elke dag evenveel regen?',verwacht:['Ja, elke dag evenveel','Nee, elke dag anders','Het regent bijna nooit'],titel:'Een regenmeter maken',nodig:'Een lege plastic fles (laat een volwassene de bovenkant eraf knippen), een liniaal, plakband, een paar steentjes',
  meet:{rij:'Dag',rijen:['Dag 1','Dag 2','Dag 3','Dag 4','Dag 5','Dag 6','Dag 7'],kol:['Regen (mm)'],graf:'staaf',yn:'mm regen'},
  stappen:['Leg de steentjes onderin de fles en zet de bovenkant er omgekeerd in, als een trechter.','Giet er water in tot de steentjes net onder water staan. Plak de liniaal op de fles met de 0 bij het water.','Zet de fles buiten op een open plek, niet onder een boom.','Kijk elke dag op dezelfde tijd hoeveel millimeter erbij is gekomen. Giet daarna terug tot de 0.'],
  waarom:'Het weer verandert elke dag. Een regenmeter vangt de regen op. Weerkundigen meten regen in millimeters: 1 millimeter regen betekent dat er op elke vierkante meter 1 liter water is gevallen.',
  vraag:'Komt er minder regen in je regenmeter als je hem onder een boom zet? Waarom?'}
 ,{id:'toren',pl:['🧱','🧱🧱🧱🧱','💨','✅'],b:1,dom:'T',ovraag:'Welke toren valt het minst snel om?',verwacht:['Een smalle toren','Een toren die onderaan breed is','Dat maakt niet uit'],titel:'Een stevige toren bouwen',nodig:'Twintig blokken of lege doosjes',
  meet:{rij:'Toren',rijen:['Smal','Onderaan breed'],kies:['Blijft staan','Valt om']},
  stappen:['Bouw een toren van tien blokken, allemaal recht op elkaar.','Bouw nog een toren van tien blokken, met onderaan vier blokken naast elkaar en bovenaan één.','Blaas tegen allebei de torens even hard, of duw er zachtjes tegen met één vinger.','Welke toren blijft staan?'],
  waarom:'Een toren met een brede onderkant staat steviger. Het zware deel zit laag, en hij kan verder scheef staan voordat hij omvalt. Daarom zijn piramides en hoge torens onderaan breder dan bovenaan.',
  vraag:'Kun je een smalle toren steviger maken door er onderin iets zwaars te leggen?'}
 ,{id:'reactie',pl:['📏','👌','⚡','📏✏️'],b:2,dom:'M',ovraag:'Word je sneller als je oefent met vangen?',verwacht:['Ja, je wordt steeds sneller','Nee, je blijft even snel','Je wordt juist langzamer'],titel:'Je reactietijd meten',nodig:'Een liniaal van 30 cm, een maatje',
  meet:{rij:'Poging',rijen:['Keer 1','Keer 2','Keer 3','Keer 4','Keer 5'],kol:['Gevangen bij (cm)'],graf:'lijn',xn:'poging',yn:'cm'},
  stappen:['Je maatje houdt de liniaal bovenaan vast, met de 0 onderaan.','Houd je duim en wijsvinger open rond de 0, zonder de liniaal aan te raken.','Je maatje laat de liniaal los zonder te waarschuwen. Vang hem zo snel als je kunt.','Lees af bij welke centimeter je hem vangt. Doe het vijf keer.'],
  waarom:'Je ogen zien dat de liniaal valt. Via zenuwen gaat er een bericht naar je hersenen en daarna naar de spieren van je vingers. Dat kost even tijd: je reactietijd. Hoe minder centimeter, hoe sneller je was. Door te oefenen word je vaak iets sneller.',
  vraag:'Ben je net zo snel met je andere hand?'}
 ,{id:'zonwijzer',pl:['✏️','☀️','🕐✏️','📏','🕐❓'],meet:{rij:'Tijd',rijen:['9 uur','12 uur','15 uur'],kol:['Lengte schaduw (cm)'],graf:'lijn',xn:'tijd',yn:'cm'},b:2,dom:'A',ovraag:'Kun je met de zon zien hoe laat het is?',verwacht:['Nee, dat kan alleen met een klok','Ja, de schaduw verschuift met de tijd','Alleen in de zomer'],denk:'dagnacht',titel:'Een zonnewijzer maken',nodig:'Een stuk karton, een potlood of stokje, een bolletje klei, een pen, een klok, een zonnige dag',
  stappen:['Zet het potlood rechtop in de klei, midden op het karton.','Leg het karton buiten op een vlakke plek waar het de hele dag kan blijven liggen.','Teken elk heel uur een streep langs de schaduw en schrijf de tijd erbij.','Meet om 9, 12 en 15 uur hoe lang de schaduw is.','Lees op een andere zonnige dag de tijd af van je zonnewijzer. Klopt hij?'],
  waarom:'De aarde draait in 24 uur één keer om haar as. Daardoor lijkt de zon langs de hemel te bewegen en draait de schaduw mee. Vroeger lazen mensen zo de tijd af.',
  vraag:'Klopt je zonnewijzer over een maand nog precies? Probeer het.'}
 ,{id:'kiemlicht',b:3,dom:'D',ovraag:'Heeft een zaadje licht nodig om te kiemen?',verwacht:['Ja, zonder licht kiemt het niet','Nee, water en warmte zijn genoeg','Het heeft alleen aarde nodig'],denk:'plantvoedsel',titel:'Wat heeft een zaadje nodig?',nodig:'Tuinkerszaadjes, drie schoteltjes, watten of keukenpapier, water, een donkere kast',
  meet:{rij:'Schoteltje',rijen:['1 Nat, licht','2 Nat, donker','3 Droog, licht'],kol:['Gekiemd na 5 dagen'],graf:'staaf',yn:'zaadjes'},
  vars:[['Wat vergelijk je bij schoteltje 1 en 2?','Of er licht is','Of er water is','Hoeveel zaadjes erop liggen'],['Wat meet je?','Hoeveel zaadjes kiemen','Hoe zwaar de zaadjes zijn','Hoe groot het schoteltje is'],['Wat houd je bij schoteltje 1 en 2 gelijk?','Het water, de warmte en het soort zaadjes','Of er licht is','Niets, dat maakt niet uit']],
  stappen:['Leg op elk schoteltje een laagje watten met tien zaadjes.','Maak schoteltje 1 en 2 nat. Schoteltje 3 blijft droog.','Zet schoteltje 1 en 3 in de vensterbank en schoteltje 2 in een donkere kast.','Houd 1 en 2 vochtig en tel na 5 dagen hoeveel zaadjes gekiemd zijn.'],
  waarom:'Om te kiemen heeft een zaadje water en warmte nodig. Het groeit eerst op het voedsel dat in het zaadje zelf zit. Licht is pas nodig als er blaadjes zijn, want daarmee maakt de plant nieuw voedsel. In het donker worden de plantjes lang, dun en geel.',
  vraag:'Wat gebeurt er met de plantjes uit de kast als je ze daarna in het licht zet?'}
 ,{id:'wip',b:3,dom:'T',ovraag:'Waar moet je duwen om iets zwaars het makkelijkst op te tillen?',verwacht:['Dicht bij het steunpunt','Ver van het steunpunt','Dat maakt niet uit'],titel:'Een hefboom van een liniaal',nodig:'Een liniaal van 30 cm, een rond potlood, een stapeltje van 5 muntjes, nog 15 losse muntjes van dezelfde soort',
  meet:{rij:'Muntjes rechts op',rijen:['14 cm','20 cm','28 cm'],kol:['Muntjes nodig'],graf:'staaf',yn:'muntjes'},
  vars:[['Wat verander je in deze proef?','Waar je de losse muntjes neerlegt','Hoe groot de stapel links is','Waar het steunpunt zit'],['Wat meet je?','Hoeveel muntjes nodig zijn om de stapel op te tillen','Hoe lang de liniaal is','Hoe zwaar één muntje is'],['Wat houd je gelijk?','De stapel links en het steunpunt','Waar je de losse muntjes neerlegt','Niets, dat maakt niet uit']],
  stappen:['Leg de liniaal als een wip over het potlood, met het potlood onder de 10 cm.','Leg de stapel van 5 muntjes op de 2 cm.','Leg aan de andere kant op de 28 cm één voor één losse muntjes tot de stapel omhoog gaat. Tel ze.','Haal ze weg en doe hetzelfde op de 20 cm en de 14 cm.'],
  waarom:'Hoe verder van het steunpunt je duwt, hoe minder kracht je nodig hebt. Dat is de hefboomwet: kracht keer afstand tot het steunpunt is aan beide kanten gelijk. Daarom zit de klink van een deur ver van de scharnieren.',
  vraag:'Wat gebeurt er als je het potlood dichter bij de stapel legt?'}
 ,{id:'tweeogen',b:4,dom:'M',ovraag:'Waarom heb je twee ogen?',verwacht:['Als reserve, voor als er één stuk is','Om goed afstand te kunnen schatten','Daar is geen reden voor'],titel:'Zien met twee ogen',nodig:'Een pen met een dop',
  meet:{rij:'Kijken met',rijen:['Twee ogen','Eén oog'],kol:['Gelukt (van de 5)'],graf:'staaf',yn:'keer gelukt'},
  vars:[['Wat verander je in deze proef?','Of je met één of twee ogen kijkt','Hoe ver je armen gestrekt zijn','De pen'],['Wat meet je?','Hoe vaak het lukt om de dop op de pen te zetten','Hoe lang de pen is','Hoe snel je knippert'],['Wat houd je gelijk?','De pen en hoe ver je armen gestrekt zijn','Of je met één of twee ogen kijkt','Niets, dat maakt niet uit']],
  stappen:['Houd de dop in de ene hand en de pen in de andere, met gestrekte armen opzij.','Breng je handen snel naar elkaar toe en probeer de dop in één keer op de pen te zetten. Doe het vijf keer met twee ogen open.','Doe nu één oog dicht en probeer het weer vijf keer.','Vergelijk: hoe vaak lukte het?'],
  waarom:'Je ogen zitten een stukje uit elkaar en zien allebei een iets ander beeld. Je hersenen vergelijken die twee beelden en schatten daarmee hoe ver iets weg is. Dat heet diepte zien. Met één oog moet je meer raden.',
  vraag:'Hoe zou een dier met ogen opzij van zijn kop, zoals een konijn, afstand schatten?'}
 ,{id:'gist',b:4,dom:'D',ovraag:'Bij welke temperatuur maakt gist het meeste gas?',verwacht:['In koud water','In lauw water','In heet water'],titel:'Gist blaast een ballon op',nodig:'Drie kleine lege flesjes, drie ballonnen, een zakje gedroogde gist, suiker, een meetlint, koud, lauw en heet kraanwater (niet kokend, met een volwassene)',
  meet:{rij:'Water',rijen:['Koud','Lauw','Heet'],kol:['Omtrek ballon (cm)'],graf:'staaf',yn:'cm na 30 minuten'},
  vars:[['Wat verander je in deze proef?','De temperatuur van het water','De hoeveelheid gist','De soort ballon'],['Wat meet je?','Hoe groot de ballon wordt','Hoe zwaar het flesje is','Hoe warm de ballon is'],['Wat houd je gelijk?','De hoeveelheid gist, suiker en water','De temperatuur van het water','Niets, dat maakt niet uit']],
  stappen:['Doe in elk flesje een theelepel gist en twee theelepels suiker.','Giet in het eerste flesje koud water, in het tweede lauw water en in het derde heet water. Overal evenveel.','Trek over elk flesje snel een ballon.','Meet na 30 minuten met het meetlint de omtrek van elke ballon.'],
  waarom:'Gist bestaat uit heel kleine levende schimmels. Ze eten suiker en maken daarbij koolstofdioxide. Dat gas blaast de ballon op. In lauw water werken ze het best: kou maakt ze traag en heet water doodt ze. Zo rijst ook brooddeeg.',
  vraag:'Wat gebeurt er als je de suiker weglaat?'}
 ,{id:'krater',b:4,dom:'A',ovraag:'Wordt een krater groter als een steen van hoger valt?',verwacht:['Nee, hij blijft even groot','Ja, hoe hoger, hoe groter','Hij wordt juist kleiner'],titel:'Inslagkraters maken',nodig:'Een bak met een laag bloem van 5 cm, een beetje cacaopoeder, een knikker, een liniaal of meetlint',
  meet:{rij:'Valhoogte',rijen:['20 cm','40 cm','60 cm','80 cm'],kol:['Krater breed (cm)'],graf:'lijn',xn:'valhoogte',yn:'cm'},
  vars:[['Wat verander je in deze proef?','De hoogte waarvan de knikker valt','De soort knikker','De dikte van de laag bloem'],['Wat meet je?','Hoe breed de krater is','Hoe zwaar de knikker is','Hoeveel bloem er in de bak zit'],['Wat houd je gelijk?','Dezelfde knikker en een gladde laag bloem','De valhoogte','Niets, dat maakt niet uit']],
  stappen:['Strijk de bloem glad en strooi er een dun laagje cacao over.','Laat de knikker vallen van 20 cm hoog.','Meet hoe breed de krater is. Haal de knikker eruit en strijk alles weer glad.','Doe hetzelfde van 40, 60 en 80 cm hoog.'],
  waarom:'Hoe hoger de knikker valt, hoe harder hij gaat en hoe meer energie hij heeft. Daardoor wordt de krater groter. De kraters op de maan zijn zo ontstaan door inslagen van rotsblokken. Op de maan is geen wind of regen, dus blijven ze miljoenen jaren zichtbaar.',
  vraag:'Zie je ook de strepen van bloem die om de krater heen liggen? Die heeft de maan ook.'}
 ,{id:'elektromagneet',b:4,dom:'T',ovraag:'Wordt een elektromagneet sterker met meer windingen?',verwacht:['Nee, het maakt niet uit','Ja, meer windingen maakt hem sterker','Hij wordt juist zwakker'],titel:'Een elektromagneet maken',nodig:'Een platte batterij van 4,5 volt, een grote ijzeren spijker, een meter koperdraad met een plastic laagje, paperclips',
  meet:{rij:'Windingen',rijen:['10','20','30','40'],kol:['Paperclips opgetild'],graf:'lijn',xn:'windingen',yn:'paperclips'},
  vars:[['Wat verander je in deze proef?','Het aantal windingen','De batterij','De spijker'],['Wat meet je?','Hoeveel paperclips de spijker optilt','Hoe lang de draad is','Hoe warm de batterij wordt'],['Wat houd je gelijk?','De batterij, de spijker en de draad','Het aantal windingen','Niets, dat maakt niet uit']],
  stappen:['Wikkel de draad tien keer om de spijker. Laat de uiteinden vrij.','Houd de uiteinden tegen de polen van de batterij, nooit langer dan 10 seconden: de draad wordt warm.','Tel hoeveel paperclips de spijker optilt.','Doe hetzelfde met 20, 30 en 40 windingen.'],
  waarom:'Stroom door een draad maakt een magnetisch veld. Met meer windingen tellen die velden bij elkaar op, en de ijzeren spijker maakt het veld nog sterker. Haal je de stroom weg, dan is de magneet uit. Elektromagneten zitten in deurbellen, luidsprekers en kranen op de schroothoop.',
  vraag:'Werkt het ook met een houten stokje in plaats van een spijker?'}
 ,{id:'sneeuw',seizoen:'w',veilig:'Ga nooit op het ijs van een sloot of vijver staan. Wil je de sneeuw sneller laten smelten met warm water of op het fornuis? Doe dat alleen met een volwassene erbij.',pl:['🥛❄️','✏️','🏠⏳','📏'],b:1,dom:'S',ovraag:'Als sneeuw smelt, blijft er dan evenveel water over?',verwacht:['Ja, het glas blijft vol','Nee, er blijft veel minder water over','Er blijft helemaal niets over'],titel:'Hoeveel water zit er in sneeuw?',nodig:'Een glas, verse sneeuw (geen sneeuw? schraap ijs uit de vriezer), een stift, een liniaal',
  meet:{rij:'Meting',rijen:['Sneeuw bij het begin','Water na het smelten'],kol:['Hoogte (cm)'],graf:'staaf',yn:'cm'},
  stappen:['Doe het glas buiten vol met sneeuw. Druk de sneeuw niet aan.','Zet met de stift een streepje bij de bovenkant van de sneeuw.','Zet het glas binnen en wacht tot alle sneeuw gesmolten is.','Meet hoe hoog het water nu staat.'],
  waarom:'Tussen de sneeuwvlokjes zit veel lucht. Als de sneeuw smelt, gaat die lucht eruit. Daarom blijft er veel minder water over dan je sneeuw had.',
  vraag:'Waarom moet je de sneeuw niet aandrukken?'}
 ,{id:'ijsbak',seizoen:'w',veilig:'Ga nooit op het ijs van een sloot of vijver staan: je ziet niet hoe dik het is. Heet water of vuur gebruik je alleen met een volwassene erbij.',pl:['🥣❄️','👀','🥄📏','🌙🔁'],b:2,dom:'S',ovraag:'Waar begint water te bevriezen: bovenaan, onderaan of overal tegelijk?',verwacht:['Bovenaan','Onderaan','Overal tegelijk'],titel:'Waar begint ijs?',nodig:'Een bakje (bijvoorbeeld van ijs of boter), kraanwater, een lepel, een liniaal, een avond waarop het vriest',
  meet:{rij:'Ochtend',rijen:['Na 1 nacht','Na 2 nachten'],kol:['Dikte ijs (mm)'],graf:'staaf',yn:'mm'},
  stappen:['Vul het bakje met kraanwater en zet het buiten op een avond dat het vriest.','Kijk de volgende ochtend: zit het ijs bovenaan of onderaan?','Prik met de lepel voorzichtig een gaatje en meet hoe dik het ijs is.','Zet het bakje nog een nacht buiten en meet opnieuw.'],
  waarom:'Water bevriest eerst bovenaan, waar de koude lucht is. IJs is lichter dan evenveel water en blijft drijven. Daarom kunnen vissen onder het ijs van een sloot blijven leven. Maar ga nooit op het ijs van een sloot of vijver staan: je ziet niet hoe dik het is.',
  vraag:'Waarom wordt het ijs na twee nachten dikker?'}
 ,{id:'kikkerdril',seizoen:'l',veilig:'Ga met een volwassene en blijf op de kant: ga niet op de rand van de sloot staan. Laat het kikkerdril in het water. Raak geen giftige planten of dieren aan.',pl:['👨‍👧💧','👀','📅','🐸'],b:1,dom:'D',ovraag:'Wat komt er uit een eitje van kikkerdril?',verwacht:['Een kikkervisje','Een klein kikkertje','Een visje'],titel:'Kikkerdril bekijken',nodig:'Een sloot of vijver met kikkerdril (in maart of april), een volwassene',
  meet:{rij:'Bezoek',rijen:['Eerste keer','Na een week','Na twee weken'],kies:['Eitjes','Kikkervisjes','Kikkervisjes met pootjes'],lees:'Kijk naar je meetkaart: wat zag je na twee weken?'},
  stappen:['Zoek samen met een volwassene een sloot of vijver met kikkerdril.','Kijk vanaf de kant naar de zwarte stipjes in de gelei.','Kom na een week terug op dezelfde plek.','Kijk wat er uit de eitjes is gekomen.'],
  waarom:'Een kikker legt in het voorjaar eitjes in het water: kikkerdril. Uit elk eitje komt een kikkervisje. Dat krijgt eerst achterpootjes en later voorpootjes. Zo wordt het een kikker.',
  vraag:'Waarom kom je steeds op dezelfde plek terug?'}
 ,{id:'bijen',seizoen:'l',veilig:'Blijf rustig en sla niet naar bijen. Ben je allergisch voor bijen of wespen? Doe dit proefje dan niet. Raak geen giftige planten of dieren aan.',pl:['🌼🌸','🐝⏱️','🔁','⚖️'],b:2,dom:'D',ovraag:'Op welke kleur bloemen komen de meeste bijen en hommels?',verwacht:['Geel','Paars of blauw','Wit'],titel:'Bijen tellen bij bloemen',nodig:'Een plek met bloemen in verschillende kleuren, een klok of telefoon met stopwatch',
  meet:{rij:'Kleur bloemen',rijen:['Geel','Paars of blauw','Wit'],kol:['Aantal bijen en hommels'],graf:'staaf',yn:'bijen'},
  stappen:['Zoek een plek met bloemen in verschillende kleuren.','Kijk vijf minuten naar bloemen van één kleur en tel de bijen en hommels.','Doe hetzelfde bij bloemen van een andere kleur.','Vergelijk je tellingen.'],
  waarom:'Bijen en hommels zoeken nectar en stuifmeel. Ze zien kleuren anders dan wij: blauw en paars vallen voor hen goed op. Daarom zie je ze vaak op paarse en blauwe bloemen, maar ook op andere kleuren.',
  vraag:'Waarom kijk je bij elke kleur even lang?'}
 ,{id:'boomschaduw',seizoen:'z',veilig:'Kijk nooit recht in de zon. Drink genoeg water op een warme dag. Raak geen giftige planten of dieren aan, zoals de haren van de eikenprocessierups.',pl:['🌡️☀️','👀','🌡️🌳','⚖️'],b:2,dom:'A',ovraag:'Hoeveel koeler is het in de schaduw van een boom?',verwacht:['Even warm als in de zon','Een beetje koeler','Veel koeler'],titel:'Koel onder een boom',nodig:'Een thermometer, een zonnige dag, een boom met veel bladeren',
  meet:{rij:'Plek',rijen:['In de zon','In de schaduw van een boom'],kol:['Temperatuur (°C)'],graf:'staaf',yn:'°C'},
  stappen:['Leg de thermometer 10 minuten in de zon.','Lees af hoe warm het is.','Leg hem daarna 10 minuten in de schaduw van een boom.','Lees weer af en vergelijk.'],
  waarom:'De bladeren van een boom houden het zonlicht tegen. Ook verdampt er water uit de bladeren. Daardoor is het onder een boom koeler. Daarom zijn bomen in de stad belangrijk op hete dagen.',
  vraag:'Waarom laat je de thermometer op allebei de plekken even lang liggen?'}
 ,{id:'verdamp',seizoen:'z',veilig:'Zet de schaaltjes op een plek waar niemand erover kan struikelen. Raak buiten geen giftige planten of dieren aan.',pl:['🥣🥣','☀️🌳','⏳','👀'],b:1,dom:'S',ovraag:'Waar verdwijnt het water het snelst: in de zon of in de schaduw?',verwacht:['In de zon','In de schaduw','Even snel'],titel:'Waar blijft het water?',nodig:'Twee gelijke schaaltjes, water, een zonnige dag',
  meet:{rij:'Schaaltje',rijen:['In de zon','In de schaduw'],kies:['Bijna leeg','Nog veel water'],lees:'Kijk naar je meetkaart: welk schaaltje was het leegst?'},
  stappen:['Doe in twee gelijke schaaltjes evenveel water.','Zet één schaaltje in de zon en één in de schaduw.','Kijk na een paar uur hoeveel water er nog in zit.','Welk schaaltje is het leegst?'],
  waarom:'Warmte laat water verdampen: het water wordt waterdamp en gaat de lucht in. In de zon is het warmer. Daarom verdampt het water daar sneller.',
  vraag:'Waarom doe je in allebei de schaaltjes evenveel water?'}
 ,{id:'bladeren',seizoen:'h',veilig:'Pak alleen bladeren van de grond. Raak geen paddenstoelen, bessen of andere giftige planten of dieren aan. Was daarna je handen.',pl:['🌳🍂','📋','💚💛','🔢'],b:1,dom:'D',ovraag:'Zien alle bladeren die in de herfst vallen er hetzelfde uit?',verwacht:['Ja, ze lijken allemaal op elkaar','Nee, elke soort boom heeft een eigen blad','Alleen de kleur is anders'],titel:'Herfstbladeren sorteren',nodig:'Gevallen bladeren van verschillende bomen, een tafel',
  meet:{rij:'Kleur blad',rijen:['Groen','Geel','Oranje of rood','Bruin'],kol:['Aantal bladeren'],graf:'staaf',yn:'bladeren'},
  stappen:['Zoek onder verschillende bomen gevallen bladeren.','Leg alle bladeren op tafel.','Maak groepjes van bladeren die op elkaar lijken.','Tel hoeveel bladeren je van elke kleur hebt.'],
  waarom:'Elke soort boom heeft een eigen vorm blad. Aan het blad zie je van welke boom het komt. In de herfst maakt de boom geen bladgroen meer. Dan zie je de gele en oranje kleuren die al in het blad zaten.',
  vraag:'Hoe kun je aan een blad zien van welke boom het komt?'}
 ,{id:'sporenprint',seizoen:'h',veilig:'Gebruik alleen een champignon uit de winkel. Raak buiten geen paddenstoelen aan: sommige zijn giftig. Raak ook geen andere giftige planten of dieren aan. Was daarna je handen.',pl:['🍄✂️','📄','🥛⬇️','👀'],b:2,dom:'D',ovraag:'Wat komt er uit de onderkant van een paddenstoel?',verwacht:['Niets','Heel kleine sporen','Zaadjes, net als bij een plant'],titel:'Een afdruk van een paddenstoel',nodig:'Een champignon uit de winkel met een open hoed (bijvoorbeeld een kastanjechampignon), een vel wit papier, een glas',
  meet:{rij:'Wat zie je?',rijen:['Een afdruk op het papier','Lijntjes als een waaier'],kies:['Ja','Nee'],lees:'Kijk naar je meetkaart: wat liet de paddenstoel achter op het papier?'},
  stappen:['Haal het steeltje van de champignon.','Leg de hoed met de onderkant op het witte papier.','Zet er een glas omgekeerd overheen en wacht een nacht.','Haal de hoed voorzichtig weg en kijk naar het papier.'],
  waarom:'Een paddenstoel heeft geen zaadjes. Onder de hoed zitten plaatjes met heel veel kleine sporen. Die vallen eruit en maken een afdruk. Uit een spore kan een nieuwe schimmel groeien.',
  vraag:'Waarom zet je er een glas overheen?'}
 // ===== Ronde 26 (14-12): zes proefjes voor klas 1-3, elk met meetkaart en Let op-regel =====
 ,{id:'reactietijd',b:4,dom:'M',veilig:'Laat de liniaal alleen vallen, gooi hem niet. Doe de proef aan een tafel, zodat niemand kan vallen.',ovraag:'Wordt je reactietijd korter als je oefent?',verwacht:['Nee, die blijft gelijk','Ja, na een paar keer vang je sneller','Hij wordt juist langer'],titel:'Je reactietijd meten met een liniaal',nodig:'Een liniaal van 30 cm, een tafel, iemand die meedoet',
  meet:{rij:'Poging',rijen:['1','2','3','4','5'],kol:['Gevangen bij (cm)'],graf:'lijn',xn:'poging',yn:'cm'},
  vars:[['Wat verander je in deze proef?','Hoe vaak je al hebt geoefend','Hoe lang de liniaal is','Wie de liniaal loslaat'],['Wat meet je?','Bij hoeveel centimeter je de liniaal vangt','Hoe zwaar de liniaal is','Hoe hoog de tafel is'],['Wat houd je gelijk?','Dezelfde liniaal, dezelfde hand en de duim op 0 cm','Het aantal pogingen','Niets, dat maakt niet uit']],
  stappen:['Leg je onderarm op de tafel, met je hand over de rand.','Je maatje houdt de liniaal met 0 cm precies tussen je duim en wijsvinger.','Je maatje laat los zonder te waarschuwen. Vang de liniaal zo snel je kunt.','Lees af bij hoeveel centimeter je hem vangt. Doe dit vijf keer.'],
  waarom:'Je ogen zien de liniaal vallen. Via zenuwen gaat het signaal naar je hersenen en dan naar de spieren in je hand. Dat kost tijd: je reactietijd. Hoe minder centimeter, hoe korter je reactietijd. Door te oefenen word je vaak iets sneller.',
  vraag:'Waarom is dit geen reflex?'}
 ,{id:'aardappel',b:4,dom:'D',veilig:'Snijd met een volwassene erbij en snijd van je af. Eet de aardappel na de proef niet op.',ovraag:'Wat gebeurt er met een reepje aardappel in zout water?',verwacht:['Het wordt langer en steviger','Het wordt korter en slapper','Er gebeurt niets'],titel:'Aardappelreepjes in zout water',nodig:'Een rauwe aardappel, een mesje, een liniaal, zout, drie glazen water',
  meet:{rij:'Water',rijen:['Geen zout','1 theelepel zout','3 theelepels zout'],kol:['Lengte na 1 uur (mm)'],graf:'staaf',yn:'mm na 1 uur'},
  vars:[['Wat verander je in deze proef?','Hoeveel zout er in het water zit','Hoe lang de reepjes zijn','Hoe warm het water is'],['Wat meet je?','Hoe lang het reepje na een uur is','Hoe zwaar het glas is','Hoe zout het water smaakt'],['Wat houd je gelijk?','Even lange reepjes, evenveel water en dezelfde tijd','Hoeveel zout je erin doet','Niets, dat maakt niet uit']],
  stappen:['Snijd drie reepjes aardappel van precies 50 mm lang.','Doe in het eerste glas gewoon water, in het tweede 1 theelepel zout en in het derde 3 theelepels zout. Roer goed.','Leg in elk glas een reepje.','Meet na een uur de lengte van elk reepje en voel of het stevig of slap is.'],
  waarom:'Water gaat door de celwanden en celmembranen van de aardappel naar de kant waar het zoutst is. In zout water verliezen de cellen water: het reepje krimpt en wordt slap. In gewoon water nemen de cellen water op en worden ze stevig. Dit heet osmose.',
  vraag:'Waarom worden slappe planten weer stevig als je ze water geeft?'}
 ,{id:'oplostijd',b:4,dom:'S',veilig:'Heet water gebruik je alleen met een volwassene erbij. Gebruik geen kokend water.',ovraag:'Lost suiker sneller op in warm water?',verwacht:['Nee, het maakt niet uit','Ja, hoe warmer, hoe sneller','Juist in koud water sneller'],titel:'Hoe snel lost een suikerklontje op?',nodig:'Drie suikerklontjes, drie gelijke glazen, koud, lauw en warm kraanwater, een stopwatch',
  meet:{rij:'Water',rijen:['Koud','Lauw','Warm'],kol:['Tijd tot opgelost (s)'],graf:'staaf',yn:'seconden'},
  vars:[['Wat verander je in deze proef?','De temperatuur van het water','De grootte van het klontje','Hoe hard je roert'],['Wat meet je?','Hoe lang het duurt tot het klontje weg is','Hoe zoet het water smaakt','Hoe zwaar het klontje is'],['Wat houd je gelijk?','Evenveel water, even grote klontjes en niet roeren','De temperatuur van het water','Niets, dat maakt niet uit']],
  stappen:['Giet in drie glazen evenveel water: koud, lauw en warm.','Laat in elk glas tegelijk een suikerklontje vallen. Start de stopwatch.','Roer niet. Kijk goed wanneer het klontje helemaal weg is.','Schrijf voor elk glas de tijd op.'],
  waarom:'In warm water bewegen de waterdeeltjes sneller. Ze botsen vaker en harder tegen de suiker en nemen de suikerdeeltjes sneller mee. Daarom lost suiker sneller op in warm water.',
  vraag:'Wat denk je dat er gebeurt als je wel roert? Waarom?'}
 ,{id:'veer',b:4,dom:'K',veilig:'Doe niet te veel gewicht aan het elastiek, zodat het niet knapt en terugschiet. Houd je gezicht er niet vlakbij.',ovraag:'Rekt een elastiek twee keer zo ver uit als je er twee keer zoveel gewicht aan doet?',verwacht:['Ja, ongeveer','Nee, minder dan twee keer zo ver','Nee, veel meer dan twee keer zo ver'],titel:'Een elastiek uitrekken',nodig:'Een stevig elastiek, een zakje, vier gelijke gewichtjes (bijvoorbeeld knikkers of muntjes), een liniaal, een haakje of stoelleuning',
  meet:{rij:'Gewichtjes',rijen:['0','1','2','3','4'],kol:['Lengte elastiek (cm)'],graf:'lijn',xn:'aantal gewichtjes',yn:'cm'},
  vars:[['Wat verander je in deze proef?','Het aantal gewichtjes','Het soort elastiek','Hoe hoog het haakje zit'],['Wat meet je?','Hoe lang het elastiek wordt','Hoe zwaar het zakje is','Hoe breed het elastiek is'],['Wat houd je gelijk?','Hetzelfde elastiek en dezelfde soort gewichtjes','Het aantal gewichtjes','Niets, dat maakt niet uit']],
  stappen:['Maak het elastiek vast aan het haakje en het lege zakje eraan. Meet de lengte.','Doe er één gewichtje in en meet opnieuw.','Doe dit met 2, 3 en 4 gewichtjes.','Teken de punten in de grafiek en kijk of het ongeveer een rechte lijn is.'],
  waarom:'Hoe meer gewicht, hoe groter de kracht en hoe verder het elastiek uitrekt. Bij een veer gaat dat precies evenveel per gewichtje: een rechte lijn. Een elastiek doet dat ongeveer. Zo werkt ook een veerunster.',
  vraag:'Hoe kun je met dit elastiek het gewicht van een ander voorwerp schatten?'}
 ,{id:'zeespiegel',b:4,dom:'A',veilig:'Gebruik koud kraanwater. Veeg gemorst water meteen op, zodat niemand uitglijdt.',ovraag:'Stijgt het water meer als ijs op het land smelt of als ijs in zee smelt?',verwacht:['Als ijs in zee smelt','Als ijs op het land smelt','Het maakt niet uit'],titel:'Smeltend ijs en de zeespiegel',nodig:'Twee gelijke doorzichtige bakjes, een steen of klein schoteltje, vier ijsblokjes, water, een stift, een liniaal',
  meet:{rij:'Bakje',rijen:['IJs in het water (zee-ijs)','IJs op de steen (landijs)'],kol:['Water hoger na smelten (mm)'],graf:'staaf',yn:'mm hoger'},
  vars:[['Wat verander je in deze proef?','Of het ijs in het water of op het land ligt','Hoeveel ijs je gebruikt','Hoe warm de kamer is'],['Wat meet je?','Hoeveel hoger het water komt','Hoe koud het water is','Hoe snel het ijs smelt'],['Wat houd je gelijk?','Evenveel ijs, evenveel water en dezelfde bakjes','Waar het ijs ligt','Niets, dat maakt niet uit']],
  stappen:['Leg in het ene bakje een steen als eiland. Giet in beide bakjes evenveel water.','Leg twee ijsblokjes op de steen en twee ijsblokjes in het water van het andere bakje.','Zet met de stift een streep bij het waterniveau van beide bakjes.','Meet als al het ijs gesmolten is hoeveel millimeter het water hoger staat.'],
  waarom:'Drijvend ijs duwt al evenveel water weg als het zelf weegt. Als het smelt, stijgt het water bijna niet. IJs op land komt er als smeltwater helemaal bij. Daarom laat vooral smeltend landijs, zoals op Groenland en Antarctica, de zeespiegel stijgen.',
  vraag:'Waarom is dit belangrijk voor Nederland?'}
 ,{id:'parachute',b:4,dom:'T',veilig:'Laat de parachute vallen van een trap of veilige plek met een volwassene erbij. Ga niet op een stoel of tafel staan.',ovraag:'Valt een parachute langzamer als hij groter is?',verwacht:['Nee, grootte maakt niet uit','Ja, hoe groter, hoe langzamer','Juist sneller'],titel:'Een parachute ontwerpen en testen',nodig:'Plastic zakken, een schaar, touw of draad, plakband, een klein gewichtje (bijvoorbeeld een wasknijper), een stopwatch, een meetlint',
  meet:{rij:'Breedte doek',rijen:['20 cm','30 cm','40 cm'],kol:['Valtijd (s)'],graf:'lijn',xn:'breedte doek',yn:'seconden'},
  vars:[['Wat verander je in deze proef?','De grootte van het doek','Het gewichtje','De valhoogte'],['Wat meet je?','Hoe lang de parachute over de val doet','Hoe zwaar het doek is','Hoe lang de touwtjes zijn'],['Wat houd je gelijk?','Hetzelfde gewichtje, dezelfde touwtjes en dezelfde hoogte','De grootte van het doek','Niets, dat maakt niet uit']],
  stappen:['Knip drie vierkanten uit plastic: 20, 30 en 40 cm breed.','Plak aan elke hoek een even lang touwtje en knoop die vast aan het gewichtje.','Laat elke parachute drie keer vallen van dezelfde hoogte en meet de tijd.','Reken voor elke parachute het gemiddelde uit en verbeter je beste ontwerp.'],
  waarom:'Een groter doek vangt meer lucht. Daardoor is de luchtweerstand groter en valt de parachute langzamer. Door drie keer te meten en het gemiddelde te nemen, wordt je uitkomst betrouwbaarder.',
  vraag:'Wat zou je nog meer kunnen veranderen om je parachute langzamer te laten vallen?'}
];
// Onderzoekscyclus bij elk proefje (voorspellen, waarnemen, verklaren): eerst de onderzoeksvraag en je verwachting,
// dan de proef, en pas daarna de uitleg. Je keuze blijft alleen op dit scherm (niets bewaard).
const PJ={keuze:{},gedaan:{},meet:{},start:{}};
// Een gedaan proefje telt mee als oefentijd: de echte tijd sinds je het proefje opende (hoogstens 15 minuten),
// één keer per proefje per dag. In S.pj staat alleen per proefje hoe vaak je het deed (geen namen of antwoorden).
const PJ_MAX_SEC = 900;
// Meetkaart: de leerling schrijft eigen metingen op en maakt er een eigen grafiek van.
// Alles staat alleen in het geheugen van dit scherm; er wordt niets bewaard of verstuurd.
const pjGetal = t => { const v=parseFloat(String(t==null?'':t).replace(',','.')); return isFinite(v)?v:null };
function pjWaarde(x,r){ const m=x.meet, st=PJ.meet[x.id]||{};
  if(m.gem){ const v=m.kol.map((c,i)=>pjGetal(st[r+'_'+i])).filter(v=>v!=null); return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:null }
  return pjGetal(st[r+'_'+(m.kol.length-1)]) }
function pjMeet(id,r,c,t){ const st=PJ.meet[id]||(PJ.meet[id]={}); st[r+'_'+c]=t; const x=PROEFJES.find(p=>p.id===id);
  if(x.meet.gem){ const el=document.getElementById(`pjg-${id}-${r}`), v=pjWaarde(x,r); if(el) el.textContent=v==null?'':String(v).replace('.',',') } }
function pjMeetKies(id,r,i){ const st=PJ.meet[id]||(PJ.meet[id]={}); st[r+'_k']=i; pjHer(id) }
function pjGraf(id){ const st=PJ.meet[id]||(PJ.meet[id]={}); st.g=true; pjHer(id) }
function pjSchaal(max){ const raw=Math.max(max*1.1,1); for(const s of [1,2,5,10,20,25,50,100,200,500]) if(Math.ceil(raw/s)<=6) return [Math.ceil(raw/s)*s,s]; return [Math.ceil(raw/1000)*1000,1000] }
function pjGrafiek(x){ const m=x.meet, pts=m.rijen.map((n,r)=>[n,pjWaarde(x,r)]).filter(([,v])=>v!=null);
  if(pts.length<2) return '<p class="zacht klein">Vul minstens twee metingen in, dan teken ik je grafiek.</p>';
  const [ymax,stap]=pjSchaal(Math.max(...pts.map(([,v])=>v))), label=`Jouw grafiek: ${m.yn} per ${m.rij.toLowerCase()}`;
  if(pts.some(([,v])=>v<0)) return '<p class="zacht klein">Een grafiek met getallen onder nul teken ik niet. Kijk goed naar je tabel.</p>';
  return `<div class="figuur">${m.graf==='lijn'?lijnGrafiek(label,m.xn,m.yn,pts,ymax,stap):staafGrafiek(label,m.yn,pts,ymax,stap)}</div>`;
}
function meetKaart(x){ const m=x.meet, st=PJ.meet[x.id]||{};
  const kop=m.kies?['Wat zag je?']:m.kol.concat(m.gem?['Gemiddeld']:[]);
  const rij=(n,r)=>m.kies
    ?`<td><div class="pjkeus">${m.kies.map((k,i)=>`<button class="knop klein${st[r+'_k']===i?'':' zacht'}" onclick="pjMeetKies('${x.id}',${r},${i})">${esc(k)}</button>`).join('')}</div></td>`
    :m.kol.map((c,i)=>`<td><input class="meetin" type="text" inputmode="decimal" maxlength="6" aria-label="${esc(n+', '+c)}" value="${esc(st[r+'_'+i]||'')}" oninput="pjMeet('${x.id}',${r},${i},this.value)"></td>`).join('')
     +(m.gem?`<td id="pjg-${x.id}-${r}">${(v=>v==null?'':String(v).replace('.',','))(pjWaarde(x,r))}</td>`:'');
  return `<div class="meetkaart"><table class="meettabel"><caption>Mijn meetkaart</caption><thead><tr><th>${esc(m.rij)}</th>${kop.map(k=>`<th>${esc(k)}</th>`).join('')}</tr></thead>
    <tbody>${m.rijen.map((n,r)=>`<tr><td>${esc(n)}</td>${rij(n,r)}</tr>`).join('')}</tbody></table>
    ${m.graf?(st.g?pjGrafiek(x):''):''}
    ${m.graf?`<button class="knop zacht klein" onclick="pjGraf('${x.id}')">${st.g?'Teken opnieuw':'Maak mijn grafiek'}</button>`:''}
    <p class="zacht klein">Je meetkaart wordt niet bewaard. Schrijf je metingen ook op papier als je ze wilt houden.</p></div>`;
}
// Eerlijke proef: vóór de proef benoemt de leerling wat hij verandert, wat hij meet en wat hij gelijk houdt.
// Antwoorden blijven alleen op dit scherm.
PJ.vars={};
function pjVar(id,q,i){ (PJ.vars[id]||(PJ.vars[id]={}))[q]=i; pjHer(id) }
function pjEerlijk(x){ if(!x.vars) return ''; const st=PJ.vars[x.id]||{};
  return `<div class="pjeerlijk"><p><b>Maak het een eerlijke proef.</b> Beantwoord eerst deze vragen.</p>${x.vars.map(([vr,goed,...fout],q)=>{
    const opties=[goed,...fout].slice().sort((a,b)=>a.localeCompare(b,'nl')), k=st[q];
    const fb=k==null?'':opties[k]===goed?'<p class="pjfb goed">Goed zo.</p>':'<p class="pjfb fout">Nog niet. Bij een eerlijke proef verander je maar één ding en houd je de rest gelijk. Probeer het nog eens.</p>';
    return `<p class="pjvr">${esc(vr)}</p><div class="pjkeus">${opties.map((o,i)=>`<button class="knop klein${k===i?'':' zacht'}" onclick="pjVar('${x.id}',${q},${i})">${esc(o)}</button>`).join('')}</div>${fb}`}).join('')}</div>` }
function pjLees(x){ const m=x.meet; if(!m) return '';
  if(m.lees) return `<p><b>${esc(m.lees.split(':')[0])}:</b>${esc(m.lees.slice(m.lees.indexOf(':')+1))}</p>`;
  if(m.kies) return '<p><b>Kijk naar je meetkaart:</b> wat hebben de dingen in dezelfde groep met elkaar gemeen?</p>';
  return m.graf==='lijn'?'<p><b>Kijk naar je grafiek:</b> gaat de lijn omhoog, omlaag of blijft hij gelijk? Wat betekent dat?</p>'
    :'<p><b>Kijk naar je grafiek:</b> welke staaf is het hoogst? Past dat bij wat je verwachtte?</p>' }
const pjHer = id => { const y=window.scrollY; go('proefjes',{id}); window.scrollTo(0,y) };   // zelfde plek houden na een tik
function pjKies(id,i){ PJ.keuze[id]=i; pjHer(id) }
function pjGedaan(id){ PJ.gedaan[id]=true;
  if(S&&S.id){ const d=vandaag(), sl=id+'@'+d; S.pjDag=S.pjDag||{};
    if(!S.pjDag[sl]){ const sec=Math.min(PJ_MAX_SEC,Math.max(0,Math.round((Date.now()-(PJ.start[id]||Date.now()))/1000)));
      S.pjDag={[sl]:1,...Object.fromEntries(Object.entries(S.pjDag).filter(([k])=>k.endsWith('@'+d)))};
      S.pj=S.pj||{}; S.pj[id]=(S.pj[id]||0)+1;
      if(sec){ S.tijd=(S.tijd||0)+sec; const w=weekId(); S.week[w]=(S.week[w]||0)+sec; S.dag[d]=(S.dag[d]||0)+sec }
      bewaar(); if(sec>=60) melding(`Goed gedaan! Je proefje telt mee: ${Math.round(sec/60)} minuten oefentijd.`,4000) } }
  pjHer(id) }
// ---------- Leg het uit na een proefje ----------
// Het kind legt in eigen woorden uit wat er gebeurde. De tekst blijft alleen in het invulvak: niet in S, niet in localStorage,
// niet naar de server (zoals Leg het uit en de Burgerschap-thuisvraag). Controle: staan de kernwoorden uit de uitleg erin?
function pjKern(x){ const w=[]; if(typeof begripRegex==='function'){ const re=begripRegex(); let m; re.lastIndex=0;
    while((m=re.exec(x.waarom))&&w.length<3){ const b=_begripVan[m[1].toLowerCase()]; if(b&&!w.includes(b)) w.push(b) } } return w }
function pjLegUitHtml(x){ return `<div class="pjleguit"><p style="margin:8px 0 4px"><b>Leg het uit:</b> wat gebeurde er en waarom? Schrijf het in je eigen woorden, of vertel het aan iemand.</p>
  <textarea id="pjlg-${x.id}" rows="3" autocomplete="off" spellcheck="true" aria-label="Jouw uitleg"></textarea>
  <button class="knop zacht klein" onclick="pjLegUitCheck('${x.id}')">Vergelijk met de uitleg</button><div id="pjlgu-${x.id}" role="status"></div>
  <p class="zacht klein" style="margin:4px 0 0">Je uitleg wordt nergens bewaard.</p></div>` }
function pjLegUitCheck(id){ const x=PROEFJES.find(p=>p.id===id), ta=document.getElementById('pjlg-'+id), uit=document.getElementById('pjlgu-'+id); if(!x||!ta||!uit) return;
  const t=ta.value.toLowerCase(), k=pjKern(x);
  if(t.trim().split(/\s+/).filter(Boolean).length<4){ uit.innerHTML='<p class="klein">Schrijf eerst een paar zinnen. Wat zag je, en hoe komt dat?</p>'; return }
  uit.innerHTML=`${k.length?`<p class="klein" style="margin:6px 0 2px">Gebruikte je deze woorden?</p><ul class="klein">${k.map(b=>`<li>${t.includes(b.toLowerCase())?'✅':'○'} ${esc(b)}</li>`).join('')}</ul>`:''}<p class="klein"><b>Zo leggen wij het uit:</b> ${esc(x.waarom)}</p>` }
// ---------- Printbare proefjeskaart voor de klas: geen namen, geen invulvakken voor leerlinggegevens, geen links of prijzen ----------
function pjPrintInhoud(x){ const m=x.meet;
  const tabel=!m?'':m.kies?`<table class="pjprinttabel"><tr><th>${esc(m.rij)}</th>${m.kies.map(k=>`<th>${esc(k)}</th>`).join('')}</tr>${m.rijen.map(r=>`<tr><td>${esc(r)}</td>${m.kies.map(()=>'<td></td>').join('')}</tr>`).join('')}</table>`
    :`<table class="pjprinttabel"><tr><th>${esc(m.rij)}</th>${m.kol.map(k=>`<th>${esc(k)}</th>`).join('')}</tr>${m.rijen.map(r=>`<tr><td>${esc(r)}</td>${m.kol.map(()=>'<td></td>').join('')}</tr>`).join('')}</table>`;
  return `<div class="pjprintblad">
    <h1 style="margin:0">${esc(x.titel)}</h1><p class="zacht">${esc(DOM[x.dom].naam)} · vanaf ${esc(BANDNAAM[x.b])}</p>
    <h2>Onderzoeksvraag</h2><p>${esc(x.ovraag)}</p>
    <h2>Wat denk je?</h2><ul class="pjprintkeus">${x.verwacht.map(v=>`<li>☐ ${esc(v)}</li>`).join('')}</ul>
    ${x.veilig?`<p class="pjveilig"><b>Let op:</b> ${esc(x.veilig)}</p>`:''}
    <h2>Dit heb je nodig</h2><p>${esc(x.nodig)}</p>
    <h2>Zo doe je de proef</h2><ol class="tlkenmerk${x.pl?' pjplaatjes':''}">${x.stappen.map((t,i)=>`<li>${x.pl&&x.pl[i]?`<span class="pjpl" aria-hidden="true">${esc(x.pl[i])}</span>`:''}${esc(t)}</li>`).join('')}</ol>
    ${tabel?`<h2>Meettabel</h2>${tabel}`:''}
    <h2>Hoe komt dat?</h2><div class="lijnen"></div>
</div>` }
function pjPrintKaart(x){ return `<div class="wrap smal printvel pjprint"><div class="top geenprint"><button class="terug" onclick="go('proefjes',{id:'${x.id}'})">← Terug</button></div>
    ${pjPrintInhoud(x)}
    <div class="voet geenprint" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button></div></div>` }
// Klassenset: alle proefjes van één domein in één printopdracht (elk proefje op een eigen blad), dezelfde eisen als de printkaart.
function pjKlassenset(dom){ const l=PROEFJES.filter(x=>x.dom===dom); if(!DOM[dom]||!l.length) return '';
  return `<div class="wrap smal printvel pjprint"><div class="top geenprint"><button class="terug" onclick="go('proefjes')">← Proefjes</button><h1>Klassenset ${esc(DOM[dom].naam)}</h1></div>
    <p class="zacht geenprint">${l.length} proefjes, elk op een eigen blad.</p>
    ${l.map(pjPrintInhoud).join('')}
    <div class="voet geenprint" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button></div></div>` }
function proefCyclus(x){
  const k=PJ.keuze[x.id], klaar=PJ.gedaan[x.id], df=x.denk&&typeof DENKFOUTEN!=='undefined'&&DENKFOUTEN[x.denk];
  const stap=(n,t,inh,uit)=>`<div class="pjstap${uit?' uit':''}"><span class="pjnr">${n}</span><div><h3>${t}</h3>${inh}</div></div>`;
  return `<div class="pjcyclus">
    ${stap(1,'Onderzoeksvraag',`<p>${esc(x.ovraag)}</p>`)}
    ${stap(2,'Wat denk je?',`<div class="pjkeus">${x.verwacht.map((v,i)=>`<button class="knop klein${k===i?'':' zacht'}" onclick="pjKies('${x.id}',${i})">${esc(v)}</button>`).join('')}</div>${k==null?'<p class="zacht klein">Kies eerst wat jij verwacht. Er is nog geen goed of fout.</p>':''}`)}
    ${stap(3,'Doe de proef',k==null?'<p class="zacht klein">Eerst je verwachting kiezen.</p>':`${pjEerlijk(x)}${x.veilig?`<p class="pjveilig" role="note"><b>Let op:</b> ${esc(x.veilig)}</p>`:''}<p><b>Dit heb je nodig:</b> ${esc(x.nodig)}</p><ol class="tlkenmerk${x.pl?' pjplaatjes':''}">${x.stappen.map((t,i)=>`<li>${x.pl&&x.pl[i]?`<span class="pjpl" aria-hidden="true">${esc(x.pl[i])}</span>`:''}${esc(t)}</li>`).join('')}</ol>${x.meet?meetKaart(x):''}${klaar?'':`<button class="knop klein" onclick="pjGedaan('${x.id}')">Ik heb de proef gedaan</button>`}`,k==null)}
    ${stap(4,'Hoe komt dat?',klaar?`<p>Jij verwachtte: <b>${esc(x.verwacht[k])}</b>. Klopte dat met wat je zag?</p>${pjLees(x)}<p class="pjwaarom">${esc(x.waarom)}</p>${df?`<p class="pjdenk">${esc(df.weerleg)}</p>`:''}`:'<p class="zacht klein">Dit zie je als je de proef hebt gedaan.</p>',!klaar)}
    ${stap(5,'Onderzoek verder',klaar?`<p>${esc(x.vraag)}</p>${pjLegUitHtml(x)}`:'',!klaar)}
  </div>
  <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="go('proefjes')">Sluiten</button><button class="knop zacht klein" onclick="go('proefjes',{id:'${x.id}',print:1})">🖨️ Print voor de klas</button>${klaar
    ?`<button class="knop klein" onclick="startOefen({modus:'domein',dom:'${x.dom}',n:5})">Check wat je weet: 5 vragen over ${esc(DOM[x.dom].kort.toLowerCase())}</button>`
    :`<button class="knop klein" onclick="startOefen({modus:'domein',dom:'${x.dom}'})">Oefen ${esc(DOM[x.dom].kort.toLowerCase())}</button>`}</div>`;
}
SCHERMEN.proefjes=function(p){
  if(p&&p.print&&p.id){ const x=PROEFJES.find(q=>q.id===p.id); if(x) return pjPrintKaart(x) }
  if(p&&p.set){ const h=pjKlassenset(p.set); if(h) return h }
  const b=band(S.niv||1), open=p&&p.id; if(open&&!PJ.start[open]) PJ.start[open]=Date.now();
  const pjN=S.pj||{}, gedaan=PROEFJES.filter(x=>pjN[x.id]).length;
  // "Past nu": seizoensproefjes van dit seizoen bovenaan met een label; de andere proefjes blijven gewoon in de lijst staan
  const sz=typeof seizoenNu==='function'?seizoenNu():null, szNaam=id=>((typeof SEIZOENEN!=='undefined'&&SEIZOENEN.find(s=>s.id===id))||{}).naam||'';
  const szLabel=x=>!x.seizoen?'':x.seizoen===(sz&&sz.id)?`<span class="pjnu">Past nu</span>`:`<span class="pjlater">Het beste in de ${esc(szNaam(x.seizoen))}</span>`;
  const kaart=x=>`<div class="kaart" id="pj-${x.id}" style="margin-top:12px"><span class="eyebrow" style="color:${DOM[x.dom].k}">${DOM[x.dom].ic} ${esc(DOM[x.dom].naam)} · vanaf ${esc(BANDNAAM[x.b])}</span> ${szLabel(x)}
    <h2 style="margin:6px 0">${esc(x.titel)}</h2>
    ${open===x.id?proefCyclus(x)
     :`<p class="zacht klein" style="margin:0 0 10px">${pjN[x.id]?'<b>✓ Gedaan</b> · ':''}${esc(x.nodig)}</p><button class="knop klein" onclick="go('proefjes',{id:'${x.id}'})">Bekijk het proefje</button>`}</div>`;
  const pastNu=x=>!!(sz&&x.seizoen===sz.id), nu=PROEFJES.filter(x=>x.b<=b).sort((a,c)=>pastNu(c)-pastNu(a)), later=PROEFJES.filter(x=>x.b>b);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Proefjes</h1></div>
    <p class="zacht">Proefjes die je thuis of in de klas kunt doen, met gewone spullen. Doe ze met een volwassene in de buurt. Bedenk eerst wat je verwacht, doe dan de proef en kijk of je verwachting klopte. Een proefje dat je hebt gedaan, telt mee als oefentijd.</p>
    ${gedaan?`<p class="klein"><b>Jij deed al ${gedaan} van de ${PROEFJES.length} proefjes.</b></p>`:''}
    ${nu.map(kaart).join('')}
    ${later.length?`<h2 class="sectie">Voor later</h2>${later.map(kaart).join('')}`:''}
    <h2 class="sectie">Klassenset printen</h2><p class="zacht klein">Voor de leerkracht: alle proefjes van een domein in één keer printen, elk op een eigen blad.</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${DOMEINEN.filter(d=>PROEFJES.some(x=>x.dom===d.id)).map(d=>`<button class="knop zacht klein" onclick="go('proefjes',{set:'${d.id}'})">🖨️ ${esc(d.naam)}</button>`).join('')}</div></div>${VOET()}`;
};
