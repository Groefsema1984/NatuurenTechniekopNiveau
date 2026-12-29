// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Hulpfuncties voor de vragenbank =====
// Elke vraag staat als één regel: 'band|onderdeel|vraag|goed|fout|fout|fout|uitleg'.
// band 1 = groep 3–4 (Niveau 1–2), band 2 = groep 5–6 (Niveau 3–5), band 3 = groep 7–8 (Niveau 6–8),
// band 4 = onderbouw voortgezet onderwijs (Niveau 9–12). Een leerdoel op niveau n kiest uit zijn eigen band en de
// band eronder: zo komt de stof van vorig jaar steeds terug (spiraal), maar nooit stof van een hoger niveau.
const TEKSTEN = [];   // (taal-app: leesteksten) hier niet gebruikt, wel verwacht door de controlescripts
const ODD = (a,n,r,uit=[]) => { const s=new Set(uit.map(x=>String(x).toLowerCase())); const o=[]; for(const x of r.shuffle(a)){ const k=String(x).toLowerCase(); if(!s.has(k)){ s.add(k); o.push(x) } if(o.length>=n) break } return o };
// meerkeuze-leerdoel: maak(r) geeft {vraag, goed, fout:[...], uitleg}
function MC(def){
  const d=Object.assign({
    gen:r=>{ const v=def.maak(r); v.fout=ODD(v.fout,3,r,[v.goed]); return v },
    vraag:v=>v.vraag,
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>{ const id=v.denk&&v.denk[f]; return id&&DENKFOUTEN[id]?[f,false,v.ofb&&v.ofb[f]||(def.niv<=5?DENKFOUTEN[id].kort:DENKFOUTEN[id].weerleg),id]:v.ofb&&v.ofb[f]?[f,false,v.ofb[f],v.tag||def.tag||'']:[f,false,v.fb||'',v.tag||def.tag||''] })),
    goedUitleg:v=>v.uitleg||'',
    fig:v=>v.schema&&SCHEMA[v.schema]||''
  },def);
  // invulvraag: zelf typen (open), met meerkeuze als tikvorm voor jonge leerlingen en in de toets
  if(def.open){ d.antw=v=>v.open; d.alt=v=>(v.alt||[]).filter(Boolean); d.fouten=v=>v.fout.map(f=>[f,v.ofb&&v.ofb[f]||v.fb||'Dat klopt niet. Kijk nog eens naar de uitleg.']); d.tikfout=true }
  return L(d);
}
const Cap = s => s.charAt(0).toUpperCase()+s.slice(1);
const band = n => n<=2?1:n<=5?2:n<=8?3:4;
const BANDNAAM = {1:'groep 3 en 4',2:'groep 5 en 6',3:'groep 7 en 8',4:'klas 1 tot en met 3'};
// alle vragen van een domein, per onderdeel en band
const VRAGEN = {};   // VRAGEN[dom] = [{b,sub,vraag,goed,fout,uitleg,dom}]
function vragen(dom,regels){
  VRAGEN[dom]=(VRAGEN[dom]||[]).concat(regels.map(x=>{ const d=x.split('|').map(y=>y.trim());
    if(d.length!==8) throw new Error('Vraag met '+d.length+' delen in '+dom+': '+x);
    const sm=d[2].match(/^\{(\w+)\}\s*(.*)$/); if(sm) d[2]=sm[2];
    // '[foto:slug]' = een foto uit de fotobank (n8zf-fotobank.js). Een foto telt niet als schema: geen plaatjes-sturing en in beide proefgroepen (keuring 16, 29-12)
    const fm=d[2].match(/^\[foto:([\w-]+)\]\s*(.*)$/); if(fm) d[2]=fm[2];
    // fout antwoord: '!id!tekst' = bekende denkfout; 'tekst § uitleg' = eigen uitleg waarom dit antwoord niet klopt
    const denk={}, ofb={}; const fout=d.slice(4,7).map(f=>{ const m=f.match(/^!(\w+)!(.*)$/); if(m) f=m[2];
      const [t,u]=f.split('§').map(y=>y.trim()); if(m) denk[t]=m[1]; if(u) ofb[t]=u; return t });
    return {dom,b:+d[0],sub:d[1],vraag:d[2],goed:d[3],fout,uitleg:d[7],denk:Object.keys(denk).length?denk:null,ofb:Object.keys(ofb).length?ofb:null,schema:sm?sm[1]:null,foto:fm?fm[1]:null} }));
}
// ===== Schema's bij vragen (zie n8zx-schemas.js): een vraag die begint met '{id}' krijgt de tekening SCHEMA[id] erbij =====
const SCHEMA = {};
// ===== Denkfouten (zie n8zz-denkfouten.js en misconcepties.js) =====
// Een fout antwoord dat een bekende denkfout is, schrijf je als '!id!tekst'. Wie dat antwoord kiest, krijgt de weerlegging
// ("Veel mensen denken …, maar …") en de docent ziet de denkfout in het overzicht.
const DENKFOUTEN = {};
// kort: dezelfde weerlegging in korte zinnen (max 8 woorden), voor groep 3 t/m 6
function denkfout(id,dom,naam,weerleg,tip,kort){ DENKFOUTEN[id]={id,dom,naam,weerleg,tip,kort:kort||weerleg} }
// een bestaande vraag achteraf aan een denkfout koppelen: het foute antwoord 'fout' bij de vraag 'vraag'
function koppelDenkfout(dom,vraag,fout,id){
  const q=(VRAGEN[dom]||[]).find(x=>x.vraag===vraag); if(!q||!q.fout.includes(fout)) throw new Error('koppelDenkfout: niet gevonden: '+vraag+' / '+fout);
  q.denk=Object.assign(q.denk||{},{[fout]:id});
}
// vragen voor een leerdoel op niveau n: eigen band plus de band eronder (op niveau 1–2 alleen band 1)
const vragenVoor = (dom,sub,n) => { const b=band(n); return (VRAGEN[dom]||[]).filter(q=>q.sub===sub&&(q.b===b||q.b===b-1)) };
// een denkfout-categorie per foutief antwoord: zie misconcepties.js (herkend aan de uitleg)
// Uitleg vooraf (zie intro.js): INTRO['dom.onderdeel'][band] = {tekst:[alinea's], woorden:[[woord, betekenis]]}.
// intro(dom, onderdeel, band, 'alinea | alinea', 'woord = betekenis; woord = betekenis')
const INTRO = {};
function intro(dom,sub,b,tekst,woorden){
  const k=dom+'.'+sub; INTRO[k]=INTRO[k]||{};
  INTRO[k][b]={tekst:tekst.split('|').map(x=>x.trim()).filter(Boolean),woorden:(woorden||'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>{ const i=x.indexOf('='); if(i<0) throw new Error('INTRO-woord zonder =: '+x); return [x.slice(0,i).trim(),x.slice(i+1).trim()] })};
}
