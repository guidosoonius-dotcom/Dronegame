// Oranjelaan 1, naar foto's: roodbruine steen met lichte voegen onder een breed overstekend grijs schilddak. Links op de voorgevel een erker met een gemetseld balkon, rechts schuiframen, en opzij de ingang: een lage voorbouw met hoekramen onder een lange witte luifel, en daarboven drie smalle ramen van geel glas in lood. `u` loopt langs de voorgevel, `v` naar de tuin.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { Lijn2, Muur, P } from '../../stad/gevelhulp';
import { wand, type Gat } from '../../stad/landmarks';
import { buis, kapel, plaat, rol, schilddak, Vak } from './bouwdoos';
import { BLAD, hegblad } from './groen';
import { VOEG } from './steen';

export const HUIS = new Vak(109.85, 387.9, -0.2746);
const H = HUIS, STEEN: Muur = [[92, 74, 68], VOEG], LAAG: Kleur = [106, 78, 68], WIT: Kleur = [236, 235, 228], PLINT: Kleur = [84, 58, 50], DEK: Kleur = [66, 60, 58], ZWART: Kleur = [34, 36, 38], DAK: Kleur = [82, 85, 90], GLAS: Kleur = [40, 46, 52];
const A = -3.7, B = 3.75, N = -8.4, V1 = 3.9, TOP = 6.65; // de muren links, rechts en achter, de vloer van de verdieping en de onderkant van het dak

/** Een schuifraam: `n` kolommen met een lager vast deel boven en jaloezieën achter het glas. */
interface Raam { x: number; b: number; y: number; t: number; n?: number; deel?: number[]; regel?: number; lamel?: boolean; dorpel?: boolean }
function ramen(k: Bouwer, los: Bouwer, w: number, y0: number, y1: number, R: Raam[], gat: Gat[] = []) {
  wand(k, 0, w, y0, y1, [...R.map((r): Gat => ({ x: r.x, b: r.b, onder: r.y, top: r.t, leeg: true, kruis: false })), ...gat], STEEN, 0.13);
  for (const { x, b, y, t, n = 2, deel, regel = 0.6, lamel = true, dorpel = true } of R) {
    const l = x - b / 2, r = x + b / 2, p = 0.09, z = -0.12, Z = -0.02, d = y + (t - y) * regel, K = deel ?? Array.from({ length: n + 1 }, (_, i) => i / n); k.verf(GLAS, MAT.glas).vlak([l, y, z], [r, y, z], [r, t, z], [l, t, z]).verf(WIT).blok(l, y, z, l + p, t, Z, 'aob').blok(r - p, y, z, r, t, Z, 'aob').blok(l + p, y, z, r - p, y + p, Z, 'aolr').blok(l + p, t - p, z, r - p, t, Z, 'alr');
    for (let i = 0; i < K.length - 1; i++) {
      const a = l + p + (b - 2 * p) * K[i] + (i ? 0.045 : 0), e = l + p + (b - 2 * p) * K[i + 1] - (i < K.length - 2 ? 0.045 : 0); if (i) k.verf(WIT).blok(a - 0.09, y + p, z, a, t - p, Z, 'aob');
      if (regel) k.verf(WIT).blok(a, d - 0.05, z, e, d + 0.05, Z - 0.015, 'alr'); los.verf(WIT); for (const [s, o] of regel ? [[y + p, d - 0.05], [d + 0.05, t - p]] : [[y + p, t - p]]) { const q = 0.045, Q = z + 0.05; for (const [x0, y2, x1, y3] of [[a, s, a + q, o], [e - q, s, e, o], [a + q, s, e - q, s + q], [a + q, o - q, e - q, o]]) los.vlak([x0, y2, Q], [x1, y2, Q], [x1, y3, Q], [x0, y3, Q]); }
      if (lamel) { los.verf([176, 176, 170]); for (let q = y + p + 0.07; q < t - p - 0.06; q += 0.07) los.vlak([a + 0.045, q, z + 0.012], [e - 0.045, q, z + 0.012], [e - 0.045, q + 0.034, z + 0.012], [a + 0.045, q + 0.034, z + 0.012]); }
    }
    if (dorpel) { k.verf(PLINT, MAT.pleister).blok(l - 0.06, y - 0.13, 0, r + 0.06, y, 0.075, 'a'); rol(los, l - 0.06, r + 0.06, y - 0.13, y - 0.01, 0.078, [92, 64, 56]); }
  }
}
/** De plint van staande stenen, twee lagen hoog. */
const plint = (los: Bouwer, x0: number, x1: number, y0 = 0.2) => { for (const [a, b] of [[y0, 0.82], [0.83, 1.45]]) rol(los, x0, x1, a, b, 0.012, [96, 67, 58]); };

