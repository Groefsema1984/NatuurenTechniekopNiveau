// Natuur & Techniek op Niveau © 2026 Op Niveau. Test "Ontwerpen in stappen" (ronde 25, src/ontwerp.js).
// - elke opdracht doorloopt de zes stappen van de ontwerpcyclus, met per stap één vraag
// - vormen wisselen: nooit drie keuzevragen (mc of meer) achter elkaar; mc heeft precies één goed antwoord en uitleg bij elke foute keuze
// - fout geeft uitleg en opnieuw proberen, goed geeft "Volgende stap"; volgorde nakijken; niets bewaard
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/ontwerptest.js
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
    u.vorm=ONTWERPEN.every(x=>x.vragen.length===OW_STAPPEN.length&&x.b>=2&&x.b<=4&&x.opdracht&&x.spullen);
    u.geenDrie=ONTWERPEN.every(x=>{ const k=x.vragen.map(q=>q.vorm!=='volg'); for(let i=2;i<k.length;i++) if(k[i]&&k[i-1]&&k[i-2]) return false; return true });
    u.mc=ONTWERPEN.every(x=>x.vragen.filter(q=>q.vorm==='mc').every(q=>q.o.filter(o=>o[1]===1).length===1&&q.o.filter(o=>o[1]!==1).every(o=>o[2])));
    u.meer=ONTWERPEN.every(x=>x.vragen.filter(q=>q.vorm==='meer').every(q=>q.o.some(o=>o[1]===1)&&q.o.some(o=>o[1]!==1)&&q.o.every(o=>o[2])));
    u.uniek=new Set(ONTWERPEN.map(x=>x.id)).size===ONTWERPEN.length;
    go('home'); u.knop=[...document.querySelectorAll('button')].some(x=>/Ontwerpen/.test(x.textContent));
    go('ontwerp'); u.lijst=document.querySelectorAll('.begriprij').length; u.alleenBand=owBeschikbaar().every(x=>x.b<=2);
    // brug doorlopen: eerst fout, dan goed
    go('ontwerp',{id:'brug'}); const q0=ONTWERPEN[0].vragen[0];
    owKies(q0.o.findIndex(o=>o[1]!==1)); u.foutUitleg=/Nog niet/.test(document.querySelector('#owFb').textContent)&&!OW.af;
    owKies(q0.o.findIndex(o=>o[1]===1)); u.goed=OW.af&&/Volgende stap/.test(document.querySelector('#owFb').textContent);
    owVolgende(); u.stap2=/Stap 2 van 6/.test(document.body.textContent);
    const q1=ONTWERPEN[0].vragen[1]; q1.o.forEach((o,i)=>{ if(o[1]===1&&i!==0) owKies(i) }); owCheck(); u.meerMist=/Je mist er nog een/.test(document.querySelector('#owFb').textContent);
    owKies(0); owCheck(); u.meerGoed=OW.af;
    owVolgende(); owVolg(0); owVolg(1); owVolg(2); owVolgende();
    // volgorde: eerst fout, dan goed
    owVolg(2); owVolg(1); owVolg(0); u.volgFout=/volgorde klopt nog niet/.test(document.querySelector('#owFb').textContent)&&OW.volg.gekozen.length===0;
    owVolg(0); owVolg(1); owVolg(2); u.volgGoed=OW.af;
    owVolgende(); const q4=ONTWERPEN[0].vragen[4]; owKies(q4.o.findIndex(o=>o[1]===1)); owVolgende();
    const q5=ONTWERPEN[0].vragen[5]; q5.o.forEach((o,i)=>{ if(o[1]===1) owKies(i) }); owCheck(); owVolgende();
    u.klaar=/hele ontwerpcyclus doorlopen/.test(document.body.textContent);
    u.voorlees=typeof owVoorleestekst==='function';
    go('ontwerp',{id:'ei',print:1}); const pb=document.querySelector('.owprintblad'); u.print=!!pb&&pb.querySelectorAll('.owprintstap').length===6&&pb.querySelectorAll('.owschetsen div').length===3&&!!pb.querySelector('.pjprinttabel')&&!/naam:|€|https?:|www\./i.test(pb.textContent)&&!pb.querySelector('a,input,textarea');
    u.aantalInVraag=ONTWERPEN.every(x=>x.vragen.filter(q=>q.vorm==='meer').every(q=>q.v.includes('Kies er '+q.o.filter(o=>o[1]===1).length+'.')));
    go('ontwerp',{id:'kas',opnieuw:1}); OW.s=1; go('ontwerp',{id:'kas'}); const kijk=()=>[...document.querySelectorAll('#owVraag .knop')].find(k=>/Kijk na/.test(k.textContent));
    owKies(0); u.capDicht=!!kijk()&&kijk().disabled; [1,2,3].forEach(owKies); u.cap=OW.k.length===2&&!kijk().disabled;
    S.niv=10; go('ontwerp'); u.vo=document.querySelectorAll('.begriprij').length; u.aantal=ONTWERPEN.length;
    u.opslag=JSON.stringify(localStorage)===voor||!/"OW"|ontwerp/.test(JSON.stringify(localStorage));
    return u;
  });
  ok(r.vorm&&r.uniek,'elke opdracht heeft zes stappen met één vraag, opdracht en spullen');
  ok(r.geenDrie,'nooit drie keuzevragen achter elkaar');
  ok(r.mc&&r.meer,'meerkeuze: één goed antwoord en uitleg bij elke foute keuze; meer: uitleg bij elke keuze');
  ok(r.knop,'knop Ontwerpen op het dashboard');
  ok(r.lijst>=2&&r.alleenBand,'groep 6 ziet alleen opdrachten van zijn band ('+r.lijst+')');
  ok(r.foutUitleg&&r.goed&&r.stap2,'fout: uitleg en opnieuw; goed: volgende stap');
  ok(r.meerMist&&r.meerGoed,'kies alle goede: melding bij een gemiste, goed als de set klopt');
  ok(r.volgFout&&r.volgGoed,'volgorde: fout begint opnieuw, goed gaat door');
  ok(r.klaar,'na zes stappen: hele cyclus doorlopen');
  ok(r.aantalInVraag,'meer: het aantal staat in de vraag (Kies er 2.)');
  ok(r.cap&&r.capDicht,'meer: niet meer aan te klikken dan gevraagd, nakijken pas bij dat aantal');
  ok(r.vo===r.aantal&&r.aantal>=12,'klas 1 tot en met 3 ziet alle opdrachten ('+r.vo+')');
  ok(r.print,'printbaar werkblad: zes stappen, drie schetsvakken, testtabel, geen naam, prijs of link');
  ok(r.opslag,'niets bewaard');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); if(fouten){ console.log(fouten+' fout(en)'); process.exit(1) } console.log('Ontwerpen werkt');
})();
