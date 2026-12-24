// Personenauto's, bestelbussen, vrachtwagens en lijnbussen. De neus wijst naar +z, wit is de lakkleur van het exemplaar zelf.
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';

type P = [number, number, number];
const LAK: Kleur = [255, 255, 255], RUIT: Kleur = [26, 32, 38], ZWART: Kleur = [26, 27, 30], GRIJS: Kleur = [120, 124, 130];
/** Lakkleuren, zoals ze hier op de parkeerplaats staan: vooral grijs, zwart, wit en blauw. */
export const LAKKEN: Kleur[] = [[44, 46, 50], [150, 154, 160], [206, 208, 210], [96, 100, 106], [30, 48, 78], [62, 66, 72], [226, 226, 224], [128, 34, 34], [54, 84, 112], [84, 88, 84], [38, 40, 44], [176, 178, 180]];
export const LAADBAK: Kleur[] = [[232, 232, 228], [206, 210, 214], [70, 96, 130], [188, 60, 48], [226, 196, 120], [86, 118, 98]];

/** Een doorsnede: plek langs de auto, halve breedte, onderkant, schouder, dak en halve breedte van het dak. */
type Snee = [z: number, b: number, laag: number, schouder: number, dak: number, db: number];
function schil(b: Bouwer, s: Snee[], glas: (i: number) => { zij: boolean; op: boolean }) {
  const Q = (i: number, k: 0 | 1 | 2, kant: number): P => { const [z, w, l, h, d, dw] = s[i]; return k === 0 ? [w * 0.96 * kant, l, z] : k === 1 ? [w * kant, h, z] : [(d > h + 0.02 ? dw : w * 0.94) * kant, d, z]; };
  for (let i = 0; i < s.length - 1; i++) { const g = glas(i); for (const k of [1, -1]) { const vl = (...p: P[]) => b.vlak(...(k > 0 ? p : p.reverse())); b.verf(LAK, MAT.glans); vl(Q(i + 1, 0, k), Q(i, 0, k), Q(i, 1, k), Q(i + 1, 1, k)); b.verf(g.zij ? RUIT : LAK, MAT.glans); vl(Q(i + 1, 1, k), Q(i, 1, k), Q(i, 2, k), Q(i + 1, 2, k)); }
    b.verf(g.op ? RUIT : LAK, MAT.glans).vlak(Q(i, 2, -1), Q(i, 2, 1), Q(i + 1, 2, 1), Q(i + 1, 2, -1)); }
  const n = s.length - 1; b.verf(LAK, MAT.glans).vlak(Q(n, 0, -1), Q(n, 0, 1), Q(n, 1, 1), Q(n, 1, -1)).vlak(Q(0, 0, 1), Q(0, 0, -1), Q(0, 1, -1), Q(0, 1, 1)); if (s[0][4] > s[0][3] + 0.1) b.verf(RUIT, MAT.glans).vlak(Q(0, 1, 1), Q(0, 1, -1), Q(0, 2, -1), Q(0, 2, 1)); if (s[n][4] > s[n][3] + 0.1) b.verf(RUIT, MAT.glans).vlak(Q(n, 1, -1), Q(n, 1, 1), Q(n, 2, 1), Q(n, 2, -1));
}
function wielen(b: Bouwer, assen: number[], half: number, r: number, grof: boolean) {
  const n = grof ? 5 : 11; for (const z of assen) for (const k of [1, -1]) { const x = half * k, P = (i: number, q: number, dx: number): P => { const a = (i / n) * Math.PI * 2 + 0.3; return [x + dx * k, r + Math.cos(a) * q, z + Math.sin(a) * q * k]; };
    for (let i = 0; i < n; i++) { b.verf(ZWART).drie(P(i, 0, 0.01), P(i, r, 0.01), P(i + 1, r, 0.01)); if (!grof) b.vlak(P(i, r, 0.01), P(i, r, -0.2), P(i + 1, r, -0.2), P(i + 1, r, 0.01)).verf([164, 168, 172], MAT.glans).drie(P(i, 0, 0.03), P(i, r * 0.62, 0.02), P(i + 1, r * 0.62, 0.02)); } }
}
/** Donker eronder: zo staat hij op de weg en zweeft hij er niet boven. Onder een auto ligt geen sneeuw, net als op een dier. */
const eronder = (b: Bouwer, w: number, z0: number, z1: number) => b.verf([16, 16, 18], MAT.dier).vlak([-w, 0.03, z1], [w, 0.03, z1], [w, 0.03, z0], [-w, 0.03, z0]);
const lamp = (b: Bouwer, k: Kleur, x: number, y: number, z: number, w: number, h: number, voor: boolean) => { b.verf(k, MAT.lamp); for (const s of [1, -1]) { const p: P[] = [[s * x - w, y - h, z], [s * x + w, y - h, z], [s * x + w, y + h, z], [s * x - w, y + h, z]]; b.vlak(...(voor ? p : p.reverse())); } };
const KOP: Kleur = [255, 246, 222], ACHTER: Kleur = [196, 22, 20];

