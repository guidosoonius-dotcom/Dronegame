// Het oosten van de stad: het plein voor de Chocoladefabriek, de Tiendewegbrug met het regenboogzebrapad, en wat er langs de singel op straat staat. En de palen en bakken langs de Kleiweg, de Nieuwehaven en de Groeneweg (noord.json).
// Palen, bakken, hokjes, stoplichten en de bolpalen staan waar de gemeente ze op de kaart heeft (tools/stad/punten.py); het plein zelf is van foto's en de luchtfoto overgenomen.
// In `k` zit wat dik genoeg is om tegenaan te vliegen, in `los` wat je alleen ziet.
import { kaart, STROOK } from './bieb';
import { MAT, type Bouwer, type Kleur } from './bouwer';
import NOORD from './data/noord.json';
import PUNTEN from './data/oost.json';
import { vlag } from './gevelhulp';
import { snoer, type V3 } from './grapvormen';
import { bol } from './rond';

const STAAL: Kleur = [54, 58, 62], WIT: Kleur = [232, 230, 222], HOUT: Kleur = [122, 92, 62], BETON: Kleur = [146, 140, 128], ZWART: Kleur = [24, 24, 26];
type XY = readonly [number, number]; const punten = (l: number[][]) => l as unknown as XY[];
/** Het plein: hier zijn de palen dikke bollen van beton, in een boog om de bocht van de weg. */
const opPlein = ([x, y]: XY) => x > 417 && x < 438.5 && y > 78 && y < 104.5;

