// De grote bewegende stukken: het valhek en de deuren van de Dijkspoort, de mastkraan die over je heen draait, een koopvaarder op de IJssel, het schip in de Haven en de witte steen aan de hijsbalk.
// Waar ze zijn volgt uit TONEEL. Zeker: de mastkraan op het Veerstal, de poort, de hijsbalk en het witte steen. Hoe ze precies bewogen, en wanneer, is eigen keuze.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { MAT } from '../../stad/bouwer';
import type { Roerend } from '../../stad/grapvormen';
import { schip, type Ligging } from '../spel/verloop';
import { BRUGGEN } from './haven';
import { dobbel, EIK, H, IJZER, Timmer, tint, VERS, Werk } from './hout';
import { SH, STADHUIS } from './marktveld';
import { DIJKSPOORT as D, DOORGANG } from './muren';
import { bouwSchip } from './schepen';
import { giek, klem, MASTKRAAN as M, steenHoog, TONEEL, zacht } from './toneel';

const op = (x: number, y: number, h: number, hoek: number) => new Matrix4().makeRotationY(hoek).setPosition(x, h, -y), schuif = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z);
const bouw = (f: (t: Timmer) => void) => () => { const t = new Timmer(); f(t); return t.bouw(); };

// ---- de Dijkspoort, aan de veldkant
export const aanPoort = (u: number, z: number): [x: number, y: number] => [D.x + Math.cos(D.hoek) * u + Math.sin(D.hoek) * z, D.y + Math.sin(D.hoek) * u - Math.cos(D.hoek) * z];
const VELD = op(D.x, D.y, 0, D.hoek).multiply(new Matrix4().makeRotationY(-Math.PI / 2)), B = DOORGANG.b, bijPoort = { x: D.x, y: D.y, h: 0, w: 0 };
const hek: Roerend = { ver: 260, straal: 7, bij: bijPoort, stand: (m => () => m.copy(VELD).multiply(schuif(0, TONEEL.aan ? 5.7 * zacht(0.3, 4.4, TONEEL.poort) : 5.7, 0)))(new Matrix4()),
  vorm: bouw(t => { t.verf(tint(IJZER, 0.9), 0); for (let i = -3; i <= 3; i++) t.blok((i * B) / 7 - 0.06, 0.1, 4.75, (i * B) / 7 + 0.06, 5.2, 4.86, '').blok((i * B) / 7 - 0.03, -0.08, 4.77, (i * B) / 7 + 0.03, 0.1, 4.84, ''); for (const h of [0.45, 1.15, 1.85, 2.55, 3.25, 3.95]) t.blok(-B * 0.49, h, 4.74, B * 0.49, h + 0.1, 4.87, ''); }) };
const deur = (s: 1 | -1): Roerend => ({ ver: 260, straal: 7, bij: bijPoort, stand: (m => () => m.copy(VELD).multiply(schuif((s * B) / 2, 0, 5.72)).multiply(new Matrix4().makeRotationY(s * 1.95 * (TONEEL.aan ? zacht(0.2, 3.6, TONEEL.poort) : 1))))(new Matrix4()),
  vorm: bouw(t => { const r = dobbel(s + 9), b = B * 0.49; for (let i = 0; i < 6; i++) t.verf(tint([116, 82, 56], 0.85 + 0.3 * r()), H.plank).blok(-s * (i / 6) * b - (s > 0 ? b / 6 - 0.01 : 0), 0.06, -0.05, -s * (i / 6) * b + (s > 0 ? 0 : b / 6 - 0.01), 3.1 + 0.28 * i, 0.05); t.verf(tint(IJZER, 1.1), 0); for (const h of [0.5, 2.6]) t.blok(s > 0 ? -b : 0, h, -0.07, s > 0 ? 0 : b, h + 0.1, 0.07); }) });

