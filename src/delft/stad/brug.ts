// De Sint Sebastiaansbrug (ontwerp ZJA, 2020): het enige stuk van Delft dat echt boven de straat uitkomt. Onder het dek door vliegen kan op drie plekken: over het water en over de paden aan weerskanten.
// Plattegrond en hoogtes komen uit de BGT, de hoogtekaart en de luchtfoto. Alles staat in kaartmeters: x naar het oosten, y naar het noorden.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { WEG } from './steen';

type V = readonly [number, number];
/** Dwarsdoorsneden van noord naar zuid: westrand, oostrand en hoogte van het dek. */
const SNEDE: readonly (readonly [number, number, number, number, number])[] = [
  [66.5, -143.5, 92, -122.5, 0], [74, -150, 97.5, -133.5, 0.8], [82.5, -161.5, 104.5, -147, 2.3], [90, -176, 111.5, -163, 3.6], [97, -190.5, 118.5, -178, 4.45], [101.5, -201, 124.5, -190.5, 4.8], [105, -211.5, 129.5, -200.5, 5],
  [111.5, -226, 135.5, -212, 5.05], [117.5, -238, 142, -224.5, 4.75], [123.5, -251, 148, -237.5, 4.25], [133, -272.5, 158.5, -260, 3.2], [143, -294, 169, -282.5, 2], [152.5, -315, 179, -304, 0.9], [160, -331, 187, -320, 0],
];
const DEEL = 4, DIK = 0.95, KOP = 4, STAART = 9; // tussen doorsnede KOP en STAART staat het dek los, daarbuiten ligt er een dichte oprit onder
export interface Snee { w: V; e: V; h: number }
/** De doorsneden vloeiend verfijnd (Catmull-Rom). */
export const SNEDES: Snee[] = (() => {
  const uit: Snee[] = [], n = SNEDE.length, op = (i: number) => SNEDE[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) for (let d = 0; d < DEEL; d++) { const t = d / DEEL, [a, b, c, e] = [op(i - 1), op(i), op(i + 1), op(i + 2)], v = (j: number) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t); uit.push({ w: [v(0), v(1)], e: [v(2), v(3)], h: Math.max(0, v(4)) }); }
  const l = op(n - 1); uit.push({ w: [l[0], l[1]], e: [l[2], l[3]], h: l[4] }); return uit;
})();
const N = SNEDES.length - 1;
/** Punt op het dek: doorsnede i (mag met een breuk), f van de westrand (0) naar de oostrand (1), en hoeveel erboven. */
export function opDek(i: number, f: number, op = 0): P { const j = Math.max(0, Math.min(N - 1, Math.floor(i))), t = i - j, a = SNEDES[j], b = SNEDES[j + 1], q = (s: Snee): [number, number] => [s.w[0] + (s.e[0] - s.w[0]) * f, s.w[1] + (s.e[1] - s.w[1]) * f], [p, r] = [q(a), q(b)]; return [p[0] + (r[0] - p[0]) * t, a.h + (b.h - a.h) * t + op, -(p[1] + (r[1] - p[1]) * t)]; }
/** Hoogte van het dek op een plek op de kaart, of null als daar geen brug is. */
export function dek(x: number, y: number): number | null {
  for (let i = 0; i < N; i++) {
    const a = SNEDES[i], b = SNEDES[i + 1], zij = (p: V, q: V) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); if (zij(a.w, b.w) < 0 || zij(b.e, a.e) < 0) continue; const u = zij(a.w, a.e), v = zij(b.w, b.e); if (u > 0 || v < 0) continue;
    const du = -u / Math.hypot(a.e[0] - a.w[0], a.e[1] - a.w[1]), dv = v / Math.hypot(b.e[0] - b.w[0], b.e[1] - b.w[1]); return a.h + ((b.h - a.h) * du) / (du + dv || 1);
  }
  return null;
}

