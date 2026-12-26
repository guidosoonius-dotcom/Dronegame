// Het park voor het gemeentehuis: de bedriegertjes op hun vijfhoek van steen, vakken met siergras en anemonen, gazonnen, banken, drie vlaggenmasten, de rekken met fietsen, en de hagen rond de parkeerplaats.
// Alles is overgenomen van de luchtfoto van 2026 en staat in het stelsel van het gemeentehuis: x langs de voorgevel, z het plein op.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { BLAD, bladheg, bladstruik, BUXUS } from './groen';
import { BORDES, GEMEENTEHUIS as G } from './gemeentehuis';
import { inVlak, perk, PLANT, straal, type Vlak } from './perk';

const STEEN: Kleur = [150, 154, 156], NAT: Kleur = [64, 71, 78], HOUT: Kleur = [112, 92, 76], ZWART: Kleur = [34, 35, 37], STAAL: Kleur = [176, 180, 182], GEEL: Kleur = [214, 160, 40], WIT: Kleur = [236, 237, 235], VOEG: Kleur = [112, 116, 118], HAAG: Kleur = [50, 74, 38];
/** De vijfhoek van steen, en de donkere natte plek erin. */
const FONTEIN: Vlak = [[35.5, 19.4], [40.8, 25.2], [36.8, 33.2], [30, 31], [29.7, 26]], PLAS: Vlak = [[33.2, 25.4], [34.1, 23.7], [35.4, 22.7], [37, 23.1], [38.5, 24.4], [38.4, 25.9], [37.1, 27.1], [36.7, 28.8], [36.5, 30.6], [35, 30.4], [32.6, 30.1], [31.8, 28.9], [32.9, 27.2]];
export const STRALEN: [number, number, number][] = [[33.9, 25.6, 0.55], [35.2, 24, 0.85], [36.6, 24.4, 0.6], [37.5, 25.5, 0.95], [35.7, 25.9, 1.05], [34.4, 27.1, 0.7], [35.9, 27.6, 0.8], [33.1, 28.6, 0.6], [34.5, 29.2, 0.95], [35.8, 29.4, 0.55], [33.9, 24.6, 0.45], [36.3, 26.6, 0.7]];
/** De vakken van het park. `gras` is het deel dat gazon blijft. */
const VAK: { rand: Vlak; gras?: Vlak[]; soort: [number, number][]; dicht: number }[] = [
  { rand: [[1, 9.6], [18, 9.6], [18, 13], [7, 21.2], [1, 13.8]], gras: [[[7.6, 12.6], [17.9, 11.6], [17.8, 13.4], [9.4, 18.6]]], soort: [[PLANT.gras, 0.7], [PLANT.wit, 0.18], [PLANT.roze, 0.12]], dicht: 1.5 },
  { rand: [[25, 9.8], [36.8, 9.8], [33.6, 13.4], [25, 13]], soort: [[PLANT.gras, 0.5], [PLANT.wit, 0.3], [PLANT.lavendel, 0.2]], dicht: 1.3 },
  { rand: [[42.4, 10], [50, 10], [50.6, 24], [47.6, 21], [41.4, 13]], soort: [[PLANT.gras, 0.7], [PLANT.pluim, 0.1], [PLANT.wit, 0.2]], dicht: 1.5 },
  { rand: [[1, 18.8], [5, 24], [1, 27.3]], soort: [[PLANT.gras, 0.8], [PLANT.wit, 0.2]], dicht: 1.3 },
  { rand: [[1, 34.4], [10.6, 34.4], [8, 48.8], [1, 48.8]], soort: [[PLANT.gras, 0.56], [PLANT.pluim, 0.1], [PLANT.roze, 0.18], [PLANT.wit, 0.16]], dicht: 1.3 },
  { rand: [[18, 22.4], [19.8, 22.4], [18.4, 36.8], [15.9, 36.2]], soort: [[PLANT.gras, 0.72], [PLANT.lavendel, 0.28]], dicht: 1.6 },
  { rand: [[11, 48.8], [11.8, 44.6], [20.2, 39], [26, 42], [26.4, 48.8]], gras: [[[13, 47], [16, 43.4], [20, 41], [21, 44.6], [17, 48]]], soort: [[PLANT.gras, 0.62], [PLANT.pluim, 0.1], [PLANT.roze, 0.14], [PLANT.wit, 0.14]], dicht: 1.35 },
  { rand: [[29.2, 48.8], [30, 45.4], [40, 42], [50.6, 38], [51, 51], [41, 48.8]], soort: [[PLANT.gras, 0.64], [PLANT.pluim, 0.1], [PLANT.wit, 0.14], [PLANT.roze, 0.12]], dicht: 1.3 },
];
const STRUIK: [number, number, number, number][] = [[27, 11.2, 0.8, BLAD.donker], [28.7, 11.8, 0.7, BLAD.buxus], [30.4, 10.9, 0.65, BLAD.donker], [41.9, 12.2, 0.9, BLAD.liguster], [43.4, 11.4, 0.7, BLAD.donker], [8.4, 27.6, 1, BLAD.liguster], [6.8, 28.9, 0.8, BLAD.donker], [4.4, 32, 0.9, BLAD.buxus], [3.4, 40.8, 0.8, BLAD.liguster], [44.6, 25.8, 1.1, BLAD.liguster], [46.2, 27.4, 0.8, BLAD.donker], [38.2, 41.8, 0.9, BLAD.buxus], [36.4, 43.6, 1.1, BLAD.donker], [45.2, 40.4, 0.8, BLAD.liguster], [48.2, 31, 0.8, BLAD.liguster], [2, 10.6, 0.6, BLAD.buxus], [49, 36.4, 0.7, BLAD.donker], [22.4, 41.6, 0.7, BLAD.buxus]];
/** Banken: plek en de kant die ze op kijken. */
const BANK: [number, number, number][] = [[12, 19, 0.64], [15.4, 16.5, 0.64], [38.9, 17, -0.91], [41.4, 20.2, -0.91], [12.4, 26.4, 2.2], [16.2, 40.3, -2.55], [25, 40.2, 2.65], [35.8, 38.3, -2.6], [38.9, 36.4, -2.6], [3.2, 8.7, 3.14], [12.7, 33.6, 1.34]];
const BAK: [number, number][] = [[13.6, 18.4], [40.6, 18.5], [28.2, 40.9], [38, 37.7], [2.2, 8.9]];

