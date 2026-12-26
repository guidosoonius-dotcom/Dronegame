// De Brugweg: een smalle grijze baan met aan beide kanten een rode fietsstrook, drempels met witte tanden, een parkeerstrook langs de noordkant en witte beton langs de slootkant. Waar de stroken lopen is nagemeten op de luchtfoto, om de paar meter.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { tekst } from '../../stad/letters';
import { BLAD, bladheg } from './groen';
import { opHelling } from './helling';
import { WEG } from './steen';

/** Oost, noord van de middellijn; dan de zuidelijke rode strook (van, tot) en de noordelijke (van, tot), in meters vanaf die lijn. */
const LIJN: [x: number, y: number, z0: number, z1: number, n0: number, n1: number][] = [
  [258, 163.86, -3.2, -2.25, 2.5, 3.8], [262, 164.02, -3.25, -2.3, 2.55, 3.9], [288, 165.15, -3.6, -2.52, 2.68, 4.05], [328, 166.77, -3.63, -2.53, 2.75, 3.95], [358, 167.93, -3.6, -2.6, 2.6, 3.95], [361, 168.05, -3.7, -2.35, 2.55, 3.85], [372.8, 169.2, -3.1, -1.3, 1.05, 2.6], [380, 169.84, -2.9, -1.5, 1, 2.4], [383, 170.04, -2.6, -1.5, 1, 2.4], [383.2, 170.05, -2.5, -2.5, 1, 2.4], [400, 171.17, -2.1, -2.1, 1.2, 2.7], [418.8, 172.41, -1.95, -1.95, 1.3, 2.75], [419, 172.42, -2, -0.85, 1.3, 2.75], [430, 173.15, -2.35, -0.85, 1.3, 2.65],
  [452, 174.61, -2.25, -1, 1.05, 2.6], [470, 175.47, -2.3, -0.9, 1.1, 2.55], [490, 176.36, -2.1, -0.65, 1.1, 2.5], [516, 177.52, -1.95, -0.55, 1.1, 2.55], [536, 178.41, -2.1, -0.5, 1.15, 2.55], [556, 179.39, -2, -0.45, 0.95, 2.45], [580, 180.76, -2.05, -0.4, 0.8, 2.25], [600, 181.9, -2, -0.5, 0.6, 2.05], [620, 182.86, -2.05, -0.5, 0.35, 2], [644, 183.84, -2.05, -0.45, 0.6, 2], [664, 184.66, -2, -0.6, 0.7, 2.1], [676, 185.15, -1.95, -0.5, 0.6, 2.2],
  [690, 186.4, -1.95, -0.7, 0.8, 2.4], [704, 187.65, -2, -0.8, 1.25, 2.8], [716, 188.84, -2, -0.9, 1.3, 2.8], [728, 190.98, -2, -1, 1.15, 2.7], [745, 194.6, -2.1, -0.8, 1.3, 2.8], [764, 197.84, -2.1, -0.7, 1.4, 2.8], [776, 198.96, -2.1, -0.6, 1.3, 2.6], [799.5, 199.8, -2.2, -0.8, 1.3, 2.6],
];
/** Drempels: overal rood tussen twee witte strepen, met tanden ervoor. */
export const DREMPEL: [number, number][] = [[441.6, 447.1], [521.1, 530], [605.5, 614.2], [731.5, 745]];
const GRIJS: Kleur = [130, 127, 123], ROOD: Kleur = [146, 80, 66], WIT: Kleur = [232, 231, 225], BAND: Kleur = [196, 192, 182], VAK: Kleur = [106, 104, 102], INRIT: Kleur = [144, 136, 129];
/** De inritten in de parkeerstrook: daar liggen lichte tegels en mag niemand staan. */
export const INRITTEN: [number, number][] = [[388.6, 392.8], [399.6, 404.6], [410.6, 412.6], [429.6, 432.2], [441, 447.4], [454, 459.4], [470.4, 474.6], [489.6, 494.6], [504.4, 517], [520.6, 530.6], [541.6, 545.4], [558, 563.4], [579.6, 590.4], [600.4, 606.4], [614, 616.6], [637.2, 642], [654, 660], [668.4, 672.6]];

