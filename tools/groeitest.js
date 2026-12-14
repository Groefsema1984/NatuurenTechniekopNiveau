// Natuur & Techniek op Niveau © 2026 Op Niveau. Browsertest kaart "Jouw groei" (vervangt het weekdoel, keuze Sander 10-12).
// - op het startscherm staat "Jouw groei" met de balk op weg naar het volgende niveau en de dagenteller
// - geen weekdoel meer (geen keuzelijst, geen minuten), groei deze week nooit negatief, dagenteller gaat nooit terug
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/groeitest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{'2025-01-06':400,'2025-01-07':100,'2025-03-01':900},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{
    const uit={}; go('home'); const k=document.querySelector('.groeikaart'); uit.kaart=k?k.textContent:''; uit.naam5=nivTekst(5);
    uit.select=!!document.querySelector('.groeikaart select'); uit.weekdoel=typeof zetWeekdoel;
    S.groei={w:weekId(),n:S.niv,p:90}; uit.g=groeiWeek(); uit.od=oefendagen();
    return uit;
  });
  ok(/Jouw groei/.test(r.kaart)&&r.kaart.includes('Op weg naar '+r.naam5)&&/\d+%/.test(r.kaart),'startscherm: kaart Jouw groei met balk op weg naar '+r.naam5);
  ok(/2 oefendagen/.test(r.kaart)&&r.od===2,'dagenteller telt dagen met minstens 5 minuten, ook van lang geleden');
  ok(!r.select&&r.weekdoel==='undefined'&&!/weekdoel|minuten per week/i.test(r.kaart),'geen weekdoel meer');
  ok(r.g===0,'groei deze week is nooit negatief');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); if(fouten){ console.log(fouten+' fout(en)'); process.exit(1) } console.log('Groeitest: alles goed');
})();
