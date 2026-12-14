// ===== Leerdoelen: per niveau, domein en onderdeel één leerdoel dat kiest uit de vragenbank =====
// Elk leerdoel op niveau n gebruikt de vragen van zijn eigen band en de band eronder (zie n0-basis.js).
// De korte uitleg hieronder ziet de leerling bij "Uitleg" en na een fout.
const UITLEG = {
  lichaam:'Je lichaam heeft organen. Elk orgaan heeft een eigen taak. Je hart pompt bloed. Je longen halen zuurstof binnen. Je maag en darmen verteren je eten. Je skelet geeft steun en beschermt.',
  zintuig:'Met je zintuigen merk je wat er gebeurt. Zenuwen sturen berichten naar je hersenen. Je hersenen sturen je spieren aan. Spieren kunnen alleen trekken: ze werken in paren.',
  gezond:'Gezond leven is gevarieerd eten en genoeg water drinken. Ook bewegen, goed slapen en hygiëne horen erbij. In de puberteit verandert je lichaam door hormonen.',
  dier:'Dieren deel je in op kenmerken. Heeft het een ruggengraat? Veren, een vacht of schubben? Zoogt het zijn jongen? Veel dieren hebben een levenscyclus. Ze gaan van ei tot volwassen dier.',
  plant:'Een plant heeft wortels, een stengel en bladeren. Vaak heeft hij ook bloemen. Een plant maakt zijn eigen voedsel. Hij gebruikt daarvoor licht, water en koolstofdioxide. Dat heet fotosynthese. Bloemen worden bestoven en vormen zaden.',
  samen:'In de natuur heeft alles invloed op elkaar. Planten maken voedsel. Dieren eten planten of andere dieren. Opruimers breken dode resten af. Dat zie je in voedselketens en ecosystemen.',
  eigen:'Elk materiaal heeft eigenschappen. Is het hard of zacht? Is het doorzichtig? Geleidt het warmte of stroom? Drijft of zinkt het? Zo kies je voor elk voorwerp het goede materiaal.',
  fase:'Een stof is vast, vloeibaar of een gas. Verwarm je een stof, dan smelt of verdampt hij. Koel je hem af, dan condenseert of stolt hij. De stof zelf blijft dezelfde.',
  reactie:'Een mengsel kun je weer scheiden. Dat kan met een filter, door verdampen of met een magneet. Bij een chemische reactie ontstaan nieuwe stoffen. Verbranden is zo\'n reactie.',
  kracht:'Een kracht is een duw of een trek. Krachten laten dingen bewegen of stoppen. Ze kunnen ook de vorm veranderen. Zwaartekracht trekt naar beneden. Wrijving remt af. Magneten trekken ijzer aan.',
  licht:'Licht gaat in rechte lijnen. Het kan terugkaatsen of breken. Geluid ontstaat door trillingen. Geluid gaat door lucht, water of een vaste stof.',
  energie:'Energie gaat nooit verloren. Ze wordt omgezet, bijvoorbeeld van stroom naar licht. Of van beweging naar stroom. Een lampje brandt alleen in een gesloten stroomkring.',
  weer:'Het weer verandert elke dag. Denk aan temperatuur, wind, wolken en neerslag. Klimaat is het gemiddelde weer over vele jaren. Broeikasgassen houden warmte vast.',
  aarde:'Water gaat steeds rond. Het verdampt, vormt wolken en valt als regen. Dan stroomt het terug naar zee. De aarde levert grondstoffen. Duurzaam leven houdt de aarde goed voor later.',
  heelal:'De aarde draait elke dag om haar as. Zo krijg je dag en nacht. In een jaar draait de aarde om de zon. De maan draait in ongeveer een maand om de aarde. De zon is een ster.',
  onderzoek:'Onderzoeken doe je stap voor stap. Je begint met een vraag en een verwachting. Dan doe je een eerlijke proef: verander maar één ding. Je meet wat er gebeurt. Je conclusie geeft antwoord op je vraag.',
  ontwerp:'Ontwerpen gaat in een cyclus. Eerst het probleem en de eisen. Dan ideeën en een ontwerp maken. Daarna testen en verbeteren. Kies materialen en vormen die goed passen.',
  techniek:'Mensen bedenken techniek om problemen op te lossen. Denk aan een hefboom, een tandwiel, een sensor of een robot. Een systeem heeft een invoer, een verwerking en een uitvoer.'
};
for(let n=1;n<=12;n++) for(const d of DOMEINEN) for(const s of SUBDOMEINEN[d.id]){
  const basis=vragenVoor(d.id,s.id,n);
  if(!basis.length) continue;
  const pool=nivPool(VRAGEN[d.id],basis,n);
  const kp=voorBand(KOPPEL,d.id,s.id,n), vp=voorBand(VOLGORDE,d.id,s.id,n);
  const def={id:`${d.id}${n}.${s.id}`,niv:n,dom:d.id,sub:s.id,naam:s.naam,flits:true,uitleg:UITLEG[s.id],
    maak:r=>{ const q=r.pick(pool); return {vraag:q.vraag,goed:q.goed,fout:q.fout.slice(),uitleg:q.uitleg,denk:q.denk,ofb:q.ofb,schema:q.schema,reeks:vp.length?r.pick(vp):null} } };
  // koppelen: vier paren uit het onderdeel (eigen band en de band eronder)
  if(kp.length>=4) def.koppel=(v,r)=>({vraag:'Koppel elk woord aan wat erbij hoort.',paren:r.shuffle(kp).slice(0,4).map(x=>[x.l,x.r])});
  // volgorde: een reeks uit het onderdeel
  if(vp.length) def.volg=v=>({vraag:v.reeks.vraag,delen:v.reeks.delen});
  MC(def);
  // invullen: een eigen leerdoel vanaf groep 5 (Niveau 3), als er genoeg invulvragen zijn
  const ipb=voorBand(INVUL,d.id,s.id,n), ip=nivPool(INVUL,ipb,n);
  if(n>=3&&ipb.length>=4) MC({id:`${d.id}${n}.${s.id}.in`,niv:n,dom:d.id,sub:s.id,naam:s.naam+': zelf invullen',uitleg:UITLEG[s.id],open:true,
    maak:r=>{ const q=r.pick(ip); return {vraag:q.vraag,goed:q.antw,fout:q.fout.slice(),uitleg:q.uitleg,open:q.antw,alt:q.alt,ofb:q.ofb} } });
}
