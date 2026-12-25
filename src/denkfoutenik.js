// Natuur & Techniek op Niveau © 2026 Op Niveau. "Jouw denkfouten": welke bekende denkfouten (n8zz-denkfouten.js) jij nog
// maakt, en welke je al hebt overwonnen, met een proefje dat erbij past. Dit staat ALLEEN op dit apparaat: in een eigen
// sleutel in localStorage, los van je voortgang, dus het gaat nooit mee naar de server.
// Per denkfout: n = hoe vaak je dat foute antwoord koos, g = hoe vaak je daarna een vraag met die valkuil goed had, t = laatste keer.
const DF_SLEUTEL = 'ntniveau-denkfouten';
const DF_OVERWONNEN = 2;   // twee keer goed na de laatste fout = overwonnen
function dfLees(){ try{ const a=JSON.parse(localStorage.getItem(DF_SLEUTEL)||'{}'); return (S&&a[S.id])||{} }catch(e){ return {} } }
function dfSchrijf(d){ try{ const a=JSON.parse(localStorage.getItem(DF_SLEUTEL)||'{}'); a[S.id]=d; localStorage.setItem(DF_SLEUTEL,JSON.stringify(a)) }catch(e){} }
function dfNoteer(it,res){
  if(!S||!S.id||!it) return; const d=dfLees(), nu=Date.now();
  if(!res.goed){ const id=res.mis; if(id&&DENKFOUTEN[id]){ const x=d[id]||{n:0,g:0}; d[id]={n:x.n+1,g:0,t:nu}; dfSchrijf(d) } return }
  const ids=[...new Set((it.opties||[]).map(o=>o.tag).filter(t=>t&&DENKFOUTEN[t]&&d[t]))];
  if(ids.length){ ids.forEach(id=>{ d[id].g=(d[id].g||0)+1 }); dfSchrijf(d) }
  return ids.filter(id=>d[id].g===DF_OVERWONNEN);   // net overwonnen
}
// Net overwonnen? Dan een felicitatie onder de feedback, met de uitnodiging om het later zelf uit te leggen (Leg het uit).
// We sturen het kind niet midden in de oefenronde weg: de knop staat bij Jouw denkfouten.
function dfOverwonnenHtml(ids){ return ids.map(id=>{ const lg=typeof lgVanDenkfout==='function'&&lgVanDenkfout(id);
  return `<p class="pasmelding dfweg" role="status">🏆 Je hebt de denkfout <b>${esc(DENKFOUTEN[id].naam.toLowerCase())}</b> overwonnen!${lg?' Bij <b>Jouw denkfouten</b> kun je straks zelf uitleggen hoe het echt zit.':''}</p>` }).join('') }
