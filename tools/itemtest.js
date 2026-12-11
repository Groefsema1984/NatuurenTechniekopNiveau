// © 2026 Op Niveau. Browsertest itemanalyse per vraag: na een opgave stuurt de app vraagcode (vc), korte vraagtekst (vt)
// en bij een fout meerkeuze-antwoord de gekozen keuze (kz) mee. Een getypt antwoord gaat nooit mee.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/itemtest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{
    if(!S) S={id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()};
    const uit=[]; window.event=e=>uit.push(e);
    const it={ld:'X.y',vorm:'mc',niv:4,dom:'L',bron:'oefen',vraag:'Welke <b>zin</b> klopt?',opties:[{t:'Zin <i>een</i>',goed:true},{t:'Zin twee',goed:false}]};
    itemEvent(it,{goed:false,gegeven:'Zin twee',zeker:true});
    itemEvent(it,{goed:true,gegeven:'Zin een',zeker:true});
    itemEvent(Object.assign({},it,{vorm:'open',opties:null}),{goed:false,gegeven:'mijn naam is Lisa',zeker:false});
    // Lees en ontdek: zelfde event, vraag-id en gekozen foute keuze, verder niets
    const n0=uit.length; const t=LO_TEKSTEN.find(x=>x.id==='nt-skelet'); LO={t,i:0,goed:0,antw:null,t0:Date.now()};
    loMc(t.vragen[0].o.findIndex(o=>!o.ok)); const loFout=uit[n0]; LO.antw=null; loMc(t.vragen[0].o.findIndex(o=>o.ok)); const loGoed=uit[n0+1]; LO=null;
    return {uit:uit.slice(0,n0),code:vraagCode(it),loFout,loGoed};
  });
  const [fout,goed,open]=r.uit;
  ok(fout&&fout.vc===r.code&&/^vq:[0-9a-z]+$/.test(fout.vc),'vraagcode mee ('+(fout&&fout.vc)+')');
  ok(fout&&fout.vt==='Welke zin klopt?','korte vraagtekst zonder opmaak');
  ok(fout&&fout.kz==='Zin twee','gekozen foute keuze mee');
  ok(goed&&!('kz' in goed),'goed antwoord: geen keuze mee');
  ok(open&&!('kz' in open)&&!JSON.stringify(open).includes('Lisa'),'getypt antwoord gaat nooit mee');
  ok(r.loFout&&r.loFout.t==='item'&&r.loFout.vc==='lo:nt-skelet:1'&&r.loFout.goed===false&&r.loFout.kz&&!('naam' in r.loFout),'Lees en ontdek: vraag-id en gekozen foute keuze mee');
  ok(r.loGoed&&r.loGoed.goed===true&&!('kz' in r.loGoed),'Lees en ontdek: goed antwoord zonder keuze');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} itemtest(s) mislukt`:'\nItemanalyse per vraag werkt'); process.exit(fouten?1:0);
})();
