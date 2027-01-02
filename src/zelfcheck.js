// ===== Zelfcheck: open opdracht zelf nakijken (gedeeld bestand, in elk vak gelijk) =====
// Regel (Sander 12-12): open schrijf-, spreek- en uitlegopdrachten blijven. De app geeft een gratis check
// (kernwoorden, lengte, checklist) en een kort advies. Het telt NOOIT mee voor het niveau.
// De tekst van het kind wordt NOOIT opgeslagen of verstuurd: geen S-veld, geen localStorage, geen server, geen AI.
//
// Gebruik:
//   html = zcHtml('uniek-id', {
//     vraag: 'Leg uit hoe een plant voedsel maakt.',
//     kern: ['fotosynthese', 'zonlicht|licht', 'bladgroen|chlorofyl'],   // | = één van deze woorden is goed
//     begrippen: ['fotosynthese'],          // optioneel: uitleg uit begrippen.json bij een gemist woord
//     min: 30, max: 120,                    // aantal woorden (optioneel)
//     checklist: ['Ik begin met een duidelijke zin.', 'Ik noem een voorbeeld.'],
//     voorbeeld: 'Een plant maakt voedsel met ...',  // optioneel, pas zichtbaar na de check
//     spreken: false,                       // true: kind spreekt het uit en vinkt alleen de checklist af (geen tekstvak)
//     klaar: r => {}                        // optioneel: krijgt alleen getallen {woorden, kern, kernGoed, vinkjes, vinkjesTotaal}
//   });
//   Zet html in de pagina; de knop roept zcNakijken('uniek-id') aan.
//   Begrippen laden (eenmalig, optioneel): zcLaadBegrippen('begrippen/begrippen.json').

const ZC = { opdr: {}, begrip: {} };

function zcLaadBegrippen(url) {
  return fetch(url).then(r => r.ok ? r.json() : null).then(j => { if (j && j.begrippen) Object.assign(ZC.begrip, j.begrippen); }).catch(() => {});
}

// kleine letters, zonder accenten en leestekens
function zcNorm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s-]/g, ' '); }
function zcWoorden(t) { return zcNorm(t).split(/\s+/).filter(Boolean); }

