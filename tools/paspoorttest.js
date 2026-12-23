// Natuur & Techniek op Niveau © 2026 Op Niveau. Browsertest Natuur buiten: het strand met de vloedlijn en het natuurpaspoort.
// - het strand staat bij Noord-Holland, heeft eigen opdrachten, eigen veiligheidsregels en een zoekkaart zonder bosdingen
// - "Gedaan!" zet een stempel (opdracht + seizoen) in het paspoort; dezelfde opdracht in hetzelfde seizoen telt één keer
// - het paspoort staat onder een eigen sleutel en bewaart geen datum, plaats of naam; niets ervan in de voortgang S
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/paspoorttest.js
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
    const uit={}, sz=seizoenNu().id;
    go('buiten'); buitenKies(''); uit.lijst=document.body.textContent;
    buitenKies('strand',3); uit.pagina=document.body.textContent;
    uit.zoekBos=SEIZOENEN.some(s=>zoekLijst('strand',s).some(x=>/paddenstoel|\bmos\b|dode boomstam|dood blad/.test(x[1])));   // op tekst: iconen kunnen wisselen (emojicheck)
    uit.zoekGenoeg=SEIZOENEN.every(s=>zoekLijst('strand',s).length>=16);
    go('buiten',{id:'vloedlijn'}); uit.knop=!!document.querySelector('button[onclick^="pasStempel(\'strand\',\'vloedlijn\')"]');
    pasStempel('strand','vloedlijn'); uit.na=document.body.textContent;
    pasStempel('strand','vloedlijn'); pasStempel('schoorl','zand');
    uit.aantal=pasAantal(); uit.opslag=localStorage.getItem('ntniveau-paspoort'); uit.v1=localStorage.getItem('ntniveau-v1');
    go('paspoort'); uit.pas=document.body.textContent; uit.vol=document.querySelectorAll('.passtempel.vol').length;
    uit.aria=[...document.querySelectorAll('.passtempel.vol')].every(x=>x.getAttribute('aria-label').length>=10);
    PAS.s['nhd/grazers']='lzhw'; pasBewaar(); go('paspoort'); uit.vier=/Vier seizoenen/.test(document.body.textContent);
    go('paspoort',{leeg:1}); document.querySelector('.kaart button[onclick*="PAS={s:{}}"]').click(); uit.leeg=pasAantal()===0;
    // seizoensproefje: stempel onder proef/<id>, één keer per seizoen, alleen op dit apparaat
    go('proefjes',{id:'sneeuw'}); pjGedaan('sneeuw'); pjGedaan('sneeuw'); uit.proefStempel=PAS.s['proef/sneeuw']; go('proefjes',{id:'drijf'}); pjGedaan('drijf'); uit.geenGewoon=!PAS.s['proef/drijf'];
    go('paspoort'); uit.proefPas=/Seizoensproefjes/.test(document.body.textContent)&&/Hoeveel water zit er in sneeuw\?/.test(document.body.textContent); uit.v1b=localStorage.getItem('ntniveau-v1');
    uit.sz=sz; return uit;
  });
  ok(/Noordzeestrand/.test(r.lijst),'strand staat in de lijst van Noord-Holland');
  ok(/Vloedlijn-detective/.test(r.pagina)&&/Eb en vloed meten/.test(r.pagina)&&/Schelpen sorteren/.test(r.pagina),'strand heeft eigen opdrachten');
  ok(/zeehond/.test(r.pagina)&&/strandwacht/.test(r.pagina)&&/kwallen/.test(r.pagina),'strand heeft eigen veiligheidsregels (zwemmen, zeehond, kwallen)');
  ok(!/Water onderzoeken/.test(r.pagina),'geen slootopdracht op het strand');
  ok(!r.zoekBos&&r.zoekGenoeg,'zoekkaart strand: genoeg dingen per seizoen, geen paddenstoelen of mos');
  ok(r.knop,'opdracht heeft een knop Gedaan! met stempel');
  ok(/Gestempeld!/.test(r.na),'na Gedaan: melding dat de stempel erin staat');
  ok(r.aantal===2,'dezelfde opdracht in hetzelfde seizoen telt één keer');
  ok(r.opslag===JSON.stringify({s:{'strand/vloedlijn':r.sz,'schoorl/zand':r.sz}}),'paspoort bewaart alleen opdracht en seizoen');
  ok(!/vloedlijn|paspoort/.test(r.v1),'niets van het paspoort in de voortgang die naar de server kan');
  ok(r.proefStempel===r.sz&&r.geenGewoon&&r.proefPas,'seizoensproefje krijgt één stempel per seizoen in het paspoort, gewone proefjes niet');
  ok(!/proef\//.test(r.v1b||''),'stempel van een proefje staat niet in de voortgang');
  ok(/2 stempels/.test(r.pas)&&/Eerste stempel/.test(r.pas)&&r.vol===2&&r.aria,'paspoort toont stempels en mijlpaal');
  ok(r.vier,'dezelfde opdracht in vier seizoenen: stempel Vier seizoenen');
  ok(r.leeg,'paspoort leegmaken werkt');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout(en)`:'Natuurpaspoort werkt'); process.exit(fouten?1:0);
})();
