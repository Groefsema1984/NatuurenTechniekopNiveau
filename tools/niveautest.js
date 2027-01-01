// Natuur & Techniek op Niveau © 2026 Op Niveau. Niveautest (ronde 23): niveaus binnen een band moeten verschillen.
// Per leerdoel (meerkeuze en zelf invullen) meet de test welk deel van de trekkingen uit het eigen stuk van het niveau komt
// (zie nivPool in src/inhoud/n7-vormen.js). Eis: gemiddeld per niveau minstens 40%, elk leerdoel houdt minstens 8 verschillende vragen,
// en vanaf groep 5 heeft elk niveau per onderdeel minstens 6 eigen invulvragen.
// Ook: de stukken van een band lopen op in leeslast (laagste niveau = lichtste vragen).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/niveautest.js
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage(); await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{
    const fout=[], perNiv={};
    for(let n=1;n<=12;n++) for(const d of DOMEINEN) for(const s of SUBDOMEINEN[d.id]){
      for(const [lijst,basis,naam] of [[VRAGEN[d.id],vragenVoor(d.id,s.id,n),'mc'],[INVUL,voorBand(INVUL,d.id,s.id,n),'in']]){
        if(naam==='in'&&(n<3||basis.length<4)) continue;
        if(!basis.length) continue;
        const pool=nivPool(lijst,basis,n,naam==='mc'?8:6), uniek=new Set(pool).size;
        if(uniek<(naam==='mc'?8:n>=3?6:0)) fout.push(`${d.id}${n}.${s.id} ${naam}: maar ${uniek} verschillende vragen`);
        if(naam==='in'&&n>=3&&new Set(basis.filter(x=>x.deel===n)).size<6) fout.push(`${d.id}${n}.${s.id} in: minder dan 6 eigen invulvragen op dit niveau`);
        const eigen=pool.filter(x=>x.deel===n).length/pool.length;
        (perNiv[n]=perNiv[n]||[]).push(eigen);
      }
    }
    // leeslast loopt op binnen een band
    for(const d of DOMEINEN) for(const s of SUBDOMEINEN[d.id]) for(const bb of [1,2,3,4]){
      const g=VRAGEN[d.id].filter(x=>x.sub===s.id&&x.b===bb&&!x.vast); if(g.length<4) continue;
      const nv=BAND_NIV[bb], gem=nv.map(k=>{ const h=g.filter(x=>x.deel===k); return h.reduce((a,x)=>a+leeslast(x),0)/Math.max(1,h.length) });
      for(let i=1;i<gem.length;i++) if(gem[i]<gem[i-1]) fout.push(`${d.id}.${s.id} band ${bb}: leeslast loopt niet op`);
    }
    const gem={}; for(const n in perNiv) gem[n]=Math.round(100*perNiv[n].reduce((a,x)=>a+x,0)/perNiv[n].length);
    for(const n in gem) if(gem[n]<40) fout.push(`niveau ${n}: maar ${gem[n]}% uit eigen stuk`);
    return {fout,gem};
  });
  console.log('Aandeel eigen stuk per niveau (%):', JSON.stringify(r.gem));
  await b.close();
  if(r.fout.length){ console.log(r.fout.join('\n')); console.log(`✗ ${r.fout.length} meldingen`); process.exit(1) }
  console.log('✓ niveaus binnen een band verschillen');
})();