function paal(b: Bouwer, [x, y]: XY) { b.zet(x, 0, -y).verf(STAAL, MAT.glans).ring(0, 0, 0.06, 0.06, 0, 0.92, 6).ring(0, 0, 0.06, 0.02, 0.92, 0.98, 6).verf(WIT).ring(0, 0, 0.063, 0.063, 0.7, 0.82, 6); }
function bolpaal(b: Bouwer, [x, y]: XY) { b.zet(x, 0, -y).verf(BETON).ring(0, 0, 0.2, 0.17, 0, 0.1, 9); bol(b, 0, 0.4, 0, 0.35, 11, 7); }
function bak(b: Bouwer, [x, y]: XY) { b.zet(x, 0, -y).verf([52, 74, 62], MAT.glans).ring(0, 0, 0.23, 0.26, 0.2, 0.95, 10).ring(0, 0, 0.29, 0.29, 0.95, 1.02, 10).ring(0, 0, 0.29, 0.05, 1.02, 1.14, 10).verf(ZWART).schijf(0, 0.96, 0, 0.24, 10).ring(0, 0, 0.05, 0.05, 0, 0.2, 5); }
/** Een ondergrondse container: alleen de inwerpzuil staat boven de straat. */
function container(b: Bouwer, [x, y]: XY, w: number) { b.zet(x, 0, -y, w).verf([112, 114, 112], MAT.glans).blok(-0.95, 0, -0.95, 0.95, 0.03, 0.95, 'o').verf([44, 48, 48]).blok(-0.42, 0.03, -0.42, 0.42, 0.98, 0.36, 'o').vlak([-0.42, 0.98, 0.36], [0.42, 0.98, 0.36], [0.42, 1.32, -0.14], [-0.42, 1.32, -0.14]).blok(-0.42, 0.98, -0.42, 0.42, 1.32, -0.14, 'o').verf([226, 178, 40]).vlak([-0.25, 0.5, 0.365], [0.25, 0.5, 0.365], [0.25, 0.8, 0.365], [-0.25, 0.8, 0.365]); }
/** Een bushokje: een dak op vier staanders, een ruit van dunne stijlen, een bank en aan één kant een verlichte lijst met een kaas erin. De open kant is +z. */
function hokje(k: Bouwer, los: Bouwer, [x, y]: XY, w: number) {
  k.zet(x, 0, -y, w).verf(STAAL, MAT.glans).blok(-1.95, 2.34, -0.7, 1.95, 2.46, 0.72); for (const [a, c] of [[-1.85, -0.62], [1.85, -0.62], [-1.85, 0.3], [1.85, 0.3]]) k.blok(a - 0.04, 0, c - 0.04, a + 0.04, 2.34, c + 0.04, 'bo');
  los.zet(x, 0, -y, w).verf(STAAL, MAT.glans); for (const h of [0.14, 2.24]) los.blok(-1.85, h - 0.03, -0.64, 1.85, h + 0.03, -0.6); for (const a of [-0.92, 0, 0.92]) los.blok(a - 0.02, 0.14, -0.64, a + 0.02, 2.24, -0.6, 'bo'); los.verf([206, 214, 214], MAT.glans).blok(-1.83, 1.28, -0.632, 1.83, 1.36, -0.608);
  k.verf(HOUT).blok(-1.2, 0.43, -0.52, 0.8, 0.48, -0.14); los.verf(STAAL, MAT.glans); for (const a of [-1, 0.6]) los.blok(a - 0.03, 0, -0.36, a + 0.03, 0.43, -0.3, 'bo');
  k.verf(STAAL, MAT.glans).blok(1.78, 0.3, -0.62, 1.92, 2.12, 0.42); for (const s of [-1, 1]) { const u = s < 0 ? 1.775 : 1.925, p = (z: number, h: number): V3 => [u, h, z]; los.verf([255, 214, 150], MAT.lamp).vlak(...(s < 0 ? [p(-0.52, 0.42), p(0.32, 0.42), p(0.32, 2), p(-0.52, 2)] : [p(0.32, 0.42), p(-0.52, 0.42), p(-0.52, 2), p(0.32, 2)]) as [V3, V3, V3, V3]);
    los.verf([206, 120, 20], MAT.lamp); for (let i = 0; i < 12; i++) { const q = (j: number): V3 => [u + s * 0.006, 1.24 + Math.sin((j / 12) * 2 * Math.PI) * 0.25, -0.1 - s * Math.cos((j / 12) * 2 * Math.PI) * 0.31]; los.drie([u + s * 0.006, 1.24, -0.1], q(i), q(i + 1)); } }
}
/** Een stoplicht met drie lampen, dat naar `w` kijkt. `aan` telt van boven: rood, oranje, groen. */
function sein(k: Bouwer, los: Bouwer, [x, y]: XY, w: number, aan: 0 | 1 | 2) {
  k.zet(x, 0, -y, w).verf(STAAL, MAT.glans).ring(0, 0, 0.065, 0.055, 0, 3.35, 6); k.verf(ZWART).blok(-0.15, 2.4, 0.02, 0.15, 3.3, 0.24); los.zet(x, 0, -y, w).verf(WIT).vlak([-0.24, 2.3, 0.05], [0.24, 2.3, 0.05], [0.24, 3.4, 0.05], [-0.24, 3.4, 0.05]).verf([30, 32, 34]).vlak([0.24, 2.3, 0.045], [-0.24, 2.3, 0.045], [-0.24, 3.4, 0.045], [0.24, 3.4, 0.045]);
  const LAMP: Kleur[] = [[255, 62, 34], [255, 170, 40], [70, 255, 130]], DOF: Kleur[] = [[58, 14, 12], [58, 40, 12], [12, 48, 28]]; for (let i = 0; i < 3; i++) los.verf(i === aan ? LAMP[i] : DOF[i], i === aan ? MAT.lamp : MAT.glans).rondel(0, 3.14 - i * 0.29, 0.247, 0.105, 12);
}
function mast(k: Bouwer, los: Bouwer, [x, y]: XY, hoog: number, banen: Kleur[]) { k.zet(x, 0, -y).verf(BETON).ring(0, 0, 0.24, 0.2, 0, 0.12, 8).verf(WIT, MAT.glans).ring(0, 0, 0.075, 0.045, 0.1, hoog, 8); bol(k.verf([214, 176, 82], MAT.glans), 0, hoog + 0.06, 0, 0.09, 7, 4); vlag(los.zet(x, 0, -y, 0.62), 0.02, hoog - 0.25, 0, banen, 2.6, 1.7); }
const GOUDS: Kleur[] = [[178, 36, 40], WIT, [178, 36, 40]];

/** Het zebrapad naar het park: witte banen met daartussen de kleuren van de regenboog, in twee stukken met een middenberm. Op de luchtfoto telt het eerste stuk vijf banen en het tweede drie. */
function zebra(b: Bouwer) {
  b.zet(); const punt = (i: number, t: number): V3 => [366.85 + 0.96 * i + 1.02 * t, 0.022, -(97.95 + 0.26 * i - 3.95 * t)], baan = (i: number, breed: number, k: Kleur) => b.verf(k).vlak(punt(i, 1), punt(i + breed, 1), punt(i + breed, 0), punt(i, 0));
  const REGEN: Kleur[] = [[126, 62, 150], [44, 98, 178], [46, 148, 90], [232, 196, 48], [226, 124, 40], [204, 52, 46]]; for (const [van, n] of [[0, 5], [6.35, 3]] as const) for (let i = 0; i < n; i++) { baan(van + i, 0.5, WIT); baan(van + i - 0.5, 0.5, REGEN[(i + (van ? 1 : 0)) % 6]); if (i === n - 1) baan(van + i + 0.5, 0.5, REGEN[(n + (van ? 1 : 0)) % 6]); }
}