const ASFALT: Kleur = [96, 96, 102], FIETS: Kleur = [140, 88, 76], TEGEL: Kleur = [182, 178, 168], SPOOR: Kleur = [132, 126, 118], LIJN: Kleur = [232, 232, 226], RAIL: Kleur = [150, 150, 150], BAND: Kleur = [196, 194, 186], STAAL: Kleur = [214, 218, 220], ONDER: Kleur = [150, 158, 164], BETON: Kleur = [178, 175, 168], DONKER: Kleur = [48, 52, 58];
/** De banen op het dek, van west naar oost, als deel van de breedte. */
const r = (c: number): [number, number, Kleur, number][] => [[c - 0.0278, c - 0.0252, RAIL, MAT.glans], [c + 0.0252, c + 0.0278, RAIL, MAT.glans]];
const HART = [0.598, 0.722]; // de twee tramsporen
const BANEN: [number, number, Kleur, number][] = (() => {
  const L: [number, number, Kleur, number][] = [[0, 0.014, BAND, MAT.steen], [0.014, 0.086, TEGEL, WEG], [0.086, 0.092, BAND, MAT.steen], [0.092, 0.226, FIETS, WEG], [0.226, 0.232, LIJN, WEG], [0.232, 0.354, ASFALT, WEG], [0.354, 0.359, LIJN, WEG], [0.359, 0.404, ASFALT, WEG], [0.404, 0.409, LIJN, WEG], [0.409, 0.53, ASFALT, WEG], [0.53, 0.54, BAND, MAT.steen]];
  let x = 0.54; for (const [a, b, k, m] of HART.flatMap(r)) { L.push([x, a, SPOOR, WEG], [a, b, k, m]); x = b; } L.push([x, 0.776, SPOOR, WEG], [0.776, 0.786, BAND, MAT.steen], [0.786, 0.918, FIETS, WEG], [0.918, 0.924, LIJN, WEG], [0.924, 0.986, TEGEL, WEG], [0.986, 1, BAND, MAT.steen]); return L;
})();

const drieD = ([x, y]: V, h: number): P => [x, h, -y];
/** Een zuil op een vrije plattegrond (tegen de klok in), van y0 tot aan de onderkant van het dek. */
function zuil(k: Bouwer, p: V[], y0: number, kleur: Kleur, mat: number, onder: (x: number, y: number) => number) { k.verf(kleur, mat); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; k.vlak(drieD(a, y0), drieD(b, y0), drieD(b, onder(b[0], b[1])), drieD(a, onder(a[0], a[1]))); } }

