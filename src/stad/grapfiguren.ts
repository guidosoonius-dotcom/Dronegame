// De figuren uit de Goudse grapjes: muizen, een dikke kat, een hond, een olifant, kabouters, vazen, een kaas en een roeiboot. Waar ze staan en wat ze uithalen staat in verstopt.ts.
import { Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three';
import { MAT, type Bouwer, type Kleur, type Schijf } from './bouwer';
import type { V3 } from './grapvormen';
import { bol } from './rond';

export const WIT: Kleur = [244, 244, 240], ZWART: Kleur = [24, 24, 28], GOUD: Kleur = [230, 178, 70], HOUT: Kleur = [146, 98, 58], KAAS: Kleur = [230, 164, 48], ROZE: Kleur = [232, 156, 148], STAAL: Kleur = [188, 192, 196], STEEN: Kleur = [176, 166, 144];
export const TAU = 2 * Math.PI, OMHOOG = new Vector3(0, 1, 0), EEN = new Vector3(1, 1, 1);

/** Een ei met de lange as waar je wilt: het midden en de drie stralen. */
export const ei = (b: Bouwer, x: number, y: number, z: number, rx: number, ry: number, rz: number, n = 12, ringen = 7) => b.romp(Array.from({ length: ringen + 1 }, (_, i): Schijf => { const a = (i / ringen - 0.5) * Math.PI, c = Math.max(0.012, Math.cos(a)); return [y + Math.sin(a) * ry, rx * c, rz * c, z, x]; }), n);
/** Een gladde buis van p naar q in het stelsel `m`, die dunner of dikker mag worden. Zet het stelsel daarna terug. */
export function buis(b: Bouwer, m: Matrix4, p: V3, q: V3, r0: number, r1 = r0, n = 8) {
  const P = new Vector3(...p), d = new Vector3(...q).sub(P), l = d.length(); return b.matrix(m.clone().multiply(new Matrix4().compose(P, new Quaternion().setFromUnitVectors(OMHOOG, d.normalize()), EEN))).ring(0, 0, r0, r1, 0, l, n, 0.5, true).matrix(m);
}
/** Een arm, poot, slurf of staart: buizen langs de punten, met ronde gewrichten ertussen en een ronde punt eraan. */
export function lid(b: Bouwer, m: Matrix4, p: V3[], dik: number[], n = 8) { for (let i = 0; i < p.length; i++) { if (i) buis(b, m, p[i - 1], p[i], dik[i - 1], dik[i], n); if (i) bol(b, ...p[i], dik[i], n, 4); } return b; }
/** Een ring als een donut, plat om de verticale as. */
export function donut(b: Bouwer, y: number, R: number, r: number, n = 24, k = 8) {
  const P = (i: number, j: number): V3 => { const a = (i / n) * TAU, c = (j / k) * TAU; return [Math.cos(a) * (R + r * Math.cos(c)), y + r * Math.sin(c), Math.sin(a) * (R + r * Math.cos(c))]; }, N = (i: number, j: number): V3 => { const a = (i / n) * TAU, c = (j / k) * TAU; return [Math.cos(a) * Math.cos(c), Math.sin(c), Math.sin(a) * Math.cos(c)]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) b.drie(P(i, j), P(i, j + 1), P(i + 1, j + 1), [N(i, j), N(i, j + 1), N(i + 1, j + 1)]).drie(P(i, j), P(i + 1, j + 1), P(i + 1, j), [N(i, j), N(i + 1, j + 1), N(i + 1, j)]); return b;
}
/** Neemt een vorm die al klaar was over in deze bouwer, op de plek van `m`. */
export function neemOver(b: Bouwer, m: Matrix4, g: BufferGeometry) {
  const p = g.attributes.position, n = g.attributes.normal, k = g.attributes.aKleur.array; b.matrix(m); for (let i = 0; i < p.count; i += 3) { const V = [0, 1, 2].map((j): V3 => [p.getX(i + j), p.getY(i + j), p.getZ(i + j)]), N = [0, 1, 2].map((j): V3 => [n.getX(i + j), n.getY(i + j), n.getZ(i + j)]); b.verf([k[i * 4], k[i * 4 + 1], k[i * 4 + 2]], k[i * 4 + 3]).drie(V[0], V[1], V[2], N); } return b;
}

/** Een Goudse kaas van straal `r`, met zijn bolle kant en het kaasmerk erop. `onder`: ook de onderkant, voor kazen die je van beneden ziet. */
export function kaas(b: Bouwer, m: Matrix4, r: number, h: number, was: Kleur = KAAS, n = 22, onder = false) {
  b.matrix(m).verf(was, MAT.glans).romp([[0, 0.88], [0.08, 0.95], [0.26, 0.99], [0.5, 1], [0.74, 0.99], [0.92, 0.95], [1, 0.88]].map(([y, q]): Schijf => [y * h, q * r, q * r]), n).schijf(0, h, 0, r * 0.88, n); if (onder) for (let i = 0; i < n; i++) { const P = (j: number): V3 => [Math.cos((j / n) * TAU) * r * 0.88, 0, Math.sin((j / n) * TAU) * r * 0.88]; b.drie([0, 0, 0], P(i), P(i + 1)); }
  return b.verf([176, 104, 34]).schijf(r * 0.06, h + 0.004, r * 0.05, r * 0.24, 16).verf([236, 194, 104]).schijf(r * 0.06, h + 0.008, r * 0.05, r * 0.19, 16);
}

/** Een muis van zestig centimeter die naar +z rent. */
export function muis(b: Bouwer, m: Matrix4, vacht: Kleur) {
  b.matrix(m).verf(vacht, MAT.dier); ei(b, 0, 0.2, -0.02, 0.15, 0.16, 0.27, 11, 6); ei(b, 0, 0.24, 0.27, 0.11, 0.11, 0.15, 10, 6); ei(b, 0, 0.215, 0.4, 0.055, 0.05, 0.08, 8, 4); b.verf(ROZE, MAT.dier); bol(b, 0, 0.225, 0.485, 0.024, 6, 4);
  for (const s of [-1, 1]) { b.verf(vacht, MAT.dier); ei(b, s * 0.105, 0.37, 0.22, 0.09, 0.095, 0.022, 10, 5); b.verf(ROZE, MAT.dier).rondel(s * 0.105, 0.37, 0.246, 0.064, 10); for (const z of [0.16, -0.18]) ei(b, s * 0.11, 0.04, z, 0.04, 0.045, 0.085, 6, 3); b.verf(ZWART, MAT.glans); bol(b, s * 0.062, 0.29, 0.375, 0.022, 6, 4); }
  b.verf(ROZE, MAT.dier); return lid(b, m, [[0, 0.17, -0.26], [0.05, 0.1, -0.42], [-0.03, 0.09, -0.58], [0.06, 0.16, -0.72]], [0.022, 0.018, 0.014, 0.008], 5);
}
/** De muis die de weg wijst: hij staat rechtop, met een vlaggetje in de lucht en zijn andere poot vooruit. */
export function gids(b: Bouwer, m: Matrix4, vacht: Kleur) {
  b.matrix(m).verf(vacht, MAT.dier); ei(b, 0, 0.27, 0, 0.15, 0.25, 0.14, 11, 6); ei(b, 0, 0.59, 0.05, 0.12, 0.11, 0.14, 10, 6); ei(b, 0, 0.57, 0.17, 0.055, 0.05, 0.08, 8, 4); b.verf([222, 214, 204], MAT.dier); ei(b, 0, 0.25, 0.05, 0.1, 0.17, 0.11, 9, 5); b.verf(ROZE, MAT.dier); bol(b, 0, 0.58, 0.255, 0.026, 6, 4);
  for (const s of [-1, 1]) { b.verf(vacht, MAT.dier); ei(b, s * 0.12, 0.74, 0.02, 0.1, 0.105, 0.022, 10, 5); b.verf(ROZE, MAT.dier).rondel(s * 0.12, 0.74, 0.046, 0.07, 10); ei(b, s * 0.09, 0.03, 0.09, 0.05, 0.035, 0.11, 6, 3); b.verf(ZWART, MAT.glans); bol(b, s * 0.065, 0.63, 0.15, 0.023, 6, 4); }
  b.verf(vacht, MAT.dier); lid(b, m, [[-0.12, 0.42, 0.02], [-0.18, 0.44, 0.2], [-0.15, 0.47, 0.36]], [0.045, 0.036, 0.03], 6); lid(b, m, [[0.12, 0.42, 0.02], [0.24, 0.52, 0.04], [0.26, 0.68, 0.05]], [0.045, 0.036, 0.03], 6); b.verf(ROZE, MAT.dier); lid(b, m, [[0, 0.06, -0.12], [0.1, 0.03, -0.3], [-0.02, 0.05, -0.46]], [0.024, 0.018, 0.009], 5);
  b.verf(HOUT); buis(b, m, [0.26, 0.6, 0.05], [0.28, 1.24, 0.05], 0.014, 0.012, 5); for (let i = 0; i < 3; i++) b.verf(i % 2 ? WIT : [186, 34, 40], MAT.doek).vlak([0.28, 0.94 + i * 0.1, 0.05], [0.28, 1.04 + i * 0.1, 0.05], [0.74, 1.04 + i * 0.1, 0.12], [0.74, 0.94 + i * 0.1, 0.12]); return b;
}

/** Een beagle die zit te wachten, van tachtig centimeter hoog. */
export function hond(b: Bouwer, m: Matrix4) {
  const W: Kleur = [246, 240, 228], B: Kleur = [150, 92, 48], D: Kleur = [58, 42, 36]; b.matrix(m).verf(W, MAT.dier); ei(b, 0, 0.27, -0.1, 0.19, 0.24, 0.24, 12, 7); ei(b, 0, 0.42, 0.04, 0.155, 0.2, 0.15, 11, 6); b.verf(D, MAT.dier); ei(b, 0, 0.4, -0.13, 0.18, 0.2, 0.17, 12, 6);
  b.verf(W, MAT.dier); for (const s of [-1, 1]) { lid(b, m, [[s * 0.09, 0.36, 0.1], [s * 0.095, 0.05, 0.16]], [0.06, 0.05], 7); ei(b, s * 0.095, 0.04, 0.2, 0.055, 0.04, 0.085, 7, 4); ei(b, s * 0.17, 0.12, -0.02, 0.08, 0.12, 0.19, 8, 5); ei(b, s * 0.17, 0.035, 0.13, 0.055, 0.035, 0.1, 7, 4); }
  b.verf(B, MAT.dier); ei(b, 0, 0.71, 0.07, 0.14, 0.13, 0.14, 12, 7); b.verf(W, MAT.dier); ei(b, 0, 0.665, 0.2, 0.075, 0.065, 0.11, 9, 5); ei(b, 0, 0.77, 0.16, 0.03, 0.09, 0.06, 7, 4); b.verf(ZWART, MAT.glans); ei(b, 0, 0.69, 0.305, 0.035, 0.028, 0.025, 7, 4);
  for (const s of [-1, 1]) { b.verf(ZWART, MAT.glans); bol(b, s * 0.062, 0.745, 0.187, 0.024, 7, 4); b.verf([112, 62, 32], MAT.dier); ei(b, s * 0.155, 0.63, 0.05, 0.028, 0.14, 0.08, 8, 5); } b.verf([190, 36, 40], MAT.glans).ring(0, 0.03, 0.145, 0.14, 0.545, 0.59, 12, 0.5, true).verf(GOUD, MAT.glans).rondel(0, 0.52, 0.185, 0.035, 10); b.verf([224, 112, 116], MAT.dier).vlak([-0.025, 0.63, 0.295], [0.025, 0.63, 0.295], [0.022, 0.55, 0.31], [-0.022, 0.55, 0.31]); b.verf(W, MAT.dier); return lid(b, m, [[0.05, 0.12, -0.3], [0.16, 0.24, -0.42], [0.15, 0.4, -0.42]], [0.035, 0.03, 0.016], 6);
}

/** Een jonge olifant van twee meter die op drie poten staat, met een plumeau in zijn slurf. */
export function olifant(b: Bouwer, m: Matrix4) {
  const G: Kleur = [122, 118, 124], L: Kleur = [168, 138, 134]; b.matrix(m).verf(G, MAT.dier); ei(b, 0, 1.18, -0.22, 0.56, 0.54, 0.84, 16, 8); ei(b, 0, 1.12, -0.7, 0.5, 0.52, 0.44, 12, 6); ei(b, 0, 1.6, 0.68, 0.37, 0.42, 0.38, 14, 7); ei(b, 0, 1.86, 0.7, 0.27, 0.2, 0.26, 10, 5);
  for (const s of [-1, 1]) { b.matrix(m.clone().multiply(new Matrix4().makeRotationY(s * 0.55).setPosition(s * 0.6, 1.52, 0.5))).verf(G, MAT.dier); ei(b, 0, 0, 0, 0.42, 0.48, 0.045, 14, 6); b.verf(L, MAT.dier); ei(b, s * 0.03, -0.01, 0.03, 0.32, 0.37, 0.03, 12, 5); b.matrix(m).verf(WIT, MAT.dier); bol(b, s * 0.25, 1.7, 0.94, 0.055, 8, 5); b.verf(ZWART, MAT.glans); bol(b, s * 0.265, 1.7, 0.975, 0.036, 8, 5); b.verf(WIT, MAT.dier); lid(b, m, [[s * 0.17, 1.38, 0.96], [s * 0.21, 1.2, 1.16], [s * 0.21, 1.2, 1.34]], [0.045, 0.036, 0.014], 7); }
  b.verf(G, MAT.dier); lid(b, m, [[0, 1.56, 0.92], [0, 1.28, 1.16], [0.02, 1.02, 1.24], [0.1, 0.86, 1.4], [0.24, 0.9, 1.58], [0.32, 1.1, 1.66]], [0.19, 0.15, 0.12, 0.1, 0.08, 0.065], 9); for (const [x, z] of [[-0.31, 0.34], [-0.29, -0.78], [0.29, -0.78]]) { lid(b, m, [[x, 1.0, z], [x * 1.04, 0.5, z], [x * 1.04, 0.09, z]], [0.21, 0.175, 0.185], 9); b.verf([206, 198, 186], MAT.dier); for (const u of [-0.09, 0, 0.09]) bol(b, x * 1.04 + u, 0.05, z + 0.165, 0.042, 5, 3); b.verf(G, MAT.dier); }
  lid(b, m, [[0.31, 1.02, 0.36], [0.35, 0.86, 0.74], [0.36, 0.56, 0.72]], [0.2, 0.17, 0.165], 9); lid(b, m, [[0, 1.3, -1.1], [0.06, 0.95, -1.24], [0.02, 0.72, -1.22]], [0.05, 0.03, 0.022], 6); b.verf(ZWART, MAT.dier); ei(b, 0.02, 0.64, -1.22, 0.045, 0.1, 0.045, 7, 4);
  b.verf(HOUT); buis(b, m, [0.2, 0.98, 1.64], [0.62, 1.5, 1.74], 0.018, 0.018, 6); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.05 + 0.03 * (i % 3); b.verf(i % 3 === 0 ? [226, 92, 128] : i % 3 === 1 ? [244, 184, 62] : [92, 164, 206], MAT.doek); ei(b, 0.7 + Math.cos(a) * q + (i - 4) * 0.03, 1.6 + (i - 4) * 0.035, 1.76 + Math.sin(a) * q, 0.095, 0.095, 0.095, 7, 4); } return b;
}

