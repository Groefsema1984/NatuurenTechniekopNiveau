// ===== Denkfouten: elke fout krijgt een categorie (over leerdoelen heen) =====
// Een leerdoel kan de categorie zelf meegeven (derde element van een fout of optie: 'dt', 'kofschip', ...).
// Anders wordt de feedbacktekst herkend (bij Natuur & Techniek: alleen de vaste denkfouten). De docent ziet per klas welke denkfouten het vaakst voorkomen, met een tip
// voor een korte instructie aan de instructietafel.
// Natuur & Techniek: de categorieën komen uit de denkfoutenlijn (src/inhoud/n8zz-denkfouten.js). De functies hieronder
// zijn gelijk aan die in de andere vakken; alleen deze lijst is per vak.
const MISCONCEPTIES = Object.values(DENKFOUTEN).map(d=>({id:d.id,naam:d.naam,re:/(?!)/,tip:d.tip}));
function misTag(fb,tag){
  if(tag==='woordvorm') return 'Woordvorm (betekenis goed)';   // geen spelling: het woord klopt, de vorm niet
  if(tag){ const m=MISCONCEPTIES.find(x=>x.id===tag); if(m) return m.naam }
  const t=String(fb||'').replace(/<[^>]+>/g,' ').toLowerCase(); if(!t.trim()) return '';
  const m=MISCONCEPTIES.find(x=>x.re.test(t)); return m?m.naam:'Overige denkfout';
}
const misTip = naam => (MISCONCEPTIES.find(m=>m.naam===naam||ontsmet(m.naam)===naam)||{}).tip||'';