/** Een erker van een paar vlakken: ramen onder een witte luifel, met een gemetseld balkon erop. */
function erker(k: Bouwer, los: Bouwer, P: Lijn2, R: (Raam | null)[], rand: Lijn2) {
  for (let i = 0; i < P.length - 1; i++) { const w = [k, los].map(b => H.muur(b, ...(P[i] as [number, number]), ...(P[i + 1] as [number, number])))[0]; ramen(k, los, w, 0, 3.52, R[i] ? [R[i]!] : []); plint(los, 0, w); }
  H.zet(k); H.zet(los); k.verf(WIT); plaat(k, rand, 3.52, 3.84, true, true, [188, 186, 178]); k.verf(...STEEN); plaat(k, P, 3.84, 4.72, false, false); k.verf([92, 92, 92], MAT.pleister); const m: P = [P.reduce((s, p) => s + p[0], 0) / P.length, 3.96, P.reduce((s, p) => s + p[1], 0) / P.length]; for (let i = 0; i < P.length - 1; i++) k.drie(m, [P[i][0], 3.96, P[i][1]], [P[i + 1][0], 3.96, P[i + 1][1]]);
  // de donkere afdekking op de borstwering
  const naarM = (p: readonly number[], d: number): [number, number] => { const l = Math.hypot(p[0] - m[0], p[1] - m[2]); return [m[0] + ((p[0] - m[0]) * (l + d)) / l, m[2] + ((p[1] - m[2]) * (l + d)) / l]; }; k.verf(DEK); for (let i = 0; i < P.length - 1; i++) { const a = naarM(P[i], 0.06), b = naarM(P[i + 1], 0.06), c = naarM(P[i + 1], -0.16), d = naarM(P[i], -0.16); k.vlak([a[0], 4.7, a[1]], [b[0], 4.7, b[1]], [b[0], 4.79, b[1]], [a[0], 4.79, a[1]]).vlak([a[0], 4.79, a[1]], [b[0], 4.79, b[1]], [c[0], 4.79, c[1]], [d[0], 4.79, d[1]]).vlak([d[0], 4.79, d[1]], [c[0], 4.79, c[1]], [c[0], 4.0, c[1]], [d[0], 4.0, d[1]]); }
}

function voorgevel(k: Bouwer, los: Bouwer) {
  const w = [k, los].map(b => H.muur(b, A, 0, B, 0))[0], X = (u: number) => u - A; ramen(k, los, w, 0, V1, [{ x: X(1.755), b: 1.86, y: 1.6, t: 3.5 }]); plint(los, X(0.16), w); rol(los, X(0.78), X(2.74), 3.53, 3.76, 0.012, LAAG);
  ramen(k, los, w, V1, TOP, [{ x: X(-1.71), b: 1.6, y: 4.0, t: 6.4, deel: [0, 0.34, 1], regel: 0, lamel: false, dorpel: false }, { x: X(1.755), b: 1.86, y: 4.65, t: 6.4, lamel: false }]);
  erker(k, los, [[-3.69, 0], [-2.95, 1.14], [-0.42, 1.26], [0.13, 0.28], [0.14, 0]], [{ x: 0.7, b: 0.94, y: 1.6, t: 3.42, n: 1 }, { x: 1.265, b: 2.02, y: 1.6, t: 3.42 }, { x: 0.55, b: 0.76, y: 1.6, t: 3.42, n: 1 }, null], [[-4.02, -0.02], [-3.18, 1.46], [-0.24, 1.6], [0.47, 0.38], [0.47, -0.02]]);
  // de geelgroene klimmer tussen de erker en het raam
  k.verf([40, 50, 22]).blok(0.3, 0, 0, 0.66, 3.1, 0.1, 'o'); hegblad(los, [0.27, 0.07], [0.7, 0.07], 3.2, 0.2, BLAD.geelgroen, 20, 0.34);
}

