// Schepen van rond 1670: zwart geteerd, met zwaarden opzij, een breed roer en een lange helmstok. Blank hout zie je alleen aan de boordrand, de mast en de spriet. Ze voeren een spriettuig; een gaffel heeft nog geen enkel schip op de prenten.
// De maten komen uit het Bronnenboek 1670 ('Maten en bouwregels'). Hier is hoogte 0 het water waar het schip op drijft; de boeg wijst naar plaatselijk +x.
import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Roerend } from '../../stad/grapvormen';
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { dobbel, DONKER, EIK, H, HOUT, IJZER, nrVan, tint, Timmer, ZIE, type Werk } from '../../gouda1450/stad/hout';
import { mand, zak } from '../../gouda1450/stad/spullen';
import { naastBaan } from '../baanlijn';
import { TIJ, TONEEL } from './toneel';
import { vismand } from './vismarkt';

type P = [number, number, number];
type Rnd = () => number;
interface Maat { L: number; B: number; boord: number; kop: number; kont: number; /** hoe vol de boeg is: 2 is spits, 7 is bijna recht */ vol: number; /** hoe schuin de boeg staat */ val: number; mast: number; /** plek van de mast, van -1 (achter) tot 1 (voor) */ mx: number }
/** Het water in de stad; 1450 rekent met hetzelfde peil. */
export const WATER = TIJ.stad;
export const MAAT = {
  kaag: { L: 13.3, B: 3.5, boord: 0.62, kop: 0.8, kont: 0.6, vol: 2.4, val: 0.17, mast: 12.2, mx: 0.34 },
  smal: { L: 17, B: 4.5, boord: 0.76, kop: 1, kont: 0.9, vol: 4.4, val: 0.05, mast: 13.6, mx: 0.3 },
  schuit: { L: 6.5, B: 1.5, boord: 0.34, kop: 0.36, kont: 0.26, vol: 2.2, val: 0.14, mast: 0, mx: 0 },
  pont: { L: 11, B: 2.8, boord: 0.48, kop: 0.14, kont: 0.14, vol: 7, val: 0.1, mast: 0, mx: 0 },
  trek: { L: 13, B: 2.9, boord: 0.5, kop: 0.5, kont: 0.4, vol: 2.2, val: 0.12, mast: 4.3, mx: 0.6 },
} satisfies Record<string, Maat>;
export type Lading = 'luiken' | 'ton' | 'zak' | 'turf' | 'hooi' | 'klei' | 'zand' | 'melk' | 'groente' | 'vis' | 'pot' | 'hout' | 'steen' | 'leeg';
export interface Schip { soort: keyof typeof MAAT; x: number; y: number; hoek: number; /** rechtop, plat op het dek, met het zeil erop, of los: dan wordt het tuig apart getekend */ mast?: 'plat' | 'zeil' | 'geen' | 'los'; lading?: Lading }

const TEER: Kleur[] = [[42, 35, 30], [36, 31, 28], [50, 40, 33], [34, 30, 28]], BLANK: Kleur = [168, 130, 88], MASTHOUT: Kleur = [164, 132, 96], ZEIL: Kleur[] = [[112, 78, 50], [94, 64, 42], [126, 92, 62]], TOUW: Kleur = [112, 94, 68], GROEN: Kleur[] = [[104, 126, 58], [128, 144, 74], [84, 108, 52], [206, 204, 168]];
const SCHIPDEK = 0.13;

/** De lijnen van een romp: halve breedte en hoogte van de boordrand op elke plek, en de punten van de huid. */
function lijnen({ L, B, boord, kop, kont, vol, val }: Maat) {
  const br = (u: number) => 0.045 + (B / 2) * Math.max(0, 1 - Math.abs(u) ** (u > 0 ? vol : vol + 1.2)) ** 0.52, top = (u: number) => boord + (u > 0 ? kop : kont) * Math.abs(u) ** 2.5, x = (u: number, y = top(u)) => u * (L / 2) * (1 - (u > 0 ? val : 0.07) * (1 - (y + 0.5) / (top(u) + 0.5)));
  const punt = (u: number, j: number, z: number): P => { const h = top(u), y = [-0.5, 0.04, 0.04 + (h - 0.04) * 0.5, h][j]; return [x(u, y), y, z * br(u) * [0.78, 0.97, 1, 0.965][j]]; }; return { br, top, x, punt };
}
const min = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kruis = (a: P, b: P, s = 1): P => { const c: P = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = s / (Math.hypot(...c) || 1); return [c[0] * l, c[1] * l, c[2] * l]; };
/** Een vel over een rooster van punten, met zachte ronding. `dik` > 0: ook de achterkant, zoveel meter erachter. */
function vel(t: Bouwer, G: P[][], dik = 0) {
  const n = G.length, m = G[0].length, N = G.map((rij, i) => rij.map((_, j) => kruis(min(G[Math.min(n - 1, i + 1)][j], G[Math.max(0, i - 1)][j]), min(rij[Math.min(m - 1, j + 1)], rij[Math.max(0, j - 1)])))), om = (p: P): P => [-p[0], -p[1], -p[2]], weg = (p: P, q: P): P => [p[0] - q[0] * dik, p[1] - q[1] * dik, p[2] - q[2] * dik];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = G[i][j], b = G[i + 1][j], c = G[i + 1][j + 1], d = G[i][j + 1], p = N[i][j], q = N[i + 1][j], r = N[i + 1][j + 1], s = N[i][j + 1]; t.drie(a, b, c, [p, q, r]).drie(a, c, d, [p, r, s]); if (dik) { const [A, E, C, D] = [weg(a, p), weg(b, q), weg(c, r), weg(d, s)]; t.drie(C, E, A, [om(r), om(q), om(p)]).drie(D, C, A, [om(s), om(r), om(p)]); } }
}

