// ===== Rekenen met formules (klas 1–3): dichtheid, snelheid, druk, vermogen en energie =====
// Elke opgave heeft steeds andere getallen. De leerling ziet eerst een uitgewerkt voorbeeld, vult daarna één stap zelf in
// en rekent ten slotte zelf (open antwoord, of meerkeuze met de bekende denkfouten als foute opties).
// De getallen groeien mee (ronde 23): klas 1 hele getallen, klas 2 kommagetallen, klas 3 ook andersom rekenen,
// klas 3 havo/vwo altijd eerst omrekenen (kg naar g, minuten naar uur, W naar kW, kg naar N). Zo verschillen de vier niveaus echt.
const RK = x => nl(Math.round(x*100)/100,2);
const varianten = (x,eenheden) => { const s=RK(x), p=s.replace(',','.'); const o=[s,p]; eenheden.forEach(e=>{ o.push(s+' '+e,s+e,p+' '+e) }); return [...new Set(o)].filter(y=>y!==s) };
function rekenLD(def){
  const d=Object.assign({
    vraag:v=>v.vraag,
    antw:v=>RK(v.uit),
    alt:v=>varianten(v.uit,v.eenheden),
    fouten:v=>v.fout.filter(f=>isFinite(f[0])&&Math.abs(f[0]-v.uit)>1e-6).map(f=>[RK(f[0])+' '+v.eenheden[0],f[1],'formule']),
    opties:v=>{ const s=new Set([RK(v.uit)]); const o=[[RK(v.uit)+' '+v.eenheden[0],true]];
      v.fout.forEach(f=>{ const t=RK(f[0]); if(isFinite(f[0])&&f[0]>0&&!s.has(t)&&o.length<4){ s.add(t); o.push([t+' '+v.eenheden[0],false,f[1],'formule']) } });
      let k=2; while(o.length<4){ const t=RK(v.uit*k); if(!s.has(t)){ s.add(t); o.push([t+' '+v.eenheden[0],false,'Reken de formule nog eens na.','formule']) } k+=1 } return o },
    stappen:v=>[[`Formule: ${v.formule}`,null],...(v.om?[[`Omrekenen: ${v.om}`,null]]:[]),[`Invullen: ${v.invul}`,null],[`Uitrekenen: ${v.invul} = `,RK(v.uit)],[`Antwoord: schrijf de uitkomst met de eenheid ${v.eenheden[0]}`,null]],
    waarom:v=>({vraag:v.waaromVraag,opties:v.waaromOpties}),
    goedUitleg:v=>`${v.formule}. ${v.invul} = ${RK(v.uit)} ${v.eenheden[0]}.`
  },def);
  return L(d);
}
const STOF_D = [['water',1.0],['aluminium',2.7],['ijzer',7.9],['koper',8.9],['ijs',0.92],['eikenhout',0.75],['glas',2.5],['goud',19.3],['olie',0.9],['zilver',10.5]];
for(let n=9;n<=12;n++){
  rekenLD({id:`S${n}.rk-dichtheid`,niv:n,dom:'S',sub:'eigen',naam:'Rekenen met dichtheid',
    uitleg:'Dichtheid = massa : volume (ρ = m : V). Met massa in gram en volume in cm³ krijg je g/cm³. Is de dichtheid kleiner dan die van water (1,0 g/cm³), dan drijft de stof.',
    gen:r=>{ const soort=n===11?r.pick(['m','V','m','V','rho']):n===12?r.pick(['m','V','rho']):'rho';
      /* klas 3: geen water (anders deel of vermenigvuldig je met 1); bij massa of volume zoeken: geen vloeistof, want 'een blokje olie' bestaat niet */
      const [stof,rho]=r.pick(STOF_D.filter(x=>(n<11||x[1]!==1)&&(soort==='rho'||!['water','olie'].includes(x[0]))));
      const V=r.pick(n===9?[10,20,50,100]:n===10?[25,40,80,125,250]:[10,20,25,40,50,80,100,125,200]); const m=Math.round(rho*V*100)/100;
      if(soort==='m') return {uit:m,eenheden:['g','gram'],vraag:`Een blokje ${stof} heeft een volume van <b>${V} cm³</b>. De dichtheid van ${stof} is <b>${RK(rho)} g/cm³</b>. Wat is de massa?`,
        formule:'m = ρ x V',invul:`${RK(rho)} x ${V}`,fout:[[rho/V,'Je deelde. Massa = dichtheid x volume.'],[V/rho,'Je deelde het volume door de dichtheid. Vermenigvuldig.'],[rho+V,'Je telde op. Vermenigvuldig.']],
        waaromVraag:'Waarom vermenigvuldig je hier?',waaromOpties:['Uit ρ = m : V volgt m = ρ x V','Omdat de massa altijd groter is','Omdat je altijd vermenigvuldigt']};
      if(soort==='V') return {uit:V,eenheden:['cm³','cm3','ml','kubieke centimeter'],vraag:`Een blokje ${stof} heeft een massa van <b>${RK(m)} g</b>. De dichtheid van ${stof} is <b>${RK(rho)} g/cm³</b>. Wat is het volume in cm³?`,
        formule:'V = m : ρ',invul:`${RK(m)} : ${RK(rho)}`,fout:[[m*rho,'Je vermenigvuldigde. Volume = massa : dichtheid.'],[rho/m,'Je deelde de dichtheid door de massa. Andersom.'],[m-rho,'Je trok af. Deel de massa door de dichtheid.']],
        waaromVraag:'Waarom deel je de massa door de dichtheid?',waaromOpties:['Uit ρ = m : V volgt V = m : ρ','Omdat volume altijd kleiner is','Omdat delen sneller is']};
      if(n===12&&m>=100){ const kg=m/1000;
        return {uit:rho,eenheden:['g/cm³','g/cm3','gram per kubieke centimeter'],vraag:`Een blokje heeft een massa van <b>${nl(kg,5)} kg</b> en een volume van <b>${V} cm³</b>. Wat is de dichtheid in g/cm³?`,
          formule:'ρ = m : V',om:`${nl(kg,5)} kg = ${RK(m)} g`,invul:`${RK(m)} : ${V}`,fout:[[V/m,'Je deelde het volume door de massa. Het is massa : volume.'],[m*V,'Je vermenigvuldigde. Dichtheid = massa : volume.']],
          waaromVraag:'Waarom reken je de kilogram eerst om naar gram?',waaromOpties:['De dichtheid moet in gram per cm³','Omdat gram altijd beter is','Omdat kilogram niet bestaat']} }
      return {uit:rho,eenheden:['g/cm³','g/cm3','gram per kubieke centimeter'],vraag:`Een blokje heeft een massa van <b>${RK(m)} g</b> en een volume van <b>${V} cm³</b>. Wat is de dichtheid?`,
        formule:'ρ = m : V',invul:`${RK(m)} : ${V}`,fout:[[V/m,'Je deelde het volume door de massa. Het is massa : volume.'],[m*V,'Je vermenigvuldigde. Dichtheid = massa : volume.'],[m-V,'Je trok af. Deel de massa door het volume.']],
        waaromVraag:'Waarom deel je de massa door het volume?',waaromOpties:['Dichtheid is de massa per cm³','Omdat de massa groter is','Omdat je altijd deelt']} } });
  rekenLD({id:`K${n}.rk-snelheid`,niv:n,dom:'K',sub:'kracht',naam:'Rekenen met snelheid',
    uitleg:'Gemiddelde snelheid = afstand : tijd (v = s : t). Afstand in km en tijd in uur geeft km/h; meter en seconde geeft m/s.',
    gen:r=>{ const t=r.pick(n===9?[2,3,4]:n===12?[0.5,1.5,2.5]:n===10?[0.5,1.5,2.5,3.5]:[0.5,1.5,2,2.5,3,4]); /* nooit 1 uur: dan staat de uitkomst al in de som */  const v=r.pick([12,15,20,40,60,80,90,100,120]); const s=v*t; const wie=v<=20?'Een fietser':v<=40?'Een scooter':r.pick(['Een auto','Een trein']);   // voertuig past bij de snelheid
      if(n===11&&r.ja(.6)||n===12&&r.ja(.3)) return {uit:s,eenheden:['km','kilometer','kilometers'],vraag:`${wie} rijdt <b>${RK(t)} uur</b> met een gemiddelde snelheid van <b>${v} km/h</b>. Hoeveel kilometer legt hij af?`,
        formule:'s = v x t',invul:`${v} x ${RK(t)}`,fout:[[v/t,'Je deelde. Afstand = snelheid x tijd.'],[v+t,'Je telde op. Vermenigvuldig.'],[t/v,'Je deelde de tijd door de snelheid.']],
        waaromVraag:'Waarom vermenigvuldig je de snelheid met de tijd?',waaromOpties:['Elk uur leg je v kilometer af','Omdat afstand altijd groot is','Omdat je altijd vermenigvuldigt']};
      if(n===12&&t%1&&t*60!==v){ const min=t*60; /* uitkomst nooit gelijk aan het aantal minuten */
        return {uit:v,eenheden:['km/h','km/u','km per uur','kilometer per uur'],vraag:`${wie} legt <b>${RK(s)} km</b> af in <b>${min} minuten</b>. Wat is de gemiddelde snelheid in km/h?`,
          formule:'v = s : t',om:`${min} minuten = ${RK(t)} uur`,invul:`${RK(s)} : ${RK(t)}`,fout:[[s/min,'Je rekende niet om. Maak eerst van minuten uren (: 60).'],[s*t,'Je vermenigvuldigde. Snelheid = afstand : tijd.'],[t/s,'Je deelde de tijd door de afstand.']],
          waaromVraag:'Waarom reken je de minuten eerst om naar uren?',waaromOpties:['Km/h betekent kilometer per uur','Omdat minuten te klein zijn','Omdat je altijd door 60 deelt']} }
      return {uit:v,eenheden:['km/h','km/u','km per uur','kilometer per uur'],vraag:`${wie} legt <b>${RK(s)} km</b> af in <b>${RK(t)} uur</b>. Wat is de gemiddelde snelheid?`,
        formule:'v = s : t',invul:`${RK(s)} : ${RK(t)}`,fout:[[t/s,'Je deelde de tijd door de afstand. Het is afstand : tijd.'],[s*t,'Je vermenigvuldigde. Snelheid = afstand : tijd.'],[s-t,'Je trok af. Deel de afstand door de tijd.']],
        waaromVraag:'Waarom deel je de afstand door de tijd?',waaromOpties:['Snelheid is de afstand per uur','Omdat de afstand groter is','Omdat dat korter is']} } });
  rekenLD({id:`K${n}.rk-energie`,niv:n,dom:'K',sub:'energie',naam:'Rekenen met vermogen en energie',
    uitleg:'Energie = vermogen x tijd (E = P x t). Met kilowatt en uur krijg je kilowattuur (kWh). Vermogen = spanning x stroomsterkte (P = U x I), in watt.',
    gen:r=>{ if(r.ja()){ const U=r.pick([6,12,230]); const I=r.pick(n===9?[2,4,5,10]:n===10?[0.5,1.5,2.5]:[0.5,1.5,2,4,5,10]); const P=U*I;
        return {uit:P,eenheden:['W','watt'],vraag:`Een apparaat werkt op <b>${U} V</b> en er loopt een stroom van <b>${RK(I)} A</b>. Wat is het vermogen?`,
          formule:'P = U x I',invul:`${U} x ${RK(I)}`,fout:[[U/I,'Je deelde. Vermogen = spanning x stroomsterkte.'],[U+I,'Je telde op. Vermenigvuldig.'],[I/U,'Je deelde de stroom door de spanning.']],
          waaromVraag:'Welke formule hoort bij vermogen?',waaromOpties:['P = U x I','P = U : I','P = I : U']} }
      const P=r.pick(n===9?[1,2,3]:n===10?[0.5,1.5,2.5]:[0.1,0.5,1,1.5,2,2.5]); const t=r.pick([2,3,4,5,8,10]); const app=P<=0.1?'Een laptop':r.pick(['Een kachel','Een warmtepomp','Een boiler']);   // apparaat past bij vermogen en uren
      if(n===12){ const W=Math.round(P*1000);
        return {uit:P*t,eenheden:['kWh','kilowattuur'],vraag:`${app} met een vermogen van <b>${W} W</b> staat <b>${t} uur</b> aan. Hoeveel energie gebruikt hij in kWh?`,
          formule:'E = P x t',om:`${W} W = ${RK(P)} kW`,invul:`${RK(P)} x ${t}`,fout:[[W*t,'Je rekende niet om. Maak eerst van watt kilowatt (: 1000).'],[P/t,'Je deelde. Energie = vermogen x tijd.'],[P+t,'Je telde op. Vermenigvuldig.']],
          waaromVraag:'Waarom reken je de watt eerst om naar kilowatt?',waaromOpties:['Kilowattuur is kilowatt x uur','Omdat watt te klein is','Omdat je altijd door 1000 deelt']} }
      return {uit:P*t,eenheden:['kWh','kilowattuur'],vraag:`${app} met een vermogen van <b>${RK(P)} kW</b> staat <b>${t} uur</b> aan. Hoeveel energie gebruikt hij in kWh?`,
        formule:'E = P x t',invul:`${RK(P)} x ${t}`,fout:[[P/t,'Je deelde. Energie = vermogen x tijd.'],[t/P,'Je deelde de tijd door het vermogen.'],[P+t,'Je telde op. Vermenigvuldig.']],
        waaromVraag:'Waarom vermenigvuldig je vermogen en tijd?',waaromOpties:['Elk uur gebruikt het apparaat P kilowattuur','Omdat energie altijd groot is','Omdat watt en uur hetzelfde zijn']} } });
  if(n>=10) rekenLD({id:`K${n}.rk-druk`,niv:n,dom:'K',sub:'kracht',naam:'Rekenen met druk',
    uitleg:'Druk = kracht : oppervlakte (p = F : A). Met newton en m² krijg je pascal (Pa); met N en cm² krijg je N/cm².',
    gen:r=>{ const A=r.pick([2,4,5,10,20,25,50]); const p=r.pick([2,3,5,8,10,12,20].filter(x=>x!==A)); /* uitkomst nooit gelijk aan een getal uit de som */  const F=p*A; const wat=r.pick(['Een kist','Een tafelpoot','Een schoen','Een blok']);
      if(n===12&&F%10===0&&A!==10){ const kg=F/10;   /* klas 3 havo/vwo: eerst de massa omrekenen naar kracht (1 kg geeft ongeveer 10 N) */
        return {uit:p,eenheden:['N/cm²','N/cm2','newton per vierkante centimeter'],vraag:`Een kist van <b>${kg} kg</b> staat op een oppervlakte van <b>${A} cm²</b>. Wat is de druk in N/cm²? Reken met 10 N per kg.`,
          formule:'p = F : A',om:`${kg} kg geeft ${F} N`,invul:`${F} : ${A}`,fout:[[kg/A,'Je rekende niet om. Maak eerst van kilogram newton (x 10).'],[F*A,'Je vermenigvuldigde. Druk = kracht : oppervlakte.'],[A/F,'Je deelde de oppervlakte door de kracht.']],
          waaromVraag:'Waarom reken je de kilogram eerst om naar newton?',waaromOpties:['Druk is kracht per cm², en kracht meet je in newton','Omdat kilogram te zwaar is','Omdat je altijd met 10 vermenigvuldigt']} }
      return {uit:p,eenheden:['N/cm²','N/cm2','newton per vierkante centimeter'],vraag:`${wat} drukt met een kracht van <b>${F} N</b> op een oppervlakte van <b>${A} cm²</b>. Wat is de druk?`,
        formule:'p = F : A',invul:`${F} : ${A}`,fout:[[F*A,'Je vermenigvuldigde. Druk = kracht : oppervlakte.'],[A/F,'Je deelde de oppervlakte door de kracht.'],[F-A,'Je trok af. Deel de kracht door de oppervlakte.']],
        waaromVraag:'Waarom wordt de druk groter als de oppervlakte kleiner wordt?',waaromOpties:['Dezelfde kracht komt op minder cm² terecht','Omdat de kracht groter wordt','Omdat oppervlakte en druk hetzelfde zijn']} } });
}
