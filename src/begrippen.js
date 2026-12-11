// Natuur & Techniek op Niveau © 2026 Op Niveau. Begrippenlijst: vakbegrippen met een korte uitleg in kindertaal.
// De lijst staat in begrippen/begrippen.json (vakoverstijgende vorm, zie thread Onderwijskwaliteit); build.py zet hem hieronder neer.
// In de uitleg na een antwoord worden begrippen aantikbaar; een tik toont de uitleg, die je kunt laten voorlezen (Aoede).
// Niets wordt bewaard of verstuurd.
const BEGRIPPEN = /*BEGRIPPEN*/{};
// Woorden die ook iets anders betekenen ("weer" = opnieuw, "vast" = zeker): niet vanzelf aantikbaar maken, wel in de lijst.
const BEGRIP_NIET_MARKEREN = new Set(['weer','as','vast','druk','soort','baan','schaal','eigenschap','materiaal','meting','ster','lens','spier']);
// vormen van een begrip: enkelvoud, meervoud (cel → cellen, orgaan → organen, deeltje → deeltjes)
function begripVormen(w){
  const v=new Set([w,w+'s',w+'n',w+'en']);
  const m=w.match(/^(.*[^aeiou])([aeiou])\2([^aeiou])$/); if(m) v.add(m[1]+m[2]+m[3]+'en');   // orgaan → organen
  if(/[^aeiou][aeiou][bdfgklmnprst]$/.test(w)) v.add(w+w.slice(-1)+'en');                        // cel → cellen
  return [...v];
}
let _begripRegex=null, _begripVan=null;
function begripRegex(){
  if(_begripRegex) return _begripRegex;
  _begripVan={}; const vormen=[];
  for(const w of Object.keys(BEGRIPPEN)){ if(BEGRIP_NIET_MARKEREN.has(w)) continue;
    for(const f of begripVormen(w)){ const k=f.toLowerCase(); if(!_begripVan[k]){ _begripVan[k]=w; vormen.push(f) } } }
  vormen.sort((a,b)=>b.length-a.length);   // langste eerst: "duurzame energie" vóór "energie"
  const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  _begripRegex=new RegExp('(?<![\\p{L}\\p{N}])('+vormen.map(rx).join('|')+')(?![\\p{L}\\p{N}])','giu');
  return _begripRegex;
}
// maak in een stuk tekst op het scherm de begrippen aantikbaar (elk begrip één keer, hoogstens 3 per keer)
function markeerBegrippen(el,max=3){
  if(!el||!Object.keys(BEGRIPPEN).length) return 0;
  const re=begripRegex(), gehad=new Set(); let n=0;
  const loop=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentElement.closest('button,a,input,select,textarea,.begrip,.uitwerking,b')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const teksten=[]; while(loop.nextNode()) teksten.push(loop.currentNode);
  for(const t of teksten){ if(n>=max) break;
    const s=t.nodeValue; re.lastIndex=0; let m, laatst=0; const frag=document.createDocumentFragment(); let iets=false;
    while((m=re.exec(s))&&n<max){ const w=_begripVan[m[1].toLowerCase()]; if(!w||gehad.has(w)) continue;
      gehad.add(w); n++; iets=true;
      frag.appendChild(document.createTextNode(s.slice(laatst,m.index)));
      const k=document.createElement('button'); k.type='button'; k.className='begrip'; k.textContent=m[1]; k.dataset.b=w; k.title='Wat betekent '+w+'?';
      k.addEventListener('click',e=>{ e.stopPropagation(); toonBegrip(w) }); frag.appendChild(k); laatst=m.index+m[1].length }
    if(iets){ frag.appendChild(document.createTextNode(s.slice(laatst))); t.parentNode.replaceChild(frag,t) } }
  return n;
}
function toonBegrip(w){
  const b=BEGRIPPEN[w]; if(!b) return; sluitBegrip();
  const d=DOMEINEN.find(x=>x.id===b.dom);
  const k=document.createElement('div'); k.className='begripkaart'; k.setAttribute('role','dialog'); k.setAttribute('aria-label','Begrip: '+w);
  k.innerHTML=`<span class="eyebrow"${d?` style="color:${d.k}"`:''}>${d?d.ic+' ':''}Begrip</span><h3>${esc(w)}</h3><p>${esc(b.uitleg)}</p>
    <div class="luisterbalk" role="progressbar" aria-label="Voorlezen" aria-valuemin="0" aria-valuemax="100"><span></span></div>
    <div class="voet" style="justify-content:flex-start;margin-top:4px"><button class="knop klein" onclick="leesBegrip('${w.replace(/'/g,"\\'")}')">🔊 Lees voor</button><button class="knop zacht klein" onclick="sluitBegrip()">Sluiten</button></div>`;
  document.body.appendChild(k);
}
function leesBegrip(w){ const b=BEGRIPPEN[w]; if(!b) return; aoedeLees([{taal:'nl',t:w+'. '+b.uitleg}],{tempo:typeof leesTempo==='function'?leesTempo():1,aoedeTempo:typeof roosTempo==='function'?roosTempo():1}) }
function sluitBegrip(){ document.querySelectorAll('.begripkaart').forEach(x=>x.remove()); try{ aoedeStop() }catch(e){} }
document.addEventListener('keydown',e=>{ if(e.key==='Escape') sluitBegrip() });
// na elk antwoord: begrippen in de uitleg aantikbaar maken (zonder de gedeelde motor aan te passen)
const _toonFeedbackZonderBegrippen = toonFeedback;
toonFeedback = function(it,res){ _toonFeedbackZonderBegrippen(it,res); try{ markeerBegrippen(document.querySelector('#qfb')) }catch(e){} };
// scherm met de hele lijst, per domein; begrippen boven je niveau staan onder "Voor later"
SCHERMEN.begrippen=function(p){
  const n=S.niv||1, dom=p&&p.dom||'', zoek=(p&&p.zoek||'').toLowerCase();
  const alle=Object.entries(BEGRIPPEN).filter(([w,b])=>(!dom||b.dom===dom)&&(!zoek||w.toLowerCase().includes(zoek)||b.uitleg.toLowerCase().includes(zoek)));
  const rij=([w,b])=>`<button class="begriprij" onclick="toonBegrip('${w.replace(/'/g,"\\'")}')"><b>${esc(w)}</b><span class="zacht klein">${esc(b.uitleg)}</span></button>`;
  const nu=alle.filter(([,b])=>b.niv<=n), later=alle.filter(([,b])=>b.niv>n);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Begrippen</h1></div>
    <p class="zacht">Woorden die je bij natuur en techniek tegenkomt, met een korte uitleg. Tik op een woord om het te laten voorlezen. Ook in de uitleg na een vraag kun je op zulke woorden tikken.</p>
    <div class="pjkeus" style="margin:10px 0"><button class="knop klein${dom?' zacht':''}" onclick="go('begrippen')">Alles</button>${DOMEINEN.map(d=>`<button class="knop klein${dom===d.id?'':' zacht'}" onclick="go('begrippen',{dom:'${d.id}'})">${d.ic} ${esc(d.kort)}</button>`).join('')}</div>
    <input type="search" placeholder="Zoek een woord" value="${esc(zoek)}" aria-label="Zoek een begrip" onchange="go('begrippen',{dom:'${dom}',zoek:this.value})" style="max-width:320px;width:100%;padding:10px 12px;font:inherit;border:1px solid var(--lijn);border-radius:10px">
    <div class="begriplijst">${nu.map(rij).join('')||'<p class="zacht">Geen begrippen gevonden.</p>'}</div>
    ${later.length?`<details style="margin-top:14px"><summary>Voor later (${later.length})</summary><div class="begriplijst">${later.map(rij).join('')}</div></details>`:''}</div>${VOET()}`;
};
