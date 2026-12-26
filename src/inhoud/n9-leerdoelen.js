// ===== Leerdoelen: per niveau, domein en onderdeel één leerdoel dat kiest uit de vragenbank =====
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
  reactie:'Soms verandert iets voor altijd. Hout verbrandt tot as. Een ei wordt hard als je het kookt. Zand haal je met een zeef uit water.',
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
for(let n=1;n<=12;n++) for(const d of DOMEINEN) for(const s of SUBDOMEINEN[d.id]){
  const basis=vragenVoor(d.id,s.id,n);
  if(!basis.length) continue;
  const pool=nivPool(VRAGEN[d.id],basis,n);
  const kp=voorBand(KOPPEL,d.id,s.id,n), vp=voorBand(VOLGORDE,d.id,s.id,n);
  // Werkvormen meten (proef 'beeldvragen', besluit 25-12, keuring 16 en 19): heeft dit leerdoel vragen met een schema, grafiek of
  // tabel en genoeg vragen zonder, dan krijgt groep B alleen de vragen zonder plaatje. Groep A (en elke school) krijgt alles.
  const zonder=pool.filter(q=>!q.schema), proef=zonder.length>=4&&zonder.length<pool.length;
  const def={id:`${d.id}${n}.${s.id}`,niv:n,dom:d.id,sub:s.id,naam:s.naam,flits:true,uitleg:n<=2&&UITLEG1[s.id]||UITLEG[s.id],proef:proef?'beeldvragen':undefined,
    maak:r=>{ const q=r.pick(proef&&typeof proefGroep==='function'&&proefGroep(`${d.id}${n}.${s.id}`,'beeldvragen')==='o'?zonder:pool); return {vraag:q.vraag,goed:q.goed,fout:q.fout.slice(),uitleg:q.uitleg,denk:q.denk,ofb:q.ofb,schema:q.schema,proefItem:!!q.schema,reeks:vp.length?r.pick(vp):null} } };
  // koppelen: vier paren uit het onderdeel (eigen band en de band eronder)
  if(kp.length>=4) def.koppel=(v,r)=>({vraag:'Koppel elk woord aan wat erbij hoort.',paren:koppelKies(kp,n,r).map(x=>[x.l,x.r])});
  // volgorde: een reeks uit het onderdeel
  if(vp.length) def.volg=v=>({vraag:v.reeks.vraag,delen:v.reeks.delen});
  MC(def);
  // invullen: een eigen leerdoel vanaf groep 5 (Niveau 3), als er genoeg invulvragen zijn
  const ipb=voorBand(INVUL,d.id,s.id,n), ip=nivPool(INVUL,ipb,n,6);
  if(n>=3&&ipb.length>=4) MC({id:`${d.id}${n}.${s.id}.in`,niv:n,dom:d.id,sub:s.id,naam:s.naam+': zelf invullen',uitleg:UITLEG[s.id],open:true,
    maak:r=>{ const q=r.pick(ip); return {vraag:q.vraag,goed:q.antw,fout:q.fout.slice(),uitleg:q.uitleg,open:q.antw,alt:q.alt,ofb:q.ofb} } });
}
// Een plaatje hoort bij de meerkeuzevraag van het leerdoel. Bij koppelen of volgorde gaat de vraag over iets anders,
// dus dan laten we het plaatje weg (anders staat er bijvoorbeeld een schildpad bij de waterkringloop).
if(typeof maakItem==='function'){
  const _ntMaakItem=maakItem;
  maakItem=function(ldId,opt){ const it=_ntMaakItem(ldId,opt); if(it&&(it.vorm==='volgorde'||it.vorm==='koppel')) it.fig=''; return it };
}