// ---- de mastkraan: een giek aan de vaste mast, met een scheepsmast in een strop
const MAST = { x: M.x, y: M.y, h: 0, w: 0 }, v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), EEN = new Vector3(1, 1, 1), BOVEN = new Vector3(0, 1, 0), q1 = new Quaternion();
/** Een touw van a naar b, uit een staaf van één meter. */
const touw = (m: Matrix4, a: Vector3, b: Vector3) => { const l = v3.copy(b).sub(a).length(); return m.compose(a, q1.setFromUnitVectors(BOVEN, v3.divideScalar(l)), EEN.set(1, l, 1)); };
const TOP = 12.9, punt = (a: number, h: number, uit: Vector3) => uit.set(M.x + Math.cos(a) * TOP, h, -(M.y + Math.sin(a) * TOP)), lastPlek = (uit: Vector3) => { const g = giek(), a = g.hoek + g.slinger; return uit.set(M.x + Math.cos(a) * M.reik, g.last, -(M.y + Math.sin(a) * M.reik)); };
const draad = bouw(t => t.verf([122, 104, 76], 0).staaf([0, 0, 0], [0, 1, 0], 0.035, 5));
const KRAAN: Roerend[] = [
  { ver: 260, straal: 15, bij: MAST, stand: (m => () => m.makeRotationY(giek().hoek).setPosition(M.x, 0, -M.y))(new Matrix4()), vorm: bouw(t => { t.verf(tint(EIK, 1.02), H.balk).balk([0.2, 4.6, 0], [13.2, M.hoog, 0], 0.4).balk([0.2, 10.9, 0], [6.6, 9.3, 0], 0.18).verf([104, 80, 56], H.balk).wiel(TOP, 13.5, 0, 0.38, 0.12, 5).verf([122, 104, 76], 0).staaf([0, 11.9, 0], [13, M.hoog, 0], 0.035, 4).staaf([12.6, 13.4, 0], [0.5, 1.2, 0], 0.03, 4).verf(tint(IJZER, 1), 0).ring(0, 0, 0.36, 0.36, 4.3, 4.9, 10).ring(0, 0, 0.34, 0.34, 10.7, 11.1, 10); }) },
  { ver: 260, straal: 15, bij: MAST, stand: (m => () => touw(m, lastPlek(v1).add(v2.set(0, 2.2, 0)), punt(giek().hoek, 13.2, v2)))(new Matrix4()), vorm: draad },
  { ver: 260, straal: 15, bij: MAST, stand: (m => () => { const g = giek(); lastPlek(v1); return m.makeRotationY(g.hoek + Math.PI / 2 + 0.5 - g.slinger * 2.4).setPosition(v1); })(new Matrix4()), vorm: bouw(t => t.verf([176, 138, 92], H.balk).ring(0, 0, 0, 0, 0, 0.01, 3).balk([-4.6, 0.05, 0], [5.2, -0.05, 0], 0.3).verf([122, 104, 76], 0).staaf([-2.6, 0.1, 0], [0, 2.2, 0], 0.03, 4).staaf([2.6, 0, 0], [0, 2.2, 0], 0.03, 4).ring(-2.6, 0, 0.2, 0.2, -0.16, 0.2, 7).ring(2.6, 0, 0.2, 0.2, -0.2, 0.16, 7)) },
];

// ---- twee schepen onder zeil
const romp = (lang: number, lading: 'ton' | 'zak', zaad: number) => () => { const w = new Werk(); bouwSchip(w, { x: 0, y: 0, hoek: 0, lang, zeil: 'op', lading }, zaad); return w.vast.bouw(); };
const wieg = new Matrix4(), opWater = (m: Matrix4, l: Ligging, t: number) => m.makeRotationY(l.hoek).setPosition(l.x, 0.05 * Math.sin(t * 1.3), -l.y).multiply(wieg.makeRotationX(0.022 * Math.sin(t * 0.9 + 1)));
/** De koopvaarder op de IJssel komt je uit de mist tegemoet. Zonder vlucht vaart hij zijn rondje verder weg. */
export function koopvaarder(tijd: number): Ligging { const s = TONEEL.aan ? klem(TONEEL.tijd * 3.3, 0, 330) : 60 + ((tijd * 2) % 200); return { x: 318 - s, y: -570 - 7 * Math.sin(s / 75), hoek: Math.PI + 0.09 * Math.cos(s / 75), vaart: 1 }; }
const VER = { x: 180, y: -570, h: 0, w: 0 }, VAART = { x: 190, y: -380, h: 0, w: 0 }, WEG = new Matrix4().makeTranslation(0, -60, 0);
const SCHEPEN: Roerend[] = [
  { ver: 420, straal: 170, bij: VER, nat: true, vorm: romp(16, 'zak', 41), stand: (m => t => opWater(m, koopvaarder(t), t))(new Matrix4()) },
  { ver: 240, straal: 70, bij: VAART, nat: true, vorm: romp(10, 'ton', 12), stand: (m => t => { const l = schip(); return l ? opWater(m, l, t) : WEG; })(new Matrix4()) },
];