// Komt een kernwoord voor? Ook verbogen vormen tellen (planten, plantje, verdampt): de stam moet aan het begin van een woord staan.
// Een samenstelling telt alleen als ze in de kernlijst staat (keuring 16, punt 5 r3): 'cel|eicel|zaadcel', 'geld|zakgeld'.
// Een vrije regel voor woorddelen achteraan gaf te vaak een vals goed (scheidsrechter/echter, controleren/leren, voorbeelden/beelden).
function zcBevat(woorden, kern) {
  return String(kern).split('|').some(k => {
    const delen = zcWoorden(k); if (!delen.length) return false;
    if (delen.length > 1) { const zin = ' ' + woorden.join(' ') + ' '; return zin.includes(' ' + delen.join(' ') + ' '); }   // woordgroep: precies zo
    const d = delen[0], s = zcStam(d), vormen = zcVormen(d), stamMag = s.length >= 4 && !ZC_VOEGWOORD.has(d);
    return woorden.some(w => vormen.has(w) || (stamMag && w.startsWith(s))) || zcScheidbaar(woorden, d);
  });
}
const zcStam = w => w.length >= 6 ? w.slice(0, w.length - 2) : w;
// Functiewoorden: alleen als heel woord (geen vormen, geen stam): dans/dan, Alkmaar/maar, echt/echter.
const ZC_VOEGWOORD = new Set(['dan', 'dus', 'maar', 'want', 'en', 'of', 'als', 'omdat', 'doordat', 'zodat', 'terwijl', 'toen', 'tenzij', 'hoewel', 'noch', 'echter', 'toch']);
// Vormen van een kernwoord (keuring 16, 27-12): meervoud en verkleinwoord ook bij korte woorden (bus: bussen, busje, busjes)
// en meervoud met klinkerwissel (vraag: vragen, staat: staten). Een voegwoord heeft geen vormen (dan/dans, want/wanten).
// Verkleinwoord: -tje na een klinker of na een lange klank + l/n/r (stoeltje, deurtje), -etje na een korte klank + l/m/n/r
// (balletje, pennetje), anders -je (gasje, busje). Niet "gastje".
function zcVormen(d) {
  const v = new Set([d]); if (ZC_VOEGWOORD.has(d)) return v;
  [d + 's', d + 'en', d + 'je', d + 'jes'].forEach(x => v.add(x));
  if (/[aeiouy]$|[aeiou]{2}[lnr]$|[lnr]$/.test(d) && !/^(.*[^aeiou])?[aeiou][lnr]$/.test(d)) { v.add(d + 'tje'); v.add(d + 'tjes'); }
  const kort = d.match(/^(.*[^aeiou])?([aeiou])([bdfgklmnprst])$/); if (kort) { const dd = d + kort[3]; v.add(dd + 'en'); if (/[lmnr]/.test(kort[3])) { v.add(dd + 'etje'); v.add(dd + 'etjes'); } }
  const lang = d.match(/^(.*?)([aeou])\2([^aeiou])$/); if (lang) { const z = { f: 'v', s: 'z' }[lang[3]] || lang[3]; v.add((lang[1] || '') + lang[2] + z + 'en'); v.add((lang[1] || '') + lang[2] + lang[3] + 'en'); }
  if (/[aeiou][fs]$/.test(d)) v.add(d.slice(0, -1) + (d.endsWith('f') ? 'v' : 'z') + 'en');   // brief: brieven, huis: huizen
  return v;
}
// Gescheiden werkwoord (keuring 16, 27-12): "anders gooien ze het weg" telt voor weggooien/weggegooid. Alleen bij een werkwoord
// (kernwoord op -en of een voltooid deelwoord), alleen met echte vervoegingen van de rest (gooi, gooit, gooien, gooide, gegooid)
// en het partikel staat ná die vorm, zoals in een gewone zin ("Na het eten delen ze" is geen nadelen, punt 5 r3).
// Ook als één woord met ge- binnenin: opgelost, weggegooid, opgeruimd.
const ZC_PARTIKELS = ['terug', 'samen', 'door', 'over', 'weg', 'aan', 'uit', 'mee', 'toe', 'vast', 'los', 'op', 'af', 'in', 'om', 'na'];
function zcScheidbaar(woorden, d) {
  const p = ZC_PARTIKELS.find(x => d.startsWith(x) && d.length - x.length >= 4); if (!p) return false;
  let rest = d.slice(p.length); const deelwoord = /^ge[^e]/.test(rest) && /[dt]$/.test(rest);
  if (!deelwoord && !/en$/.test(rest)) return false;   // geen werkwoord: afweer, afstand, insect, aanmelding
  if (deelwoord) rest = rest.slice(2);   // weggegooid: gegooid -> gooid
  const stam = rest.replace(/(en|d|t)$/, '').replace(/([^aeiou])\1$/, '$1'), stammen = new Set([stam]);
  const cvc = stam.match(/^(.*[^aeiou])?([aeou])([^aeiou])$/); if (cvc && /en$/.test(rest) && !/([^aeiou])\1en$/.test(rest)) stammen.add((cvc[1] || '') + cvc[2] + cvc[2] + cvc[3]);   // eten: eet
  // verleden tijd met 't kofschip: -te/-ten na t, k, f, s, ch, p, anders -de/-den (ruimde, niet ruimte)
  const vormen = new Set(), heel = new Set(); stammen.forEach(x => { const t = /(t|k|f|s|ch|p)$/.test(x) ? 't' : 'd'; ['', 't', 'en', t + 'e', t + 'en'].forEach(u => vormen.add(x + u)); vormen.add('ge' + x + t); vormen.add('ge' + x + 'en'); heel.add(p + 'ge' + x + t); heel.add(p + 'ge' + x + 'en'); });
  vormen.add(rest);
  if (woorden.some(w => heel.has(w))) return true;
  return woorden.some((w, i) => w !== p && vormen.has(w) && woorden.indexOf(p, i + 1) > i);
}

