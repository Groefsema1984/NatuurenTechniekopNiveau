// ===== Didactiek: uitleg terug bij een fout, woordkaart als hulpmiddel, extra informatie voor de docent =====
// Bij rekenen zakt een leerling na een fout terug naar het model (strook, getallenlijn). Bij natuur en techniek is dat de
// uitleg: na een fout op trede 3 staat bij de volgende opgave van dat leerdoel de uitleg er meteen bij
// (expliciete instructie + direct toepassen). Alleen bij oefenen, niet in toetsen.
function modelSteun(it){
  try{
    if(!SES||SES.soort!=='oefen'||it.trede!==3||it.bron==='spiegel') return '';
    const x=ldS(it.ld); if(!(x.frij>=1)) return '';
    return `<div class="uitlegblok modelsteun"><span class="eyebrow">Vorige keer ging het mis · lees de uitleg nog eens</span><p>${LD[it.ld].uitleg}</p></div>`;
  }catch(e){ return '' }
}
// Leerdoelen waarbij snelheid ertoe doet (automatiseren): woorden vlot lezen en veelvoorkomende werkwoordvormen.
const AUTOMATISEREN = [];
function didactiekLabels(){ LDS.forEach(ld=>{ if(AUTOMATISEREN.includes(ld.id)||ld.auto) ld.auto=true }) }
// ----- woordkaart (hulpmiddel, aan te zetten bij Account; de knop heet in de gedeelde motor "Regelkaart") -----
// N&T heeft geen spellingregels: de kaart toont de belangrijkste woorden van het onderdeel met hun betekenis, uit de uitleg
// vooraf (INTRO, zie intro.js) bij het niveau van de opgave. Alleen bij oefenen; in toetsen niet.
function woordkaartVan(it){ try{ const x=introVan(it.dom,it.sub,it.niv||S.niv); return x&&x.woorden&&x.woorden.length?x.woorden:null }catch(e){ return null } }
function regelkaartKnop(it){
  if(!S.regelkaart||!SES||SES.soort!=='oefen'||!woordkaartVan(it)) return '';
  return `<button class="rmknop" onclick="toonRegelkaart()" title="Woordkaart">📋 Woordkaart</button>`;
}
function toonRegelkaart(){
  const el=$('#rekenmachine'); if(!el) return; if(!el.hidden&&el.dataset.soort==='rk'){ el.hidden=true; return }
  const it=Q&&Q.it; if(!it) return; const w=woordkaartVan(it); if(!w) return; it.rkGebruikt=true;
  el.dataset.soort='rk'; el.hidden=false;
  el.innerHTML=`<div class="kaart tafelkaart regelkaart"><div class="mkop"><b>Woordkaart · ${esc(subVan(it.dom,it.sub).naam)}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div><ul>${w.map(([k,v])=>`<li><b>${esc(k)}</b>: ${esc(v)}</li>`).join('')}</ul></div>`;
}
function zetRegelkaart(aan){ S.regelkaart=aan; bewaar(); melding(aan?'De woordkaart staat aan bij het oefenen: tik op 📋 voor de belangrijkste woorden.':'De woordkaart staat uit.'); if(scherm==='account') go('account') }
// ----- docent: vastgelopen, opdrachten, hulpmiddelen -----
function docentExtraHtml(){
  const op=Object.entries(S.opdr||{}); const opd=op.length?`<p class="klein"><b>Opdrachten:</b> ${op.map(([k,v])=>`${v.g} van ${v.n} goed (${datumKort(v.u)})`).join(' · ')}</p>`:'';
  const vast=S.vast&&Object.keys(S.vast).length?`<p class="klein"><b>Vastgelopen op:</b> ${Object.entries(S.vast).map(([n,t])=>`${esc(nivNaam(+n))} (${datumKort(t)})`).join(', ')}</p>`:'';
  const hulp=(S.regelkaart||S.rustig)?`<p class="klein"><b>Hulpmiddelen aan:</b> ${[S.regelkaart?'woordkaart':'',S.rustig?'rustige modus (50% extra tijd bij oefentoetsen)':''].filter(x=>x).join(', ')}</p>`:'';
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&ldS(l.id).b<50);
  const per={}; zwak.forEach(l=>{ per[l.dom]=(per[l.dom]||0)+1 });
  const tip=zwak.length?`<p class="klein"><b>Lastige leerdoelen op dit niveau:</b> ${Object.entries(per).map(([k,v])=>`${DOM[k].kort} ${v}`).join(' · ')}.${Object.values(per).some(v=>v>=2)?' Tip: doe er een proefje of een filmpje bij en laat leerlingen in eigen woorden uitleggen waarom het zo gaat (Leg het uit).':''}</p>`:'';
  return tip+opd+vast+hulp;
}
didactiekLabels();
