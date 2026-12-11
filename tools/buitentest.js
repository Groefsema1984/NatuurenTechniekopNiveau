// Natuur buiten (src/natuurbuiten.js): controle van de gebieden en opdrachten.
// - elk gebied heeft een naam, uitleg voor jong en ouder, zoekitems, eigen opdrachten en bronnen (alleen https-links)
// - elke opdracht heeft stappen voor de jongste groep en een uitleg; elke leeftijdsgroep krijgt stappen
// - in elk seizoen is er genoeg voor een zoekkaart van 3×3 (jongsten) en 4×4 (ouder)
// - elk gebied heeft een landschap met dezelfde ids als Topo op Niveau
// - anoniem door ontwerp: geen locatie, camera of uploads in de code; het natuurpaspoort bewaart alleen opdracht + seizoen
// - gebieden met water of zee hebben eigen veiligheidsregels (regels), met uitleg waarom
// Gebruik: node tools/buitentest.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const bron=fs.readFileSync(path.join(__dirname,'..','src','natuurbuiten.js'),'utf8');
let fout=0; const ok=(c,t)=>{ if(!c){ fout++; console.log('✗ '+t) } };
ok(!/geolocation|getCurrentPosition|watchPosition|getUserMedia|FormData|type="file"|type=.file/.test(bron),'geen locatie, camera of uploads');
const ctx={localStorage:{getItem(){return null},setItem(){}},SCHERMEN:{},S:null,band:n=>n<=2?1:n<=5?2:n<=8?3:4,esc:s=>String(s),JSON,Math,Date,Object,Array,String};
vm.createContext(ctx);
vm.runInContext(bron+'\n;globalThis.X={LANDSCHAPPEN,GEBIEDEN,REGIOS,BUITEN_OPDRACHTEN,BUITEN_REGELS,MEE,BRON,SEIZOENEN,LEEFTIJDEN,zoekLijst,stapVoor,nuTeZien};',ctx);
const {LANDSCHAPPEN,GEBIEDEN,REGIOS,BUITEN_OPDRACHTEN,BRON,SEIZOENEN,LEEFTIJDEN,zoekLijst,stapVoor}=ctx.X;
const ids=REGIOS.flatMap(r=>r.gebieden);
ok(new Set(ids).size===ids.length,'elk gebied staat in één regio');
for(const id of Object.keys(GEBIEDEN)) ok(ids.includes(id),id+': staat in een regio');
for(const id of ids){ const g=GEBIEDEN[id]; ok(!!g,id+': gebied bestaat'); if(!g) continue;
  for(const k of ['naam','soort','plaats','beheer','kort','jong']) ok(typeof g[k]==='string'&&g[k].length>=3,id+': '+k);
  ok(Array.isArray(g.landschap)&&g.landschap.length>=1&&g.landschap.every(l=>LANDSCHAPPEN[l]),id+': landschap met een id uit Topo (duinen, zeeklei, laagveen, rivieren, zand, heuvelland)');
  ok(g.bron.length>=2&&g.bron.every(k=>BRON[k]&&/^https:\/\//.test(BRON[k][1])),id+': bronnen met https');
  ok(g.eigen.length>=2,id+': minstens twee eigen opdrachten');
  ok(!g.regels||g.regels.every(r=>r.length===3&&r[1].length>=10&&r[2].length>=20),id+': eigen veiligheidsregels met uitleg waarom');
  ok(!g.algemeen||g.algemeen.length>=3,id+': lijst met passende algemene zoekdingen');
  for(const sz of SEIZOENEN){ const n=zoekLijst(id,sz).length; ok(n>=16,`${id}: zoekkaart ${sz.naam} heeft ${n} items (minstens 16)`) }
  for(const o of g.eigen.concat(BUITEN_OPDRACHTEN)){ ok(o.stappen[1]&&o.stappen[1].length>=2,id+'/'+o.id+': stappen voor de jongsten'); ok(o.waarom&&o.waarom.length>20,id+'/'+o.id+': uitleg');
    for(const l of LEEFTIJDEN) ok(stapVoor(o,l.b).length>=2,id+'/'+o.id+': stappen voor '+l.naam) }
}
ok(BUITEN_OPDRACHTEN.length>=6,'de creatieve basisopdrachten');
for(const id of ids) for(const sz of SEIZOENEN){ const l=ctx.X.nuTeZien?ctx.X.nuTeZien(id,sz):null; ok(l&&l.length>=1&&l.length<=5&&l.every(x=>x[2].includes(sz.id)&&x[2].length<4),`${id}: "Nu te zien" in de ${sz.naam} (1 tot 5 seizoensdingen)`) }
const nacht=BUITEN_OPDRACHTEN.find(o=>o.id==='nacht');
ok(nacht&&Object.values(nacht.stappen).every(st=>/volwassene/.test(st[0])),'nachtwandeling: elke leeftijd begint met "met een volwassene"');
ok(ctx.X.BUITEN_REGELS.some(r=>/donker/.test(r[1])&&/dicht/.test(r[2])),'regel: in het donker alleen waar het mag (gebieden zijn vaak dicht)');
ok(new Set(ids.flatMap(id=>GEBIEDEN[id].landschap)).size===6,'gebieden in alle zes de Topo-landschappen');
ok(ids.flatMap(id=>GEBIEDEN[id].eigen).concat(BUITEN_OPDRACHTEN).every(o=>ctx.X.MEE[o.id]&&ctx.X.MEE[o.id].length>=1),'elke opdracht heeft een neem-mee-lijst');
ok(REGIOS.filter(r=>r.gebieden.length).length>=3,'gebieden in minstens drie provincies');
ok(/localStorage\.setItem\(PASPOORT_KEY,JSON\.stringify\(\{s:PAS\.s\}\)\)/.test(bron)&&!/PAS\.s\[[^\]]+\]\s*=\s*[^;]*(Date|toISOString)/.test(bron),'natuurpaspoort: eigen sleutel, alleen opdracht en seizoen, geen datum');
console.log(fout?`\n${fout} fout(en) in natuur buiten`:`✓ natuur buiten: ${ids.length} gebieden, ${BUITEN_OPDRACHTEN.length} basisopdrachten`); process.exit(fout?1:0);
