// Natuur & Techniek op Niveau © 2026 Op Niveau. Meting: hoeveel meerkeuzevragen geven uitleg bij een foute keuze?
// Een vraag telt mee als minstens één fout antwoord een eigen uitleg heeft: een denkfout ('!id!tekst', met weerlegging)
// of een eigen uitleg ('tekst § waarom dit niet klopt'). Toont het aandeel per onderdeel en band.
// Gebruik: node tools/feedbackmeting.js [--min 50]   (met --min faalt hij als het totaal onder dat percentage ligt)
const fs=require('fs'), path=require('path');
const map=path.join(__dirname,'..','src','inhoud'); let n=0,f=0,kort=0; const g={};
for(const b of fs.readdirSync(map).filter(x=>x.endsWith('.js'))){
  for(const m of fs.readFileSync(path.join(map,b),'utf8').matchAll(/^\s*'(\d\|[a-z]+\|[^\n]*)',?\s*$/gm)){
    const d=m[1].split('|'); if(d.length!==8) continue; const k=`${d[1]} band ${d[0]}`, x=g[k]||(g[k]={n:0,f:0}); n++; x.n++;
    const fout=d.slice(4,7); if(fout.some(o=>/^!\w+!/.test(o)||o.includes('§'))){ f++; x.f++ }
    fout.forEach(o=>{ const u=o.split('§')[1]; if(u!==undefined&&u.trim().length<20) kort++ });
  }
}
// invulvragen ('band|DOMEIN|onderdeel|vraag|antwoord|ook goed|fout;fout;fout|uitleg'): typt de leerling een bekend fout antwoord, dan eigen uitleg
let ni=0,fi=0; for(const b of fs.readdirSync(map).filter(x=>x.endsWith('.js'))) for(const m of fs.readFileSync(path.join(map,b),'utf8').matchAll(/^\s*'(\d\|[A-Z]\|[a-z]+\|[^\n]*)',?\s*$/gm)){
  const d=m[1].split('|'); if(d.length!==8) continue; ni++; if(d[6].includes('§')) fi++; d[6].split(';').forEach(o=>{ const u=o.split('§')[1]; if(u!==undefined&&u.trim().length<20) kort++ }) }
const pct=Math.round(100*f/n); console.log(`feedbackmeting: ${f} van ${n} meerkeuzevragen (${pct}%) hebben uitleg bij een foute keuze`);
console.log(`invulvragen: ${fi} van ${ni} (${Math.round(100*fi/ni)}%) hebben uitleg bij een veelgemaakt fout antwoord`);
Object.entries(g).sort().forEach(([k,x])=>console.log(`  ${k.padEnd(18)} ${String(Math.round(100*x.f/x.n)).padStart(3)}%  (${x.f}/${x.n})`));
if(kort){ console.log(`✗ ${kort} uitleg(gen) na § zijn korter dan 20 tekens`); process.exit(1) }
const i=process.argv.indexOf('--min'); if(i>0&&pct<+process.argv[i+1]){ console.log(`✗ onder de norm van ${process.argv[i+1]}%`); process.exit(1) }
