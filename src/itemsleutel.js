// ===== Dezelfde vraag maar één keer per ronde · © 2026 Op Niveau =====
// Vaste regel (Sander, 12-12): in één oefenronde, toets of instaptoets komt dezelfde vraag hooguit één keer voor,
// ook niet in een andere vorm (typen, meerkeuze, koppelen, volgorde) en ook niet met andere keuzes.
// Daarom ontdubbelen we op inhoud: vraagtekst + leestekst + goed antwoord, los van de vorm.
// ui.js en toets.js blijven gelijk aan de motor; dit bestand haakt aan toonItem() en naarSpiegel() vast.
const sleutelNorm = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').toLowerCase()
  .replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
function itemSleutel(it) {
  if (!it) return '';
  const ld = LD[it.ld] || {};
  let goed = '';
  try {
    if (ld.antw) goed = [].concat(ld.antw(it.v))[0];
    else if (ld.opties) goed = ld.opties(it.v).filter(o => o[1]).map(o => o[0]).join(' ');
    else if (it.antw != null) goed = [].concat(it.antw)[0];
    else goed = (it.opties || []).filter(o => o.goed).map(o => o.t).join(' ');
  } catch (e) { }
  let vraag = it.vraag;
  if (!sleutelNorm(vraag)) vraag = (typeof vraagTekstVan === 'function' ? vraagTekstVan(it) : '') + ' ' + JSON.stringify(it.paren || (it.stappen || []).map(s => s[0]) || '');
  return [sleutelNorm(vraag), sleutelNorm(it.tekst), sleutelNorm(goed)].join('|');
}
// Geeft een item terug dat nog niet in 'gezien' staat: eerst hetzelfde leerdoel in dezelfde vorm, daarna (bij oefenen) een volgend leerdoel.
function uniekItem(it, gezien) {
  if (!it || it.df || !gezien.includes(itemSleutel(it))) return it;
  for (let i = 0; i < 30; i++) {
    let n; try { n = maakItem(it.ld, { trede: it.trede, vorm: it.vorm, bron: it.bron }) } catch (e) { continue }
    if (n && n.vorm === it.vorm && !gezien.includes(itemSleutel(n))) return n;
  }
  if (typeof SES !== 'undefined' && SES && SES.soort === 'oefen' && typeof volgende === 'function') {
    for (let i = 0; i < 15; i++) {
      let n; try { n = volgende(Object.assign({}, SES.ctx, { recent: SES.recent || [] })) } catch (e) { n = null }
      if (n && !gezien.includes(itemSleutel(n))) return n;
    }
  }
  // nog steeds dubbel (een leerdoel met weinig vragen): een buur-leerdoel uit hetzelfde onderdeel of domein, zelfde vorm, zelfde niveau eerst
  const buren = LDS.filter(l => l.id !== it.ld && l.dom === it.dom && l.niv <= it.niv)
    .sort((a, b) => ((b.sub === it.sub) - (a.sub === it.sub)) || (b.niv - a.niv) || (Math.random() - .5));
  for (const l of buren.slice(0, 25)) {
    let n; try { n = maakItem(l.id, { trede: it.trede, vorm: it.vorm, bron: it.bron }) } catch (e) { continue }
    if (n && n.vorm === it.vorm && !gezien.includes(itemSleutel(n))) return n;
  }
  return it;
}
function ontdubbelInRonde(it) {
  if (typeof SES === 'undefined' || !SES || !it || it._rondeSleutel) return it;
  const gezien = SES.gezien = SES.gezien || [];
  const nieuw = uniekItem(it, gezien);
  if (nieuw !== it) {
    if (Array.isArray(SES.items) && SES.items[SES.i] === it) SES.items[SES.i] = nieuw;
    if (Array.isArray(SES.blok) && SES.blok[SES.bi] === it) SES.blok[SES.bi] = nieuw;
  }
  nieuw._rondeSleutel = itemSleutel(nieuw);
  gezien.push(nieuw._rondeSleutel);
  return nieuw;
}
const _toonItemZonderOntdubbel = toonItem;
toonItem = function (it) { return _toonItemZonderOntdubbel.call(this, ontdubbelInRonde(it)) };
const _naarSpiegelZonderOntdubbel = naarSpiegel;
naarSpiegel = function () {
  const r = _naarSpiegelZonderOntdubbel.apply(this, arguments);
  try { if (Q && Q.it) { const n = ontdubbelInRonde(Q.it); if (n !== Q.it) { Q.it = n; go('quiz') } } } catch (e) { }
  return r;
};