// ---- de witte steen gaat omhoog langs de steiger
const VOOR = new Matrix4().makeRotationY(Math.atan2(-STADHUIS.ux, STADHUIS.uy)).setPosition(STADHUIS.x, 0, -STADHUIS.y), [HX, HY] = SH(-9.15, -3.2), HIJS = { x: HX, y: HY, h: 0, w: 0 };
/** Het midden van de steen op de kaart; daar kijkt straks iedereen naar. */
export const STEEN = { x: HX, y: HY };
const STEENWERK: Roerend[] = [
  { ver: 170, straal: 9, bij: HIJS, stand: (m => () => m.copy(VOOR).multiply(schuif(-9.15, steenHoog(), -3.2)).multiply(wieg.makeRotationY(TONEEL.markt > 0 ? 0.35 * Math.sin(TONEEL.markt * 0.7) : 0)))(new Matrix4()), vorm: bouw(t => t.verf([232, 222, 196], MAT.steen).blok(-0.62, 0, -0.5, 0.62, 0.95, 0.5).verf(IJZER, 0).staaf([0, 2, 0], [-0.66, 1.3, 0], 0.05, 4).staaf([0, 2, 0], [0.66, 1.3, 0], 0.05, 4).staaf([-0.66, 1.3, 0], [-0.6, 0.6, 0], 0.05, 4).staaf([0.66, 1.3, 0], [0.6, 0.6, 0], 0.05, 4)) },
  { ver: 170, straal: 9, bij: HIJS, stand: (m => () => { const h = steenHoog() + 2; return m.copy(VOOR).multiply(schuif(-9.15, h, -3.2)).scale(v1.set(1, 15.8 - h, 1)); })(new Matrix4()), vorm: draad },
];

export const STUKKEN: Roerend[] = [hek, deur(1), deur(-1), ...KRAAN, ...SCHEPEN, ...STEENWERK];

// ---- vuurkorven, tot de zon erdoor is
/** Oost, hoogte van het vuur, noord. */
export const VUUR: [x: number, h: number, y: number][] = (() => {
  const P = (u: number, z: number, h = 2.3): [number, number, number] => { const [x, y] = aanPoort(u, z); return [x, h, y]; }, brug = (b: (typeof BRUGGEN)[number], l: number, z: number): [number, number, number] => [b.x + Math.cos(b.hoek) * l + Math.sin(b.hoek) * z, 3.3, b.y + Math.sin(b.hoek) * l - Math.cos(b.hoek) * z];
  return [P(-6.3, -2.9, 3.4), P(-6.3, 2.9, 3.4), P(-14, 2.35), P(-26, -2.35), P(-38, 2.35), P(-51, -2.35), [-93, 2.3, -552.6], [-58, 2.3, -541.6], [-22, 2.3, -541.8], [26, 2.3, -520.2], [135, 2.3, -519.5], [174, 2.3, -520.5], [232, 2.3, -511.5], [223, 2.3, -507], ...[-9, 9].flatMap(l => [brug(BRUGGEN[0], l, 2.15), brug(BRUGGEN[1], l, 2.15)])];
})();
/** De korven zelf: een ijzeren mand op een paal. */
export function bouwVuren(w: Werk) { for (const [x, h, y] of VUUR) { const t = w.vast, b = h > 3 && h < 3.35 ? 1.3 : h > 3.35 ? 2.2 : 0; t.langs(x, y, 0, x).verf(tint(VERS, 0.6), H.balk).balk([0, b, 0], [0, h - 0.3, 0], 0.1).verf(tint(IJZER, 0.9), 0).ring(0, 0, 0.12, 0.24, h - 0.34, h - 0.02, 7, 0.5, true); for (let i = 0; i < 4; i++) { const a = i * 1.57; t.staaf([Math.cos(a) * 0.2, h - 0.1, Math.sin(a) * 0.2], [Math.cos(a) * 0.26, h + 0.16, Math.sin(a) * 0.26], 0.018, 3); } } }