/** Een houten bak met bamboe, zoals ze om het terras staan. */
function bamboe(b: Bouwer, x: number, y: number, w: number, lang: number) {
  b.zet(x, 0, -y, w).verf([104, 76, 52]).blok(-lang / 2, 0.06, -0.26, lang / 2, 0.62, 0.26, 'o').verf([66, 50, 38]).vlak([-lang / 2 + 0.05, 0.625, 0.21], [lang / 2 - 0.05, 0.625, 0.21], [lang / 2 - 0.05, 0.625, -0.21], [-lang / 2 + 0.05, 0.625, -0.21]);
  const n = Math.max(2, Math.round(lang / 0.42)); for (let i = 0; i < n; i++) { const u = -lang / 2 + ((i + 0.5) / n) * lang, a = i * 2.4 + x, h = 1.15 + 0.4 * Math.abs(Math.sin(i * 3.7 + y)), c = Math.cos(a) * 0.46, s = Math.sin(a) * 0.46; for (const [p, q] of [[c, s], [-s, c]]) b.plant([[u - p, 0.58, -q * 0.6], [u + p, 0.58, q * 0.6], [u + p * 1.25, 0.58 + h, q * 0.75], [u - p * 1.25, 0.58 + h, -q * 0.75]], 1, i % 2 > 0); }
}
/** Het terras bij de noordhoek van het gebouw: palen met lichtsnoeren erom, bakken bamboe ertussen. */
const HOEK_: XY[] = [[430.4, 96.9], [436.9, 97.9], [439.6, 95.2], [440.4, 89.6], [434.6, 88.7], [430.9, 91.9]];
function terras(k: Bouwer, los: Bouwer) {
  for (const [x, y] of HOEK_) k.zet(x, 0, -y).verf(HOUT).blok(-0.055, 0, -0.055, 0.055, 2.95, 0.055, 'o'); los.zet(); const top = ([x, y]: XY): V3 => [x, 2.86, -y]; for (let i = 0; i < 6; i++) snoer(los, top(HOEK_[i]), top(HOEK_[(i + 1) % 6]), 0.28); snoer(los, top(HOEK_[0]), top(HOEK_[3]), 0.4); snoer(los, top(HOEK_[1]), top(HOEK_[4]), 0.4);
  for (const [x, y, w, l] of [[433.6, 97.6, 0.15, 3.2], [430.5, 94.3, 1.45, 2.6], [432.5, 90.1, -0.72, 2.4], [440.3, 92.4, 1.7, 2.6]]) bamboe(los, x, y, w, l);
}
/** Het hek van stalen spijlen tussen de fabriek en het witte pand ernaast. */
function poort(k: Bouwer, los: Bouwer) {
  const a = kaart(STROOK.west + 0.2, STROOK.v1 + 0.1), b: XY = [441.6, 101.6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]); k.zet(a[0], 0, -a[1], w).verf([176, 180, 178], MAT.glans); for (const h of [0.14, 2.06]) k.blok(0, h, -0.03, l, h + 0.06, 0.03); los.zet(a[0], 0, -a[1], w).verf([176, 180, 178], MAT.glans); for (let i = 0; i <= l / 0.13; i++) los.blok(i * 0.13 - 0.012, 0.17, -0.012, i * 0.13 + 0.012, 2.08, 0.012, 'bo');
}

export function bouwOost(k: Bouwer, los: Bouwer) {
  k.nr = -1; los.nr = -1; for (const p of punten([...PUNTEN.paal, ...NOORD.paal])) (opPlein(p) ? bolpaal : paal)(k, p); for (const p of punten([...PUNTEN.bak, ...NOORD.bak])) bak(k, p); for (const p of punten([...PUNTEN.container, ...NOORD.container])) container(k, p, p[0] < 0 ? 0.7 : 0.55);
  for (const p of punten(PUNTEN.abri)) hokje(k, los, p, p[0] < 375 ? 1.46 : 1.46 + Math.PI); punten(PUNTEN.sein).forEach((p, i) => { const [mx, my] = p[0] > 420 ? [435, 29.5] : p[0] < 300 ? [255, 34] : [368, 105]; sein(k, los, p, Math.atan2(p[0] - mx, -(p[1] - my)), i % 3 ? 0 : 2); });
  for (const [x, y] of punten(PUNTEN.vlag)) mast(k, los, [x + 0.35, y - 0.75], 7.6, GOUDS); mast(k, los, [425.2, 88.2], 8, GOUDS); zebra(los); terras(k, los); poort(k, los);
}
