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
 {id:'drijf',meet:{rij:'Ding',rijen:['kurk','sleutel','appel','knikker','plastic dopje','lepel'],kies:['Drijft','Zinkt']},ovraag:'Welke spullen drijven en welke zinken?',verwacht:['Zware dingen zinken, lichte drijven','Grote dingen drijven, kleine zinken','Het hangt van iets anders af'],denk:'drijven',b:1,dom:'S',titel:'Drijft het of zinkt het?',nodig:'Een bak water, een kurk, een sleutel, een appel, een knikker, een plastic dopje, een lepel',
  stappen:['Leg alle spullen op tafel.','Raad eerst bij elk ding: drijft het of zinkt het? Leg ze in twee groepjes.','Leg ze een voor een in het water.','Klopte je verwachting?'],
  waarom:'Of iets drijft, hangt niet af van hoe groot of zwaar het is, maar van hoe zwaar het is voor zijn grootte (de dichtheid). Een appel is groot maar licht voor zijn grootte en drijft.',
  vraag:'Kun je een bolletje klei laten drijven? Probeer er eens een bootje van te maken.'},
 {id:'kiem',ovraag:'Wat komt er het eerst uit een boon: een worteltje of een blaadje?',verwacht:['Eerst een worteltje','Eerst een blaadje','Allebei tegelijk'],b:1,dom:'D',titel:'Een boon laten kiemen',nodig:'Een glazen pot, keukenpapier, water, een paar bruine bonen',
  stappen:['Maak het keukenpapier nat en leg het tegen de binnenkant van de pot.','Stop de bonen tussen het papier en het glas.','Houd het papier steeds een beetje nat.','Kijk elke dag en teken wat je ziet.'],
  waarom:'In een boon zit een klein plantje met voedsel. Met water en warmte gaat het groeien: eerst komt het worteltje, daarna het stengeltje met de eerste blaadjes.',
  vraag:'Wat gebeurt er als je een pot in de koelkast zet?'},
 {id:'schaduw',meet:{rij:'Moment',rijen:['Ochtend','12 uur','Middag'],kol:['Lengte schaduw (voeten)'],graf:'staaf',yn:'voeten'},ovraag:'Hoe verandert je schaduw tijdens de dag?',verwacht:['Hij blijft even lang','Hij is midden op de dag het kortst','Hij is midden op de dag het langst'],denk:'dagnacht',b:1,dom:'K',titel:'Schaduwen meten',nodig:'Stoep- of schoolplein, krijt, een zonnige dag',
  stappen:['Ga \'s ochtends op een vaste plek staan en laat iemand je schaduw omtrekken met krijt.','Doe dat rond 12 uur nog een keer op dezelfde plek.','En nog een keer aan het eind van de middag.','Vergelijk de drie schaduwen.'],
  waarom:'Als de zon laag staat, zijn schaduwen lang. Midden op de dag staat de zon het hoogst en is je schaduw het kortst. De schaduw draait mee met de zon.',
  vraag:'Aan welke kant valt je schaduw \'s ochtends?'},
 {id:'smelt',meet:{rij:'IJsblokje',rijen:['Met zout','In de warmte','Gewoon'],kol:['Gesmolten na (minuten)'],graf:'staaf',yn:'minuten'},ovraag:'Wat laat ijs sneller smelten: zout, warmte of niets?',verwacht:['Zout','Warmte','Ze smelten allemaal even snel'],b:1,dom:'S',titel:'Welk ijsblokje smelt het eerst?',nodig:'Drie ijsblokjes, drie schoteltjes, een beetje zout',
  stappen:['Leg op elk schoteltje een ijsblokje.','Strooi zout op het eerste, zet het tweede in de zon of bij de verwarming, laat het derde gewoon staan.','Kijk om de vijf minuten.','Welk blokje is het eerst gesmolten?'],
  waarom:'Warmte laat ijs smelten. Zout verlaagt het smeltpunt van ijs: daarom strooien ze in de winter zout op de weg.',
  vraag:'Waarom moet je de blokjes even groot nemen?'},
 {id:'kleur',ovraag:'Gaat het gekleurde water omhoog tot in de bloem?',verwacht:['Ja, tot in de blaadjes','Nee, alleen in de stengel','Nee, de bloem drinkt geen water'],b:2,dom:'D',titel:'Een witte bloem kleuren',nodig:'Een witte bloem (bijvoorbeeld een anjer), een glas water, kleurstof voor taart',
  stappen:['Doe een flinke scheut kleurstof in het water.','Snijd het steeltje schuin af en zet de bloem erin.','Wacht een dag.','Kijk naar de blaadjes en snijd de stengel door.'],
  waarom:'Een plant zuigt water op door kleine buisjes in de stengel (vaatbundels). Het gekleurde water gaat helemaal naar de bloemblaadjes.',
  vraag:'Lukt het ook met een stengel die je in tweeën splijt en in twee kleuren zet?'},
 {id:'kring',vars:[['Wat verander je in deze proef?','Het voorwerp in de kring','De batterij','Het lampje'],['Waar kijk je naar?','Of het lampje brandt','Hoe zwaar het voorwerp is','Hoe groot het voorwerp is'],['Wat houd je gelijk?','De batterij, het lampje en de snoertjes','Het voorwerp in de kring','Niets, dat maakt niet uit']],meet:{rij:'Voorwerp',rijen:['paperclip','gum','sleutel'],kies:['Lampje brandt','Brandt niet']},ovraag:'Welke voorwerpen laten stroom door?',verwacht:['Alleen metalen dingen','Alle harde dingen','Niets, alleen het snoer'],denk:'stroomop',b:2,dom:'K',titel:'Een stroomkring maken',nodig:'Een platte batterij van 4,5 volt, een lampje van 3,5 volt in een fitting, twee snoertjes, paperclip, gum, sleutel, potlood',
  stappen:['Maak een kring: batterij, snoertje, lampje, snoertje, terug naar de batterij.','Brandt het lampje? Dan is de kring gesloten.','Maak de kring open en zet er een voorwerp tussen.','Welke voorwerpen laten de stroom door?'],
  waarom:'Stroom loopt alleen door een gesloten kring. Metalen geleiden stroom, plastic, hout en rubber niet (isolatoren). Het grafiet van een potlood geleidt een beetje.',
  vraag:'Werk nooit met het stopcontact: dat is levensgevaarlijk. Waarom zit er plastic om snoeren?'},
 {id:'eerlijk',vars:[['Wat verander je in deze proef?','De soort bal','De hoogte waarvan je de bal laat vallen','De vloer waar de bal op stuitert'],['Wat meet je?','Hoe hoog de bal terugkomt','Hoe zwaar de bal is','Hoe groot de bal is'],['Wat houd je gelijk?','De valhoogte en de vloer','De soort bal','Niets, dat maakt niet uit']],meet:{rij:'Bal',rijen:['Bal 1','Bal 2','Bal 3'],kol:['Keer 1 (cm)','Keer 2 (cm)','Keer 3 (cm)'],gem:true,graf:'staaf',yn:'cm (gemiddeld)'},ovraag:'Welke bal stuitert het hoogst?',verwacht:['De zwaarste bal','De lichtste bal','De bal met de meeste lucht en het zachtste rubber'],denk:'eerlijkeproef',b:2,dom:'T',titel:'Eerlijke proef: welke bal stuitert het hoogst?',nodig:'Drie verschillende ballen, een meetlint, een maatje',
  stappen:['Laat elke bal van precies dezelfde hoogte vallen (bijvoorbeeld 1 meter).','Laat je maatje kijken hoe hoog de bal terugkomt.','Doe dat drie keer per bal en schrijf alles op in een tabel.','Neem per bal het gemiddelde.'],
  waarom:'In een eerlijke proef verander je maar één ding (de bal) en houd je de rest gelijk (hoogte, vloer). Door vaker te meten, weet je het zekerder.',
  vraag:'Wat gebeurt er als je de valhoogte verandert, maar dezelfde bal gebruikt?'},
 {id:'brug',vars:[['Wat verander je in deze proef?','De vorm van het papier','De afstand tussen de stapels boeken','De soort muntjes'],['Wat meet je?','Hoeveel muntjes de brug houdt','Hoe lang het papier is','Hoe hoog de stapels zijn'],['Wat houd je gelijk?','Het soort papier en de afstand tussen de boeken','De vorm van het papier','Niets, dat maakt niet uit']],meet:{rij:'Vorm',rijen:['Plat','Harmonica','Koker'],kol:['Aantal muntjes'],graf:'staaf',yn:'muntjes'},ovraag:'Welke vorm papier houdt de meeste muntjes?',verwacht:['Een plat vel','Een harmonica','Een koker'],b:2,dom:'T',titel:'De sterkste papieren brug',nodig:'Een paar A4-papiertjes, twee stapels boeken, muntjes',
  stappen:['Leg de stapels 15 cm uit elkaar.','Leg een plat vel papier erover en zet er muntjes op. Hoeveel houdt hij?','Vouw het papier als een harmonica, of rol het tot een koker, en test opnieuw.','Welke vorm is het sterkst?'],
  waarom:'De vorm bepaalt hoe sterk iets is. Geplooid of opgerold papier buigt veel minder door. Daarom hebben golfkarton en bruggen zulke vormen.',
  vraag:'Hoe zou je je brug nog sterker maken met dezelfde hoeveelheid papier?'},
 {id:'vulkaan',ovraag:'Wat gebeurt er als je azijn bij baksoda giet?',verwacht:['Er gebeurt niets','Het gaat bruisen en schuimen','Het wordt heet en gaat branden'],b:2,dom:'S',titel:'Een bruisende vulkaan',nodig:'Een flesje of bekertje, een bord, 2 eetlepels baksoda (zuiveringszout), azijn, een druppel afwasmiddel',
  stappen:['Zet het flesje op het bord en doe de baksoda erin.','Doe er een druppel afwasmiddel bij.','Giet er een scheut azijn bij en ga een stapje achteruit.','Kijk wat er gebeurt.'],
  waarom:'Azijn en baksoda reageren met elkaar. Er ontstaat een nieuwe stof: het gas koolstofdioxide. De belletjes maken schuim. Dit is een chemische reactie.',
  vraag:'Komt de baksoda terug als je het schuim laat staan?'},
 {id:'kaars',ovraag:'Blijft een kaarsje onder een glas branden?',verwacht:['Ja, het blijft branden','Nee, het gaat na een tijdje uit','Het gaat feller branden'],b:3,dom:'S',titel:'Een kaars onder een glas',nodig:'Een waxinelichtje, een groot glas, lucifers (met een volwassene)',
  stappen:['Laat een volwassene het lichtje aansteken.','Zet het glas er voorzichtig omgekeerd overheen.','Tel hoeveel seconden het vlammetje blijft branden.','Probeer het met een kleiner glas.'],
  waarom:'Vuur heeft zuurstof nodig. Onder het glas raakt de zuurstof op en gaat de vlam uit. Onder een groter glas zit meer lucht, dus brandt het langer.',
  vraag:'Hoort deze proef bij de branddriehoek? Welke hoek haal je weg?'},
 {id:'kringloop',ovraag:'Wat gebeurt er met water in een dichte zak in de zon?',verwacht:['Er gebeurt niets','Er komen druppels bovenin de zak','Het water verdwijnt uit de zak'],denk:'condens',b:3,dom:'A',titel:'Een waterkringloop in een zak',nodig:'Een plastic zakje met rits, water, blauwe kleurstof, plakband, een stift, een zonnig raam',
  stappen:['Teken op de zak een zon, wolken en golven.','Doe een laagje gekleurd water in de zak en sluit hem goed.','Plak de zak tegen een zonnig raam.','Kijk na een paar uur en de volgende dag.'],
  waarom:'De zon verwarmt het water: het verdampt. Tegen het koelere plastic bovenin condenseert de waterdamp tot druppels, die naar beneden glijden: regen. Zo werkt de waterkringloop.',
  vraag:'Waarom wordt het water in de zak niet minder?'},
 {id:'hart',meet:{rij:'Moment',rijen:['Rust','Na springen','1 min later','2 min later','3 min later'],kol:['Slagen per minuut'],graf:'lijn',xn:'moment',yn:'slagen per minuut'},ovraag:'Wat doet je hartslag als je een minuut springt?',verwacht:['Hij gaat omhoog','Hij gaat omlaag','Hij blijft gelijk'],b:3,dom:'M',titel:'Je hartslag meten',nodig:'Een klok met secondewijzer of een stopwatch',
  stappen:['Leg twee vingers in je hals naast je luchtpijp, of aan de binnenkant van je pols.','Tel 15 seconden je hartslag en doe dat keer 4.','Spring één minuut op en neer en meet opnieuw.','Meet elke minuut tot je weer rustig bent.'],
  waarom:'Als je beweegt, hebben je spieren meer zuurstof en energie nodig. Je hart pompt dan sneller. Hoe fitter je bent, hoe sneller je hartslag weer rustig wordt.',
  vraag:'Maak een lijngrafiek van je metingen. Wat zie je?'},
 {id:'zout',ovraag:'Kun je zout en zand weer uit water halen?',verwacht:['Alleen het zand','Alleen het zout','Allebei, op een andere manier'],denk:'oplossen',b:4,dom:'S',titel:'Zout terugwinnen uit zout water',nodig:'Water, zout, zand, een koffiefilter, een trechter of zeef, een schoteltje',
  stappen:['Maak een mengsel van water, een lepel zout en een lepel zand. Roer goed.','Giet het door het koffiefilter. Wat blijft achter in het filter?','Giet het heldere water (filtraat) op een schoteltje.','Laat het een paar dagen staan op een warme plek.'],
  waarom:'Zand lost niet op en blijft in het filter (filtreren). Zout is opgelost en gaat door het filter. Als het water verdampt (indampen), blijven zoutkristallen achter.',
  vraag:'Welke stofeigenschap gebruik je bij filtreren, en welke bij indampen?'},
 {id:'chroma',ovraag:'Uit hoeveel kleuren bestaat zwarte inkt?',verwacht:['Uit één kleur: zwart','Uit meer kleuren','Dat verschilt per stift'],b:4,dom:'S',titel:'Kleuren scheiden (chromatografie)',nodig:'Koffiefilter, zwarte en bruine viltstiften (niet watervast), een glas met een laagje water',
  stappen:['Knip een strook van het koffiefilter.','Zet 2 cm van de onderkant een dikke stip met een stift.','Hang de strook in het glas: de stip boven het water.','Kijk hoe het water omhoog kruipt.'],
  waarom:'Zwarte inkt is een mengsel van kleurstoffen. Elke kleurstof wordt anders meegenomen door het water en komt op een andere hoogte terecht.',
  vraag:'Hebben stiften van verschillende merken dezelfde kleurstoffen?'},
 {id:'slinger',vars:[['Wat verander je eerst in deze proef?','De lengte van het touw','Het gewichtje en de lengte tegelijk','Hoe hard je duwt'],['Wat meet je?','De tijd van tien keer heen en weer','Hoe zwaar het gewichtje is','Hoe lang het touw is'],['Wat houd je gelijk als je de lengte verandert?','Het gewichtje en hoe ver je het loslaat','De lengte van het touw','Niets, dat maakt niet uit']],meet:{rij:'Lengte touw',rijen:['25 cm','50 cm','75 cm','100 cm'],kol:['Tijd voor 10 keer (s)'],graf:'lijn',xn:'lengte touw',yn:'seconden'},ovraag:'Waar hangt de slingertijd van af?',verwacht:['Van het gewicht','Van de lengte van het touw','Van allebei'],denk:'zwaarvalt',b:4,dom:'K',titel:'Een slinger onderzoeken',nodig:'Touw, een gewichtje (bijvoorbeeld een sleutelbos), een stopwatch, een meetlint',
  stappen:['Hang het gewichtje aan een touw van 50 cm.','Laat het slingeren en meet de tijd van 10 heen-en-weer-bewegingen. Deel door 10.','Herhaal met 25 cm, 75 cm en 100 cm touw.','Herhaal met een zwaarder gewicht en dezelfde lengte.'],
  waarom:'De slingertijd hangt af van de lengte van het touw, niet van het gewicht. Door 10 slingeringen te meten en te delen, meet je nauwkeuriger.',
  vraag:'Wat is hier de onafhankelijke en wat de afhankelijke variabele?'},
 {id:'luchtglas',b:1,dom:'S',ovraag:'Kun je een papiertje droog onder water houden?',verwacht:['Nee, het wordt nat','Ja, als er lucht omheen zit','Alleen als het papier dik is'],denk:'luchtniets',titel:'Een droog papiertje onder water',nodig:'Een bak water, een glas, een propje keukenpapier',
  stappen:['Prop het papiertje en duw het onderin het glas, zodat het blijft zitten.','Draai het glas om.','Duw het glas recht naar beneden in de bak water, helemaal onder.','Haal het glas er recht weer uit en voel aan het papier.'],
  waarom:'In het glas zit lucht. Lucht neemt ruimte in, dus het water kan het glas niet in. Daarom blijft het papiertje droog.',
  vraag:'Wat gebeurt er als je het glas scheef houdt onder water? Kijk naar de bubbels.'},
 {id:'isoleer',vars:[['Wat verander je in deze proef?','Wat er om het potje zit','Hoeveel water er in elk potje zit','De temperatuur van het water aan het begin'],['Wat meet je?','De temperatuur van het water','Hoe zwaar het potje is','Hoe dik de sok is'],['Wat houd je gelijk?','De hoeveelheid water en de begintemperatuur','Wat er om het potje zit','Niets, dat maakt niet uit']],meet:{rij:'Potje',rijen:['Sok','Folie','Bloot'],kol:['Begin (°C)','10 min (°C)','20 min (°C)','30 min (°C)'],graf:'staaf',yn:'°C na 30 minuten'},b:3,dom:'S',ovraag:'Welke jas houdt warm water het langst warm?',verwacht:['De dikste jas, want die maakt warmte','Een wollen sjaal, want die houdt warmte vast','Geen jas, dan blijft het warmer'],denk:'jaswarm',titel:'Welk jasje houdt het warmst?',nodig:'Drie gelijke flesjes of potjes met warm kraanwater (niet kokend), een wollen sok, aluminiumfolie, een thermometer',
  stappen:['Vul de drie potjes met evenveel water van dezelfde temperatuur. Meet de temperatuur.','Doe om het eerste potje de sok, om het tweede folie, het derde blijft bloot.','Meet na 10, 20 en 30 minuten de temperatuur van elk potje.','Zet je metingen in een tabel en vergelijk.'],
  waarom:'Een jasje maakt zelf geen warmte. Het houdt de warmte van het water vast, zodat die minder snel naar de lucht weglekt. Stilstaande lucht tussen de wolvezels isoleert goed.',
  vraag:'Wat zou er gebeuren als je ijsklontjes in een sok stopt? Smelten ze sneller of langzamer?'},
 {id:'touwtel',vars:[['Wat verander je in deze proef?','Of het touw strak of slap is','Hoe hard je praat','De soort bekers'],['Wat meet je?','Hoe goed je de ander kunt horen','Hoe lang het touw is','Hoe zwaar de bekers zijn'],['Wat houd je gelijk?','Hoe hard je praat en de bekers','Of het touw strak of slap is','Niets, dat maakt niet uit']],b:3,dom:'K',ovraag:'Kan geluid door een touw gaan?',verwacht:['Nee, geluid gaat alleen door lucht','Ja, als het touw strak staat','Ja, ook als het touw slap hangt'],titel:'Een touwtelefoon',nodig:'Twee papieren bekers, een lang touw (5 meter), een prikpen (met een volwassene), twee paperclips',
  stappen:['Prik een klein gaatje in de bodem van elke beker.','Haal het touw door de gaatjes en maak aan de binnenkant een paperclip vast.','Ga zo ver uit elkaar staan dat het touw strak staat. Praat zachtjes in de ene beker en luister bij de andere.','Probeer het daarna met een slap touw.'],
  waarom:'Geluid is trillen. Je stem laat de bodem van de beker trillen, het strakke touw geeft de trilling door, en de andere beker trilt mee. Een slap touw geeft de trilling niet goed door.',
  vraag:'Werkt het ook met een metalen draad of een dun visdraadje? Onderzoek het eerlijk.'},
 {id:'condensglas',b:4,dom:'S',ovraag:'Waar komen de druppels op een koud glas vandaan?',verwacht:['Uit het water in het glas','Uit de lucht om het glas','Uit het glas zelf'],denk:'condens',titel:'Druppels op een koud glas',nodig:'Een droog glas, ijsblokjes, water, blauwe kleurstof, een theedoek',
  stappen:['Droog de buitenkant van het glas goed af.','Doe ijsblokjes, water en een paar druppels blauwe kleurstof in het glas.','Wacht tien minuten.','Veeg met een witte theedoek over de buitenkant. Welke kleur hebben de druppels?'],
  waarom:'De druppels zijn kleurloos, dus ze komen niet uit het glas. Waterdamp uit de lucht koelt af tegen het koude glas en condenseert tot water. Hoe vochtiger de lucht, hoe meer druppels.',
  vraag:'Komen er ook druppels als je het glas met ijswater in de koelkast zet? Leg uit waarom wel of niet.'}
];
// Onderzoekscyclus bij elk proefje (voorspellen, waarnemen, verklaren): eerst de onderzoeksvraag en je verwachting,
// dan de proef, en pas daarna de uitleg. Je keuze blijft alleen op dit scherm (niets bewaard).
const PJ={keuze:{},gedaan:{},meet:{}};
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
  if(m.kies) return '<p><b>Kijk naar je meetkaart:</b> wat hebben de dingen in dezelfde groep met elkaar gemeen?</p>';
  return m.graf==='lijn'?'<p><b>Kijk naar je grafiek:</b> gaat de lijn omhoog, omlaag of blijft hij gelijk? Wat betekent dat?</p>'
    :'<p><b>Kijk naar je grafiek:</b> welke staaf is het hoogst? Past dat bij wat je verwachtte?</p>' }
