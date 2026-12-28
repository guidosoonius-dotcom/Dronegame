// De verstopte grapjes van Waddinxveen: waar ze staan, en hoe ze eruitzien. Wat erbij verteld wordt staat in src/waddinxveen/spel/vondsten.ts; wie erbij staat in src/waddinxveen/stad/extra.ts.
// De schapen bij de bushalte zijn gewone schapen uit plekken.txt (tools/waddinxveen/leven.py), het zandkasteel hoort bij het schip (schip.ts), en de trekker rijdt in het verkeer mee.
import { Matrix4, Vector3, type BufferGeometry } from 'three';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { bouwDrone } from '../../stad/drone';
import { eend, fiets, op, stand, type Plaats, type Roerend, type V3 } from '../../stad/grapvormen';
import { tekst } from '../../stad/letters';
import { bol } from '../../stad/rond';
import type { Vak } from './bouwdoos';
import { BRUG, vanBrug } from './hefbrug';
import { HOOG } from './helling';
import { GEMAAL } from './polder';
import { BAAN, MARKT } from './plattegrond';
import { SCHOOL } from './school';
import { TAFEL, WOKKEL, WOKKELS } from './wokkels';
export type { Plaats } from '../../stad/grapvormen';

const brug = (u: number, z: number, h: number, w: number): Plaats => { const [x, y] = vanBrug(u, z); return { x, y, h, w }; }, bij = (v: Vak, u: number, z: number, h: number, w: number): Plaats => { const [x, y] = v.punt(u, z); return { x, y, h, w: v.hoek + w }; };
export const VERSTOPT = {
  brugwachter: brug(12.75, 14.1, HOOG - 2, -1.746), waslijn: brug(0, 0, HOOG + 37.75, BRUG.hoek), boot: { x: 174, y: 5, h: -1.1, w: 0.35 },
  ooievaar: { x: WOKKELS[0][0], y: WOKKELS[0][1], h: WOKKEL.hoog, w: 2.1 }, snack: { x: TAFEL.x, y: TAFEL.y, h: TAFEL.h, w: TAFEL.hoek }, waaier: bij(GEMAAL, -7.8, 2.4, 1.5, 0),
  eendjes: { x: 435.4, y: 171.25, h: 0, w: -1.85 }, stroop: { x: 499.9, y: 173.3, h: 0, w: 1.62 }, oma: { x: 472.125, y: 113.8, h: 0.8, w: 2.27 }, vogel: { x: 514.7, y: 121, h: 0, w: 1.95 },
  vliegtuig: bij(SCHOOL, -14.1, 1.3, 8.35, Math.PI + 0.5), orgel: { x: 97.9, y: 222.2, h: 12.6, w: 1.25 }, jongen: { x: 56.8, y: 220.6, h: 0, w: 1.42 }, schapen: { x: 5.5, y: 226.9, h: 0, w: -1.57 },
  kikker: { x: -365.8, y: -58.3, h: 11.05, w: 0 }, mol: { x: -311.8, y: -118, h: 4.67, w: -2.87 }, wagen: { x: -368, y: -221.2, h: 6.42, w: -2 }, vlieger: { x: -52, y: 213.6, h: 1.15, w: 0 }, vliegertje: { x: -56.4, y: 215.6, h: 1.05, w: 0 }, curling: { x: MARKT.x + BAAN.a, y: MARKT.y - BAAN.b - BAAN.breed / 4, h: 0.05, w: 0 },
};
const V = VERSTOPT, WIT: Kleur = [244, 246, 246], ZWART: Kleur = [26, 26, 30], ROOD: Kleur = [200, 40, 40], GEEL: Kleur = [240, 196, 58], ORANJE: Kleur = [236, 134, 44], GOUD: Kleur = [214, 164, 62], HOUT: Kleur = [146, 104, 66], STAAL: Kleur = [178, 184, 188], STRO: Kleur = [214, 178, 96];
const T = 2 * Math.PI, kans = (n: number, k: number) => { const v = Math.sin(n * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
/** Een vlak plaatje in het vlak van de voorkant. */
const plaat = (b: Bouwer, z: number, ...p: [number, number][]) => { for (let i = 1; i < p.length - 1; i++) b.drie([...p[0], z], [...p[i], z], [...p[i + 1], z]); };
const rondje = (x: number, y: number, r: number, plat = 1, n = 12): [number, number][] => Array.from({ length: n }, (_, i): [number, number] => [x + Math.cos((i / n) * T) * r, y + Math.sin((i / n) * T) * r * plat]);

/** De plek van de brugwachter: zijn krukje, een thermosfles en een hengel tot in de Gouwe. */
function brugwachter(k: Bouwer) {
  op(k, V.brugwachter).verf([70, 54, 40]).staaf([-0.16, 0.72, -0.05], [0.18, 0.99, 0.89], 0.014, 5).staaf([0.18, 0.99, 0.89], [0.89, 1.72, 3.1], 0.008, 3).verf([226, 226, 222]).staaf([0.89, 1.72, 3.1], [0.95, -V.brugwachter.h - 1.1, 3.4], 0.004, 3).verf([214, 62, 48], MAT.dier).ring(0.95, 3.4, 0.05, 0.05, -V.brugwachter.h - 1.12, -V.brugwachter.h - 0.98, 6);
  k.verf(HOUT).blok(-0.24, 0.44, -0.2, 0.24, 0.5, 0.2); for (const s of [-1, 1]) k.staaf([s * 0.2, 0, -0.18], [s * 0.2, 0.45, 0.18], 0.018, 4).staaf([s * 0.2, 0, 0.18], [s * 0.2, 0.45, -0.18], 0.018, 4);
  k.verf([176, 44, 40], MAT.glans).ring(-0.48, 0.1, 0.055, 0.055, 0, 0.27, 9).verf(STAAL, MAT.glans).ring(-0.48, 0.1, 0.055, 0.03, 0.27, 0.35, 9).verf([62, 104, 128], MAT.glans).ring(0.52, 0.2, 0.13, 0.16, 0, 0.28, 10).verf([92, 124, 132], MAT.glans).schijf(0.52, 0.22, 0.2, 0.15, 10);
}

/** Een ooievaar van ruim anderhalve meter op een nest boven op de noordelijke Wokkel. */
function ooievaar(k: Bouwer) {
  const p = V.ooievaar; op(k, p).verf([110, 88, 64]).romp([[-0.02, 1.2, 1.2], [0.14, 1.5, 1.5], [0.4, 1.62, 1.62], [0.54, 1.46, 1.46], [0.48, 1.16, 1.16], [0.34, 0.8, 0.8], [0.3, 0.05, 0.05]], 16);
  for (let i = 0; i < 64; i++) { const a = kans(i, 1) * T, r = 1.3 + 0.36 * kans(i, 2), h = 0.06 + 0.52 * kans(i, 3), d = a + Math.PI / 2 + (kans(i, 4) - 0.5) * 1.1, l = 0.45 + 0.4 * kans(i, 5), t = (kans(i, 6) - 0.5) * 0.5, x = Math.cos(a) * r, z = Math.sin(a) * r; k.verf(i % 3 ? [96, 76, 56] : [140, 116, 86]).staaf([x - Math.cos(d) * l, h - t * l, z - Math.sin(d) * l], [x + Math.cos(d) * l, h + t * l, z + Math.sin(d) * l], 0.026, 3); }
  const vogel = (m: Matrix4, jong = false) => { k.matrix(m); if (!jong) { k.verf([206, 62, 44], MAT.dier); for (const s of [-1, 1]) k.staaf([s * 0.06, 0, 0.02], [s * 0.05, 0.6, -0.02], 0.016, 5).staaf([s * 0.06, 0.01, 0.02], [s * 0.1, 0.01, 0.14], 0.01, 3); }
    const h = jong ? -0.42 : 0; k.verf(WIT, MAT.dier).romp([[0.54 + h, 0.05, 0.1, 0], [0.6 + h, 0.13, 0.27, -0.03], [0.72 + h, 0.175, 0.36, -0.02], [0.85 + h, 0.15, 0.3, 0.06], [0.96 + h, 0.08, 0.14, 0.17], [1.08 + h, 0.056, 0.066, 0.23], [1.2 + h, 0.05, 0.056, 0.25], [1.29 + h, 0.066, 0.08, 0.27], [1.37 + h, 0.066, 0.082, 0.28], [1.42 + h, 0.02, 0.03, 0.27]], 12);
    k.verf(ZWART, MAT.dier).romp([[0.6 + h, 0.03, 0.12, -0.36], [0.67 + h, 0.15, 0.26, -0.27], [0.78 + h, 0.188, 0.24, -0.2], [0.86 + h, 0.12, 0.12, -0.22]], 10).verf(jong ? [70, 66, 66] : [212, 70, 42], MAT.dier); const y = 1.32 + h, l = jong ? 0.26 : 0.46; for (const [a, c] of [[[-0.03, y, 0.33], [0.03, y, 0.33]], [[0.03, y, 0.33], [0, y - 0.05, 0.33]], [[0, y - 0.05, 0.33], [-0.03, y, 0.33]]] as [V3, V3][]) k.drie(a, c, [0, y - 0.05, 0.33 + l]); k.verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(k, s * 0.058, y + 0.035, 0.31, 0.015, 6, 4); };
  vogel(stand(p, 0.1, 0.34, 0.05, 0, 0.35, 0, 1.55)); vogel(stand(p, -0.62, 0.34, 0.42, 0, 0.9, 0, 0.85), true); vogel(stand(p, -0.75, 0.34, -0.2, 0, 1.5, 0, 0.8), true);
}
/** De sterretjes die de ooievaar ziet, na al dat trappenlopen. */
function duizel(): BufferGeometry {
  const b = new Bouwer(); for (let i = 0; i < 4; i++) { const a = (i / 4) * T, x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5, y = 0.05 * (i % 2); b.zet(x, y, z, -a + Math.PI / 2).verf([255, 214, 92], MAT.glans); const punt = (j: number): V3 => { const r = j % 2 ? 0.055 : 0.135, h = (j / 10) * T + Math.PI / 2; return [Math.cos(h) * r, Math.sin(h) * r, 0]; }; for (let j = 0; j < 10; j++) b.drie(punt(j), punt(j + 1), [0, 0, 0.04]).drie(punt(j + 1), punt(j), [0, 0, -0.04]); } return b.bouw();
}

/** De derde: een meter hoog, knapperig, en met een bakje saus ernaast. */
function snack(k: Bouwer) {
  const p = V.snack, krul = (m: Matrix4, H: number, half: number, slag: number, n: number) => { k.matrix(m); const P = (z: number, i: number): V3 => { const a = (z * Math.PI) / 2 + (slag * i) / n, r = half * Math.SQRT2 * (i === 0 || i === n ? 0.94 : 1); return [Math.cos(a) * r, (H * i) / n, Math.sin(a) * r]; }; for (let i = 0; i < n; i++) { k.verf(i % 2 ? [226, 132, 44] : [244, 164, 70], MAT.dier); for (let z = 0; z < 4; z++) k.drie(P(z + 1, i), P(z, i), P(z, i + 1)).drie(P(z + 1, i), P(z, i + 1), P(z + 1, i + 1)); } k.verf([198, 108, 34], MAT.dier).vlak(P(3, n), P(2, n), P(1, n), P(0, n)).vlak(P(0, 0), P(1, 0), P(2, 0), P(3, 0)); };
  krul(stand(p, 0.35, 0, 0.02, 0, 0.3, 0.03), 1.1, 0.17, T * 0.85, 30); for (const [x, z, a, m] of [[-0.25, 0.22, 0.5, 0.36], [-0.78, -0.12, 2, 0.3], [0.86, 0.2, 1.2, 0.33]]) krul(stand(p, x, 0.07 * m * 3, z, Math.PI / 2, a, 0, m), 1, 0.17, T * 0.6, 14);
  op(k, p, -0.42, 0, -0.06).verf(WIT, MAT.glans).romp([[0, 0.12, 0.12], [0.05, 0.19, 0.19], [0.13, 0.23, 0.23], [0.14, 0.21, 0.21], [0.11, 0.19, 0.19]], 16).verf([232, 128, 104], MAT.glans).schijf(0, 0.112, 0, 0.19, 16); op(k, p, 0.35, 0, 0.02).verf(HOUT).staaf([0, 0.98, 0], [0.02, 1.42, 0], 0.011, 5); k.verf([62, 142, 86], MAT.dier).drie([0.02, 1.2, 0.004], [0.36, 1.3, 0.02], [0.02, 1.4, 0.004]).drie([0.36, 1.3, 0.018], [0.02, 1.2, 0.002], [0.02, 1.4, 0.002]);
}

/** Moeder eend met vijf kuikens en een eigen voorrangsbord. */
function eendjes(k: Bouwer) {
  const p = V.eendjes; eend(k, stand(p, 0, 0, 0, 0, -0.25, 0, 1.75));
  for (let i = 0; i < 5; i++) { k.matrix(stand(p, 0.1 * Math.sin(i * 2.1), 0, -0.72 - i * 0.46, 0, 0.3 * Math.sin(i * 1.7), 0, 1.25)).verf([246, 204, 74], MAT.dier).romp([[0.02, 0.05, 0.07], [0.06, 0.085, 0.12, -0.01], [0.12, 0.08, 0.11, -0.01], [0.17, 0.035, 0.05, 0.03]], 10); bol(k, 0, 0.215, 0.075, 0.062, 9, 6); k.verf([238, 138, 48], MAT.dier).blok(-0.024, 0.195, 0.125, 0.024, 0.213, 0.178).verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(k, s * 0.043, 0.238, 0.116, 0.011, 5, 3); }
  op(k, p, 0.72, 0, 0.85, 0.25).verf(STAAL, MAT.glans).ring(0, 0, 0.026, 0.026, 0, 1.5, 7); const D = (r: number, z: number, c: Kleur) => { k.verf(c, MAT.dier); plaat(k, z, [-r, 1.22 - r * 0.577], [r, 1.22 - r * 0.577], [0, 1.22 + r * 1.155]); }; D(0.43, 0.034, ROOD); D(0.31, 0.038, WIT); k.verf(STAAL).drie([0.43, 0.972, 0.03], [-0.43, 0.972, 0.03], [0, 1.717, 0.03]);
  k.verf(ZWART, MAT.dier); plaat(k, 0.043, ...rondje(-0.02, 1.13, 0.115, 0.55)); plaat(k, 0.043, ...rondje(0.075, 1.225, 0.045)); plaat(k, 0.043, [0.11, 1.21], [0.165, 1.215], [0.11, 1.24]); plaat(k, 0.043, [0.03, 1.13], [0.085, 1.13], [0.105, 1.22], [0.05, 1.22]); plaat(k, 0.043, [-0.17, 1.19], [-0.1, 1.11], [-0.06, 1.17]);
}

/** Een stadsfiets op twee stroopwafels. */
function stroop(k: Bouwer) {
  const m = stand(V.stroop, 0, 0, 0, 0, 0, 0.07, 1.22); fiets(k, [44, 92, 132], m, false); const R = 0.36, n = 26, W: Kleur = [204, 142, 70], L: Kleur = [158, 96, 42];
  for (const z of [-0.54, 0.54]) { k.matrix(m.clone().multiply(new Matrix4().makeTranslation(0, 0.34, z)).multiply(new Matrix4().makeRotationZ(Math.PI / 2))).verf(W, MAT.dier).romp([[-0.036, R - 0.02, R - 0.02], [-0.03, R, R], [-0.008, R, R]], n).romp([[0.008, R, R], [0.03, R, R], [0.036, R - 0.02, R - 0.02]], n).verf([128, 62, 20], MAT.glans).romp([[-0.008, R - 0.012, R - 0.012], [0.008, R - 0.012, R - 0.012]], n).verf(W, MAT.dier).schijf(0, 0.036, 0, R - 0.02, n); k.matrix(m.clone().multiply(new Matrix4().makeTranslation(0, 0.34, z)).multiply(new Matrix4().makeRotationZ(-Math.PI / 2))).verf(W, MAT.dier).schijf(0, 0.036, 0, R - 0.02, n);
    for (const d of [1, -1]) { k.matrix(m.clone().multiply(new Matrix4().makeTranslation(0, 0.34, z)).multiply(new Matrix4().makeRotationZ((d * Math.PI) / 2))).verf(L, MAT.dier); for (let i = -3; i <= 3; i++) { const c = i * 0.093, h = Math.sqrt((R - 0.03) ** 2 - c * c), y = 0.0385; k.vlak([c - 0.012, y, h], [c + 0.012, y, h], [c + 0.012, y, -h], [c - 0.012, y, -h]).vlak([-h, y, c + 0.012], [h, y, c + 0.012], [h, y, c - 0.012], [-h, y, c - 0.012]); } } }
  k.matrix(m).verf(HOUT).blok(-0.2, 0.8, 0.48, 0.2, 0.83, 0.86); for (const [a, b, c, d] of [[-0.2, 0.48, 0.2, 0.5], [-0.2, 0.84, 0.2, 0.86], [-0.2, 0.48, -0.18, 0.86], [0.18, 0.48, 0.2, 0.86]]) k.blok(a, 0.83, b, c, 1.05, d); for (let i = 0; i < 4; i++) k.verf(i % 2 ? W : [188, 122, 56], MAT.dier).ring(-0.02 + 0.03 * (i % 2), 0.67, 0.15, 0.15, 0.86 + i * 0.05, 0.9 + i * 0.05, 14).schijf(-0.02 + 0.03 * (i % 2), 0.9 + i * 0.05, 0.67, 0.15, 14); k.matrix(stand(V.stroop)).verf(STAAL).staaf([-0.02, 0.36, -0.16], [0.26, 0, -0.26], 0.014, 4);
}

/** De vogelverschrikker in de moestuin: strohoed, geruit hemd, en een zender in zijn handschoenen. */
function vogel(k: Bouwer) {
  const p = V.vogel; op(k, p).verf(HOUT).staaf([0, 0, -0.12], [0, 2.0, -0.12], 0.045, 6).staaf([-0.86, 1.44, -0.12], [0.86, 1.44, -0.12], 0.035, 5).verf([52, 78, 122], MAT.dier); for (const s of [-1, 1]) k.staaf([s * 0.12, 0.8, 0], [s * 0.15, 0.14, 0.02], 0.1, 8);
  const H: Kleur[] = [[178, 52, 44], [206, 84, 60]]; for (let i = 0; i < 6; i++) { const y = 0.74 + i * 0.13, b0 = 0.27 + 0.1 * Math.sin((i / 6) * 2.6), b1 = 0.27 + 0.1 * Math.sin(((i + 1) / 6) * 2.6); k.verf(H[i % 2], MAT.dier).romp([[y, b0, b0 * 0.52], [y + 0.13, i === 5 ? 0.17 : b1, i === 5 ? 0.12 : b1 * 0.52]], 12); }
  for (const s of [-1, 1]) { k.verf(H[0], MAT.dier).staaf([s * 0.27, 1.43, 0], [s * 0.56, 1.22, 0.16], 0.095, 8).verf(H[1], MAT.dier).staaf([s * 0.56, 1.22, 0.16], [s * 0.26, 1.13, 0.46], 0.085, 8).verf(STRO, MAT.dier); for (let i = 0; i < 6; i++) { const a = (i / 6) * T; k.staaf([s * 0.26, 1.13, 0.46], [s * 0.2 + Math.cos(a) * 0.07, 1.13 + Math.sin(a) * 0.09, 0.62], 0.009, 3).staaf([s * 0.15, 0.17, 0.02], [s * 0.15 + Math.cos(a) * 0.12, -0.02, 0.02 + Math.sin(a) * 0.12], 0.01, 3); } }
  k.verf(ZWART, MAT.dier).blok(-0.2, 1.08, 0.5, 0.2, 1.18, 0.7).verf(STAAL, MAT.glans); for (const s of [-1, 1]) k.staaf([s * 0.14, 1.18, 0.68], [s * 0.2, 1.52, 0.74], 0.011, 4).staaf([s * 0.1, 1.18, 0.6], [s * 0.1, 1.24, 0.61], 0.012, 4).verf(STAAL, MAT.glans); k.verf([80, 220, 120], MAT.lamp).blok(-0.03, 1.18, 0.62, 0.03, 1.2, 0.66);
  k.verf([206, 180, 136], MAT.dier).romp([[1.52, 0.1, 0.1], [1.6, 0.17, 0.165], [1.74, 0.2, 0.195], [1.86, 0.17, 0.165], [1.94, 0.05, 0.05]], 14).verf(ZWART, MAT.dier); for (const s of [-1, 1]) for (const d of [1, -1]) k.staaf([s * 0.075 - 0.028, 1.79 - d * 0.028, 0.178], [s * 0.075 + 0.028, 1.79 + d * 0.028, 0.184], 0.009, 3); for (let i = 0; i < 5; i++) { const a = -0.085 + i * 0.034, b = a + 0.034, y = (x: number) => 1.655 + 5 * x * x; k.staaf([a, y(a), 0.183 - a * a * 3], [b, y(b), 0.183 - b * b * 3], 0.008, 3); if (i) k.staaf([a, y(a) - 0.022, 0.183], [a, y(a) + 0.022, 0.183], 0.006, 3); } k.verf([224, 120, 60], MAT.dier).drie([-0.03, 1.735, 0.19], [0.03, 1.735, 0.19], [0, 1.775, 0.19]);
  k.verf(STRO, MAT.dier).romp([[1.87, 0.42, 0.42], [1.885, 0.42, 0.42], [1.9, 0.2, 0.2], [2.04, 0.17, 0.17], [2.09, 0.05, 0.05]], 18).verf(ROOD, MAT.dier).ring(0, 0, 0.202, 0.194, 1.9, 1.95, 18);
}
/** De kraai die de drone gekaapt heeft: hij zit op de bovenkant, met zijn snavel vooruit. */
function kraai(): BufferGeometry {
  const b = new Bouwer(), Z: Kleur = [34, 34, 42]; b.zet(0, 0.08, 0, Math.PI).verf(Z, MAT.dier).romp([[0.02, 0.03, 0.05], [0.05, 0.055, 0.1, -0.01], [0.1, 0.06, 0.1, 0.01], [0.15, 0.04, 0.055, 0.05], [0.18, 0.042, 0.048, 0.065], [0.21, 0.036, 0.04, 0.07], [0.23, 0.012, 0.012, 0.065]], 10); b.vlak([-0.035, 0.06, -0.08], [0.035, 0.06, -0.08], [0.045, 0.05, -0.23], [-0.045, 0.05, -0.23]).vlak([0.035, 0.066, -0.08], [-0.035, 0.066, -0.08], [-0.045, 0.056, -0.23], [0.045, 0.056, -0.23]);
  b.verf([60, 58, 60], MAT.dier).drie([-0.014, 0.196, 0.105], [0.014, 0.196, 0.105], [0, 0.182, 0.165]).drie([0.014, 0.196, 0.105], [-0.014, 0.196, 0.105], [0, 0.182, 0.165]).drie([0, 0.205, 0.1], [-0.014, 0.196, 0.105], [0, 0.182, 0.165]).drie([0.014, 0.196, 0.105], [0, 0.205, 0.1], [0, 0.182, 0.165]).verf([238, 240, 240], MAT.glans); for (const s of [-1, 1]) bol(b, s * 0.034, 0.207, 0.085, 0.008, 5, 3); b.verf(ROOD, MAT.dier).ring(0, 0.055, 0.046, 0.05, 0.145, 0.165, 9); return b.bouw();
}

/** Een lijn vol wasgoed van toren naar toren: `x` langs de lijn, omlaag vanaf de lijn. */
function waslijn(): BufferGeometry {
  const b = new Bouwer(), L = 12.55, lijn = (x: number) => -0.95 * (1 - (x / L) ** 2), n = 30; b.verf([232, 232, 226]); for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map(j => -L + (j / n) * 2 * L); b.staaf([p, lijn(p), 0], [q, lijn(q), 0], 0.022, 3); }
  const lap = (x: number, kleur: Kleur, ...p: [number, number][]) => { b.verf(kleur, MAT.dier); const q = p.map(([u, v]): V3 => [x + u, lijn(x + u) + v, 0.09 * Math.sin((x + u) * 4 + v * 2.2) * Math.min(1, -v * 1.4)]); for (let i = 1; i < q.length - 1; i++) b.drie(q[0], q[i], q[i + 1]); }, knijper = (...xs: number[]) => { b.verf([236, 190, 70], MAT.dier); for (const x of xs) b.blok(x - 0.035, lijn(x) - 0.09, -0.035, x + 0.035, lijn(x) + 0.08, 0.035); };
  const laken = (x: number, B: number, H: number, kleuren: Kleur[]) => { const m = kleuren.length; for (let i = 0; i < m; i++) { const a = -B / 2 + (i / m) * B, c = a + B / m; for (let j = 0; j < 3; j++) lap(x, kleuren[i], [a, (-H * j) / 3], [a, (-H * (j + 1)) / 3], [c, (-H * (j + 1)) / 3], [c, (-H * j) / 3]); } knijper(x - B / 2 + 0.1, x, x + B / 2 - 0.1); };
  const hemd = (x: number, k1: Kleur, k2 = k1) => { lap(x, k1, [-0.36, 0], [-0.38, -1.05], [0, -1.05], [0, 0]); lap(x, k2, [0, 0], [0, -1.05], [0.38, -1.05], [0.36, 0]); lap(x, k2, [-0.36, 0], [-0.86, -0.42], [-0.74, -0.66], [-0.36, -0.4]); lap(x, k1, [0.36, 0], [0.36, -0.4], [0.74, -0.66], [0.86, -0.42]); knijper(x - 0.3, x + 0.3); };
  const broek = (x: number, k1: Kleur, l = 1.35) => { lap(x, k1, [-0.34, 0], [-0.38, -l], [-0.08, -l], [0, -0.42], [0, 0]); lap(x, k1, [0, 0], [0, -0.42], [0.08, -l], [0.38, -l], [0.34, 0]); knijper(x - 0.28, x + 0.28); }, sok = (x: number, k1: Kleur) => { lap(x, k1, [-0.09, 0], [-0.09, -0.42], [0.1, -0.56], [0.22, -0.52], [0.2, -0.42], [0.09, -0.36], [0.09, 0]); lap(x, WIT, [-0.095, -0.001], [-0.095, -0.08], [0.095, -0.08], [0.095, -0.001]); knijper(x); };
  laken(-9.7, 2.5, 1.9, [[98, 146, 188], WIT, [98, 146, 188], WIT, [98, 146, 188], WIT, [98, 146, 188]]); hemd(-7.2, [206, 58, 52]); sok(-6, GEEL); sok(-5.6, GEEL); broek(-4.7, [60, 82, 128]);
  // de lange onderbroek met hartjes
  broek(-3.3, [250, 244, 236], 1.75); for (const [u, v] of [[-0.2, -0.3], [0.2, -0.5], [-0.22, -0.85], [0.22, -1.1], [-0.22, -1.4], [0.22, -1.6]]) for (const d of [1, -1]) { const X = -3.3 + u, Y = lijn(X) + v, Z = 0.09 * Math.sin(X * 4 + v * 2.2) * Math.min(1, -v * 1.4) + d * 0.02, h: [number, number][] = [[0, -0.09], [0.085, 0.01], [0.075, 0.06], [0.035, 0.07], [0, 0.035], [-0.035, 0.07], [-0.075, 0.06], [-0.085, 0.01]]; b.verf([216, 44, 60], MAT.dier); for (let i = 1; i < h.length; i++) { const q = h[i], r = h[(i + 1) % h.length]; b.drie([X, Y, Z], [X + q[0], Y + q[1], Z], [X + r[0], Y + r[1], Z]); } b.drie([X, Y, Z], [X, Y - 0.09, Z], [X + 0.085, Y + 0.01, Z]); }
  sok(-2.2, [84, 160, 118]); sok(-1.8, [206, 96, 150]); lap(-0.4, [240, 196, 66], [-0.3, 0], [-0.62, -1.35], [0.62, -1.35], [0.3, 0]); knijper(-0.62, -0.18); hemd(1.4, [242, 242, 238], [120, 164, 200]); laken(3.6, 1.5, 0.95, [ORANJE, WIT, ORANJE, WIT, ORANJE]); broek(5.3, [88, 120, 92]);
  lap(6.7, [238, 226, 232], [-0.62, 0], [-0.6, -0.42], [-0.16, -0.86], [0.16, -0.86], [0.6, -0.42], [0.62, 0]); knijper(6.15, 7.25); hemd(8.4, [58, 58, 74]); sok(9.5, ROOD); laken(10.8, 1.5, 1.7, [[226, 150, 160], [226, 150, 160]]); return b.bouw();
}

/** Een kikker met een gouden kroon, op zijn troon achter de rand van De Kroon. */
function kikker(k: Bouwer) {
  const p = V.kikker, G: Kleur = [100, 164, 66], B: Kleur = [212, 220, 146], F: Kleur = [160, 30, 44]; op(k, p).verf(F, MAT.dier).blok(-1.35, 8.62 - p.h, -1.35, 1.35, 0, 1.35, 'o').verf(GOUD, MAT.glans).blok(-1.38, -0.1, -1.38, 1.38, 0, 1.38, 'o').verf(F, MAT.dier).blok(-1.1, 0, -1.1, 1.1, 0.6, 1.1, 'o').blok(-0.9, 0.6, -0.9, 0.9, 1.25, 0.9, 'o').verf(GOUD, MAT.glans).blok(-1.13, 0.52, -1.13, 1.13, 0.6, 1.13, 'o').blok(-0.93, 1.17, -0.93, 0.93, 1.25, 0.93, 'o');
  k.verf(GOUD, MAT.glans).blok(-0.74, 1.25, -0.72, 0.74, 1.62, 0.6, 'o').blok(-0.74, 1.62, -0.72, 0.74, 3.2, -0.56).verf(F, MAT.dier).blok(-0.58, 1.62, -0.56, 0.58, 1.72, 0.52, 'o').blok(-0.56, 1.72, -0.56, 0.56, 3.05, -0.52, 'a').verf(GOUD, MAT.glans); for (const s of [-1, 1]) { k.blok(s * 0.74 - 0.1, 1.62, -0.6, s * 0.74 + 0.1, 2.12, 0.56, 'o'); bol(k, s * 0.74, 3.28, -0.64, 0.12, 10, 6); bol(k, s * 0.74, 2.16, 0.5, 0.11, 10, 6); } k.drie([-0.5, 3.2, -0.56], [0.5, 3.2, -0.56], [0, 3.62, -0.56]).drie([0.5, 3.2, -0.72], [-0.5, 3.2, -0.72], [0, 3.62, -0.72]);
  k.matrix(stand(p, 0, 1.7, 0.06, 0, 0, 0, 1.08)).verf(G, MAT.dier).romp([[0, 0.34, 0.3], [0.12, 0.48, 0.42], [0.4, 0.5, 0.44], [0.68, 0.39, 0.35, 0.03], [0.84, 0.31, 0.29, 0.05]], 16).verf(B, MAT.dier).romp([[0.06, 0.26, 0.16, 0.26], [0.35, 0.36, 0.17, 0.31], [0.64, 0.27, 0.15, 0.26], [0.8, 0.12, 0.08, 0.24]], 12);
  k.verf(G, MAT.dier).romp([[0.76, 0.28, 0.26, 0.06], [0.88, 0.5, 0.4, 0.08], [1.02, 0.57, 0.46, 0.1], [1.16, 0.51, 0.41, 0.08], [1.28, 0.34, 0.28, 0.04], [1.34, 0.08, 0.08, 0.02]], 18).verf([58, 96, 40], MAT.dier); const mond = (t: number): V3 => { const a = (t - 0.5) * 2.1; return [Math.sin(a) * 0.55, 0.96 + 0.09 * (t * 2 - 1) ** 2, 0.1 + Math.cos(a) * 0.45]; }; for (let i = 0; i < 10; i++) k.staaf(mond(i / 10), mond((i + 1) / 10), 0.019, 4);
  for (const s of [-1, 1]) { k.verf(G, MAT.dier); bol(k, s * 0.28, 1.32, 0.16, 0.18, 12, 7); k.verf(WIT, MAT.dier); bol(k, s * 0.29, 1.36, 0.25, 0.125, 11, 6); k.verf(ZWART, MAT.glans); bol(k, s * 0.295, 1.37, 0.35, 0.052, 8, 5); k.verf(G, MAT.dier); bol(k, s * 0.5, 0.2, 0.14, 0.25, 11, 7); k.staaf([s * 0.52, 0.16, 0.2], [s * 0.5, 0.06, 0.62], 0.11, 8); for (const d of [-0.16, 0, 0.16]) k.staaf([s * 0.5, 0.04, 0.58], [s * 0.5 + d, 0.03, 0.86], 0.045, 6); }
  k.verf(G, MAT.dier).staaf([-0.4, 0.68, 0.16], [-0.6, 0.42, 0.4], 0.085, 7).staaf([-0.6, 0.42, 0.4], [-0.34, 0.36, 0.56], 0.075, 7).staaf([0.4, 0.68, 0.16], [0.66, 0.46, 0.36], 0.085, 7).staaf([0.66, 0.46, 0.36], [0.72, 0.62, 0.6], 0.075, 7).verf(GOUD, MAT.glans).staaf([0.74, 0.1, 0.62], [0.7, 1.32, 0.6], 0.036, 7); bol(k, 0.7, 1.4, 0.6, 0.1, 10, 6);
  k.verf(WIT, MAT.dier).romp([[0.68, 0.46, 0.42, 0.03], [0.76, 0.53, 0.48, 0.05], [0.84, 0.44, 0.41, 0.06]], 16).verf(GOUD, MAT.glans).romp([[1.29, 0.24, 0.24, -0.08], [1.42, 0.27, 0.27, -0.08]], 14); for (let i = 0; i < 7; i++) { const a = (i / 7) * T, c = ((i + 1) / 7) * T, P = (h: number, y: number, r = 0.27): V3 => [Math.cos(h) * r, y, Math.sin(h) * r - 0.08], t = P((a + c) / 2, 1.68, 0.31); k.verf(GOUD, MAT.glans).drie(P(c, 1.42), P(a, 1.42), t).drie(P(a, 1.42, 0.25), P(c, 1.42, 0.25), t).verf(ROOD, MAT.glans); bol(k, t[0], 1.7, t[2], 0.036, 6, 4); }
}

/** De mol met zijn helm, zijn mijnwerkerslamp en een punt kaas. */
function mol(k: Bouwer) {
  const p = V.mol, A: Kleur = [88, 68, 52], M: Kleur = [66, 62, 72], R: Kleur = [232, 158, 150]; op(k, p, 0, 0, 0, 0, 1.15).verf(A).romp([[-0.02, 1.16, 1.1], [0.1, 1.05, 1], [0.3, 0.72, 0.7], [0.44, 0.46, 0.44], [0.5, 0.36, 0.34], [0.42, 0.24, 0.24]], 18); for (let i = 0; i < 16; i++) { const a = kans(i, 11) * T, r = 0.55 + 0.75 * kans(i, 12); k.verf(i % 2 ? A : [106, 82, 62]); bol(k, Math.cos(a) * r, Math.max(0.03, 0.42 - r * 0.36), Math.sin(a) * r, 0.05 + 0.07 * kans(i, 13), 6, 4); }
  k.verf(M, MAT.dier).romp([[0.3, 0.29, 0.27], [0.56, 0.33, 0.3], [0.8, 0.29, 0.27, 0.03], [0.96, 0.22, 0.22, 0.06], [1.06, 0.1, 0.1, 0.06]], 14); bol(k, 0, 0.84, 0.3, 0.13, 10, 6); bol(k, 0, 0.83, 0.41, 0.085, 9, 5); k.verf(R, MAT.dier); bol(k, 0, 0.835, 0.49, 0.05, 8, 5); for (const s of [-1, 1]) { bol(k, s * 0.31, 0.6, 0.24, 0.095, 8, 5); for (let i = -1; i <= 1; i++) k.staaf([s * 0.31, 0.6 + i * 0.05, 0.28], [s * 0.24, 0.6 + i * 0.075, 0.42], 0.022, 4); k.verf(ZWART, MAT.glans); bol(k, s * 0.095, 0.93, 0.262, 0.026, 7, 4); k.verf(R, MAT.dier); }
  k.verf(GEEL, MAT.glans).romp([[0.98, 0.3, 0.32, 0.05], [1.0, 0.25, 0.25, 0.03], [1.1, 0.22, 0.22, 0.02], [1.19, 0.13, 0.13, 0.01], [1.22, 0.02, 0.02, 0.01]], 16).verf([255, 236, 180], MAT.lamp).blok(-0.05, 1.05, 0.22, 0.05, 1.13, 0.28).verf([244, 198, 76], MAT.dier); const K = (x: number, y: number, z: number): V3 => [x, 0.5 + y, 0.4 + z], a = K(-0.24, 0, 0.2), c = K(0.24, 0, 0.2), d = K(0, 0, -0.14), a1 = K(-0.24, 0.2, 0.2), c1 = K(0.24, 0.2, 0.2), d1 = K(0, 0.2, -0.14); k.vlak(a, c, c1, a1).vlak(c, d, d1, c1).vlak(d, a, a1, d1).drie(a1, c1, d1).drie(c, a, d).verf([206, 150, 44], MAT.dier); for (const [x, y, r] of [[-0.12, 0.13, 0.04], [0.06, 0.07, 0.05], [0.16, 0.15, 0.028], [-0.04, 0.16, 0.022]]) k.rondel(x, 0.5 + y, 0.603, r, 10);
}

/** Een vliegtuigje van een blaadje sommen, met zijn neus in het dak van de school. */
function vliegtuig(k: Bouwer) {
  k.matrix(stand(V.vliegtuig, 0, 0, 0, 0.5, 0, 0.32, 1.1)); const N: V3 = [0, 0, 0.12], S = 1.12, E = -2.7, blad = (c: Kleur, a: V3, b: V3, d: V3) => k.verf(c, MAT.dier).drie(a, b, d).drie(d, b, a), rand = (z: number) => (S * (0.12 - z)) / (0.12 - E), hoog = (x: number, z: number) => 0.1 * Math.abs(x) + 0.02 * -z;
  for (const s of [-1, 1]) { blad([250, 250, 246], N, [s * S, hoog(S, E), E], [s * 0.05, 0.05, E]); blad([232, 234, 234], N, [s * 0.05, 0.05, E], [0, -0.52, E]); k.verf([120, 160, 210], MAT.dier); for (let i = 0; i < 11; i++) { const z = E + 0.14 + i * 0.23, x = rand(z) - 0.02; for (const h of [0.014, -0.014]) k.staaf([s * 0.05, 0.05 + h, z], [s * x, hoog(x, z) + h, z], 0.007, 3); } k.verf([214, 90, 90], MAT.dier); for (const h of [0.016, -0.016]) k.staaf([s * 0.24, hoog(0.24, E) + h, E + 0.02], [s * 0.24, hoog(0.24, -0.55) + h, -0.55], 0.008, 3); }
  for (const s of [1, -1]) { k.matrix(stand(V.vliegtuig, 0, 0, 0, 0.5, 0, 0.32, 1.1).multiply(new Matrix4().makeTranslation(0.62, 0.115 + s * 0.02, -2.12)).multiply(new Matrix4().makeRotationY(Math.PI)).multiply(new Matrix4().makeRotationX((-s * Math.PI) / 2))).verf([206, 34, 40], MAT.dier); tekst(k, '4', 0, -0.17, 0.004, 0.34, 0.3, 0.17); for (let i = 0; i < 18; i++) { const [a, c] = [i, i + 1].map(j => (j / 18) * T * 1.04), P = (h: number, r: number): V3 => [Math.cos(h) * r * 1.05, Math.sin(h) * r, 0.004]; k.vlak(P(a, 0.27), P(a, 0.31), P(c, 0.31), P(c, 0.27)); } }
}
/** Muzieknoten: een achtste, of twee met een balk. */
function noot(dubbel: boolean): BufferGeometry {
  const b = new Bouwer(), K: Kleur = [38, 36, 46], kop = (x: number) => { b.matrix(new Matrix4().makeTranslation(x, 0, 0).multiply(new Matrix4().makeRotationZ(0.35))).verf(K, MAT.dier); const n = 12; b.romp([[-0.13, 0.03, 0.02], [-0.09, 0.14, 0.055], [0, 0.185, 0.07], [0.09, 0.14, 0.055], [0.13, 0.03, 0.02]], n).zet().blok(x + 0.135, 0.04, -0.028, x + 0.185, 0.92, 0.028); };
  kop(0); if (dubbel) { kop(0.62); b.vlak([0.135, 0.72, 0.03], [0.805, 0.8, 0.03], [0.805, 0.98, 0.03], [0.135, 0.9, 0.03]).vlak([0.805, 0.8, -0.03], [0.135, 0.72, -0.03], [0.135, 0.9, -0.03], [0.805, 0.98, -0.03]).vlak([0.135, 0.9, 0.03], [0.805, 0.98, 0.03], [0.805, 0.98, -0.03], [0.135, 0.9, -0.03]).vlak([0.135, 0.72, -0.03], [0.805, 0.8, -0.03], [0.805, 0.8, 0.03], [0.135, 0.72, 0.03]); }
  else { const v: [number, number][] = [[0.185, 0.92], [0.185, 0.66], [0.33, 0.55], [0.43, 0.36], [0.39, 0.6], [0.3, 0.72]]; for (let i = 1; i < v.length - 1; i++) b.drie([...v[0], 0], [...v[i], 0], [...v[i + 1], 0]); } return b.bouw();
}

/** Het touw waarmee iemand de oude pompwaaier onder een drone geknoopt heeft. */
function touw(): BufferGeometry { const b = new Bouwer().verf([226, 206, 160], MAT.dier); for (let i = 0; i < 8; i++) b.staaf([0.012 * Math.sin(i * 2), -0.62 + i * 0.0775, 0.012 * Math.cos(i * 2)], [0.012 * Math.sin(i * 2 + 2), -0.62 + (i + 1) * 0.0775, 0.012 * Math.cos(i * 2 + 2)], 0.012, 4); return b.bouw(); }

/** Een boot van één gevouwen vel, met een eend als kapitein. */
function boot(): BufferGeometry {
  const b = new Bouwer(), P1: Kleur = [250, 249, 242], P2: Kleur = [234, 235, 230], L = 1.75, vel = (k: Kleur, ...p: V3[]) => { b.verf(k, MAT.dier); for (let i = 1; i < p.length - 1; i++) b.drie(p[0], p[i], p[i + 1]); };
  for (const s of [-1, 1]) { vel(s > 0 ? P1 : P2, [-0.95, -0.12, 0], [0.95, -0.12, 0], [L, 0.86, 0], [0, 0.58, s * 0.66], [-L, 0.86, 0]); b.verf([112, 150, 200], MAT.dier); for (let i = 1; i < 5; i++) { const t = i / 5, z = s * (0.66 * t + 0.012), y = -0.12 + 0.7 * t, x = 0.95 + (0.2 - 0.95 * 0.3) * t; b.staaf([-x * (1 - t * 0.35), y, z * 0.93], [0, y, z], 0.008, 3).staaf([0, y, z], [x * (1 - t * 0.35), y, z * 0.93], 0.008, 3); } }
  vel(P1, [-0.86, 0.3, 0.03], [0.86, 0.3, 0.03], [0, 1.62, 0]); vel(P2, [0.86, 0.3, -0.03], [-0.86, 0.3, -0.03], [0, 1.62, 0]); b.verf([112, 150, 200], MAT.dier); for (let i = 1; i < 6; i++) { const y = 0.45 + i * 0.17, x = (0.86 * (1.62 - y)) / 1.32 - 0.02; for (const z of [0.036, -0.036]) b.staaf([-x, y, z * (1.62 - y)], [x, y, z * (1.62 - y)], 0.006, 3); }
  eend(b, new Matrix4().makeTranslation(1.02, 0.42, 0).multiply(new Matrix4().makeRotationY(Math.PI / 2)).multiply(new Matrix4().makeScale(1.5, 1.5, 1.5))); const pet = new Matrix4().makeTranslation(1.25, 1.09, 0); b.matrix(pet).verf(WIT, MAT.dier).romp([[-0.02, 0.1, 0.1], [0.05, 0.11, 0.11], [0.09, 0.15, 0.15], [0.12, 0.13, 0.13], [0.125, 0.02, 0.02]], 14).verf([28, 40, 74], MAT.dier).ring(0, 0, 0.108, 0.114, 0, 0.05, 14).vlak([0.09, 0, 0.09], [0.21, -0.02, 0.05], [0.21, -0.02, -0.05], [0.09, 0, -0.09]).verf(GOUD, MAT.glans).blok(0.108, 0.02, -0.025, 0.126, 0.07, 0.025); return b.bouw();
}

/** Een winkelwagen op de nok van de hal, met de boodschappen er nog in. */
function wagen(k: Bouwer) {
  k.matrix(stand(V.wagen, 0, 0.02, 0, -0.09, 0, 0.12, 1.3)).verf([150, 156, 160], MAT.glans); const Y = (z: number) => 0.5 + z * 0.06, B = (z: number) => 0.21 + (z + 0.45) * 0.06, bak = (h: number, z: number, s: number): V3 => [s * (B(-z) + h * 0.1), Y(z) + h, z], S = (p: V3, q: V3, d = 0.007) => k.staaf(p, q, d, 3);
  for (const s of [-1, 1]) { for (let i = 0; i <= 10; i++) { const z = -0.45 + i * 0.09; S(bak(0, z, s), bak(0.42, z, s)); } for (const h of [0, 0.14, 0.28, 0.42]) S(bak(h, -0.45, s), bak(h, 0.45, s), h > 0.4 || !h ? 0.013 : 0.007); S([s * 0.24, 0.12, -0.42], [s * 0.27, 0.95, -0.52], 0.016); S([s * 0.24, 0.12, -0.42], [s * 0.18, 0.12, 0.44], 0.016); S([s * 0.18, 0.12, 0.44], [s * 0.2, 0.5, 0.1], 0.014); }
  for (let i = 0; i <= 5; i++) { const t = (i / 5) * 2 - 1; for (const z of [-0.45, 0.45]) S([bak(0, z, 1)[0] * t, Y(z), z], [bak(0.42, z, 1)[0] * t, Y(z) + 0.42, z]); S([bak(0, -0.45, 1)[0] * t, Y(-0.45), -0.45], [bak(0, 0.45, 1)[0] * t, Y(0.45), 0.45]); } for (const h of [0, 0.42]) for (const z of [-0.45, 0.45]) S(bak(h, z, -1), bak(h, z, 1), 0.013); k.verf([200, 40, 44], MAT.glans).staaf([-0.29, 0.95, -0.52], [0.29, 0.95, -0.52], 0.024, 7).verf([232, 190, 78], MAT.glans).ring(0.12, -0.545, 0.045, 0.045, 0.94, 0.985, 12).schijf(0.12, 0.985, -0.545, 0.045, 12);
  k.verf(ZWART); for (const s of [-1, 1]) for (const z of [-0.4, 0.42]) { const x = s * (z < 0 ? 0.24 : 0.18); k.blok(x - 0.018, 0, z - 0.055, x + 0.018, 0.11, z + 0.055); } k.verf([72, 138, 66], MAT.dier).staaf([-0.05, 0.55, 0.2], [-0.12, 1.0, 0.34], 0.03, 6).verf([236, 240, 224], MAT.dier).staaf([-0.05, 0.55, 0.2], [-0.085, 0.76, 0.27], 0.034, 6).verf([62, 120, 58], MAT.dier); for (const d of [-0.09, 0, 0.09]) k.staaf([-0.12, 1.0, 0.34], [-0.15 + d, 1.22, 0.4 + d * 0.5], 0.018, 4); k.verf([226, 168, 86], MAT.dier).blok(0.02, 0.54, 0.02, 0.2, 0.9, 0.16).verf([196, 54, 48], MAT.dier).blok(-0.2, 0.52, -0.3, 0.02, 0.8, -0.12).verf([246, 214, 96], MAT.dier).ring(0.1, -0.2, 0.13, 0.13, 0.52, 0.66, 14).schijf(0.1, 0.66, -0.2, 0.13, 14);
}

/** Een curlingsteen met een kat erop. */
function curlingkat(): BufferGeometry {
  const b = new Bouwer(), V0: Kleur = [216, 132, 58], S: Kleur = [170, 92, 36], W: Kleur = [250, 242, 228]; b.verf([112, 114, 118], MAT.dier).romp([[0, 0.17, 0.17], [0.05, 0.25, 0.25], [0.11, 0.25, 0.25], [0.17, 0.17, 0.17]], 18).verf(ROOD, MAT.dier).ring(0, 0, 0.252, 0.252, 0.065, 0.095, 18).schijf(0, 0.172, 0, 0.165, 16);
  b.verf(V0, MAT.dier).romp([[0.17, 0.15, 0.19, -0.02], [0.24, 0.17, 0.2, -0.03], [0.38, 0.13, 0.15, 0], [0.5, 0.085, 0.09, 0.04]], 12).romp([[0.48, 0.05, 0.05, 0.06], [0.53, 0.105, 0.095, 0.07], [0.61, 0.12, 0.105, 0.07], [0.68, 0.085, 0.08, 0.06], [0.71, 0.02, 0.02, 0.05]], 12).verf(W, MAT.dier).romp([[0.24, 0.07, 0.05, 0.13], [0.38, 0.08, 0.05, 0.12], [0.48, 0.05, 0.04, 0.1]], 9); bol(b, 0, 0.56, 0.155, 0.045, 8, 5); b.verf([228, 128, 128], MAT.dier); bol(b, 0, 0.58, 0.197, 0.012, 5, 3);
  for (const s of [-1, 1]) { b.verf(V0, MAT.dier); const o = (x: number, y: number, z: number): V3 => [s * x, y, z], t = o(0.095, 0.8, 0.06); for (const [f, g] of [[o(0.03, 0.695, 0.08), o(0.115, 0.65, 0.075)], [o(0.115, 0.65, 0.075), o(0.075, 0.67, 0.01)], [o(0.075, 0.67, 0.01), o(0.03, 0.695, 0.08)]]) b.drie(f, g, t); b.staaf(o(0.06, 0.4, 0.1), o(0.065, 0.19, 0.15), 0.032, 7); b.verf(W, MAT.dier); bol(b, s * 0.065, 0.19, 0.17, 0.038, 7, 4); b.verf([150, 196, 90], MAT.glans); bol(b, s * 0.05, 0.625, 0.16, 0.02, 7, 4); b.verf(ZWART, MAT.glans); bol(b, s * 0.05, 0.626, 0.176, 0.009, 5, 3); }
  b.verf(S, MAT.dier); for (const y of [0.3, 0.38, 0.46]) b.staaf([-0.09, y, -0.12 + (y - 0.3) * 0.4], [0.09, y, -0.12 + (y - 0.3) * 0.4], 0.02, 4); for (let i = 0; i < 6; i++) { const P = (j: number): V3 => [0.12 + 0.12 * Math.sin(j * 0.45), 0.2 + 0.02 * j + 0.012 * j * j, -0.2 - 0.02 * j + 0.004 * j * j]; b.verf(i % 2 ? S : V0, MAT.dier).staaf(P(i), P(i + 1), 0.028, 6); }
  b.verf([40, 96, 160], MAT.dier).ring(0, 0.055, 0.1, 0.105, 0.47, 0.515, 12, 0.5, true).vlak([0.03, 0.47, 0.16], [0.075, 0.47, 0.155], [0.085, 0.3, 0.17], [0.04, 0.3, 0.175]); return b.bouw();
}

const drone = (bijPlaats: Plaats, x: number, h: number, z: number, maat: number, wiebel: number) => (t: number) => stand(bijPlaats, x + wiebel * Math.sin(t * 5.3), h + wiebel * 0.7 * Math.sin(t * 7.1 + 1), z + wiebel * Math.cos(t * 4.1), wiebel * 1.6 * Math.sin(t * 6.3), 0.4 * Math.sin(t * 0.7), wiebel * 1.6 * Math.cos(t * 5.1), maat);
/** De drone van de vogelverschrikker vliegt een rondje om zijn hoed. */
const rondvlucht = (t: number) => { const a = t * 0.55; return stand(V.vogel, Math.cos(a) * 1.25, 2.55 + 0.16 * Math.sin(t * 1.9), Math.sin(a) * 1.05 + 0.2, 0.06 * Math.sin(t * 2.3), -a + Math.PI, 0.14, 1.75); };
/** De noten zweven uit de galmgaten naar buiten en lossen boven de bomen op. */
const zweef = (i: number) => (t: number) => { const f = (t / 9 + i / 4) % 1, m = Math.max(0.001, Math.min(1, f * 6, (1 - f) * 5)) * 1.55; return stand(V.orgel, -1.9 + i * 1.15 + 0.5 * Math.sin(f * 5 + i * 2), f * 5.4, 2.1 + f * 2.4, 0, 0.35 * Math.sin(t * 0.9 + i), 0.2 * Math.sin(t * 1.4 + i * 1.7), m); };
/** De steen glijdt van huis naar huis, remt af, wacht even en krijgt dan een zetje terug. */
export const KAT = { x: V.curling.x, y: V.curling.y - 0.9 };
const glij = (t: number) => { const D = 11, f = (t % (2 * D)) / D, heen = f < 1, u = Math.min(1, (f % 1) / 0.72), s = (1 - (1 - u) ** 2) * 2 - 1, x = (heen ? s : -s) * (BAAN.lang / 2 - 2.6), h = (heen ? 0 : Math.PI) + Math.PI / 2 + 0.9 * u; KAT.x = V.curling.x + x; KAT.y = V.curling.y - 0.9; return stand(V.curling, x, 0, 0.9, 0, h, 0, 1.35); };

/** Een ruitvlieger met een staart vol strikken, `d` van de hand die hem vasthoudt. Het draaipunt is die hand, zodat vlieger en touw samen zwieren. */
function vlieger(d: V3, maat: number, [een, twee]: [Kleur, Kleur]): BufferGeometry {
  const b = new Bouwer(), D = new Vector3(...d), lijn = D.clone().normalize(), op_ = new Vector3(0, 1, 0).addScaledVector(lijn, -lijn.y).normalize(), zij = new Vector3().crossVectors(op_, lijn).normalize(), p = (x: number, y: number, naar = 0): V3 => { const v = D.clone().addScaledVector(zij, x * maat).addScaledVector(op_, y * maat).addScaledVector(lijn, naar * maat); return [v.x, v.y, v.z]; };
  const top = p(0, 0.62), voet = p(0, -1), links = p(-0.62, 0.12, -0.1), rechts = p(0.62, 0.12, -0.1), hart = p(0, 0.12, 0.08); b.zet().verf(een, MAT.doek).drie(top, links, hart).drie(voet, rechts, hart).verf(twee, MAT.doek).drie(top, hart, rechts).drie(voet, hart, links).verf(HOUT).staaf(top, voet, 0.014, 4).staaf(links, rechts, 0.012, 4);
  const half: V3 = [d[0] * 0.52, d[1] * 0.46, d[2] * 0.52]; b.verf([236, 232, 222]).staaf([0, 0, 0], half, 0.007, 3).staaf(half, hart, 0.007, 3);
  let q = voet; for (let i = 1; i <= 9; i++) { const n: V3 = [voet[0] + 0.34 * i * maat * 0.55, voet[1] - 0.36 * i * maat + 0.012 * i * i * maat, voet[2] + 0.16 * Math.sin(i * 1.1) * maat]; b.verf([236, 232, 222]).staaf(q, n, 0.01, 3).verf(i % 2 ? een : twee, MAT.doek); for (const s of [-1, 1]) b.drie(n, [n[0] + s * 0.17 * maat, n[1] + 0.1 * maat, n[2]], [n[0] + s * 0.17 * maat, n[1] - 0.08 * maat, n[2] + 0.04]); q = n; }
  return b.bouw();
}
/** De wind trekt er zachtjes aan. */
const zwier = (bijPlaats: Plaats, k: number) => (t: number) => stand(bijPlaats, 0, 0, 0, 0.045 * Math.sin(t * 0.71 + k), 0.1 * Math.sin(t * 0.43 + k * 2), 0.04 * Math.sin(t * 0.97 + k * 3));

/** Alles wat beweegt (src/beeld/grapjes.ts tekent het). */
export const ROEREND: Roerend[] = [
  { vorm: waslijn, bij: { ...V.waslijn, h: V.waslijn.h - 12 }, ver: 230, straal: 13, stand: t => stand(V.waslijn, 0, 0, 0, 0.16 + 0.2 * Math.sin(t * 1.1) + 0.07 * Math.sin(t * 2.9)) },
  { vorm: boot, bij: V.boot, ver: 150, straal: 2, stand: t => stand(V.boot, 0.25 * Math.sin(t * 0.21), 0.05 + 0.03 * Math.sin(t * 1.3), 0.35 * Math.sin(t * 0.17), 0.05 * Math.sin(t * 1.1), 0.18 * Math.sin(t * 0.23), 0.04 * Math.sin(t * 1.6 + 1)), nat: true },
  { vorm: duizel, bij: V.ooievaar, ver: 110, straal: 2, stand: t => stand(V.ooievaar, 0.24, 2.72, 0.45, 0.12 * Math.sin(t * 1.7), t * 2.4, 0.12 * Math.cos(t * 1.7)) },
  ...[0, 1, 2, 3].map((i): Roerend => ({ vorm: () => noot(i % 2 > 0), bij: V.orgel, ver: 130, straal: 5, stand: zweef(i) })),
  { vorm: () => bouwDrone([240, 128, 40]), bij: V.waaier, ver: 90, straal: 2, stand: drone(V.waaier, 0, 0.66, 0, 2.3, 0.03) }, { vorm: touw, bij: V.waaier, ver: 90, straal: 2, stand: drone(V.waaier, 0, 0.62, 0, 1, 0.03) },
  { vorm: () => bouwDrone([92, 190, 104]), bij: V.vogel, ver: 100, straal: 2, stand: rondvlucht }, { vorm: kraai, bij: V.vogel, ver: 100, straal: 2, stand: rondvlucht },
  { vorm: () => vlieger([10, 18, -8.6], 1.75, [[206, 54, 44], [244, 198, 66]]), bij: V.vlieger, ver: 260, straal: 28, stand: zwier(V.vlieger, 0) }, { vorm: () => vlieger([5.4, 12.6, -8], 1.35, [[48, 104, 176], [240, 238, 230]]), bij: V.vliegertje, ver: 230, straal: 20, stand: zwier(V.vliegertje, 1.7) },
  { vorm: curlingkat, bij: V.curling, ver: 90, straal: 8, stand: glij, stijl: 'pijpaarde' },
];

/** Bouwt alles wat stilstaat. Je vliegt er niet tegenaan: het is klein, en je mag er best heel dichtbij komen. */
export function verstop(los: Bouwer) { brugwachter(los); ooievaar(los); snack(los); eendjes(los); stroop(los); vogel(los); kikker(los); mol(los); vliegtuig(los); wagen(los); los.zet(); }
