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
export function hoeken(k: Bouwer, w: number, y0: number, y1: number, kleur: Kleur, uit = 0.06, hoog = 0.5, breed = [0.42, 0.68]) { k.verf(kleur, MAT.steen); for (let y = y0, i = 0; y < y1 - 0.1; y += hoog, i++) for (const s of [0, 1]) { const b = breed[i % 2 ? 0 : 1]; k.blok(s ? w - b : -uit, y + 0.025, -0.05, s ? w + uit : b, Math.min(y1, y + hoog - 0.025), uit, uit < 0.04 ? 'aob' : 'a'); } }

/** Vlag aan een mast; de shader laat hem wapperen (MAT.vlag hangt aan een vaste lijn, dus dit doek golft uit zichzelf). */
export function vlag(k: Bouwer, x: number, y: number, z: number, banen: Kleur[], l = 2.1, h = 1.3) {
  const p = (s: number, t: number): P => [x + 0.06 + s * l, y - h + t * h - 0.22 * s * s + 0.05 * Math.sin(s * 9), z + 0.17 * Math.sin(s * 7.5) * s]; banen.forEach((c, i) => { k.verf(c, MAT.doek); for (let j = 0; j < 7; j++) k.vlak(p(j / 7, i / banen.length), p((j + 1) / 7, i / banen.length), p((j + 1) / 7, (i + 1) / banen.length), p(j / 7, (i + 1) / banen.length)); });
}

/** Pinakel met een bol of kruis. */
export const spits = (k: Bouwer, x: number, z: number, r: number, y0: number, y1: number, kleur: Kleur, n = 4) => k.verf(kleur, MAT.steen).ring(x, z, r, r, y0, y0 + (y1 - y0) * 0.4, n).ring(x, z, r * 1.35, r * 1.35, y0 + (y1 - y0) * 0.4, y0 + (y1 - y0) * 0.46, n).ring(x, z, r * 1.1, 0.02, y0 + (y1 - y0) * 0.46, y1, n);
export const kruis = (k: Bouwer, x: number, y: number, z: number, h: number, kleur: Kleur = IJZER) => k.verf(kleur, MAT.glans).staaf([x, y, z], [x, y + h, z], h * 0.045).staaf([x - h * 0.28, y + h * 0.66, z], [x + h * 0.28, y + h * 0.66, z], h * 0.045);

