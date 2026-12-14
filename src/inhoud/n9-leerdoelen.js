// ===== Leerdoelen: per niveau, domein en onderdeel één leerdoel dat kiest uit de vragenbank =====
// Elk leerdoel op niveau n gebruikt de vragen van zijn eigen band en de band eronder (zie n0-basis.js).
// De korte uitleg hieronder ziet de leerling bij "Uitleg" en na een fout.
const UITLEG = {
  lichaam:'Je lichaam bestaat uit organen die elk een eigen taak hebben: je hart pompt bloed, je longen halen zuurstof binnen, je maag en darmen verteren je eten. Je skelet geeft steun en beschermt.',
  zintuig:'Met je zintuigen merk je wat er om je heen gebeurt. Zenuwen sturen die berichten naar je hersenen, en je hersenen sturen je spieren aan. Spieren kunnen alleen trekken: ze werken in paren.',
  gezond:'Gezond leven is gevarieerd eten, genoeg water drinken, bewegen, goed slapen en hygiëne. In de puberteit zorgen hormonen dat je lichaam verandert.',
  dier:'Dieren deel je in op kenmerken: heeft het een ruggengraat? Veren, een vacht of schubben? Zoogt het zijn jongen? Veel dieren hebben een levenscyclus: van ei tot volwassen dier.',
  plant:'Een plant heeft wortels, een stengel, bladeren en bloemen. Met licht, water en koolstofdioxide maakt een plant zijn eigen voedsel (fotosynthese). Bloemen worden bestoven en vormen zaden.',
  samen:'In de natuur heeft alles invloed op elkaar. Planten maken voedsel, dieren eten planten of andere dieren, en opruimers breken dode resten af. Dat zie je in voedselketens en ecosystemen.',
  eigen:'Elk materiaal heeft eigenschappen: hard of zacht, doorzichtig of niet, geleidt het warmte of stroom, drijft of zinkt het. Daarom kies je voor elk voorwerp een passend materiaal.',
  fase:'Een stof kan vast, vloeibaar of een gas zijn. Door te verwarmen of af te koelen verandert de fase: smelten, verdampen, condenseren en stollen. De stof zelf blijft dezelfde.',
  reactie:'Een mengsel kun je weer scheiden, bijvoorbeeld met een filter, door verdampen of met een magneet. Bij een chemische reactie, zoals verbranden, ontstaan nieuwe stoffen.',
  kracht:'Een kracht is een duw of een trek. Krachten laten dingen bewegen, stoppen of van vorm veranderen. Zwaartekracht trekt naar beneden, wrijving remt af, magneten trekken ijzer aan.',
  licht:'Licht gaat in rechte lijnen en kan terugkaatsen of breken. Geluid ontstaat door trillingen en heeft lucht, water of een vaste stof nodig om zich te verplaatsen.',
  energie:'Energie gaat nooit verloren, maar wordt omgezet: van stroom naar licht, van beweging naar stroom. Een lampje brandt alleen in een gesloten stroomkring.',
  weer:'Het weer verandert elke dag: temperatuur, wind, wolken en neerslag. Klimaat is het gemiddelde weer over vele jaren. Broeikasgassen houden warmte vast.',
  aarde:'Water gaat steeds rond: verdampen, wolken, regen en terug naar zee. De aarde levert grondstoffen. Duurzaam leven betekent dat de aarde ook voor later goed blijft.',
  heelal:'De aarde draait in een dag om haar as (dag en nacht) en in een jaar om de zon. De maan draait in ongeveer een maand om de aarde. De zon is een ster.',
  onderzoek:'Onderzoeken doe je stap voor stap: een vraag, een verwachting, een eerlijke proef (verander maar één ding), meten, en een conclusie die antwoord geeft op je vraag.',
  ontwerp:'Ontwerpen gaat in een cyclus: probleem, eisen, ideeën, een ontwerp maken, testen en verbeteren. Je kiest materialen en vormen die passen bij wat het moet kunnen.',
  techniek:'Techniek is door mensen bedacht om problemen op te lossen: van hefboom en tandwiel tot sensor en robot. Een systeem heeft een invoer, een verwerking en een uitvoer.'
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
