// Natuur & Techniek op Niveau © 2026 Op Niveau. Leesnorm per zin (kwaliteitsronde 14-12, vaste regel Sander):
// groep 3-4 hoogstens 8 woorden per zin, groep 5-6 hoogstens 12, groep 7-8 hoogstens 15. Klas 1-3: alleen ter info (>20).
// Gemeten wordt wat een kind leest bij een vraag van die band: vraag, goede en foute keuzes, uitleg bij een fout, uitleg,
// koppel- en volgordevragen, de uitleg vooraf (INTRO) en de uitleg per leerdoel. Lees en ontdek heeft een eigen norm (BL).
// Start eerst een webserver (python3 -m http.server 8765), draai dan: node tools/leesnormtest.js [--lijst]
const {chromium}=require('playwright');
const LIJST=process.argv.includes('--lijst');
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage();
  await p.route(/op-niveau\.nl|supabase|google|unsplash/,r=>r.abort());
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{
    const NORM={1:8,2:12,3:15,4:20};
    const schoon=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/\{\w+\}/g,' ').replace(/\s+/g,' ').trim();
    const zinnen=t=>schoon(t).split(/(?<=[.!?:;])\s+(?=[A-Z0-9ÀÉÈËÏÖÜ'‘"“(])/).filter(Boolean);
    const woorden=z=>(z.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-,.]*/gu)||[]).length;
    const uit=[]; const zie=new Set();
    const meet=(b,waar,t)=>{ for(const z of zinnen(t)){ const n=woorden(z), k=b+'|'+z; if(zie.has(k)) continue; zie.add(k); if(n>NORM[b]) uit.push({b,waar,n,z}) } };
    for(const dom in VRAGEN) for(const q of VRAGEN[dom]){ const w=dom+q.b+'.'+q.sub+' mc'; meet(q.b,w+'-vraag',q.vraag); meet(q.b,w+'-keuze',q.goed); q.fout.forEach(f=>meet(q.b,w+'-keuze',f)); if(q.ofb) Object.values(q.ofb).forEach(u=>meet(q.b,w+'-waarom',u)); meet(q.b,w+'-uitleg',q.uitleg) }
    for(const x of INVUL){ const q=typeof x==='string'?invulRegel(x):x; const w=q.dom+q.b+'.'+q.sub+' invul'; meet(q.b,w+'-vraag',q.vraag); if(q.ofb) Object.values(q.ofb).forEach(u=>meet(q.b,w+'-waarom',u)); meet(q.b,w+'-uitleg',q.uitleg) }
    for(const x of KOPPEL){ const d=typeof x==='string'?x.split('|'):[x.b,x.dom,x.sub,x.l,x.r]; meet(+d[0],d[1]+d[0]+'.'+d[2]+' koppel',d[4]) }
    for(const x of VOLGORDE){ const q=typeof x==='string'?(d=>({b:+d[0],dom:d[1],sub:d[2],vraag:d[3]}))(x.split('|')):x; meet(q.b,q.dom+q.b+'.'+q.sub+' volgorde',q.vraag) }
    for(const k in INTRO) for(const bb in INTRO[k]){ const x=INTRO[k][bb]; x.tekst.forEach(t=>meet(+bb,k+' intro',t)); x.woorden.forEach(([w,u])=>meet(+bb,k+' intro-woord',u)) }
    for(const l of LDS) meet(band(l.niv),l.id+' uitleg',l.uitleg);
    const tel={1:0,2:0,3:0,4:0}; uit.forEach(x=>tel[x.b]++);
    return {tel,uit:uit.sort((a,c)=>a.b-c.b||c.n-a.n),totaal:zie.size};
  });
  console.log(`leesnorm: ${r.totaal} zinnen | te lang: groep 3-4 (>8) ${r.tel[1]}, groep 5-6 (>12) ${r.tel[2]}, groep 7-8 (>15) ${r.tel[3]} | klas 1-3 (>20, info) ${r.tel[4]}`);
  if(LIJST) r.uit.forEach(x=>console.log(`  b${x.b} ${x.n}w ${x.waar}: ${x.z}`));
  await b.close(); const po=r.tel[1]+r.tel[2]+r.tel[3];
  process.exit(process.argv.includes('--streng')&&po?1:0);
})();
