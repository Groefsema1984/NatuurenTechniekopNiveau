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
  return `<div class="kaart tijdlijn"><div class="tlkop"><h3 class="kaartkop">Jouw natuurkaart</h3><span class="zacht klein">Niveau ${n}: ${af} van 6 domeinen beheerst · ${ond} van 18 onderdelen</span></div>
    <div class="tlrijen">${DOMEINEN.map(rij).join('')}</div>
    <p class="tllegenda zacht klein"><span><i class="af"></i>onderdeel beheerst</span><span><i class="bezig"></i>mee bezig</span><span><i class="nog"></i>nog niet geoefend</span>
    <button class="knop zacht klein" style="margin-left:auto" onclick="go('proefjes')">🔬 Proefjes</button><button class="knop zacht klein" onclick="go('buiten')">🌳 Natuur buiten</button></p></div>`;
}
// ---------- proefjes: veilig, met spullen die je thuis of in de klas hebt ----------
// b = vanaf welke band (1 = groep 3–4, 2 = groep 5–6, 3 = groep 7–8, 4 = klas 1–3); dom = het domein waar het bij hoort.
const PROEFJES = [
 {id:'drijf',b:1,dom:'S',titel:'Drijft het of zinkt het?',nodig:'Een bak water, een kurk, een sleutel, een appel, een knikker, een plastic dopje, een lepel',
  stappen:['Leg alle spullen op tafel.','Raad eerst bij elk ding: drijft het of zinkt het? Leg ze in twee groepjes.','Leg ze een voor een in het water.','Klopte je verwachting?'],
  waarom:'Of iets drijft, hangt niet af van hoe groot of zwaar het is, maar van hoe zwaar het is voor zijn grootte (de dichtheid). Een appel is groot maar licht voor zijn grootte en drijft.',
  vraag:'Kun je een bolletje klei laten drijven? Probeer er eens een bootje van te maken.'},
 {id:'kiem',b:1,dom:'D',titel:'Een boon laten kiemen',nodig:'Een glazen pot, keukenpapier, water, een paar bruine bonen',
  stappen:['Maak het keukenpapier nat en leg het tegen de binnenkant van de pot.','Stop de bonen tussen het papier en het glas.','Houd het papier steeds een beetje nat.','Kijk elke dag en teken wat je ziet.'],
  waarom:'In een boon zit een klein plantje met voedsel. Met water en warmte gaat het groeien: eerst komt het worteltje, daarna het stengeltje met de eerste blaadjes.',
  vraag:'Wat gebeurt er als je een pot in de koelkast zet?'},
 {id:'schaduw',b:1,dom:'K',titel:'Schaduwen meten',nodig:'Stoep- of schoolplein, krijt, een zonnige dag',
  stappen:['Ga \'s ochtends op een vaste plek staan en laat iemand je schaduw omtrekken met krijt.','Doe dat rond 12 uur nog een keer op dezelfde plek.','En nog een keer aan het eind van de middag.','Vergelijk de drie schaduwen.'],
  waarom:'Als de zon laag staat, zijn schaduwen lang. Midden op de dag staat de zon het hoogst en is je schaduw het kortst. De schaduw draait mee met de zon.',
  vraag:'Aan welke kant valt je schaduw \'s ochtends?'},
 {id:'smelt',b:1,dom:'S',titel:'Welk ijsblokje smelt het eerst?',nodig:'Drie ijsblokjes, drie schoteltjes, een beetje zout',
  stappen:['Leg op elk schoteltje een ijsblokje.','Strooi zout op het eerste, zet het tweede in de zon of bij de verwarming, laat het derde gewoon staan.','Kijk om de vijf minuten.','Welk blokje is het eerst gesmolten?'],
  waarom:'Warmte laat ijs smelten. Zout verlaagt het smeltpunt van ijs: daarom strooien ze in de winter zout op de weg.',
  vraag:'Waarom moet je de blokjes even groot nemen?'},
 {id:'kleur',b:2,dom:'D',titel:'Een witte bloem kleuren',nodig:'Een witte bloem (bijvoorbeeld een anjer), een glas water, kleurstof voor taart',
  stappen:['Doe een flinke scheut kleurstof in het water.','Snijd het steeltje schuin af en zet de bloem erin.','Wacht een dag.','Kijk naar de blaadjes en snijd de stengel door.'],
  waarom:'Een plant zuigt water op door kleine buisjes in de stengel (vaatbundels). Het gekleurde water gaat helemaal naar de bloemblaadjes.',
  vraag:'Lukt het ook met een stengel die je in tweeën splijt en in twee kleuren zet?'},
 {id:'kring',b:2,dom:'K',titel:'Een stroomkring maken',nodig:'Een platte batterij van 4,5 volt, een lampje van 3,5 volt in een fitting, twee snoertjes, paperclip, gum, sleutel, potlood',
  stappen:['Maak een kring: batterij, snoertje, lampje, snoertje, terug naar de batterij.','Brandt het lampje? Dan is de kring gesloten.','Maak de kring open en zet er een voorwerp tussen.','Welke voorwerpen laten de stroom door?'],
  waarom:'Stroom loopt alleen door een gesloten kring. Metalen geleiden stroom, plastic, hout en rubber niet (isolatoren). Het grafiet van een potlood geleidt een beetje.',
  vraag:'Werk nooit met het stopcontact: dat is levensgevaarlijk. Waarom zit er plastic om snoeren?'},
 {id:'eerlijk',b:2,dom:'T',titel:'Eerlijke proef: welke bal stuitert het hoogst?',nodig:'Drie verschillende ballen, een meetlint, een maatje',
  stappen:['Laat elke bal van precies dezelfde hoogte vallen (bijvoorbeeld 1 meter).','Laat je maatje kijken hoe hoog de bal terugkomt.','Doe dat drie keer per bal en schrijf alles op in een tabel.','Neem per bal het gemiddelde.'],
  waarom:'In een eerlijke proef verander je maar één ding (de bal) en houd je de rest gelijk (hoogte, vloer). Door vaker te meten, weet je het zekerder.',
  vraag:'Wat gebeurt er als je de valhoogte verandert, maar dezelfde bal gebruikt?'},
 {id:'brug',b:2,dom:'T',titel:'De sterkste papieren brug',nodig:'Een paar A4-papiertjes, twee stapels boeken, muntjes',
  stappen:['Leg de stapels 15 cm uit elkaar.','Leg een plat vel papier erover en zet er muntjes op. Hoeveel houdt hij?','Vouw het papier als een harmonica, of rol het tot een koker, en test opnieuw.','Welke vorm is het sterkst?'],
  waarom:'De vorm bepaalt hoe sterk iets is. Geplooid of opgerold papier buigt veel minder door. Daarom hebben golfkarton en bruggen zulke vormen.',
  vraag:'Hoe zou je je brug nog sterker maken met dezelfde hoeveelheid papier?'},
 {id:'vulkaan',b:2,dom:'S',titel:'Een bruisende vulkaan',nodig:'Een flesje of bekertje, een bord, 2 eetlepels baksoda (zuiveringszout), azijn, een druppel afwasmiddel',
  stappen:['Zet het flesje op het bord en doe de baksoda erin.','Doe er een druppel afwasmiddel bij.','Giet er een scheut azijn bij en ga een stapje achteruit.','Kijk wat er gebeurt.'],
  waarom:'Azijn en baksoda reageren met elkaar. Er ontstaat een nieuwe stof: het gas koolstofdioxide. De belletjes maken schuim. Dit is een chemische reactie.',
  vraag:'Komt de baksoda terug als je het schuim laat staan?'},
 {id:'kaars',b:3,dom:'S',titel:'Een kaars onder een glas',nodig:'Een waxinelichtje, een groot glas, lucifers (met een volwassene)',
  stappen:['Laat een volwassene het lichtje aansteken.','Zet het glas er voorzichtig omgekeerd overheen.','Tel hoeveel seconden het vlammetje blijft branden.','Probeer het met een kleiner glas.'],
  waarom:'Vuur heeft zuurstof nodig. Onder het glas raakt de zuurstof op en gaat de vlam uit. Onder een groter glas zit meer lucht, dus brandt het langer.',
  vraag:'Hoort deze proef bij de branddriehoek? Welke hoek haal je weg?'},
 {id:'kringloop',b:3,dom:'A',titel:'Een waterkringloop in een zak',nodig:'Een plastic zakje met rits, water, blauwe kleurstof, plakband, een stift, een zonnig raam',
  stappen:['Teken op de zak een zon, wolken en golven.','Doe een laagje gekleurd water in de zak en sluit hem goed.','Plak de zak tegen een zonnig raam.','Kijk na een paar uur en de volgende dag.'],
  waarom:'De zon verwarmt het water: het verdampt. Tegen het koelere plastic bovenin condenseert de waterdamp tot druppels, die naar beneden glijden: regen. Zo werkt de waterkringloop.',
  vraag:'Waarom wordt het water in de zak niet minder?'},
 {id:'hart',b:3,dom:'M',titel:'Je hartslag meten',nodig:'Een klok met secondewijzer of een stopwatch',
  stappen:['Leg twee vingers in je hals naast je luchtpijp, of aan de binnenkant van je pols.','Tel 15 seconden je hartslag en doe dat keer 4.','Spring één minuut op en neer en meet opnieuw.','Meet elke minuut tot je weer rustig bent.'],
  waarom:'Als je beweegt, hebben je spieren meer zuurstof en energie nodig. Je hart pompt dan sneller. Hoe fitter je bent, hoe sneller je hartslag weer rustig wordt.',
  vraag:'Maak een lijngrafiek van je metingen. Wat zie je?'},
 {id:'zout',b:4,dom:'S',titel:'Zout terugwinnen uit zout water',nodig:'Water, zout, zand, een koffiefilter, een trechter of zeef, een schoteltje',
  stappen:['Maak een mengsel van water, een lepel zout en een lepel zand. Roer goed.','Giet het door het koffiefilter. Wat blijft achter in het filter?','Giet het heldere water (filtraat) op een schoteltje.','Laat het een paar dagen staan op een warme plek.'],
  waarom:'Zand lost niet op en blijft in het filter (filtreren). Zout is opgelost en gaat door het filter. Als het water verdampt (indampen), blijven zoutkristallen achter.',
  vraag:'Welke stofeigenschap gebruik je bij filtreren, en welke bij indampen?'},
 {id:'chroma',b:4,dom:'S',titel:'Kleuren scheiden (chromatografie)',nodig:'Koffiefilter, zwarte en bruine viltstiften (niet watervast), een glas met een laagje water',
  stappen:['Knip een strook van het koffiefilter.','Zet 2 cm van de onderkant een dikke stip met een stift.','Hang de strook in het glas: de stip boven het water.','Kijk hoe het water omhoog kruipt.'],
  waarom:'Zwarte inkt is een mengsel van kleurstoffen. Elke kleurstof wordt anders meegenomen door het water en komt op een andere hoogte terecht.',
  vraag:'Hebben stiften van verschillende merken dezelfde kleurstoffen?'},
 {id:'slinger',b:4,dom:'K',titel:'Een slinger onderzoeken',nodig:'Touw, een gewichtje (bijvoorbeeld een sleutelbos), een stopwatch, een meetlint',
  stappen:['Hang het gewichtje aan een touw van 50 cm.','Laat het slingeren en meet de tijd van 10 heen-en-weer-bewegingen. Deel door 10.','Herhaal met 25 cm en met 100 cm touw.','Herhaal met een zwaarder gewicht en dezelfde lengte.'],
  waarom:'De slingertijd hangt af van de lengte van het touw, niet van het gewicht. Door 10 slingeringen te meten en te delen, meet je nauwkeuriger.',
  vraag:'Wat is hier de onafhankelijke en wat de afhankelijke variabele?'}
];
SCHERMEN.proefjes=function(p){
  const b=band(S.niv||1), open=p&&p.id;
  const kaart=x=>`<div class="kaart" id="pj-${x.id}" style="margin-top:12px"><span class="eyebrow" style="color:${DOM[x.dom].k}">${DOM[x.dom].ic} ${esc(DOM[x.dom].naam)} · vanaf ${esc(BANDNAAM[x.b])}</span>
    <h2 style="margin:6px 0">${esc(x.titel)}</h2>
    ${open===x.id?`<p><b>Dit heb je nodig:</b> ${esc(x.nodig)}</p><ol class="tlkenmerk">${x.stappen.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
      <p><b>Hoe komt dat?</b> ${esc(x.waarom)}</p><p class="zacht"><b>Onderzoek verder:</b> ${esc(x.vraag)}</p>
      <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="go('proefjes')">Sluiten</button><button class="knop klein" onclick="startOefen({modus:'domein',dom:'${x.dom}'})">Oefen ${esc(DOM[x.dom].kort.toLowerCase())}</button></div>`
     :`<p class="zacht klein" style="margin:0 0 10px">${esc(x.nodig)}</p><button class="knop klein" onclick="go('proefjes',{id:'${x.id}'})">Bekijk het proefje</button>`}</div>`;
  const nu=PROEFJES.filter(x=>x.b<=b), later=PROEFJES.filter(x=>x.b>b);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Proefjes</h1></div>
    <p class="zacht">Proefjes die je thuis of in de klas kunt doen, met gewone spullen. Doe ze met een volwassene in de buurt. Bedenk eerst wat je verwacht, doe dan de proef en kijk of je verwachting klopte.</p>
    ${nu.map(kaart).join('')}
    ${later.length?`<h2 class="sectie">Voor later</h2>${later.map(kaart).join('')}`:''}</div>${VOET()}`;
};
