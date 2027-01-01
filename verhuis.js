/* verhuis.js: een vak verhuist van zijn eigen domein naar op-niveau.nl/<vak>/ (verhuisplan 24-12).
   Zet dit SYNCHROON bovenaan in de head van elke pagina, na de canonical:
     <script src="verhuis.js" data-nieuw="https://op-niveau.nl/burgerschap/"></script>
   Pas bij het omzetten (stap 6) komt data-aan erbij, plus op het oude domein:
     <meta http-equiv="refresh" content="0; url=https://op-niveau.nl/burgerschap/..." data-verhuis>
   (vak-sync haalt die meta weg op op-niveau.nl).
   Oud domein + data-aan: neemt de lokale opslag van het vak mee in het #-deel (gaat niet naar een server)
   en stuurt door naar hetzelfde pad op het nieuwe adres. Nieuw adres: leest die opslag in, overschrijft niets.
   Alles synchroon: geen await vóór location.replace. */
(function () {
  'use strict';
  var s = document.currentScript; if (!s) return;
  var nieuw = s.getAttribute('data-nieuw'); if (!nieuw) return;
  var N; try { N = new URL(nieuw) } catch (e) { return }
  var NOOIT = { 'gs-master': 1, 'opniveau-bron': 1 };
  function mee(k) { return !NOOIT[k] && k.indexOf('opniveau') !== 0 && (k.indexOf('opn-') !== 0 || k === 'opn-apparaat') }  /* nooit opniveau-* (aanmelding ouder), kwaliteitscontrole 1-1 */
  function b64(t) { return btoa(unescape(encodeURIComponent(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  function unb64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return decodeURIComponent(escape(atob(t))) }
  if (location.host === N.host) {
    var h = location.hash, m = h.match(/(^#|&)verhuis=([^&]*)/);
    if (!m) return;
    try {
      var d = JSON.parse(unb64(m[2]));
      for (var k in d) if (Object.prototype.hasOwnProperty.call(d, k) && mee(k) && localStorage.getItem(k) === null) localStorage.setItem(k, String(d[k]));
    } catch (e) {}
    var rest = h.replace(/(^#|&)verhuis=[^&]*/, '$1').replace(/^#&/, '#').replace(/&$/, '');
    try { history.replaceState(null, '', location.pathname + location.search + (rest === '#' ? '' : rest)) } catch (e) {}
    return;
  }
  if (!s.hasAttribute('data-aan')) return;
  /* alleen op het oude domein doorsturen, niet op een testserver of 127.0.0.1 */
  var oud = (s.getAttribute('data-oud') || '').split(/[ ,]+/).filter(Boolean);
  if (oud.indexOf(location.hostname.replace(/^www\./, '')) < 0) return;
  var pad = location.pathname.replace(/^\/+/, '');
  var doel = N.origin + N.pathname.replace(/\/?$/, '/') + pad + location.search;
  var data = {}, n = 0;
  try { for (var i = 0; i < localStorage.length; i++) { var key = localStorage.key(i); if (mee(key)) { data[key] = localStorage.getItem(key); n++ } } } catch (e) {}
  var hash = location.hash.replace(/^#/, '');
  if (n) { var x = b64(JSON.stringify(data)); if (x.length < 1500000) hash = (hash ? hash + '&' : '') + 'verhuis=' + x }
  location.replace(doel + (hash ? '#' + hash : ''));
})();
