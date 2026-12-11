// Natuur & Techniek op Niveau © 2026 Op Niveau. Controle "Lees en ontdek" (src/leesontdek-teksten.js + src/leesontdek.js).
// Inhoud: dezelfde eisen als Begrijpend Lezen (doorsturen-op-niveau tools/bl-controle.js), zodat BL de teksten kan gebruiken:
// leesbaarheid per niveau (tools/bl-leesbaar.js), bekende deelvaardigheden en denkfouten, één goed antwoord, bewijszinnen en
// klikplekken die bestaan, kritisch pas vanaf niveau 5, elke tekst een klikvraag, nooit drie keuzevragen achter elkaar,
// een samenvatting in één zin, en het goede antwoord niet opvallend het langst.
// Browser: lezen, antwoorden, klikken in de tekst, uitkomst; niets bewaard.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/leesontdektest.js
const path=require('path');
const {LO_TEKSTEN}=require(path.join(__dirname,'..','src','leesontdek-teksten.js'));
const {NORM,maat}=require(path.join(__dirname,'bl-leesbaar.js'));
const VH=['woord','verwijzen','signaal','structuur','infereren','bewaken','kritisch'];
const FOUT=['eigen','deel','letterlijk','verwijs','signaal','omgekeerd','structuur','verkeerdeplek','kritisch'];
const STRUCT=['opsomming','tijd','oorzaak','probleem','vergelijking','betoog'];
const SUBS={M:['lichaam','zintuig','gezond'],D:['dier','plant','samen'],S:['eigen','fase','reactie'],K:['kracht','licht','energie'],A:['weer','aarde','heelal'],T:['onderzoek','ontwerp','techniek']};
const normWoord=s=>String(s||'').toLowerCase().replace(/[’']/g,'’').replace(/[^a-zà-ÿ’0-9-]/g,'');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } };
const ids=new Set(); let lang=0, mcs=0;
for(const t of LO_TEKSTEN){ const w=t.id;
  ok(!ids.has(w),w+': dubbel id'); ids.add(w);
  ok(SUBS[t.dom]&&SUBS[t.dom].includes(t.sub),w+': dom/sub bestaat niet');
  ok(t.niv>=1&&t.niv<=9,w+': leesniveau 1 tot en met 9 (groep 3 tot en met klas 3)'); ok(t.niv>2||(t.beeld&&!/\p{L}/u.test(t.beeld)),w+': Kijk en ontdek (groep 3-4) heeft een plaatje zonder woorden');
  ok(STRUCT.includes(t.struct),w+': struct onbekend');
  ok(t.sam&&t.sam.split(/\s+/).length<=32&&(t.sam.match(/[.?!](\s|$)/g)||[]).length===1,w+': samenvatting in één zin van hoogstens 32 woorden');
  const m=maat(t), N=NORM[t.niv];
  ok(m.zl<=N.zl*1.15,`${w}: zinslengte ${m.zl} te lang (max ${N.zl})`);
  ok(m.lix<=N.lix[1]*1.15,`${w}: LIX ${m.lix} te moeilijk (max ${N.lix[1]})`);
  // Kijk en ontdek (groep 3-4): geen marge, zinslengte en LIX binnen de BL-norm van dat leesniveau
  if(t.niv<=2){ ok(m.zl<=N.zl,`${w}: Kijk en ontdek zinslengte ${m.zl} boven de norm ${N.zl}`); ok(m.lix<=N.lix[1],`${w}: Kijk en ontdek LIX ${m.lix} boven de norm ${N.lix[1]}`) }
  ok(m.n>=N.w[0]*0.75&&m.n<=N.w[1]*1.25,`${w}: ${m.n} woorden past niet bij niveau ${t.niv}`);
  const plek=p=>Array.isArray(p)&&t.al[p[0]]&&t.al[p[0]][p[1]]!=null;
  t.vragen.forEach((q,i)=>{ const v=`${w} vraag ${i+1}`;
    ok(VH.includes(q.vh),v+': onbekende deelvaardigheid'); ok(q.vh!=='kritisch'||t.niv>=5,v+': kritisch pas vanaf groep 7');
    ok(q.v&&q.hint&&q.uitleg,v+': vraag, hint of uitleg ontbreekt');
    if(q.vorm==='volg'){ ok(t.niv<=2,v+': volgorde-plaatjes alleen in Kijk en ontdek'); ok(q.o.length>=3&&q.o.every(o=>[...new Intl.Segmenter().segment(o.t)].length===1&&!/\p{L}/u.test(o.t)),v+': minstens 3 plaatjes, elk één emoji zonder woord'); ok(q.v&&q.hint&&q.uitleg,v+': vraag, hint of uitleg ontbreekt'); return }
    if(q.plaatje){ ok(t.niv<=2,v+': plaatjesvraag alleen in Kijk en ontdek'); ok(q.zin&&t.al.flat().includes(q.zin),v+': de zin staat letterlijk in de tekst');
      ok(q.o.every(o=>[...new Intl.Segmenter().segment(o.t)].length===1&&!/\p{L}/u.test(o.t)),v+': elk plaatje is één emoji zonder woord') }
    if(q.vorm==='mc'){ mcs++; const g=q.o.filter(o=>o.ok); ok(g.length===1,v+': precies één goed antwoord');
      q.o.filter(o=>!o.ok).forEach(o=>ok(FOUT.includes(o.f),v+': foute optie zonder denkfout: '+o.t));
      ok(new Set(q.o.map(o=>o.t)).size===q.o.length,v+': dubbele opties'); if(q.bw) ok(plek(q.bw),v+': bewijszin bestaat niet');
      const L=q.o.map(o=>o.t.length), gL=g[0]?g[0].t.length:0, fM=Math.max(...q.o.filter(o=>!o.ok).map(o=>o.t.length)); if(gL>=1.25*fM) lang++ }
    else if(q.vorm==='wn'){ ok(['waar','niet','staat'].includes(q.ok),v+': wn-antwoord onbekend'); ok(q.ok==='staat'||plek(q.bw),v+': bewijszin ontbreekt of bestaat niet') }
    else if(q.vorm==='klik'){ ok(['zin','woord'].includes(q.doel),v+': doel zin of woord'); ok((q.ok||[]).length>=1,v+': geen klikplek');
      (q.ok||[]).forEach(o=>{ ok(plek(o),v+': klikplek bestaat niet'); if(plek(o)&&q.doel==='woord') ok(t.al[o[0]][o[1]].split(/\s+/).map(normWoord).includes(normWoord(o[2])),v+': woord "'+o[2]+'" staat niet in die zin');
        if(q.al!=null) ok(o[0]===q.al,v+': klikplek ligt buiten alinea '+q.al) }) }
    else ok(false,v+': onbekende vorm '+q.vorm);
  });
  const vs=t.vragen.map(q=>q.vorm), keuze=x=>x==='mc'||x==='wn';
  for(let i=2;i<vs.length;i++) ok(!(keuze(vs[i])&&keuze(vs[i-1])&&keuze(vs[i-2])),w+': drie keuzevragen achter elkaar');
  ok(vs.includes('klik'),w+': geen klikvraag'); ok(t.vragen.length>=(t.niv<=2?3:5),w+': minstens '+(t.niv<=2?3:5)+' vragen'); ok(t.niv>1||t.vragen.every(q=>q.ok!=='staat'),w+': groep 3 krijgt geen "staat er niet"');
}
ok(new Set(LO_TEKSTEN.map(t=>t.dom)).size===6,'elk domein heeft een tekst'); ok(LO_TEKSTEN.filter(t=>t.niv===1).length>=6&&LO_TEKSTEN.filter(t=>t.niv===2).length>=6&&new Set(LO_TEKSTEN.filter(t=>t.niv<=2).map(t=>t.dom)).size===6,'Kijk en ontdek: minstens 6 teksten voor groep 3 en 6 voor groep 4, elk domein');
ok(lang/mcs<=0.15,`goede antwoord te vaak duidelijk het langst (${lang} van ${mcs})`);
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{ const u={}; const voor=JSON.stringify(localStorage);
    go('home'); u.knop=/Lees en ontdek/.test(document.body.textContent);
    go('leesontdek'); u.lijst=document.querySelectorAll('.begriprij').length; u.passend=loBeschikbaar().every(t=>t.niv<=4);
    loStart('nt-skelet'); u.tekst=/Wat je skelet allemaal doet/.test(document.body.textContent);
    // voorlezen: altijd twee knoppen (tekst, vraag met keuzes), net als Begrijpend Lezen
    const gelezen=[]; const echt=aoedeLees; aoedeLees=(st)=>{ gelezen.push(st.map(x=>x.t).join(' ')) };
    u.leesKnoppen=/Lees de tekst voor/.test(document.body.textContent)&&/Lees de vraag voor/.test(document.body.textContent);
    loLeesTekst(); loLeesVraag(); aoedeLees=echt;
    u.leesTekst=/^Wat je skelet allemaal doet\./.test(gelezen[0]||'')&&LO.t.al.every(al=>al.every(z=>gelezen[0].includes(z)));
    u.leesVraag=LO.t.vragen[0].o.every(o=>(gelezen[1]||'').includes(o.t))&&(gelezen[1]||'').includes(LO.t.vragen[0].v);
    // vraag 1 mc: goed antwoord kiezen
    const q1=LO.t.vragen[0]; const goedIdx=q1.o.findIndex(o=>o.ok); loMc(goedIdx); u.v1=/Goed!/.test($('#loVraag').textContent); loVolgende();
    // vraag 2 klik woord: eerst fout woord
    const knoppen=[...document.querySelectorAll('#loTekst .lowoord')]; u.woordknoppen=knoppen.length>5;
    knoppen.find(k=>k.textContent==='ruggengraat').click(); u.v2fout=/Nog niet/.test($('#loVraag').textContent)&&!!document.querySelector('.lolicht'); loVolgende();
    loWn('niet'); u.v3=/Goed!/.test($('#loVraag').textContent); loVolgende();
    const zin=[...document.querySelectorAll('#loTekst .loklik')].find(k=>/korter wordt/.test(k.textContent)); zin.click(); u.v4=/Goed!/.test($('#loVraag').textContent); loVolgende();
    loMc(LO.t.vragen[4].o.findIndex(o=>o.ok)); loVolgende();
    u.eind=/4 van de 5/.test($('#loVraag').textContent)&&/In één zin:/.test($('#loVraag').textContent);
    u.woorden=loWoorden(LO.t).length>=1&&loWoorden(LO.t).every(w=>BEGRIPPEN[w])&&/Woorden uit deze tekst/.test($('#loVraag').textContent); u.woordenAlle=LO_TEKSTEN.filter(t=>t.niv>=3&&loWoorden(t).length).length;
    const na=JSON.parse(JSON.stringify(localStorage)); const gel=na['ntniveau-gelezen']; delete na['ntniveau-gelezen'];
    // de wachtrij voor de server mag alleen anonieme item-events van Lees en ontdek bevatten (itemanalyse, zelfde mechanisme als oefenvragen)
    const ob=JSON.parse(na[OUTBOX]||'[]'), obVoor=JSON.parse(JSON.parse(voor)[OUTBOX]||'[]'); delete na[OUTBOX]; const v2=JSON.parse(voor); delete v2[OUTBOX];
    const nieuw=ob.slice(obVoor.length); u.itemsAnoniem=nieuw.length===5&&nieuw.every(e=>e.t==='item'&&/^lo:nt-skelet:\d$/.test(e.vc)&&!('naam' in e));
    u.niets=JSON.stringify(na)===JSON.stringify(v2)&&gel==='["nt-skelet"]'&&u.itemsAnoniem;
    go('leesontdek'); u.vinkje=[...document.querySelectorAll('.begriprij')].some(b=>/✅ Wat je skelet/.test(b.textContent))&&/1 van de/.test(document.body.textContent);
    // Weet je het nog? alleen op een herhaalmoment, alleen voor een gelezen tekst van hetzelfde onderdeel, één keer, niets bewaard
    const voorW=JSON.stringify(localStorage);
    u.wjGeen=loWeetJeHetNog({bron:'oefen',dom:'M',sub:'lichaam'})===''&&loWeetJeHetNog({bron:'onderhoud',dom:'K',sub:'licht'})==='';
    document.body.insertAdjacentHTML('beforeend','<div id="qfb"></div>');
    const h=loWeetJeHetNog({bron:'onderhoud',dom:'M',sub:'lichaam'}); $('#qfb').innerHTML=h;
    u.wjVraag=/Weet je het nog\?/.test(h)&&/Wat je skelet/.test(h)&&!!document.querySelector('#loWjhn .loknop');
    const mbOud=markeerBegrippen; let mbUit=0; markeerBegrippen=(el,...a)=>{ if(el&&el.id==='loWjhnUit') mbUit++; return mbOud(el,...a) }; document.querySelector('#loWjhn .loknop').click(); markeerBegrippen=mbOud; u.wjUitleg=/Goed onthouden|Bijna/.test($('#loWjhnUit').textContent);
    u.wjBegrip=mbUit; u.wjKnopBegrip=!!document.querySelector('#loWjhn button .begrip');
    u.wjEenmaal=loWeetJeHetNog({bron:'onderhoud',dom:'M',sub:'lichaam'})==='';
    u.wjNiets=JSON.stringify(localStorage)===voorW; $('#qfb').remove();
    // begrippen uit begrippen.json aantikbaar in de tekst, nooit het woord waar een woordvraag over gaat
    LO=null; loStart('nt-energie'); const bg=document.querySelectorAll('#loTekst .begrip'); u.begrip=bg.length>=1&&bg.length<=4;
    if(bg[0]){ bg[0].click(); u.begripKaart=!!document.querySelector('.begripkaart'); sluitBegrip() }
    u.begripVerklapt=[];
    for(const t of LO_TEKSTEN) t.vragen.forEach((q,i)=>{ if(q.vh!=='woord') return; LO={t,i,goed:0,antw:null}; go('leesontdek',{id:t.id}); loBegrippen();
      const vr=(q.v+' '+(q.o||[]).map(o=>o.t).join(' ')).toLowerCase();
      document.querySelectorAll('#loTekst .begrip').forEach(k=>{ if(vr.includes(k.dataset.b.toLowerCase())) u.begripVerklapt.push(t.id+' '+k.dataset.b) }) });
    // van lezen naar doen: knop naar een proefje dat bij de tekst past, alleen als het bij de band past
    u.proefBestaat=LO_TEKSTEN.filter(t=>t.proef).every(t=>PROEFJES.some(p=>p.id===t.proef))&&LO_TEKSTEN.filter(t=>t.proef).length>=12;
    u.proefKnop=/Probeer het zelf: Een regenmeter maken/.test(loProefKnop(LO_TEKSTEN.find(t=>t.id==='nt-wind')))&&loProefKnop(LO_TEKSTEN.find(t=>t.id==='nt-oor'))==='';
    // plaatje aanwijzen (groep 3): zin wordt voorgelezen, plaatjes niet; plek van het goede plaatje wisselt
    { const t=LO_TEKSTEN.find(x=>x.id==='nt-rups'); const qi=t.vragen.findIndex(q=>q.plaatje); const plek=new Set(); let labels=true;
      for(let k=0;k<30;k++){ LO={t,i:qi,goed:0,antw:null}; go('leesontdek',{id:t.id}); const kn=[...document.querySelectorAll('#loVraag .lobeeldknop')];
        labels=labels&&kn.length===3&&kn.every((b,n)=>b.getAttribute('aria-label')==='Plaatje '+(n+1)); plek.add(kn.findIndex(b=>b.textContent==='🦋')) }
      const z=[]; const e3=aoedeLees; aoedeLees=st=>z.push(st.map(x=>x.t).join(' ')); loLeesVraag(); aoedeLees=e3;
      u.plaatje=labels&&plek.size>=2&&(z[0]||'').includes(t.vragen[qi].zin)&&!/\p{Extended_Pictographic}/u.test(z[0]||'');
      loMc(t.vragen[qi].o.findIndex(o=>o.ok)); u.plaatjeGoed=/Goed!/.test($('#loVraag').textContent); u.plaatjeWjhn=t.vragen.filter(q=>q.plaatje).length===1; }
    // bij Natuur buiten: tekst over het gebied, knop vanuit het gebied en terug naar het gebied
    { const mg=LO_TEKSTEN.filter(t=>t.gebied); u.gebiedTeksten=mg.length>=6&&mg.every(t=>GEBIEDEN[t.gebied]);
      LO=null; buitenKies('biesbosch',2); u.gebiedKnop=/Lees eerst: De bever is terug/.test(document.body.textContent)&&!/Een bever in de Biesbosch/.test(document.body.textContent); buitenKies('biesbosch',1); u.gebiedKnop=u.gebiedKnop&&/Kijk eerst: Een bever in de Biesbosch/.test(document.body.textContent); u.gebiedJong=LO_TEKSTEN.filter(t=>t.gebied&&t.niv<=2).length>=3; BUITEN.b=0;
      const tb=LO_TEKSTEN.find(t=>t.id==='nt-bever'); LO={t:tb,i:tb.vragen.length,goed:0,antw:null}; go('leesontdek',{id:'nt-bever'}); u.terugGebied=/Ga naar Hollandse Biesbosch/.test($('#loVraag').textContent);
      // van lezen naar doen: elke Kijk en ontdek-tekst bij een gebied heeft een opdracht die in dat gebied bestaat; de knop opent die opdracht
      // groep 3-4: alleen begrippen met uitleg op niveau 1-2 (polder = niv 3, gemaal = niv 2)
      { const tm=LO_TEKSTEN.find(t=>t.id==='nt-molen'); const w=loWoorden(tm); u.nivWoorden=w.includes('gemaal')&&!w.includes('polder')&&LO_TEKSTEN.filter(t=>t.niv<=2).every(t=>loWoorden(t).every(b=>BEGRIPPEN[b].niv<=2));
        LO=null; loStart('nt-molen'); const bs=[...document.querySelectorAll('#loTekst .begrip')].map(b=>b.dataset.b); u.nivMarkeer=bs.includes('gemaal')&&!bs.includes('polder'); LO=null }
      const jong=LO_TEKSTEN.filter(t=>t.gebied&&t.niv<=2); u.opdrBestaat=jong.every(t=>t.opdr&&(GEBIEDEN[t.gebied].eigen||[]).concat(BUITEN_OPDRACHTEN).some(o=>o.id===t.opdr));
      const tj=LO_TEKSTEN.find(t=>t.id==='nt-schelp'); LO={t:tj,i:tj.vragen.length,goed:0,antw:null}; go('leesontdek',{id:'nt-schelp'});
      { const v=$('#loVraag .lovertel'); u.vertel=!!v&&/Vertel het aan iemand/.test(v.textContent)&&!v.querySelector('input,textarea,button');
        const tv=LO_TEKSTEN.find(t=>t.niv>=3); u.vertelOuder=/lovertel/.test(loVertelHtml(tv))===false }
      const kn=[...document.querySelectorAll('#loVraag button')].find(b=>/Doe de opdracht: Schelpen sorteren/.test(b.textContent)); u.opdrKnop=!!kn;
      if(kn){ kn.click(); u.opdrOpen=BUITEN.g==='strand'&&/Schelpen sorteren/.test(document.body.textContent)&&!LO } BUITEN.b=0; }
    // volgorde-plaatjes (groep 4): beginvolgorde door elkaar, fout en goed, plaatjes niet voorgelezen
    { const t=LO_TEKSTEN.find(x=>x.id==='nt-appel'); const qi=t.vragen.findIndex(q=>q.vorm==='volg'); let door=true;
      for(let k=0;k<20;k++){ LO={t,i:qi,goed:0,antw:null}; go('leesontdek',{id:t.id}); door=door&&!LO.volg.every((x,i)=>x===i) }
      loVolg(2); loVolg(1); loVolg(0); u.volgFout=/Nog niet/.test($('#loVraag').textContent);
      LO={t,i:qi,goed:0,antw:null}; go('leesontdek',{id:t.id}); loVolg(0); u.volgVak=/🌸/.test(document.querySelector('.lovolgrij').textContent); loVolg(1); loVolg(2); u.volgGoed=/Goed!/.test($('#loVraag').textContent);
      LO={t,i:qi,goed:0,antw:null}; go('leesontdek',{id:t.id}); const z=[]; const e4=aoedeLees; aoedeLees=st=>z.push(st.map(x=>x.t).join(' ')); loLeesVraag(); aoedeLees=e4;
      u.volg=door&&u.volgFout&&u.volgVak&&u.volgGoed&&!!z[0]&&!/\p{Extended_Pictographic}/u.test(z[0]); }
    LO=null;
    S.niv=1; go('home'); u.kijkKnop=/Kijk en ontdek/.test(document.body.textContent);
    go('leesontdek'); u.kijk=/Kijk en ontdek/.test(document.querySelector('h1').textContent)&&loBeschikbaar().every(t=>t.niv===1)&&loBeschikbaar().length>=3;
    loStart('nt-rups'); const bd=document.querySelector('.lobeeld'); u.beeld=!!bd&&bd.getAttribute('aria-hidden')==='true';
    { const z=[]; const e2=aoedeLees; aoedeLees=st=>z.push(st.map(x=>x.t).join(' ')); loLeesTekst(); aoedeLees=e2; u.beeldStil=!!z[0]&&!/\p{Extended_Pictographic}/u.test(z[0]); }
    LO=null; S.niv=4;
    S.niv=11; go('leesontdek'); u.vo=document.querySelectorAll('.begriprij').length===LO_TEKSTEN.length;
    return u });
  const t=(v,s)=>{ if(!v){ fouten++; console.log('✗ '+s) } else console.log('✓ '+s) };
  t(r.knop,'knop Lees en ontdek op het dashboard'); t(r.passend&&r.lijst>=2,'groep 6 ziet teksten tot leesniveau 4 ('+r.lijst+')');
  t(r.tekst,'tekst opent'); t(r.v1,'meerkeuze: goed antwoord geeft Goed');
  t(r.woordknoppen&&r.v2fout,'klik op woord: fout woord geeft Nog niet en de juiste plek licht op');
  t(r.v3,'waar / niet waar'); t(r.v4,'klik op zin'); t(r.eind,'uitkomst 4 van de 5 en de samenvatting');
  t(r.leesKnoppen&&r.leesTekst&&r.leesVraag,'voorlezen: knop voor de tekst en voor de vraag met alle keuzes');
  t(r.wjGeen&&r.wjVraag&&r.wjUitleg&&r.wjEenmaal&&r.wjNiets,'Weet je het nog: alleen op een herhaalmoment bij een gelezen tekst, één keer, met uitleg, niets bewaard');  t(r.wjBegrip>0&&!r.wjKnopBegrip,'Weet je het nog: begrippen aantikbaar in de uitleg, niet in de knoppen ('+r.wjBegrip+')'); t(r.kijkKnop&&r.kijk&&r.beeld&&r.beeldStil,'Kijk en ontdek voor groep 3: eigen naam, alleen niveau 1, plaatje wordt niet voorgelezen'); t(r.niets,'alleen bewaard welke tekst is uitgelezen (geen antwoorden of score)'); t(r.vinkje,'vinkje bij een gelezen tekst en teller in de lijst'); t(r.vo,'klas 3 ziet alle teksten');
  t(r.begrip&&r.begripKaart,'begrippen in de tekst aantikbaar, met uitlegkaart');
  t(!r.begripVerklapt.length,'een woordvraag verklapt het antwoord niet via een begrip'+(r.begripVerklapt.length?': '+r.begripVerklapt.join(', '):''));
  t(r.proefBestaat&&r.proefKnop,'na de tekst een passend proefje (alleen als het bij de band past)');
  t(r.plaatje&&r.plaatjeGoed,'plaatje aanwijzen: zin voorgelezen, plaatjes niet, goede plaatje op wisselende plek');
  t(r.gebiedTeksten&&r.gebiedKnop&&r.gebiedJong&&r.terugGebied,'teksten bij Natuur buiten: knop vanuit het gebied en terug naar het gebied'); t(r.nivWoorden&&r.nivMarkeer,'groep 3-4: alleen begrippen met een uitleg op niveau 1-2 (woordenlijst en aantikken)'); t(r.vertel&&r.vertelOuder,'Vertel het aan iemand na Kijk en ontdek: alleen groep 3-4, mondeling, geen invulvak of knop'); t(r.opdrBestaat&&r.opdrKnop&&r.opdrOpen,'Kijk en ontdek bij een gebied: knop naar een opdracht van dat gebied');
  t(r.woorden&&r.woordenAlle>=22,'woordenlijst na de tekst uit begrippen.json ('+r.woordenAlle+' teksten met woorden)');
  t(r.volg,'volgorde-plaatjes: door elkaar, fout en goed nagekeken, plaatjes niet voorgelezen');
  t(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout(en) in Lees en ontdek`:`✓ Lees en ontdek: ${LO_TEKSTEN.length} teksten, ${LO_TEKSTEN.reduce((a,t)=>a+t.vragen.length,0)} vragen`); process.exit(fouten?1:0);
})();
