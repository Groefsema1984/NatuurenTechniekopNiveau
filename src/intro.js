// ===== Uitleg vooraf: een korte introductie per onderwerp =====
// Begint een leerling aan een onderdeel (bijvoorbeeld "Planten") in een nieuwe leeftijdsband (groep 3-4, 5-6, 7-8 of klas 1-3),
// dan ziet hij eerst een korte uitleg: waar gaat het over, en welke woorden zijn belangrijk. Daarna begint het oefenen.
// De teksten staan per domein in src/inhoud/n8y-*.js (INTRO). De uitleg is ook altijd terug te lezen via de domeinpagina.
// Hoogstens één uitleg per oefenronde; de rest komt in een volgende ronde. Op Niveau 1-2 (groep 3-4) leest de app de uitleg vanzelf voor, als voorlezen aan staat.
function introVan(dom,sub,niv){ const x=INTRO[dom+'.'+sub]; if(!x) return null; for(let b=band(niv);b>=1;b--) if(x[b]) return x[b]; return null }
const introSleutel=(dom,sub,niv)=>dom+'.'+sub+'.'+band(niv);
function introNodig(it){
  if(!it||!SES||SES.soort!=='oefen'||['herhaal','spiegel','onderhoud'].includes(it.bron)) return false;
  if(SES.introGehad) return false;   // hoogstens één uitleg per oefenronde, anders wordt het lezen in plaats van oefenen
  return !!introVan(it.dom,it.sub,it.niv)&&!((S.intro||{})[introSleutel(it.dom,it.sub,it.niv)]);
}
let INTRO_IT=null;
function toonIntro(it){ INTRO_IT=it; SES.introGehad=true; go('intro',{dom:it.dom,sub:it.sub,niv:it.niv}); introVoorlezen(it.niv) }
function introVoorlezen(niv){ if(niv<=2&&typeof autoLezen==='function'&&autoLezen()) setTimeout(()=>{ try{ if(!bezigMetVoorlezen()) voorlezen() }catch(e){} },400) }
function introKlaar(){
  const p=param||{}; S.intro=S.intro||{}; S.intro[introSleutel(p.dom,p.sub,p.niv)]=Date.now(); bewaar(false);
  const it=INTRO_IT; INTRO_IT=null; if(it) toonItem(it); else go('domein',{dom:p.dom,niv:p.niv});
}
function introTerug(){ const p=param||{}; if(INTRO_IT){ INTRO_IT=null; stopSessie() } else go('domein',{dom:p.dom,niv:p.niv}) }
function introLeesOpnieuw(dom,sub,niv){ INTRO_IT=null; go('intro',{dom,sub,niv,lezen:true}); introVoorlezen(niv) }
SCHERMEN.intro=function(p){
  const d=DOM[p.dom], s=subVan(p.dom,p.sub), x=introVan(p.dom,p.sub,p.niv); if(!x) return SCHERMEN.home();
  const oefenen=!!INTRO_IT;
  return `<div class="wrap smal" id="introScherm"><div class="top"><button class="terug" onclick="introTerug()">← ${oefenen?'Stoppen':'Terug'}</button><h1>${esc(s.naam)}</h1></div>
   <div class="kaart introkaart" style="--k:${d.k}"><div class="qkop"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · uitleg vooraf</span><span class="zacht klein">${esc(BANDNAAM[band(p.niv)])}</span><button class="rmknop" onclick="voorlezen()" title="Lees de uitleg voor">🔊 Lees voor</button></div>
   <div id="qbody"><h2>Waar gaat het over?</h2>${x.tekst.map(t=>`<p>${esc(t)}</p>`).join('')}
   ${x.woorden.length?`<h3>Belangrijke woorden</h3><ul class="introwoorden">${x.woorden.map(([w,u])=>`<li><b>${esc(w)}</b>: ${esc(u)}</li>`).join('')}</ul>`:''}</div>
   <div class="voet">${oefenen?'<button class="knop groot" onclick="introKlaar()">Begin met oefenen</button>':`<button class="knop" onclick="introKlaar()">Klaar</button><button class="knop zacht" onclick="startOefen({modus:'sub',dom:'${p.dom}',sub:'${p.sub}',niv:${p.niv}})">Oefen dit onderdeel</button>`}</div></div></div>${VOET()}`;
};