const pjHer = id => { const y=window.scrollY; go('proefjes',{id}); window.scrollTo(0,y) };   // zelfde plek houden na een tik
function pjKies(id,i){ PJ.keuze[id]=i; pjHer(id) }
function pjGedaan(id){ PJ.gedaan[id]=true; pjHer(id) }
function proefCyclus(x){
  const k=PJ.keuze[x.id], klaar=PJ.gedaan[x.id], df=x.denk&&typeof DENKFOUTEN!=='undefined'&&DENKFOUTEN[x.denk];
  const stap=(n,t,inh,uit)=>`<div class="pjstap${uit?' uit':''}"><span class="pjnr">${n}</span><div><h3>${t}</h3>${inh}</div></div>`;
  return `<div class="pjcyclus">
    ${stap(1,'Onderzoeksvraag',`<p>${esc(x.ovraag)}</p>`)}
    ${stap(2,'Wat denk je?',`<div class="pjkeus">${x.verwacht.map((v,i)=>`<button class="knop klein${k===i?'':' zacht'}" onclick="pjKies('${x.id}',${i})">${esc(v)}</button>`).join('')}</div>${k==null?'<p class="zacht klein">Kies eerst wat jij verwacht. Er is nog geen goed of fout.</p>':''}`)}
    ${stap(3,'Doe de proef',k==null?'<p class="zacht klein">Eerst je verwachting kiezen.</p>':`${pjEerlijk(x)}<p><b>Dit heb je nodig:</b> ${esc(x.nodig)}</p><ol class="tlkenmerk">${x.stappen.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${x.meet?meetKaart(x):''}${klaar?'':`<button class="knop klein" onclick="pjGedaan('${x.id}')">Ik heb de proef gedaan</button>`}`,k==null)}
    ${stap(4,'Hoe komt dat?',klaar?`<p>Jij verwachtte: <b>${esc(x.verwacht[k])}</b>. Klopte dat met wat je zag?</p>${pjLees(x)}<p>${esc(x.waarom)}</p>${df?`<p class="pjdenk">${esc(df.weerleg)}</p>`:''}`:'<p class="zacht klein">Dit zie je als je de proef hebt gedaan.</p>',!klaar)}
    ${stap(5,'Onderzoek verder',klaar?`<p>${esc(x.vraag)}</p>`:'',!klaar)}
  </div>
  <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="go('proefjes')">Sluiten</button><button class="knop klein" onclick="startOefen({modus:'domein',dom:'${x.dom}'})">Oefen ${esc(DOM[x.dom].kort.toLowerCase())}</button></div>`;
}
SCHERMEN.proefjes=function(p){
  const b=band(S.niv||1), open=p&&p.id;
  const kaart=x=>`<div class="kaart" id="pj-${x.id}" style="margin-top:12px"><span class="eyebrow" style="color:${DOM[x.dom].k}">${DOM[x.dom].ic} ${esc(DOM[x.dom].naam)} · vanaf ${esc(BANDNAAM[x.b])}</span>
    <h2 style="margin:6px 0">${esc(x.titel)}</h2>
    ${open===x.id?proefCyclus(x)
     :`<p class="zacht klein" style="margin:0 0 10px">${esc(x.nodig)}</p><button class="knop klein" onclick="go('proefjes',{id:'${x.id}'})">Bekijk het proefje</button>`}</div>`;
  const nu=PROEFJES.filter(x=>x.b<=b), later=PROEFJES.filter(x=>x.b>b);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Proefjes</h1></div>
    <p class="zacht">Proefjes die je thuis of in de klas kunt doen, met gewone spullen. Doe ze met een volwassene in de buurt. Bedenk eerst wat je verwacht, doe dan de proef en kijk of je verwachting klopte.</p>
    ${nu.map(kaart).join('')}
    ${later.length?`<h2 class="sectie">Voor later</h2>${later.map(kaart).join('')}`:''}</div>${VOET()}`;
};
