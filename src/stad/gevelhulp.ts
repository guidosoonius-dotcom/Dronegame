// Bouwstenen voor gevels die met de hand worden gebouwd: lijsten, omlijstingen, luiken, hekken, vazen en schilden.
import { Matrix4 } from 'three';
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { boogLijn, type Gat } from './landmarks';

export type Punt = readonly [number, number]; // kaart: oost, noord
export type P = [number, number, number];
export type Lijn2 = [number, number][];
export const WIT: Kleur = [240, 236, 226], ROOM: Kleur = [226, 216, 194], DONKER: Kleur = [38, 40, 44], GOUD: Kleur = [236, 184, 74], LEI: Kleur = [92, 100, 112], ROOD: Kleur = [160, 32, 40], BENTHEIM: Kleur = [136, 131, 120], GRIJS: Kleur = [128, 122, 110], IJZER: Kleur = [26, 28, 30], ZINK: Kleur = [152, 164, 170];
export const STAD: Kleur[] = [[200, 30, 44], [246, 242, 234], [200, 30, 44]]; // het wapen van Gouda: rood met een witte paal

export const M = new Matrix4(), M2 = new Matrix4();
/** Zet het assenstelsel op een gevel van a naar b, van buiten gezien van links naar rechts: x langs de gevel, y omhoog, z naar buiten. Geeft de breedte. */
export function opGevel(k: Bouwer, a: Punt, b: Punt): number {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w;
  k.matrix(M.set(tx, 0, ty, a[0], 0, 1, 0, 0, -ty, 0, tx, -a[1], 0, 0, 0, 1)); return w;
}
/** Kaartpunt van een plek (x, z) in het stelsel van gevel a-b. */
export const punt = (a: Punt, b: Punt, x: number, z: number): Punt => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w; return [a[0] + tx * x + ty * z, a[1] + ty * x - tx * z]; };
/** Tijdelijk een eigen draai binnen een gevel, voor iets dat schuin of plat ligt. */
export const binnen = (k: Bouwer, a: Punt, b: Punt, om: Matrix4, doe: () => void) => { opGevel(k, a, b); k.matrix(M2.copy(M).multiply(om)); doe(); opGevel(k, a, b); };