export function sebastiaansbrug(k: Bouwer, los: Bouwer) {
  k.zet(); los.zet(); const van = KOP * DEEL, tot = STAART * DEEL;
  // het wegdek, baan voor baan
  for (const [a, b, kleur, mat] of BANEN) { k.verf(kleur, mat); for (let i = 0; i < N; i++) k.vlak(opDek(i, a), opDek(i + 1, a), opDek(i + 1, b), opDek(i, b)); }
  // schuine arcering tussen de rijbanen, onderbroken strepen op het fietspad, en gele randen langs het beweegbare deel
  los.verf(LIJN, WEG); for (let i = van * 0.5; i < N - 3; i += 0.42) los.vlak(opDek(i, 0.361, 0.014), opDek(i + 0.16, 0.361, 0.014), opDek(i + 0.42, 0.402, 0.014), opDek(i + 0.26, 0.402, 0.014)); for (let i = 1; i < N - 1; i += 0.8) los.vlak(opDek(i, 0.85, 0.014), opDek(i + 0.36, 0.85, 0.014), opDek(i + 0.36, 0.854, 0.014), opDek(i, 0.854, 0.014));
  const valA = 5.75 * DEEL, valB = 7.02 * DEEL; k.verf([236, 186, 44]); for (const f of [0.229, 0.535, 0.781]) for (let i = valA; i < valB - 0.01; i += (valB - valA) / 4) { const e = i + (valB - valA) / 4, b = 0.006; k.vlak(opDek(i, f - b, 0.14), opDek(e, f - b, 0.14), opDek(e, f + b, 0.14), opDek(i, f + b, 0.14)).vlak(opDek(i, f - b, 0), opDek(e, f - b, 0), opDek(e, f - b, 0.14), opDek(i, f - b, 0.14)).vlak(opDek(e, f + b, 0), opDek(i, f + b, 0), opDek(i, f + b, 0.14), opDek(e, f + b, 0.14)); }
  k.verf(DONKER, MAT.glans); for (const i of [valA, valB]) k.vlak(opDek(i, 0, 0.012), opDek(i + 0.07, 0, 0.012), opDek(i + 0.07, 1, 0.012), opDek(i, 1, 0.012));
  // de witte randbalk, die naar binnen toe wegduikt, en eronder het dek met zijn liggers of de keermuur van de oprit
  for (const s of [0, 1]) for (let i = 0; i < N; i++) {
    const f = (d: number) => (s ? 1 - d : d), q = (a: P, b: P, c: P, d: P) => (s ? k.vlak(b, a, d, c) : k.vlak(a, b, c, d)), laag = (j: number, d: number, op: number): P => { const p = opDek(j, f(d), op); return [p[0], Math.max(p[1], -0.04), p[2]]; };
    k.verf(STAAL, MAT.glans); q(laag(i, 0, -0.42), laag(i + 1, 0, -0.42), laag(i + 1, 0, 0.13), laag(i, 0, 0.13)); q(laag(i, 0.0125, 0.13), laag(i, 0, 0.13), laag(i + 1, 0, 0.13), laag(i + 1, 0.0125, 0.13)); q(laag(i + 1, 0.0125, 0), laag(i, 0.0125, 0), laag(i, 0.0125, 0.13), laag(i + 1, 0.0125, 0.13));
    if (i >= van && i < tot) { k.verf(ONDER, MAT.steen); q(laag(i, 0.05, -DIK), laag(i + 1, 0.05, -DIK), laag(i + 1, 0, -0.42), laag(i, 0, -0.42)); } else { q(laag(i, 0.028, -0.42), laag(i + 1, 0.028, -0.42), laag(i + 1, 0, -0.42), laag(i, 0, -0.42)); k.verf(BETON, MAT.pleister); const g = (j: number, h: number): P => { const p = opDek(j, f(0.028), -0.42); return [p[0], h < 0 ? Math.max(p[1], -0.04) : -0.04, p[2]]; }; q(g(i, 0), g(i + 1, 0), g(i + 1, -1), g(i, -1)); }
  }
  for (let i = van; i < tot; i++) { k.verf(ONDER, MAT.steen).vlak(opDek(i, 0.95, -DIK), opDek(i + 1, 0.95, -DIK), opDek(i + 1, 0.05, -DIK), opDek(i, 0.05, -DIK)); for (let j = 0; j < 7; j++) { const f = 0.09 + j * 0.1367, b = 0.008, o = -DIK - 0.42; k.verf(STAAL, MAT.steen).vlak(opDek(i, f - b, o), opDek(i + 1, f - b, o), opDek(i + 1, f - b, -DIK), opDek(i, f - b, -DIK)).vlak(opDek(i + 1, f + b, o), opDek(i, f + b, o), opDek(i, f + b, -DIK), opDek(i + 1, f + b, -DIK)).vlak(opDek(i, f + b, o), opDek(i + 1, f + b, o), opDek(i + 1, f - b, o), opDek(i, f - b, o)); } }
  // landhoofden, de brugkelder aan de noordkade en de pijler in het water
  const onder = (x: number, y: number) => (dek(x, y) ?? 4.2) - DIK; for (const [i, kant] of [[van, 1], [tot, -1]]) { const a = opDek(i, 0.028), b = opDek(i, 0.972), lo = (p: P): P => [p[0], -0.05, p[2]], hi = (p: P): P => [p[0], p[1] - DIK * 0.5, p[2]]; k.verf(BETON, MAT.pleister); if (kant > 0) k.vlak(lo(a), lo(b), hi(b), hi(a)); else k.vlak(lo(b), lo(a), hi(a), hi(b)); }
  zuil(k, [[104.7, -212], [127.3, -201], [123.6, -192.2], [102.4, -201.6]], -1.5, [188, 186, 180], MAT.pleister, onder); zuil(k, [[111.6, -227.4], [133, -212.5], [132.4, -211], [111.1, -225.8]], -1.5, [170, 168, 162], MAT.pleister, onder);
  k.verf([92, 98, 84], MAT.steen); for (const [a, b] of [[[104.65, -212.06], [127.3, -201.06]], [[111.55, -227.46], [133.05, -212.56]]] as [V, V][]) k.vlak(drieD(a, -1.5), drieD(b, -1.5), drieD(b, -0.6), drieD(a, -0.6)); // algen langs de waterlijn
  // leuningen: slanke stijlen met drie buizen
  k.verf([228, 230, 230], MAT.glans); for (const f of [0.0065, 0.9935]) { for (let i = 1; i < N - 1; i++) for (const [h, d] of [[1.18, 0.032], [0.8, 0.014], [0.45, 0.014]]) k.staaf(opDek(i, f, h), opDek(i + 1, f, h), d, h > 1 ? 5 : 3); for (let i = 1; i <= N - 1; i += 0.5) k.staaf(opDek(i, f, 0.1), opDek(i, f, 1.18), 0.028, 4); }
  // portalen voor de bovenleiding op het beweegbare deel, met twee lange liggers ertussen
  const P0 = (i: number, f: number, h: number) => opDek(i, f, h), pa = valA + 0.35, pb = valB - 0.35; k.verf(DONKER, MAT.glans); for (const i of [pa, pb]) { for (const f of [0.537, 0.781]) k.staaf(P0(i, f, 0), P0(i, f, 6.5), 0.13, 6); k.staaf(P0(i, 0.53, 6.4), P0(i, 0.788, 6.4), 0.11, 5); } for (const f of [0.537, 0.781]) k.staaf(P0(pa, f, 6.4), P0(pb, f, 6.4), 0.09, 5); for (let t = 0; t < 4; t++) { const a = pa + ((pb - pa) * t) / 4, b = pa + ((pb - pa) * (t + 1)) / 4; k.staaf(P0(a, t % 2 ? 0.781 : 0.537, 6.4), P0(b, t % 2 ? 0.537 : 0.781, 6.4), 0.05, 4); }
  // masten in de middenberm: lampen naar de weg, een arm met de bovenleiding naar het spoor
  for (const i of [6.5, 10.6, 14.7, 18.8, 32.4, 36.5, 40.6, 44.7]) { const v = P0(i, 0.382, 0), t = P0(i, 0.382, 8.8), a = P0(i, 0.29, 8.9), b = P0(i, 0.475, 8.9); k.verf(DONKER, MAT.glans).staaf(v, [v[0], v[1] + 1.2, v[2]], 0.15, 7).staaf([v[0], v[1] + 1.2, v[2]], t, 0.085, 6).staaf(t, a, 0.045, 4).staaf(t, b, 0.045, 4).staaf(P0(i, 0.382, 6.3), P0(i, 0.74, 6.3), 0.05, 4).staaf(P0(i, 0.382, 7.9), P0(i, 0.66, 6.3), 0.025, 3); for (const q of [a, b]) k.verf(DONKER, MAT.glans).blok(q[0] - 0.32, q[1] - 0.05, q[2] - 0.16, q[0] + 0.32, q[1] + 0.07, q[2] + 0.16, 'o').verf([255, 232, 190], MAT.lamp).vlak([q[0] - 0.28, q[1] - 0.05, q[2] - 0.13], [q[0] + 0.28, q[1] - 0.05, q[2] - 0.13], [q[0] + 0.28, q[1] - 0.05, q[2] + 0.13], [q[0] - 0.28, q[1] - 0.05, q[2] + 0.13]); }
  los.verf([40, 40, 42]); for (const f of HART) for (let i = 2; i < N - 1; i++) los.staaf(P0(i, f, 5.7), P0(i + 1, f, 5.7), 0.016, 3); // de rijdraad zelf mag je niet raken
  // slagbomen, rood en wit, die openstaan
  for (const [i, f, s] of [[valA - 1.3, 0.222, 1], [valA - 1.3, 0.787, -1], [valB + 1.3, 0.222, 1], [valB + 1.3, 0.787, -1]]) { const v = P0(i, f, 0), u = P0(i, f + s * 0.02, 0), l = Math.hypot(u[0] - v[0], u[2] - v[2]), dx = (u[0] - v[0]) / l, dz = (u[2] - v[2]) / l; k.verf([222, 222, 216], MAT.glans).blok(v[0] - 0.2, v[1], v[2] - 0.2, v[0] + 0.2, v[1] + 1.15, v[2] + 0.2, 'o'); for (let j = 0; j < 7; j++) { const p = (t: number): P => [v[0] + dx * t * 0.09, v[1] + 0.9 + t * 0.72, v[2] + dz * t * 0.09]; k.verf(j % 2 ? [236, 236, 230] : [196, 34, 36]).staaf(p(j), p(j + 1), 0.055, 5); } k.verf([255, 40, 26], MAT.lamp).blok(v[0] - 0.09, v[1] + 1.2, v[2] - 0.09, v[0] + 0.09, v[1] + 1.36, v[2] + 0.09, 'o'); }
  // seinen voor de scheepvaart en houten remmingwerk met witte koppen in het water
  for (const [x, y] of [[111, -208.9], [122, -203.6]]) k.verf([26, 28, 32]).ring(x + 0.25, -y + 0.55, 0.2, 0.2, 2.2, 2.9, 8).verf([255, 46, 28], MAT.lamp).ring(x + 0.25, -y + 0.6, 0.12, 0.12, 2.4, 2.66, 8);
  for (const L of [[[100.5, -234.8], [109.6, -228.9]], [[134.4, -210.2], [145, -203.2]], [[93.6, -220.8], [103.6, -214]]] as [V, V][]) { const [a, b] = L, n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.2); k.verf([74, 62, 52], MAT.steen); for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n; k.ring(x, -y, 0.15, 0.13, -1.7, 0.5, 6).schijf(x, 0.5, -y, 0.13, 6); } for (const h of [-0.55, 0.15]) k.staaf(drieD(a, h), drieD(b, h), 0.12, 4); }
  for (const [x, y] of [[95.4, -238.2], [97, -237.1], [98.6, -236], [146.2, -202.2], [147.8, -201.2], [149.4, -200.2], [60, -245], [62, -244], [69.5, -239.6]]) k.verf([70, 60, 52], MAT.steen).ring(x, -y, 0.2, 0.18, -1.7, 0.85, 7).verf([238, 238, 232]).ring(x, -y, 0.24, 0.24, 0.85, 1.35, 8).ring(x, -y, 0.24, 0.05, 1.35, 1.52, 8);
}