/** Een vaas van Gouds plateel, `h` hoog: donker, met met de hand geschilderde banden en bloemen. */
const PROFIEL: readonly (readonly [number, number])[][] = [[[0, 0.2], [0.05, 0.2], [0.22, 0.3], [0.42, 0.36], [0.6, 0.3], [0.74, 0.16], [0.84, 0.1], [0.94, 0.11], [1, 0.17]], [[0, 0.19], [0.1, 0.33], [0.3, 0.45], [0.5, 0.42], [0.66, 0.25], [0.78, 0.13], [0.88, 0.11], [0.96, 0.15], [1, 0.2]], [[0, 0.17], [0.06, 0.13], [0.2, 0.17], [0.42, 0.23], [0.6, 0.2], [0.76, 0.1], [0.88, 0.075], [0.96, 0.09], [1, 0.14]]];
const GLAZUUR: Kleur[] = [[26, 40, 44], [214, 116, 40], [238, 212, 150], [44, 116, 120], [196, 60, 44], [52, 88, 60]];
export function vaas(b: Bouwer, m: Matrix4, soort: number, h: number, nr = 0) {
  const n = 12, P = PROFIEL[soort % 3], grond = GLAZUUR[nr % 3 === 1 ? 3 : 0]; b.matrix(m).verf(grond, MAT.glans).net(P.map(([y, r]): Schijf => [y * h, r * h, r * h]), Array.from({ length: n }, (_, j) => (j / n) * TAU), (_h, _y, i) => ({ k: i === 0 || i === 7 ? GLAZUUR[2] : i === 1 || i === 6 ? GLAZUUR[1 + (nr % 2) * 3] : grond }));
  const [y, r] = [P[3][0] * h, P[3][1] * h * 1.015]; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + nr, X = Math.sin(a), Z = Math.cos(a), t = h * 0.105, bl = (u: number, v: number, d: number): V3 => [X * (r + d) + Z * u, y + v, Z * (r + d) - X * u]; for (let j = 0; j < 5; j++) { const c = (j / 5) * TAU + i, e = c + 0.62, g = c - 0.62; b.verf(GLAZUUR[i % 2 ? 1 : 2], MAT.glans).vlak(bl(0, 0, 0.006 * h), bl(Math.cos(g) * t * 0.7, Math.sin(g) * t * 0.7, -0.004 * h), bl(Math.cos(c) * t, Math.sin(c) * t, -0.012 * h), bl(Math.cos(e) * t * 0.7, Math.sin(e) * t * 0.7, -0.004 * h)); } b.verf(GLAZUUR[4], MAT.glans).vlak(...Array.from({ length: 6 }, (_, j): V3 => bl(Math.cos((j / 6) * TAU) * h * 0.036, Math.sin((j / 6) * TAU) * h * 0.036, 0.012 * h))); }
  return b.verf([16, 18, 20]).schijf(0, h * 0.985, 0, P[8][1] * h * 0.86, 12);
}

