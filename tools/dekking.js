// Natuur & Techniek op Niveau © 2026 Op Niveau. Maakt DEKKING.md: leerdoelen per niveau en domein, per leerdoel de
// vraagvormen en het aantal verschillende vragen, en de dunne leerdoelen. Zie VERANTWOORDING.md voor de kerndoelen.
// Gebruik: node tools/dekking.js
const fs=require('fs'),path=require('path'),vm=require('vm'); const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.X={LDS,NIVEAUS,DOMEINEN,maakItem,vormen};',ctx);
const {LDS,NIVEAUS,DOMEINEN,maakItem,vormen}=ctx.X;
const DUN=6, tel=ld=>{ const g=new Set(), vs=[...new Set(vormen(ld))]; for(let s=1;s<=300;s++){ try{ const it=maakItem(ld.id,{seed:s*7919+13,vorm:vs.includes('mc')?'mc':vs[0],trede:3}); g.add(String(it.vraag)+'|'+(it.antw||'')+'|'+(it.opties||[]).filter(o=>o.goed).map(o=>o.t).join()) }catch(e){} } return g.size };
const info=LDS.map(l=>({l,n:tel(l),v:[...new Set(vormen(l))]}));
let o=`# Dekking: leerdoelen, vraagvormen en aantal vragen\n\nAutomatisch gemaakt met \`node tools/dekking.js\`. **${LDS.length} leerdoelen** in ${DOMEINEN.length} domeinen. De koppeling met de kerndoelen staat in [VERANTWOORDING.md](VERANTWOORDING.md).\n\n`;
o+=`## Leerdoelen per niveau en domein\n\n| Niveau | Doelgroep | ${DOMEINEN.map(d=>d.naam).join(' | ')} | Totaal |\n|---|---|${DOMEINEN.map(()=>'---|').join('')}---|\n`;
for(const N of NIVEAUS) o+=`| ${N.n} | ${N.ref} | ${DOMEINEN.map(d=>LDS.filter(l=>l.niv===N.n&&l.dom===d.id).length||'').join(' | ')} | ${LDS.filter(l=>l.niv===N.n).length} |\n`;
const dun=info.filter(x=>x.n<DUN), dunIn=dun.filter(x=>/\.in$/.test(x.l.id)), dunRest=dun.filter(x=>!/\.in$/.test(x.l.id));
o+=`\n## Dunne leerdoelen\n\nLeerdoelen met minder dan ${DUN} verschillende vragen: **${dun.length}**.\n`;
if(dunIn.length) o+=`\n- ${dunIn.length} invulleerdoelen ("zelf invullen") hebben per onderdeel en band maar ${[...new Set([Math.min(...dunIn.map(x=>x.n)),Math.max(...dunIn.map(x=>x.n))])].join(' tot ')} invulvragen. Dezelfde stof komt ook als meerkeuze, koppel- en volgordevraag in het gewone leerdoel, maar meer invulvragen per onderdeel is de volgende stap.\n`;
if(dunRest.length) o+='\n'+dunRest.map(x=>`- ${x.l.id} ${x.l.naam} (${x.n})`).join('\n')+'\n';
for(const N of NIVEAUS){ o+=`\n## Niveau ${N.n} · ${N.ref} · ${N.titel}\n\n| Leerdoel | Domein | Vragen | Vormen |\n|---|---|---|---|\n`;
  for(const x of info.filter(x=>x.l.niv===N.n)) o+=`| ${x.l.naam} | ${DOMEINEN.find(d=>d.id===x.l.dom).naam} | ${x.n} | ${x.v.join(', ')} |\n` }
fs.writeFileSync(path.join(__dirname,'..','DEKKING.md'),o); console.log('DEKKING.md:',LDS.length,'leerdoelen,',dun.length,'dun');
