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
  _begripRegex=new RegExp('(?:^|[^\\p{L}\\p{N}])('+vormen.map(rx).join('|')+')(?![\\p{L}\\p{N}])','giu')   // zonder terugkijken: werkt ook in oude Safari; m[1] = het begrip;
  return _begripRegex;
}
// maak in een stuk tekst op het scherm de begrippen aantikbaar (elk begrip één keer, hoogstens 3 per keer)
function markeerBegrippen(el,max=3,niet=null){
  if(!el||!Object.keys(BEGRIPPEN).length) return 0;
  const re=begripRegex(), gehad=new Set(); let n=0;
  const loop=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentElement.closest('button,a,input,select,textarea,.begrip,.uitwerking,b')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const teksten=[]; while(loop.nextNode()) teksten.push(loop.currentNode);
  for(const t of teksten){ if(n>=max) break;
    const s=t.nodeValue; re.lastIndex=0; let m, laatst=0; const frag=document.createDocumentFragment(); let iets=false;
    while((m=re.exec(s))&&n<max){ const w=_begripVan[m[1].toLowerCase()], plek=m.index+m[0].length-m[1].length; if(!w||gehad.has(w)||(niet&&niet.has(w))) continue;
      gehad.add(w); n++; iets=true;
      frag.appendChild(document.createTextNode(s.slice(laatst,plek)));
      const k=document.createElement('button'); k.type='button'; k.className='begrip'; k.textContent=m[1]; k.dataset.b=w; k.title='Wat betekent '+w+'?';
      k.addEventListener('click',e=>{ e.stopPropagation(); toonBegrip(w) }); frag.appendChild(k); laatst=plek+m[1].length }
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
    ${bsKandidaten(dom).length>=BS_PAREN?`<div style="margin:12px 0"><button class="knop" onclick="startBegrippenspel('${dom}')">🧩 Oefen begrippen: koppel woord en uitleg</button></div>`:''}
    <div class="begriplijst">${nu.map(rij).join('')||'<p class="zacht">Geen begrippen gevonden.</p>'}</div>
    ${later.length?`<details style="margin-top:14px"><summary>Voor later (${later.length})</summary><div class="begriplijst">${later.map(rij).join('')}</div></details>`:''}</div>${VOET()}`;
};

// ---------- Begrippenspel: koppel woord en uitleg (zelf ophalen in plaats van opzoeken) ----------
// Drie rondes van vier paren uit je eigen band en de band eronder (of eerder). Het spel bewaart niets en telt niet mee
// in je voortgang: het is een snelle oefening met vaktaal naast het gewone oefenen.
const BS_PAREN = 4, BS_RONDES = 3;
let BS = null;
function bsKandidaten(dom){ const n=S&&S.niv||1, b=band(n);
  return Object.entries(BEGRIPPEN).filter(([w,x])=>x.niv<=n&&(!dom||x.dom===dom)&&band(x.niv)>=b-1) }
function startBegrippenspel(dom){
  BS={dom:dom||'',ronde:0,inEen:0,totaal:0,gehad:[]}; bsNieuweRonde(); go('begrippenspel');
}
function bsNieuweRonde(){
  let k=bsKandidaten(BS.dom).filter(([w])=>!BS.gehad.includes(w)); if(k.length<BS_PAREN) k=bsKandidaten(BS.dom);
  // geen twijfel: de uitleg van het ene paar mag geen ander woord uit dezelfde ronde noemen (zoals watt bij vermogen)
  const botst=(a,b)=>a[1].uitleg.toLowerCase().includes(b[0].toLowerCase())||b[1].uitleg.toLowerCase().includes(a[0].toLowerCase());
  const paren=[]; for(const x of shuffle(k)){ if(paren.every(y=>!botst(x,y))) paren.push(x); if(paren.length>=BS_PAREN) break }
  BS.gehad.push(...paren.map(x=>x[0]));
  BS.paren=paren.map(([w,x])=>[w,x.uitleg]); BS.rechts=shuffle(BS.paren.map((p,i)=>i)); BS.klaar={}; BS.fout={}; BS.links=null; BS.melding='';
}
function bsTik(kant,i){
  if(BS.klaar[i]&&kant==='l') return;
  if(kant==='l'){ BS.links=i; BS.melding='' }
  else if(BS.links===null){ BS.melding='Tik eerst links op een woord.' }
  else if(BS.klaar[i]){ return }
  else if(i===BS.links){ BS.klaar[i]=true; BS.totaal++; if(!BS.fout[i]) BS.inEen++; BS.links=null; BS.melding='Goed!' }
  else { BS.fout[BS.links]=true; BS.melding='Dat past niet. Lees de uitleg nog eens en probeer het opnieuw.'; BS.links=null }
  bsTeken();
}
function bsVolgende(){ BS.ronde++; if(BS.ronde<BS_RONDES) bsNieuweRonde(); bsTeken() }
function bsHtml(){
  if(BS.ronde>=BS_RONDES){ const max=BS_RONDES*BS_PAREN;
    return `<div class="kaart mid"><div class="groot">${BS.inEen>=max-2?'🚀':'💪'}</div><h2 style="margin-top:0">${BS.inEen} van de ${max} in één keer goed</h2>
      <p class="zacht">Vaktaal leer je door de woorden steeds weer zelf op te halen. Speel het spel vaker, dan onthoud je ze beter.</p>
      <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('begrippen',{dom:'${BS.dom}'})">Naar de begrippen</button><button class="knop" onclick="startBegrippenspel('${BS.dom}')">Nog een keer</button></div></div>` }
  const alles=Object.keys(BS.klaar).length===BS.paren.length;
  const kb=i=>`<span class="kb" style="background:${BS.klaar[i]?'var(--goed)':BS.links===i?'var(--ink)':'transparent'}"></span>`;
  return `<div class="voortgang">${Array.from({length:BS_RONDES},(_,i)=>`<i class="${i<BS.ronde?'g':i===BS.ronde?'nu':''}"></i>`).join('')}</div>
    <div class="kaart"><div class="vraag">Koppel elk woord aan de goede uitleg.</div><p class="zacht">Tik links op een woord, dan rechts op de uitleg.</p>
    <div class="koppelgrid"><div>${BS.paren.map((p,i)=>`<button class="kp links${BS.klaar[i]?' goed':BS.links===i?' kies':''}" data-i="${i}" onclick="bsTik('l',${i})"${BS.klaar[i]?' disabled':''}>${kb(i)}<b>${esc(p[0])}</b></button>`).join('')}</div>
    <div>${BS.rechts.map(i=>`<button class="kp rechts${BS.klaar[i]?' goed':''}" data-i="${i}" onclick="bsTik('r',${i})"${BS.klaar[i]?' disabled':''}>${BS.klaar[i]?kb(i):''}${esc(BS.paren[i][1])}</button>`).join('')}</div></div>
    <p class="klein" role="status" style="min-height:1.4em;margin:10px 0 0">${esc(BS.melding)}</p>
    ${alles?`<div class="voet" style="justify-content:flex-end"><button class="knop" onclick="bsVolgende()">${BS.ronde+1<BS_RONDES?'Volgende ronde':'Klaar'}</button></div>`:''}</div>`;
}
function bsTeken(){ const el=document.getElementById('bspel'); if(el) el.innerHTML=bsHtml() }
SCHERMEN.begrippenspel=function(){
  if(!BS) return SCHERMEN.begrippen({});
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('begrippen',{dom:'${BS.dom}'})">← Begrippen</button><h1>Begrippenspel</h1></div>
    <div id="bspel">${bsHtml()}</div></div>${VOET()}`;
};

// proefjes: begrippen in de uitleg "Hoe komt dat?" aantikbaar maken (zonder ui.js aan te passen)
const _goZonderBegrippen = go;
go = function(naam,p){ const r=_goZonderBegrippen.apply(this,arguments);
  if(naam==='proefjes') try{ document.querySelectorAll('.pjwaarom').forEach(e=>markeerBegrippen(e,4)) }catch(e){}
  return r };