/** Een tuinkabouter van twee meter, met zijn voeten op nul. `zwaait`: met één arm in de lucht. */
export function kabouter(b: Bouwer, m: Matrix4, jas: Kleur, muts: Kleur, zwaait = false) {
  const H: Kleur = [232, 178, 146], B: Kleur = [242, 240, 232]; b.matrix(m).verf([62, 46, 38], MAT.glans); for (const s of [-1, 1]) { ei(b, s * 0.17, 0.09, 0.08, 0.13, 0.1, 0.22, 8, 4); buis(b, m, [s * 0.17, 0.1, 0], [s * 0.16, 0.34, 0], 0.11, 0.12, 7); } b.verf(jas, MAT.dier); ei(b, 0, 0.66, 0, 0.39, 0.42, 0.34, 14, 7); b.verf([40, 32, 28], MAT.glans).ring(0, 0, 0.395, 0.4, 0.54, 0.64, 14, 0.5, true).verf(GOUD, MAT.glans).blok(-0.08, 0.53, 0.33, 0.08, 0.65, 0.42);
  b.verf(H, MAT.dier); ei(b, 0, 1.2, 0.02, 0.23, 0.22, 0.22, 12, 6); bol(b, 0, 1.18, 0.27, 0.075, 8, 4); b.verf([226, 138, 116], MAT.dier); for (const s of [-1, 1]) bol(b, s * 0.13, 1.13, 0.16, 0.06, 7, 3); b.verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(b, s * 0.085, 1.25, 0.215, 0.026, 6, 3);
  b.verf(B, MAT.dier).romp([[0.5, 0.02, 0.02, 0.34], [0.68, 0.14, 0.09, 0.33], [0.9, 0.22, 0.13, 0.27], [1.05, 0.24, 0.14, 0.19], [1.14, 0.17, 0.08, 0.17]], 12); for (const s of [-1, 1]) { ei(b, s * 0.08, 1.095, 0.285, 0.1, 0.045, 0.05, 7, 3); ei(b, s * 0.09, 1.305, 0.21, 0.055, 0.02, 0.03, 6, 3); }
  b.verf(muts, MAT.dier).ring(0, 0, 0.27, 0.275, 1.28, 1.36, 14, 0.5, true).ring(0, 0, 0.275, 0.17, 1.36, 1.68, 14, 0.5, true); buis(b, m, [0, 1.68, 0], [0.05, 2.02, -0.07], 0.17, 0.015, 12);
  for (const s of [-1, 1]) { const op = zwaait && s > 0, elleboog: V3 = op ? [0.52, 1.1, 0.06] : [s * 0.5, 0.72, 0.12], hand: V3 = op ? [0.56, 1.5, 0.1] : [s * 0.34, 0.6, 0.34]; b.verf(jas, MAT.dier); lid(b, m, [[s * 0.3, 0.92, 0.02], elleboog, hand], [0.12, 0.1, 0.09], 7); b.verf(H, MAT.dier); bol(b, hand[0], hand[1] + (op ? 0.1 : 0), hand[2] + (op ? 0 : 0.06), 0.1, 7, 4); } return b;
}

