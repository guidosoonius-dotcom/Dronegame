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
/** Een kat die zit en je aankijkt, een meter hoog, met zijn zitvlak op -0,42. */
export function kat(b: Bouwer, m: Matrix4) {
  const V0: Kleur = [214, 132, 58], S: Kleur = [168, 92, 36], W: Kleur = [250, 240, 224]; b.matrix(m).verf(V0, MAT.dier).romp([[-0.42, 0.24, 0.2, -0.1], [-0.2, 0.27, 0.23, -0.06], [0.02, 0.23, 0.2], [0.14, 0.15, 0.15, 0.02]], 12).verf(W, MAT.dier).romp([[-0.36, 0.13, 0.06, 0.1], [-0.1, 0.15, 0.07, 0.14], [0.08, 0.1, 0.06, 0.13]], 9); // borst en bef
  b.verf(V0, MAT.dier).romp([[0.06, 0.09, 0.08, 0.05], [0.12, 0.2, 0.17, 0.05], [0.24, 0.255, 0.215, 0.05], [0.36, 0.235, 0.2, 0.04], [0.45, 0.14, 0.13, 0.03], [0.48, 0.03, 0.03, 0.03]], 14).verf(W, MAT.dier); bol(b, -0.055, 0.17, 0.235, 0.07, 9, 5); bol(b, 0.055, 0.17, 0.235, 0.07, 9, 5); b.verf([226, 130, 130], MAT.dier); bol(b, 0, 0.215, 0.29, 0.026, 6, 4);
  for (const s of [-1, 1]) { b.verf([150, 190, 84], MAT.glans); bol(b, s * 0.1, 0.3, 0.215, 0.05, 9, 5); b.verf(ZWART, MAT.glans); bol(b, s * 0.1, 0.3, 0.255, 0.024, 6, 4); const o = (x: number, y: number, z: number): V3 => [s * x, y, z], T = o(0.21, 0.66, 0.03), a = o(0.07, 0.45, 0.06), c = o(0.245, 0.34, 0.05), e = o(0.17, 0.4, -0.06); b.verf(V0, MAT.dier); for (const [f, g, h] of s > 0 ? [[a, c, T], [c, e, T], [e, a, T]] : [[c, a, T], [e, c, T], [a, e, T]]) b.drie(f, g, h); b.verf([232, 160, 140], MAT.dier).drie(o(0.11, 0.45, 0.075), s > 0 ? o(0.215, 0.38, 0.075) : T, s > 0 ? T : o(0.215, 0.38, 0.075));
    b.verf(W, MAT.dier); for (const j of [-1, 0, 1]) b.staaf(o(0.07, 0.175, 0.26), o(0.33, 0.17 + j * 0.05, 0.24), 0.0045, 3); b.verf(V0, MAT.dier).staaf(o(0.12, -0.2, 0.12), o(0.13, -0.08, 0.36), 0.065, 8); b.verf(W, MAT.dier); bol(b, s * 0.13, -0.075, 0.38, 0.08, 9, 5); }
  b.verf(S, MAT.dier); for (const x of [-0.07, 0, 0.07]) b.staaf([x, 0.47 - Math.abs(x) * 0.5, 0.1], [x * 0.8, 0.385, 0.205], 0.014, 4);
}
/** Waar een punt van iets gekantelds uitkomt, gezien vanaf de plek zelf. */
export const plek = (m: Matrix4, p: Plaats, q: V3): V3 => { const v = new Vector3(...q).applyMatrix4(m).applyMatrix4(new Matrix4().makeRotationY(p.w).setPosition(p.x, p.h, -p.y).invert()); return [v.x, v.y, v.z]; };

/** Wat blijft bewegen: de vorm, tot hoe ver je het ziet, hoe groot het is, en hoe het er op een tijdstip bij staat (src/beeld/grapjes.ts). `nat`: ook in de spiegeling op het water; `stijl`: alleen in het gouden uur of alleen in de winter. */
export interface Roerend { vorm: () => BufferGeometry; bij: Plaats; ver: number; straal: number; stand: (tijd: number) => Matrix4; nat?: boolean; stijl?: Stijl }