export const ZANDSTEEN: Kleur = [212, 200, 174], WITHOUT = { hout: [236, 230, 218] as Kleur };
/** Ronde schijf met dikte, plat tegen de gevel. */
export function schijfje(k: Bouwer, x: number, y: number, r: number, z0: number, z1: number, n = 11) {
  k.rondel(x, y, z1, r, n); for (let i = 0; i < n; i++) { const p = (i / n) * Math.PI * 2, q = ((i + 1) / n) * Math.PI * 2; k.vlak([x + Math.cos(p) * r, y + Math.sin(p) * r, z1], [x + Math.cos(p) * r, y + Math.sin(p) * r, z0], [x + Math.cos(q) * r, y + Math.sin(q) * r, z0], [x + Math.cos(q) * r, y + Math.sin(q) * r, z1]); }
}
/** Pilaster met voet en kapiteel; `krul` geeft hem de twee ronde krullen van een ionisch kapiteel. */
export function pilaster(k: Bouwer, x: number, b: number, y0: number, y1: number, z: number, kleur: Kleur, krul = false) {
  const h = b / 2; k.verf(kleur, MAT.steen).blok(x - h - 0.07, y0, 0, x + h + 0.07, y0 + 0.24, z + 0.07, 'a').blok(x - h, y0 + 0.24, 0, x + h, y1 - 0.32, z, 'abo').blok(x - h - 0.05, y1 - 0.32, 0, x + h + 0.05, y1 - 0.22, z + 0.04, 'a').blok(x - h - 0.12, y1 - 0.1, 0, x + h + 0.12, y1, z + 0.12, 'a');
  if (!krul) { k.blok(x - h - 0.06, y1 - 0.22, 0, x + h + 0.06, y1 - 0.1, z + 0.07, 'a'); return; }
  k.blok(x - h, y1 - 0.24, 0, x + h, y1 - 0.1, z + 0.05, 'a'); for (const s of [-1, 1]) { schijfje(k, x + s * h, y1 - 0.24, 0.15, 0, z + 0.13, 9); k.verf([kleur[0] * 0.72, kleur[1] * 0.72, kleur[2] * 0.72], MAT.steen).rondel(x + s * h, y1 - 0.24, z + 0.137, 0.055, 7).verf(kleur, MAT.steen); }
}
/** Een figuurtje in steen: mantel, schouders en hoofd, vrij voor de muur. */
export function beeldje(k: Bouwer, x: number, y: number, z: number, h: number, kleur: Kleur, scheef = 0, hoofd: Kleur = kleur) {
  const X = (t: number) => x + scheef * t * h; k.verf(kleur, MAT.steen).romp([[y, 0.17 * h, 0.1 * h, z, X(0)], [y + 0.45 * h, 0.12 * h, 0.085 * h, z, X(0.45)], [y + 0.72 * h, 0.16 * h, 0.085 * h, z, X(0.72)], [y + 0.8 * h, 0.05 * h, 0.05 * h, z, X(0.8)]], 6).verf(hoofd, MAT.steen).romp([[y + 0.79 * h, 0.04 * h, 0.04 * h, z, X(0.79)], [y + 0.88 * h, 0.075 * h, 0.075 * h, z + 0.01, X(0.88)], [y + 0.97 * h, 0.05 * h, 0.05 * h, z, X(0.97)], [y + h, 0.01, 0.01, z, X(1)]], 6);
}
/** Bakstenen korfboog met om en om natuursteen, en een schelp in het boogveld. */
export function korfboog(k: Bouwer, x: number, b: number, y: number, h: number, schelp = true, kleur: Kleur = ZANDSTEEN) {
  const g: Gat = { x, b, onder: y, top: y + h, boog: h, rond: true }, n = 9, A = boogLijn(g, n), B = boogLijn(g, n, 0.24); for (let i = 0; i < n; i++) { k.verf(i % 2 ? [168, 100, 78] : kleur, i % 2 ? MAT.baksteen : MAT.steen).vlak([A[i][0], A[i][1], 0.05], [A[i + 1][0], A[i + 1][1], 0.05], [B[i + 1][0], B[i + 1][1], 0.05], [B[i][0], B[i][1], 0.05]).vlak([B[i][0], B[i][1], 0.05], [B[i + 1][0], B[i + 1][1], 0.05], [B[i + 1][0], B[i + 1][1], 0], [B[i][0], B[i][1], 0]); }
  if (schelp) for (let i = 0; i < n; i++) k.verf(i % 2 ? kleur : [kleur[0] * 0.78, kleur[1] * 0.76, kleur[2] * 0.72], MAT.steen).drie([x, y + 0.04, 0.05], [A[i + 1][0], A[i + 1][1] - 0.03, 0.025], [A[i][0], A[i][1] - 0.03, 0.025]);
  k.verf(kleur, MAT.steen).vlak([x - 0.1, y + h - 0.06, 0.12], [x + 0.1, y + h - 0.06, 0.12], [x + 0.15, y + h + 0.34, 0.12], [x - 0.15, y + h + 0.34, 0.12]);
}
/** Natuurstenen banden in het metselwerk, met uitsparingen voor de ramen. */
export function banden(k: Bouwer, x0: number, x1: number, Y: number[], gaten: Gat[], kleur: Kleur = ZANDSTEEN) {
  k.verf(kleur, MAT.steen); for (const y of Y) { let x = x0; for (const g of gaten.filter(g => g.onder - 0.16 < y + 0.14 && g.top > y).sort((a, b) => a.x - b.x)) { if (g.x - g.b / 2 - 0.1 > x) k.blok(x, y, 0, g.x - g.b / 2 - 0.1, y + 0.14, 0.035, 'a'); x = g.x + g.b / 2 + 0.1; } if (x1 > x) k.blok(x, y, 0, x1, y + 0.14, 0.035, 'a'); }
}
/** Krul naast een geveltop: onder een ronde krul, met een staart die tegen de hals omhoogloopt en een opgelegde rand erlangs. `s` is de kant. */
export function voluut(k: Bouwer, x: number, y: number, b: number, h: number, s: 1 | -1, kleur: Kleur, z0 = -0.3, z1 = 0.12) {
  const X = (t: number) => x + s * t * b, r = Math.min(h * 0.17, b * 0.3), cx = X(1) - s * r * 0.9, cy = y + r, L: Lijn2 = [[X(0), y], [cx, y], [cx, y + r * 1.9], [X(0.52), y + h * 0.4], [X(0.3), y + h * 0.62], [X(0.2), y + h * 0.86], [X(0.24), y + h], [X(0), y + h]], D: Kleur = [kleur[0] * 0.72, kleur[1] * 0.7, kleur[2] * 0.66];
  k.verf(kleur, MAT.steen); plak(k, s > 0 ? L : [...L].reverse(), z0, z1, [X(0.12), y + h * 0.22]); schijfje(k, cx, cy, r, z0, z1 + 0.06); k.verf(D, MAT.steen).rondel(cx, cy, z1 + 0.066, r * 0.7, 12).verf(kleur, MAT.steen).rondel(cx, cy, z1 + 0.072, r * 0.42, 10).verf(D, MAT.steen).rondel(cx, cy, z1 + 0.078, r * 0.18, 7);
  const W = L.slice(2, 7); k.verf(kleur, MAT.steen); for (let i = 0; i < W.length - 1; i++) k.staaf([W[i][0], W[i][1], z1], [W[i + 1][0], W[i + 1][1], z1], 0.075, 5); k.verf(D, MAT.steen); for (let i = 1; i < 4; i++) k.staaf([X(0.05), y + h * 0.05 + h * 0.1 * i, z1], [X(0.62 - 0.13 * i), y + h * 0.05 + h * 0.13 * i, z1], 0.028, 4); schijfje(k, X(0.12), y + h * 0.94, h * 0.055, z1 - 0.05, z1 + 0.09);
}

