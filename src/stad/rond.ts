// Dingen die van dichtbij echt rond moeten zijn: kazen, ballonnen, sneeuwpoppen en de grote kerstballen onder de boom.
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { bal } from './lichtjes';

type V = [number, number, number];
const VERF: Kleur = [255, 255, 255], SNEEUW: Kleur = [246, 249, 255], ROOD: Kleur = [186, 40, 44], ROOM: Kleur = [240, 230, 208], KOOL: Kleur = [26, 26, 30], TAK: Kleur = [92, 66, 44];

/** Een gladde bol. */
export const bol = (b: Bouwer, x: number, y: number, z: number, r: number, n = 8, ringen = 5) => b.romp(Array.from({ length: ringen + 1 }, (_, i): [number, number, number, number, number] => { const a = (i / ringen - 0.5) * Math.PI; return [y + Math.sin(a) * r, Math.max(0.002, Math.cos(a) * r), Math.max(0.002, Math.cos(a) * r), z, x]; }), n);

/** Een Goudse kaas van 45 centimeter: een bolle zijkant, een zachte rand en het kaasmerk bovenop. De was krijgt per kaas zijn eigen kleur. */
export function kaas(dicht: boolean) {
  const n = dicht ? 26 : 12, R = 0.225, H = 0.145, rij = dicht ? [[0, 0.9], [0.07, 0.95], [0.22, 0.987], [0.5, 1], [0.78, 0.987], [0.93, 0.95], [1, 0.885]] : [[0, 0.93], [0.5, 1], [1, 0.89]], top = rij[rij.length - 1][1] * R;
  const b = new Bouwer().verf(VERF, MAT.glans).romp(rij.map(([y, r]) => [y * H, r * R, r * R]), n).schijf(0, H, 0, top, n); if (dicht) b.verf([176, 104, 34]).schijf(0.02, H + 0.0015, 0.01, 0.047, 14).verf([232, 186, 96]).schijf(0.02, H + 0.0025, 0.01, 0.038, 14); return b.bouw();
}

/** Een ballon met een knoopje; `q` is de straal. */
export function ballon(b: Bouwer, [x, y, z]: V, q: number, kleur: Kleur) {
  b.verf(kleur, MAT.glans).romp([[-1.24, 0.04], [-1.12, 0.2], [-0.86, 0.57], [-0.45, 0.89], [0, 1], [0.42, 0.91], [0.76, 0.65], [0.95, 0.31], [1, 0.02]].map(([h, r]) => [y + h * q, r * q, r * q, z, x]), 14).ring(x, z, 0.1 * q, 0.04 * q, y - 1.33 * q, y - 1.23 * q, 6);
}

