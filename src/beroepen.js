// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Beroepenkaart per domein (conceptkerndoel 29A, grote ronde 22-12) =====
// Op de domeinpagina staan twee beroepen bij dat domein, met in korte zinnen wat ze doen.
// De vragen over beroepen staan in src/inhoud/n8zr-beroepen.js. Er wordt niets bewaard.
// De domeinpagina zelf (ui.js) blijft ongewijzigd: deze kaart komt er via een wrapper onder.
const BEROEPEN = {
  M:[['Tandarts','Kijkt of je tanden gezond zijn. Maakt gaatjes dicht.'],['Fysiotherapeut','Helpt je weer goed bewegen. Geeft oefeningen voor je spieren.']],
  D:[['Dierenarts','Maakt zieke dieren beter. Geeft ook prikjes tegen ziektes.'],['Boswachter','Zorgt voor het bos. Let op dieren, bomen en bezoekers.']],
  S:[['Bakker','Maakt brood van meel, water en gist. De oven doet de rest.'],['Scheikundige','Onderzoekt stoffen. Maakt nieuwe stoffen, zoals medicijnen.']],
  K:[['Elektricien','Legt stroomdraden aan in huizen. Werkt veilig met stroom.'],['Installateur','Plaatst zonnepanelen en warmtepompen. Sluit ze aan.']],
  A:[['Meteoroloog','Meet wind, regen en luchtdruk. Voorspelt zo het weer.'],['Waterbouwkundige','Ontwerpt dijken en sluizen. Zo houden we droge voeten.']],
  T:[['Programmeur','Schrijft code voor computers en apps. Test of het werkt.'],['Productontwerper','Bedenkt nieuwe spullen. Maakt eerst schetsen en een proefmodel.']],
};
function beroepenKaart(dom){
  const b=BEROEPEN[dom]; if(!b) return '';
  return `<div class="wrap"><div class="kaart beroepkaart"><h3 class="kaartkop">Beroepen bij dit domein</h3>${b.map(([naam,wat])=>`<p class="klein"><b>${esc(naam)}</b><br>${esc(wat)}</p>`).join('')}</div></div>`;
}
(function(){ const oud=SCHERMEN.domein; SCHERMEN.domein=function(p){ const h=oud.call(this,p), v=VOET(), i=h.lastIndexOf(v);
  return i<0?h+beroepenKaart(p.dom):h.slice(0,i)+beroepenKaart(p.dom)+h.slice(i) } })();