const op = (x: number): number[] => { let i = 0; while (i < LIJN.length - 2 && LIJN[i + 1][0] < x) i++; const a = LIJN[i], b = LIJN[i + 1], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a.map((v, k) => v + (b[k] - v) * t); };
/** Punt op de weg: `x` langs de middellijn en `o` meter naar het noorden, haaks op de weg. */
export function wegpunt(x: number, o: number): [number, number] { const y = op(x)[1], a = op(x - 1.5), b = op(x + 1.5), dx = b[0] - a[0] || 3, dy = b[1] - a[1], l = Math.hypot(dx, dy); return [x - (dy / l) * o, y + (dx / l) * o]; }
export const brugwegOp = op;

export function brugweg(k: Bouwer, los: Bouwer) {
  const was = los.zweeft; los.zweeft = true; los.zet(); const Q = (x: number, o: number, h: number): P => { const [a, b] = wegpunt(x, o); return [a, opHelling(a, b) + h, -b]; }, v = (x0: number, x1: number, o0: number, o1: number, p0: number, p1: number, h: number) => { if (Math.abs(o1 - o0) + Math.abs(p1 - p0) > 0.05) los.vlak(Q(x0, o0, h), Q(x1, p0, h), Q(x1, p1, h), Q(x0, o1, h)); };
  const knip = [...new Set([...LIJN.map(p => p[0]), ...DREMPEL.flat(), ...INRITTEN.flat(), 381, 690])].sort((a, b) => a - b), stuk: [number, number][] = []; for (let i = 0; i < knip.length - 1; i++) { const n = Math.max(1, Math.round((knip[i + 1] - knip[i]) / 5)); for (let j = 0; j < n; j++) stuk.push([knip[i] + ((knip[i + 1] - knip[i]) * j) / n, knip[i] + ((knip[i + 1] - knip[i]) * (j + 1)) / n]); }
  for (const [a, b] of stuk) {
    if (b - a < 0.02) continue; const A = op(a + 0.001), B = op(b - 0.001), m = (a + b) / 2, h = 0.03, vol = DREMPEL.some(([p, q]) => m > p && m < q);
    los.verf(ROOD, WEG); if (vol) v(a, b, A[2], A[5], B[2], B[5], h); else { v(a, b, A[2], A[3], B[2], B[3], h); v(a, b, A[4], A[5], B[4], B[5], h); los.verf(GRIJS, WEG); v(a, b, A[3], A[4], B[3], B[4], h); }
    if (m > 373) { los.verf(BAND, WEG); v(a, b, A[2] - 0.24, A[2], B[2] - 0.24, B[2], h + 0.01); if (m < 381 || m > 690) v(a, b, A[5], A[5] + 0.16, B[5], B[5] + 0.16, h + 0.01); }
    if (m > 381 && m < 690) { los.verf(INRITTEN.some(([p, q]) => m > p && m < q) ? INRIT : VAK, WEG); v(a, b, A[5], A[5] + 2.15, B[5], B[5] + 2.15, h - 0.004); los.verf(BAND, WEG); v(a, b, A[5] + 2.15, A[5] + 2.3, B[5] + 2.15, B[5] + 2.3, h); }
  }
  los.verf(WIT, WEG); const s = (x0: number, x1: number, o0: number, o1: number) => v(x0, x1, o0, o1, o0, o1, 0.044);
  for (let x = 381.6; x < 688; x += 2.1) { const o = op(x + 0.5)[5]; if (!DREMPEL.some(([a, b]) => x > a - 1 && x < b)) s(x, x + 1.05, o + 0.02, o + 0.14); }
  // op de helling: een doorgetrokken middenstreep, blokjes langs de rode stroken, en de donkere voegen van het viaduct
  const lijn = (ax: number, ay: number, bx: number, by: number, d = 0.055) => { const l = Math.hypot(bx - ax, by - ay), nx = (-(by - ay) / l) * d, ny = ((bx - ax) / l) * d, n = Math.max(1, Math.round(l / 5)); for (let i = 0; i < n; i++) { const p = (t: number, u: number): P => { const x = ax + (bx - ax) * t + nx * u, y = ay + (by - ay) * t + ny * u; return [x, opHelling(x, y) + 0.044, -y]; }; los.vlak(p(i / n, -1), p((i + 1) / n, -1), p((i + 1) / n, 1), p(i / n, 1)); } };
  for (let x = 258; x < 361; x += 5.15) s(x, x + 5.15, -0.06, 0.06); for (let x = 258.4; x < 372; x += 2.45) { const a = op(x), b = op(x + 1.1); v(x, x + 1.1, a[3] - 0.02, a[3] + 0.1, b[3] - 0.02, b[3] + 0.1, 0.044); v(x, x + 1.1, a[4] - 0.1, a[4] + 0.02, b[4] - 0.1, b[4] + 0.02, 0.044); }
  // onder aan de helling: een kruis over de rijbaan, want daar moet het verkeer van de ventweg erdoor, en net zo een op de keerplek ernaast
  lijn(361, 165.8, 372.8, 170.2); lijn(361, 170.55, 372.8, 167.95); lijn(372.8, 167.9, 372.8, 170.3, 0.08); lijn(361, 176.7, 372.4, 172.4); lijn(361.2, 172.6, 368.6, 177); lijn(361, 172.6, 361, 176.6); for (const [a, b, c, d] of [[353.7, 173.3, 359.7, 173.7], [359.7, 173.7, 359.7, 175.4], [359.7, 175.4, 353.7, 175], [353.7, 175, 353.7, 173.3], [353.7, 173.3, 359.7, 175.4]]) lijn(a, b, c, d, 0.045); for (const x of [380.1, 381.1]) s(x, x + 0.34, op(x)[2] + 0.1, op(x)[5] - 0.1);
  los.verf([66, 64, 66], WEG); for (const x of [274.8, 303.3, 331.6]) { const o = op(x); s(x, x + 0.55, o[2], o[5]); } for (const x of [376.6, 377.1]) s(x, x + 0.06, -0.8, 0.9);
  for (const [x, u] of DREMPEL.flatMap(([a, b]): [number, number][] => [[a, -1], [b, 1]])) { const L = op(x); s(x - 0.1, x + 0.1, L[2] + 0.05, L[5] - 0.05); for (let i = 0; i < 7; i++) { const o = L[2] + 0.35 + (i * (L[5] - L[2] - 0.7)) / 6, l = 0.9 + 0.22 * (i % 2 ? 6 - i : i); s(Math.min(x, x + u * l), Math.max(x, x + u * l), o - 0.07, o + 0.07); } }
  los.zweeft = was;
  // de rand van de sloot staat vol met een laag hek van hout, en langs de tuinen staan hagen
  for (const [ax, ay, bx, by, h, dik, soort] of HAGEN) bladheg(k, los, [ax, -ay], [bx, -by], h, dik, soort === BLAD.koper ? [46, 22, 21] : soort === BLAD.geelgroen ? [62, 72, 28] : soort === BLAD.donker ? [21, 31, 18] : [30, 44, 22], soort, 10, 0.4);
  borden(los); k.zet(); los.zet();
}
const BUXUS = BLAD.liguster, TAXUS = BLAD.donker, BERBERIS = BLAD.koper, LICHT = BLAD.geelgroen;
/** Hagen langs de tuinen, van de luchtfoto: van, tot, hoog, dik en het soort blad. */
const HAGEN: [number, number, number, number, number, number, number][] = [
  [409.7, 178.55, 414.1, 178.9, 1, 0.9, BUXUS], [415.4, 179, 418.2, 179.2, 1, 0.9, BUXUS], [446.2, 180.3, 446.4, 185.5, 1.5, 0.5, TAXUS], [464.8, 181.6, 470, 181.9, 0.8, 0.8, BUXUS], [475, 182.1, 490.4, 183, 1.5, 1.1, TAXUS], [501.8, 185, 501.4, 198, 1.7, 0.7, BUXUS], [505.8, 185.5, 505.4, 193, 1.3, 0.6, TAXUS], [513.6, 183.9, 521.6, 184.2, 0.6, 0.7, LICHT], [525, 184, 535, 184.3, 0.7, 0.8, LICHT], [536.4, 184.4, 536, 199, 2, 0.9, TAXUS],
  [542.4, 184.8, 559, 185.3, 0.8, 0.7, BERBERIS], [608.2, 187.7, 620.8, 188.4, 0.7, 0.6, LICHT], [621.8, 189.4, 634.6, 190.4, 1.7, 2, BUXUS], [672.4, 190.6, 682.4, 191, 0.9, 0.8, LICHT], [566, 186.4, 571, 187, 0.5, 0.5, BUXUS], [574, 190, 579.5, 186.8, 0.5, 0.5, BUXUS], [595.5, 170.4, 607, 172.6, 1.2, 0.8, LICHT],
];
/** Een rond bord op een paal, met de borden eronder. */
function borden(b: Bouwer) {
  const paal = (x: number, y: number, h: number, kijkt: number) => { b.zet(x, opHelling(x, y), -y, kijkt).verf([150, 154, 156], MAT.glans).staaf([0, 0, 0], [0, h, 0], 0.038, 6); return b; }, GRIJSWIT: Kleur = [238, 238, 234], RAND: Kleur = [196, 30, 34], BLAUW: Kleur = [24, 84, 168], INKT: Kleur = [26, 28, 32];
  const dertig = (x: number, y: number, kijkt: number) => { paal(x, y, 2.95, kijkt).verf(RAND, MAT.glans).rondel(0, 2.62, 0.05, 0.31, 22).verf(GRIJSWIT, MAT.glans).rondel(0, 2.62, 0.056, 0.235, 22).verf(INKT); tekst(b, '30', 0, 2.51, 0.062, 0.23, 0.28, 0.17); b.verf([120, 124, 126]).rondel(0, 2.62, -0.05, -0.31, 14); };
  dertig(436.6, 178.4, Math.PI / 2 - 0.06); dertig(377, 173.9, -Math.PI / 2 - 0.06); dertig(607.2, 179.3, -Math.PI / 2 - 0.05);
  // eerst de tegenligger, dan jij: dat hoort bij de versmalling voor de helling
  paal(431.5, 178.1, 2.7, Math.PI / 2 - 0.06).verf(BLAUW, MAT.glans).blok(-0.3, 2.02, 0.04, 0.3, 2.62, 0.055).verf(GRIJSWIT, MAT.glans); const pijl = (x: number, op2: number) => { b.vlak([x - 0.035, 2.12, 0.06], [x + 0.035, 2.12, 0.06], [x + 0.035, 2.5, 0.06], [x - 0.035, 2.5, 0.06]); const t = op2 > 0 ? 2.56 : 2.07, v = op2 > 0 ? 2.42 : 2.21; b.drie(op2 > 0 ? [x - 0.1, v, 0.06] : [x + 0.1, v, 0.06], op2 > 0 ? [x + 0.1, v, 0.06] : [x - 0.1, v, 0.06], [x, t, 0.06]); }; pijl(-0.13, -1); pijl(0.13, 1); b.blok(-0.3, 1.72, 0.04, 0.3, 1.94, 0.055).verf(INKT); tekst(b, 'NA 25 M', 0, 1.785, 0.062, 0.09, 0.2, 0.17);
}
