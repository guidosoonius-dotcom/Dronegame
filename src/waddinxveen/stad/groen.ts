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
/** Leilinde: een plat scherm van takken op een rechte stam. Loopt langs u. */
export function leilinde(k: Bouwer, u: number, v: number, b: number, h0: number, h1: number, kleur: Kleur = LINDE, dik = 0.5) { k.verf(STAM, MAT.steen).staaf([u, 0, v], [u, h1 - 0.3, v], 0.1, 5).verf(kleur, HAAG).blok(u - b / 2, h0, v - dik / 2, u + b / 2, h1, v + dik / 2); }
/** Struik van een paar bollen. */
export const struik = (k: Bouwer, u: number, v: number, r: number, kleur: Kleur = BUXUS) => { for (const [a, b, m] of [[0, 0, 1], [0.7, 0.3, 0.72], [-0.5, 0.55, 0.66]]) bol(k, u + a * r, r * m * 0.62, v + b * r, r * m, kleur, 10, 5, 0.17, -0.62); };