/** Hoogte van de bovenkant van een gat op plek x. */
export const kop = (g: Gat, x: number) => { const s = Math.min(1, Math.abs((x - g.x) * 2) / g.b), b = g.boog ?? 0; if (g.punt) { const h = g.b / 2, R = (b * b + h * h) / (2 * h); return g.top - b + Math.sqrt(Math.max(0, R * R - (s * h + R - h) ** 2)); } return g.rond ? g.top - b + b * Math.sqrt(1 - s * s) : g.top - b * s ** 1.8; };
/** Houten kozijn met roeden in een gat. `rij` zijn de dwarsroeden als deel van de hoogte; een minteken maakt er een dikke wisseldorpel van. */
export function kozijn(k: Bouwer, g: Gat, z: number, hout: Kleur, kol: number, rij: number[], p = 0.07) {
  const l = g.x - g.b / 2, r = g.x + g.b / 2, v = g.top - (g.boog ?? 0), Z = z + 0.06, n = g.boog ? 8 : 1, A = boogLijn(g, n), B = boogLijn(g, n, -p); k.verf(hout).blok(l, g.onder, z, l + p, v, Z, 'aob').blok(r - p, g.onder, z, r, v, Z, 'aob').blok(l, g.onder, z, r, g.onder + p, Z, 'aolr');
  for (let i = 0; i < n; i++) k.vlak([B[i][0], B[i][1] - (n === 1 ? p : 0), Z], [B[i + 1][0], B[i + 1][1] - (n === 1 ? p : 0), Z], [A[i + 1][0], A[i + 1][1], Z], [A[i][0], A[i][1], Z]);
  for (let i = 1; i < kol; i++) { const x = l + (g.b * i) / kol, d = kol % 2 === 0 && i === kol / 2 ? 0.03 : 0.016; k.vlak([x - d, g.onder, Z - 0.02], [x + d, g.onder, Z - 0.02], [x + d, kop(g, x), Z - 0.02], [x - d, kop(g, x), Z - 0.02]); }
  for (const f of rij) { const y = g.onder + (v - g.onder) * Math.abs(f); if (f < 0) k.blok(l, y - 0.045, z, r, y + 0.045, Z + 0.02, 'alr'); else k.vlak([l, y - 0.016, Z - 0.02], [r, y - 0.016, Z - 0.02], [r, y + 0.016, Z - 0.02], [l, y + 0.016, Z - 0.02]); }
}

