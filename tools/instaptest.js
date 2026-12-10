// Natuur & Techniek op Niveau © 2026 Op Niveau. Instaptoets, toetsen en voorlezen in de browser (testmodus).
// - instaptoets en niveautoets: nooit drie meerkeuzevragen achter elkaar, nooit twee keer dezelfde vraag (afspraak alle vakken)
// - na de instaptoets: "Leer van je fouten" met de foute vragen om open te klikken
// - voorlezen: stem Aoede via de stemserver, met een meeloopbalk (hier zonder server: de apparaatstem, de balk moet er wel zijn)
// Start eerst: python3 -m http.server 8765, dan: node tools/instaptest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const staat=(klas,niv)=>({id:'TEST-1',code:'123456',naam:'Sam Test',klas,niv,max:niv,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()});
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1280,height:820}}); await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(s=>{ if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify(s)) },staat('groep 7',6));
  await p.goto(URL); await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{ const uit={};
    for(let n=1;n<=12;n++){ startToets(n); const s=SES.items.map(x=>x.vorm).join(','); if(/mc,mc,mc/.test(s)) return 'niveautoets '+n+': '+s }
    for(const klas of ['groep 3','groep 5','groep 7','groep 8','klas 2 havo']) for(let ronde=0;ronde<6;ronde++){ S.klas=klas; S.ld={}; startInstap(); const v=[]; let n=0;
      while(scherm==='quiz'&&n<60){ v.push(Q.it.vorm); instapAntwoord({goed:n%3===0,zeker:true,gegeven:'x',juist:'y'}); n++ }
      if(new Set(SES.vragen).size!==SES.vragen.length) return klas+': dubbele vraag';
      const s=v.join(','); if(/mc,mc,mc/.test(s)) return klas+': drie keer meerkeuze: '+s; uit[klas]=s }
    return uit });
  ok(r&&typeof r==='object','instaptoets en niveautoets: nooit drie keer meerkeuze, geen dubbele vraag '+JSON.stringify(r).slice(0,200));
  // Leer van je fouten: na de laatste instaptoets staat de uitslag met foute vragen
  const lijst=await p.evaluate(()=>document.querySelectorAll('.foutenlijst details.fout-open').length);
  ok(lijst>0,'uitslag instaptoets: Leer van je fouten met '+lijst+' foute vragen');
  if(lijst){ await p.locator('.foutenlijst details.fout-open summary').first().click(); const t=await p.locator('.foutenlijst details.fout-open').first().innerText(); ok(/Jouw antwoord/.test(t)&&/Zo zit het/i.test(t),'foute vraag openklikken: antwoord en uitleg') }
  // voorlezen met meeloopbalk
  await p.evaluate(()=>{ go('home'); startOefen({modus:'slim'}) }); await p.waitForTimeout(200);
  if(await p.evaluate(()=>scherm==='intro')){ ok(true,'uitleg vooraf bij een nieuw onderwerp'); await p.evaluate(()=>voorlezen()); await p.waitForTimeout(400); ok(await p.locator('.luisterbalk').count()>0,'uitleg vooraf: voorlezen met meeloopbalk'); await p.locator('#introScherm .voet button').first().click(); await p.waitForTimeout(200) }
  await p.evaluate(()=>{ stopVoorlezen(); voorlezen() }); await p.waitForTimeout(400);
  ok(await p.locator('.luisterbalk').count()>0,'opgave voorlezen: meeloopbalk zichtbaar');
  ok(await p.evaluate(()=>typeof aoedeLees==='function'&&AOEDE.url.includes('/functions/v1/stem')),'voorlezen gaat via de stem Aoede');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nInstaptoets, toetsen en voorlezen werken'); process.exit(fouten?1:0);
})();