/** Huid, berghout en boordrand. `open`: tussen welke twee plekken er geen dek ligt. */
function romp(t: Timmer, m: Maat, k: Kleur, n: number, open?: [number, number]) {
  const { br, top, x, punt } = lijnen(m), U = Array.from({ length: n + 1 }, (_, i) => { const q = (i / n) * 2 - 1; return Math.sign(q) * Math.abs(q) ** 0.86; });
  for (const z of [1, -1]) {
    const G = U.map(u => [0, 1, 2, 3].map(j => punt(u, j, z))), rij = (j: number) => G.map(g => (z > 0 ? [g[j], g[j + 1]] : [g[j + 1], g[j]])); t.verf(tint(k, 0.8), H.lig); vel(t, rij(0)); t.verf(k, H.lig); vel(t, rij(1)); t.verf(tint(k, 1.14), H.lig); vel(t, rij(2));
    for (let i = 0; i < n; i++) { const a = punt(U[i], 2, z), b = punt(U[i + 1], 2, z), c = punt(U[i], 3, z), d = punt(U[i + 1], 3, z), uit = (p: P, y: number, q: number): P => [p[0], p[1] + y, z * Math.max(0.01, Math.abs(p[2]) + q)], v = (...p: P[]) => { if (z > 0) t.vlak(...p); else t.vlak(...[...p].reverse()); };
      t.verf(tint(k, 0.6), H.ligger); v(uit(a, -0.08, 0.075), uit(b, -0.08, 0.075), uit(b, 0.07, 0.075), uit(a, 0.07, 0.075)); t.verf(tint(k, 1.3), H.ligger); v(uit(a, 0.07, 0.075), uit(b, 0.07, 0.075), uit(b, 0.09, -0.02), uit(a, 0.09, -0.02));
      t.verf(tint(BLANK, 0.86), H.ligger); v(uit(c, -0.07, 0.05), uit(d, -0.07, 0.05), uit(d, 0.05, 0.05), uit(c, 0.05, 0.05)); t.verf(BLANK, H.ligger); v(uit(c, 0.05, 0.05), uit(d, 0.05, 0.05), uit(d, 0.05, -0.15), uit(c, 0.05, -0.15)); t.verf(tint(BLANK, 0.6), H.ligger); v(uit(d, -SCHIPDEK, -0.15), uit(c, -SCHIPDEK, -0.15), uit(c, 0.05, -0.15), uit(d, 0.05, -0.15)); }
  }
  for (let i = 0; i < n; i++) { const a = U[i], b = U[i + 1]; if (open && a >= open[0] - 0.01 && b <= open[1] + 0.01) continue; const za = Math.max(0.01, br(a) * 0.965 - 0.13), zb = Math.max(0.01, br(b) * 0.965 - 0.13), ya = top(a) - SCHIPDEK, yb = top(b) - SCHIPDEK; t.verf(tint(BLANK, 0.66 + 0.05 * (i % 2)), H.plank).vlak([x(a), ya, za], [x(b), yb, zb], [x(b), yb, -zb], [x(a), ya, -za]); }
  if (open) { const V = U.filter(u => u >= open[0] - 0.01 && u <= open[1] + 0.01), vloer = -0.12; for (let i = 0; i < V.length - 1; i++) { const a = V[i], b = V[i + 1], za = br(a) * 0.965 - 0.13, zb = br(b) * 0.965 - 0.13, ya = top(a) - SCHIPDEK, yb = top(b) - SCHIPDEK; t.verf(tint(k, 1.5), H.lig).vlak([x(b), vloer, zb - 0.14], [x(a), vloer, za - 0.14], [x(a), ya, za], [x(b), yb, zb]).vlak([x(a), vloer, 0.14 - za], [x(b), vloer, 0.14 - zb], [x(b), yb, -zb], [x(a), ya, -za]).verf(tint(k, 1.35), H.plank).vlak([x(a), vloer, za - 0.14], [x(b), vloer, zb - 0.14], [x(b), vloer, 0.14 - zb], [x(a), vloer, 0.14 - za]); } for (const [u, s] of [[V[0], 1], [V[V.length - 1], -1]]) { const z = br(u) * 0.965 - 0.13, y = top(u) - SCHIPDEK, p: P[] = [[x(u), vloer, z - 0.14], [x(u), vloer, 0.14 - z], [x(u), y, -z], [x(u), y, z]]; t.verf(tint(k, 1.25), H.lig).vlak(...(s > 0 ? p : p.reverse())); } }
  const h = top(1), l = top(-1); t.verf(tint(k, 0.8), H.balk).balk([x(1, -0.5) - 0.02, -0.5, 0], [x(1) + 0.05, h + 0.26, 0], 0.19, 0.17).balk([x(-1, -0.5), -0.5, 0], [x(-1) - 0.03, l + 0.1, 0], 0.17, 0.17);
}
/** Het brede roer met zijn lange helmstok. */
function roer(t: Timmer, m: Maat, k: Kleur, stok = 2.3) {
  const { top, x } = lijnen(m), a = x(-1) - 0.06, h = top(-1), s = m.B / 3.5, v: P[] = [[a - 0.02, -0.5, 0], [a - 0.02, h + 0.34, 0], [a - 0.3 * s, h + 0.34, 0], [a - 0.42 * s, h * 0.62, 0], [a - 0.86 * s, 0.16, 0], [a - 0.86 * s, -0.5, 0]], z = (q: number): P[] => v.map(([p, y]) => [p, y, q]); t.verf(tint(k, 0.9), H.plank).vlak(...z(0.05).reverse()).vlak(...z(-0.05));
  for (let i = 1; i < v.length - 1; i++) { const [p, q] = [v[i], v[i + 1]]; t.vlak([p[0], p[1], 0.05], [p[0], p[1], -0.05], [q[0], q[1], -0.05], [q[0], q[1], 0.05]); } t.verf(IJZER, 0); for (const y of [0.1, h * 0.7]) t.blok(a - 0.34 * s, y, -0.065, a + 0.06, y + 0.06, 0.065); t.verf(BLANK, H.ligger).balk([a - 0.2 * s, h + 0.3, 0], [a - 0.2 * s + stok, h + 0.62, 0.12], 0.085);
}
/** Een zwaard: een zware houten vin aan de zijkant, hier opgehaald langs het boord. */
function zwaard(t: Timmer, x: number, y: number, z: number, lang: number, hang: number, k: Kleur) {
  const V: [number, number][] = [[-0.24, 0.16], [0.24, 0.16], [0.36, -lang * 0.3], [0.56, -lang * 0.72], [0.5, -lang * 0.94], [0.2, -lang], [-0.24, -lang * 0.98], [-0.5, -lang * 0.84], [-0.44, -lang * 0.5]], s = Math.sign(z);
  t.even(x, y, z, 0, () => t.hel(0, 0, 0, hang, () => { const a = V.map(([p, q]): P => [p, q, 0.045]), b = V.map(([p, q]): P => [p, q, -0.045]); t.verf(k, H.ligger).vlak(...[...a].reverse()).vlak(...b).verf(tint(BLANK, 0.72), H.balk); for (let i = 0; i < V.length; i++) { const j = (i + 1) % V.length; t.vlak(a[i], b[i], b[j], a[j]); } t.verf(IJZER, 0); for (const q of [0.25, 0.55, 0.8]) t.blok(-0.42, -lang * q - 0.035, s * 0.05 - 0.012, 0.48, -lang * q + 0.035, s * 0.05 + 0.012); t.ring(0, 0, 0.07, 0.07, -0.02, 0.02, 6); }));
}
/** Het tuig, met de voet van de mast op 0: mast, spriet en zeil. `fx`: hoe ver de voorsteven voor de mast staat. */
export function tuig(t: Timmer, h: number, op: boolean, k: Kleur, zijde = 1, fx = 4, los = false) {
  const keel = h * 0.7, Ls = h * 1.06, a = op ? 0.52 : 0.33, S: P = [-0.26, 1.2, 0.16 * zijde], T: P = [S[0] - Math.sin(a) * Ls, S[1] + Math.cos(a) * Ls, S[2]], half: P = [(S[0] + T[0]) / 2, (S[1] + T[1]) / 2, S[2]];
  t.verf(MASTHOUT, H.balk).ring(0, 0, 0.155, 0.075, 0, h, 8, 0.5, true).verf(tint(MASTHOUT, 0.9), H.balk).staaf(S, half, 0.078, 6).staaf(half, T, 0.056, 5).verf(tint(MASTHOUT, 1.1), 0).romp([[h, 0.06, 0.06], [h + 0.1, 0.11, 0.11], [h + 0.2, 0.05, 0.05]], 7);
  t.verf([158, 62, 48], MAT.vlag); for (const s of [1, -1]) { const v: P[] = [[0, h + 0.2, 0.01 * s], [-1.7, h + 0.2, 0.01 * s], [-1.7, h + 0.3, 0.01 * s], [0, h + 0.52, 0.01 * s]]; t.vlak(...(s > 0 ? v.reverse() : v)); }
  t.verf(TOUW, 0).staaf([-0.05, h * 0.94, 0], [T[0] * 0.6 + S[0] * 0.4, T[1] * 0.6 + S[1] * 0.4, S[2]], 0.018, 3); const weg: P = [T[0] - 0.05, T[1] - 0.1, 0];
  if (op) { // het grootzeil staat bol, met de fok ervoor
    const C: P = [T[0] * 0.98, 1.5, 0], A: P = [-0.2, 1.3, 0], B: P = [-0.2, keel, 0], n = 8; t.verf(k, MAT.doek); vel(t, Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j): P => { const u = i / n, v = j / n, p = (q: 0 | 1 | 2) => (A[q] * (1 - v) + B[q] * v) * (1 - u) + (C[q] * (1 - v) + weg[q] * v) * u; return [p(0), p(1) - 0.35 * Math.sin(Math.PI * u) * v, -zijde * 1.15 * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.8 * (0.35 + 0.65 * Math.sin(Math.PI * (0.12 + 0.76 * v)))]; })), 0.03);
    vel(t, Array.from({ length: 7 }, (_, i) => Array.from({ length: 7 }, (_, j): P => { const u = i / 6, v = j / 6, x0 = fx * (1 - v), y0 = 0.3 + (h * 0.68 - 0.3) * v, x1 = 0.25, y1 = 0.9 + (h * 0.68 - 0.9) * v; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, -zijde * 0.55 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.15 + 0.7 * v)) * (1 - v * 0.6)]; })), 0.03); return;
  }
  const n = 9, M = (v: number): P => [-0.17, 1.8 + v * (keel - 1.8), 0]; t.verf(k, MAT.doek); // het zeil is opgegeid: in plooien tegen de mast getrokken, alleen de bovenkant hangt nog aan de spriet
  vel(t, Array.from({ length: n + 1 }, (_, i) => { const v = i / n, w = v ** 3.2, m = M(v), b = 0.26 + 0.24 * Math.sin(Math.PI * v); return Array.from({ length: 8 }, (_, j): P => { const q = j / 7, e = (1 - Math.abs(2 * q - 1)) ** 0.5; return [m[0] + q * (w * (weg[0] - m[0]) - b), m[1] + q * w * (weg[1] - keel) - 0.55 * Math.sin(Math.PI * q) * w, (j % 2 ? 1 : -1) * 0.15 * (1 - 0.45 * w) * (0.4 + e)]; }); }), 0.03);
  t.verf(TOUW, 0); for (const v of [0.2, 0.42, 0.64]) { const m = M(v), d = 0.5 + 0.3 * v; t.staaf([m[0] + 0.16, m[1], 0.16], [m[0] - d, m[1] - 0.05, 0.14], 0.02, 3).staaf([m[0] + 0.16, m[1], -0.16], [m[0] - d, m[1] - 0.05, -0.14], 0.02, 3); } void los;
}
/** Wat er in of op een schip ligt, tussen x0 en x1. */
function lading(t: Timmer, soort: Lading, x0: number, x1: number, B: number, y: number, r: Rnd) {
  const l = x1 - x0, m = (x0 + x1) / 2, los = (n: number, f: (x: number, z: number, i: number) => void) => { for (let i = 0; i < n; i++) f(x0 + 0.3 + (l - 0.6) * ((i + 0.3 + 0.4 * r()) / n), (i % 2 ? 1 : -1) * B * (0.12 + 0.5 * r()), i); };
  if (soort === 'turf') { const k: Kleur = [72, 55, 44], h = 0.75 + 0.3 * r(); t.verf(k, MAT.baksteen).blok(x0, y, -B, x1, y + h, B, 'o').verf(tint(k, 1.12), MAT.baksteen).blok(x0 + 0.35, y + h, -B * 0.72, x1 - 0.3, y + h + 0.34, B * 0.7, 'o'); for (let i = 0; i < 14; i++) t.even(x0 + 0.3 + r() * (l - 0.6), y + h + 0.3, (r() - 0.5) * B * 1.2, r() * 3, () => t.verf(tint(k, 0.8 + 0.6 * r()), 0).blok(-0.17, 0, -0.07, 0.17, 0.12, 0.07, 'o')); }
  else if (soort === 'hooi') { t.verf([198, 172, 102], H.riet).even(m, y, 0, 0, () => t.romp([[0, l * 0.5, B * 0.98], [0.5, l * 0.5, B * 1.12], [1.05, l * 0.42, B * 0.9], [1.4, l * 0.26, B * 0.45], [1.5, 0.1, 0.06]], 12)); }
  else if (soort === 'klei' || soort === 'zand') { const k: Kleur = soort === 'klei' ? [196, 190, 178] : [204, 180, 132]; t.verf(tint(k, 0.94), H.leem).even(m, y, 0, 0, () => t.romp([[0, l * 0.5, B * 0.96], [0.3, l * 0.45, B * 0.8], [0.58, l * 0.24, B * 0.42, 0.04, l * 0.05], [0.66, 0.08, 0.06, 0.04, l * 0.05]], 12)); los(soort === 'klei' ? 26 : 9, (x, z) => { const g = soort === 'klei' ? 0.16 + 0.1 * r() : 0.12, h = Math.max(0, 0.5 * (1 - Math.hypot((x - m) / (l * 0.5), z / B))); t.verf(tint(k, 0.86 + 0.28 * r()), H.leem).even(x, y + h, z, r() * 3, () => t.blok(-g, 0, -g * 0.8, g, g * 1.1, g * 0.8, 'o')); }); }
  else if (soort === 'ton') { for (let i = 0; i < Math.floor(l / 0.76); i++) for (const z of [-0.5, 0.5]) t.verf(tint(HOUT[1], 0.75 + 0.45 * r()), H.balk).ton(x0 + 0.4 + i * 0.76, y, z * B * 0.95, 0.34, 0.86, r() < 0.25, 8); }
  else if (soort === 'zak') { for (let i = 0; i < l * 4; i++) zak(t, x0 + 0.35 + ((i % Math.max(2, Math.round(l * 1.5))) / (l * 1.5)) * (l - 0.5), y + (i > l * 2.7 ? 0.27 : 0), (((i * 7) % 5) / 4 - 0.5) * B * 1.3, r); }
  else if (soort === 'steen') { const k: Kleur = [188, 152, 98]; for (let x = x0; x < x1 - 0.5; x += 0.86) { const h = 0.3 + 0.34 * r(); t.verf(tint(k, 0.85 + 0.25 * r()), MAT.baksteen).blok(x, y, -B * 0.84, x + 0.8, y + h, B * 0.84, 'o'); } }
  else if (soort === 'hout') { for (let i = 0; i < 9; i++) t.verf(tint(i % 2 ? EIK : BLANK, 0.85 + 0.3 * r()), H.ligger).blok(x0 + 0.3 * r(), y + Math.floor(i / 4) * 0.24, -B * 0.82 + (i % 4) * B * 0.42, x1 - 0.3 * r(), y + Math.floor(i / 4) * 0.24 + 0.22, -B * 0.82 + (i % 4) * B * 0.42 + 0.24, 'o'); }
  else if (soort === 'melk') los(Math.round(l * 3), (x, z, i) => { if (i % 3 === 2) { t.verf([190, 128, 66], MAT.glans).romp([[y, 0.1, 0.1, z, x], [y + 0.16, 0.17, 0.17, z, x], [y + 0.3, 0.16, 0.16, z, x], [y + 0.4, 0.07, 0.07, z, x], [y + 0.46, 0.09, 0.09, z, x]], 9); } else t.verf(tint(HOUT[5], 0.9 + 0.2 * r()), H.balk).ring(x, z, 0.16, 0.19, y, y + 0.34, 9, 0.5, true).verf([236, 232, 220], 0).schijf(x, y + 0.3, z, 0.17, 9); });
  else if (soort === 'pot') { t.verf([196, 170, 104], H.riet).blok(x0, y, -B * 0.9, x1, y + 0.1, B * 0.9, 'o'); los(Math.round(l * 7), (x, z, i) => { const s = 0.7 + 0.5 * r(), h = y + 0.08 + (i % 4 === 3 ? 0.24 : 0); t.verf(tint(i % 5 === 4 ? [172, 132, 64] : [158, 82, 50], 0.85 + 0.3 * r()), MAT.glans).romp([[h, 0.07 * s, 0.07 * s, z, x], [h + 0.1 * s, 0.14 * s, 0.14 * s, z, x], [h + 0.19 * s, 0.13 * s, 0.13 * s, z, x], [h + 0.25 * s, 0.09 * s, 0.09 * s, z, x], [h + 0.28 * s, 0.11 * s, 0.11 * s, z, x]], 8); }); }
  else if (soort === 'vis') los(Math.round(l * 2.6), (x, z) => vismand(t, x, y, z, 0.5 + 0.12 * r(), 0.3 + 0.1 * r(), r, 1));
  else if (soort === 'groente') los(Math.round(l * 2.6), (x, z) => mand(t, x, y, z, 0.5 + 0.12 * r(), 0.3 + 0.1 * r(), GROEN[Math.floor(r() * 4)], r));
}

