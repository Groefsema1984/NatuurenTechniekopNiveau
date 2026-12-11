// Natuur & Techniek op Niveau © 2026 Op Niveau. Lengtecheck meerkeuze: het goede antwoord mag niet opvallend het langst zijn.
// Telt bij meerkeuzevragen met zinsopties (langste optie ≥ 12 tekens) hoe vaak het goede antwoord minstens 25% langer is
// dan de langste foute keuze. Norm (afspraak thread 16, 11-12): hooguit 40% per onderdeel en band, en hooguit 15% in totaal.
// Gebruik: node tools/lengtecheck.js
const fs=require('fs'), path=require('path');
const map=path.join(__dirname,'..','src','inhoud'); let n=0,l=0; const groep={};
for(const f of fs.readdirSync(map).filter(f=>f.endsWith('.js'))){
  for(const m of fs.readFileSync(path.join(map,f),'utf8').matchAll(/^\s*'(\d\|[a-z]+\|[^\n]*)',?\s*$/gm)){
    const d=m[1].split('|'); if(d.length!==8) continue;
    const L=d.slice(3,7).map(x=>x.replace(/^!\w+!/,'').replace(/\s*§.*$/,'').replace(/\\'/g,"'").length); if(Math.max(...L)<12) continue;
    const k=`${d[1]} band ${d[0]}`, g=groep[k]||(groep[k]={n:0,l:0}); n++; g.n++;
    if(L[0]>=1.25*Math.max(...L.slice(1))){ l++; g.l++ }
  }
}
const slecht=Object.entries(groep).filter(([,g])=>g.n>=4&&g.l/g.n>0.4);
const pct=Math.round(100*l/n);
console.log(`lengtecheck: ${n} meerkeuzevragen met zinsopties, goede antwoord duidelijk het langst: ${l} (${pct}%, norm ≤ 15%)`);
slecht.forEach(([k,g])=>console.log(`  ✗ ${k}: ${g.l} van ${g.n}`));
if(pct>15||slecht.length){ console.log('✗ te vaak is het goede antwoord het langst: maak de foute keuzes even lang en even aannemelijk'); process.exit(1) }
console.log('✓ het goede antwoord valt niet op door zijn lengte');