/** Een plat vlak met een rand, driehoek voor driehoek vanuit het midden. */
function plak(k: Bouwer, v: Vlak, y: number) { const mx = v.reduce((s, p) => s + p[0], 0) / v.length, mz = v.reduce((s, p) => s + p[1], 0) / v.length; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], om = (a[0] - mx) * (b[1] - mz) - (a[1] - mz) * (b[0] - mx) > 0, [p, q] = om ? [b, a] : [a, b]; k.drie([mx, y, mz], [p[0], y, p[1]], [q[0], y, q[1]]); } }
function fontein(los: Bouwer) {
  const was = los.zweeft; los.zweeft = true; los.verf(STEEN, MAT.steen); plak(los, FONTEIN, 0.035); const mx = PLAS.reduce((s, p) => s + p[0], 0) / PLAS.length, mz = PLAS.reduce((s, p) => s + p[1], 0) / PLAS.length, groei = (m: number): Vlak => PLAS.map(([x, z], i) => [mx + (x - mx) * (m + 0.05 * Math.sin(i * 2.4)), mz + (z - mz) * (m + 0.05 * Math.sin(i * 2.4))]); los.verf([118, 122, 125], MAT.steen); plak(los, groei(1.14), 0.039); los.verf([92, 97, 101], MAT.steen); plak(los, groei(1.04), 0.0405); los.verf(NAT, MAT.glans); plak(los, groei(0.9), 0.042);
  for (let i = 0; i < FONTEIN.length; i++) { const a = FONTEIN[i], b = FONTEIN[(i + 1) % FONTEIN.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * 0.2, nz = ((b[0] - a[0]) / l) * 0.2; los.verf([118, 122, 124], MAT.steen); plak(los, [a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], 0.04); }
  los.verf(VOEG); for (let x = 30.4; x < 40.6; x += 1.2) for (let z = 19.8; z < 33; z += 0.8) if (inVlak(FONTEIN, x, z) && inVlak(FONTEIN, x, z + 0.8)) los.vlak([x - 0.008, 0.044, z + 0.8], [x + 0.008, 0.044, z + 0.8], [x + 0.008, 0.044, z], [x - 0.008, 0.044, z]);
  for (let z = 20.4; z < 33; z += 1.2) for (let x = 30; x < 40.6; x += 0.8) if (inVlak(FONTEIN, x, z) && inVlak(FONTEIN, x + 0.8, z)) los.vlak([x, 0.044, z + 0.008], [x + 0.8, 0.044, z + 0.008], [x + 0.8, 0.044, z - 0.008], [x, 0.044, z - 0.008]);
  for (const [x, z, h] of STRALEN) { straal(los, x, z, h); los.verf([150, 154, 158], MAT.glans).schijf(x, 0.05, z, 0.09, 8); } los.zweeft = was;
}
/** Een bank van donkere latten op zwarte gietijzeren poten, met een rugleuning en armen. */
function bank(k: Bouwer, los: Bouwer, x: number, z: number, w: number) {
  const p = G.punt(x, z); for (const b of [k, los]) b.zet(p[0], 0, -p[1], G.hoek + w); k.verf(HOUT, MAT.steen); for (let i = 0; i < 4; i++) k.blok(-1.05, 0.43, -0.22 + i * 0.13, 1.05, 0.465, -0.11 + i * 0.13); for (let i = 0; i < 2; i++) k.vlak([-1.05, 0.58 + i * 0.16, -0.27 - i * 0.05], [1.05, 0.58 + i * 0.16, -0.27 - i * 0.05], [1.05, 0.71 + i * 0.16, -0.31 - i * 0.05], [-1.05, 0.71 + i * 0.16, -0.31 - i * 0.05]).vlak([1.05, 0.58 + i * 0.16, -0.29 - i * 0.05], [-1.05, 0.58 + i * 0.16, -0.29 - i * 0.05], [-1.05, 0.71 + i * 0.16, -0.33 - i * 0.05], [1.05, 0.71 + i * 0.16, -0.33 - i * 0.05]);
  los.verf(ZWART, MAT.glans); for (const s of [-0.86, 0.86]) { const q: P[] = [[s, 0.02, 0.3], [s, 0.42, 0.24], [s, 0.42, -0.24], [s, 0.02, -0.34]]; for (let i = 0; i < 3; i++) los.staaf(q[i], q[i + 1], 0.028, 4); los.staaf([s, 0.42, -0.24], [s, 0.92, -0.38], 0.026, 4).staaf([s, 0.66, -0.3], [s, 0.66, 0.2], 0.022, 4).staaf([s, 0.66, 0.2], [s, 0.42, 0.24], 0.022, 4); }
}
/** De drie witte masten met een smalle gele vlag die slap langs de mast hangt. */
function vlaggen(k: Bouwer, los: Bouwer) {
  for (const [i, x] of [30.1, 32.4, 34.6].entries()) {
    const z = 5.9, h = 8.4; k.verf(WIT).ring(x, z, 0.075, 0.05, 0, h, 7, 0, true); los.verf([200, 172, 86], MAT.glans).ring(x, z, 0.02, 0.09, h, h + 0.08, 6).ring(x, z, 0.09, 0.02, h + 0.08, h + 0.17, 6); const n = 5, L = 2.5, top = h - 0.25, b = 0.62 + 0.08 * i, r = 0.35 + i * 0.5, bx = Math.cos(r), bz = Math.sin(r);
    const p = (j: number, t: number): P => { const f = j / n, u = b * f * (1 - 0.38 * t), g = Math.sin(f * 7.4 + i * 2) * (0.05 + 0.10 * t); return [x + 0.06 + bx * u - bz * g, top - L * t - f * 0.75 * (1 - t * 0.6), z + bz * u + bx * g]; };
    los.verf(GEEL, MAT.vlag); for (let j = 0; j < n; j++) for (let s = 0; s < 4; s++) { const A = p(j, s / 4), B = p(j + 1, s / 4), C = p(j + 1, (s + 1) / 4), D = p(j, (s + 1) / 4); los.vlak(D, C, B, A); }
  }
}
/** Beugels voor de fietsen langs de zuidkant van de gevel, en de slanke lantaarns met een glazen kop. */
function rekken(los: Bouwer) { los.verf(STAAL, MAT.glans); for (let i = 0; i < 17; i++) { const x = 0.7 + i * 0.8; los.staaf([x, 0, 1.15], [x, 0.78, 1.15], 0.024, 4).staaf([x, 0.78, 1.15], [x, 0.78, 1.85], 0.024, 4).staaf([x, 0.78, 1.85], [x, 0, 1.85], 0.024, 4); } }
function lamp(k: Bouwer, los: Bouwer, x: number, z: number) { k.verf([140, 145, 147], MAT.glans).ring(x, z, 0.07, 0.05, 0, 4.1, 7, 0, true); los.verf([176, 188, 192], MAT.glans).blok(x - 0.1, 4.1, z - 0.1, x + 0.1, 4.62, z + 0.1, 'bo'); los.verf([255, 236, 204], MAT.lamp).blok(x - 0.045, 4.14, z - 0.045, x + 0.045, 4.5, z + 0.045, 'o'); los.verf([110, 114, 116], MAT.glans).blok(x - 0.13, 4.62, z - 0.13, x + 0.13, 4.67, z + 0.13); }

export function gemeenteplein(k: Bouwer, los: Bouwer) {
  G.zet(k); G.zet(los); fontein(los); vlaggen(k, los); rekken(los); for (const [i, v] of VAK.entries()) perk(los, v.rand, v.soort, v.dicht, i + 3, 1, v.gras && ((x, z) => !v.gras!.some(g => inVlak(g, x, z)))); for (const [i, [x, z, r, b]] of STRUIK.entries()) { bladstruik(k, los, x, z, r, r * 0.72, i % 3 ? HAAG : BUXUS, b, Math.round(46 * r * r + 16), 0.36); }
  for (const [x, z] of [[9.6, 9.2], [48.9, 6.6], [22.2, 21.7], [48.6, 25.2], [0.4, 9], [0.5, 33.5], [36.9, 40.2], [28, 9.1]]) lamp(k, los, x, z);
  for (const [x, z] of BAK) { k.verf([70, 74, 76]).ring(x, z, 0.23, 0.25, 0.08, 0.92, 9); los.verf([44, 46, 48]).schijf(x, 0.93, z, 0.25, 9).verf([120, 124, 126], MAT.glans).ring(x, z, 0.262, 0.262, 0.84, 0.9, 9); }
  for (const [x, z, w] of BANK) bank(k, los, x, z, w); G.zet(k); G.zet(los);
  // de rode brievenbus op de hoek bij de straat
  k.verf([206, 72, 34]).blok(48.6, 0.3, 8.6, 49.7, 1.35, 9.1).verf([120, 124, 126]).blok(48.75, 0, 8.7, 48.9, 0.3, 9).blok(49.4, 0, 8.7, 49.55, 0.3, 9); los.verf([40, 40, 42]).blok(48.75, 1.1, 9.1, 49.1, 1.14, 9.11).blok(49.2, 1.1, 9.1, 49.55, 1.14, 9.11);
  // plantenbakken op het bordes, bij het glas
  for (const x of [27.2, 30.9, 41.4]) { k.verf([64, 67, 70]).ring(x, 0.7, 0.3, 0.4, BORDES, BORDES + 0.72, 9); bladstruik(k, los, x, 0.7, 0.42, BORDES + 1.05, HAAG, BLAD.liguster, 30, 0.3); }
  k.zet(); los.zet();
}
/** De hagen tussen de vakken van de parkeerplaats, in meters oost en noord op de kaart. */
const HAGEN: Vlak[] = [[[-86.4, 177.2], [-46.6, 165.6], [-48.8, 158.6]], [[-110.9, 171.4], [-115, 156.6]], [[-93.8, 167.4], [-98.5, 151.4]], [[-82.9, 163], [-86.9, 148.2]], [[-66.4, 158.2], [-70.7, 142.8]], [[-49.4, 157.4], [-54, 138.8], [-60.2, 140.4]], [[-130.9, 160.2], [-99.2, 151.2]], [[-91, 148.4], [-62.4, 140.2]], [[-131.4, 161.4], [-125.6, 183.6]]];
export function parkeerhagen(k: Bouwer, los: Bouwer) { k.zet(); los.zet(); for (const h of HAGEN) for (let i = 0; i < h.length - 1; i++) bladheg(k, los, [h[i][0], -h[i][1]], [h[i + 1][0], -h[i + 1][1]], 0.95, 0.75, HAAG, i % 2 ? BLAD.donker : BLAD.liguster, 5, 0.46); }
