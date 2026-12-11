// ===== Lees en ontdek: een korte vaktekst lezen en er vragen over beantwoorden (groep 5 tot en met klas 3) =====
// Begrijpend lezen groeit het meest met kennisrijke teksten over echte onderwerpen; natuur en techniek levert die kennis.
// De teksten (leesontdek-teksten.js) hebben het formaat van Begrijpend Lezen, met dezelfde vraagsoorten:
// meerkeuze, waar / niet waar / staat er niet, en klikken op een zin of woord in de tekst.
// Niets wordt bewaard of verstuurd: de score is alleen voor de leerling zelf, op het scherm.
// Leesniveau: N&T-niveau → BL-leesniveau (groep 5 = 3 ... groep 8 = 6, klas 1 = 7, klas 2 = 8, klas 3 = 9).
const LO_BLNIV = n => n<=2?n:n<=3?3:n<=5?4:n<=7?5:n===8?6:n===9?7:n===10?8:9;
const loBeschikbaar = () => { const m=LO_BLNIV(S&&S.niv||1); return LO_TEKSTEN.filter(t=>t.niv<=m) };
let LO = null;   // {t, i, goed, gedaan, antw}
const loNorm = w => String(w||'').toLowerCase().replace(/[’']/g,'’').replace(/[^a-zà-ÿ’0-9-]/g,'');
const LO_VH = {woord:'Woordbetekenis',verwijzen:'Verwijswoorden',signaal:'Signaalwoorden',structuur:'Hoofdzaak en opbouw',infereren:'Afleiden',bewaken:'Precies lezen',kritisch:'Kritisch lezen'};
// Gelezen: alleen welke teksten je hebt uitgelezen, op dit apparaat, onder een eigen sleutel (niet in de voortgang S die
// naar de server kan gaan). Geen antwoorden, geen score, geen datum.
const LO_KEY='ntniveau-gelezen';
const loGelezen = () => { try{ const x=JSON.parse(localStorage.getItem(LO_KEY)||'[]'); return Array.isArray(x)?x:[] }catch(e){ return [] } };
function loMarkeer(id){ const g=loGelezen(); if(!g.includes(id)){ g.push(id); try{ localStorage.setItem(LO_KEY,JSON.stringify(g)) }catch(e){} } }
function loStart(id){ const t=LO_TEKSTEN.find(x=>x.id===id); if(!t) return; LO={t,i:0,goed:0,antw:null}; go('leesontdek',{id}); loBegrippen() }
const loNaam = () => band(S&&S.niv||1)===1?'Kijk en ontdek':'Lees en ontdek';
SCHERMEN.leesontdek=function(p={}){
  if(!p.id||!LO||LO.t.id!==p.id){
    const lijst=loBeschikbaar();
    return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>${loNaam()}</h1></div>
      <p class="zacht">${band(S&&S.niv||1)===1?'Kijk naar het plaatje en lees de korte tekst. Je mag hem ook laten voorlezen. Daarna beantwoord je een paar vragen.':`Lees een korte tekst over natuur of techniek en beantwoord de vragen. Je leert er iets nieuws van én je wordt beter in lezen. Lees de tekst eerst rustig helemaal. Je mag bij elke vraag terugkijken.`}</p>
      <div class="begriplijst">${lijst.map(t=>{ const d=DOMEINEN.find(x=>x.id===t.dom)||{}; return `<button class="begriprij" onclick="loStart('${t.id}')"><b>${loGelezen().includes(t.id)?'✅ ':''}${esc(t.titel)}</b><span class="zacht klein">${d.ic||''} ${esc(d.naam||'')} · ${t.vragen.length} vragen</span></button>` }).join('')||'<p class="zacht">Lees en ontdek begint in groep 5.</p>'}</div>
      <p class="zacht klein" style="margin-top:16px">${(n=>n?`Je hebt ${n} van de ${lijst.length} teksten gelezen. `:'')(lijst.filter(t=>loGelezen().includes(t.id)).length)}Op dit apparaat onthouden we alleen welke teksten je hebt uitgelezen. Je antwoorden worden nergens bewaard.</p></div>${VOET()}`;
  }
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="LO=null;go('leesontdek')">← ${loNaam()}</button><h1>${esc(LO.t.titel)}</h1></div>
    <div class="geenprint" style="margin-bottom:8px"><button class="knop zacht klein" onclick="loLeesTekst()">🔊 Lees de tekst voor</button></div>
    ${LO.t.beeld?`<div class="lobeeld" aria-hidden="true">${esc(LO.t.beeld)}</div>`:''}
    <div class="kaart lotekst" id="loTekst">${loTekstHtml()}</div>
    <div class="kaart" id="loVraag" style="margin-top:12px">${loVraagHtml()}</div></div>${VOET()}`;
};
// Voorlezen mag altijd, net als bij Begrijpend Lezen: we toetsen het begrijpen, niet het technisch lezen. Zo hoeven kinderen
// met leesproblemen niets aan te zetten. Twee aparte knoppen: de tekst, en de vraag met de keuzes. Stem: Aoede (aoede.js).
const loLees = t => aoedeLees([{taal:'nl',t}],{tempo:typeof leesTempo==='function'?leesTempo():1,aoedeTempo:typeof roosTempo==='function'?roosTempo():1});
function loLeesTekst(){ if(LO) loLees(LO.t.titel+'. '+LO.t.al.map(a=>a.join(' ')).join(' ')) }
function loLeesVraag(){ if(!LO) return; const q=LO.t.vragen[LO.i]; if(!q) return;
  const zin=x=>/[.!?:]$/.test(x)?x:x+'.';
  if(q.plaatje){ loLees(zin(q.v)+' '+zin(q.zin)); return }
  const keuzes=q.vorm==='mc'?(LO.volg||q.o.map((o,i)=>i)).map(i=>zin(q.o[i].t)).join(' '):q.vorm==='wn'?(LO.t.niv>1?'Waar, niet waar, of staat er niet in de tekst?':'Waar of niet waar?'):(q.doel==='zin'?'Klik op de zin in de tekst.':'Klik op het woord in de tekst.');
  loLees(zin(q.v)+' '+keuzes) }
function loTekstHtml(){
  const t=LO.t, q=LO.t.vragen[LO.i], klik=q&&q.vorm==='klik'&&!LO.antw, plek=LO.antw&&LO.antw.bw;
  return t.al.map((al,a)=>`<p>${al.map((z,i)=>{
    const licht=plek&&plek[0]===a&&plek[1]===i?' lolicht':'';
    if(klik&&q.doel==='zin'&&(q.al==null||q.al===a)) return `<button type="button" class="loklik${licht}" onclick="loKlik(${a},${i})">${esc(z)}</button>`;
    if(klik&&q.doel==='woord'&&(q.al==null||q.al===a)) return `<span class="${licht}">${z.split(' ').map(w=>`<button type="button" class="loklik lowoord" onclick="loKlik(${a},${i},this.textContent)">${esc(w)}</button>`).join(' ')}</span>`;
    return `<span class="${licht.trim()}">${esc(z)}</span>`; }).join(' ')}</p>`).join('');
}
// Van lezen naar doen: na de tekst een proefje over hetzelfde, alleen als het bij de band van het kind past.
function loProefKnop(t){ const p=typeof PROEFJES!=='undefined'&&t.proef&&PROEFJES.find(x=>x.id===t.proef);
  if(!p||p.b>band(S&&S.niv||1)) return '';
  return `<button class="knop zacht" onclick="LO=null;go('proefjes',{id:'${p.id}'})">🔬 Probeer het zelf: ${esc(p.titel)}</button>` }
function loVraagHtml(){
  const t=LO.t, n=t.vragen.length;
  if(LO.i>=n){ const g=LO.goed; loMarkeer(t.id);
    return `<h2 style="margin-top:0">Klaar!</h2><p>Je had <b>${g} van de ${n}</b> vragen goed. ${g===n?'Knap gelezen!':g>=n-1?'Bijna alles goed!':'Lees de tekst nog eens rustig en probeer het opnieuw.'}</p>
      <p><b>In één zin:</b> ${esc(t.sam)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="knop" onclick="loStart('${t.id}')">Nog een keer</button><button class="knop zacht" onclick="LO=null;go('leesontdek')">Andere tekst</button>${loProefKnop(t)}${t.gebied&&typeof buitenKies==='function'&&typeof GEBIEDEN!=='undefined'&&GEBIEDEN[t.gebied]?`<button class="knop zacht" onclick="LO=null;buitenKies('${t.gebied}')">🌳 Ga naar ${esc(GEBIEDEN[t.gebied].naam)}</button>`:''}${typeof startOefen==='function'?`<button class="knop zacht" onclick="LO=null;startOefen({modus:'domein',dom:'${t.dom}'})">Oefen dit domein</button>`:''}</div>`; }
  const q=t.vragen[LO.i], kop=`<p class="eyebrow" style="margin:0">Vraag ${LO.i+1} van ${n} · ${esc(LO_VH[q.vh]||'')}</p><h3 style="margin:4px 0 6px">${esc(q.v)}</h3>${LO.antw?'':`<button class="knop zacht klein" style="margin-bottom:10px" onclick="loLeesVraag()">🔊 Lees de vraag voor</button>`}`;
  if(LO.antw) return kop+`<p class="pasmelding" role="status">${LO.antw.goed?'✅ Goed!':'Nog niet.'} ${esc(q.uitleg)}</p><button class="knop" onclick="loVolgende()">${LO.i+1<n?'Volgende vraag':'Klaar'}</button>`;
  const hint=`<details style="margin-top:10px"><summary>Hint</summary><p class="zacht">${esc(q.hint||'')}</p></details>`;
  // Kijk en ontdek (groep 3): welk plaatje past bij de zin? De zin mag voorgelezen worden, de plaatjes niet (vaste regel).
  // Alle plaatjes even groot, de volgorde wisselt elke keer, en de knoppen heten voor schermlezers alleen "plaatje 1, 2, 3".
  if(q.plaatje){ if(!LO.volg) LO.volg=shuffle(q.o.map((o,i)=>i));
    return kop+`<p class="lozin">“${esc(q.zin)}”</p><div class="loopties lobeelden">${LO.volg.map((i,n)=>`<button class="knop zacht loknop lobeeldknop" aria-label="Plaatje ${n+1}" onclick="loMc(${i})"><span aria-hidden="true">${esc(q.o[i].t)}</span></button>`).join('')}</div>`+hint; }
  if(q.vorm==='mc'){ if(!LO.volg) LO.volg=shuffle(q.o.map((o,i)=>i));
    return kop+`<div class="loopties">${LO.volg.map(i=>`<button class="knop zacht loknop" onclick="loMc(${i})">${esc(q.o[i].t)}</button>`).join('')}</div>`+hint; }
  if(q.vorm==='wn') return kop+`<div class="loopties"><button class="knop zacht loknop" onclick="loWn('waar')">Waar</button><button class="knop zacht loknop" onclick="loWn('niet')">Niet waar</button>${t.niv>1?`<button class="knop zacht loknop" onclick="loWn('staat')">Staat er niet</button>`:''}</div>`+hint;
  if(q.vorm==='klik') return kop+`<p class="zacht klein" style="margin:0">Klik in de tekst hierboven op ${q.doel==='zin'?'de zin':'het woord'}.</p>`+hint;
  return kop;
}
function loAntwoord(goed){ LO.antw={goed,bw:LO.t.vragen[LO.i].bw||null}; if(goed) LO.goed++; loTeken() }
function loMc(i){ if(LO.antw) return; const q=LO.t.vragen[LO.i]; loAntwoord(!!q.o[i].ok) }
function loWn(k){ if(LO.antw) return; const q=LO.t.vragen[LO.i]; loAntwoord(k===q.ok) }
function loKlik(a,z,w){ if(LO.antw) return; const q=LO.t.vragen[LO.i];
  const goed=(q.ok||[]).some(o=>o[0]===a&&o[1]===z&&(q.doel==='zin'||loNorm(o[2])===loNorm(w)));
  const o=(q.ok||[])[0]; LO.antw={goed,bw:o?[o[0],o[1]]:null}; if(goed) LO.goed++; loTeken() }
function loVolgende(){ LO.i++; LO.antw=null; LO.volg=null; loTeken(); const v=$('#loVraag'); if(v&&v.scrollIntoView) v.scrollIntoView({block:'nearest'}) }
function loTeken(){ const a=$('#loTekst'), b=$('#loVraag'); if(a) a.innerHTML=loTekstHtml(); if(b) b.innerHTML=loVraagHtml(); loBegrippen() }
// Begrippen uit begrippen/begrippen.json (dezelfde woorden als in Rekenen, Topo en Burgerschap) worden in de tekst aantikbaar.
// Niet bij een woordvraag over dat begrip (dan zou de uitleg het antwoord verklappen) en niet bij klikvragen (dan zijn de woorden knoppen).
function loBegrippen(){ const a=$('#loTekst'); if(!a||!LO||typeof markeerBegrippen!=='function') return;
  const q=LO.t.vragen[LO.i], niet=new Set();
  if(q&&!LO.antw&&q.vh==='woord'&&typeof BEGRIPPEN==='object'){ const v=(q.v+' '+(q.o||[]).map(o=>o.t).join(' ')).toLowerCase();
    for(const w of Object.keys(BEGRIPPEN)) if(v.includes(w.toLowerCase())) niet.add(w) }
  try{ markeerBegrippen(a,4,niet) }catch(e){} }

// ---------- Weet je het nog? Ophalen van een gelezen tekst, op de bestaande herhaalmomenten ----------
// Geen eigen planner: komt een leerdoel terug op een herhaalmoment (2 dagen, 1 week, 2 weken, 1 maand, 2 maanden) en heb je
// een tekst van datzelfde onderdeel gelezen, dan volgt onder de feedback één vraag over die tekst. Geen score, niets bewaard;
// hoogstens één keer per tekst per oefenronde (LO_WJHN leeft alleen in het geheugen).
const LO_WJHN = new Set();
let LO_WQ = null;
function loWeetJeHetNog(it){
  if(!it||it.bron!=='onderhoud') return '';
  const t=LO_TEKSTEN.find(x=>x.dom===it.dom&&x.sub===it.sub&&loGelezen().includes(x.id));
  if(!t||LO_WJHN.has(t.id)) return '';
  const kies=t.vragen.filter(q=>(q.vorm==='wn'||q.vorm==='mc')&&!q.plaatje); if(!kies.length) return '';
  LO_WJHN.add(t.id); const q=kies[Math.floor(Math.random()*kies.length)];
  LO_WQ={t,q,volg:q.vorm==='mc'?shuffle(q.o.map((o,i)=>i)):null};
  const knop=(arg,tekst)=>`<button class="knop zacht klein loknop" onclick="loWjhnAntw(${arg})">${esc(tekst)}</button>`;
  const opties=q.vorm==='mc'?LO_WQ.volg.map(i=>knop(i,q.o[i].t)).join(''):knop("'waar'",'Waar')+knop("'niet'",'Niet waar')+(t.niv>1?knop("'staat'",'Staat er niet'):'');
  return `<div class="kaart lowjhn" id="loWjhn" style="margin-top:12px"><p class="eyebrow" style="margin:0">📰 Weet je het nog? Uit de tekst "${esc(t.titel)}"</p>
    <p style="margin:6px 0"><b>${esc(q.v)}</b></p><div class="loopties">${opties}</div><div id="loWjhnUit"></div></div>`;
}
function loWjhnAntw(k){
  if(!LO_WQ) return; const {t,q}=LO_WQ, goed=q.vorm==='mc'?!!q.o[k].ok:k===q.ok;
  document.querySelectorAll('#loWjhn .loknop').forEach(b=>b.disabled=true);
  const v=$('#loWjhnUit'); if(v) v.innerHTML=`<p class="pasmelding" role="status">${goed?'✅ Goed onthouden!':'Bijna.'} ${esc(q.uitleg)}</p><button class="knop zacht klein" onclick="LO=null;loStart('${t.id}')">Lees de tekst nog eens</button>`;
  LO_WQ=null;
}
const _toonFeedbackZonderWeetJeHetNog = toonFeedback;
toonFeedback = function(it,res){ _toonFeedbackZonderWeetJeHetNog(it,res); try{ const h=loWeetJeHetNog(it), fb=$('#qfb'); if(h&&fb) fb.insertAdjacentHTML('beforeend',h) }catch(e){} };
