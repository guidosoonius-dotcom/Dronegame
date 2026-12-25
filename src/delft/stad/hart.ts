// Het Blauwe Hart: het kunstwerk van blauw glas in een frame van roestvrij staal, onder de plataan aan het eind van de Oude Langendijk.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { BLAUW, kans, naar } from './steen';

export const HART = { x: -228.3, y: 254.4 };
const TINT: Kleur[] = [[20, 52, 138], [34, 84, 186], [62, 122, 210], [24, 66, 160], [14, 38, 108], [92, 148, 222]], STAAL: Kleur = [176, 182, 188];

export function blauweHart(k: Bouwer) {
  const n = 22, S = 0.122, laag: [number, number][] = [[1, 0.16], [0.8, 0.56], [0.48, 0.84], [0.16, 0.95]]; k.zet(HART.x, 0, -HART.y, 2.76);
  const q = (i: number, j: number, s: number): P => { const t = (i / n) * Math.PI * 2, [f, z] = laag[j]; return [16 * Math.sin(t) ** 3 * S * f, 2.62 + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) * S * f, z * s]; };
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = q(i, j, s), b = q(i + 1, j, s), c = q(i + 1, j + 1, s), d = q(i, j + 1, s), oog: P = [0, 2.6, s * 60]; k.verf(TINT[Math.floor(kans(i * 3 + j, 7 + s) * 5.99)], BLAUW); naar(k, oog, a, b, c, d); k.verf(STAAL, MAT.glans).staaf(a, d, 0.018, 3); if (j) k.staaf(a, b, 0.018, 3); }
  for (const s of [-1, 1]) { k.verf(TINT[2], BLAUW); for (let i = 0; i < n; i++) naar(k, [0, 2.6, s * 60], q(i, 3, s), q(i + 1, 3, s), [0, 2.86, s * 0.97]); }
  k.verf(STAAL, MAT.glans); for (let i = 0; i < n; i++) { const a = q(i, 0, 1), b = q(i + 1, 0, 1), m: P = [a[0] * 1.6, (a[1] - 2.6) * 1.6 + 2.6, 0]; naar(k, m, a, b, [b[0], b[1], -b[2]], [a[0], a[1], -a[2]]); }
  k.verf([150, 148, 142], MAT.steen).ring(0, 0, 1.5, 1.42, 0, 0.2, 16).schijf(0, 0.2, 0, 1.42, 16).verf(STAAL, MAT.glans); for (const x of [-0.42, 0.42]) k.staaf([x, 0.2, 0], [x * 0.5, 0.75, 0], 0.07, 6); k.zet();
}
