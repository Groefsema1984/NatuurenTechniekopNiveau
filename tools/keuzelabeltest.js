// Op Niveau © 2026. Staan er letters (A, B, C ...) in een tekening, dan moeten de keuzes cijfers krijgen (1, 2, 3 ...),
// anders lopen "pijl B" in de tekening en keuze B door elkaar. Controleert keuzeLabels() in src/vraag.js op alle schema's.
// Draai: node tools/keuzelabeltest.js
const fs=require('fs'), path=require('path'), vm=require('vm');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const ctx={}; vm.createContext(ctx);
vm.runInContext('var SCHEMA={};function vragen(){}\n'+src('inhoud/n8zx-schemas.js')+'\n;this.SCHEMA=SCHEMA;',ctx);
const v=src('vraag.js'), i=v.indexOf('function keuzeLabels('); if(i<0){ console.error('keuzeLabels ontbreekt in src/vraag.js'); process.exit(1) }
vm.runInContext(v.slice(i, v.indexOf('\n}\n',i)+3)+'\nthis.keuzeLabels=keuzeLabels;',ctx);
let fout=0, metLetters=0;
for(const [id,s] of Object.entries(ctx.SCHEMA)){ if(typeof s!=='string') continue;
  const letters=/>\s*[A-F]\s*<\/text>/.test(s); if(letters) metLetters++;
  const lab=ctx.keuzeLabels(`<div class="vraag">x</div><div class="figuur">${s}</div>`);
  if(letters&&lab[0]!=='1'){ console.error('FOUT: schema '+id+' heeft letters, maar keuzes krijgen letters'); fout++ }
  if(!letters&&lab[0]!=='A'){ console.error('FOUT: schema '+id+' heeft geen letters, maar keuzes krijgen cijfers'); fout++ } }
if(ctx.keuzeLabels('<div class="vraag">Welke is goed?</div>')!=='ABCDEF'){ console.error('FOUT: gewone vraag krijgt geen letters'); fout++ }
console.log(`keuzelabels: ${metLetters} schema's met letters krijgen keuzes 1, 2, 3; ${fout} fout(en)`); process.exit(fout?1:0);