/** Smal hoog raam met geel glas in lood: een middenbaan van grote ruiten tussen twee smalle stroken. */
function glasinlood(k: Bouwer, los: Bouwer, x: number, y: number, t: number, b: number) {
  const l = x - b / 2, r = x + b / 2, z = -0.1, Z = -0.01, p = 0.075; k.verf(WIT).blok(l, y, z, l + p, t, Z, 'aob').blok(r - p, y, z, r, t, Z, 'aob').blok(l + p, y, z, r - p, y + p, Z, 'aolr').blok(l + p, t - p, z, r - p, t, Z, 'alr').verf(PLINT, MAT.pleister).blok(l - 0.05, y - 0.12, 0, r + 0.05, y, 0.075, 'a'); rol(los, l - 0.05, r + 0.05, y - 0.12, y - 0.01, 0.078, [92, 64, 56]);
  const a = l + p, e = r - p, o = y + p, n = t - p, s = (e - a) / 4, h = (n - o) / 6; const T: Kleur[] = [[168, 118, 48], [146, 98, 38], [186, 140, 66], [124, 82, 36]]; for (let j = 0; j < 6; j++) for (const [i, x0, x1] of [[0, a, a + s], [1, a + s, e - s], [2, e - s, e]]) { los.verf(j % 5 === 0 && i === 1 ? [150, 142, 84] : T[(j * 3 + i * 2 + (x > 3 ? 1 : 0)) % 4], MAT.glans).vlak([x0, o + j * h, z + 0.012], [x1, o + j * h, z + 0.012], [x1, o + (j + 1) * h, z + 0.012], [x0, o + (j + 1) * h, z + 0.012]); }
  los.verf([44, 38, 34]); for (const q of [a + s, e - s]) los.vlak([q - 0.009, o, z + 0.02], [q + 0.009, o, z + 0.02], [q + 0.009, n, z + 0.02], [q - 0.009, n, z + 0.02]); for (let j = 1; j < 6; j++) los.vlak([a, o + j * h - 0.009, z + 0.022], [e, o + j * h - 0.009, z + 0.022], [e, o + j * h + 0.009, z + 0.022], [a, o + j * h + 0.009, z + 0.022]);
}
/** Een laag raam onder de luifel dat om de hoek loopt: een breed wit kozijn met één ruit. */
function hoekraam(k: Bouwer, los: Bouwer, x0: number, x1: number) {
  k.verf(WIT).blok(x0, 2.5, -0.1, x1, 3.22, 0.03, 'a'); los.verf([176, 178, 172]).blok(x0 + 0.15, 2.62, 0.03, x1 - 0.15, 3.08, 0.036, 'a').verf(GLAS, MAT.ruit).vlak([x0 + 0.18, 2.65, 0.04], [x1 - 0.18, 2.65, 0.04], [x1 - 0.18, 3.05, 0.04], [x0 + 0.18, 3.05, 0.04]); k.verf(PLINT, MAT.pleister).blok(x0 - 0.02, 2.36, 0, x1 + 0.02, 2.5, 0.08, 'a'); rol(los, x0, x1, 2.36, 2.49, 0.083, [92, 64, 56]);
}
function zijgevel(k: Bouwer, los: Bouwer) {
  const w = [k, los].map(b => H.muur(b, B, 0, B, N))[0], glas: [number, number][] = [[2.535, 0.62], [3.65, 0.6], [4.75, 0.6]]; ramen(k, los, w, 0, 3.35, [{ x: 7.135, b: 0.95, y: 1.64, t: 3.19, n: 1 }]); plint(los, 0, 1.27); plint(los, 5.9, w); ramen(k, los, w, 3.35, TOP, [{ x: 7.135, b: 0.86, y: 4.65, t: 6.4, n: 1, lamel: false }], glas.map(([x, b]): Gat => ({ x, b, onder: 4.57, top: 6.5, leeg: true, kruis: false }))); for (const [x, b] of glas) glasinlood(k, los, x, 4.57, 6.5, b);
  // de voorbouw met de deur, een halve verdieping lager dan de luifel
  const p0 = -1.27, p1 = -5.9, u = 5.7; let q = [k, los].map(b => H.muur(b, B, p0, u, p0))[0]; k.verf(...STEEN).vlak([0, 0, 0], [q, 0, 0], [q, 3.22, 0], [0, 3.22, 0]); plint(los, 0, q); hoekraam(k, los, q - 1.2, q); q = [k, los].map(b => H.muur(b, u, p1, B, p1))[0]; k.verf(...STEEN).vlak([0, 0, 0], [q, 0, 0], [q, 3.22, 0], [0, 3.22, 0]); plint(los, 0, q); hoekraam(k, los, 0, 1.2);
  q = [k, los].map(b => H.muur(b, u, p0, u, p1))[0]; const m = 2.45, D = 0.66, T = 3.04; wand(k, 0, q, 0, 3.22, [{ x: m, b: 1.12, onder: D - 0.02, top: T + 0.1, leeg: true, kruis: false }], STEEN, 0.2); plint(los, 0, 1.35); plint(los, 3.55, q); hoekraam(k, los, 0, 1.02); hoekraam(k, los, q - 1.02, q);
  k.verf(WIT).blok(m - 0.56, D, -0.2, m - 0.47, T + 0.1, 0.02, 'a').blok(m + 0.47, D, -0.2, m + 0.56, T + 0.1, 0.02, 'a').blok(m - 0.47, T, -0.2, m + 0.47, T + 0.1, 0.02, 'ao').verf([24, 26, 28], MAT.glans).vlak([m - 0.47, D, -0.12], [m + 0.47, D, -0.12], [m + 0.47, T, -0.12], [m - 0.47, T, -0.12]);
  los.verf([214, 206, 178], MAT.ruit); for (const s of [-1, 1]) los.vlak([m + s * 0.15 - 0.055, D + 0.62, -0.108], [m + s * 0.15 + 0.055, D + 0.62, -0.108], [m + s * 0.15 + 0.055, T - 0.2, -0.108], [m + s * 0.15 - 0.055, T - 0.2, -0.108]); los.verf([44, 47, 50], MAT.glans); for (const s of [-1, 1]) for (const e of [-0.075, 0.075]) los.blok(m + s * 0.15 + e - 0.012, D + 0.58, -0.12, m + s * 0.15 + e + 0.012, T - 0.16, -0.095, 'a'); los.verf([206, 200, 184], MAT.glans).staaf([m - 0.36, D + 0.75, -0.06], [m - 0.36, D + 1.3, -0.06], 0.016, 5).blok(m - 0.13, D + 0.42, -0.12, m + 0.13, D + 0.49, -0.1, 'a');
  // het bordes met drie treden en aan weerskanten een gemetselde bak met bloemen
  k.verf(LAAG, MAT.steen); for (let i = 0; i < 4; i++) k.blok(m - 0.78, 0, 0, m + 0.78, D - i * 0.165, 0.8 + i * 0.3, 'ao'); for (const s of [-1, 1]) { const a = m + s * 0.98; k.verf(...STEEN).blok(a - 0.2, 0, 0, a + 0.2, 0.98, 0.95, 'o').verf([60, 44, 34]).blok(a - 0.14, 0.98, 0.08, a + 0.14, 1.0, 0.87, 'o'); los.verf([255, 255, 0], MAT.plant); for (let i = 0; i < 4; i++) { const z = 0.14 + i * 0.22, h = 0.34; los.plant([[a - 0.26, 0.92, z + 0.06], [a + 0.26, 0.92, z - 0.06], [a + 0.26, 0.92 + h, z - 0.06], [a - 0.26, 0.92 + h, z + 0.06]], 0, i % 2 === 1); los.plant([[a - 0.04, 0.92, z - 0.2], [a + 0.04, 0.92, z + 0.3], [a + 0.04, 0.92 + h, z + 0.3], [a - 0.04, 0.92 + h, z - 0.2]], 0, i % 2 === 0); } }
  for (const x of [m - 0.86, m + 0.86]) { los.verf(ZWART, MAT.glans).blok(x - 0.02, 2.34, 0, x + 0.02, 2.38, 0.12).blok(x - 0.075, 2.28, 0.04, x + 0.075, 2.33, 0.2).blok(x - 0.05, 2.02, 0.06, x + 0.05, 2.05, 0.18); for (const s of [-1, 1]) for (const d of [0.065, 0.175]) los.blok(x + s * 0.05 - 0.008, 2.05, d - 0.008, x + s * 0.05 + 0.008, 2.28, d + 0.008); los.verf([236, 206, 150], MAT.lamp).blok(x - 0.024, 2.07, 0.096, x + 0.024, 2.18, 0.144); }
  H.zet(k); H.zet(los); k.verf(WIT); plaat(k, [[B, -0.45], [6.42, -0.45], [6.42, -6.75], [B, -6.75]], 3.24, 3.52, true, true, [188, 186, 178]); k.verf([104, 104, 102], MAT.pleister).vlak([B, 3.525, -0.5], [6.36, 3.525, -0.5], [6.36, 3.525, -6.7], [B, 3.525, -6.7]);
  // zwarte regenpijpen, met een zwanenhals onder de goot
  H.muur(los, B, 0, B, N); buis(los, 1.13, 3.52, 6.2, ZWART); los.staaf([1.13, 6.2, 0.1], [1.02, 6.6, 0.55], 0.055, 5); buis(los, 8.22, 0, 6.2, ZWART); los.staaf([8.22, 6.2, 0.1], [8.3, 6.6, 0.55], 0.055, 5);
}

