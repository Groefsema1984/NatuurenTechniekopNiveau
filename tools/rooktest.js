// Natuur & Techniek op Niveau © 2026 Op Niveau. Rooktest in de browser (testmodus, zonder server): elk scherm opent
// zonder fouten, op een laptop en op een telefoon. Start eerst: python3 -m http.server 8765, dan: node tools/rooktest.js
// Met FOTO=map maakt hij ook de schermafbeeldingen voor de voorpagina (voorpagina/*.jpg).
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const staat=(klas,niv)=>({id:'TEST-1',code:'123456',naam:'Sam Test',klas,niv,max:niv,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()});
(async()=>{
  const b=await chromium.launch();
  for(const [w,h,klas,niv] of [[1280,820,'groep 7',6],[390,844,'groep 3',1],[1280,820,'klas 2 havo',10]]){
    const c=await b.newContext({viewport:{width:w,height:h}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' }); await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
    const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(s=>{ if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify(s)) },staat(klas,niv));
    await p.goto(URL); await p.waitForTimeout(700);
    const tag=`${w}px ${klas}`;
    const breed=async()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
    const t=await p.locator('#app').innerText();
    ok(/Jouw natuurkaart/i.test(t)&&/Mens en gezondheid/i.test(t)&&/Techniek en onderzoek/i.test(t),tag+': dashboard met natuurkaart en zes domeinen');
    ok(await breed(),tag+': dashboard zonder horizontale scroll');
    if(process.env.FOTO&&w===1280&&niv===6) await p.screenshot({path:process.env.FOTO+'/dashboard.png'});
    // tien vragen beantwoorden via de echte knoppen: eerst een fout, dan goed
    await p.evaluate(()=>startOefen({modus:'slim'})); await p.waitForTimeout(300);
    const gezien=new Set();
    let intros=0;
    for(let k=0;k<40&&await p.evaluate(()=>scherm==='quiz'||scherm==='intro');k++){
      // uitleg vooraf: korte introductie bij een nieuw onderwerp, dan verder met oefenen
      if(await p.evaluate(()=>scherm==='intro')){ intros++; const tx=await p.locator('#introScherm').innerText(); ok(/Waar gaat het over/.test(tx)&&/Belangrijke woorden/.test(tx),tag+': uitleg vooraf met tekst en woorden'); await p.locator('#introScherm .voet button').first().click(); await p.waitForTimeout(150); continue }
      if(await p.locator('#qknoppen .zekerknop').count()){
        const vorm=await p.evaluate(()=>Q.it.vorm); gezien.add(vorm);
        if(vorm==='mc'||vorm==='tik'){
          const goed=await p.evaluate(()=>[...document.querySelectorAll('.optie')].findIndex(b=>Q.it.opties[+b.dataset.i]&&Q.it.opties[+b.dataset.i].goed));
          const n=await p.locator('.optie').count(); await p.locator('.optie').nth(k===0?(goed+1)%n:Math.max(0,goed)).click();
        } else if(vorm==='open') await p.fill('#antw',await p.evaluate(()=>Q.it.antw));
        else if(vorm==='volgorde'){ const n=await p.evaluate(()=>Q.it.stappen.length); for(let i=0;i<n;i++) await p.locator(`.vstap[data-i="${i}"]`).click() }
        else if(vorm==='koppel'){ const n=await p.evaluate(()=>Q.it.paren.length); for(let i=0;i<n;i++){ await p.locator(`.kp.links[data-i="${i}"]`).click(); await p.locator(`.kp.rechts[data-i="${i}"]`).click() } }
        await p.locator('#qknoppen .zekerknop').click(); await p.waitForTimeout(120);
        if(k===0&&process.env.FOTO&&w===1280&&niv===6) await p.screenshot({path:process.env.FOTO+'/uitleg.png'});
        if(['volgorde','koppel','open'].includes(vorm)&&process.env.FOTO&&w===1280) await p.screenshot({path:process.env.FOTO+'/vorm-'+vorm+'.png'});
      } else { const kn=p.locator('#qknoppen button:visible, #app .voet button:visible'); if(!await kn.count()) break; await kn.last().click(); await p.waitForTimeout(150);
        if(k===3&&process.env.FOTO&&w===1280&&niv===6) await p.screenshot({path:process.env.FOTO+'/vraag.png'}) }
    }
    ok(intros>0,tag+': uitleg vooraf getoond ('+intros+'x)');
    const na=await p.evaluate(()=>S.aantal||0); ok(na>=5,tag+': opgaven beantwoord en bewaard ('+na+', vormen: '+[...gezien].join(', ')+')');
    ok(await breed(),tag+': oefenscherm zonder horizontale scroll');
    for(const d of ['M','D','S','K','A','T']){ await p.evaluate(d=>go('domein',{dom:d}),d); await p.waitForTimeout(120); }
    ok(/Techniek/i.test(await p.locator('#app').innerText()),tag+': domeinpagina’s openen');
    ok(/Kerndoel(en)?: (PO|VO) \d\d[A-E]/.test(await p.locator('#app').innerText()),tag+': domeinpagina toont het kerndoel per onderdeel');
    ok(await breed(),tag+': domeinpagina zonder horizontale scroll');
    // proefje met onderzoekscyclus: eerst verwachting kiezen, dan de proef, dan pas de uitleg (met de denkfout)
    await p.evaluate(()=>go('proefjes',{id:'drijf'})); await p.waitForTimeout(150);
    ok(!/Hoe komt dat\?[\s\S]*dichtheid/.test(await p.locator('#pj-drijf').innerText()),tag+': proefje toont de uitleg niet vóór de proef');
    await p.locator('#pj-drijf .pjkeus button').first().click(); await p.waitForTimeout(120);
    await p.locator('text=Ik heb de proef gedaan').click(); await p.waitForTimeout(120);
    const pjc=await p.locator('#pj-drijf').innerText();
    ok(/Jij verwachtte:/.test(pjc)&&/dichtheid/.test(pjc)&&/Veel mensen denken/.test(pjc),tag+': proefje: verwachting, uitleg en weerlegging na de proef');
    ok(await breed(),tag+': proefje zonder horizontale scroll');
    // meetkaart: eigen metingen invullen en er een eigen grafiek van maken (niets bewaard)
    await p.evaluate(()=>go('proefjes',{id:'smelt'})); await p.waitForTimeout(150);
    await p.locator('#pj-smelt .pjkeus button').first().click(); await p.waitForTimeout(120);
    const mi=p.locator('#pj-smelt input.meetin'); ok(await mi.count()===3,tag+': meetkaart met drie invulvakken');
    for(const [i,v] of [[0,'4'],[1,'2,5'],[2,'12']]) await mi.nth(i).fill(v);
    await p.locator('#pj-smelt button',{hasText:'Maak mijn grafiek'}).click(); await p.waitForTimeout(120);
    ok(await p.locator('#pj-smelt .meetkaart svg.fig').count()===1&&await p.locator('#pj-smelt input.meetin').nth(1).inputValue()==='2,5',tag+': meetkaart tekent een eigen grafiek en houdt de metingen vast');
    ok(await breed(),tag+': meetkaart zonder horizontale scroll');
    ok(!/"2,5"|"4","2/.test(await p.evaluate(()=>JSON.stringify(localStorage))),tag+': metingen van de meetkaart worden niet bewaard (als tekst "2,5")');
    // eerlijke proef: eerst benoemen wat je verandert, meet en gelijk houdt
    await p.evaluate(()=>go('proefjes',{id:'eerlijk'})); await p.waitForTimeout(150);
    await p.locator('#pj-eerlijk .pjkeus button').first().click(); await p.waitForTimeout(120);
    ok(await p.locator('#pj-eerlijk .pjeerlijk .pjvr').count()===3,tag+': eerlijke proef: drie vragen vóór de proef');
    await p.locator('#pj-eerlijk .pjeerlijk button',{hasText:'De soort bal'}).first().click(); await p.waitForTimeout(120);
    await p.locator('#pj-eerlijk .pjeerlijk button',{hasText:'Niets, dat maakt niet uit'}).click(); await p.waitForTimeout(120);
    const pje=await p.locator('#pj-eerlijk .pjeerlijk').innerText();
    ok(/Goed zo/.test(pje)&&/Nog niet/.test(pje),tag+': eerlijke proef geeft direct feedback');
    ok(await breed(),tag+': eerlijke proef zonder horizontale scroll');
    if(process.env.FOTO&&w===390) await p.locator('#pj-drijf').screenshot({path:process.env.FOTO+'/proefje.png'});
    if(process.env.FOTO&&w===1280&&niv===6){ await p.evaluate(()=>go('domein',{dom:'D'})); await p.waitForTimeout(200); await p.screenshot({path:process.env.FOTO+'/domein.png'}) }
    await p.evaluate(()=>go('proefjes')); await p.waitForTimeout(150);
    const pj=await p.locator('#app').innerText(); ok(/Drijft het of zinkt het/i.test(pj),tag+': proefjespagina');
    await p.locator('button',{hasText:'Bekijk het proefje'}).first().click(); await p.waitForTimeout(150);
    ok(/Hoe komt dat\?/i.test(await p.locator('#app').innerText()),tag+': proefje openklappen');
    ok(await breed(),tag+': proefjes zonder horizontale scroll');
    await p.evaluate(()=>{ BUITEN={}; go('buiten') }); await p.waitForTimeout(120);
    ok(/Schoorlse Duinen/.test(await p.locator('#app').innerText()),tag+': natuur buiten, gebieden');
    await p.evaluate(()=>buitenKies('schermer',3)); await p.waitForTimeout(120);
    await p.locator('button',{hasText:'Bekijk de opdracht'}).first().click(); await p.waitForTimeout(120);
    ok(/Hoe zit dat\?/.test(await p.locator('#app').innerText()),tag+': natuur buiten, opdracht openklappen');
    await p.evaluate(()=>go('buiten',{print:'kaart'})); await p.waitForTimeout(120);
    ok(await p.locator('.zkvak').count()>=9,tag+': natuur buiten, zoekkaart');
    ok(await breed(),tag+': natuur buiten zonder horizontale scroll');
    await p.evaluate(()=>startFit()); await p.waitForTimeout(200); ok(await p.locator('#fitOpties .optie').count()>=3,tag+': natuurflits'); await p.evaluate(()=>{ clearInterval(FIT.tik); go('home') });
    await p.evaluate(()=>go('oefentoets')); await p.waitForTimeout(100); await p.evaluate(()=>startOefentoets('po')); await p.waitForTimeout(200);
    ok(await p.evaluate(()=>!!(SES&&SES.items&&SES.items.length>=25)),tag+': oefentoets met '+await p.evaluate(()=>SES&&SES.items?SES.items.length:0)+' opgaven');
    await p.evaluate(()=>go('home')); await p.evaluate(()=>startToets(S.niv)); await p.waitForTimeout(200);
    ok(await p.evaluate(()=>!!(SES&&SES.items&&SES.items.length)),tag+': niveautoets start');
    await p.evaluate(()=>{ go('home'); startInstap() }); await p.waitForTimeout(200); ok(await p.locator('.optie, input').count()>0,tag+': instaptoets start');
    ok(!errs.length,tag+': geen fouten in de pagina'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
    await c.close();
  }
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle rooktests geslaagd'); process.exit(fouten?1:0);
})();