/** 0 personenauto, 1 bestelbus, 2 vrachtwagen met oplegger, 3 lijnbus. */
export function auto(soort: number, grof = false) {
  const b = new Bouwer();
  if (soort === 0) {
    schil(b, [[-2.12, 0.82, 0.36, 0.86, 0.88, 0.6], [-1.92, 0.88, 0.28, 0.96, 1.04, 0.6], [-1.28, 0.9, 0.24, 0.95, 1.43, 0.6], [0.1, 0.9, 0.22, 0.93, 1.46, 0.61], [0.98, 0.9, 0.24, 0.92, 0.94, 0.72], [1.86, 0.86, 0.28, 0.76, 0.78, 0.7], [2.12, 0.74, 0.34, 0.6, 0.62, 0.6]], i => ({ zij: i >= 1 && i <= 3, op: i === 1 || i === 3 }));
    wielen(b, [-1.32, 1.32], 0.89, 0.32, grof); eronder(b, 0.98, -2.2, 2.2); lamp(b, KOP, 0.58, 0.66, 2.07, 0.15, 0.055, true); lamp(b, ACHTER, 0.64, 0.8, -2.13, 0.16, 0.06, false);
    if (!grof) { b.verf([24, 25, 28]).vlak([-0.55, 0.36, 2.13], [0.55, 0.36, 2.13], [0.52, 0.52, 2.13], [-0.52, 0.52, 2.13]).verf([232, 186, 60]).vlak([-0.26, 0.4, 2.14], [0.26, 0.4, 2.14], [0.26, 0.5, 2.14], [-0.26, 0.5, 2.14]).vlak([0.26, 0.5, -2.14], [-0.26, 0.5, -2.14], [-0.26, 0.61, -2.14], [0.26, 0.61, -2.14]); b.verf(LAK, MAT.glans); for (const s of [1, -1]) { b.blok(s * 0.98 - 0.09, 0.9, 0.62, s * 0.98 + 0.09, 1.04, 0.74); b.staaf([s * 0.9, 0.95, -0.46], [s * 0.615, 1.44, -0.46], 0.035, 3); } }
  } else if (soort === 1) {
    schil(b, [[-2.6, 0.95, 0.34, 1.05, 2.2, 0.84], [0.72, 0.97, 0.3, 1.05, 2.26, 0.85], [1.5, 0.97, 0.3, 1.12, 2.12, 0.8], [2.02, 0.95, 0.3, 1.18, 1.3, 0.82], [2.56, 0.9, 0.36, 0.92, 0.94, 0.8]], i => ({ zij: i === 1 || i === 2, op: i === 2 }));
    wielen(b, [-1.7, 1.72], 0.95, 0.35, grof); eronder(b, 1.04, -2.66, 2.62); lamp(b, KOP, 0.7, 0.82, 2.57, 0.15, 0.08, true); lamp(b, ACHTER, 0.86, 1.1, -2.62, 0.06, 0.2, false);
  } else if (soort === 2) {
    b.verf(LAK, MAT.glans).blok(-1.27, 1.08, -7.2, 1.27, 3.98, 5.0, 'o').verf([60, 62, 66]).blok(-1.18, 0.86, -7.1, 1.18, 1.08, 5.0); b.verf([196, 200, 206], MAT.glans).blok(-1.22, 0.5, 5.5, 1.22, 3.1, 7.4, 'o').vlak([-1.2, 3.1, 7.4], [1.2, 3.1, 7.4], [1.2, 3.9, 5.6], [-1.2, 3.9, 5.6]);
    b.verf(RUIT, MAT.glans).vlak([-1.1, 1.75, 7.42], [1.1, 1.75, 7.42], [1.06, 2.72, 7.42], [-1.06, 2.72, 7.42]).vlak([1.24, 1.75, 7.2], [1.24, 1.75, 6.2], [1.24, 2.65, 6.2], [1.24, 2.65, 7.2]).vlak([-1.24, 1.75, 6.2], [-1.24, 1.75, 7.2], [-1.24, 2.65, 7.2], [-1.24, 2.65, 6.2]); wielen(b, [-5.9, -4.6, -3.3, 4.2, 6.6], 1.2, 0.5, grof);
    eronder(b, 1.3, -7.2, 7.4); lamp(b, KOP, 0.92, 0.78, 7.43, 0.18, 0.1, true); lamp(b, ACHTER, 0.98, 0.95, -7.22, 0.22, 0.07, false); if (!grof) b.verf([236, 200, 60]).vlak([1.28, 1.02, -7], [1.28, 1.02, 4.9], [1.28, 1.08, 4.9], [1.28, 1.08, -7]).vlak([-1.28, 1.02, 4.9], [-1.28, 1.02, -7], [-1.28, 1.08, -7], [-1.28, 1.08, 4.9]);
  } else {
    b.verf(LAK, MAT.glans).blok(-1.26, 0.32, -6, 1.26, 1.18, 6, 'o').blok(-1.24, 2.72, -5.96, 1.24, 3.1, 5.96, 'o').verf(RUIT, MAT.glans).blok(-1.25, 1.18, -5.98, 1.25, 2.72, 5.99, 'ob').verf([222, 224, 226], MAT.glans).blok(-0.9, 3.1, -4.6, 0.9, 3.34, 1.2, 'o');
    b.verf(GRIJS, MAT.glans); for (const s of [1, -1]) for (const z of [-4, -2, 0, 2.2, 4]) b.blok(s * 1.255 - 0.01, 1.18, z - 0.04, s * 1.255 + 0.01, 2.72, z + 0.04, 'ob'); wielen(b, [-3.4, 3.5], 1.22, 0.48, grof); eronder(b, 1.32, -6, 6); lamp(b, KOP, 0.95, 0.66, 6.01, 0.16, 0.08, true); lamp(b, ACHTER, 1.08, 1.0, -6.02, 0.08, 0.2, false); b.verf([255, 178, 60], MAT.lamp).vlak([-0.7, 2.8, 6], [0.7, 2.8, 6], [0.7, 3.02, 6], [-0.7, 3.02, 6]);
    if (!grof) b.verf([255, 226, 180], MAT.lamp).vlak([-0.5, 2.7, 5.5], [0.5, 2.7, 5.5], [0.5, 2.7, -5.5], [-0.5, 2.7, -5.5]);
  }
  return b.bouw();
}
/** De slagschaduw van een auto: een paar blokken. */
export function autoschim(soort: number) {
  const b = new Bouwer(); if (soort === 0) b.blok(-0.88, 0.2, -2.1, 0.88, 0.9, 2.1).blok(-0.64, 0.9, -1.5, 0.64, 1.44, 0.4); else if (soort === 1) b.blok(-0.95, 0.3, -2.6, 0.95, 2.2, 1.6).blok(-0.93, 0.3, 1.6, 0.93, 1.1, 2.5); else if (soort === 2) b.blok(-1.27, 0.6, -7.2, 1.27, 3.98, 5).blok(-1.2, 0.5, 5.4, 1.2, 3.4, 7.4); else b.blok(-1.25, 0.3, -6, 1.25, 3.1, 6); return b.bouw();
}
