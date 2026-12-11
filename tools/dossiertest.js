// Natuur & Techniek op Niveau © 2026 Op Niveau. Browsertest leerlingdossier: wat gaat er bij sync2 mee als vak?
// - n staat op de gezamenlijke schaal van Op Niveau (groep 3 = 1, groep 8 = 6, klas 1 = 7 ... klas 3 = 9), eigen niveau in x.niv
// - x bevat alleen platte gehele getallen 0-999 met sleutels van 1-4 kleine letters (anders gooit de server het weg)
// - x.lg = aantal gelezen teksten, x.pj = aantal gedane proefjes; er gaan geen tekst-ids, namen of tijden mee
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/dossiertest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ window.TON_ENDPOINT=''; localStorage.setItem('ntniveau-gelezen',JSON.stringify(['nt-bever','nt-wad','nt-appel']));
    if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{'2026-12-01':400,'2026-12-02':100,'2026-12-03':900},pj:{drijf:2,kiem:1,bestaatniet:3},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  const r=await p.evaluate(async()=>{
    const uit={}, verstuurd=[];
    window.fetch=async(u,o)=>{ verstuurd.push(JSON.parse(o.body)); return {status:200,text:async()=>JSON.stringify({ok:true,sv:3})} };
    await api('sync2',{id:'T1',code:'X',events:[]}); uit.sync=verstuurd[0];
    await api('voortgang',{id:'T1',code:'X'}); uit.ander=verstuurd[1];
    uit.schaal=NIVEAUS.map(x=>opnSchaal(x.n));
    return uit;
  });
  const v=r.sync&&r.sync.vak;
  ok(!!v,'sync2 stuurt een vak-overzicht mee');
  ok(r.ander&&!r.ander.vak,'andere acties sturen geen vak mee');
  ok(JSON.stringify(r.schaal)==='[1,2,3,4,4,5,5,6,7,8,9,9]','N&T-niveau 1-12 wordt omgerekend naar groep 3 = 1 ... klas 3 = 9');
  ok(v&&v.n===4&&v.x.niv===4,'niveau 4 (groep 6) = gezamenlijk niveau 4, eigen niveau in x.niv');
  ok(v&&Array.isArray(v.d)&&v.d.length===6&&v.d.every(Number.isInteger),'per domein een geheel getal (6 domeinen)');
  ok(v&&v.od===2,'oefendagen tellen alleen dagen met minstens 5 minuten');
  ok(v&&v.x.lg===3,'x.lg = aantal gelezen teksten');
  ok(v&&v.x.pj===2,'x.pj = aantal verschillende proefjes dat je deed (geen onbekende ids)');
  const x=v&&v.x||{}, sl=Object.keys(x);
  ok(sl.length<=12&&sl.every(k=>/^[a-z]{1,4}$/.test(k))&&Object.values(x).every(w=>Number.isInteger(w)&&w>=0&&w<=999),'x is plat: korte sleutels, gehele getallen 0-999');
  ok(!/nt-|Test|2026-12/.test(JSON.stringify(v)),'geen tekst-ids, naam of datums in het dossier');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); if(fouten){ console.log(fouten+' fout(en)'); process.exit(1) } console.log('Dossiertest: alles goed');
})();
