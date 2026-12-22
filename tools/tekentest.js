// Natuur & Techniek op Niveau © 2026 Op Niveau. Test "Teken het zelf" (grote ronde 22-12, src/teken.js).
// - elke tekenopdracht heeft drie tekeningen: precies één goed, bij elke foute een uitleg, en een checklist
// - stap 1 tekenen, stap 2 kiezen (fout geeft uitleg, goed gaat door), stap 3 vergelijken; niets bewaard
// - de tekeningen verklappen het antwoord niet in hun label
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/tekentest.js
const {chromium}=require('playwright');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{
    const u={}; const voor=JSON.stringify(localStorage);
    u.vorm=TEKEN.every(x=>x.keuzes.length===3&&x.keuzes.filter(k=>k.goed).length===1&&x.keuzes.filter(k=>!k.goed).every(k=>k.uitleg&&k.uitleg.length>=20)&&x.check.length>=2&&x.opdracht);
    u.uniek=new Set(TEKEN.map(x=>x.id)).size===TEKEN.length&&TEKEN.every(x=>new Set(x.keuzes.map(k=>k.svg)).size===3);
    go('home'); u.knop=[...document.querySelectorAll('button')].some(x=>/Teken het zelf/.test(x.textContent));
    go('teken'); u.lijst=document.querySelectorAll('.begriprij').length; u.band=tkBeschikbaar().every(x=>x.b<=2);
    go('teken',{id:'kring',opnieuw:1}); u.stap1=/Stap 1 van 3/.test(document.body.textContent)&&!document.querySelector('.tkkeuze');
    TK.stap='kies'; go('teken',{id:'kring'}); u.drie=document.querySelectorAll('.tkkeuze svg').length===3;
    u.labels=[...document.querySelectorAll('.tkkeuze svg')].every((s,i)=>s.getAttribute('aria-label')==='Tekening '+(i+1));
    const x=TEKEN.find(t=>t.id==='kring'); tkKies(x.keuzes.findIndex(k=>!k.goed)); u.fout=/Nog niet/.test(document.querySelector('#tkFb').textContent)&&TK.stap==='kies';
    tkKies(x.keuzes.findIndex(k=>k.goed)); u.goed=/Stap 3 van 3/.test(document.body.textContent)&&document.querySelectorAll('.tkcheck li').length===x.check.length;
    S.niv=10; go('teken'); u.vo=document.querySelectorAll('.begriprij').length===TEKEN.length;
    u.opslag=JSON.stringify(localStorage)===voor||!/"TK"|teken/.test(JSON.stringify(localStorage));
    return u;
  });
  ok(r.vorm&&r.uniek,'elke tekenopdracht: drie verschillende tekeningen, één goed, uitleg bij elke foute, checklist');
  ok(r.knop,'knop Teken het zelf op het dashboard');
  ok(r.lijst>=3&&r.band,'groep 6 ziet alleen tekeningen tot en met zijn band ('+r.lijst+')');
  ok(r.stap1,'stap 1: eerst zelf tekenen, nog geen keuzes te zien');
  ok(r.drie&&r.labels,'stap 2: drie tekeningen met neutrale labels');
  ok(r.fout&&r.goed,'fout: uitleg en opnieuw kiezen; goed: vergelijken met checklist');
  ok(r.vo,'klas 1 tot en met 3 ziet alle tekenopdrachten');
  ok(r.opslag,'niets bewaard');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); if(fouten){ console.log(fouten+' fout(en)'); process.exit(1) } console.log('Teken het zelf werkt');
})();
