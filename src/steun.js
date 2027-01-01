// ===== Taalsteun: voorlezen, dictee en een woordenlijst met taalbegrippen =====
// Voorlezen (stem Aoede via de server van Op Niveau, of de Nederlandse stem van het apparaat) helpt leerlingen met dyslexie en NT2-leerlingen.
// Bij leesopgaven op niveau 1-2 leest de app de leestekst niet voor: daar is het zelf lezen de oefening.
// Vakbegrippen zijn aan te tikken via begrippen.js; de taalbegrippenlijst van Taal op Niveau staat hier leeg.
// N&T: de taalbegrippen van Taal op Niveau (persoonsvorm, stam, onderwerp ...) horen hier niet: "stam" of "onderwerp"
// in een natuurvraag kreeg anders een taaluitleg. Vakbegrippen komen uit begrippen/begrippen.json (zie begrippen.js).
const WOORDEN = {};
const WOORD_RE = !Object.keys(WOORDEN).length ? /(?!)/ : new RegExp('\\b('+Object.keys(WOORDEN).sort((a,b)=>b.length-a.length).map(w=>w.replace(/ /g,'\\s')).join('|')+')\\b','i');
function woordenMarkeren(root){
  if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest('button,abbr,.term,svg,input,select,textarea,script')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
  const gehad=new Set();
  nodes.forEach(n=>{ const m=n.nodeValue.match(WOORD_RE); if(!m) return; const k=m[1].toLowerCase().replace(/\s+/g,' '); if(gehad.has(k)||!WOORDEN[k]) return; gehad.add(k);
    const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[1].length);
    const s=document.createElement('button'); s.type='button'; s.className='term'; s.textContent=m[1]; s.title=WOORDEN[k]; s.onclick=e=>{ e.preventDefault(); toonWoord(k) }; r.deleteContents(); r.insertNode(s) });
}
function toonWoord(k){ melding(`<b>${esc(k)}</b>: ${esc(WOORDEN[k])}`) }
// voorlezen: met de stem Aoede (Google, via de stemserver van Op Niveau, zie aoede.js), anders met de Nederlandse stem van het apparaat.
// Alleen de opgavetekst gaat naar de server, nooit gegevens van de leerling. Elke zin wordt op het apparaat bewaard, zodat hij maar één keer tekens kost.
let STEM={uit:false,audio:null,bezig:false,actief:(()=>{ try{ return localStorage.getItem('nton-stem-actief')==='1' }catch(e){ return false } })()};
// uitspraak: tekens en eenheden die de stem anders vreemd of niet uitspreekt, als gewone woorden (alleen voor het voorlezen)
const EENHEID_WOORD={km:'kilometer',m:'meter',cm:'centimeter',kg:'kilogram',g:'gram',N:'newton',W:'watt',kW:'kilowatt',J:'joule',V:'volt',A:'ampère',Pa:'pascal',Hz:'hertz',s:'seconden',h:'uur',Wh:'wattuur'};
const UITSPRAAK=[[/\beenheid ([A-Za-z]+)(?![\/³²\w])/g,(m,e)=>'eenheid '+(EENHEID_WOORD[e]||e)],[/km\/h/g,'kilometer per uur'],[/m\/s\b/g,'meter per seconde'],[/g\/cm³/g,'gram per kubieke centimeter'],[/N\/cm²/g,'newton per vierkante centimeter'],[/N\/m²/g,'newton per vierkante meter'],
 [/cm³/g,'kubieke centimeter'],[/dm³/g,'kubieke decimeter'],[/m³/g,'kubieke meter'],[/cm²/g,'vierkante centimeter'],[/m²/g,'vierkante meter'],[/\s?°C\b/g,' graden Celsius'],[/kWh\b/g,'kilowattuur'],[/\bWh\b/g,'wattuur'],
 [/(\d) ?kW\b/g,'$1 kilowatt'],[/(\d) ?W\b/g,'$1 watt'],[/(\d) ?V\b/g,'$1 volt'],[/(\d) ?A\b/g,'$1 ampère'],[/(\d) ?N\b/g,'$1 newton'],[/(\d) ?Pa\b/g,'$1 pascal'],[/(\d) ?Ω/g,'$1 ohm'],[/(\d) ?J\b/g,'$1 joule'],
 [/(\d) ?kg\b/g,'$1 kilogram'],[/(\d) ?g\b/g,'$1 gram'],[/(\d) ?mg\b/g,'$1 milligram'],[/(\d) ?km\b/g,'$1 kilometer'],[/(\d) ?cm\b/g,'$1 centimeter'],[/(\d) ?mm\b/g,'$1 millimeter'],[/(\d) ?ml\b/g,'$1 milliliter'],[/(\d) ?m\b/g,'$1 meter'],[/(\d) ?l\b/g,'$1 liter'],
 [/(\d) ?s\b/g,'$1 seconden'],[/(\d) ?min\b/g,'$1 minuten'],[/(\d) ?u\b/g,'$1 uur'],[/(\d) ?Hz\b/g,'$1 hertz'],[/(\d) ?dB\b/g,'$1 decibel'],
 [/\s\((?:N|W|Hz|dB|V|A|Pa|J|Ω|°C)\)/g,''],[/(\d):(\d)/g,'$1 op $2'],[/\s*↔\s*/g,' pijl naar twee kanten '],[/\s*→\s*/g,' pijl naar '],[/\s=\s*(?=[.?!]|$)/g,' is puntje puntje puntje'],[/\s=\s/g,' is '],[/\s:\s/g,' gedeeld door '],[/ρ/g,'rho'],[/\s[x×]\s/g,' keer '],[/\s\+\s/g,' plus '],[/%/g,' procent'],
 [/[₀-₉]/g,c=>String(c.charCodeAt(0)-0x2080)],[/\b(met|en|in) N(?= (?:en|of|en|per)\b|[.,;]|$)/g,'$1 newton'],[/\b(NIET|GEEN|NOOIT|WEL|EN|OF)\b/g,w=>w.toLowerCase()]];
