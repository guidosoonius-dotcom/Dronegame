// Vormen en maten voor de verstopte grapjes van alle steden: hoe je iets op een plek zet, een fiets, een lichtsnoer en een eend. Wat er in een stad verstopt is staat in haar eigen `stad/verstopt.ts`.
import { Euler, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three';
import type { Stijl } from './aankleding';
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { bol } from './rond';

export type V3 = [number, number, number];
/** Meters oost en noord, de hoogte, en waarheen de voorkant kijkt: `w` is 0 naar het zuiden en draait linksom, zoals overal in three.js. */
export interface Plaats { x: number; y: number; h: number; w: number }
const WIT: Kleur = [244, 246, 246], ZWART: Kleur = [24, 24, 28], STAAL: Kleur = [188, 192, 196];
const as = new Vector3(1, 1, 1);
/** De stand van iets dat op een plek hoort te staan: eerst naar die plek, dan het stukje (x, h, z) opzij, en dan gekanteld. */
export const stand = (p: Plaats, x = 0, h = 0, z = 0, kx = 0, ky = 0, kz = 0, maat = 1) => new Matrix4().makeRotationY(p.w).setPosition(p.x, p.h, -p.y).multiply(new Matrix4().compose(new Vector3(x, h, z), new Quaternion().setFromEuler(new Euler(kx, ky, kz, 'YXZ')), as.clone().multiplyScalar(maat)));
export const op = (b: Bouwer, p: Plaats, x = 0, h = 0, z = 0, ky = 0, maat = 1) => b.matrix(stand(p, x, h, z, 0, ky, 0, maat));

/** Een stadsfiets met zijn voorwiel naar +z, in elke stand die je wilt; zonder `wielen` blijven de assen leeg. */
export function fiets(b: Bouwer, lak: Kleur, m: Matrix4, wielen = true) {
  b.matrix(m); const n = 14; if (wielen) for (const z of [-0.54, 0.54]) for (let i = 0; i < n; i++) {
    const p = (i / n) * 2 * Math.PI, q = ((i + 1) / n) * 2 * Math.PI, P = (h: number, r: number, x: number): V3 => [x, 0.34 + Math.sin(h) * r, z + Math.cos(h) * r]; b.verf(ZWART); for (const s of [1, -1]) { const l = [P(p, 0.3, s * 0.018), P(p, 0.345, s * 0.01), P(q, 0.345, s * 0.01), P(q, 0.3, s * 0.018)]; b.vlak(...(s > 0 ? l.reverse() : l)); } b.vlak(P(p, 0.345, 0.01), P(p, 0.345, -0.01), P(q, 0.345, -0.01), P(q, 0.345, 0.01));
    if (i % 2 === 0) b.verf(STAAL, MAT.glans).staaf([0, 0.34, z], P(p, 0.3, 0), 0.0035, 3);
  }
  b.verf(lak, MAT.glans).staaf([0, 0.3, -0.12], [0, 0.88, -0.2], 0.019, 5).staaf([0, 0.33, -0.1], [0, 0.5, 0.24], 0.021, 5).staaf([0, 0.5, 0.24], [0, 0.82, 0.37], 0.021, 5).staaf([0, 0.68, 0.42], [0, 1.02, 0.33], 0.018, 5); for (const s of [-1, 1]) b.staaf([s * 0.05, 0.34, -0.54], [s * 0.02, 0.3, -0.12], 0.011, 4).staaf([s * 0.05, 0.34, -0.54], [s * 0.02, 0.72, -0.18], 0.01, 4).staaf([s * 0.05, 0.34, 0.54], [s * 0.03, 0.68, 0.42], 0.012, 4);
  b.verf(STAAL, MAT.glans); for (const s of [-1, 1]) b.staaf([0, 1.05, 0.33], [s * 0.22, 1.09, 0.35], 0.013, 4).staaf([s * 0.22, 1.09, 0.35], [s * 0.28, 1.05, 0.18], 0.015, 4); b.staaf([-0.07, 0.74, -0.78], [-0.07, 0.74, -0.3], 0.01, 3).staaf([0.07, 0.74, -0.78], [0.07, 0.74, -0.3], 0.01, 3).staaf([-0.07, 0.74, -0.76], [0.07, 0.74, -0.76], 0.01, 3).verf([58, 38, 28]).blok(-0.085, 0.9, -0.36, 0.085, 0.975, -0.2).blok(-0.035, 0.91, -0.2, 0.035, 0.965, -0.05);
  b.verf(ZWART); for (const [z, a, c] of [[-0.54, 0.5, 3], [0.54, 0.9, 2.5]]) for (let i = 0; i < 6; i++) { const [p, q] = [i, i + 1].map(j => a + ((c - a) * j) / 6), P = (h: number, x: number): V3 => [x, 0.34 + Math.sin(h) * 0.372, z + Math.cos(h) * 0.372]; b.vlak(P(p, 0.03), P(p, -0.03), P(q, -0.03), P(q, 0.03)); }
}

/** Lichtsnoer tussen twee punten, met een lampje om de halve meter. */
export function snoer(b: Bouwer, p: V3, q: V3, diep: number) {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.round(l / 0.6), P = (t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - diep * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t]; for (let i = 0; i < n; i++) { const m = P((i + 0.5) / n); b.verf([30, 30, 32]).staaf(P(i / n), P((i + 1) / n), 0.009, 3).verf([255, 206, 132], MAT.lamp).ring(m[0], m[2], 0.014, 0.05, m[1] - 0.15, m[1] - 0.085, 5).ring(m[0], m[2], 0.05, 0.02, m[1] - 0.085, m[1] - 0.02, 5); }
}
/** Een eend die zit, met zijn snavel naar +z. */
export function eend(b: Bouwer, m: Matrix4) {
  b.matrix(m).verf([150, 132, 110], MAT.dier).romp([[0, 0.08, 0.13, -0.02], [0.05, 0.13, 0.21, -0.02], [0.13, 0.145, 0.24, -0.03], [0.2, 0.11, 0.2, -0.05], [0.25, 0.04, 0.09, -0.08]], 12).verf([112, 74, 52], MAT.dier).romp([[0.08, 0.08, 0.07, 0.17], [0.18, 0.09, 0.08, 0.16], [0.27, 0.05, 0.05, 0.14]], 10).verf(WIT, MAT.dier).ring(0, 0.145, 0.053, 0.05, 0.27, 0.29, 10).verf([28, 92, 62], MAT.dier).romp([[0.29, 0.05, 0.05, 0.145], [0.35, 0.075, 0.08, 0.155], [0.41, 0.07, 0.075, 0.155], [0.45, 0.03, 0.035, 0.15]], 10).verf([236, 184, 52], MAT.dier).romp([[0.33, 0.035, 0.06, 0.245], [0.355, 0.04, 0.07, 0.25], [0.375, 0.022, 0.05, 0.235]], 8).verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(b, s * 0.06, 0.385, 0.195, 0.014, 6, 4); b.verf(WIT, MAT.dier).staaf([0, 0.17, -0.22], [0, 0.24, -0.34], 0.03, 5);
}
/** Waar een punt van iets gekantelds uitkomt, gezien vanaf de plek zelf. */
export const plek = (m: Matrix4, p: Plaats, q: V3): V3 => { const v = new Vector3(...q).applyMatrix4(m).applyMatrix4(new Matrix4().makeRotationY(p.w).setPosition(p.x, p.h, -p.y).invert()); return [v.x, v.y, v.z]; };

/** Wat blijft bewegen: de vorm, tot hoe ver je het ziet, hoe groot het is, en hoe het er op een tijdstip bij staat (src/beeld/grapjes.ts). `nat`: ook in de spiegeling op het water; `stijl`: alleen in het gouden uur of alleen in de winter. */
export interface Roerend { vorm: () => BufferGeometry; bij: Plaats; ver: number; straal: number; stand: (tijd: number) => Matrix4; nat?: boolean; stijl?: Stijl }