/** Een heel schip, met het water op hoogte 0. `fijn`: 2 van vlakbij, 0 van heel ver. */
export function schip(t: Timmer, s: Pick<Schip, 'soort' | 'mast' | 'lading'>, zaad: number, fijn = 2) {
  const m: Maat = MAAT[s.soort], { L, B, boord, mast, mx } = m, q = lijnen(m), { br, top, x } = q, r = dobbel(zaad * 31 + 7), k = tint(TEER[Math.floor(r() * 4)], 0.92 + 0.2 * r()), n = fijn > 1 ? (L > 9 ? 18 : 12) : fijn ? 12 : 8, wat = s.lading ?? 'luiken', dek = boord - SCHIPDEK, zeil = ZEIL[Math.floor(r() * 3)];
  if (s.soort === 'schuit' || s.soort === 'pont') {
    const schuit = s.soort === 'schuit', open: [number, number] = schuit ? [-0.72, 0.72] : [-0.74, 0.74]; romp(t, m, k, n, open); lading(t, wat, x(schuit ? -0.34 : -0.62), x(schuit ? 0.52 : 0.62), B / 2 - (schuit ? 0.34 : 0.3), -0.1, r);
    for (const u of schuit ? [-0.52, 0.62] : [-0.7, 0.7]) { const b = br(u) - 0.1; t.verf(tint(BLANK, 0.8), H.ligger).blok(x(u) - 0.13, top(u) - 0.16, -b, x(u) + 0.13, top(u) - 0.1, b); } t.verf(MASTHOUT, 0).staaf([-L * 0.4, top(-0.7) + 0.05, B * 0.3], [L * 0.36, top(0.6) + 0.07, B * 0.34], 0.028, 5); if (!schuit) roer(t, m, k, 1.9); return;
  }
  if (s.soort === 'trek') { // de trekschuit: bijna het hele schip onder een kap van geteerd doek, met achterin een apart hokje
    romp(t, m, k, n); const b = B / 2 - 0.3, h = 1.42, x0 = x(-0.42), x1 = x(0.48), doek: Kleur = [40, 36, 33], N = 8, boog = (e: number, d = 0): [number, number] => [dek + Math.max(0, Math.sin(e)) ** 0.8 * (h + d), Math.cos(e) * (b + d)], E = Array.from({ length: N + 1 }, (_, i) => (i / N) * Math.PI), X = Array.from({ length: 8 }, (_, i) => x0 + ((x1 - x0) * i) / 7);
    t.verf(doek, MAT.doek); vel(t, X.map((p, i) => E.map((e): P => { const [y, z] = boog(e, i % 7 && i % 2 ? -0.035 : 0); return [p, y, -z]; }))); t.verf(tint(EIK, 0.7), H.balk); for (const p of [X[0], X[2], X[4], X[6], X[7]]) for (let i = 0; i < N; i++) { const a = boog(E[i], 0.03), c = boog(E[i + 1], 0.03); t.balk([p, a[0], -a[1]], [p, c[0], -c[1]], 0.06, 0.06, false); }
    t.verf([30, 25, 22], 0).vlak(...E.map((e): P => { const [y, z] = boog(e, -0.03); return [x1 - 0.12, y, z]; })); for (const z of [-1, 1]) t.verf(tint(BLANK, 0.75), H.lig).blok(x1 - 0.1, dek, z > 0 ? 0.34 : -b, x1 - 0.03, dek + 0.8, z > 0 ? b : -0.34);
    const a0 = x(-0.72), g = 1.5; t.verf(tint(k, 1.35), H.plank).blok(a0, dek, -b * 0.96, x0 + 0.02, dek + g, b * 0.96, 'bo').verf(tint(k, 0.8), H.plank); for (const z of [-1, 1]) { const u: P[] = [[a0 - 0.12, dek + g, z * (b + 0.06)], [x0 + 0.1, dek + g, z * (b + 0.06)], [x0 + 0.1, dek + g + 0.22, 0], [a0 - 0.12, dek + g + 0.22, 0]]; t.vlak(...(z > 0 ? u : u.reverse())); t.verf(DONKER, MAT.ruit).blok((a0 + x0) / 2 - 0.22, dek + 0.72, z * b * 0.96 - 0.012, (a0 + x0) / 2 + 0.22, dek + 1.14, z * b * 0.96 + 0.012).verf(tint(k, 0.8), H.plank); } t.verf(tint(k, 1.35), H.plank).vlak([a0, dek + g, b * 0.96], [a0, dek + g + 0.2, 0], [a0, dek + g, -b * 0.96]).verf(tint(k, 1.9), H.plank).blok(a0 - 0.035, dek + 0.05, -0.34, a0, dek + 1.36, 0.34, 'r');
    roer(t, m, k, 1.7); t.verf(MASTHOUT, H.balk).ring(x(mx), 0, 0.085, 0.05, dek, dek + mast, 7, 0.5, true).verf(TOUW, 0).staaf([x(mx), dek + mast * 0.9, 0], [x(0.98), top(0.98), 0], 0.014, 3); return;
  }
  // de kaag en het smalschip: voordek, ruim, roef en stuurplecht
  const [a, b] = [-0.36, 0.2], open = wat !== 'luiken', hb = B / 2 - 0.46, xa = x(a), xb = x(b); romp(t, m, k, n, open ? [-0.4, 0.24] : undefined);
  if (open) lading(t, wat, xa + 0.15, xb - 0.1, B / 2 - 0.42, -0.1, r); else { const rand = dek + 0.34; t.verf(tint(BLANK, 0.62), H.lig).blok(xa, dek, -hb - 0.07, xb, rand, hb + 0.07, 'bo'); const N = Math.round((xb - xa) / 0.72), Z = [-1.06, -0.55, 0, 0.55, 1.06], y = (z: number) => rand + 0.26 * (1 - (z / 1.06) ** 2); for (let i = 0; i < N; i++) { const p = xa - 0.05 + ((xb - xa + 0.1) * i) / N, e = xa - 0.05 + ((xb - xa + 0.1) * (i + 0.97)) / N; t.verf(tint([150, 128, 98], 0.72 + 0.3 * r()), H.plank); for (let j = 0; j < 4; j++) t.vlak([p, y(Z[j + 1]), Z[j + 1] * (hb + 0.05)], [e, y(Z[j + 1]), Z[j + 1] * (hb + 0.05)], [e, y(Z[j]), Z[j] * (hb + 0.05)], [p, y(Z[j]), Z[j] * (hb + 0.05)]); } for (const [p, e] of [[xa - 0.05, -1], [xb + 0.05, 1]]) { const v = Z.map((z): P => [p, y(z), z * (hb + 0.05)]); t.verf(tint(BLANK, 0.5), H.lig).vlak(...(e < 0 ? v : v.reverse())); } }
  // de roef, met een luikje en een pijp
  const r0 = x(-0.72), r1 = x(-0.42), rb = br(-0.72) * 0.965 - 0.42, rh = top(-0.58) - SCHIPDEK + 0.66, yd = top(-0.42) - SCHIPDEK - 0.02; t.verf(tint(k, 1.5), H.lig).blok(r0, yd, -rb, r1, rh, rb, 'bo').verf(tint(k, 1.05), H.plank); for (const z of [-1, 1]) { const v: P[] = [[r0 - 0.1, rh, z * (rb + 0.1)], [r1 + 0.1, rh, z * (rb + 0.1)], [r1 + 0.1, rh + 0.2, 0], [r0 - 0.1, rh + 0.2, 0]]; t.vlak(...(z > 0 ? v : v.reverse())); } for (const [p, e] of [[r0 - 0.1, -1], [r1 + 0.1, 1]]) { const v: P[] = [[p, rh, -rb - 0.1], [p, rh, rb + 0.1], [p, rh + 0.2, 0]]; t.vlak(...(e < 0 ? v : v.reverse())); }
  t.verf(tint(BLANK, 0.95), H.plank).blok(r0 - 0.03, yd + 0.12, -0.3, r0, rh - 0.03, 0.3, 'r').verf(DONKER, MAT.ruit); for (const z of [-1, 1]) t.blok((r0 + r1) / 2 - 0.17, rh - 0.42, z * rb - 0.012, (r0 + r1) / 2 + 0.17, rh - 0.14, z * rb + 0.012); t.verf(IJZER, 0).ring((r0 + r1) / 2 + 0.3, rb * 0.5, 0.07, 0.07, rh, rh + 0.62, 7).ring((r0 + r1) / 2 + 0.3, rb * 0.5, 0.11, 0.05, rh + 0.62, rh + 0.74, 7);
  roer(t, m, k, L * 0.17); const zl = L * 0.235, zx = x(0.16); for (const z of [-1, 1]) zwaard(t, zx, top(0.16) + 0.06, z * (br(0.16) + 0.13), zl, -1.34, tint(k, 1.1));
  const ax = x(0.86); t.verf(tint(EIK, 0.8), H.balk).blok(x(0.72) - 0.1, top(0.72) - SCHIPDEK, -0.5, x(0.72) + 0.1, top(0.72) + 0.28, -0.32).blok(x(0.72) - 0.1, top(0.72) - SCHIPDEK, 0.32, x(0.72) + 0.1, top(0.72) + 0.28, 0.5).balk([x(0.72), top(0.72) + 0.2, -0.7], [x(0.72), top(0.72) + 0.2, 0.7], 0.2).verf(tint(TOUW, 1.1), 0).ring(ax - 0.5, 0.34, 0.26, 0.26, top(0.8) - SCHIPDEK, top(0.8) + 0.06, 9);
  if (s.mast === 'geen') return; const vx = x(mx), vy = top(mx) - SCHIPDEK, fx = x(0.98) - vx; t.verf(tint(EIK, 0.95), H.ligger); for (const z of [-1, 1]) t.blok(vx - 0.24, vy, z * 0.245 - 0.065, vx + 0.24, vy + 1.05, z * 0.245 + 0.065, 'o');
  if (s.mast === 'los') return; if (s.mast === 'plat') { const hm = Math.asin((rh + 0.55 - vy - 0.8) / (vx - r0)); t.even(vx, vy + 0.8, 0, 0, () => t.hel(0, 0, 0, Math.PI / 2 - hm, () => tuig(t, mast, false, zeil, 1, fx))).verf(tint(EIK, 0.9), H.balk).balk([r0 - 0.05, rh - 0.1, -0.42], [r0 - 0.05, rh + 0.72, -0.2], 0.08).balk([r0 - 0.05, rh - 0.1, 0.42], [r0 - 0.05, rh + 0.72, 0.2], 0.08).balk([r0 - 0.05, rh + 0.3, -0.32], [r0 - 0.05, rh + 0.3, 0.32], 0.07); return; }
  t.even(vx, vy, 0, 0, () => tuig(t, mast, s.mast === 'zeil', zeil, r() < 0.5 ? 1 : -1, fx)); t.verf(TOUW, 0).staaf([x(0.99), top(0.99) + 0.15, 0], [vx, vy + mast * 0.95, 0], 0.024, 4); for (const z of [1, -1]) for (const d of [-0.1, -0.24]) t.staaf([x(mx + d), top(mx + d), z * br(mx + d) * 0.96], [vx, vy + mast * 0.9, 0], 0.02, 3);
}
/** Het grove blok van een schip, voor botsing, schaduw en spiegel. */
export function grof(t: Timmer, s: Pick<Schip, 'soort' | 'mast' | 'lading'>) {
  const m: Maat = MAAT[s.soort], { L, B, boord, kop, kont, mast, mx } = m, h = boord + 0.04; t.nr = nrVan(ZIE.donker); t.blok(-L * 0.34, -0.5, -B * 0.47, L * 0.33, h, B * 0.47, 'o').blok(L * 0.33, -0.5, -B * 0.3, L * 0.47, h + kop * 0.6, B * 0.3, 'o').blok(-L * 0.47, -0.5, -B * 0.3, -L * 0.34, h + kont * 0.6, B * 0.3, 'o');
  if (s.soort === 'trek') t.blok(-L * 0.35, h, -B * 0.37, L * 0.23, h + 1.35, B * 0.37, 'o'); else if (s.soort === 'kaag' || s.soort === 'smal') t.blok(-L * 0.35, h, -B * 0.3, -L * 0.2, h + 0.85, B * 0.3, 'o').blok(-L * 0.18, h, -B * 0.34, L * 0.1, h + 0.5, B * 0.34, 'o'); else if (s.lading === 'turf' || s.lading === 'hooi') t.blok(-L * 0.3, h, -B * 0.38, L * 0.3, h + 0.8, B * 0.38, 'o');
  if (!mast || s.mast === 'geen' || s.mast === 'los') return; const x = (mx * L) / 2; if (s.mast === 'plat') t.balk([x, boord + 0.9, 0], [x - mast, boord + 2, 0], 0.5, 0.5); else { t.blok(x - 0.16, boord, -0.16, x + 0.16, boord + mast, 0.16, 'o'); if (s.soort !== 'trek') t.balk([x - 0.3, boord + 1.1, 0], [x - 0.3 - mast * (s.mast === 'zeil' ? 0.5 : 0.34), boord + mast * (s.mast === 'zeil' ? 0.9 : 1), 0], 0.3, 0.3); }
}