/** Een sneeuwpop van 1,4 meter, met de hand gerold: niet overal even rond. */
export function sneeuwpop(b: Bouwer, { x, z, hoek, maat }: { x: number; z: number; hoek: number; maat: number }, nr = 0) {
  b.matrix(new Matrix4().makeRotationY(hoek).scale({ x: maat, y: maat, z: maat } as never).setPosition(x, 0, z)).verf(SNEEUW); const m = 9, n = 18;
  for (const [i, [y, r]] of [[0.25, 0.31], [0.665, 0.225], [0.98, 0.155]].entries()) b.net(Array.from({ length: m + 1 }, (_, j) => { const t = (j / m) * Math.PI, s = Math.max(0.004, Math.sin(t) * r); return [y - Math.cos(t) * r * 0.93, s, s]; }), Array.from({ length: n }, (_, j) => (j / n) * 2 * Math.PI), (h, _, j) => ({ r: r * 0.045 * Math.sin((j / m) * Math.PI) * (Math.sin(h * 2 + nr + i * 2) * Math.cos(j * 0.8 + nr) + 0.6 * Math.sin(h * 5 + j * 1.7 + nr * 3 + i)) }));
  b.verf([238, 242, 250]).romp([[0, 0.42, 0.4], [0.05, 0.36, 0.34], [0.09, 0.24, 0.22]], 14); // opgehoopte sneeuw aan zijn voet
  const neus = (k: number): V => { const a = (k / 7) * 2 * Math.PI; return [Math.cos(a) * 0.021, 0.975 + Math.sin(a) * 0.021, 0.145]; }; b.verf([232, 116, 34], MAT.dier); for (let k = 0; k < 7; k++) b.drie(neus(k), neus(k + 1), [0.012, 0.955, 0.295]);
  b.verf(KOOL, MAT.dier); for (const s of [-1, 1]) bol(b, s * 0.055, 1.025, 0.139, 0.018, 7, 4); for (let i = 0; i < 5; i++) bol(b, (i - 2) * 0.03, 0.915 + 0.006 * (i - 2) ** 2, 0.141, 0.0095, 6, 3); for (const [y, d] of [[0.76, 0.204], [0.67, 0.226], [0.58, 0.208]]) bol(b, 0.004, y, d, 0.018, 7, 4);
  for (let i = 0; i < 4; i++) b.verf(i % 2 ? ROOM : ROOD, MAT.doek).romp([[0.822 + i * 0.016, 0.166 + (i === 0 ? 0 : 0.012), 0.166 + (i === 0 ? 0 : 0.012)], [0.838 + i * 0.016, 0.178 - (i === 3 ? 0.014 : 0), 0.178 - (i === 3 ? 0.014 : 0)]], 18); // zijn sjaal
  const S = (u: number, v: number): V => [0.045 + u * 0.075 + v * 0.03, 0.85 - v * 0.27, 0.172 + 0.075 * Math.sin(Math.min(1, v * 1.4) * 1.5)]; for (let i = 0; i < 6; i++) { const [p, q] = [i / 6, (i + 1) / 6]; b.verf(i % 2 ? ROOM : ROOD, MAT.doek).vlak(S(0, q), S(1, q), S(1, p), S(0, p)); } b.verf(ROOD, MAT.doek); for (let i = 0; i < 5; i++) { const [a, c] = [S(i / 5 + 0.03, 1), S(i / 5 + 0.15, 1)]; b.vlak([a[0], a[1] - 0.04, a[2]], [c[0], c[1] - 0.04, c[2]], c, a); }
  b.verf(KOOL, MAT.doek).ring(0, 0, 0.185, 0.19, 1.09, 1.102, 20, 0.5, true).schijf(0, 1.102, 0, 0.19, 20).ring(0, 0, 0.112, 0.105, 1.1, 1.2, 18, 0.5, true).ring(0, 0, 0.105, 0.118, 1.2, 1.31, 18, 0.5, true).schijf(0, 1.31, 0, 0.118, 18).verf(ROOD, MAT.doek).ring(0, 0, 0.116, 0.111, 1.104, 1.14, 18, 0.5, true); // een hoge hoed
  b.verf(TAK).staaf([-0.19, 0.72, 0.03], [-0.47, 0.88, 0.1], 0.012, 5).staaf([-0.4, 0.84, 0.08], [-0.5, 0.8, 0.17], 0.007, 4).staaf([-0.42, 0.85, 0.085], [-0.45, 0.96, 0.09], 0.007, 4).staaf([0.19, 0.7, 0.03], [0.46, 0.63, 0.15], 0.012, 5).staaf([0.4, 0.647, 0.12], [0.5, 0.7, 0.17], 0.007, 4).staaf([0.4, 0.647, 0.12], [0.45, 0.55, 0.18], 0.007, 4); b.zet(); return b;
}

/** Drie kerstballen zo groot als een skippybal, die onder de boom in de sneeuw liggen. Een rondje kan niet groter dan 31 centimeter, dus de groep zet ze `REUS` keer zo groot neer. */
export const REUS = 1.6;
export function reuzenballen(plekken: { x: number; z: number; r: number; hoek: number }[]) {
  const b = new Bouwer(); plekken.forEach(({ x, z, r, hoek }, i) => {
    const q = r / REUS, X = x / REUS, Z = z / REUS, as: V = [Math.sin(hoek) * 0.62, 0.62, Math.cos(hoek) * 0.62], l = Math.hypot(...as), P = (d: number): V => [X + (as[0] / l) * d, q * 0.94 + (as[1] / l) * d, Z + (as[2] / l) * d]; b.zet(); bal(b, X, q * 0.94, Z, q, [0, 1, 3][i % 3]);
    b.verf([226, 176, 84], MAT.glans).staaf(P(q * 0.93), P(q * 1.13), q * 0.2, 12).staaf(P(q * 1.13), P(q * 1.15), q * 0.17, 12); const top = P(q * 1.24), u: V = [Math.cos(hoek), 0, -Math.sin(hoek)], w: V = [as[0] / l, as[1] / l, as[2] / l], O = (k: number): V => { const a = (k / 10) * 2 * Math.PI, c = Math.cos(a) * q * 0.11, s = Math.sin(a) * q * 0.11; return [top[0] + u[0] * c + w[0] * s, top[1] + w[1] * s, top[2] + u[2] * c + w[2] * s]; }; for (let k = 0; k < 10; k++) b.staaf(O(k), O(k + 1), q * 0.022, 4);
  }); return b.bouw();
}
