// ===== Natuur & Techniek op Niveau: leerlingdossier · © 2026 Op Niveau =====
// Bij elke sync2 gaat een klein, anoniem overzicht van dit vak mee (vak), zodat het docentendashboard en het ouderportaal
// "niveau 4, 37% op weg naar niveau 5" kunnen tonen. Alleen getallen, geen namen, tijden of tekst-ids.
// n = niveau op de gezamenlijke schaal van Op Niveau (groep 3 = 1, groep 8 = 6, klas 1 = 7, klas 2 = 8, klas 3 = 9).
//     N&T heeft een eigen schaal (12 niveaus, groep 3 t/m klas 3): omrekenen via ref van NIVEAUS. Eigen niveau in x.niv.
// p = procent beheerst op het eigen niveau (gemiddelde van de domeinen), d = per domein (M, D, S, K, A, T),
// h = vragen om te herhalen, od = oefendagen (minstens 5 minuten), x.lg = aantal gelezen teksten in Lees en ontdek,
// x.pj = aantal verschillende proefjes dat je deed (uit S.pj, alleen het aantal).
// De server (schoonVak) laat in x alleen platte gehele getallen 0-999 door met korte sleutels: daarom plat en geen ids.
function opnSchaal(niv){ const r=(NIVEAUS.find(x=>x.n===niv)||{}).ref||''; const g=/Groep (\d)/.exec(r); if(g) return Math.max(1,+g[1]-2);
  const k=/Klas (\d)/.exec(r); return k?6+(+k[1]):0 }
function opnDossierVak(){
  try{
    if(typeof S==='undefined'||!S||!S.niv) return null;
    const n=opnSchaal(S.niv); if(!n) return null;
    const lg=typeof loGelezen==='function'?loGelezen().length:0;
    return { n, p:Math.round(nivB(S.niv)||0), d:DOMEINEN.map(x=>Math.round(domB(S.niv,x.id)||0)),
      h:Math.min(999,fbDue().length), od:Math.min(999,Object.values(S.dag||{}).filter(s=>s>=300).length),
      x:{ niv:S.niv, lg:Math.min(999,lg), pj:Math.min(999,typeof PROEFJES!=='undefined'?PROEFJES.filter(p=>(S.pj||{})[p.id]).length:0) } };
  }catch(e){ return null }
}
// sync2 krijgt het dossier mee (wrapper, zodat core.js gelijk blijft aan de motor van de andere vakken)
const _apiZonderDossier=api;
api=function(actie,data,url){
  if(actie==='sync2'&&data&&!data.vak){ const v=opnDossierVak(); if(v) data=Object.assign({},data,{vak:v}) }
  return _apiZonderDossier(actie,data,url);
};