// ---- waar ze liggen: elk schip is met tools/gouda1670/meer.py netjes langs zijn kade gelegd
export const VLOOT: Schip[] = [
  { soort: 'smal', x: -499.2, y: 6.5, hoek: -1.28 }, { soort: 'schuit', x: -547.0, y: -32.8, hoek: 0.86, lading: 'groente' }, { soort: 'pont', x: -502.0, y: -41.8, hoek: 2.96, lading: 'turf' },
  { soort: 'pont', x: -487.5, y: -71.8, hoek: 1.70, lading: 'turf' }, { soort: 'schuit', x: -549.2, y: 6.8, hoek: 0.90, lading: 'leeg' }, { soort: 'kaag', x: -601.8, y: -80.8, hoek: 0.90 },
  { soort: 'schuit', x: -386.0, y: 34.8, hoek: -1.44, lading: 'melk' }, { soort: 'kaag', x: -363.0, y: 15.2, hoek: -0.75 }, { soort: 'smal', x: -350.5, y: 2.8, hoek: 2.38, lading: 'zak' },
  { soort: 'kaag', x: -336.0, y: -10.8, hoek: -0.73, mast: 'plat', lading: 'ton' }, { soort: 'kaag', x: -317.8, y: -28.0, hoek: 2.42 }, { soort: 'smal', x: -301.8, y: -43.8, hoek: -0.73, lading: 'hout' },
  { soort: 'trek', x: -276.2, y: -82.5, hoek: -0.17 }, { soort: 'schuit', x: -345.5, y: -62.2, hoek: 0.76, lading: 'pot' }, { soort: 'schuit', x: -359.0, y: -88.8, hoek: 0.79, lading: 'melk' },
  { soort: 'pont', x: -349.5, y: -131.0, hoek: 2.24, lading: 'klei' }, { soort: 'schuit', x: -315.2, y: -176.8, hoek: 2.23, lading: 'hooi' }, { soort: 'pont', x: -297.0, y: -198.2, hoek: -0.90, lading: 'turf' },
  { soort: 'schuit', x: -272.8, y: -216.2, hoek: -0.69, lading: 'leeg' }, { soort: 'schuit', x: -251.5, y: -234.5, hoek: 2.45, lading: 'turf' }, { soort: 'schuit', x: -154.8, y: -308.0, hoek: -0.61, lading: 'groente' },
  { soort: 'schuit', x: -138.5, y: -328.5, hoek: -0.65, lading: 'turf' }, { soort: 'schuit', x: -90.2, y: -211.0, hoek: 0.38, lading: 'vis' }, { soort: 'schuit', x: -79.2, y: -219.2, hoek: 0.62, lading: 'vis' },
  { soort: 'schuit', x: -53.7, y: -195.0, hoek: -2.46, lading: 'vis' }, { soort: 'schuit', x: -44.1, y: -186.8, hoek: 0.69, lading: 'vis' }, { soort: 'kaag', x: -152.0, y: -212.2, hoek: 2.56 },
  { soort: 'schuit', x: -195.2, y: -179.8, hoek: 2.26, lading: 'zand' }, { soort: 'kaag', x: -12.0, y: -157.8, hoek: 0.77, mast: 'plat', lading: 'leeg' }, { soort: 'kaag', x: 3.2, y: -143.2, hoek: 0.69, mast: 'plat' },
  { soort: 'pont', x: -149.8, y: 43.2, hoek: 0.62, lading: 'turf' }, { soort: 'pont', x: -135.2, y: 54.0, hoek: -2.51, lading: 'turf' }, { soort: 'kaag', x: -103.0, y: 72.5, hoek: -2.47 },
  { soort: 'schuit', x: -58.8, y: 106.0, hoek: -2.50, lading: 'groente' }, { soort: 'schuit', x: -213.2, y: 158.5, hoek: -2.44, lading: 'leeg' }, { soort: 'schuit', x: 194.2, y: 3.2, hoek: -1.09, lading: 'melk' },
  { soort: 'schuit', x: 180.5, y: 27.5, hoek: 2.16, lading: 'groente' }, { soort: 'schuit', x: 141.8, y: 88.5, hoek: -0.99, lading: 'turf' }, { soort: 'schuit', x: 106.5, y: 122.5, hoek: -0.58, lading: 'zak' },
  { soort: 'schuit', x: 173.5, y: -74.0, hoek: -1.57, lading: 'leeg' },
  // buiten de muur vaart er een op het zeil de singel af
  { soort: 'kaag', x: -427, y: 92, hoek: -2.36, mast: 'zeil', lading: 'hout' },
];
/** De Haven: dit water gaat met het tij op en neer, dus deze schepen ook. Aan de westkant mochten er twee naast elkaar liggen. Het eerste ligt onder de stadskraan. */
export const HAVENVLOOT: Schip[] = [
  { soort: 'smal', x: 75, y: -180.8, hoek: -0.785, mast: 'plat', lading: 'steen' },
  { soort: 'schuit', x: 103.5, y: -201.5, hoek: 2.22, lading: 'groente' }, { soort: 'smal', x: 99.2, y: -214.2, hoek: 2.17, lading: 'zak' }, { soort: 'kaag', x: 102.8, y: -211.8, hoek: -0.97 },
  { soort: 'kaag', x: 118.8, y: -245.8, hoek: -1.10 }, { soort: 'schuit', x: 131.2, y: -240.2, hoek: -1.11, lading: 'melk' }, { soort: 'kaag', x: 128.2, y: -263.8, hoek: -1.10, lading: 'zak' },
  { soort: 'kaag', x: 141.0, y: -286.5, hoek: 2.12, lading: 'turf' }, { soort: 'smal', x: 166.5, y: -335.2, hoek: 2.02 }, { soort: 'kaag', x: 170.4, y: -333.4, hoek: -1.12, lading: 'hout' },
  { soort: 'kaag', x: 173.8, y: -350.5, hoek: 2.12 }, { soort: 'smal', x: 186.0, y: -371.2, hoek: -1.05, lading: 'ton' }, { soort: 'kaag', x: 198.5, y: -394.8, hoek: 2.11 },
  { soort: 'kaag', x: 215.8, y: -401.8, hoek: 2.03, lading: 'zak' }, { soort: 'smal', x: 225.0, y: -441.8, hoek: 2.08 }, { soort: 'kaag', x: 233.2, y: -456.5, hoek: -1.03, lading: 'zand' },
];
export const havenvloot = (): Schip[] => HAVENVLOOT;