/** Vlakke figuur met dikte: de randlijn loopt van buiten gezien tegen de klok in en is stervormig rond c. */
export function plak(k: Bouwer, rand: Lijn2, z0: number, z1: number, c?: [number, number]) {
  const m = c ?? [rand.reduce((s, p) => s + p[0], 0) / rand.length, rand.reduce((s, p) => s + p[1], 0) / rand.length];
  rand.forEach((p, i) => { const q = rand[(i + 1) % rand.length]; k.drie([m[0], m[1], z1], [p[0], p[1], z1], [q[0], q[1], z1]).vlak([p[0], p[1], z1], [p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1]); });
}
/** Spiegelt een halve randlijn (van de voet rechts naar de top) om x = cx. */
export const dubbel = (cx: number, h: Lijn2): Lijn2 => [...h.map(([x, y]): [number, number] => [cx + x, y]), ...h.filter(p => p[0] > 1e-6).reverse().map(([x, y]): [number, number] => [cx - x, y])];
/** Schuine balk in het gevelvlak, d dik naar boven, van z0 naar z1. */
export function balk(k: Bouwer, x0: number, y0: number, x1: number, y1: number, d: number, z0: number, z1: number) {
  if (x1 < x0) [x0, y0, x1, y1] = [x1, y1, x0, y0]; const l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * d, ny = ((x1 - x0) / l) * d;
  k.vlak([x0, y0, z1], [x1, y1, z1], [x1 + nx, y1 + ny, z1], [x0 + nx, y0 + ny, z1]).vlak([x0 + nx, y0 + ny, z1], [x1 + nx, y1 + ny, z1], [x1 + nx, y1 + ny, z0], [x0 + nx, y0 + ny, z0]).vlak([x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]).vlak([x0, y0, z0], [x0, y0, z1], [x0 + nx, y0 + ny, z1], [x0 + nx, y0 + ny, z0]).vlak([x1, y1, z1], [x1, y1, z0], [x1 + nx, y1 + ny, z0], [x1 + nx, y1 + ny, z1]);
}
/** Kroonlijst in drie trappen, met klossen eronder. */
export function lijst(k: Bouwer, x0: number, x1: number, y: number, uit: number, kleur: Kleur, klos = 0, mat: number = MAT.mat, muur?: Kleur) {
  if (muur) k.verf([muur[0] * 0.8, muur[1] * 0.78, muur[2] * 0.78]).vlak([x0, y - 0.62 - uit * 0.55, 0.012], [x1, y - 0.62 - uit * 0.55, 0.012], [x1, y - 0.62, 0.012], [x0, y - 0.62, 0.012]); // de slagschaduw onder de lijst
  k.verf(kleur, mat).blok(x0 - uit * 0.35, y - 0.62, 0, x1 + uit * 0.35, y - 0.34, uit * 0.35, 'ab').blok(x0 - uit * 0.8, y - 0.34, 0, x1 + uit * 0.8, y - 0.12, uit * 0.8, 'a').blok(x0 - uit, y - 0.12, -0.05, x1 + uit, y, uit, 'a');
  if (klos) { const n = Math.max(2, Math.round((x1 - x0) / klos)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; k.blok(x - 0.08, y - 0.6, uit * 0.3, x + 0.08, y - 0.34, uit * 0.74, 'ab'); } }
}
/** Stenen boog of rechte omlijsting om een gat, volgt dezelfde kromme als `wand`. */
export function om(k: Bouwer, g: Gat, dik: number, z: number, voet = true, sluit = false) {
  const h = g.b / 2, bg = g.boog ?? 0, n = bg ? 10 : 1, A = boogLijn(g, n), B = boogLijn(g, n, dik), y0 = voet ? g.onder : g.top - bg;
  for (let i = 0; i < n; i++) k.vlak([A[i][0], A[i][1], z], [A[i + 1][0], A[i + 1][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i][0], B[i][1], z]).vlak([B[i][0], B[i][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i + 1][0], B[i + 1][1], 0], [B[i][0], B[i][1], 0]).vlak([A[i + 1][0], A[i + 1][1], z], [A[i][0], A[i][1], z], [A[i][0], A[i][1], 0], [A[i + 1][0], A[i + 1][1], 0]);
  if (voet) k.blok(g.x - h - dik, y0, 0, g.x - h, A[0][1] + (bg ? 0 : dik), z, 'ab').blok(g.x + h, y0, 0, g.x + h + dik, A[n][1] + (bg ? 0 : dik), z, 'ab');
  if (sluit) k.vlak([g.x - 0.14, g.top - 0.04, z + 0.05], [g.x + 0.14, g.top - 0.04, z + 0.05], [g.x + 0.2, g.top + dik + 0.1, z + 0.05], [g.x - 0.2, g.top + dik + 0.1, z + 0.05]);
}
/** Dichte luiken naast een raam; `deel` is welk stuk van de hoogte ze bedekken, vanaf onder. */
export function luiken(k: Bouwer, g: Gat, kleur: Kleur, kanten = [-1, 1], deel = 1, breed = 0.5) {
  const h = g.b / 2, t = g.onder + (g.top - g.onder) * deel; for (const s of kanten) { const a = s < 0 ? g.x - h - 0.05 - g.b * breed : g.x + h + 0.05, e = a + g.b * breed; k.verf(kleur).blok(a, g.onder, 0.02, e, t, 0.09, 'a').verf([kleur[0] * 0.78, kleur[1] * 0.78, kleur[2] * 0.78]).blok(a + 0.05, g.onder + 0.16, 0.09, e - 0.05, g.onder + 0.24, 0.115, 'a').blok(a + 0.05, t - 0.24, 0.09, e - 0.05, t - 0.16, 0.115, 'a'); }
}
/** Wapenschild met een krul eromheen. */
export function schild(k: Bouwer, x: number, y: number, z: number, m: number, banen: Kleur[], kroon = false, krul: Kleur = ROOM) {
  k.verf(krul, MAT.steen); plak(k, dubbel(x, [[0, y - 0.72 * m], [0.42 * m, y - 0.56 * m], [0.62 * m, y - 0.1 * m], [0.52 * m, y + 0.24 * m], [0.62 * m, y + 0.52 * m], [0.28 * m, y + 0.7 * m]]), z - 0.05, z + 0.08, [x, y]);
  const b = (0.76 * m) / banen.length; banen.forEach((c, i) => { const x0 = x - 0.38 * m + i * b, x1 = x0 + b, o = (v: number) => y - 0.5 * m + 0.34 * m * Math.pow(Math.abs((v - x) / (0.38 * m)), 1.7); k.verf(c).vlak([x0, o(x0), z + 0.12], [x1, o(x1), z + 0.12], [x1, y + 0.44 * m, z + 0.12], [x0, y + 0.44 * m, z + 0.12]); });
  if (kroon) { k.verf(GOUD, MAT.glans).blok(x - 0.36 * m, y + 0.52 * m, z + 0.02, x + 0.36 * m, y + 0.68 * m, z + 0.16); for (let i = -2; i <= 2; i++) k.ring(x + i * 0.16 * m, z + 0.09, 0.075 * m, 0.02 * m, y + 0.68 * m, y + (0.92 - 0.04 * Math.abs(i)) * m, 5); }
}
/** Smeedijzeren balkonhek, plat voor een raam. */
export function hek(k: Bouwer, x0: number, x1: number, y: number, z: number, h = 0.62) {
  k.verf(IJZER, MAT.glans).blok(x0, y + h - 0.05, z - 0.03, x1, y + h, z + 0.03).blok(x0, y + 0.04, z - 0.02, x1, y + 0.09, z + 0.02); const n = Math.max(3, Math.round((x1 - x0) / 0.17));
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; k.vlak([x - 0.014, y, z], [x + 0.014, y, z], [x + 0.014, y + h, z], [x - 0.014, y + h, z]); if (i < n) k.staaf([x, y + 0.12, z], [x + (x1 - x0) / n, y + h - 0.1, z], 0.011, 3); }
}
export const vaas = (k: Bouwer, x: number, y: number, z: number, m = 1, kleur: Kleur = GRIJS) => k.verf(kleur, MAT.steen).blok(x - 0.22 * m, y, z - 0.22 * m, x + 0.22 * m, y + 0.42 * m, z + 0.22 * m, 'o').romp([[y + 0.42 * m, 0.08 * m, 0.08 * m, z, x], [y + 0.62 * m, 0.25 * m, 0.25 * m, z, x], [y + 0.86 * m, 0.28 * m, 0.28 * m, z, x], [y + 1.1 * m, 0.14 * m, 0.14 * m, z, x], [y + 1.3 * m, 0.02, 0.02, z, x]], 6);

/** Hoekblokken, om en om lang en kort. */
export function hoeken(k: Bouwer, w: number, y0: number, y1: number, kleur: Kleur, uit = 0.06, hoog = 0.5) { k.verf(kleur, MAT.steen); for (let y = y0, i = 0; y < y1 - 0.1; y += hoog, i++) for (const s of [0, 1]) { const b = i % 2 ? 0.42 : 0.68; k.blok(s ? w - b : -uit, y + 0.025, -0.05, s ? w + uit : b, Math.min(y1, y + hoog - 0.025), uit, 'a'); } }
