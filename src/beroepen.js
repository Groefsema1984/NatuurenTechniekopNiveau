// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Beroepenkaart per domein (conceptkerndoel 29A, grote ronde 22-12) =====
// Op de domeinpagina staan twee beroepen bij dat domein, met in korte zinnen wat ze doen.
// De vragen over beroepen staan in src/inhoud/n8zr-beroepen.js. Er wordt niets bewaard.
// De domeinpagina zelf (ui.js) blijft ongewijzigd: deze kaart komt er via een wrapper onder.
// Per domein twee lijsten: groep 3-6 (jong) en vanaf groep 7 (oud), zodat de kaart bij de groep past.
const BEROEPEN = {
  jong:{
    M:[['Tandarts','Kijkt naar je tanden. Maakt gaatjes dicht.'],['Huisarts','Kijkt wat er is als je ziek bent. Geeft je raad of een medicijn.']],
    D:[['Dierenarts','Maakt zieke dieren beter. Geeft ook prikjes.'],['Boswachter','Zorgt voor het bos. Let op dieren en bomen.']],
    S:[['Bakker','Maakt brood van meel, water en gist.'],['Kok','Maakt eten klaar. Mengt en verwarmt het.']],
    K:[['Elektricien','Legt stroomdraden aan. Werkt veilig met stroom.'],['Monteur','Zoekt wat er kapot is. Maakt het weer.']],
    A:[['Weervrouw of weerman','Vertelt wat voor weer het wordt.'],['Astronaut','Reist naar de ruimte. Doet daar proeven.']],
    T:[['Fietsenmaker','Plakt banden. Maakt remmen en lampjes.'],['Programmeur','Schrijft code voor computers en apps.']],
  },
  oud:{
    M:[['Fysiotherapeut','Helpt je weer goed bewegen. Geeft oefeningen voor je spieren.'],['Medisch analist','Onderzoekt bloed en urine in het lab. De arts gebruikt de uitslag.']],
    D:[['Ecoloog','Onderzoekt hoe planten en dieren in een gebied samenleven.'],['Hovenier','Legt tuinen aan en onderhoudt ze. Plant, snoeit en maakt paden.']],
    S:[['Scheikundige','Onderzoekt stoffen. Maakt nieuwe stoffen, zoals medicijnen.'],['Apotheker','Maakt en geeft medicijnen. Legt uit hoe je ze neemt.']],
    K:[['Installateur','Plaatst zonnepanelen en warmtepompen. Sluit ze aan.'],['Werktuigbouwkundige','Ontwerpt machines. Rekent uit welke krachten erop werken.']],
    A:[['Meteoroloog','Meet wind, regen en luchtdruk. Voorspelt zo het weer.'],['Waterbouwkundige','Ontwerpt dijken en sluizen. Zo houden we droge voeten.']],
    T:[['Productontwerper','Bedenkt nieuwe spullen. Maakt eerst schetsen en een proefmodel.'],['Programmeur','Schrijft code voor computers en apps. Test of het werkt.']],
  }
};
function beroepenKaart(dom){
  const jong=!(typeof S!=='undefined'&&S&&S.niv>4), b=BEROEPEN[jong?'jong':'oud'][dom]; if(!b) return '';   // niveau 1-4 = groep 3-6
  return `<div class="wrap"><div class="kaart beroepkaart"><h3 class="kaartkop">Beroepen bij dit domein</h3>${b.map(([naam,wat])=>`<p class="klein"><b>${esc(naam)}</b><br>${esc(wat)}</p>`).join('')}</div></div>`;
}
(function(){ const oud=SCHERMEN.domein; SCHERMEN.domein=function(p){ const h=oud.call(this,p), v=VOET(), i=h.lastIndexOf(v);
  return i<0?h+beroepenKaart(p.dom):h.slice(0,i)+beroepenKaart(p.dom)+h.slice(i) } })();