function achterom(k: Bouwer, los: Bouwer) {
  const w = [k, los].map(b => H.muur(b, A, N, A, 0))[0]; ramen(k, los, w, 0, V1, []); plint(los, 4.2, w); ramen(k, los, w, V1, TOP, [{ x: 2.35, b: 2.0, y: 4.0, t: 6.3, regel: 0, lamel: false, dorpel: false }]); buis(los, 8.08, 0, 6.2, ZWART); los.staaf([8.08, 6.2, 0.1], [8.2, 6.6, 0.55], 0.055, 5);
  erker(k, los, [[-3.66, -8.0], [-4.6, -8.05], [-5.1, -7.2], [-5.15, -5.2], [-4.25, -4.2], [-3.66, -4.27]], [null, { x: 0.5, b: 0.62, y: 1.6, t: 3.42, n: 1 }, { x: 1.0, b: 1.62, y: 1.6, t: 3.42 }, { x: 0.67, b: 0.86, y: 1.6, t: 3.42, n: 1 }, null], [[-3.66, -8.32], [-4.75, -8.38], [-5.43, -7.28], [-5.48, -5.08], [-4.38, -3.86], [-3.66, -3.92]]);
  const q = [k, los].map(b => H.muur(b, B, N, A, N))[0]; ramen(k, los, q, 0, V1, [{ x: 1.9, b: 1.1, y: 1.6, t: 3.4, n: 1 }, { x: 5.2, b: 1.7, y: 1.6, t: 3.4 }]); ramen(k, los, q, V1, TOP, [{ x: 1.9, b: 0.9, y: 4.65, t: 6.35, n: 1, lamel: false }, { x: 5.2, b: 1.5, y: 4.65, t: 6.35, lamel: false }]); plint(los, 0, q);
}

