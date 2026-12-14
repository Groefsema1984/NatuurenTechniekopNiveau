// Natuur & Techniek op Niveau © 2026 Op Niveau. Browsertest: een gedaan proefje telt mee als oefentijd
// (echte tijd sinds openen, hoogstens 15 minuten, één keer per proefje per dag) en biedt daarna een check van 5 vragen.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/proefjetest.js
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
    const d=vandaag(), voor=S.dag[d]||0, wk=S.week[weekId()]||0;
    go('proefjes',{id:'drijf'}); const knopVoor=document.querySelector('.pjcyclus').parentElement.textContent;
    PJ.start.drijf=Date.now()-6*60*1000;            // 6 minuten geleden geopend
    pjKies('drijf',2); pjGedaan('drijf');
    const na1=S.dag[d]||0, knopNa=document.body.textContent;
    pjGedaan('drijf'); const na2=S.dag[d]||0;        // nog een keer op dezelfde dag: telt niet opnieuw
    PJ.start.regen=Date.now()-2*3600*1000; pjKies('regen',0); pjGedaan('regen'); const na3=S.dag[d]||0;   // lang open: hoogstens 15 min
    go('proefjes'); const lijst=document.body.textContent;
    const opgeslagen=JSON.parse(localStorage.getItem('ntniveau-v1'));
    return {voor,na1,na2,na3,wk,wkNa:S.week[weekId()],pj:S.pj,knopVoor:/Oefen /.test(knopVoor),check:/Check wat je weet: 5 vragen/.test(knopNa),
      lijst:/Jij deed al 2 van de \d+ proefjes/.test(lijst)&&/✓ Gedaan/.test(lijst),pjDag:Object.keys(S.pjDag),bewaard:opgeslagen.pj&&opgeslagen.pj.drijf===1};
  });
  ok(r.knopVoor,'voor de proef: gewone knop om te oefenen');
  ok(Math.abs(r.na1-r.voor-360)<=2,'gedaan proefje telt de echte tijd mee als oefentijd (6 minuten)');
  ok(r.wkNa-r.wk>=360,'ook in de weektijd');
  ok(r.na2===r.na1,'zelfde proefje op dezelfde dag telt niet nog een keer');
  ok(r.na3-r.na2===900,'oefentijd per proefje hoogstens 15 minuten');
  ok(r.pj.drijf===1&&r.pj.regen===1&&r.bewaard,'aantal keer gedaan per proefje bewaard');
  ok(r.pjDag.every(k=>k.endsWith('@'+new Date().toISOString().slice(0,4))||/@\d{4}-\d\d-\d\d$/.test(k)),'dagregistratie bevat alleen proefje en datum');
  ok(r.check,'na de proef: check van 5 vragen over het onderwerp');
  ok(r.lijst,'proefjeslijst toont hoeveel proefjes gedaan en welke');
  const p2=await c.newPage(); await p2.goto(URL); await p2.waitForTimeout(500);
  const s=await p2.evaluate(()=>{ go('proefjes',{id:'drijf'}); pjKies('drijf',0); pjGedaan('drijf'); startOefen({modus:'domein',dom:'S',n:5}); return SES.n });
  ok(s===5,'check start een ronde van 5 vragen');
  // stappenplaatjes: één per stap, alleen emoji, verborgen voor schermlezer en voorlezen
  const pl=await p2.evaluate(()=>{ const met=PROEFJES.filter(x=>x.pl); go('proefjes',{id:'drijf'}); pjKies('drijf',0);
    const sp=[...document.querySelectorAll('#pj-drijf .pjpl')]; let gelezen='';
    { const k=document.querySelector('#pj-drijf .pjplaatjes').cloneNode(true); k.querySelectorAll('[aria-hidden="true"]').forEach(x=>x.remove()); gelezen=k.textContent }   // zoals voorleesTekst (VOORLEZEN-STANDAARD)
    return {n:met.length, jong:PROEFJES.filter(x=>x.b<=2).every(x=>x.pl), goed:met.every(x=>x.pl.length===x.stappen.length&&x.pl.every(e=>!/\p{L}/u.test(e))), sp:sp.length, verborgen:sp.every(e=>e.getAttribute('aria-hidden')==='true'), gelezen} });
  const wi=await p2.evaluate(()=>{ const w=PROEFJES.filter(p=>p.seizoen==='w');
    go('proefjes',{id:'ijsbak'}); pjKies('ijsbak',0); const n=document.querySelector('#pj-ijsbak .pjveilig');
    const W=SEIZOENEN.find(s=>s.id==='w'), Z=SEIZOENEN.find(s=>s.id==='z'), kw=seizoenProefKnoppen(W);
    buitenKies('schoorl',2); const inPagina=seizoenNu().id!=='w'||!!document.querySelector('.nutezien button[onclick*="ijsbak"]'); BUITEN.b=0;
    const knop=/ijsbak/.test(kw)&&/sneeuw/.test(kw)&&inPagina, zomer=true;
    const sp=PROEFJES.filter(p=>p.seizoen), perSz=['l','z','h','w'].every(z=>sp.filter(p=>p.seizoen===z).length>=2);
    const anderVeilig=sp.filter(p=>p.seizoen!=='w').every(p=>p.veilig&&/giftige planten of dieren/.test(p.veilig));
    const knopAlle=['l','z','h'].every(z=>{ const k=seizoenProefKnoppen(SEIZOENEN.find(s=>s.id===z)); return sp.filter(p=>p.seizoen===z).every(p=>k.includes("'"+p.id+"'")) });
    return {n:w.length, veilig:w.every(p=>/sloot of vijver/.test(p.veilig)&&/volwassene/.test(p.veilig)), toon:!!n&&/Let op/.test(n.textContent), knop, zomer:!/ijsbak|sneeuw/.test(seizoenProefKnoppen(Z)), perSz, anderVeilig, knopAlle} });
  ok(wi.n>=2&&wi.veilig&&wi.toon,'winterproefjes: Let op-regel (nooit op ijs van sloot of vijver, heet water of vuur alleen met een volwassene) staat bij de proef');
  ok(wi.knop&&wi.zomer,'winterproefjes staan in de winter bij Nu te zien in Natuur buiten, in de zomer niet');
  ok(wi.perSz&&wi.anderVeilig,'seizoensproefjes: minstens 2 per seizoen, elk met een Let op-regel (lente, zomer, herfst: geen giftige planten of dieren aanraken)');
  ok(wi.knopAlle,'seizoensproefjes staan in hun eigen seizoen bij Nu te zien');
  const pn=await p2.evaluate(()=>{ go('proefjes'); const k=[...document.querySelectorAll('.kaart[id^="pj-"]')]; const sz=seizoenNu().id, b=band(S.niv||1);
    const eerste=PROEFJES.filter(x=>x.b<=b&&x.seizoen===sz).map(x=>'pj-'+x.id), boven=k.slice(0,eerste.length).map(e=>e.id);
    return {alle:k.length===PROEFJES.length, boven:eerste.length>0&&eerste.every(id=>boven.includes(id)), label:k.slice(0,eerste.length).every(e=>/Past nu/.test(e.textContent)), anderLabel:k.some(e=>/Het beste in de/.test(e.textContent))} });
  ok(pn.alle&&pn.boven&&pn.label&&pn.anderLabel,'Past nu: proefjes van dit seizoen bovenaan met label, alle andere proefjes blijven in de lijst');
  const pr=await p2.evaluate(()=>{ const uit={};
    go('proefjes',{id:'ijsbak',print:1}); const t=document.body.innerText, h=document.querySelector('.pjprint');
    uit.print=!!h&&/Onderzoeksvraag/.test(t)&&/Let op:/.test(t)&&/sloot of vijver/.test(t)&&!!h.querySelector('.pjprinttabel')&&!!h.querySelector('button[onclick="window.print()"]');
    uit.geenNaam=!/naam|klas:|groep:/i.test(h?h.innerText:'x')&&!(h&&h.querySelector('input'))&&!(h&&[...h.querySelectorAll('a')].length)&&!/€|prijs/i.test(h?h.innerText:'');
    const voor=JSON.stringify(localStorage); go('proefjes',{id:'smelt'}); pjKies('smelt',0); pjGedaan('smelt');
    const ta=document.getElementById('pjlg-smelt'); uit.leguit=!!ta; const tekst='Het blokje met zout smolt het snelst door de warmte en het zout';
    if(ta){ ta.value=tekst; pjLegUitCheck('smelt') } const u=document.getElementById('pjlgu-smelt'); uit.check=!!u&&/Zo leggen wij het uit/.test(u.textContent);
    uit.nietBewaard=!JSON.stringify(localStorage).includes('smolt het snelst')&&!JSON.stringify(S).includes('smolt het snelst')&&!(typeof outbox==='function'&&JSON.stringify(outbox()).includes('smolt het snelst'));
    return uit });
  const ks=await p2.evaluate(()=>{ go('proefjes'); const knop=!!document.querySelector('button[onclick*="set:\'D\'"]'); go('proefjes',{set:'D'}); const h=document.querySelector('.pjprint');
    const bl=h?h.querySelectorAll('.pjprintblad').length:0; return {knop, aantal:bl===PROEFJES.filter(x=>x.dom==='D').length&&bl>1, schoon:!!h&&!h.querySelector('input,a')&&!/€|prijs|naam/i.test(h.innerText), veilig:!!h&&h.querySelectorAll('.pjveilig').length===PROEFJES.filter(x=>x.dom==='D'&&x.veilig).length} });
  ok(ks.knop&&ks.aantal&&ks.schoon&&ks.veilig,'klassenset per domein: elk proefje op een eigen blad, met Let op-regels, zonder naamvakken, links of prijzen');
  ok(pr.print&&pr.geenNaam,'printbare proefjeskaart: vraag, Let op-regel, stappen en lege meettabel; geen naamvakken, links of prijzen');
  ok(pr.leguit&&pr.check&&pr.nietBewaard,'Leg het uit na een proefje: vergelijken met de uitleg, tekst wordt nergens bewaard');
  ok(pl.n>=15&&pl.jong&&pl.goed,'stappenplaatjes bij alle proefjes van groep 3-6 (band 1-2), één per stap, zonder woorden ('+pl.n+')');
  ok(pl.sp===4&&pl.verborgen&&pl.gelezen!=='?'&&!/\p{Extended_Pictographic}/u.test(pl.gelezen),'stappenplaatjes verborgen voor voorlezen en schermlezer');
  const m=await p2.evaluate(()=>{ go('proefjes',{id:'zout'}); pjKies('zout',2); pjMeetKies('zout',0,0); pjGedaan('zout'); const t=document.body.textContent;
    const metKaart=PROEFJES.filter(x=>x.meet).length;
    const kies=PROEFJES.filter(x=>x.meet&&x.meet.kies).every(x=>x.meet.rijen.length>=1&&x.meet.kies.length>=2);
    const getal=PROEFJES.filter(x=>x.meet&&x.meet.kol).every(x=>x.meet.graf&&x.meet.yn);
    return {metKaart,tot:PROEFJES.length,kies,getal,lees:/welke stof bleef waar achter/.test(t),kaart:/Mijn meetkaart/.test(t)} });
  ok(m.metKaart===m.tot,`elk proefje heeft een meetkaart (${m.metKaart} van ${m.tot})`);
  ok(m.kies&&m.getal,'meetkaarten kloppen: keuzes of getallen met grafiek');
  ok(m.kaart&&m.lees,'na de proef: eigen leesvraag bij de meetkaart');
  const vo=await p2.evaluate(()=>{ const ids=['reactietijd','aardappel','oplostijd','veer','zeespiegel','parachute']; const l=PROEFJES.filter(x=>ids.includes(x.id));
    return {n:l.length,veilig:l.every(x=>x.veilig&&x.veilig.length>=30),vo:l.every(x=>x.b===4&&x.meet&&x.vars&&x.vars.length===3),doms:new Set(l.map(x=>x.dom)).size,
      totVO:PROEFJES.filter(x=>x.b===4).length} });
  ok(vo.n===6&&vo.veilig&&vo.vo&&vo.doms===6,'ronde 26: zes proefjes voor klas 1-3, één per domein, elk met Let op-regel, meetkaart en eerlijke proef ('+vo.totVO+' proefjes klas 1-3)');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); console.log(fouten?`${fouten} fout(en)`:'Proefje telt mee'); process.exit(fouten?1:0);
})();