const fijnheid = (x: number, y: number) => { const d = naastBaan(x, y); return d < 40 ? 2 : d < 110 ? 1 : 0; };
/** Een schip dat vast ligt op het water van de stad. */
export function bouwSchip(w: Werk, s: Schip, zaad: number) { w.vast.langs(s.x, s.y, WATER, s.hoek); schip(w.vast, s, zaad, fijnheid(s.x, s.y)); w.vorm.langs(s.x, s.y, WATER, s.hoek); grof(w.vorm, s); }
export function bouwSchepen(w: Werk) { VLOOT.forEach((s, i) => bouwSchip(w, s, i + 3)); for (const s of HAVENVLOOT) { w.vorm.langs(s.x, s.y, WATER, s.hoek); grof(w.vorm, s); } }
/** De schepen in de Haven, in een paar groepen die samen met het water rijzen. */
export const drijvend = (): Roerend[] => { const per = new Map<number, Schip[]>(); for (const s of HAVENVLOOT) { const g = Math.round((s.y + 190) / -75); per.set(g, [...(per.get(g) ?? []), s]); } return [...per.values()].map((groep): Roerend => { const x = groep.reduce((a, s) => a + s.x, 0) / groep.length, y = groep.reduce((a, s) => a + s.y, 0) / groep.length, m = new Matrix4(), straal = Math.max(...groep.map(s => Math.hypot(s.x - x, s.y - y))) + 12; return { ver: 420, straal, nat: true, bij: { x, y, h: -straal, w: 0 }, vorm: () => { const t = new Timmer(); groep.forEach(s => { t.langs(s.x - x, s.y - y, 0, s.hoek); schip(t, s, HAVENVLOOT.indexOf(s) + 60, fijnheid(s.x, s.y)); }); return t.bouw(); }, stand: tijd => m.makeTranslation(x, TONEEL.haven + 0.02 * Math.sin(tijd * 0.7 + x), -y) }; }); };

