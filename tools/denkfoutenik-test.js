// Natuur & Techniek op Niveau © 2026 Op Niveau. Browsertest "Jouw denkfouten": kiest een leerling een bekende denkfout, dan
// staat die op de foutenbank-pagina met de weerlegging en een passend proefje; na 2 keer goed is hij overwonnen.
// Alles staat alleen op het apparaat (eigen sleutel), niet in de voortgang die naar de server gaat.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/denkfoutenik-test.js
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
    // zoek een meerkeuzeopgave met de denkfout 'drijven' als foute keuze
    let it=null; for(const l of LDS){ if(!l.opties) continue; for(let s=1;s<40&&!it;s++){ const x=maakItem(l.id,{trede:3,vorm:'mc',seed:s,bron:'oefen'}); if(x.opties&&x.opties.some(o=>o.tag==='drijven')) it=x } if(it) break }
    if(!it) return {geen:true};
    startOefen({modus:'slim'}); const fout=it.opties.find(o=>o.tag==='drijven');
    const kies=(goed)=>{ toonItem(it); const o=goed?it.opties.find(o=>o.goed):fout; toonFeedback(it,{goed,zeker:false,gegeven:o.t,juist:'',fb:o.fb,mis:goed?'':o.tag}) };
    kies(false); kies(false);
    go('fouten'); const t1=document.body.textContent, knop=!!document.querySelector('#denkfoutenkaart button[onclick*="drijf"]');
    const inS=JSON.stringify(S).includes('drijven')&&/"df"/.test(JSON.stringify(S)), inOpslag=/denkfout|"drijven"/.test(localStorage.getItem('ntniveau-v1')||'');
    const eigen=JSON.parse(localStorage.getItem('ntniveau-denkfouten')||'{}');
    const oefKnop=!!document.querySelector('#denkfoutenkaart button[onclick*="startDenkfout(\'drijven\')"]');
    // "Oefen deze denkfout": korte ronde met alleen vragen waarin deze denkfout als keuze staat, niet boven het eigen niveau
    introNodig=()=>false;   // uitleg vooraf overslaan, anders staat Q nog op de vorige vraag
    startDenkfout('drijven'); const r1={n:SES.n,titel:SES.titel,soort:SES.soort,eerste:Q&&Q.it&&Q.it.opties.some(o=>o.tag==='drijven')};
    const its=[Q.it]; for(let i=1;i<SES.n;i++){ SES.res.push(true); SES.i++; volgendeItem(); its.push(Q.it) }
    r1.allemaal=its.every(x=>x&&x.opties.some(o=>o.tag==='drijven')); r1.uniek=new Set(its.map(x=>x.vraag)).size===its.length; r1.niveau=its.every(x=>x.niv<=S.niv);
    SES.res.push(true); SES.i++; volgendeItem(); r1.einde=/van de/.test(document.body.textContent);
    startOefen(SES.ctx); r1.opnieuw=SES.ctx.modus==='denkfout'&&SES.n===r1.n; go('fouten');
    // dekking: elke denkfout heeft vanaf groep 5 (band 2) en groep 7 (band 3) minstens 3 vragen voor deze ronde
    const tekort=[]; for(const id in DENKFOUTEN) for(const niv of [3,6]){ const oud=S.niv; S.niv=niv; const n=dfVragen(id).length; S.niv=oud;
      if(n<3&&!(niv===3&&['ruimtezweven','ozongat'].includes(id))) tekort.push(id+'@'+niv+':'+n) }
    kies(true); kies(true); go('fouten'); const t2=document.body.textContent;
    const naam=DENKFOUTEN.drijven.naam;
    return {t1:t1.includes('Jouw denkfouten')&&t1.includes(naam)&&/2 keer gekozen/.test(t1),knop,inS,inOpslag,eigen:eigen.T1&&eigen.T1.drijven&&eigen.T1.drijven.n===2,
      t2:/Overwonnen \(1\)|Leg uit hoe het echt zit/.test(t2)&&/daarna 2 keer goed/.test(t2),oefKnop,r1,tekort};
  });
  if(r.geen){ ok(false,'geen opgave met denkfout drijven gevonden') } else {
  ok(r.t1,'na 2 keer dezelfde denkfout: kaart "Jouw denkfouten" op de foutenbank-pagina');
  ok(r.knop,'met een knop naar het passende proefje');
  ok(r.eigen,'staat in de eigen sleutel op het apparaat');
  ok(!r.inS&&!r.inOpslag,'niet in de voortgang die naar de server gaat');
  ok(r.oefKnop,'knop "Oefen deze denkfout" op de kaart');
  ok(r.r1.n===3&&r.r1.soort==='oefen'&&/denkfout/i.test(r.r1.titel)&&r.r1.eerste,'de knop start een ronde van 3 vragen ('+r.r1.n+')');
  ok(r.r1.allemaal&&r.r1.uniek,'alle vragen hebben deze denkfout als keuze, geen dubbele');
  ok(r.r1.niveau,'geen vragen boven het eigen niveau');
  ok(r.r1.einde&&r.r1.opnieuw,'ronde eindigt netjes en "Nog een ronde" oefent dezelfde denkfout');
  ok(!r.tekort.length,'elke denkfout heeft vanaf groep 5 minstens 3 vragen'+(r.tekort.length?': '+r.tekort.join(', '):''));
  ok(r.t2,'na 2 keer goed: overwonnen'); }
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); console.log(fouten?`${fouten} fout(en)`:'Jouw denkfouten werkt'); process.exit(fouten?1:0);
})();