const _toonFeedbackZonderDenkfouten = toonFeedback;
toonFeedback = function(it,res){ _toonFeedbackZonderDenkfouten(it,res); try{ const weg=dfNoteer(it,res)||[], fb=$('#qfb'); if(weg.length&&fb) fb.insertAdjacentHTML('beforeend',dfOverwonnenHtml(weg)) }catch(e){} };
function denkfoutenKaart(){
  const d=dfLees(), rij=Object.entries(d).filter(([id])=>DENKFOUTEN[id]);
  if(!rij.length) return '';
  const lastig=rij.filter(([,x])=>(x.g||0)<DF_OVERWONNEN).sort((a,b)=>b[1].n-a[1].n||b[1].t-a[1].t), weg=rij.filter(([,x])=>(x.g||0)>=DF_OVERWONNEN);
  const nieuw=weg.filter(([id,x])=>!x.u&&typeof lgVanDenkfout==='function'&&lgVanDenkfout(id));   // overwonnen, nog niet uitgelegd: bovenaan
  const pj=id=>(typeof PROEFJES!=='undefined'?PROEFJES:[]).find(p=>p.denk===id);
  const item=([id,x],ok)=>{ const df=DENKFOUTEN[id], p=pj(id);
    return `<div class="rij"><span class="fbicoon${ok?' ok':''}">${ok?'✓':'?'}</span><div style="flex:1"><b>${esc(df.naam)}</b>
      <br><small class="zacht">${ok?`Overwonnen: daarna ${x.g} keer goed.`:`${x.n} keer gekozen${x.g?`, daarna ${x.g} keer goed`:''}. Nog ${DF_OVERWONNEN-(x.g||0)} keer goed om hem te overwinnen.`}</small>
      ${ok?'':`<p class="klein" style="margin:6px 0 0">${esc(df.weerleg)}</p>`}
      ${!ok&&dfVragen(id).length?`<button class="knop klein" style="margin-top:6px;margin-right:6px" onclick="startDenkfout('${id}')">🎯 Oefen deze denkfout</button>`:''}
      ${ok&&typeof lgVanDenkfout==='function'&&lgVanDenkfout(id)?`<button class="knop${x.u?' zacht':''} klein" style="margin-top:6px" onclick="go('leguit',{id:'${lgVanDenkfout(id).id}',df:'${id}'})">🗣️ ${x.u?'Nog een keer uitleggen':'Leg uit hoe het echt zit'}</button>`:''}
      ${!ok&&p?`<button class="knop zacht klein" style="margin-top:6px" onclick="go('proefjes',{id:'${p.id}'})">🔬 Probeer het zelf: ${esc(p.titel)}</button>`:''}</div></div>` };
  return `<div class="kaart" id="denkfoutenkaart"><h3 class="kaartkop">Jouw denkfouten</h3>
    <p class="klein zacht" style="margin:0 0 10px">Een denkfout is een idee dat logisch lijkt, maar niet klopt. Veel mensen hebben ze. Dit overzicht staat alleen op dit apparaat.</p>
    ${nieuw.map(x=>item(x,true)).join('')}
    ${lastig.map(x=>item(x,false)).join('')}${weg.length>nieuw.length?`<details style="margin-top:8px"><summary>Overwonnen (${weg.length-nieuw.length})</summary>${weg.filter(x=>!nieuw.includes(x)).map(x=>item(x,true)).join('')}</details>`:''}</div>`;
}
// op de foutenbank-pagina, boven de voettekst
const _foutenScherm = SCHERMEN.fouten;
SCHERMEN.fouten = function(p){ const h=_foutenScherm.call(this,p), k=denkfoutenKaart(), v=VOET(); const i=h.lastIndexOf(v);
  return k&&i>0?h.slice(0,i)+`<div class="wrap smal">${k}</div>`+h.slice(i):h };

// ---------- "Oefen deze denkfout": een korte ronde met vragen waarin deze denkfout als keuze staat ----------
// Weerleggen alleen is niet genoeg: direct daarna toepassen helpt het nieuwe idee te onthouden. De vragen komen uit de
// gewone vragenbank (nooit van een hoger niveau dan het eigen niveau) en tellen mee zoals elke oefenvraag.
const DF_RONDE = 3;
// vragen met deze denkfout als foute keuze, tot en met de band van het eigen niveau
function dfVragen(id){ const b=band(S&&S.niv||1); const uit=[];
  for(const dom in VRAGEN) for(const q of VRAGEN[dom]) if(q.b<=b&&q.denk&&Object.values(q.denk).includes(id)) uit.push(q);
  return uit }
// een oefenopgave (meerkeuze) voor precies deze vraag: een leerdoel van hetzelfde onderdeel zoeken en de juiste seed
function dfItem(q){
  const lds=LDS.filter(l=>l.dom===q.dom&&l.sub===q.sub&&l.opties&&!l.antw&&l.niv<=S.niv&&(band(l.niv)===q.b||band(l.niv)===q.b+1)).sort((a,b)=>b.niv-a.niv);
  for(const l of lds) for(let s=1;s<400;s++){ const v=l.gen(RNG(s)); if(v.vraag===q.vraag){ const it=maakItem(l.id,{seed:s,trede:3,vorm:'mc',bron:'oefen'}); it.df=true; return it } }
  return null;
}
function startDenkfout(id){
  const df=DENKFOUTEN[id]; if(!df) return;
  const items=[]; for(const q of shuffle(dfVragen(id))){ const it=dfItem(q); if(it) items.push(it); if(items.length>=DF_RONDE) break }
  if(!items.length) return go('fouten');
  const ctx={modus:'denkfout',df:id,niv:S.niv,items};
  SES={soort:'oefen',ctx,titel:'Oefen je denkfout: '+df.naam,n:items.length,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(S.niv,d.id)),ld:{}}};
  volgendeItem();
}
const _volgendeZonderDenkfout = volgende;
volgende = function(ctx){ if(ctx&&ctx.modus==='denkfout') return (ctx.items||[]).shift()||null; return _volgendeZonderDenkfout(ctx) };
const _startOefenZonderDenkfout = startOefen;
startOefen = function(ctx,vormenVan){ if(ctx&&ctx.modus==='denkfout') return startDenkfout(ctx.df); return _startOefenZonderDenkfout(ctx,vormenVan) };
