// ===== Natuurflits: ronde van 2 minuten met korte vragen uit alle domeinen (snel en foutloos) =====
// Wie de basisbegrippen vlot kent, heeft een stevig kader om nieuwe kennis aan te koppelen.
// De flits gebruikt korte leerdoelen (vlag flits:true) van het eigen niveau en de twee niveaus eronder.
const FIT_TIJD = 120;
let FIT=null;
function flitsLeerdoelen(niv){ const l=LDS.filter(x=>x.flits&&x.opties&&x.niv<=niv&&x.niv>=niv-2); return l.length?l:LDS.filter(x=>x.flits&&x.opties&&x.niv<=Math.max(niv,3)) }
function startFit(){
  const niv=Math.max(1,S.niv||1);
  FIT={lds:flitsLeerdoelen(niv),start:Date.now(),goed:0,fout:[],n:0,it:null}; oefenActief=true;
  go('fit'); fitVolgende(); FIT.tik=setInterval(fitTik,250);
}
function fitVolgende(){
  const ld=FIT.lds[Math.floor(Math.random()*FIT.lds.length)]; let it; try{ it=maakItem(ld.id,{trede:3,vorm:'mc',bron:'flits'}) }catch(e){ return fitVolgende() }
  FIT.it=it; $('#fitSom').innerHTML=it.vraag+(it.fig?`<div class="fitfig${/<text/.test(it.fig)?' mettekst':''}">${it.fig}</div>`:'')+(it.tekst?`<div class="fittekst">${it.tekst}</div>`:'');   // het plaatje hoort bij de vraag (keuring 16, 27-12)
  $('#fitOpties').innerHTML=it.opties.map((o,i)=>`<button class="optie" onclick="fitAntw(${i})"><span class="l">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('');
  FIT.stilV=0; $('#fitOpties').classList.toggle('een',it.opties.some(o=>zonderHtml(o.t).length>22));   // lange keuzes: één kolom (keuring 16)
  // de tijd loopt: vraag, plaatje en knoppen samen in beeld (keuring 16: knoppen stonden onder de vouw op 360x740)
  try{ const k=document.querySelector('.fitkaart'); if(k&&k.getBoundingClientRect().bottom>innerHeight) document.getElementById('fitScherm').scrollIntoView({block:'start'}) }catch(e){}
  FIT.it=it; $('#fitSom').innerHTML=it.vraag;
  $('#fitOpties').innerHTML=it.opties.map((o,i)=>`<button class="optie" onclick="fitAntw(${i})"><span class="l">${keuzeLabels([it.vraag,it.fig,it.tekst].join(' '),it.opties)[i]}</span><span>${o.t}</span></button>`).join('');   // zelfde letters of cijfers als in het oefenen (keuring 16)
}
function fitTik(){ const nu=Date.now(), d=nu-(FIT.t0||nu); FIT.t0=nu;   // staan de knoppen nog onder de vouw, dan staat de tijd stil tot ze in beeld zijn
  // alleen als de bovenste rij knoppen buiten beeld staat, en hooguit 5 seconden per vraag (keuring 16)
  try{ const o=document.querySelector('#fitOpties .optie'); if(o&&o.getBoundingClientRect().top>innerHeight-20&&(FIT.stilV||0)<5000){ const s=Math.min(d,5000-(FIT.stilV||0)); FIT.start+=s; FIT.stilV=(FIT.stilV||0)+s; FIT.stil=(FIT.stil||0)+s } }catch(e){}
  const over=Math.max(0,FIT_TIJD-(Date.now()-FIT.start)/1000); const b=$('#fitBalk'); if(!b){ clearInterval(FIT.tik); return } b.style.width=(100*over/FIT_TIJD)+'%'; $('#fitTijd').textContent=Math.ceil(over)+' s'; if(over<=0) fitKlaar() }
function fitAntw(i){
  const it=FIT.it; if(!it) return; FIT.n++; laatsteTik=Date.now(); const o=it.opties[i]; const ok=o.goed; const juist=it.opties.find(x=>x.goed).t;
  if(ok) FIT.goed++; else FIT.fout.push({vraag:zonderHtml(it.vraag),juist:zonderHtml(juist),type:LD[it.ld].naam});
  const f=$('#fitFb'); f.className='fitfb '+(ok?'g':'f'); f.innerHTML=ok?'Goed!':`Net niet: <b>${juist}</b>`;
  $('#fitScore').textContent=FIT.goed; fitVolgende();
}
function fitKlaar(){
  clearInterval(FIT.tik); oefenActief=false;
  const f=S.fit||{best:0,keer:0,hist:[]}; const nieuwRecord=FIT.goed>f.best;
  S.fit={best:Math.max(f.best,FIT.goed),keer:(f.keer||0)+1,hist:(f.hist||[]).concat([{t:Date.now(),g:FIT.goed,n:FIT.n}]).slice(-30),u:Date.now()};
  bewaar();
  const pct=FIT.n?Math.round(100*FIT.goed/FIT.n):0; const types={}; FIT.fout.forEach(x=>types[x.type]=(types[x.type]||0)+1);
  $('#app').innerHTML=`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Natuurflits</span>
    <div class="nivbadge">${FIT.goed}</div><h2 style="margin:6px 0">${nieuwRecord?'Nieuw record!':'goed in 2 minuten'}</h2>
    <p class="zacht">${FIT.n} geprobeerd · ${pct}% goed · jouw record: ${S.fit.best}</p>
    ${FIT.fout.length?`<div style="text-align:left;max-width:460px;margin:14px auto"><b>Kijk hier nog even naar:</b><ul class="lijst">${FIT.fout.slice(0,8).map(x=>`<li>${esc(x.vraag)} <b>${esc(x.juist)}</b></li>`).join('')}</ul>${Object.keys(types).length?`<p class="klein zacht">Meeste fouten bij: ${esc(Object.entries(types).sort((a,b)=>b[1]-a[1])[0][0])}</p>`:''}</div>`:'<p>Geen enkele fout. Knap!</p>'}
    <p class="klein">Tip: doe de Natuurflits aan het begin van de les. Wie de begrippen vlot kent, snapt nieuwe stof sneller.</p>
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button><button class="knop" onclick="startFit()">Nog een ronde</button></div></div></div>`;
}
SCHERMEN.fit=()=>`<div class="wrap smal" id="fitScherm"><div class="top"><button class="terug" onclick="clearInterval(FIT&&FIT.tik);go('home')">← Stoppen</button><h1>Natuurflits</h1><span class="chip">Goed: <b id="fitScore">0</b></span><span class="chip" id="fitTijd">120 s</span></div>
  <div class="fitbalk"><i id="fitBalk"></i></div>
  <div class="kaart mid fitkaart"><div class="fitsom fitvraag" id="fitSom"></div>
  <div class="opties" id="fitOpties"></div>
  <div id="fitFb" class="fitfb"></div></div>
  <p class="klein zacht mid">Kies zo snel mogelijk het goede antwoord. Een fout kost geen punten, maar je ziet hem wel terug aan het eind.</p></div>`;
