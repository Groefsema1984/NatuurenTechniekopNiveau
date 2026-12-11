// ===== Ouderoverzicht: wekelijks rapportje (sterk, moeite, tip voor thuis), te printen of te delen =====
// Gebruikt alleen wat al op het apparaat staat; er worden geen nieuwe persoonsgegevens verzameld.
// Tips: samen kijken, vragen stellen en uitproberen is thuis het krachtigst.
const THUISTIP = {
  // Natuur en techniek: samen kijken, vragen stellen en uitproberen werkt thuis het best. [jonger (t/m groep 8), ouder (klas 1-3)]
  lichaam:['Voel samen je hartslag in je pols, voor en na tien keer springen. Waarom gaat hij sneller?','Bekijk samen een kipkluifje of een botje van de slager: waar zat de spier vast, waar het gewricht?'],
  zintuig:['Doe een proefspel: proef met een dichtgeknepen neus een stukje appel en ui. Proef je het verschil?','Laat je kind een reactietijd meten met een vallende liniaal: hoeveel centimeter valt hij voordat je hem vangt?'],
  gezond:['Kijk samen bij het boodschappen doen welke producten in de Schijf van Vijf horen.','Vergelijk samen twee etiketten: hoeveel suiker zit er in 100 gram?'],
  dier:['Zoek samen in de tuin of het park een diertje en bekijk het met een loep. Hoeveel poten heeft het?','Kijk een natuurfilm en praat over hoe het dier is aangepast aan waar het leeft.'],
  plant:['Laat samen een boon kiemen op natte watten in een glas. Kijk elke dag wat er gebeurt.','Zet een plantje een week in het donker en vergelijk het met een plantje in het licht.'],
  samen:['Bedenk samen een voedselketen met dieren uit je eigen buurt: wie eet wie?','Praat over wat er gebeurt als één soort verdwijnt uit een voedselweb.'],
  eigen:['Zoek in huis dingen die drijven en zinken, of dingen die een magneet aantrekt.','Vergelijk materialen in huis: waarom is een pan van metaal en het handvat van plastic of hout?'],
  fase:['Kijk samen hoe een ijsblokje smelt op een bord in de zon en in de schaduw.','Laat een glas koud water op tafel staan: waar komen de druppels aan de buitenkant vandaan?'],
  reactie:['Los suiker op in warm en in koud water: waar gaat het sneller?','Doe samen azijn bij een schepje bakpoeder en praat over wat er ontstaat.'],
  kracht:['Laat een veer en een balletje vallen: welke is het eerst beneden, en waarom?','Fiets samen en praat over remmen, wrijving en waarom een helling zwaarder is.'],
  licht:['Speel met schaduwen van je hand bij een zaklamp: wanneer wordt de schaduw groter?','Tel bij onweer de seconden tussen flits en donder en reken uit hoe ver het is.'],
  energie:['Zoek samen in huis apparaten die stroom gebruiken. Welke kun je uitzetten als je ze niet gebruikt?','Bekijk samen de energiemeter: hoeveel stroom gebruik je op een dag?'],
  weer:['Kijk samen elke dag op een thermometer buiten en schrijf de temperatuur een week op.','Vergelijk het weerbericht met wat er echt gebeurde. Klopte de voorspelling?'],
  aarde:['Ga samen naar een dijk of rivier en praat over hoe Nederland zich tegen water beschermt.','Zoek samen op waar jullie drinkwater vandaan komt en hoe het wordt schoongemaakt.'],
  heelal:['Kijk een maand lang elke avond naar de maan en teken zijn vorm.','Zoek samen met een app met een sterrenkaart een planeet aan de avondhemel.'],
  onderzoek:['Bedenk samen een vraag en een eerlijk proefje om die te testen: verander maar één ding.','Laat je kind een verwachting opschrijven vóór een proefje, en daarna vergelijken met wat er gebeurde.'],
  ontwerp:['Bouw samen een brug van papier tussen twee boeken. Hoeveel muntjes houdt hij?','Laat je kind een oplossing ontwerpen voor een klein probleem in huis, en het daarna testen en verbeteren.'],
  techniek:['Kijk samen naar de tandwielen van een fiets: hoe vaak draait het achterwiel bij één keer trappen?','Haal samen een kapot apparaat uit elkaar (stekker eruit!) en zoek de onderdelen.']
};
// Wat ouders beter niet doen: één zin per onderdeel.
const NIET_DOEN = {
  lichaam:'Laat geen lijstjes botten of organen stampen; vraag liever wat een orgaan doet.',
  zintuig:'Zeg niet dat je met je tong alleen proeft; ruiken hoort er ook bij.',
  gezond:'Noem eten niet "goed" of "slecht"; praat over vaak en af en toe.',
  dier:'Geef niet meteen de naam van een dier; laat eerst kijken en beschrijven.',
  plant:'Zeg niet dat een plant zijn eten uit de grond haalt; een plant maakt zelf voedsel met licht.',
  samen:'Verdeel dieren niet in "goed" en "slecht"; elk dier heeft een plek in de natuur.',
  eigen:'Zeg niet dat zware dingen altijd zinken; het gaat om zwaar voor hun grootte.',
  fase:'Zeg niet dat de druppels op een koud glas door het glas heen komen; ze komen uit de lucht.',
  reactie:'Zeg niet dat opgeloste suiker weg is; hij zit er nog, in heel kleine deeltjes.',
  kracht:'Zeg niet dat zware dingen sneller vallen; zonder lucht vallen ze even snel.',
  licht:'Zeg niet dat je ogen licht uitzenden; licht komt van een lamp of de zon in je ogen.',
  energie:'Zeg niet dat stroom op is in een batterij als in een emmer; leg uit dat de batterij leeg raakt doordat er energie uit gaat.',
  weer:'Haal weer en klimaat niet door elkaar: één koude dag zegt niets over het klimaat.',
  aarde:'Doe niet alsof duurzaamheid alleen de taak van anderen is; begin samen met iets kleins.',
  heelal:'Zeg niet dat het in de zomer warmer is omdat de aarde dichter bij de zon staat.',
  onderzoek:'Geef niet vooraf het antwoord van een proefje; laat je kind het zelf ontdekken.',
  ontwerp:'Maak het ontwerp niet zelf af; een eerste versie die niet werkt, hoort erbij.',
  techniek:'Laat je kind nooit alleen aan stopcontacten of apparaten met de stekker erin werken.'
};
// In woorden in plaats van percentages: ouders zien inzet en groei, geen cijfer dat zorgen geeft.
const stand = b => b>=80?'stevig':b>=50?'op weg':b>0?'in opbouw':'nog niet geoefend';
function weekBegin(d=new Date()){ const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()); const dn=t.getDay()||7; t.setDate(t.getDate()-dn+1); return t.getTime() }
function ouderData(){
  const wb=weekBegin(); const n=S.niv;
  const geoefend=Object.entries(S.ld).filter(([id,x])=>LD[id]&&(x.u||x.l||0)>=wb).map(([id,x])=>({ld:LD[id],x}));
  const subs={}; geoefend.forEach(({ld,x})=>{ const k=ld.dom+'|'+ld.sub; (subs[k]=subs[k]||{dom:ld.dom,sub:ld.sub,b:[],n:0}).b.push(x.b); subs[k].n+=x.n||0 });
  const lijst=Object.values(subs).map(s=>Object.assign(s,{gem:Math.round(s.b.reduce((a,b)=>a+b,0)/s.b.length)}));
  const sterk=lijst.filter(s=>s.gem>=70).sort((a,b)=>b.gem-a.gem).slice(0,3);
  let moeite=lijst.filter(s=>s.gem<55).sort((a,b)=>a.gem-b.gem).slice(0,3);
  const fbNieuw=fbOpen().filter(([k,f])=>(f.t||0)>=wb);
  if(!moeite.length){ const m={}; fbOpen().forEach(([k])=>{ const l=LD[k]; const key=l.dom+'|'+l.sub; m[key]=m[key]||{dom:l.dom,sub:l.sub,gem:ldS(k).b,b:[],n:0} }); moeite=Object.values(m).slice(0,2) }
  const min=Math.round((S.week&&S.week[weekId()]||0)/60);
  return {n,min,geoefend:geoefend.length,sterk,moeite,fbNieuw:fbNieuw.length,dom:DOMEINEN.map(d=>({d,b:domB(n,d.id)}))};
}
function ouderTekst(o){
  const naam=S.naam.split(' ')[0];
  const r=[`Natuur & Techniek op Niveau · weekoverzicht van ${naam} (${S.klas}), week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}`,'',
    `Niveau ${o.n}${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' ('+NIVEAUS[o.n-1].ref+')':''}. Deze week ${o.min} minuten geoefend aan ${o.geoefend} ${o.geoefend===1?'onderwerp':'onderwerpen'}.`,
    'Per domein: '+o.dom.map(x=>`${x.d.naam}: ${stand(x.b)}`).join(', ')+'.',''];
  r.push('Gaat goed: '+(o.sterk.length?o.sterk.map(s=>subVan(s.dom,s.sub).naam).join(', '):'nog niets duidelijk sterk deze week; meer oefenen helpt.'));
  r.push('Kost nog moeite: '+(o.moeite.length?o.moeite.map(s=>subVan(s.dom,s.sub).naam).join(', '):'niets opvallends.'));
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null; if(tip) r.push('','Tip voor thuis: '+tip[S.niv<=6?0:1]);
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null; if(niet) r.push('Doe liever niet: '+niet);
  return r.join('\n');
}
SCHERMEN.ouders=function(){
  const o=ouderData(), naam=esc(S.naam.split(' ')[0]);
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null;
  const chip=s=>`<li><b style="color:${DOM[s.dom].k}">${esc(subVan(s.dom,s.sub).naam)}</b> <span class="zacht">${esc(DOM[s.dom].naam)}</span></li>`;
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null;
  return `<div class="wrap smal ouders"><div class="top"><h1>Voor ouders</h1><span class="chip">Week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}</span></div>
   <div class="kaart"><p style="margin-top:0">Dit is het weekoverzicht van <b>${naam}</b> (${esc(S.klas)}), nu op <b>niveau ${o.n}</b>${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' · '+esc(NIVEAUS[o.n-1].ref):''}.</p>
    <div class="statstrook"><div><b>${o.min}</b><span>minuten deze week</span></div><div><b>${o.geoefend}</b><span>onderwerpen geoefend</span></div><div><b>${o.fbNieuw}</b><span>nieuwe fouten om te herhalen</span></div></div>
    <div style="margin-top:14px">${o.dom.map(x=>`<div class="minirij"><span>${esc(x.d.kort||x.d.naam)}</span>${balk(x.b,x.d.k)}<b>${stand(x.b)}</b></div>`).join('')}</div></div>
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--goed)">Gaat goed</span>${o.sterk.length?`<ul class="ouderlijst">${o.sterk.map(chip).join('')}</ul>`:`<p class="zacht">Deze week nog niets duidelijk sterk. Een paar korte oefenmomenten helpen al.</p>`}
    <span class="eyebrow" style="color:var(--fout);display:block;margin-top:14px">Kost nog moeite</span>${o.moeite.length?`<ul class="ouderlijst">${o.moeite.map(chip).join('')}</ul>`:`<p class="zacht">Niets opvallends.</p>`}</div>
   ${tip?`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Tip voor thuis</span><p>${esc(tip[S.niv<=6?0:1])}</p>${niet?`<p><b>Doe liever niet:</b> ${esc(niet)}</p>`:''}<p class="zacht klein">Kort en vaak werkt beter dan lang: tien minuten per dag is genoeg. Samen lezen en erover praten helpt het meest. Vraag vooral: "Hoe weet je dat?" Leert uw kind een regel anders dan u gewend bent? Laat het uitleggen; de school gebruikt vaste stappen.</p></div>`:''}
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:#2E7D32">Samen naar buiten</span><p>Kies een natuurgebied bij u in de buurt en de leeftijd van uw kind. U krijgt opdrachten, een zoekkaart voor dit seizoen en een natuurdagboek om te printen.</p><button class="knop klein" onclick="go('buiten')">🌳 Natuur buiten</button></div>
   <p class="zacht klein" style="margin-top:14px">Wat de woorden betekenen: <b>stevig</b> = gaat meestal goed, <b>op weg</b> = gaat steeds beter, <b>in opbouw</b> = net begonnen of nog lastig. Het niveau in de app is een indicatie, geen schooloordeel. Wie ziet wat: de docent ziet de voortgang en fouten van de klas; ouders zien alleen dit overzicht op het apparaat van hun kind.</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="ouderKopieer()">Tekst kopiëren</button><button class="knop zacht" onclick="go('home')">Terug</button></div></div>`;
};
function ouderKopieer(){ const t=ouderTekst(ouderData()); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>melding('Gekopieerd. Plak het in een mail of app.')).catch(()=>{ prompt('Kopieer deze tekst:',t) }) }
