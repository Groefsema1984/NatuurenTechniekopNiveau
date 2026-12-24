// Maakt kerndoelen/koppeling.json en src/kerndoelen-nt.js: per leerdoel de kerndoelen mens en natuur
// (SLO, definitieve conceptkerndoelen 21-11-2025, zie VERANTWOORDING.md). Zelfde vorm als koppeling.json in Rekenen, Taal en Engels.
// Niveau 1-8 = basisschool (PO 29-32), 9-12 = onderbouw vo (VO 29-33). Natuur en techniek heeft geen referentieniveaus.
// Gebruik: node tools/kerndoelen.js        (stopt met exitcode 1 als een leerdoel geen kerndoel heeft)
//          node tools/kerndoelen.js --check (controleert alleen of de bestanden actueel zijn)
const fs=require('fs'),path=require('path'),vm=require('vm');
const KD={
 'PO-29A':'Natuurwetenschap en technologie in je leefomgeving en beroepen','PO-29B':'Denkwijzen: patronen, oorzaak en gevolg, systemen','PO-29C':'Werkwijzen: onderzoeken, ontwerpen en modelleren','PO-29D':'Aard van natuurwetenschap',
 'PO-30A':'Technische systemen','PO-30B':'Stoffen en hun eigenschappen','PO-30C':'Licht, geluid, energie en krachten',
 'PO-31A':'Organismen: bouw, werking, levenscyclus en voortplanting','PO-31B':'Leefstijl, gezondheid en ziekte',
 'PO-32A':'De aarde: dag en nacht, seizoenen, landschap','PO-32B':'Weer, klimaat en water','PO-32C':'Ecosystemen, voedselrelaties en kringlopen',
 'VO-29A':'Natuurwetenschap en technologie in je leefomgeving en beroepen','VO-29B':'Denkwijzen: patronen, oorzaak en gevolg, systemen','VO-29C':'Werkwijzen: onderzoeken, ontwerpen en modelleren','VO-29D':'Aard van natuurwetenschap','VO-29E':'Gevaren en noodhulp',
 'VO-30A':'Technische systemen','VO-30B':'Krachten en beweging','VO-30C':'Schakelingen en energie','VO-30D':'Optica (havo/vwo)',
 'VO-31A':'Deeltjes, fasen, scheiden en reacties','VO-31B':'Chemische processen en circulariteit',
 'VO-32A':'Bouw en werking van organismen','VO-32B':'Voortbestaan: voortplanting, evolutie en erfelijkheid','VO-32C':'Leefstijl en gezondheid','VO-32D':'Relationele en seksuele gezondheid',
 'VO-33A':'De aarde: dag en nacht, seizoenen, plaattektoniek, verwering en erosie','VO-33B':'Weer, klimaat en water','VO-33C':'Ecosystemen, kringlopen en evenwicht'};
// PO 31 heeft in de kerndoelen van 21-11-2025 (EK-document, SLO juli 2026) twee doelzinnen: A organismen, B leefstijl, gezondheid
// en ziekte. Het toelichtingsdocument had er nog vier (C/D). Pas definitief bij de vaststelling van de AMvB: dan opnieuw nakijken.
const PO={'M.lichaam':['31A'],'M.zintuig':['31A'],'M.gezond':['31B'],'D.dier':['31A'],'D.plant':['31A'],'D.samen':['32C','29B'],
 'S.eigen':['30B'],'S.fase':['30B'],'S.reactie':['30B'],'K.kracht':['30C'],'K.licht':['30C'],'K.energie':['30C','30A'],
 'A.weer':['32B'],'A.aarde':['32A','32B'],'A.heelal':['32A'],'T.onderzoek':['29C','29D'],'T.ontwerp':['29C'],'T.techniek':['30A','29A']};
const VO={'M.lichaam':['32A'],'M.zintuig':['32A'],'M.gezond':['32C','32D','29E'],'D.dier':['32A','32B'],'D.plant':['32A','32B'],'D.samen':['33C','29B'],
 'S.eigen':['31A'],'S.fase':['31A'],'S.reactie':['31A','31B'],'K.kracht':['30B'],'K.licht':['30D'],'K.energie':['30C'],
 'A.weer':['33B'],'A.aarde':['33A','33B'],'A.heelal':['33A'],'T.onderzoek':['29C','29D'],'T.ontwerp':['29C'],'T.techniek':['30A','29A']};
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.__L=JSON.stringify(LDS.map(l=>({id:l.id,dom:l.dom,sub:l.sub,niv:l.niv})));',ctx);
const lds=JSON.parse(ctx.__L);
const out={versie:'2025',vak:'mens en natuur',bron:'https://slo.nl/publish/pages/23184/kerndoelen-en-toelichtingsdocument-mens-en-natuur.pdf',
 toelichting:'Niveau 1-8 basisschool (PO-codes, kerndoel 29-32), 9-12 onderbouw vo (VO-codes, kerndoel 29-33). Letter = doelzin. Natuur en techniek heeft geen referentieniveaus.',opmerking:'PO 31 volgt de kerndoelen van 21-11-2025: A organismen, B leefstijl, gezondheid en ziekte. Pas definitief bij de vaststelling van de AMvB.',leerdoelen:{},kerndoelen:KD};
const mis=[]; const perSub={};
for(const l of lds){ const t=l.niv<=8?PO:VO, pre=l.niv<=8?'PO-':'VO-', k=l.dom+'.'+l.sub; const kd=(t[k]||(mis.push(l.id),[])).map(c=>pre+c);
  kd.forEach(c=>{ if(!KD[c]) mis.push(l.id+' ('+c+' onbekend)') }); out.leerdoelen[l.id]={kd,ref:''}; perSub[k]={po:(PO[k]||[]).map(c=>'PO-'+c),vo:(VO[k]||[]).map(c=>'VO-'+c)} }
const json=JSON.stringify(out,null,1)+'\n';
const js='// Gemaakt met tools/kerndoelen.js uit dezelfde koppeling als kerndoelen/koppeling.json. Niet met de hand bewerken.\n'+
 'const KD_NT='+JSON.stringify({bron:out.bron,kerndoelen:KD,sub:perSub})+';\n'+
 '// kerndoelen bij een onderdeel op een niveau: [[code, omschrijving], ...]\n'+
 "function kerndoelenVan(dom,sub,n){ const s=KD_NT.sub[dom+'.'+sub]; return s?(n<=8?s.po:s.vo).map(c=>[c,KD_NT.kerndoelen[c]]):[] }\n";
const fj=path.join(__dirname,'..','kerndoelen','koppeling.json'), fs2=path.join(src,'kerndoelen-nt.js');
if(process.argv.includes('--check')){
  const ok=fs.existsSync(fj)&&fs.readFileSync(fj,'utf8')===json&&fs.existsSync(fs2)&&fs.readFileSync(fs2,'utf8')===js;
  console.log(ok&&!mis.length?`✓ kerndoelen: ${lds.length} leerdoelen gekoppeld`:'✗ kerndoelen niet actueel of niet compleet: draai node tools/kerndoelen.js'+(mis.length?' ('+mis.slice(0,5).join(' ')+')':''));
  process.exit(ok&&!mis.length?0:1) }
fs.writeFileSync(fj,json); fs.writeFileSync(fs2,js);
console.log(lds.length+' leerdoelen, zonder kerndoel: '+mis.length+(mis.length?' '+mis.join(' '):'')); if(mis.length) process.exit(1);