function dak(k: Bouwer, los: Bouwer) {
  schilddak(k, H, A, B, N, 0, 6.9, 10.95, [3.75, 3.7, 4.25, 4.15], { over: 0.63, kleur: DAK, rand: WIT, h: 0.27, nokvorst: [92, 94, 98] }); H.zet(los); los.verf([150, 158, 162], MAT.glans); for (const [x0, z0, x1, z1] of [[A - 0.64, 0.7, B + 0.64, 0.64], [A - 0.64, N - 0.64, B + 0.64, N - 0.7]]) los.blok(x0, 6.94, Math.min(z0, z1), x1, 6.98, Math.max(z0, z1));
  const op = { wang: WIT, hout: WIT, over: 0.22 }; kapel(k, H, 'voor', -0.2, -0.78, 8.06, 1.84, 0.98, 1.9, { ...op, kol: 2 }); kapel(k, H, 'rechts', -4.6, 3.12, 8.06, 2.2, 0.98, 1.8, { ...op, kol: 2 });
  // links een lange dakkapel: twee keer twee lichten met een wit vlak ertussen
  kapel(k, H, 'links', -4.25, -3.1, 8.02, 4.0, 1.02, 1.9, { ...op, kol: 5 }); H.muur(k, -3.1, -6.25, -3.1, -2.25); k.verf(WIT).blok(1.6, 8.1, 0, 2.4, 8.98, 0.1, 'a');
  // de brede lage schoorsteen, bovenaan geel van het korstmos, en twee zwarte pijpen op het rechterdakvlak
  H.zet(k); k.verf([84, 64, 56], VOEG).blok(-0.47, 10.3, -4.62, 0.57, 11.34, -3.88, 'ob').verf([112, 92, 58], MAT.pleister).blok(-0.52, 11.26, -4.67, 0.62, 11.52, -3.83).verf([30, 28, 27]).blok(-0.3, 11.52, -4.45, 0.4, 11.535, -4.05); k.verf(ZWART); for (const [v, h] of [[-2.35, 8.95], [-2.98, 8.75]]) k.ring(3.28, v, 0.075, 0.075, 7.9, h, 7).ring(3.28, v, 0.12, 0.12, h, h + 0.12, 7);
}
export function meesterhuis(k: Bouwer, los: Bouwer) { voorgevel(k, los); zijgevel(k, los); achterom(k, los); dak(k, los); k.zet(); los.zet(); }