// ---- wat er vaart
type Punt = readonly [x: number, y: number];
/** Een lijn om over te varen: na `s` meter ben je op deze plek en kijk je die kant op. */
export function koers(p: readonly Punt[]) { const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const lang = d[d.length - 1], op = (s: number): [number, number] => { const q = Math.min(lang, Math.max(0, s)); let i = 1; while (i < d.length - 1 && d[i] < q) i++; const f = (q - d[i - 1]) / (d[i] - d[i - 1]); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; }; return { lang, op, naar: (s: number, neus = 3): number => { const a = op(Math.min(lang - 0.2, s) - neus), b = op(Math.max(0.2, s) + neus); return Math.atan2(b[1] - a[1], b[0] - a[0]); } }; }
/** Het schip dat voor je uit vaart: onder de Jan Kattenbrug door en door de boog in de stadsmuur, naar de kom erachter. */
export const VAART = koers([[-496, 37], [-486, 44.6], [-477, 49.4], [-467.6, 51.5], [-457, 53.2], [-447, 53.6], [-438, 52], [-430.5, 48.6], [-424.6, 44.3], [-420.5, 41], [-416.3, 37.7], [-411, 35], [-404.5, 34.2], [-397, 35.2]]);
/** Zo ver is het schip als het midden onder de brug ligt, en als het in de boog ligt. */
export const BIJBRUG = 32.4, BIJBOOG = 83.1;
const SCHIP: Pick<Schip, 'soort' | 'mast' | 'lading'> = { soort: 'kaag', mast: 'los', lading: 'ton' }, KAAG = lijnen(MAAT.kaag), SCHARNIER: P = [KAAG.x(MAAT.kaag.mx), KAAG.top(MAAT.kaag.mx) - SCHIPDEK + 0.8, 0], STEVEN: P = [KAAG.x(0.98), KAAG.top(0.98) + 0.2, 0], PLAT = 1.475;
const draai = new Matrix4(), EEN = new Vector3(1, 1, 1), BOVEN = new Vector3(0, 1, 0), v3 = new Vector3(), q4 = new Quaternion();
const opWater = (m: Matrix4, x: number, y: number, hoek: number, tijd: number) => m.makeRotationY(hoek).setPosition(x, WATER + 0.025 * Math.sin(tijd * 1.2), -y).multiply(draai.makeRotationX(0.014 * Math.sin(tijd * 0.9 + 1)));
/** Een touw van a naar b; de vorm is één meter lang. */
const touw = (m: Matrix4, a: Vector3, b: Vector3) => { const l = v3.copy(b).sub(a).length(); return m.compose(a, q4.setFromUnitVectors(BOVEN, v3.divideScalar(l)), EEN.set(1, l, 1)); }, lijntje = (dik: number) => () => { const t = new Timmer(); t.verf(TOUW, 0).staaf([0, 0, 0], [0, 1, 0], dik, 4); return t.bouw(); };
const bouw = (f: (t: Timmer) => void) => () => { const t = new Timmer(); f(t); return t.bouw(); };
/** Waar het schip nu is. */
export const hetSchip = (): [x: number, y: number, hoek: number] => [...VAART.op(TONEEL.schip), VAART.naar(TONEEL.schip)];
const hangt = (m: Matrix4, tijd: number) => { const [x, y, a] = hetSchip(); return opWater(m, x, y, a, tijd); }, bijSchip = { x: -440, y: 44, h: 0, w: 0 }, mastop = new Vector3(), voor = new Vector3();
const stuk: Roerend[] = [
  { ver: 260, straal: 70, nat: true, bij: bijSchip, vorm: bouw(t => schip(t, SCHIP, 5)), stand: (m => tijd => hangt(m, tijd))(new Matrix4()) },
  { ver: 260, straal: 70, nat: true, bij: bijSchip, vorm: bouw(t => { t.verf(MASTHOUT, H.balk).ring(0, 0, 0.15, 0.15, -0.75, 0, 8, 0.5, true); tuig(t, MAAT.kaag.mast - 0.8, false, ZEIL[0], 1, STEVEN[0] - SCHARNIER[0]); }), stand: (m => tijd => hangt(m, tijd).multiply(draai.makeRotationZ(PLAT * TONEEL.mast).setPosition(...SCHARNIER)))(new Matrix4()) },
  { ver: 200, straal: 70, nat: true, bij: bijSchip, vorm: lijntje(0.022), stand: ((m, s) => (tijd: number) => { hangt(s, tijd); const a = Math.PI / 2 + PLAT * TONEEL.mast, l = (MAAT.kaag.mast - 0.8) * 0.94; mastop.set(SCHARNIER[0] + Math.cos(a) * l, SCHARNIER[1] + Math.sin(a) * l, 0).applyMatrix4(s); return touw(m, voor.set(...STEVEN).applyMatrix4(s), mastop); })(new Matrix4(), new Matrix4()) },
];

