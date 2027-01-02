// ===== Leerdoelen: per niveau, domein en onderdeel één leerdoel dat kiest uit de vragenbank =====
// Synoniemen bij zelf invullen (ronde 27-12, keuring 16): woorden die in de Woordenlijst naast elkaar staan of die
// kinderen gewoon gebruiken, tellen in elke vraag goed. Staat een synoniem bij die vraag als fout antwoord, dan niet.
// Strenge paren (verwering/verweren, vaccinatie/vaccineren) staan hier bewust niet in.
const SYNONIEMEN = [
  ['filtreren','filteren','filtratie'],
  ['verbranden','verbrandt','het verbrandt','hij verbrandt','verbranding'],
  ['stollen','stolling','stolt','het stolt'],
  ['uitzetten','uitzetting','zet uit','het zet uit'],
  ['terugkaatsen','terugkaatsing','weerkaatsen','weerkaatsing','reflectie','reflecteren'],
  ['koolstofdioxide','kooldioxide','koolzuurgas'],
  ['rode bloedcellen','rode bloedlichaampjes'],
  ['vloed','hoogwater','hoog water'],
  ['ruggengraat','wervelkolom'],
  ['barometer','luchtdrukmeter'],
  ['hersenen','hersens'],
  ['vallen','naar beneden vallen','hij valt naar beneden','valt naar beneden'],
  ['stroomkring','stroomcircuit','circuit'],
  ['zweten','transpireren'],
  ['eiwitten','eiwit','proteïne','proteïnen','proteïnes'],
  ['digitaliseren','digitalisatie','digitalisering'],
  ['röntgenstraling','röntgenstralen'],
  ['botten','geraamte','skelet'],
  ['iris','regenboogvlies'],
  ['netvlies','retina'],
  ['hoornvlies','cornea'],
  ['maatbeker','maatglas'],
  ['kunstmatige intelligentie','KI','AI'],
  ['ledlamp','ledlampje','led-lamp'],
  ['pupil','pupillen']
];
function altMetSynoniemen(antw,alt,fout,vraag){
  // alleen het hoofdantwoord haakt in (keuring 16: via een alt kwamen er valse goede antwoorden bij), en nooit een woord
  // dat al in de vraag staat ("Hoe heten alle botten samen?" -> botten telt niet)
  const k=x=>String(x).trim().toLowerCase(), uit=new Set((fout||[]).map(k)), heb=new Set([antw].concat(alt||[]).filter(Boolean).map(k));
  // een synoniem valt af als al zijn inhoudswoorden (4 letters of meer, op stam) in de vraag staan: "vast worden" bij "… weer vast wordt?"
  const stam=w=>w.replace(/(en|t|d|e|s)$/,''), vw=new Set(k(vraag||'').split(/[^a-zà-ÿ0-9]+/).filter(w=>w.length>=4).map(stam)), inVraag=w=>{ const d=k(w).split(/\s+/).filter(x=>x.length>=4); return d.length>0&&d.every(x=>vw.has(stam(x))) };
  const extra=[]; SYNONIEMEN.forEach(g=>{ if(g.some(w=>k(w)===k(antw))) g.forEach(w=>{ if(!heb.has(k(w))&&!uit.has(k(w))&&!inVraag(w)){ heb.add(k(w)); extra.push(w) } }) });
  return (alt||[]).concat(extra);
}
// Elk leerdoel op niveau n gebruikt de vragen van zijn eigen band en de band eronder (zie n0-basis.js).
// De korte uitleg hieronder ziet de leerling bij "Uitleg" en na een fout.
const UITLEG = {
  lichaam:'Je lichaam heeft organen. Elk orgaan heeft een eigen taak. Je hart pompt bloed. Je longen halen zuurstof binnen. Je maag en darmen verteren je eten. Je skelet geeft steun en beschermt.',
  zintuig:'Met je zintuigen merk je wat er gebeurt. Zenuwen sturen berichten naar je hersenen. Je hersenen sturen je spieren aan. Spieren kunnen alleen trekken: ze werken in paren.',
  gezond:'Gezond leven is gevarieerd eten en water drinken. Ook bewegen, goed slapen en hygiëne horen erbij. In de puberteit verandert je lichaam door hormonen.',
  dier:'Dieren deel je in op kenmerken. Heeft het een ruggengraat? Veren, een vacht of schubben? Zoogt het zijn jongen? Veel dieren hebben een levenscyclus. Ze gaan van ei tot volwassen dier.',
  plant:'Een plant heeft wortels, een stengel en bladeren. Vaak heeft hij ook bloemen. Een plant maakt zijn eigen voedsel. Hij gebruikt daarvoor licht, water en koolstofdioxide. Dat heet fotosynthese. Bloemen worden bestoven en vormen zaden.',
  samen:'In de natuur heeft alles invloed op elkaar. Planten maken voedsel. Dieren eten planten of andere dieren. Opruimers breken dode resten af. Dat zie je in voedselketens en ecosystemen.',
  eigen:'Elk materiaal heeft eigenschappen. Is het hard of zacht? Is het doorzichtig? Geleidt het warmte of stroom? Drijft of zinkt het? Zo kies je het goede materiaal.',
  fase:'Een stof is vast, vloeibaar of een gas. Verwarmen laat een stof smelten of verdampen. Afkoelen laat hem condenseren of stollen. De stof zelf blijft dezelfde.',
  reactie:'Een mengsel kun je weer scheiden. Gebruik een filter, verdampen of een magneet. Bij een chemische reactie ontstaan nieuwe stoffen. Verbranden is zo\'n reactie.',
  kracht:'Een kracht is een duw of een trek. Krachten laten dingen bewegen of stoppen. Ze kunnen ook de vorm veranderen. Zwaartekracht trekt naar beneden. Wrijving remt af. Magneten trekken ijzer aan.',
  licht:'Licht gaat in rechte lijnen. Het kan terugkaatsen of breken. Geluid ontstaat door trillingen. Geluid gaat door lucht, water of vaste stof.',
  energie:'Energie gaat nooit verloren. Ze wordt omgezet, bijvoorbeeld van stroom naar licht. Of van beweging naar stroom. Een lampje brandt alleen in een gesloten stroomkring.',
  weer:'Het weer verandert elke dag. Denk aan temperatuur, wind, wolken en neerslag. Klimaat is het gemiddelde weer over vele jaren. Broeikasgassen houden warmte vast.',
  aarde:'Water gaat steeds rond. Het verdampt, vormt wolken en valt als regen. Dan stroomt het terug naar zee. De aarde levert grondstoffen. Duurzaam leven houdt de aarde goed voor later.',
  heelal:'De aarde draait elke dag om haar as. Zo krijg je dag en nacht. Elk jaar gaat de aarde om de zon. De maan gaat elke maand om de aarde. De zon is een ster.',
  onderzoek:'Onderzoeken doe je stap voor stap. Je begint met een vraag en een verwachting. Bij een eerlijke proef verander je één ding. Je meet wat er gebeurt. Je conclusie geeft antwoord op je vraag.',
  ontwerp:'Ontwerpen gaat in een cyclus. Eerst het probleem en de eisen. Dan ideeën en een ontwerp maken. Daarna testen en verbeteren. Kies materialen en vormen die goed passen.',
  techniek:'Mensen bedenken techniek om problemen op te lossen. Denk aan een hefboom, tandwiel, sensor of robot. Een systeem heeft invoer, verwerking en uitvoer.'
};
// groep 3 en 4: dezelfde uitleg in korte zinnen, zonder moeilijke woorden
const UITLEG1 = {
  lichaam:'Je lichaam heeft veel delen. Je hart pompt bloed rond. Met je longen adem je. Je maag maakt eten klein. Je botten houden je overeind.',
  zintuig:'Je hebt vijf zintuigen. Je ziet, hoort, ruikt, proeft en voelt. Zo merk je wat er gebeurt.',
  gezond:'Eet gezond en drink water. Beweeg elke dag. Slaap goed. Was je handen na de wc.',
  dier:'Er zijn heel veel dieren. Sommige hebben veren, andere een vacht. Dieren krijgen jongen. Een kip legt eieren.',
  plant:'Een plant heeft wortels, een stengel en bladeren. De wortels halen water uit de grond. Een plant heeft licht en water nodig. Dan groeit hij.',
  samen:'Planten en dieren hebben elkaar nodig. Een konijn eet gras. Een vos eet een konijn. Zo is alles met elkaar verbonden.',
  eigen:'Dingen zijn van verschillend materiaal. Hout, glas, metaal en plastic. Is het hard of zacht? Drijft het of zinkt het?',
  fase:'Water kan ijs worden. Dan is het hard. IJs smelt in de warmte. Heet water gaat koken.',
  reactie:'Soms verandert iets voor altijd. Hout verbrandt tot as. Een ei wordt hard als je het kookt. Met een zeef haal je pitjes uit sap.',
  kracht:'Je kunt duwen en trekken. Zo gaat iets bewegen. Een bal valt naar beneden. Een magneet trekt ijzer aan.',
  licht:'Licht komt van de zon of een lamp. Houdt iets het licht tegen? Dan zie je een schaduw. Geluid maak je door iets te laten trillen.',
  energie:'Een lamp heeft stroom nodig. Een batterij geeft stroom. Jij krijgt energie uit je eten. Doe het licht uit als je weggaat.',
  weer:'Het weer verandert elke dag. Het kan regenen, waaien of zonnig zijn. Er zijn vier seizoenen. Lente, zomer, herfst en winter.',
  aarde:'Op aarde is land en water. Een dijk houdt het water tegen. Gooi afval in de prullenbak. Zo blijft de natuur schoon.',
  heelal:'De aarde draait rond. Aan de zonkant is het dag. Aan de andere kant is het nacht. De maan draait om de aarde.',
  onderzoek:'Bij een onderzoek stel je eerst een vraag. Dan bedenk je wat er gebeurt. Je doet een proefje. Je kijkt goed wat je ziet.',
  ontwerp:'Bedenk eerst wat het moet kunnen. Dan maak je een tekening. Daarna bouw je het. Je test of het werkt.',
  techniek:'Mensen maken dingen die ons helpen. Een schaar knipt. Een fiets brengt je verder. Een koelkast houdt eten koud.',
};
// klas 1 tot en met 3 (niveau 9-12): eigen uitleg met de vaktaal van de onderbouw (controle 1-1-2027: klas 3 kreeg de uitleg van groep 5)
const UITLEG4 = {
  lichaam:'Je lichaam is opgebouwd uit cellen. Cellen vormen weefsels, weefsels vormen organen en organen werken samen in orgaanstelsels. Bij de vertering breken enzymen voedsel af tot kleine stoffen. Die gaan in de dunne darm naar je bloed. Rode bloedcellen vervoeren zuurstof, witte bloedcellen ruimen ziekteverwekkers op.',
  zintuig:'Een zintuig vangt een prikkel op, zoals licht of geluid. Gevoelszenuwcellen sturen een impuls naar je hersenen of ruggenmerg. Bewegingszenuwcellen sturen een spier aan. Bij een reflex gaat de impuls via het ruggenmerg, zonder dat je erover nadenkt. Spieren werken in paren: de ene buigt, de andere strekt.',
  gezond:'Je lichaam houdt zichzelf in evenwicht met hormonen en je afweer. Insuline verlaagt de hoeveelheid suiker in je bloed. Na een infectie of vaccinatie maakt je afweer antistoffen en geheugencellen. Dan ben je immuun. Een antibioticum helpt alleen tegen bacteriën, niet tegen virussen.',
  dier:'Dieren deel je in op kenmerken: rijk, stam, klasse, orde, familie, geslacht en soort. In elke celkern zitten chromosomen met genen. Van elk gen heb je twee allelen, één van elke ouder. Een dominant allel zie je altijd terug, een recessief allel alleen als je het twee keer hebt.',
  plant:'Bij fotosynthese maakt een plant glucose en zuurstof uit koolstofdioxide en water, met licht als energie. Dat gebeurt in de bladgroenkorrels. Water gaat door de houtvaten omhoog, suiker door de bastvaten naar de rest van de plant. Een plant verbrandt ook zelf glucose in zijn cellen, dag en nacht.',
  samen:'In een ecosysteem zijn producenten, consumenten en reducenten van elkaar afhankelijk. Bij elke stap in een voedselketen gaat veel energie verloren als warmte. Daarom zijn er minder roofdieren dan planteneters. Stoffen gaan wel rond in een kringloop. Verandert één soort in aantal, dan merken de andere soorten dat ook.',
  eigen:'Een stof herken je aan stofeigenschappen, zoals dichtheid, smeltpunt, kookpunt en geleiding. Dichtheid is massa gedeeld door volume. Een stof met een kleinere dichtheid dan water drijft. Een zuivere stof heeft een vast smeltpunt en kookpunt, een mengsel niet.',
  fase:'Het deeltjesmodel verklaart de fasen. In een vaste stof trillen de deeltjes op hun plek. In een vloeistof schuiven ze langs elkaar, in een gas bewegen ze vrij. Verwarm je een stof, dan bewegen de deeltjes sneller en komen ze verder uit elkaar. De deeltjes zelf veranderen niet.',
  reactie:'Bij een chemische reactie verdwijnen de beginstoffen en ontstaan reactieproducten. De totale massa blijft gelijk. Bij een verbranding reageert een stof met zuurstof. Een mengsel scheid je door een verschil in eigenschappen te gebruiken, zoals bij filtreren, indampen of destilleren.',
  kracht:'Een kracht meet je in newton. Op aarde is de zwaartekracht op 1 kg ongeveer 10 N. Zijn de krachten op een voorwerp in evenwicht, dan verandert de beweging niet. Zijn ze niet in evenwicht, dan versnelt of vertraagt het voorwerp. Druk is kracht gedeeld door oppervlakte.',
  licht:'Licht en geluid zijn golven met een frequentie en een golflengte. Licht kaatst terug met de hoek van inval gelijk aan de hoek van terugkaatsing. Bij de overgang naar een andere stof breekt licht. Een bolle lens bundelt licht in het brandpunt. Geluid heeft een stof nodig om zich te verplaatsen.',
  energie:'Energie wordt omgezet, maar nooit gemaakt of vernietigd. Het rendement zegt welk deel nuttige energie wordt. Vermogen is energie per seconde: P = U × I, in watt. Energie is vermogen keer tijd, bijvoorbeeld in kilowattuur. Volgens de wet van Ohm is de spanning gelijk aan stroomsterkte keer weerstand.',
  weer:'Het weer ontstaat door verschillen in temperatuur en luchtdruk. Lucht stroomt van hoge naar lage druk: dat is wind. Warme lucht stijgt op, koelt af en de waterdamp condenseert tot wolken. Het klimaat is het gemiddelde weer over minstens dertig jaar. Meer broeikasgassen houden meer warmte vast.',
  aarde:'De aarde bestaat uit korst, mantel en kern. De korst is verdeeld in platen die langzaam bewegen. Zo ontstaan aardbevingen, vulkanen en gebergten. Stoffen zoals water en koolstof gaan rond in kringlopen. Duurzaam leven betekent dat je grondstoffen niet sneller gebruikt dan de aarde ze aanvult.',
  heelal:'De aarde draait in een dag om haar as en in een jaar om de zon. De aardas staat scheef, daardoor heb je seizoenen. De maan laat in een maand steeds een ander deel van zijn verlichte kant zien. De zon is een ster in de Melkweg. Afstanden in het heelal meet je in lichtjaren.',
  onderzoek:'Bij een onderzoek verander je één variabele: de onafhankelijke variabele. Je meet het effect op de afhankelijke variabele en houdt de rest gelijk. Herhaal je metingen, dan wordt je uitkomst betrouwbaarder. Een grafiek laat het verband zien. Je conclusie gaat alleen over wat je echt gemeten hebt.',
  ontwerp:'Een ontwerp begint met een programma van eisen. Je bedenkt oplossingen, kiest er één en maakt een prototype. Daarna test je of het aan de eisen voldoet en verbeter je het. Vaak is een ontwerp een compromis tussen eisen, zoals sterk, licht en goedkoop.',
  techniek:'Een technisch systeem heeft invoer, verwerking en uitvoer. In een regelsysteem meet een sensor de uitvoer en stuurt het systeem bij: dat is terugkoppeling. Tandwielen en hefbomen veranderen een kracht of snelheid. Een computer werkt met binaire getallen, met alleen 0 en 1.'
};
for(let n=1;n<=12;n++) for(const d of DOMEINEN) for(const s of SUBDOMEINEN[d.id]){
  const basis=vragenVoor(d.id,s.id,n);
  if(!basis.length) continue;
  let pool=nivPool(VRAGEN[d.id],basis,n);
  const kp=voorBand(KOPPEL,d.id,s.id,n), vpAlle=voorBand(VOLGORDE,d.id,s.id,n);
  // volgorde: eerst reeksen van de eigen band; die van de band eronder alleen als de eigen band er minder dan twee heeft (controle 1-1-2027: groep 5-7 kreeg 43% groep-3-4-reeksen)
  const vpEigen=vpAlle.filter(x=>x.b===band(n)), vp=vpEigen.length>=2?vpEigen:vpAlle;
  // Werkvormen meten (proef 'beeldvragen3', besluit 25-12, keuring 16 en 19; 28-12 nieuwe naam omdat de dosis veranderde; 28-12 avond beeldvragen3: kans 0,6 + motorsturing, beeldvragen2 afgesloten): heeft dit leerdoel vragen met een schema, grafiek of
  // tabel en genoeg vragen zonder, dan krijgt groep B alleen de vragen zonder plaatje. Groep A (en elke school) krijgt alles.
  // fotobank soortenkennis (29-12, keuring 16): een fotovraag telt niet als plaatje voor de proef of de motorsturing en komt in beide groepen.
  // Ongeveer één op de vijf opgaven (minder bij weinig foto's), zodat een onderdeel niet alleen nog maar 'welk dier is dit' wordt.
  const fotos=pool.filter(q=>q.foto), fotoKans=Math.min(0.2,0.04*fotos.length);
  if(fotos.length&&fotos.length<pool.length) pool=pool.filter(q=>!q.foto);
  const zonder=pool.filter(q=>!q.schema), met=pool.filter(q=>q.schema), metUniek=new Set(met).size, proef=zonder.length>=4&&zonder.length<pool.length;
  const def={id:`${d.id}${n}.${s.id}`,niv:n,dom:d.id,sub:s.id,naam:s.naam,flits:true,uitleg:n<=2&&UITLEG1[s.id]||n>=9&&UITLEG4[s.id]||UITLEG[s.id],proef:proef?'beeldvragen3':undefined,plaatjes:met.length?true:undefined,
    maak:r=>{ const bGroep=proef&&typeof proefGroep==='function'&&proefGroep(`${d.id}${n}.${s.id}`,'beeldvragen3')==='o';
      // ronde 28-12 (panel): maar 4% van een ronde had een plaatje. Heeft het leerdoel vragen met een schema, grafiek of tabel,
      // dan komt bij ongeveer zes op de tien opgaven zo'n vraag (bij weinig verschillende schemavragen minder: 12% per vraag, anders ziet een kind steeds dezelfde) (niet in proefgroep B, die krijgt geen plaatjes).
      // 28-12 avond (Sander): de schemavragen moeten echt voorkomen. plaatjes:true laat de motor (thread 20) een ronde naar minstens 2 plaatjes sturen
      const q=fotos.length&&r.f()<fotoKans?r.pick(fotos):bGroep?r.pick(zonder):(met.length&&r.f()<Math.min(0.6,0.12*metUniek)?r.pick(met):r.pick(pool)); return {vraag:q.foto&&typeof fotoHtml==='function'?q.vraag+fotoHtml(q.foto):q.vraag,goed:q.goed,fout:q.fout.slice(),uitleg:q.uitleg,denk:q.denk,ofb:q.ofb,schema:q.schema,proefItem:!!q.schema,reeks:vp.length?r.pick(vp):null} } };
  // koppelen: vier paren uit het onderdeel (eigen band en de band eronder)
  if(kp.length>=4) def.koppel=(v,r)=>({vraag:'Koppel elk woord aan wat erbij hoort.',paren:koppelKies(kp,n,r).map(x=>[x.l,x.r])});
  // volgorde: een reeks uit het onderdeel
  if(vp.length) def.volg=v=>({vraag:v.reeks.vraag,delen:v.reeks.delen});
  MC(def);
  // invullen: een eigen leerdoel vanaf groep 5 (Niveau 3), als er genoeg invulvragen zijn
  const ipb=voorBand(INVUL,d.id,s.id,n), ip=nivPool(INVUL,ipb,n,6);
  if(n>=3&&ipb.length>=4) MC({id:`${d.id}${n}.${s.id}.in`,niv:n,dom:d.id,sub:s.id,naam:s.naam+': zelf invullen',uitleg:n>=9&&UITLEG4[s.id]||UITLEG[s.id],open:true,
    maak:r=>{ const q=r.pick(ip); return {vraag:q.vraag,goed:q.antw,fout:q.fout.slice(),uitleg:q.uitleg,open:q.antw,alt:altMetSynoniemen(q.antw,q.alt,q.fout,q.vraag),ofb:q.ofb} } });
}
// Een plaatje hoort bij de meerkeuzevraag van het leerdoel. Bij koppelen of volgorde gaat de vraag over iets anders,
// dus dan laten we het plaatje weg (anders staat er bijvoorbeeld een schildpad bij de waterkringloop).
if(typeof maakItem==='function'){
  const _ntMaakItem=maakItem;
  maakItem=function(ldId,opt){ const it=_ntMaakItem(ldId,opt); if(it&&(it.vorm==='volgorde'||it.vorm==='koppel')) it.fig='';
    // keuzes die alleen een letter uit de tekening zijn, staan op volgorde (A, B, C, D of P, Q, R, S): knop 1 toont dan A (keuring 16, 27-12)
    // een tekstkeuze zoals "Geen van de drie" komt daarna
    const lt=o=>/^[A-FP-S]$/.test(String(o.t).trim());
    if(it&&Array.isArray(it.opties)&&it.opties.filter(lt).length>=2) it.opties.sort((a,b)=>lt(a)!==lt(b)?(lt(a)?-1:1):lt(a)?String(a.t).trim().localeCompare(String(b.t).trim()):0);
    // keuzes die allemaal met een getal beginnen, staan van klein naar groot: anders is knop 1 bijvoorbeeld het antwoord 3 (tweede controle 1-1-2027, speel-nt:17)
    const gt=o=>{ const m=String(o.t).trim().match(/^-?\d+(?:[.,]\d+)?/); return m?parseFloat(m[0].replace(',','.')):NaN };
    if(it&&Array.isArray(it.opties)&&it.opties.length>1&&it.opties.every(o=>!isNaN(gt(o)))) it.opties.sort((a,b)=>gt(a)-gt(b));
    return it };
}
