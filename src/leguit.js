// ===== Leg het uit: zelf een verschijnsel uitleggen en daarna jezelf nakijken (groep 5 tot en met klas 3) =====
// Zelfuitleg werkt: wie in eigen woorden uitlegt waarom iets gebeurt, onthoudt het beter en ziet zelf wat hij nog niet
// snapt (Chi e.a., self-explanation effect; Fiorella & Mayer, learning by explaining). De leerling typt of zegt de uitleg,
// vinkt daarna zelf aan welke kernpunten erin zaten en ziet dan hoe je het kunt uitleggen.
// Anoniem door ontwerp: de getypte tekst blijft alleen op het scherm. Hij wordt nergens bewaard of verstuurd
// (niet in S, niet in localStorage) en is weg zodra je het scherm verlaat.
// Vorm: {id, dom, b (band vanaf), vraag, kern:[2 tot 4 korte zinnen]}. De uitleg is de kernpunten achter elkaar.
const LEGUIT = [
  {id:'proeven', denk:'tongkaart', dom:'M', b:2, vraag:'Waarom proef je minder als je verkouden bent?', kern:['Je neus zit dicht, dus je ruikt minder','Ruiken en proeven werken samen bij de smaak van eten','Ruik je minder, dan proef je dus ook minder']},
  {id:'zweten', dom:'M', b:2, vraag:'Waarom ga je zweten als je hard rent?', kern:['Je spieren maken warmte als ze hard werken','Zweet op je huid verdampt','Het verdampen neemt warmte mee, zo koel je af']},
  {id:'ademen', dom:'M', b:3, vraag:'Waarom ga je sneller ademen als je sport?', kern:['Je spieren hebben meer zuurstof nodig','Je bloed brengt zuurstof van je longen naar je spieren','Daarom adem je sneller en klopt je hart sneller']},
  {id:'handen', dom:'M', b:3, vraag:'Waarom was je je handen voor het eten?', kern:['Op je handen kunnen bacteriën en virussen zitten','Zeep en water halen ze van je handen','Zo komen ze niet via je eten in je mond']},
  {id:'vaccin', dom:'M', b:4, vraag:'Hoe beschermt een vaccin je tegen een ziekte?', kern:['Een vaccin bevat een onschadelijk stukje of een verzwakte vorm van de ziekteverwekker','Je afweer leert die herkennen en maakt antistoffen','Komt de echte ziekteverwekker later, dan reageert je lichaam veel sneller']},
  {id:'herfstblad', dom:'D', b:2, vraag:'Waarom laten loofbomen in de herfst hun bladeren vallen?', kern:['Via de bladeren verliest een boom water','In de winter kan een boom moeilijk water opnemen, want de grond is koud of bevroren','Zonder bladeren verliest de boom in de winter minder water']},
  {id:'worm', dom:'D', b:2, vraag:'Waarom is een regenworm goed voor de grond?', kern:['Regenwormen eten dode bladeren en maken er mest van','Hun gangen maken de grond luchtig','Daardoor komen water en lucht beter bij de wortels']},
  {id:'fotosynthese', denk:'plantvoedsel', dom:'D', b:3, vraag:'Waarom heeft een plant licht nodig?', kern:['Een plant maakt zelf zijn voedsel (suikers) in de bladeren','Daarvoor gebruikt hij licht, water en koolstofdioxide','Daarbij komt zuurstof vrij']},
  {id:'vossen', denk:'weghalen', dom:'D', b:3, vraag:'Wat gebeurt er met de planten in een duingebied als alle vossen verdwijnen?', kern:['Vossen eten konijnen','Zonder vossen komen er veel meer konijnen','Die konijnen eten veel meer planten op, dus er blijven minder planten over']},
  {id:'erfelijk', dom:'D', b:4, vraag:'Waarom lijken kinderen op hun ouders, maar zijn ze geen kopie?', kern:['In je cellen zit DNA met erfelijke eigenschappen','Je krijgt de helft van je DNA van je moeder en de helft van je vader','Daardoor heb je eigenschappen van allebei, in een nieuwe mengeling']},
  {id:'glasdruppels', denk:'condens', dom:'S', b:2, vraag:'Waarom komen er druppels aan de buitenkant van een koud glas limonade?', kern:['In de lucht zit onzichtbare waterdamp','Tegen het koude glas koelt die waterdamp af','Dan condenseert hij tot waterdruppels: het komt niet door het glas heen']},
  {id:'kaars', dom:'S', b:2, vraag:'Waarom gaat een kaarsje uit als je er een glas overheen zet?', kern:['Vuur heeft zuurstof nodig om te branden','Onder het glas komt geen nieuwe lucht bij','Als de zuurstof op is, gaat het kaarsje uit']},
  {id:'ijsdrijft', denk:'drijven', dom:'S', b:3, vraag:'Waarom drijft een ijsblokje op water?', kern:['Als water bevriest, zet het uit','Daardoor heeft ijs een kleinere dichtheid dan water','Iets met een kleinere dichtheid dan water drijft']},
  {id:'roest', dom:'S', b:3, vraag:'Waarom roest een fiets die buiten staat?', kern:['Roest ontstaat als ijzer reageert met water en zuurstof','Buiten krijgt de fiets regen en lucht','Roest is een nieuwe stof: dat is een blijvende verandering']},
  {id:'strooizout', dom:'S', b:4, vraag:'Waarom strooien ze zout op de weg als het gaat vriezen?', kern:['Zout lost op in het water op de weg','Zout water bevriest pas bij een lagere temperatuur dan 0 °C','Daardoor ontstaat er minder snel ijs']},
  {id:'onweer', dom:'K', b:2, vraag:'Waarom zie je eerst de bliksem en hoor je daarna pas de donder?', kern:['Bliksem en donder ontstaan op hetzelfde moment','Licht gaat veel sneller dan geluid','Het geluid doet er dus langer over om bij jou te komen']},
  {id:'stroomkring', denk:'stroomop', dom:'K', b:2, vraag:'Waarom gaat een lampje uit als je één draadje losmaakt?', kern:['Stroom kan alleen lopen in een gesloten kring','Met een los draadje is de kring open','Dan loopt er geen stroom meer door het lampje']},
  {id:'glijbaan', dom:'K', b:3, vraag:'Waarom glijd je harder van een natte glijbaan?', kern:['Wrijving remt je af','Water tussen jou en de glijbaan maakt de wrijving kleiner','Met minder wrijving ga je sneller']},
  {id:'spiegel', denk:'zienogen', dom:'K', b:3, vraag:'Hoe komt het dat je jezelf in een spiegel ziet?', kern:['Licht dat van jou komt, valt op de spiegel','De gladde spiegel kaatst het licht terug','Dat teruggekaatste licht komt in je ogen']},
  {id:'lepel', denk:'metaalkoud', dom:'K', b:4, vraag:'Waarom wordt een metalen lepel in hete thee snel heet, en een houten lepel niet?', kern:['Metaal geleidt warmte goed','Hout geleidt warmte slecht: het is een isolator','Daarom gaat de warmte snel door de metalen lepel naar je hand']},
  {id:'schaduw', dom:'A', b:2, vraag:'Waarom is je schaduw aan het eind van de dag heel lang?', kern:['Je schaduw ontstaat doordat jij het zonlicht tegenhoudt','Aan het eind van de dag staat de zon laag','Licht dat schuin van laag komt, maakt een lange schaduw']},
  {id:'seizoen', denk:'seizoenen', dom:'A', b:2, vraag:'Waarom is het in de zomer warmer dan in de winter?', kern:['In de zomer staat de zon hoger aan de hemel','Het zonlicht valt dan steiler op de grond en verwarmt meer','De dagen zijn langer, dus de zon schijnt langer']},
  {id:'regen', dom:'A', b:3, vraag:'Hoe ontstaat regen?', kern:['Water verdampt uit zee, meren en planten','De waterdamp stijgt op en koelt af','Hij condenseert tot kleine druppeltjes: een wolk','Worden de druppels groot en zwaar, dan vallen ze als regen']},
  {id:'dagnacht', denk:'dagnacht', dom:'A', b:3, vraag:'Waarom is het dag en nacht?', kern:['De aarde draait om haar eigen as','Ze draait één keer rond in 24 uur','De kant naar de zon toe heeft dag, de andere kant heeft nacht']},
  {id:'broeikas', denk:'ozongat', dom:'A', b:4, vraag:'Waarom wordt het warmer op aarde als er meer koolstofdioxide in de lucht komt?', kern:['Koolstofdioxide is een broeikasgas','Broeikasgassen houden een deel van de warmte vast die de aarde uitstraalt','Met meer broeikasgas blijft er meer warmte, dus wordt het warmer']},
  {id:'herhalen', dom:'T', b:2, vraag:'Waarom doe je een proef liever een paar keer?', kern:['Bij één keer kan er toevallig iets misgaan','Als je vaker meet, zie je of de uitkomst steeds hetzelfde is','Dan weet je zekerder dat je conclusie klopt']},
  {id:'driehoek', dom:'T', b:2, vraag:'Waarom zitten er driehoeken in een brug of een hoogspanningsmast?', kern:['Een vierkant kun je scheef duwen','Een driehoek houdt zijn vorm, tenzij een stang breekt of buigt','Daardoor is een bouwwerk met driehoeken heel stevig']},
  {id:'eerlijk', denk:'eerlijkeproef', dom:'T', b:3, vraag:'Wat is een eerlijke proef, en waarom is dat belangrijk?', kern:['Je verandert maar één ding','Alle andere dingen houd je gelijk','Dan weet je zeker dat het verschil door dat ene ding komt']},
  {id:'isolatie', denk:'jaswarm', dom:'T', b:3, vraag:'Waarom heeft een huis isolatie in de muren en het dak?', kern:['Warmte gaat van warm naar koud, dus in de winter naar buiten','Isolatiemateriaal geleidt warmte slecht','Zo blijft de warmte binnen en hoef je minder te stoken']},
  {id:'veer', denk:'zwaarvalt', dom:'K', b:3, vraag:'Waarom valt een veer langzamer dan een knikker?', kern:['De zwaartekracht trekt aan allebei','De lucht remt een lichte, brede veer veel meer af dan een kleine, zware knikker','Zonder lucht, zoals op de maan, vallen ze even snel']},
  {id:'rollen', denk:'duwbeweging', dom:'K', b:3, vraag:'Waarom rolt een bal op een gladde vloer nog lang door als je hem niet meer duwt?', kern:['Iets wat beweegt, blijft bewegen tot een kracht het afremt','Op een gladde vloer is de wrijving klein','Daardoor remt de bal heel langzaam af en rolt hij lang door']},
  {id:'astronaut', denk:'ruimtezweven', dom:'K', b:4, vraag:'Waarom zweven astronauten in het ruimtestation, terwijl daar wel zwaartekracht is?', kern:['Op die hoogte trekt de aarde nog bijna even hard als op de grond','Het ruimtestation en de astronauten vallen samen steeds om de aarde heen','Omdat alles even snel valt, lijken ze te zweven']},
  {id:'luchtglas', denk:'luchtniets', dom:'S', b:3, vraag:'Hoe kun je laten zien dat lucht ruimte inneemt?', kern:['Lucht is een stof, ook al zie je hem niet','Duw je een omgekeerd glas recht onder water, dan komt het water niet tot boven in het glas','De lucht in het glas neemt die ruimte in: lucht is dus niet niets']},
  {id:'maanzien', denk:'maanlicht', dom:'A', b:2, vraag:'Waarom kun je de maan zien, terwijl hij zelf geen licht geeft?', kern:['De zon schijnt op de maan','De maan kaatst dat zonlicht terug','Dat teruggekaatste licht komt in je ogen']},
  {id:'maanvorm', denk:'maanfasen', dom:'A', b:3, vraag:'Waarom zie je de maan niet altijd helemaal rond?', kern:['De zon verlicht altijd de helft van de maan','De maan draait in ongeveer een maand om de aarde','Daardoor zie je vanaf de aarde steeds een ander deel van die verlichte helft']},
  {id:'spin', denk:'spininsect', dom:'D', b:2, vraag:'Waarom is een spin geen insect?', kern:['Een insect heeft zes poten en een lijf in drie delen','Een spin heeft acht poten en een lijf in twee delen','Een spin hoort daarom bij een andere groep: de spinachtigen']},
  {id:'suiker', denk:'oplossen', dom:'S', b:2, vraag:'Waar blijft de suiker als je die door je thee roert?', kern:['De suiker valt uiteen in heel kleine deeltjes','Die deeltjes zitten tussen het water en zijn te klein om te zien','De suiker is er nog: je proeft hem, en als het water verdampt, blijft hij over']},
  {id:'dolfijn', denk:'waterdier', dom:'D', b:2, vraag:'Waarom is een dolfijn geen vis, terwijl hij in het water leeft?', kern:['Een dolfijn ademt met longen en moet naar boven om lucht te halen','Hij krijgt levende jongen die melk drinken','Dat zijn kenmerken van een zoogdier, net als bij jou']},
  {id:'witwolk', denk:'stoomzien', dom:'S', b:3, vraag:'Wat is de witte wolk boven een pan met kokend water?', kern:['Waterdamp is een onzichtbaar gas','Boven de pan koelt de waterdamp af in de koudere lucht','Dan condenseert hij tot heel kleine druppeltjes: die zie je als witte wolk']},
  {id:'aders', denk:'blauwbloed', dom:'M', b:3, vraag:'Waarom lijken je aders blauw, terwijl je bloed rood is?', kern:['Bloed is altijd rood, ook in je aders','Je huid en het bloed eronder slokken vooral rood licht op en kaatsen meer blauw licht terug','Daardoor lijken de aders onder je huid blauwig']},
  {id:'griep', denk:'antibiotica', dom:'M', b:4, vraag:'Waarom helpen antibiotica niet tegen griep?', kern:['Griep wordt veroorzaakt door een virus','Een antibioticum werkt alleen tegen bacteriën','Een virus moet je eigen afweer opruimen; een griepprik kan helpen om griep te voorkomen']},
  {id:'pijl', denk:'pijlketen', dom:'D', b:3, vraag:'Wat betekent de pijl in een voedselketen?', kern:['De pijl wijst van het voedsel naar het dier dat het eet','Hij laat zien welke kant de energie op gaat','Bij gras, konijn en vos eet het konijn het gras en eet de vos het konijn']},
  {id:'opruimers', denk:'vanzelfweg', dom:'D', b:3, vraag:'Wat gebeurt er met een dood blad op de bosgrond?', kern:['Opruimers zoals wormen, pissebedden en schimmels eten het dode blad','Bacteriën breken de resten verder af','Zo komen er weer voedingsstoffen in de grond, die planten opnieuw gebruiken']},
  {id:'eerstplan', denk:'meteenbouwen', dom:'T', b:2, vraag:'Waarom maak je eerst een plan voordat je gaat bouwen?', kern:['Eerst zet je op een rij waar je ontwerp aan moet voldoen: de eisen','Dan bedenk je meer ideeën en kies je het beste','Zo verspil je minder tijd en materiaal dan als je meteen begint']},
  {id:'proefversie', denk:'mislukt', dom:'T', b:3, vraag:'Waarom is een proefversie die niet werkt toch nuttig?', kern:['Een proefversie laat zien waar het zwakke punt zit','Dan weet je precies wat je moet verbeteren','Testen, verbeteren en opnieuw testen hoort bij ontwerpen']},
  {id:'hefboom', denk:'gratiskracht', dom:'T', b:4, vraag:'Waarom kun je met een lange stok als hefboom een zware steen optillen?', kern:['Hoe verder van het draaipunt je duwt, hoe minder kracht je nodig hebt','Je moet jouw kant van de stok dan wel over een veel grotere afstand bewegen','Je krijgt dus geen gratis kracht: minder kracht kost meer afstand']},
  {id:'robot', denk:'computerdenkt', dom:'T', b:3, vraag:'Hoe weet een robot wat hij moet doen?', kern:['Mensen hebben de robot geprogrammeerd met instructies','Sensoren meten wat er om de robot heen gebeurt','De robot volgt de regels uit zijn programma: hij denkt niet zelf na']},
  {id:'afval', denk:'afvalweg', dom:'A', b:3, vraag:'Wat gebeurt er met afval nadat je het hebt weggegooid?', kern:['Afval verdwijnt niet: het wordt verbrand, gestort of gerecycled','Plastic in de natuur valt alleen uiteen in steeds kleinere stukjes','Daarom is minder afval maken en goed scheiden het beste']},
  {id:'tandwiel', dom:'T', b:4, vraag:'Waarom ga je hard met een groot tandwiel voor en een klein tandwiel achter op je fiets?', kern:['De ketting verbindt de twee tandwielen','Bij één rondje trappen draait het kleine tandwiel achter een paar rondjes','Het achterwiel draait dus vaker rond dan de trappers: je gaat harder, maar trappen is zwaarder']},
  // ronde 24: klas 1 tot en met 3 aangevuld
  {id:'darmvlokken', dom:'M', b:4, vraag:'Waarom heeft je dunne darm zoveel darmvlokken?', kern:['In de dunne darm gaan voedingsstoffen over naar je bloed','Darmvlokken maken het oppervlak van de darmwand heel groot','Hoe groter het oppervlak, hoe meer voedingsstoffen er tegelijk opgenomen worden']},
  {id:'resistent', dom:'M', b:4, vraag:'Waarom kan te veel gebruik van antibiotica gevaarlijk zijn?', kern:['Bij elk gebruik kunnen een paar bacteriën overleven die beter tegen het medicijn kunnen','Die bacteriën vermenigvuldigen zich','Dan werkt het antibioticum later niet meer: de bacteriën zijn resistent']},
  {id:'celwand', dom:'D', b:4, vraag:'Waarom heeft een plantencel een celwand en een dierencel niet?', kern:['Een celwand is stevig en geeft de cel vorm','Een plant heeft geen skelet','Door de stevige celwanden kan een plant rechtop blijven staan']},
  {id:'ijsbeer', dom:'D', b:4, vraag:'Hoe komt het dat ijsberen een witte vacht hebben?', kern:['Dieren van één soort verschillen altijd een beetje van elkaar','Lichte beren vielen minder op in de sneeuw, konden beter jagen en kregen meer jongen','Zo werd de witte vacht over heel veel generaties steeds vaker doorgegeven']},
  {id:'azijn', dom:'S', b:4, vraag:'Waarom krijg je kalkaanslag in een waterkoker weg met azijn?', kern:['Azijn is een zuur','Kalk reageert met een zuur','Bij die reactie ontstaan nieuwe stoffen die in water oplossen, zo verdwijnt de kalk']},
  {id:'verbranden', dom:'S', b:4, vraag:'Hout wordt bij verbranden lichter. Waarom verdwijnt er toch geen massa?', kern:['Bij verbranden reageert hout met zuurstof uit de lucht','Er ontstaan gassen zoals koolstofdioxide en waterdamp, die de lucht in gaan','Tel je die gassen mee, dan is de massa na de reactie even groot als ervoor']},
  {id:'zekering', dom:'K', b:4, vraag:'Waarom zitten er zekeringen in de meterkast?', kern:['Als er te veel stroom loopt, worden de draden heet','Een zekering onderbreekt de stroom als die te groot wordt','Zo voorkom je dat draden zo heet worden dat er brand ontstaat']},
  {id:'remweg', dom:'K', b:4, vraag:'Waarom wordt je remweg veel langer als je twee keer zo hard fietst?', kern:['Bij twee keer zo hard heb je vier keer zoveel bewegingsenergie','Die energie moet bij het remmen helemaal worden omgezet in warmte','De remkracht blijft even groot, dus je remweg wordt ongeveer vier keer zo lang']},
  {id:'getij', dom:'A', b:4, vraag:'Hoe ontstaan eb en vloed?', kern:['De maan trekt met zijn zwaartekracht aan het water op aarde','Daardoor staat het water hoog aan de kant van de maan en ook aan de andere kant van de aarde','Doordat de aarde draait, heeft een plek ongeveer twee keer per dag hoogwater']},
  {id:'zeespiegel', dom:'A', b:4, vraag:'Waarom stijgt de zeespiegel als het warmer wordt op aarde?', kern:['Landijs, zoals gletsjers en het ijs op Groenland, smelt en stroomt naar zee','Warm water zet uit en neemt meer ruimte in','Allebei laten ze het zeeniveau stijgen']},
  {id:'slinger', dom:'T', b:4, vraag:'Waarom meet je de tijd van tien slingeringen, en niet van één?', kern:['Bij het starten en stoppen van de stopwatch maak je altijd een kleine fout','Bij tien slingeringen is die fout even groot, maar verdeeld over tien keer','Deel je de tijd door tien, dan is de uitkomst veel nauwkeuriger']},
];
// Voorlezen met Aoede (aoede.js), met de meeloopbalk; zelfde tempo-instellingen als de begrippenlijst.
function lgLees(t){ aoedeLees([{taal:'nl',t}],{tempo:typeof leesTempo==='function'?leesTempo():1,aoedeTempo:typeof roosTempo==='function'?roosTempo():1}) }
let LG_DF='';   // komt het kind hier via een overwonnen denkfout, dan onthouden we (lokaal) dat het die heeft uitgelegd
const lgVanDenkfout = id => LEGUIT.find(x=>x.denk===id);
const lgZin = t => /[.!?]$/.test(t)?t:t+'.';
const lgBeschikbaar = () => { const b=band(S&&S.niv||1); return LEGUIT.filter(x=>x.b<=Math.max(2,b)) };
SCHERMEN.leguit=function(p={}){
  const x=LEGUIT.find(i=>i.id===p.id); LG_DF=x&&p.df&&x.denk===p.df?p.df:'';
  if(!x){
    const lijst=lgBeschikbaar(), dom=p.dom||'';
    const toon=lijst.filter(i=>!dom||i.dom===dom);
    return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Leg het uit</h1></div>
      <p class="zacht">Kies iets wat je wilt uitleggen. Schrijf of zeg in je eigen woorden <b>waarom</b> het zo gaat. Daarna kijk je jezelf na. Uitleggen is een van de beste manieren om iets echt te snappen en te onthouden.</p>
      <div class="pjkeus" style="margin:10px 0"><button class="knop klein${dom?' zacht':''}" onclick="go('leguit')">Alles</button>${DOMEINEN.filter(d=>lijst.some(i=>i.dom===d.id)).map(d=>`<button class="knop klein${dom===d.id?'':' zacht'}" onclick="go('leguit',{dom:'${d.id}'})">${d.ic} ${esc(d.naam)}</button>`).join('')}</div>
      <div class="begriplijst">${toon.map(i=>`<button class="begriprij" onclick="go('leguit',{id:'${i.id}'})"><b>${esc(i.vraag)}</b><span class="zacht klein">${esc((DOMEINEN.find(d=>d.id===i.dom)||{}).naam||'')}</span></button>`).join('')}</div>
      <p class="zacht klein" style="margin-top:16px">Wat je typt, blijft alleen op dit scherm. Het wordt nergens bewaard of verstuurd.</p></div>${VOET()}`;
  }
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('leguit')">← Leg het uit</button><h1>Leg het uit</h1></div>
    <div class="kaart">${LG_DF&&typeof DENKFOUTEN!=='undefined'&&DENKFOUTEN[LG_DF]?`<p class="pasmelding" style="margin-top:0">🏆 Je hebt de denkfout <b>${esc(DENKFOUTEN[LG_DF].naam.toLowerCase())}</b> overwonnen. Kun je nu zelf uitleggen hoe het echt zit?</p>`:''}<h2 style="margin-top:0">${esc(x.vraag)}</h2>
      <button class="knop zacht klein" style="margin-bottom:8px" onclick="lgLees(LEGUIT.find(i=>i.id==='${x.id}').vraag)">🔊 Lees voor</button>
      ${lgZelfcheck(x,!!p.hardop)}
      <div id="lgKnop" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">${p.hardop?`<button class="knop zacht" onclick="go('leguit',{id:'${x.id}',df:'${LG_DF}'})">Toch liever schrijven</button>`:`<button class="knop zacht" onclick="go('leguit',{id:'${x.id}',df:'${LG_DF}',hardop:1})">Ik leg het liever hardop uit</button>`}</div>
      <div id="lgCheck"></div></div></div>${VOET()}`;
};
// Nakijken gebeurt op hetzelfde scherm (geen go()), zodat de eigen tekst blijft staan om te vergelijken.
// Zelfcheck (gedeelde module zelfcheck.js, thread 20): de app kijkt kernwoorden en lengte na en geeft een kort advies.
// Kernwoorden = begrippen uit begrippen.json die in de kernzinnen staan. Daarna vinkt het kind zelf de kernpunten aan.
// De tekst van het kind wordt nergens bewaard of verstuurd en telt niet mee voor het niveau.
const LG_MIN = 10;
// Samenstellingen tellen alleen als ze in de lijst staan (keuring 16, punt 5 r3): vaste lijst hieronder plus de
// samenstellingen die in de kernzinnen van deze opdracht zelf staan ("zaadcel" bij 'cel').
const LG_SAMEN={cel:['eicel','zaadcel','plantencel','dierencel','lichaamscel','bloedcel','huidcel','zenuwcel'],ader:['slagader'],gas:['aardgas','uitlaatgas','broeikasgas']};
function lgKernwoorden(x){
  if(typeof begripRegex!=='function') return [];
  const re=begripRegex(), w=[];
  for(const z of x.kern){ re.lastIndex=0; let m; while((m=re.exec(z))){ const b=_begripVan[m[1].toLowerCase()]; if(b&&!w.includes(b)) w.push(b) } }
  const tekst=typeof zcWoorden==='function'?zcWoorden(x.kern.join(' ')):[];
  return w.slice(0,3).map(b=>{ const k=String(b).toLowerCase(); const s=(LG_SAMEN[k]||[]).concat(tekst.filter(t=>t.length>k.length+2&&t.endsWith(k)));
    return [b].concat(s.filter((t,i)=>s.indexOf(t)===i)).join('|') });
}
function lgZelfcheck(x,hardop){
  if(typeof BEGRIPPEN!=='undefined'&&typeof ZC!=='undefined') Object.assign(ZC.begrip,BEGRIPPEN);
  const kw=lgKernwoorden(x);
  return `<p class="zacht klein" style="margin:0 0 8px">${hardop?'Leg het hardop uit, aan iemand thuis of aan jezelf.':'Schrijf je uitleg in je eigen woorden. Gebruik woorden als <i>omdat</i>, <i>daardoor</i> en <i>dus</i>. Je mag het ook hardop tegen iemand zeggen.'}</p>`+
    zcHtml('lg-'+x.id,{kern:kw,begrippen:kw.map(k=>k.split('|')[0]),min:hardop?0:LG_MIN,max:150,spreken:hardop,
      checklist:['Ik leg uit waarom het zo gaat, niet alleen wat er gebeurt.','Ik gebruik een woord als omdat, daardoor of dus.'],
      klaar:()=>lgCheck(x.id,hardop)});
}
// Na de zelfcheck: op hetzelfde scherm (geen go()), zodat de eigen tekst blijft staan om te vergelijken.
function lgCheck(id,hardop){
  const x=LEGUIT.find(i=>i.id===id), t=document.getElementById('zc-lg-'+id+'-t'), v=$('#lgCheck'); if(!x||!v) return;
  if(v.querySelector('.lgVink')) return;
  if(!hardop&&t&&t.value.trim().split(/\s+/).filter(Boolean).length<LG_MIN){ if(!document.getElementById('zc-lg-'+id+'-a')) v.innerHTML='<p class="pasmelding" role="status">Schrijf eerst een paar zinnen. Probeer uit te leggen <b>waarom</b> het zo gaat.</p>'; return }
  if(t) t.readOnly=true; const k=$('#lgKnop'); if(k) k.remove();
  const zk=document.querySelector('#zc-lg-'+id+' [data-zc-na]'); if(zk) zk.remove();
  v.innerHTML=`<h3>Kijk jezelf na</h3><p class="zacht klein" style="margin-top:0">Lees je uitleg nog eens. Vink aan wat erin zat, ook als je het met andere woorden zei.</p>
    <div class="lgkern">${x.kern.map((z,i)=>`<label style="display:block;margin:8px 0"><input type="checkbox" class="lgVink" value="${i}"> ${esc(lgZin(z))}</label>`).join('')}</div>
    <button class="knop" onclick="lgKlaar('${x.id}')">Laat zien hoe je het kunt uitleggen</button>`;
}
function lgKlaar(id){
  const x=LEGUIT.find(i=>i.id===id), v=$('#lgCheck'); if(!x||!v) return;
  const n=document.querySelectorAll('.lgVink:checked').length, tot=x.kern.length;
  document.querySelectorAll('.lgVink').forEach(c=>c.disabled=true); const knop=v.querySelector('button'); if(knop) knop.remove();
  const oordeel=n===tot?'Sterk! Alle kernpunten zaten in je uitleg.':n>=tot-1?`Goed bezig: ${n} van ${tot} kernpunten. Lees wat je nog miste en leg het straks nog een keer uit.`:`Je had ${n} van ${tot} kernpunten. Lees de uitleg hieronder goed en probeer het daarna nog een keer in je eigen woorden.`;
  const ander=lgBeschikbaar().filter(i=>i.id!==id); const volg=ander[Math.floor(Math.random()*ander.length)];
  if(LG_DF&&typeof dfLees==='function'){ const d=dfLees(); if(d[LG_DF]){ d[LG_DF].u=1; dfSchrijf(d) } }
  v.insertAdjacentHTML('beforeend',`<p class="pasmelding" role="status">${esc(oordeel)}</p><p class="lguitleg"><b>Zo kun je het uitleggen:</b> ${esc(x.kern.map(lgZin).join(' '))}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="knop zacht" onclick="lgLees(LEGUIT.find(i=>i.id==='${id}').kern.map(lgZin).join(' '))">🔊 Lees de uitleg voor</button><button class="knop" onclick="go('leguit',{id:'${id}'})">Nog een keer</button>${volg?`<button class="knop zacht" onclick="go('leguit',{id:'${volg.id}'})">Iets anders uitleggen</button>`:''}</div>`);
  if(typeof markeerBegrippen==='function') try{ markeerBegrippen(v.querySelector('.lguitleg'),4) }catch(e){}
}
