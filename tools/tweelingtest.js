// Natuur & Techniek op Niveau © 2026 Op Niveau. Tweelingtest (regel Sander 12-12): dezelfde vraag komt hooguit één keer
// per oefenronde, toets of instaptoets, ook niet in een andere vorm of met andere keuzes. Ontdubbelen gaat op inhoud (src/itemsleutel.js).
// A. Sleutel: per leerdoel worden vragen in alle vormen getrokken; dezelfde vraagtekst moet steeds dezelfde itemSleutel geven
//    (zelfde meting als onderwijskwaliteit/ronde/tweeling.js). Eis: 0 tweelingen die de sleutel als verschillend ziet.
// B. Rondes: oefenrondes (slim, domein, één leerdoel), niveautoetsen en instaptoetsen bevatten geen vraag twee keer.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/tweelingtest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const staat=(klas,niv)=>({id:'TEST-1',code:'123456',naam:'Sam Test',klas,niv,max:niv,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()});
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext(); await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
  await c.addInitScript(s=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify(s)) },staat('groep 7',6));
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  // A. sleutel vormonafhankelijk
  const a=await p.evaluate(()=>{
    const norm=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&[a-z]+;/g,' ').toLowerCase().replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
    let paren=0,mis=0; const vb=[];
    for(const id of Object.keys(LD)){ const m={};
      for(const v of ['open','mc','tik','koppel','volgorde',null]) for(let i=0;i<20;i++){ let it; try{ it=maakItem(id,v?{vorm:v,trede:3}:{trede:3}) }catch(e){ continue }
        if(!it) continue; const q=norm(it.vraag||it.v); if(q.length<6) continue; (m[q]=m[q]||{v:new Set(),k:new Set()}); m[q].v.add(it.vorm); m[q].k.add(itemSleutel(it)) }
      for(const [q,x] of Object.entries(m)) if(x.v.size>1){ paren++; if(x.k.size>1){ mis++; if(vb.length<5) vb.push(id+': '+q.slice(0,60)) } } }
    return {heeft:typeof itemSleutel==='function',paren,mis,vb} });
  ok(a.heeft,'globale itemSleutel aanwezig');
  ok(a.paren>0&&a.mis===0,`sleutel: ${a.paren} vragen in 2+ vormen, ${a.mis} tweelingen die de sleutel als verschillend ziet ${a.vb.join(' | ')}`);
  // B. rondes
  const r=await p.evaluate(()=>{ introNodig=()=>false; const fout=[];
    const dubbel=(sl,naam)=>{ const d=sl.filter((x,i)=>sl.indexOf(x)!==i); if(d.length) fout.push(naam+': '+d[0].slice(0,80)) };
    const oefenRonde=(ctx,naam)=>{ S.ld={}; S.fb={}; startOefen(ctx); const sl=[]; let n=0;
      while(scherm==='quiz'&&SES.soort==='oefen'&&n<40){ const it=Q.it; sl.push(itemSleutel(it)); const res={goed:n%4!==1,zeker:true,gegeven:'x',juist:'y'};
        verwerk(it,res); SES.res.push(res.goed); SES.recent.push(it.ld); naVraag(); n++ }
      dubbel(sl,naam); return sl.length };
    let aantal=0;
    for(const niv of [1,2,4,7,10,12]){ S.niv=niv; S.max=niv;
      for(let k=0;k<4;k++) aantal+=oefenRonde({modus:'slim',niv},'slim niv '+niv);
      for(const d of DOMEINEN) aantal+=oefenRonde({modus:'domein',dom:d.id,niv},'domein '+d.id+' niv '+niv);
      for(const l of LDS.filter(l=>l.niv===niv).slice(0,12)) aantal+=oefenRonde({modus:'ld',ld:l.id,niv},'leerdoel '+l.id) }
    for(let n=1;n<=12;n++) for(let k=0;k<3;k++){ startToets(n); const sl=[]; let i=0;
      while(scherm==='quiz'&&SES.soort==='toets'&&i<80){ sl.push(itemSleutel(Q.it)); SES.res.push(true); SES.antw.push({it:Q.it,res:{goed:true}}); SES.i++; volgendeItem(); i++ }
      dubbel(sl,'niveautoets '+n); aantal+=sl.length }
    for(const klas of ['groep 3','groep 5','groep 7','groep 8','klas 2 havo']) for(let k=0;k<6;k++){ S.klas=klas; S.ld={}; startInstap(); const sl=[]; let i=0;
      while(scherm==='quiz'&&i<60){ sl.push(itemSleutel(Q.it)); instapAntwoord({goed:i%3===0,zeker:true,gegeven:'x',juist:'y'}); i++ }
      dubbel(sl,'instaptoets '+klas); aantal+=sl.length }
    return {fout,aantal} });
  ok(r.fout.length===0,`rondes: ${r.aantal} vragen in oefenrondes, niveautoetsen en instaptoetsen, ${r.fout.length} keer dezelfde vraag ${r.fout.slice(0,6).join(' | ')}`);
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nGeen tweelingen: elke vraag hooguit één keer per ronde'); process.exit(fouten?1:0);
})();