// De check zelf: alleen getallen en lijsten met kernwoorden, nooit de tekst
function zcBeoordeel(tekst, o) {
  const w = zcWoorden(tekst), n = w.length;
  const kern = o.kern || [], mist = kern.filter(k => !zcBevat(w, k));
  const r = { woorden: n, kern: kern.length, kernGoed: kern.length - mist.length, mist: mist.map(k => String(k).split('|')[0]) };
  r.teKort = !o.spreken && o.min ? n < o.min : false;
  r.teLang = !o.spreken && o.max ? n > o.max : false;
  // Alleen losse kernwoorden, of "niet" vlak voor een kernwoord, is nog geen antwoord (vraag BL/16, ronde 28-12): dan geen "Sterk!"
  const isKern = x => kern.some(k => zcBevat([x], k));
  r.nietKern = w.some((x, i) => x === 'niet' && i + 1 < n && isKern(w[i + 1]));
  const zin = w.filter(x => ZC_ZINWOORD.has(x)).length, kw = w.filter(isKern).length;
  r.geenZin = !o.spreken && n >= 4 && (zin === 0 || (kw / n >= .5 && zin / n < .15));
  return r;
}
// Woorden die in een gewone zin bijna altijd voorkomen (lidwoorden, voornaamwoorden, hulpwerkwoorden, voegwoorden, voorzetsels). "niet" en "geen" tellen niet mee.
const ZC_ZINWOORD = new Set(['de', 'het', 'een', 'is', 'zijn', 'was', 'waren', 'wordt', 'worden', 'werd', 'heeft', 'hebben', 'had', 'kan', 'kunnen', 'moet', 'moeten', 'gaat', 'gaan', 'ze', 'hij', 'zij', 'het', 'die', 'dat', 'dit', 'deze', 'er', 'ik', 'je', 'jij', 'we', 'wij', 'u', 'hun', 'hen', 'zich', 'en', 'of', 'maar', 'want', 'omdat', 'dus', 'als', 'dan', 'doordat', 'zodat', 'in', 'op', 'met', 'van', 'voor', 'naar', 'door', 'bij', 'om', 'te', 'aan', 'uit', 'over', 'ook', 'wel', 'nog', 'al', 'zo', 'veel', 'meer', 'wat', 'wie', 'waar', 'waarom', 'hoe']);

// Kort advies, hoogstens drie zinnen, het belangrijkste eerst
function zcAdvies(r, o, open) {
  const zinnen = [];
  if (!o.spreken && r.woorden === 0) return ['Schrijf eerst je antwoord in het vak.'];
  if (r.teKort) zinnen.push(`Schrijf nog wat meer: minstens ${o.min} woorden. Nu zijn het er ${r.woorden}.`);
  if (r.mist.length) {
    const m = r.mist.slice(0, 2), b = m.map(k => ZC.begrip[k] && ZC.begrip[k].uitleg).find(Boolean);
    zinnen.push(`Ik zie ${m.map(k => '"' + k + '"').join(' en ')} nog niet. Zei je het in andere woorden? Dat is ook goed, als het hetzelfde betekent.` + (b && (o.begrippen || []).includes(m[0]) ? ` Weet je nog? ${m[0]}: ${b}` : ''));
  }
  if (open.length) zinnen.push('Kijk nog eens naar dit punt van de lijst: "' + open[0].replace(/\.$/, '') + '".');
  if (r.teLang && zinnen.length < 3) zinnen.push(`Maak het wat korter: hoogstens ${o.max} woorden.`);
  if ((r.geenZin || r.nietKern) && zinnen.length < 3) zinnen.push('Schrijf het in een hele zin. Vertel wat er gebeurt en waarom.');
  if (!zinnen.length) zinnen.push(o.spreken ? 'Goed gedaan! Je hebt alles van de lijst gedaan.' : 'Sterk! Je gebruikte de belangrijke woorden en je antwoord is goed van lengte.');
  return zinnen.slice(0, 3);
}

const zcEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function zcHtml(id, o) {
  ZC.opdr[id] = o;
  const lijst = (o.checklist || []).map((c, i) => `<label class="zcvink"><input type="checkbox" id="zc-${zcEsc(id)}-v${i}"> ${zcEsc(c)}</label>`).join('');
  const lengte = !o.spreken && (o.min || o.max) ? `<p class="klein zacht">${o.min && o.max ? `${o.min} tot ${o.max} woorden` : o.min ? `minstens ${o.min} woorden` : `hoogstens ${o.max} woorden`} · <span id="zc-${zcEsc(id)}-n">0 woorden</span></p>` : '';
  return `<div class="zelfcheck kaart" id="zc-${zcEsc(id)}">
    ${o.vraag ? `<p><b>${zcEsc(o.vraag)}</b></p>` : ''}
    ${o.spreken ? '<p class="klein zacht">Zeg je antwoord hardop, tegen iemand thuis of tegen jezelf. Vink daarna af wat je gedaan hebt.</p>'
      : `<textarea id="zc-${zcEsc(id)}-t" rows="6" autocomplete="off" aria-label="Jouw antwoord" data-zc-tel="${zcEsc(id)}"></textarea>${lengte}`}
    ${lijst ? `<div class="zclijst"><p class="klein"><b>Controleer zelf:</b></p>${lijst}</div>` : ''}
    <button class="knop" type="button" data-zc-na="${zcEsc(id)}">Kijk mijn antwoord na</button>
    <div class="zcadvies" id="zc-${zcEsc(id)}-a" aria-live="polite"></div>
    <p class="klein zacht">Je antwoord blijft op dit scherm. We bewaren het niet en sturen het nergens heen. Dit telt niet mee voor je niveau.</p>
  </div>`;
}

function zcTel(id) {
  const t = document.getElementById('zc-' + id + '-t'), n = document.getElementById('zc-' + id + '-n');
  if (t && n) { const k = zcWoorden(t.value).length; n.textContent = k + (k === 1 ? ' woord' : ' woorden'); }
}

function zcNakijken(id) {
  const o = ZC.opdr[id]; if (!o) return;
  const t = document.getElementById('zc-' + id + '-t'), tekst = t ? t.value : '';
  const r = zcBeoordeel(tekst, o);
  const vinkjes = (o.checklist || []).map((c, i) => { const v = document.getElementById('zc-' + id + '-v' + i); return v && v.checked; });
  const open = (o.checklist || []).filter((c, i) => !vinkjes[i]);
  const zinnen = zcAdvies(r, o, open);
  const a = document.getElementById('zc-' + id + '-a');
  if (a) a.innerHTML = `<div class="zcuitkomst">${zinnen.map(z => `<p>${zcEsc(z)}</p>`).join('')}</div>`
    + (o.voorbeeld && (o.spreken || r.woorden) ? `<details class="zcvoorbeeld"><summary>Bekijk een voorbeeldantwoord</summary><p>${zcEsc(o.voorbeeld)}</p></details>` : '');
  if (typeof o.klaar === 'function') o.klaar({ woorden: r.woorden, kern: r.kern, kernGoed: r.kernGoed, vinkjes: vinkjes.filter(Boolean).length, vinkjesTotaal: vinkjes.length });
}

// Geen onclick/oninput in de HTML (strenge CSP met alleen gehashte scripts): één luisteraar voor alle zelfchecks
if (typeof document !== 'undefined' && !ZC.luistert) {
  ZC.luistert = true;
  document.addEventListener('input', e => { const id = e.target && e.target.dataset && e.target.dataset.zcTel; if (id) zcTel(id); });
  document.addEventListener('click', e => { const k = e.target && e.target.closest && e.target.closest('[data-zc-na]'); if (k) zcNakijken(k.dataset.zcNa); });
}

if (typeof module !== 'undefined') module.exports = { zcNorm, zcWoorden, zcBevat, zcBeoordeel, zcAdvies, zcHtml, ZC };