/** De trekschuit naar Amsterdam vaart de stad uit; het paard loopt op het jaagpad aan de noordkant, aan een lijn van ruim twintig meter. */
const SCHUIT = koers([[-447.8, 71.1], [-459, 62.7], [-471.1, 56.2], [-483, 50.5], [-494.8, 44.6], [-506.3, 38.3], [-517.3, 31.2], [-527.7, 23.2], [-537.1, 14.6], [-544.8, 5.9], [-551.5, -3.7], [-558.1, -14.2], [-565.1, -25.6], [-572.4, -37.4], [-579.4, -49.3], [-586.1, -60.9], [-592.7, -71.9], [-600.2, -83], [-608.7, -93.9], [-617.5, -103.5], [-623.3, -109.1]]);
const PAD = koers([[-453.6, 77.3], [-463.4, 69.9], [-474.8, 63.9], [-486.7, 58.2], [-498.7, 52.2], [-510.6, 45.7], [-522.2, 38.2], [-533.2, 29.7], [-543.2, 20.6], [-551.5, 11.1], [-558.6, 0.9], [-565.3, -9.7], [-572.3, -21.1], [-579.6, -33], [-586.7, -45], [-593.4, -56.6], [-600, -67.4], [-607.1, -78], [-615.2, -88.4], [-623.5, -97.5], [-629.1, -102.8]]);
const STAPT = 2.1, IN_MENU = 88;
/** Hoeveel meter de trekschuit heeft afgelegd. Zonder vlucht vaart hij zijn stuk steeds opnieuw. */
const gejaagd = (tijd: number) => 34 + (TONEEL.aan ? TONEEL.tijd * STAPT : (tijd * STAPT) % IN_MENU);
export const schuit = (tijd: number): [x: number, y: number, hoek: number] => { const s = gejaagd(tijd); return [...SCHUIT.op(s), SCHUIT.naar(s)]; };
/** Waar het jaagpaard loopt, en hoeveel meter het al liep. */
export const jaagpaard = (tijd: number): [x: number, y: number, hoek: number, liep: number] => { const s = (gejaagd(tijd) + 25) * (PAD.lang / SCHUIT.lang); return [...PAD.op(s), PAD.naar(s, 1.6), s]; };
const bijSchuit = { x: -540, y: 0, h: 0, w: 0 }, trek = lijnen(MAAT.trek), TOP: P = [trek.x(MAAT.trek.mx), MAAT.trek.boord - SCHIPDEK + MAAT.trek.mast * 0.9, 0], haak = new Vector3(), borst = new Vector3();
stuk.push({ ver: 260, straal: 120, nat: true, bij: bijSchuit, vorm: bouw(t => schip(t, { soort: 'trek' }, 9)), stand: (m => tijd => opWater(m, ...schuit(tijd), tijd))(new Matrix4()) },
  { ver: 170, straal: 120, bij: bijSchuit, vorm: lijntje(0.016), stand: ((m, s) => (tijd: number) => { opWater(s, ...schuit(tijd), tijd); const [x, y, a] = jaagpaard(tijd); return touw(m, haak.set(...TOP).applyMatrix4(s), borst.set(x - Math.cos(a) * 1.44, 0.75, -(y - Math.sin(a) * 1.44))); })(new Matrix4(), new Matrix4()) });
export const VAREND: Roerend[] = [...stuk, ...drijvend()];