export type Muur = [Kleur, number];
interface VensterOp { hout?: Kleur; dwars?: number; nx?: number; ny?: number[]; p?: number; glas?: Kleur; lood?: Kleur }
/** Kruisvenster in een open gat (`leeg`): glas in rechte loodstrips en een dik kozijn. `dwars` is de hoogte van de dwarsregel als deel van het raam; 0 geeft één groot licht. `ny` telt de rijen ruitjes onder en boven. */
export function venster(k: Bouwer, g: Gat, diep: number, { hout = WIT, dwars = 0.46, nx = 3, ny = [4, 4], p = 0.09, glas, lood = [70, 74, 76] }: VensterOp = {}) {
  const l = g.x - g.b / 2, r = g.x + g.b / 2, z = -diep, y0 = g.onder, y1 = g.top, d = y0 + (y1 - y0) * dwars, kolom = dwars ? [[l + p, g.x - 0.05], [g.x + 0.05, r - p]] : [[l + p, r - p]], rij = dwars ? [[y0 + p, d - 0.06, ny[0]], [d + 0.06, y1 - p, ny[1]]] : [[y0 + p, y1 - p, ny[0]]];
  if (glas) k.verf(glas, MAT.glans); else k.verf([(Math.abs(Math.sin(g.x * 91.7 + g.onder * 47.3 + k.nr * 13.1)) * 7919) % 255, 12, 0], MAT.raam); k.vlak([l, y0, z], [r, y0, z], [r, y1, z], [l, y1, z]).verf(lood);
  for (const [a, b] of kolom) for (let i = 1; i < nx; i++) { const x = a + ((b - a) * i) / nx; k.vlak([x - 0.012, y0, z + 0.02], [x + 0.012, y0, z + 0.02], [x + 0.012, y1, z + 0.02], [x - 0.012, y1, z + 0.02]); }
  for (const [a, b, n] of rij) for (let i = 1; i < n; i++) { const y = a + ((b - a) * i) / n; k.vlak([l, y - 0.012, z + 0.022], [r, y - 0.012, z + 0.022], [r, y + 0.012, z + 0.022], [l, y + 0.012, z + 0.022]); }
  k.verf(hout).blok(l, y0, z, l + p, y1, z + 0.1, 'alob').blok(r - p, y0, z, r, y1, z + 0.1, 'arob').blok(l + p, y1 - p, z, r - p, y1, z + 0.1, 'alrb').blok(l + p, y0, z, r - p, y0 + p, z + 0.12, 'alro');
  if (dwars) k.blok(g.x - 0.055, y0, z, g.x + 0.055, y1, z + 0.11, 'aob').blok(l, d - 0.065, z, r, d + 0.065, z + 0.14, 'alr');
}
/** Luik dat schuin openstaat op scharnieren bij x; `s` is de kant waar het heen wijst en `open` hoe ver het van de muur staat (0 = plat, 1,57 = haaks). */
export function luik(k: Bouwer, x: number, y0: number, y1: number, b: number, s: number, kleur: Kleur, open = 0.9, vak?: Kleur) {
  const c = Math.cos(open), n = Math.sin(open), p = (t: number, y: number, o = 0): P => [x + s * (b * t * c - n * o), y, 0.05 + b * t * n + c * o], plaat = (a: number, e: number, u: number, v: number, o: number) => k.vlak(p(a, u, o), p(e, u, o), p(e, v, o), p(a, v, o));
  k.verf(kleur); plaat(0, 1, y0, y1, 0.02); plaat(0, 1, y0, y1, -0.02); k.vlak(p(1, y0, -0.02), p(1, y0, 0.02), p(1, y1, 0.02), p(1, y1, -0.02)).vlak(p(0, y1, 0.02), p(1, y1, 0.02), p(1, y1, -0.02), p(0, y1, -0.02));
  const h = y1 - y0; if (vak) { k.verf(vak); for (const o of [0.03, -0.03]) for (const [u, v] of [[0.13, 0.42], [0.58, 0.87]]) plaat(0.24, 0.76, y0 + h * u, y0 + h * v, o); }
  else { k.verf([kleur[0] * 0.72, kleur[1] * 0.72, kleur[2] * 0.72]); for (const o of [0.03, -0.03]) for (const u of [0.13, 0.8]) plaat(0.05, 0.95, y0 + h * u, y0 + h * u + 0.08, o); }
}
/** Smeedijzeren sieranker: een stang met vier krullen en een lelie erop. y is de voet, h de hele hoogte. */
export function anker(k: Bouwer, x: number, y: number, h: number, z = 0.06) {
  k.verf(IJZER, MAT.glans).blok(x - 0.026, y, 0, x + 0.026, y + h * 0.86, z, 'ab'); const r = h * 0.092, c = y + h * 0.62, d = 0.032;
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const mx = x + s * (r + 0.02), my = c + t * r * 1.15; let a: [number, number] | undefined; for (let i = 0; i <= 6; i++) { const q = (i / 6) * Math.PI * 1.55, u = r * (1 - 0.05 * i), e: [number, number] = [mx - s * Math.cos(q) * u, my + t * Math.sin(q) * u]; if (a) { const l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ox = (-(e[1] - a[1]) / l) * d * 0.6, oy = ((e[0] - a[0]) / l) * d * 0.6; k.vlak([a[0] - ox, a[1] - oy, z], [e[0] - ox, e[1] - oy, z], [e[0] + ox, e[1] + oy, z], [a[0] + ox, a[1] + oy, z]); } a = e; } k.rondel(a![0], a![1], z + 0.004, d * 1.25, 6); }
  k.vlak([x, y + h * 0.84, z], [x + r * 0.55, y + h * 0.91, z], [x, y + h, z], [x - r * 0.55, y + h * 0.91, z]).vlak([x - r, y + h * 0.8, z], [x + r, y + h * 0.8, z], [x + r * 0.8, y + h * 0.84, z], [x - r * 0.8, y + h * 0.84, z]);
}
/** Ontlastingsboog van n blokken boven een raam; `wit` zegt welke blokken van natuursteen zijn, `uit` hoe ver die voor de baksteen uitsteken. */
export function blokboog(k: Bouwer, x: number, b: number, y: number, h: number, dik: number, n: number, wit: (i: number) => boolean, steen: Kleur, rood: Kleur, uit = 0.05) {
  const g: Gat = { x, b, onder: y, top: y + h, boog: h, rond: true }, A = boogLijn(g, n), B = boogLijn(g, n, dik);
  for (let i = 0; i < n; i++) { const w = wit(i), z = w ? 0.03 + uit : 0.03; k.verf(w ? steen : rood, w ? MAT.steen : MAT.baksteen).vlak([A[i][0], A[i][1], z], [A[i + 1][0], A[i + 1][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i][0], B[i][1], z]); if (w || i === 0 || i === n - 1) k.vlak([A[i][0], A[i][1], 0], [A[i][0], A[i][1], z], [B[i][0], B[i][1], z], [B[i][0], B[i][1], 0]).vlak([A[i + 1][0], A[i + 1][1], z], [A[i + 1][0], A[i + 1][1], 0], [B[i + 1][0], B[i + 1][1], 0], [B[i + 1][0], B[i + 1][1], z]); k.vlak([B[i][0], B[i][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i + 1][0], B[i + 1][1], 0], [B[i][0], B[i][1], 0]).vlak([A[i + 1][0], A[i + 1][1], z], [A[i][0], A[i][1], z], [A[i][0], A[i][1], 0], [A[i + 1][0], A[i + 1][1], 0]); }
}
/** De twee flanken van een geveltop met een vrije omtrek. `L` loopt van onder naar boven als [halve breedte, hoogte]; tussen `a` en de omtrek komt metselwerk, langs de omtrek een natuurstenen rand. */
export function flank(k: Bouwer, m: number, a: number, L: Lijn2, steen: Muur, rand: Kleur, d = 0.17, z0 = -0.36, z1 = 0.08) {
  for (const s of [1, -1]) for (let i = 0; i < L.length - 1; i++) {
    const [h0, y0] = L[i], [h1, y1] = L[i + 1], l = Math.hypot(h1 - h0, y1 - y0), ix = (-(y1 - y0) / l) * d, iy = ((h1 - h0) / l) * d, P = (h: number, y: number, z: number): P => [m + s * h, y, z], v = (...p: P[]) => k.vlak(...(s > 0 ? p : p.reverse()));
    k.verf(...steen); v(P(a, y0, -0.01), P(Math.max(a, h0), y0, -0.01), P(Math.max(a, h1), y1, -0.01), P(a, y1, -0.01)); k.verf(rand, MAT.steen);
    v(P(h0, y0, z1), P(h1, y1, z1), P(h1 + ix, y1 + iy, z1), P(h0 + ix, y0 + iy, z1)); v(P(h0, y0, z1), P(h0, y0, z0), P(h1, y1, z0), P(h1, y1, z1)); v(P(h0 + ix, y0 + iy, -0.01), P(h0 + ix, y0 + iy, z1), P(h1 + ix, y1 + iy, z1), P(h1 + ix, y1 + iy, -0.01));
  }
}
/** Ronde krul met een ingesneden spiraal, plat tegen de gevel. */
export function rol(k: Bouwer, x: number, y: number, r: number, kleur: Kleur, z0 = -0.2, z1 = 0.13) {
  const D: Kleur = [kleur[0] * 0.66, kleur[1] * 0.64, kleur[2] * 0.6]; k.verf(kleur, MAT.steen); schijfje(k, x, y, r, z0, z1, 11); k.verf(D, MAT.steen).rondel(x, y, z1 + 0.006, r * 0.74, 10).verf(kleur, MAT.steen).rondel(x, y, z1 + 0.012, r * 0.52, 8).verf(D, MAT.steen).rondel(x, y, z1 + 0.018, r * 0.28, 6);
}
export const bol = (k: Bouwer, x: number, y: number, z: number, r: number, kleur: Kleur, mat: number = MAT.steen) => k.verf(kleur, mat).romp([[y - r * 0.98, r * 0.2, r * 0.2, z, x], [y - r * 0.55, r * 0.84, r * 0.84, z, x], [y, r, r, z, x], [y + r * 0.6, r * 0.8, r * 0.8, z, x], [y + r, 0.01, 0.01, z, x]], 8);
/** Kop in reliëf: manen of krullen rond een gezicht, voor leeuwen en maskers. */
export const kopje = (k: Bouwer, x: number, y: number, z: number, m: number, kleur: Kleur) => k.verf([kleur[0] * 0.8, kleur[1] * 0.8, kleur[2] * 0.78], MAT.steen).romp([[y - 0.42 * m, 0.1 * m, 0.05 * m, z, x], [y - 0.2 * m, 0.34 * m, 0.12 * m, z, x], [y + 0.15 * m, 0.38 * m, 0.14 * m, z, x], [y + 0.42 * m, 0.1 * m, 0.05 * m, z, x]], 8).verf(kleur, MAT.steen).romp([[y - 0.3 * m, 0.06 * m, 0.1 * m, z + 0.08 * m, x], [y - 0.1 * m, 0.17 * m, 0.17 * m, z + 0.08 * m, x], [y + 0.14 * m, 0.2 * m, 0.14 * m, z + 0.08 * m, x], [y + 0.3 * m, 0.05 * m, 0.05 * m, z + 0.06 * m, x]], 7);
/** Een mens in reliëf: rok of broek, lijf, twee armen en een hoofd, elk in een eigen kleur. `hand` is waar de handen naartoe reiken. */
export function figuur(k: Bouwer, x: number, y: number, z: number, h: number, lijf: Kleur, onder: Kleur, huid: Kleur, hand: [number, number][] = [], hoed?: Kleur, zit = false) {
  const b = zit ? 0.42 : 0; k.verf(onder, MAT.steen).romp([[y, 0.13 * h, 0.08 * h, z, x], [y + (0.48 - b * 0.6) * h, 0.1 * h, 0.08 * h, z, x]], 7).verf(lijf, MAT.steen).romp([[y + (0.44 - b * 0.6) * h, 0.1 * h, 0.08 * h, z, x], [y + (0.7 - b * 0.6) * h, 0.14 * h, 0.09 * h, z, x], [y + (0.82 - b * 0.6) * h, 0.05 * h, 0.05 * h, z, x]], 7);
  const s = y + (0.76 - b * 0.6) * h; for (const [i, [hx, hy]] of hand.entries()) { const sx = x + (i ? 0.12 : -0.12) * h; k.verf(lijf, MAT.steen).staaf([sx, s, z + 0.03 * h], [hx, hy, z + 0.12 * h], 0.032 * h, 4); }
  k.verf(huid, MAT.steen).romp([[s + 0.05 * h, 0.03 * h, 0.03 * h, z, x], [s + 0.13 * h, 0.065 * h, 0.065 * h, z + 0.02 * h, x], [s + 0.21 * h, 0.02 * h, 0.02 * h, z, x]], 7); if (hoed) k.verf(hoed, MAT.steen).ring(x, z + 0.02 * h, 0.11 * h, 0.1 * h, s + 0.17 * h, s + 0.19 * h, 7).ring(x, z + 0.02 * h, 0.07 * h, 0.04 * h, s + 0.19 * h, s + 0.27 * h, 7);
}
