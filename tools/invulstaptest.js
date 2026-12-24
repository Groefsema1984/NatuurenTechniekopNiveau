// Natuur & Techniek op Niveau © 2026 Op Niveau. Invulstap-check (uit onderwijskwaliteit/ronde/invulstap-verklapt.js): bij een rekenvraag met
// stappen mag het antwoord van de lege stap nergens anders in beeld staan of voorgelezen worden. Draai na: python3 -m http.server 8765
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext();await c.addInitScript((K)=>{localStorage.setItem(K,JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:12,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()}))},'ntniveau-v1');
await c.route(/supabase|google|op-niveau/,r=>r.abort());const p=await c.newPage();await p.goto(process.argv[2]||'http://127.0.0.1:8765/index.html');await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{try{startOefen({modus:'slim'})}catch(e){};const per={};let n=0,ex=[];
 for(const ld of LDS){ if(ld.niv>12)continue; for(let i=0;i<60;i++){let it;try{it=maakItem(ld.id,{trede:i%5})}catch(e){continue} if(it.leeg==null||!it.stappen)continue;
  const st=it.stappen[it.leeg]; const val=Array.isArray(st)?st[1]:null; if(val==null)continue; try{toonItem(it)}catch(e){continue}
  const q=document.querySelector('#qbody');const k=q.cloneNode(true);k.querySelectorAll('.leegstap,svg,.cijferpad,input').forEach(x=>x.remove());
  k.querySelectorAll('li,div,p,span,td').forEach(e=>e.append(' '));const t=k.textContent.replace(/\s+/g,' ');const v=String(val).replace('.',',');n++;
  const re=new RegExp('(?:=|is|:) '+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\d,:])');
  let vl='';try{vl=voorleesTekst().replace(/(\d) komma (\d)/g,'$1,$2')}catch(e){}   /* de stem zegt 10,5 als '10 komma 5' (uitspraak.js): terug naar het getal, anders lijkt 'is 10 komma 5' op het antwoord 10 */
  const scherm=re.test(t), stem=re.test(vl);
  if(scherm||stem){per[ld.id]=(per[ld.id]||0)+1; if(ex.length<25&&!ex.find(e=>e.id===ld.id))ex.push({id:ld.id,niv:ld.niv,leeg:Array.isArray(st)?st[0]:st,val,scherm,stem,t:t.slice(0,200)})}}}
 return {n,lds:Object.keys(per).length,per,ex}});
r.ex.forEach(e=>console.log('  VERKLAPT '+e.id+' ['+e.val+'] '+e.t.slice(0,140)));
console.log(r.lds?`✗ invulstap: bij ${r.lds} leerdoelen staat het antwoord van de lege stap al in beeld of in de voorleestekst`:`✓ invulstap: ${r.n} rekenvragen met een lege stap, nergens het antwoord verklapt`);await b.close();process.exit(r.lds?1:0)})();
