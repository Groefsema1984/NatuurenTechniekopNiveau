// Natuur & Techniek op Niveau © 2026 Op Niveau. Browsertest "Leg het uit": zelf uitleggen en daarna jezelf nakijken.
// - minstens 30 verschijnselen, elk domein minstens 4, elk met 2 tot 4 kernpunten; band past bij het niveau
// - te korte uitleg: eerst een aanmoediging; daarna kernpunten aanvinken en de uitleg zien
// - anoniem door ontwerp: de getypte tekst wordt nergens bewaard (niet in localStorage, niet in de voortgang)
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/leguittest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{
    const u={}; u.n=LEGUIT.length; u.ids=new Set(LEGUIT.map(x=>x.id)).size===LEGUIT.length;
    u.perDom=DOMEINEN.every(d=>LEGUIT.filter(x=>x.dom===d.id).length>=4);
    u.kern=LEGUIT.every(x=>x.kern.length>=2&&x.kern.length<=4&&x.kern.every(z=>z.length>=15)&&/\?$/.test(x.vraag)&&x.b>=2&&x.b<=4);
    go('home'); u.knop=/Leg het uit/.test(document.body.textContent);
    go('leguit'); u.lijst=document.querySelectorAll('.begriprij').length; u.alleenBand=lgBeschikbaar().every(x=>x.b<=2);
    go('leguit',{id:'kaars'}); const t=document.querySelector('#lgTekst');
    t.value='Het gaat uit'; lgCheck('kaars'); u.kort=/Schrijf eerst een paar zinnen/.test(document.body.textContent)&&!!document.querySelector('#lgKnop');
    t.value='GEHEIMETEKST het vuur heeft zuurstof nodig en onder het glas raakt die op'; lgCheck('kaars');
    u.vinkjes=document.querySelectorAll('.lgVink').length; u.leesbaar=t.readOnly&&t.value.startsWith('GEHEIMETEKST');
    document.querySelectorAll('.lgVink')[0].click(); document.querySelectorAll('.lgVink')[1].click(); lgKlaar('kaars');
    u.oordeel=/Goed bezig: 2 van 3 kernpunten/.test(document.body.textContent)&&/Zo kun je het uitleggen:/.test(document.body.textContent);
    u.opslag=Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('GEHEIMETEKST'));
    go('leguit',{id:'onweer'}); lgCheck('onweer',1); u.hardop=document.querySelectorAll('.lgVink').length===3;
    document.querySelectorAll('.lgVink').forEach(x=>x.click()); lgKlaar('onweer'); u.alles=/Sterk! Alle kernpunten/.test(document.body.textContent);
    S.niv=10; go('leguit'); u.vo=document.querySelectorAll('.begriprij').length;
    return u;
  });
  ok(r.n>=30&&r.ids,'minstens 30 verschijnselen, elk met een eigen id ('+r.n+')');
  ok(r.perDom,'elk domein minstens 4 verschijnselen');
  ok(r.kern,'elk verschijnsel: een vraag, 2 tot 4 kernpunten, band 2 tot 4');
  ok(r.knop,'knop Leg het uit op het dashboard (vanaf groep 5)');
  ok(r.alleenBand&&r.lijst>=10,'groep 6 ziet alleen verschijnselen van zijn band ('+r.lijst+')');
  ok(r.kort,'te korte uitleg: eerst een aanmoediging');
  ok(r.vinkjes===3&&r.leesbaar,'na nakijken: kernpunten om aan te vinken, eigen tekst blijft zichtbaar');
  ok(r.oordeel,'oordeel past bij het aantal kernpunten en de uitleg verschijnt');
  ok(!r.opslag,'getypte tekst wordt nergens bewaard');
  ok(r.hardop&&r.alles,'hardop uitleggen kan ook; alles aangevinkt geeft een compliment');
  ok(r.vo===r.n,'klas 1 tot en met 3 ziet alle verschijnselen');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout(en)`:'Leg het uit werkt'); process.exit(fouten?1:0);
})();
