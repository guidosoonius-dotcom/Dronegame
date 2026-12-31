// Los spul op straat en aan boord: kisten, zakken, manden, karren en stapels.
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, EIK, H, HOUT, tint, type Timmer, type Werk } from './hout';

export function kist(t: Timmer, x: number, y: number, z: number, l: number, h: number, b: number, a: number, k: Kleur = [158, 126, 86], mat: number = H.lig) { return t.even(x, y, z, a, () => { t.verf(k, mat).blok(-l / 2, 0, -b / 2, l / 2, h, b / 2, 'o'); if (mat === H.lig && l > 0.7) t.verf(tint(k, 0.72), H.balk).blok(-l / 2 - 0.02, 0, -b / 2 - 0.02, -l / 2 + 0.09, h + 0.02, b / 2 + 0.02, 'o').blok(l / 2 - 0.09, 0, -b / 2 - 0.02, l / 2 + 0.02, h + 0.02, b / 2 + 0.02, 'o'); }); }
export function zak(t: Timmer, x: number, y: number, z: number, r: () => number) { const k = tint([176, 152, 112], 0.82 + 0.25 * r()), s = 0.9 + 0.2 * r(); return t.even(x, y, z, r() * 6, () => t.verf(k, MAT.doek).romp([[0, 0.38 * s, 0.24 * s], [0.14, 0.42 * s, 0.28 * s], [0.27, 0.3 * s, 0.2 * s], [0.33, 0.1, 0.08, 0.02, 0.06], [0.38, 0.045, 0.045, 0.03, 0.08], [0.47, 0.1, 0.07, 0.05, 0.11]], 7)); }
export function mand(t: Timmer, x: number, y: number, z: number, d: number, h: number, inhoud?: Kleur, r?: () => number) { t.verf([164, 130, 82], H.riet).ring(x, z, d * 0.36, d * 0.5, y, y + h, 9, 0.5, true).ring(x, z, d * 0.44, d * 0.34, y + h, y + h * 0.5, 9, 0.5, true); if (inhoud) { t.verf(inhoud, MAT.plant - 8); t.verf(inhoud, 0); for (let i = 0; i < 5; i++) { const a = i * 1.3, q = r ? r() : 0.5; t.romp([[y + h - 0.07, 0.02, 0.02, z + Math.sin(a) * d * 0.22, x + Math.cos(a) * d * 0.22], [y + h, 0.1, 0.1, z + Math.sin(a) * d * 0.22, x + Math.cos(a) * d * 0.22], [y + h + 0.09 + q * 0.03, 0.02, 0.02, z + Math.sin(a) * d * 0.22, x + Math.cos(a) * d * 0.22]], 5); } } return t; }
/** De bak van een kar, met zijn bomen naar +x en wat erop ligt. `ingespannen`: de bomen hangen aan een paard, anders rusten ze op de grond. */
export function karbak(t: Timmer, lading: 'zak' | 'ton' | 'steen' | 'hooi' | 'leeg', ingespannen: boolean, r: () => number) {
  const k = tint(HOUT[1], 0.95);
  t.verf(k, H.plank).blok(-1.4, 0.72, -0.62, 1.4, 0.8, 0.62).verf(tint(k, 0.86), H.lig); for (const s of [-1, 1]) t.blok(-1.4, 0.8, s * 0.62 - 0.03, 1.4, 1.22, s * 0.62 + 0.03).verf(EIK, H.balk).balk([-1.3, 0.7, s * 0.52], [ingespannen ? 3.4 : 2.9, ingespannen ? 0.95 : 0.1, s * 0.46], 0.09).verf(tint(k, 0.86), H.lig); t.blok(-1.43, 0.8, -0.62, -1.37, 1.2, 0.62); t.verf(EIK, H.balk).balk([0, 0.66, -0.95], [0, 0.66, 0.95], 0.1);
  for (let i = 0; i < (lading === 'leeg' ? 0 : lading === 'hooi' ? 1 : 7); i++) { const px = -1 + (i % 4) * 0.66, pz = i % 2 ? 0.27 : -0.27, py = i > 3 ? 1.1 : 0.8; if (lading === 'zak') zak(t, px, py, pz, r); else if (lading === 'ton') { t.verf(HOUT[1], H.balk).ton(px, 0.8, pz, 0.27, 0.7, false, 8); if (i > 3) break; } else if (lading === 'steen') kist(t, px, py, pz, 0.5, 0.34, 0.4, r() * 0.3, [216, 206, 180], MAT.steen); else t.verf([190, 166, 96], H.riet).romp([[0.8, 1.3, 0.58], [1.5, 1.5, 0.75], [2.1, 1.1, 0.55], [2.35, 0.3, 0.2]], 9); }
}
/** Kar met twee wielen; de bomen wijzen naar plaatselijk +x. */
export function kar(w: Werk, x: number, y: number, a: number, lading: 'zak' | 'ton' | 'steen' | 'hooi' | 'leeg', ingespannen = true) {
  const t = w.vast; t.langs(x, y, 0, a); w.vorm.langs(x, y, 0, a); w.vorm.nr = -2; w.vorm.blok(-1.4, 0.3, -0.9, 1.4, 1.35, 0.9, 'o'); if (ingespannen) w.vorm.blok(2.2, 0, -0.35, 4.3, 1.75, 0.35, 'o');
  karbak(t, lading, ingespannen, dobbel(Math.round(x * 13 + y * 7))); t.verf(tint(HOUT[1], 0.82), H.lig); for (const s of [-1, 1]) t.wiel(0, 0.66, s * 0.84, 0.66, 0.09, 8);
}
/** Een hoop vaten, kisten en zakken door elkaar. */
export function hoop(w: Werk, x: number, y: number, n: number, zaad: number, straal = 2.2) {
  const t = w.vast, r = dobbel(zaad); t.langs(x, y, 0, r() * 6); w.vorm.langs(x, y, 0, 0); w.vorm.nr = -1; w.vorm.blok(-straal * 0.6, 0, -straal * 0.6, straal * 0.6, 0.9, straal * 0.6, 'o');
  for (let i = 0; i < n; i++) { const a = i * 2.4, d = straal * Math.sqrt((i + 0.3) / n), px = Math.cos(a) * d, pz = Math.sin(a) * d, q = r(); if (q < 0.45) t.verf(tint(HOUT[1], 0.85 + 0.3 * r()), H.balk).ton(px, 0, pz, 0.36, 0.92, r() < 0.2, 9); else if (q < 0.75) kist(t, px, 0, pz, 0.7 + 0.5 * r(), 0.5 + 0.35 * r(), 0.6 + 0.2 * r(), r() * 3); else { zak(t, px, 0, pz, r); if (r() < 0.6) zak(t, px + 0.12, 0.28, pz, r); } }
}