/** De romp van een roeiboot met de boeg naar +x: van buiten geverfd, van binnen kaal hout, met een rand en twee bankjes. */
export function roeiboot(b: Bouwer, m: Matrix4, l: number, breed: number, h: number, lak: Kleur, bankjes: number[] = []) {
  const n = 10, S = (i: number, k: number, d: number): V3 => { const t = i / n, x = (t - 0.5) * l, w = Math.max(0.02, (breed / 2) * Math.min(1, 0.72 + t * 1.1) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.45) / 0.55) ** 2.4)) - d), y = h + 0.16 * h * (2 * t - 0.7) ** 2; return k === 2 ? [x, y, w] : k === 1 ? [x, y * 0.4 + d, w * 0.84] : [x, d + 0.12 * h * Math.max(0, t - 0.7) * 3, w * 0.34]; }, W = (p: V3): V3 => [p[0], p[1], -p[2]];
  b.matrix(m); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { b.verf(k ? lak : [58, 52, 46], MAT.glans); const [p, q, r, s] = [S(i, k, 0), S(i + 1, k, 0), S(i + 1, k + 1, 0), S(i, k + 1, 0)]; b.vlak(p, q, r, s).vlak(W(s), W(r), W(q), W(p)); b.verf(HOUT); const [e, f, g, j] = [S(i, k, 0.04), S(i + 1, k, 0.04), S(i + 1, k + 1, 0.04), S(i, k + 1, 0.04)]; b.vlak(j, g, f, e).vlak(W(e), W(f), W(g), W(j)); }
  b.verf(HOUT); for (let i = 0; i < n; i++) b.vlak(S(i, 0, 0.05), S(i + 1, 0, 0.05), W(S(i + 1, 0, 0.05)), W(S(i, 0, 0.05))); { const [p, q, r] = [S(0, 0, 0), S(0, 1, 0), S(0, 2, 0)]; b.verf(lak, MAT.glans).vlak(p, q, r, W(r), W(q), W(p)); } b.verf([196, 150, 96], MAT.glans); for (let i = 0; i < n; i++) { const [p, q] = [S(i, 2, 0), S(i + 1, 2, 0)]; b.staaf(p, q, 0.035, 5).staaf(W(p), W(q), 0.035, 5); } b.staaf(S(0, 2, 0), W(S(0, 2, 0)), 0.035, 5);
  for (const x of bankjes) b.verf([176, 128, 80]).blok(x - 0.13, h * 0.62, -breed * 0.44, x + 0.13, h * 0.62 + 0.04, breed * 0.44); return b;
}
