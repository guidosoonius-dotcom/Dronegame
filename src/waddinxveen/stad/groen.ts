// Groen dat met de hand geplant is bij de monumenten: heggen, bolbomen, taxuskegels en leilindes. Alles in het stelsel waar de bouwer op dat moment in staat.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { HAAG } from './steen';

export const BEUK: Kleur = [104, 62, 48], BUXUS: Kleur = [58, 82, 42], TAXUS: Kleur = [38, 60, 36], LINDE: Kleur = [178, 150, 58], STAM: Kleur = [96, 82, 66];
export const haag = (k: Bouwer, u0: number, v0: number, u1: number, v1: number, h: number, kleur: Kleur = BUXUS, y = 0) => k.verf(kleur, HAAG).blok(Math.min(u0, u1), y, Math.min(v0, v1), Math.max(u0, u1), y + h, Math.max(v0, v1), 'o');
/** Een heg tussen twee punten in elke richting. */
export function heglijn(k: Bouwer, a: [number, number], b: [number, number], h: number, dik = 0.5, kleur: Kleur = BUXUS) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * (dik / 2), nz = ((b[0] - a[0]) / l) * (dik / 2), p = (q: [number, number], s: number, y: number): [number, number, number] => [q[0] + nx * s, y, q[1] + nz * s]; k.verf(kleur, HAAG).vlak(p(a, 1, 0), p(b, 1, 0), p(b, 1, h), p(a, 1, h)).vlak(p(b, -1, 0), p(a, -1, 0), p(a, -1, h), p(b, -1, h)).vlak(p(a, 1, h), p(b, 1, h), p(b, -1, h), p(a, -1, h)).vlak(p(a, -1, 0), p(a, 1, 0), p(a, 1, h), p(a, -1, h)).vlak(p(b, 1, 0), p(b, -1, 0), p(b, -1, h), p(b, 1, h)); }
/** Boompje met een geschoren ronde kroon. */
export function bolboom(k: Bouwer, u: number, v: number, h: number, r: number, kleur: Kleur = BUXUS) { k.verf(STAM, MAT.steen).staaf([u, 0, v], [u, h - r * 0.7, v], 0.07, 5); bol(k, u, h, v, r, kleur, 14, 8, 0.05); }
/** Een geschoren of losse bol van blad: `bult` is hoeveel hij van een zuivere bol afwijkt. */
export function bol(k: Bouwer, u: number, y: number, v: number, r: number, kleur: Kleur, zijden = 11, lagen = 6, bult = 0.14, onder = -1) {
  const punt = (i: number, j: number): { p: P; n: P } => { const a = (j / zijden) * Math.PI * 2, t = onder + ((1 - onder) * i) / lagen, b = Math.sqrt(Math.max(0, 1 - t * t)), g = Math.sin((j % zijden) * 2.4 + i * 1.7 + u * 3.1) * Math.cos((j % zijden) * 1.3 - i * 2.9 + v), m = r * (1 + bult * g * (i > 0 && i < lagen ? 1 : 0)), n: P = [Math.cos(a) * b, t, Math.sin(a) * b]; return { p: [u + n[0] * m, y + n[1] * m, v + n[2] * m], n: [n[0] + 1e-4, n[1], n[2]] }; };
  k.verf(kleur, HAAG); for (let i = 0; i < lagen; i++) for (let j = 0; j < zijden; j++) { const A = punt(i, j), B = punt(i, j + 1), C = punt(i + 1, j + 1), D = punt(i + 1, j); k.drie(B.p, A.p, D.p, [B.n, A.n, D.n]); if (i < lagen - 1) k.drie(B.p, D.p, C.p, [B.n, D.n, C.n]); }
}
export const kegel = (k: Bouwer, u: number, v: number, h: number, r: number, kleur: Kleur = TAXUS) => k.verf(kleur, HAAG).romp([[0, r * 0.8, r * 0.8, v, u], [h * 0.18, r, r, v, u], [h * 0.6, r * 0.55, r * 0.55, v, u], [h, 0.03, 0.03, v, u]], 8);
/** De losse blaadjes die een heg geen blok laten zijn. Koper is een beukenhaag in de herfst, klimop heeft het grootste blad. */
export const BLAD = { koper: 0, brons: 2, bloesem: 3, paars: 4, buxus: 5, bamboe: 6, liguster: 7, klimop: 8, geelgroen: 9, rood: 10, donker: 11 } as const;
/** Eén kaartje van `maat` meter met blaadjes, op plek C met de voorkant naar n. De normaal wijkt per kaartje af: de shader gebruikt hem ook als toeval. */
function blaadje(los: Bouwer, C: P, n: P, maat: number, soort: number, kans: () => number) {
  const g = kans() * 6.283, s = maat * (0.8 + 0.5 * kans()) * 0.5, N0: P = [n[0] + (kans() - 0.5) * 0.9, n[1] + (kans() - 0.35) * 0.8, n[2] + (kans() - 0.5) * 0.9], m = Math.hypot(...N0), N: P = [N0[0] / m, N0[1] / m, N0[2] / m], t: P = Math.abs(N[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1], d = t[0] * N[0] + t[1] * N[1] + t[2] * N[2], e: P = [t[0] - N[0] * d, t[1] - N[1] * d, t[2] - N[2] * d], em = Math.hypot(...e), E: P = [e[0] / em, e[1] / em, e[2] / em], F: P = [N[1] * E[2] - N[2] * E[1], N[2] * E[0] - N[0] * E[2], N[0] * E[1] - N[1] * E[0]], c = Math.cos(g) * s, q = Math.sin(g) * s;
  const hoek = (i: number, j: number): P => { const u = i * c - j * q, v = i * q + j * c; return [C[0] + E[0] * u + F[0] * v, C[1] + E[1] * u + F[1] * v, C[2] + E[2] * u + F[2] * v]; }, k = (i: number, j: number): Kleur => [i * 255, j * 255, 238 + soort]; los.drie(hoek(-1, -1), hoek(1, -1), hoek(1, 1), [N, N, N], [k(0, 0), k(1, 0), k(1, 1)]).drie(hoek(-1, -1), hoek(1, 1), hoek(-1, 1), [N, N, N], [k(0, 0), k(1, 1), k(0, 1)]);
}
const toeval = (zaad: number) => { let z = Math.round(zaad); return () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Blaadjes op de zijden en de bovenkant van een heg tussen a en b. `dicht` is het aantal kaartjes per vierkante meter. */
export function hegblad(los: Bouwer, a: [number, number], b: [number, number], h: number, dik: number, soort: number, dicht = 13, maat = 0.34, y0 = 0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, was = los.zweeft, kans = toeval(a[0] * 713 + a[1] * 371 + b[0] * 97), op = (x: number, y: number, w: number, n: P) => blaadje(los, [a[0] + dx * x - dz * w + n[0] * 0.03, y + n[1] * 0.03, a[1] + dz * x + dx * w + n[2] * 0.03], n, maat, soort, kans); los.zweeft = true; los.verf([0, 0, 238 + soort], MAT.plant);
  for (const s of [1, -1]) for (let i = 0; i < l * h * dicht; i++) op(kans() * l, y0 + 0.08 + kans() * h, (s * dik) / 2, [-dz * s, 0, dx * s]); for (let i = 0; i < l * dik * dicht * 1.3; i++) op(kans() * l, y0 + h, (kans() - 0.5) * dik, [0, 1, 0]); for (const [x, s] of [[0, -1], [l, 1]]) for (let i = 0; i < dik * h * dicht; i++) op(x, y0 + 0.08 + kans() * h, (kans() - 0.5) * dik, [dx * s, 0, dz * s]); los.zweeft = was;
}
/** Blaadjes op een bol of struik. */
export function bolblad(los: Bouwer, x: number, y: number, z: number, r: number, soort: number, aantal: number, maat = 0.3) { const was = los.zweeft, kans = toeval(x * 713 + z * 371 + r * 97); los.zweeft = true; los.verf([0, 0, 238 + soort], MAT.plant); for (let i = 0; i < aantal; i++) { const a = kans() * 6.283, t = kans() * 1.6 - 0.6, b = Math.sqrt(1 - t * t), n: P = [Math.cos(a) * b, t, Math.sin(a) * b]; blaadje(los, [x + n[0] * r * 1.03, y + n[1] * r * 1.03, z + n[2] * r * 1.03], n, maat, soort, kans); } los.zweeft = was; }
/** Een heg van een donker blok met losse blaadjes erop, tussen twee punten. */
export const bladheg = (k: Bouwer, los: Bouwer, a: [number, number], b: [number, number], h: number, dik: number, kleur: Kleur, blad: number, dicht?: number, maat?: number) => { heglijn(k, a, b, h, dik, kleur); hegblad(los, a, b, h, dik, blad, dicht, maat); };
/** Een struik met losse blaadjes: straal `r`, met het hart op hoogte `h`. */
export const bladstruik = (k: Bouwer, los: Bouwer, x: number, z: number, r: number, h: number, kleur: Kleur, blad: number, n: number, maat?: number) => { bol(k, x, h, z, r, kleur, 10, 6, 0.12, -0.75); bolblad(los, x, h, z, r, blad, n, maat); };
/** Een zuil of kegel van blad, zoals een coniferenhaag: `vorm` is [hoogte, straal] van onder naar boven. */
export function zuilblad(k: Bouwer, los: Bouwer, x: number, z: number, vorm: [number, number][], kleur: Kleur, blad: number, n: number, maat = 0.3) {
  k.verf(kleur, HAAG).romp(vorm.map(([y, r]) => [y, r, r, z, x] as [number, number, number, number, number]), 9); const was = los.zweeft, kans = toeval(x * 713 + z * 371), top = vorm[vorm.length - 1][0], voet = vorm[0][0]; los.zweeft = true; los.verf([0, 0, 238 + blad], MAT.plant);
  for (let i = 0; i < n; i++) { const t = 1.02 * kans() ** 1.2, y = voet + (top - voet) * t, j = Math.max(1, vorm.findIndex(v => v[0] >= y)), [y0, r0] = vorm[j - 1], [y1, r1] = vorm[j], r = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0), a = kans() * 6.283; blaadje(los, [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [Math.cos(a), 0.35, Math.sin(a)], maat, blad, kans); } los.zweeft = was;
}
/** Leilinde: een plat scherm van takken op een rechte stam. Loopt langs u. */
export function leilinde(k: Bouwer, u: number, v: number, b: number, h0: number, h1: number, kleur: Kleur = LINDE, dik = 0.5) { k.verf(STAM, MAT.steen).staaf([u, 0, v], [u, h1 - 0.3, v], 0.1, 5).verf(kleur, HAAG).blok(u - b / 2, h0, v - dik / 2, u + b / 2, h1, v + dik / 2); }
/** Struik van een paar bollen. */
export const struik = (k: Bouwer, u: number, v: number, r: number, kleur: Kleur = BUXUS) => { for (const [a, b, m] of [[0, 0, 1], [0.7, 0.3, 0.72], [-0.5, 0.55, 0.66]]) bol(k, u + a * r, r * m * 0.62, v + b * r, r * m, kleur, 10, 5, 0.17, -0.62); };
