// Natuur & Techniek op Niveau © 2026 Op Niveau. Browsertest koppelen met de ouderomgeving en de Op Niveau-app.
// - ?koppel=CODE koppelt dit apparaat meteen (app=natuur), daarna ingelogd als gezin
// - al gekoppeld + koppellink: niet opnieuw koppelen
// - ?schil=1&test=1: gratis instaptoets als Gast (er gaat niets naar de server), knop "Alle vakken" met voortgang (vg=natuur~...)
// - schoolkaartje (?school=KU): inloggen bij het scholenplatform (school?app=natuur), voornaam blijft op het apparaat
// - winkel-app (user-agent OpNiveauApp): geen links naar prijzen, aanmelden of het ouderportaal
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/koppeltest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const STAAT={id:'G1',code:'GC',naam:'Kim',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()};
async function ctx(b,opt={}){
  const c=await b.newContext(Object.assign({viewport:{width:900,height:900}},opt.ua?{userAgent:opt.ua}:{}));
  const aanvragen=[];
  await c.addInitScript(s=>{ window.TON_ENDPOINT=''; if(s) localStorage.setItem('ntniveau-v1',JSON.stringify(s)) }, opt.staat||null);
  await c.route(/unsplash|script\.google|texttospeech/,r=>r.abort());
  await c.route(/supabase\.co/,async r=>{ const u=r.request().url(); let body={}; try{ body=JSON.parse(r.request().postData()||'{}') }catch(e){}
    aanvragen.push({u,body});
    if(body.actie==='activeer') return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,id:'L7',code:'LC',naam:'Leerling 7',klas:'groep 6',school:'De Testschool',klasnaam:'groep 6A'})});
    if(body.actie==='koppel'&&body.code==='VERL-OPEN') return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({ok:false,fout:'Deze koppelcode klopt niet of is verlopen.'})});
    if(body.actie==='koppel'&&body.code==='DEMO-CODE') return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,demo:true,id:'D1',code:'DC',naam:'Demo',klas:'groep 6',toegang:{ok:true,tot:Date.now()+864e5}})});
    if(body.actie==='koppel') return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,id:'G1',code:'GC',naam:'Kim',klas:'groep 6',toegang:{ok:true,tot:Date.now()+864e5}})});
    if(body.actie==='sync2'&&body.staat&&body.staat.school){ const s=Object.assign({},body.staat,{naam:''}); for(const k of ['code','srv','klasinst','gezin','toegang','pilot','school','eigenNaam']) delete s[k];
      return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,sv:1,staat:s})}); }
    return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,sv:1})}) });
  return {c,aanvragen};
}
(async()=>{
  const b=await chromium.launch();
  // 1. koppellink op een nieuw apparaat
  { const {c,aanvragen}=await ctx(b); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto(URL+'?koppel=abcd-efgh'); await p.waitForTimeout(1500);
    const k=aanvragen.find(a=>a.body.actie==='koppel');
    ok(!!k,'de koppellink stuurt een koppelaanvraag naar de ouderomgeving');
    ok(k&&/functions\/v1\/app\?app=natuur$/.test(k.u),'aanvraag gaat naar app=natuur');
    ok(k&&k.body.code==='ABCD-EFGH','de code uit de link wordt gebruikt (hoofdletters)');
    const s=await p.evaluate(()=>({gezin:S&&S.gezin,naam:S&&S.naam,scherm,zoek:location.search}));
    ok(s.gezin&&s.naam==='Kim','na koppelen is dit apparaat van het gezin (Kim)');
    ok(s.zoek==='','de code verdwijnt uit het adres');
    ok(!errs.length,'geen fouten in de pagina '+errs.join(' | '));
    await c.close(); }
  // 1a. schooldemo: de proefleerling krijgt de groep van het startscherm (?groep=3..8)
  for(const [g,verwacht] of [[4,'groep 4'],[11,'groep 6']]){ const {c}=await ctx(b); const p=await c.newPage();
    await p.goto(URL+'?koppel=demo-code&groep='+g); await p.waitForTimeout(1500);
    const k=await p.evaluate(()=>S&&S.klas);
    ok(k===verwacht,'democode met ?groep='+g+': proefleerling in '+verwacht+' ('+k+')');
    await c.close(); }
  // 1b. verlopen koppellink: de fout blijft op het scherm staan
  { const {c}=await ctx(b); const p=await c.newPage();
    await p.goto(URL+'?koppel=VERL-OPEN'); await p.waitForTimeout(8000);
    const u=await p.evaluate(()=>(document.getElementById('gzUitleg')||{}).textContent||'');
    ok(/klopt niet of is verlopen/.test(u)&&!/Even geduld/.test(u),'verlopen link: de fout blijft zichtbaar, geen "Even geduld" meer');
    await c.close(); }
  // 2. al gekoppeld: de link koppelt niet nog eens
  { const {c,aanvragen}=await ctx(b,{staat:Object.assign({},STAAT,{gezin:true,srv:'x'})}); const p=await c.newPage();
    await p.goto(URL+'?koppel=ABCD-EFGH'); await p.waitForTimeout(1200);
    ok(!aanvragen.some(a=>a.body.actie==='koppel'),'al gekoppeld: geen tweede koppelaanvraag');
    ok(await p.evaluate(()=>scherm)==='home','al gekoppeld: gewoon naar het dashboard');
    await c.close(); }
  // 3. startscherm op-niveau.nl/app: gratis instaptoets als Gast en knop terug met voortgang
  { const {c,aanvragen}=await ctx(b); const p=await c.newPage();
    await p.goto(URL+'?schil=1&test=1'); await p.waitForTimeout(1200);
    const s=await p.evaluate(()=>({scherm,naam:S&&S.naam,test:S&&S.opnTest}));
    ok(s.test&&s.naam==='Gast'&&s.scherm==='klasKiezen','gratis instaptoets begint als Gast met groep of klas kiezen');
    ok(!aanvragen.some(a=>a.body.actie),'de gratis instaptoets stuurt niets naar de server');
    await p.evaluate(()=>{ S.klas='groep 5'; bewaar(false); go('instapIntro') });
    await p.goto(URL).catch(()=>{}); await p.waitForTimeout(900);
    const vp=await p.evaluate(()=>typeof scherm!=='undefined'?scherm:'').catch(()=>'');
    ok(vp!=='welkom'&&vp!=='instapIntro','in de app (startscherm) geen voorpagina met prijzen: terug naar alle vakken');
    await p.goto(URL+'?schil=0'); await p.waitForTimeout(900);
    ok(await p.evaluate(()=>scherm==='welkom'&&!sessionStorage.getItem('opn-schil')),'Meer over (?schil=0): gewone voorpagina, startscherm-stand gewist');
    await p.goto(URL+'?schil=1&test=1'); await p.waitForTimeout(900);
    ok(await p.evaluate(()=>scherm)==='klasKiezen','opnieuw naar de instaptoets: begint weer met groep of klas kiezen');
    await c.close(); }
  { const {c}=await ctx(b,{staat:Object.assign({},STAAT)}); const p=await c.newPage();
    await p.goto(URL+'?schil=1'); await p.waitForTimeout(1200);
    const h=await p.evaluate(()=>{ const a=document.getElementById('opnAlle'); return a&&!a.hidden?a.getAttribute('href'):'' });
    ok(/^https:\/\/op-niveau\.nl\/app\/\?vg=natuur~4~\d+~\d+(\.\d+){5}~\d+~\d+$/.test(h),'knop Alle vakken met voortgang (vg=natuur~niveau~procent~6 domeinen~herhalen~antwoorden): '+h);
    ok(await p.evaluate(()=>nivNaam(5)==='Groep 6 (verder)'&&nivNaam(9)==='Klas 1'&&document.body.innerText.includes('Kim · Groep 6')),'het kind ziet groep of klas, net als startscherm en ouderportaal');
    await c.close(); }
  // 3b. demo: begint met groep kiezen, en bij opnieuw openen weer de voorpagina
  { const {c}=await ctx(b); const p=await c.newPage();
    await p.goto(URL); await p.waitForTimeout(800); await p.evaluate(()=>demoStart()); await p.waitForTimeout(300);
    ok(await p.evaluate(()=>scherm)==='klasKiezen','Probeer de demo: eerst groep of klas kiezen');
    await p.evaluate(()=>{ S.klas='groep 5'; bewaar(false); go('instapIntro') });
    await p.goto(URL); await p.waitForTimeout(900);
    ok(await p.evaluate(()=>scherm)==='welkom','demo opnieuw openen: de voorpagina, niet het toetsscherm');
    ok(await p.evaluate(()=>!localStorage.getItem(KEY)),'demo laat niets achter op het apparaat');
    await c.close(); }
  // 4. schoolkaartje
  { const {c,aanvragen}=await ctx(b); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto(URL+'?school=KU'); await p.waitForTimeout(1000);
    ok(await p.evaluate(()=>!!document.getElementById('sCode')),'?school=KU toont het inlogveld voor het kaartje');
    await p.fill('#sCode','ABCDE-FGHJK'); await p.click('#sStart'); await p.waitForTimeout(1200);
    const a=aanvragen.find(x=>x.body.actie==='activeer');
    ok(a&&/functions\/v1\/school\?app=natuur$/.test(a.u),'inloggen gaat naar het scholenplatform met app=natuur');
    const s=await p.evaluate(()=>({school:S&&S.school,naam:S&&S.naam}));
    ok(s.school&&s.school.naam==='De Testschool'&&s.naam==='Leerling 7','ingelogd met schoolaccount (alleen een nummer, geen naam van de server)');
    await p.evaluate(()=>go('account')); 
    ok(await p.evaluate(()=>!!document.getElementById('sNaam')),'account toont de school en een eigen voornaam op dit apparaat');
    await p.fill('#sNaam','Sam'); await p.evaluate(()=>schoolEigenNaam()); await p.waitForTimeout(300);
    const st=await p.evaluate(()=>({naam:S.naam,uit:JSON.stringify(Object.assign({},S,{naam:'',eigenNaam:''}))}));
    ok(st.naam==='Sam','eigen voornaam staat op dit apparaat');
    aanvragen.length=0; await p.evaluate(()=>sync(true)); for(let i=0;i<50&&!aanvragen.some(x=>x.body.actie==='sync2');i++) await p.waitForTimeout(100);
    const sy=aanvragen.filter(x=>x.body.actie==='sync2').map(x=>JSON.stringify(x.body));
    ok(sy.length&&sy.every(x=>!x.includes('Sam')),'de voornaam gaat niet mee naar de server');
    const na=await p.evaluate(()=>({naam:S.naam,school:!!S.school,opgeslagen:JSON.parse(localStorage.getItem(KEY)).eigenNaam}));
    ok(na.naam==='Sam'&&na.school&&na.opgeslagen==='Sam','na het opslaan blijven school en voornaam op het apparaat staan');
    ok(!errs.length,'geen fouten in de pagina '+errs.join(' | '));
    await c.close(); }
  // 5. winkel-app: geen prijzen of aanmelden
  { const {c}=await ctx(b,{ua:'Mozilla/5.0 (iPad) OpNiveauApp',staat:Object.assign({},STAAT,{gezin:true,srv:'x'})}); const p=await c.newPage();
    await p.goto(URL); await p.waitForTimeout(1200);
    const zicht=await p.evaluate(()=>[...document.querySelectorAll('a[href]')].filter(l=>/prijzen|account\.html|aanmelden|kopen/.test(l.getAttribute('href'))&&l.offsetParent!==null).map(l=>l.getAttribute('href')));
    ok(!zicht.length,'winkel-app: geen zichtbare links naar prijzen, aanmelden of het ouderportaal '+zicht.join(' '));
    ok(await p.evaluate(()=>!!document.getElementById('opnAlle')),'winkel-app: knop Alle vakken');
    await c.close(); }
  await b.close();
  console.log(fouten?fouten+' fout(en)':'alles goed'); process.exit(fouten?1:0);
})();
