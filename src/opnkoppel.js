// ===== Koppelen en de Op Niveau-app: haakjes voor Natuur & Techniek · © 2026 Op Niveau =====
// ui.js blijft gelijk aan de motor; daarom haken gezin.js (koppellink, iPad-beginscherm) en opnapp.js (winkel-app, startscherm,
// gratis instaptoets ?test=1, Slimme Start) hier aan go() en start() vast, net als in ui.js van Taal.
const _goZonderOpn = go;
go = function (naam, p) {
  const r = _goZonderOpn.apply(this, arguments);
  try { if (typeof opnKnop === 'function') opnKnop(scherm, scherm === 'welkom' || scherm === 'voorpagina'); } catch (e) { }
  return r;
};
// opstart: een koppelcode uit de link of het cookie gaat via gezinOpstart (al gekoppeld: gewoon verder of terug naar op-niveau.nl)
const _startZonderOpn = start;
start = function () {
  if (GEZIN_KOPPEL && GEZIN.url) {
    laad();
    if (gezinOpstart()) return;
    // al gekoppeld: de motor mag de code niet nog eens gebruiken, dus even zonder ouderomgeving door de gewone opstart
    const u = GEZIN.url; GEZIN.url = '';
    try { return _startZonderOpn.apply(this, arguments); } finally { GEZIN.url = u; }
  }
  return _startZonderOpn.apply(this, arguments);
};
