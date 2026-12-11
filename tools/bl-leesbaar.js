// Kopie van doorsturen-op-niveau tools/bl-leesbaar.js (Begrijpend Lezen). Bij een wijziging daar: hier ook bijwerken.
// Leesbaarheid van een tekst voor Begrijpend lezen.
// - zl: gemiddelde zinslengte in woorden
// - lang: percentage lange woorden (meer dan 6 letters)
// - lix: zl + lang (LIX, taalonafhankelijke leesbaarheidsindex: hoe hoger, hoe moeilijker)
// - douma: Flesch-Douma, de Nederlandse Flesch-formule (hoe hoger, hoe makkelijker)
// NORM per leesniveau (1 = groep 3 ... 6 = groep 8): richtwaarden, afgestemd op de teksten die bij dat niveau passen.
const NORM = {
  1: { w: [30, 90], zl: 7, lix: [0, 22], vraagzin: 8 },
  2: { w: [60, 140], zl: 8.5, lix: [0, 26], vraagzin: 10 },
  3: { w: [110, 220], zl: 10.5, lix: [14, 31], vraagzin: 12 },
  4: { w: [150, 280], zl: 12, lix: [18, 35], vraagzin: 13 },
  5: { w: [170, 330], zl: 13, lix: [20, 41], vraagzin: 15 },
  6: { w: [220, 420], zl: 15, lix: [26, 48], vraagzin: 16 },
  // middelbare school, vmbo-niveau 2F (fase 1 VO)
  7: { w: [240, 460], zl: 15, lix: [24, 50], vraagzin: 17 },
  8: { w: [260, 540], zl: 16, lix: [27, 52], vraagzin: 17 },
  9: { w: [290, 620], zl: 17, lix: [30, 55], vraagzin: 18 },
  // havo en vwo bovenbouw: 3F (10-11) en 4F (12)
  10: { w: [340, 720], zl: 18, lix: [34, 58], vraagzin: 19 },
  11: { w: [380, 800], zl: 19, lix: [37, 60], vraagzin: 20 },
  12: { w: [420, 900], zl: 20, lix: [40, 63], vraagzin: 20 }
};
const klinkers = /[aeiouyàáâäèéêëìíîïòóôöùúûü]+/g;
const lettergrepen = w => { const m = w.toLowerCase().replace(/[^a-zà-ÿ]/g, '').match(klinkers); return Math.max(1, m ? m.length : 1) };
function maat(tekst){
  const zinnen = tekst.al.flat();
  const woorden = zinnen.join(' ').split(/\s+/).filter(s => /[a-zA-Zà-ÿ0-9]/.test(s));
  const n = woorden.length, zl = n / zinnen.length;
  const lang = 100 * woorden.filter(s => s.replace(/[^a-zA-Zà-ÿ]/g, '').length > 6).length / n;
  const lgr = 100 * woorden.reduce((a, s) => a + lettergrepen(s), 0) / n;
  return { n, zl: +zl.toFixed(1), lang: +lang.toFixed(1), lix: +(zl + lang).toFixed(1), douma: Math.round(206.84 - 0.77 * lgr - 0.93 * zl) };
}
module.exports = { NORM, maat };