// eerst de regels die in alle vakken gelijk zijn (uitspraak.js), daarna wat alleen N&T nodig heeft (ampère, eenheid X, pijlen)
function spreekbaar(t){ let x=String(t??''); if(typeof aoedeUitspraak==='function') x=aoedeUitspraak(x); for(const [r,v] of UITSPRAAK) x=x.replace(r,v); return x.replace(/\s+/g,' ').trim() }
// alles wat de stem voorleest gaat langs spreekbaar(), ook Lees en ontdek, Leg het uit, begrippen en ontwerpen
if(typeof aoedeLees==='function'&&!aoedeLees._uitspraak){ const _al=aoedeLees; aoedeLees=function(st,o){ return _al((st||[]).map(x=>x&&x.taal==='nl'?Object.assign({},x,{t:spreekbaar(x.t)}):x),o) }; aoedeLees._uitspraak=1 }
function voorleesTekst(){
  const el=document.querySelector('#qbody'); if(!el) return '';
  const kloon=el.cloneNode(true);
  kloon.querySelectorAll('.vrij').forEach(x=>x.remove());   // wat het kind zelf typte nooit naar de voorleesstem (openbare opname; thread 19, 1-1-2027)
  kloon.querySelectorAll('svg,input,select,.dicteeknop,#padTerug,.l').forEach(x=>x.remove());
  if(Q&&Q.it&&Q.it.dom==='L'&&Q.it.niv<=2) kloon.querySelectorAll('.leestekst').forEach(x=>x.remove());   // zelf lezen is hier de oefening
  // standaard voorlezen (alle vakken, ronde/VOORLEZEN-STANDAARD.md): geen verborgen tekst, geen plaatjes, losse stukjes met een pauze
  kloon.querySelectorAll('[hidden],[aria-hidden="true"],.verborgen').forEach(x=>x.remove());
  kloon.querySelectorAll('br').forEach(b=>b.replaceWith(' '));
  // checkronde 17-12: knoppen als "Opnieuw" niet voorlezen; zinsnummer los van de zin ("2. Amsterdam", ook met aanhalingsteken);
  // een vraag zonder leesteken aan het eind (ook na een open plek) krijgt een pauze, anders plakt de stem hem aan de eerste keuze
  kloon.querySelectorAll('.knop').forEach(x=>x.remove());
  kloon.querySelectorAll('.nr').forEach(n=>{ n.textContent=n.textContent.trim().replace(/[.:]?$/,'. ') });
  kloon.querySelectorAll('.vraag').forEach(v=>{ const t=v.textContent.trim(); if(t&&!/[.?!:]$/.test(t)||/(…|\.{3}|_{2,})[\s"'”’)]*$/.test(t)) v.append('. ') });
  // een keuze die al op een leesteken (eventueel met aanhalingsteken erachter) eindigt, krijgt geen tweede punt
  kloon.querySelectorAll('.optie,.sabstap,.kp,li,td,th,button').forEach(o=>{ const t=o.textContent.trim(); o.textContent=t?' '+(/[.?!]["'”’)]*$/.test(t)?t+' ':t.replace(/:$/,'')+'. '):' ' }); kloon.querySelectorAll('p,div,h2,h3').forEach(e=>e.append(' '));
  return kloon.textContent.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,' ').replace(/(^|\s)(\d+)\.?(?=\p{Lu}\p{Ll})/gu,'$1$2. ').replace(/…+|\.{3,}|_{2,}/g,' puntje puntje puntje ').replace(/\s+/g,' ').replace(/(\.\s*){2,}/g,'. ').trim().replace(/^.*$/s,spreekbaar);
}
function stopVoorlezen(){ try{ aoedeStop() }catch(e){} try{ if(STEM.audio){ STEM.audio.pause(); STEM.audio=null } }catch(e){} try{ speechSynthesis.cancel() }catch(e){} STEM.bezig=false }
const bezigMetVoorlezen=()=>STEM.bezig||AOEDE.bezig||!!(window.speechSynthesis&&speechSynthesis.speaking);
// dictee: één woord of zin uitspreken (rustig tempo)
// stem Aoede (aoede.js), anders de stem van het apparaat; met een meeloopbalk
function spreek(t){ stopVoorlezen(); const r=Math.min(t.length>120?.9:.8,leesTempo()); aoedeLees([{taal:'nl',t}],{tempo:r,aoedeTempo:Math.max(.75,Math.min(1,r+.05)),stem:()=>_stem||besteStem()}) }
function voorlezen(){
  if(bezigMetVoorlezen()){ stopVoorlezen(); return }
  const t0=voorleesTekst(); if(!t0) return; const t=t0+twijfelVoorlees();   // Zeker/Twijfel uitleggen (Sander 28-12)
  // stem Aoede (aoede.js), met een meeloopbalk; zinnen die niet lukken leest het apparaat voor
  aoedeLees([{taal:'nl',t}],{tempo:leesTempo(),aoedeTempo:roosTempo(),stem:()=>_stem||besteStem()});
}
const STEM_SLEUTEL='nton-stem';
// ----- stem van het apparaat: altijd een Nederlandse (nl-NL) stem, rustig tempo -----
// Veel apparaten hebben ook een Vlaamse stem (nl-BE, bv. "Ellen" op iPad/Mac, "Arnaud"/"Dena" in Edge). Die kwam vaak als eerste
// uit de lijst. We geven daarom elke stem punten en kiezen de beste uit Nederland. Chrome laadt de stemmen pas na een moment in.
const STEM_VL=/belg|vlaams|flemish|ellen|arnaud|dena\b/i;
const STEM_GEK=/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
function stemScore(v){
  const lang=String(v.lang||'').replace('_','-').toLowerCase(), naam=String(v.name||'');
  if(!/^nl/.test(lang)&&!/dutch|nederlands/i.test(naam)) return -1;
  if(STEM_GEK.test(naam)) return -1;   // zing- en grapstemmen van de Mac: nooit kiezen
  let p=10;
  if(lang==='nl-nl') p+=100; else if(lang!=='nl-be') p+=40;
  if(lang==='nl-be'||STEM_VL.test(naam)) p-=8;     // Vlaams: alleen als er niets anders is
  if(/natural|online|neural|premium|enhanced|verbeterd/i.test(naam)) p+=25;     // Edge/Safari: de mooiere stemmen
  if(/google/i.test(naam)) p+=20;                                               // Chrome en Chromebook: "Google Nederlands"
  if(/xander|claire|fenna|colette|maarten|laura|frank|hanna|ruben/i.test(naam)) p+=8;
  return p;
}
let _stem=null, _stemGezocht=false;
function besteStem(){
  if(!('speechSynthesis' in window)) return null;
  const lijst=speechSynthesis.getVoices()||[]; if(!lijst.length) return null;
  let beste=null, top=-1; lijst.forEach(v=>{ const p=stemScore(v); if(p>top){ top=p; beste=v } });
  _stemGezocht=true; _stem=top>=0?beste:null; return _stem;
}
function stemmenKlaar(){
  return new Promise(ok=>{
    if(!('speechSynthesis' in window)) return ok(null);
    if(speechSynthesis.getVoices().length) return ok(besteStem());
    let klaar=false; const af=()=>{ if(klaar) return; klaar=true; ok(besteStem()) };
    try{ speechSynthesis.addEventListener('voiceschanged',af,{once:true}) }catch(e){}
    setTimeout(af,1200);
  });
}
try{ if('speechSynthesis' in window){ speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged',()=>{ _stem=null; besteStem() }) } }catch(e){}
// tempo: groep 3–4 (niveau 1–2) het rustigst, daarna iets sneller. Met de knop 🐢 kan het nog langzamer.
const leesLangzaam=()=>{ try{ if(typeof S!=='undefined'&&S&&S.leesLangzaam!==undefined) return !!S.leesLangzaam; return localStorage.getItem(STEM_SLEUTEL+'-langzaam')==='1' }catch(e){ return false } };
function zetLeesLangzaam(aan){
  try{ if(typeof S!=='undefined'&&S){ S.leesLangzaam=aan; bewaar(false) } }catch(e){}
  try{ localStorage.setItem(STEM_SLEUTEL+'-langzaam',aan?'1':'0') }catch(e){}
  const b=document.getElementById('tempoKnop'); if(b){ b.textContent=aan?'🐢 Langzaam':'🐇 Gewoon tempo'; b.classList.toggle('aan',aan) }
  if(bezigMetVoorlezen()){ stopVoorlezen(); setTimeout(()=>{ try{ voorlezen() }catch(e){} },150) }
}
function leesNiveau(){ try{ if(typeof Q!=='undefined'&&Q&&Q.it&&Q.it.niv) return Q.it.niv; if(typeof S!=='undefined'&&S&&S.niv) return S.niv }catch(e){} return 6 }
function leesTempo(){ const n=leesNiveau(); const t=n<=2?.75:n<=4?.85:.95; return leesLangzaam()?Math.round(t*.8*100)/100:t }
// ElevenLabs-stem: dezelfde verhouding, maar die stem praat van zichzelf al rustiger
const roosTempo=()=>Math.max(.7,Math.min(1,leesTempo()+.1));
function zinnen(t){ return String(t).replace(/([.!?])\s+/g,'$1\n').split('\n').map(z=>z.trim()).filter(Boolean) }   // alleen bij punt + spatie: 1.000 blijft heel
function apparaatStem(t,tempo){
  if(!('speechSynthesis' in window)){ melding('Voorlezen werkt niet in deze browser.'); return }
  const s=window.speechSynthesis; s.cancel();
  const r=tempo||leesTempo();
  STEM.bezig=true;
  stemmenKlaar().then(stem=>{
    if(!STEM.bezig) return;   // intussen gestopt
    STEM.bezig=false;
    // zin voor zin: geeft een korte rustpauze en voorkomt dat Chrome lange teksten halverwege afbreekt
    zinnen(t).forEach(z=>{ const u=new SpeechSynthesisUtterance(z); u.lang=stem?stem.lang:'nl-NL'; if(stem) try{ u.voice=stem }catch(e){} u.rate=r; u.pitch=1; s.speak(u) });
  });
}
async function stemSleutel(t){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('roos|'+t)); return [...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('') }
async function stemRoos(t){
  if(STEM.uit||!serverModus()||t.length>400||!window.crypto||!crypto.subtle) return false;
  try{
    const k=await stemSleutel(t), url='https://stem.natuurentechniekopniveau.local/'+k; let blob=null, cache=null;
    try{ cache=await caches.open('nton-stem'); const hit=await cache.match(url); if(hit) blob=await hit.blob() }catch(e){}
    if(!blob){
      const j=await fetch(DATA_ENDPOINT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({actie:'tts',tekst:t})}).then(r=>r.json());
      if(!j.ok||!j.audio){ if(j.uit||j.op||/Onbekende actie/i.test(j.fout||'')){ STEM.uit=true; if(j.uit){ STEM.actief=false; try{ localStorage.removeItem('nton-stem-actief') }catch(e){} } } return false }
      const bin=atob(j.audio), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
      blob=new Blob([u8],{type:j.mime||'audio/mpeg'});
      try{ if(cache) await cache.put(url,new Response(blob.slice(0),{headers:{'Content-Type':blob.type}})) }catch(e){}
    }
    if(!STEM.bezig) return true;   // intussen gestopt
    const a=new Audio(URL.createObjectURL(blob)); STEM.audio=a; try{ a.preservesPitch=true; a.playbackRate=roosTempo() }catch(e){} a.onended=()=>{ STEM.bezig=false; STEM.audio=null };
    await a.play(); if(!STEM.actief){ STEM.actief=true; try{ localStorage.setItem('nton-stem-actief','1') }catch(e){} } return true;
  }catch(e){ return false }
}
// ----- docent: voorleesstem aan/uit en verbruik -----
async function docStem(aan){
  if(DOC.data&&DOC.data.lokaal){ melding('Dit werkt alleen met de server.'); return }
  try{ DOC.stem=await api('steminstelling',Object.assign({docentcode:DOC.code},aan===undefined?{}:{aan})); if(aan!==undefined){ STEM.uit=!aan } go('docentStem') }
  catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentStem=function(){
  const s=DOC.stem||{}; const pct=s.max?Math.round(100*s.gebruikt/s.max):0;
  return `<div class="wrap smal"><div class="top"><h1>Voorleesstem</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button></div><div class="kaart">
   <p style="margin-top:0">Status: <b>${!s.ingesteld?'nog niet ingesteld':s.aan?'aan (stem van ElevenLabs)':'uit (stem van het apparaat)'}</b></p>
   ${s.ingesteld?`<p>Verbruik deze maand: <b>${s.gebruikt} van ${s.max}</b> tekens (${pct}%).</p>${balk(pct,'var(--knop)')}<p class="zacht klein">Is het maximum bereikt, dan leest de app voor met de stem van het apparaat. Een zin die al eens is voorgelezen, kost op hetzelfde apparaat geen tekens meer.</p>`:
   `<p class="zacht">Vul in Apps Script bij Projectinstellingen › Scripteigenschappen <b>ELEVENLABS_KEY</b> en <b>ELEVENLABS_VOICE</b> in en implementeer opnieuw.</p>`}
   ${s.fout?`<p class="zacht klein">Laatste melding van ElevenLabs: ${esc(s.fout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start">${s.ingesteld?(s.aan?`<button class="knop zacht" onclick="docStem(false)">Stem uitzetten</button>`:`<button class="knop" onclick="docStem(true)">Stem aanzetten</button>`):''}<button class="knop zacht" onclick="docStem()">Vernieuwen</button></div></div></div>`;
};
