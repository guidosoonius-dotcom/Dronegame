// De bekende panden van Gouda, met de hand gebouwd op hun echte plek en maat (3DBAG), naar foto's van de echte gevels.
// Per pand vervallen de stadsmuren die een eigen gevel krijgen; daken en achterkanten blijven, met de goede kleur (zie `soort` in uitpakken.ts).
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { boogLijn, wand, type Gat } from './landmarks';
import { tekst } from './letters';

export type Punt = readonly [number, number]; // kaart: oost, noord
type P = [number, number, number];
type Lijn2 = [number, number][];

/** Kleurcodes voor wat van het stadspand blijft staan: muur en dak. De shader kent ze als soort 10 tot en met 14. */
export const VERF = { witLei: 10, geelPan: 11, roodLei: 12, grijsPan: 13, roodPan: 14 } as const;
export interface Icoon {
  naam: string; nr: number; jaar: number; bij: Punt; // pand in de stadsdata, met het bouwjaar en een punt als controle
  verf: number;
  weg?: Punt[][]; // muren in deze vlakken vervallen
  alles?: boolean; // het hele pand vervalt
  strook?: { a: Punt; b: Punt; z: number; rand: number }; // alles vóór deze lijn vervalt
  rond?: { p: Punt; r: number; y: number }; // alles binnen deze cirkel en boven y vervalt
  voor?: [Punt, Punt]; // vrij zicht: bomen vlak voor deze gevel schuiven opzij
  bouw?: (k: Bouwer, los: Bouwer) => void;
}

const WIT: Kleur = [240, 236, 226], ROOM: Kleur = [226, 216, 194], DONKER: Kleur = [38, 40, 44], GOUD: Kleur = [236, 184, 74], LEI: Kleur = [92, 100, 112], ROOD: Kleur = [160, 32, 40], BENTHEIM: Kleur = [136, 131, 120], GRIJS: Kleur = [128, 122, 110], IJZER: Kleur = [26, 28, 30], ZINK: Kleur = [152, 164, 170];
const GEEL: Kleur = [176, 152, 118], BRUIN: Kleur = [150, 98, 76];
const STAD: Kleur[] = [[200, 30, 44], [246, 242, 234], [200, 30, 44]]; // het wapen van Gouda: rood met een witte paal

const M = new Matrix4(), M2 = new Matrix4();
/** Zet het assenstelsel op een gevel van a naar b, van buiten gezien van links naar rechts: x langs de gevel, y omhoog, z naar buiten. Geeft de breedte. */
export function opGevel(k: Bouwer, a: Punt, b: Punt): number {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w;
  k.matrix(M.set(tx, 0, ty, a[0], 0, 1, 0, 0, -ty, 0, tx, -a[1], 0, 0, 0, 1)); return w;
}
/** Kaartpunt van een plek (x, z) in het stelsel van gevel a-b. */
const punt = (a: Punt, b: Punt, x: number, z: number): Punt => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w; return [a[0] + tx * x + ty * z, a[1] + ty * x - tx * z]; };
/** Tijdelijk een eigen draai binnen een gevel, voor iets dat schuin of plat ligt. */
const binnen = (k: Bouwer, a: Punt, b: Punt, om: Matrix4, doe: () => void) => { opGevel(k, a, b); k.matrix(M2.copy(M).multiply(om)); doe(); opGevel(k, a, b); };

/** Vlakke figuur met dikte: de randlijn loopt van buiten gezien tegen de klok in en is stervormig rond c. */
function plak(k: Bouwer, rand: Lijn2, z0: number, z1: number, c?: [number, number]) {
  const m = c ?? [rand.reduce((s, p) => s + p[0], 0) / rand.length, rand.reduce((s, p) => s + p[1], 0) / rand.length];
  rand.forEach((p, i) => { const q = rand[(i + 1) % rand.length]; k.drie([m[0], m[1], z1], [p[0], p[1], z1], [q[0], q[1], z1]).vlak([p[0], p[1], z1], [p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1]); });
}
/** Spiegelt een halve randlijn (van de voet rechts naar de top) om x = cx. */
const dubbel = (cx: number, h: Lijn2): Lijn2 => [...h.map(([x, y]): [number, number] => [cx + x, y]), ...h.filter(p => p[0] > 1e-6).reverse().map(([x, y]): [number, number] => [cx - x, y])];
/** Schuine balk in het gevelvlak, d dik naar boven, van z0 naar z1. */
function balk(k: Bouwer, x0: number, y0: number, x1: number, y1: number, d: number, z0: number, z1: number) {
  if (x1 < x0) [x0, y0, x1, y1] = [x1, y1, x0, y0]; const l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * d, ny = ((x1 - x0) / l) * d;
  k.vlak([x0, y0, z1], [x1, y1, z1], [x1 + nx, y1 + ny, z1], [x0 + nx, y0 + ny, z1]).vlak([x0 + nx, y0 + ny, z1], [x1 + nx, y1 + ny, z1], [x1 + nx, y1 + ny, z0], [x0 + nx, y0 + ny, z0]).vlak([x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]).vlak([x0, y0, z0], [x0, y0, z1], [x0 + nx, y0 + ny, z1], [x0 + nx, y0 + ny, z0]).vlak([x1, y1, z1], [x1, y1, z0], [x1 + nx, y1 + ny, z0], [x1 + nx, y1 + ny, z1]);
}
/** Kroonlijst in drie trappen, met klossen eronder. */
function lijst(k: Bouwer, x0: number, x1: number, y: number, uit: number, kleur: Kleur, klos = 0, mat: number = MAT.mat, muur?: Kleur) {
  if (muur) k.verf([muur[0] * 0.8, muur[1] * 0.78, muur[2] * 0.78]).vlak([x0, y - 0.62 - uit * 0.55, 0.012], [x1, y - 0.62 - uit * 0.55, 0.012], [x1, y - 0.62, 0.012], [x0, y - 0.62, 0.012]); // de slagschaduw onder de lijst
  k.verf(kleur, mat).blok(x0 - uit * 0.35, y - 0.62, 0, x1 + uit * 0.35, y - 0.34, uit * 0.35, 'ab').blok(x0 - uit * 0.8, y - 0.34, 0, x1 + uit * 0.8, y - 0.12, uit * 0.8, 'a').blok(x0 - uit, y - 0.12, -0.05, x1 + uit, y, uit, 'a');
  if (klos) { const n = Math.max(2, Math.round((x1 - x0) / klos)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; k.blok(x - 0.08, y - 0.6, uit * 0.3, x + 0.08, y - 0.34, uit * 0.74, 'ab'); } }
}
/** Stenen boog of rechte omlijsting om een gat, volgt dezelfde kromme als `wand`. */
function om(k: Bouwer, g: Gat, dik: number, z: number, voet = true, sluit = false) {
  const h = g.b / 2, bg = g.boog ?? 0, n = bg ? 10 : 1, A = boogLijn(g, n), B = boogLijn(g, n, dik), y0 = voet ? g.onder : g.top - bg;
  for (let i = 0; i < n; i++) k.vlak([A[i][0], A[i][1], z], [A[i + 1][0], A[i + 1][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i][0], B[i][1], z]).vlak([B[i][0], B[i][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i + 1][0], B[i + 1][1], 0], [B[i][0], B[i][1], 0]).vlak([A[i + 1][0], A[i + 1][1], z], [A[i][0], A[i][1], z], [A[i][0], A[i][1], 0], [A[i + 1][0], A[i + 1][1], 0]);
  if (voet) k.blok(g.x - h - dik, y0, 0, g.x - h, A[0][1] + (bg ? 0 : dik), z, 'ab').blok(g.x + h, y0, 0, g.x + h + dik, A[n][1] + (bg ? 0 : dik), z, 'ab');
  if (sluit) k.vlak([g.x - 0.14, g.top - 0.04, z + 0.05], [g.x + 0.14, g.top - 0.04, z + 0.05], [g.x + 0.2, g.top + dik + 0.1, z + 0.05], [g.x - 0.2, g.top + dik + 0.1, z + 0.05]);
}
/** Dichte luiken naast een raam; `deel` is welk stuk van de hoogte ze bedekken, vanaf onder. */
function luiken(k: Bouwer, g: Gat, kleur: Kleur, kanten = [-1, 1], deel = 1, breed = 0.5) {
  const h = g.b / 2, t = g.onder + (g.top - g.onder) * deel; for (const s of kanten) { const a = s < 0 ? g.x - h - 0.05 - g.b * breed : g.x + h + 0.05, e = a + g.b * breed; k.verf(kleur).blok(a, g.onder, 0.02, e, t, 0.09, 'a').verf([kleur[0] * 0.78, kleur[1] * 0.78, kleur[2] * 0.78]).blok(a + 0.05, g.onder + 0.16, 0.09, e - 0.05, g.onder + 0.24, 0.115, 'a').blok(a + 0.05, t - 0.24, 0.09, e - 0.05, t - 0.16, 0.115, 'a'); }
}
/** Wapenschild met een krul eromheen. */
function schild(k: Bouwer, x: number, y: number, z: number, m: number, banen: Kleur[], kroon = false, krul: Kleur = ROOM) {
  k.verf(krul, MAT.steen); plak(k, dubbel(x, [[0, y - 0.72 * m], [0.42 * m, y - 0.56 * m], [0.62 * m, y - 0.1 * m], [0.52 * m, y + 0.24 * m], [0.62 * m, y + 0.52 * m], [0.28 * m, y + 0.7 * m]]), z - 0.05, z + 0.08, [x, y]);
  const b = (0.76 * m) / banen.length; banen.forEach((c, i) => { const x0 = x - 0.38 * m + i * b, x1 = x0 + b, o = (v: number) => y - 0.5 * m + 0.34 * m * Math.pow(Math.abs((v - x) / (0.38 * m)), 1.7); k.verf(c).vlak([x0, o(x0), z + 0.12], [x1, o(x1), z + 0.12], [x1, y + 0.44 * m, z + 0.12], [x0, y + 0.44 * m, z + 0.12]); });
  if (kroon) { k.verf(GOUD, MAT.glans).blok(x - 0.36 * m, y + 0.52 * m, z + 0.02, x + 0.36 * m, y + 0.68 * m, z + 0.16); for (let i = -2; i <= 2; i++) k.ring(x + i * 0.16 * m, z + 0.09, 0.075 * m, 0.02 * m, y + 0.68 * m, y + (0.92 - 0.04 * Math.abs(i)) * m, 5); }
}
/** Smeedijzeren balkonhek, plat voor een raam. */
function hek(k: Bouwer, x0: number, x1: number, y: number, z: number, h = 0.62) {
  k.verf(IJZER, MAT.glans).blok(x0, y + h - 0.05, z - 0.03, x1, y + h, z + 0.03).blok(x0, y + 0.04, z - 0.02, x1, y + 0.09, z + 0.02); const n = Math.max(3, Math.round((x1 - x0) / 0.17));
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; k.vlak([x - 0.014, y, z], [x + 0.014, y, z], [x + 0.014, y + h, z], [x - 0.014, y + h, z]); if (i < n) k.staaf([x, y + 0.12, z], [x + (x1 - x0) / n, y + h - 0.1, z], 0.011, 3); }
}
const vaas = (k: Bouwer, x: number, y: number, z: number, m = 1, kleur: Kleur = GRIJS) => k.verf(kleur, MAT.steen).blok(x - 0.22 * m, y, z - 0.22 * m, x + 0.22 * m, y + 0.42 * m, z + 0.22 * m, 'o').romp([[y + 0.42 * m, 0.08 * m, 0.08 * m, z, x], [y + 0.62 * m, 0.25 * m, 0.25 * m, z, x], [y + 0.86 * m, 0.28 * m, 0.28 * m, z, x], [y + 1.1 * m, 0.14 * m, 0.14 * m, z, x], [y + 1.3 * m, 0.02, 0.02, z, x]], 6);

/** Hoekblokken, om en om lang en kort. */
function hoeken(k: Bouwer, w: number, y0: number, y1: number, kleur: Kleur, uit = 0.06, hoog = 0.5) { k.verf(kleur, MAT.steen); for (let y = y0, i = 0; y < y1 - 0.1; y += hoog, i++) for (const s of [0, 1]) { const b = i % 2 ? 0.42 : 0.68; k.blok(s ? w - b : -uit, y + 0.025, -0.05, s ? w + uit : b, Math.min(y1, y + hoog - 0.025), uit, 'a'); } }

// ---------------------------------------------------------------- De Waag, 1668, Pieter Post
const WAAG: [Punt, Punt] = [[61.35, 89.05], [72.35, 85.45]];
function waag(k: Bouwer, los: Bouwer) {
  const [A, B] = WAAG, w = Math.hypot(B[0] - A[0], B[1] - A[1]), D = 12.5, H = 11.4, steen: [Kleur, number] = [BENTHEIM, MAT.steen], hout = { hout: [150, 142, 124] as Kleur };
  const hoek = (i: number): Punt => punt(A, B, i === 1 || i === 2 ? w : 0, i > 1 ? -D : 0), kant = [[0, 1, w], [1, 2, D], [2, 3, w], [3, 0, D]] as const;
  for (const [i, j, b] of kant) {
    const kop = i % 2 === 0, a = hoek(i), e = hoek(j), X = kop ? [b * 0.185, b * 0.815] : [b * 0.17, b * 0.5, b * 0.83]; opGevel(k, a, e);
    const laag: Gat[] = kop ? X.map(x => ({ x, b: 1.35, onder: 2.2, top: 5.2 })) : [{ x: b * 0.5, b: 2.6, onder: 0.1, top: 4.4, boog: 1.1, rond: true, kruis: false }], poort: Gat = { x: b / 2, b: 3, onder: 0.1, top: 5.6, boog: 1.45, rond: true, kruis: false }, boven: Gat[] = X.map(x => ({ x, b: 1.35, onder: 7.55, top: 10.55 }));
    wand(k, 0, b, 0, H, [...laag, ...boven, ...(kop ? [poort] : [])], steen, 0.34, hout);
    for (const g of kop ? [...laag, ...boven] : boven) { k.verf([160, 153, 138], MAT.steen); om(k, g, 0.16, 0.07); luiken(k, g, [104, 34, 34], [-1, 1], kop ? 1 : 0.62, 0.3); }
    for (const g of [kop ? poort : laag[0]]) { k.verf([34, 58, 50]).blok(g.x - g.b / 2, 0.1, -0.33, g.x + g.b / 2, g.top - (g.boog ?? 0), -0.24, 'alro').verf([54, 84, 72]); for (const s of [-1, 1]) for (const [y, h] of [[0.4, 1.1], [1.8, 1.7]]) k.blok(g.x + s * g.b * 0.25 - g.b * 0.17, y, -0.24, g.x + s * g.b * 0.25 + g.b * 0.17, Math.min(y + h, g.top - (g.boog ?? 0) - 0.2), -0.2, 'a'); k.verf([166, 158, 142], MAT.steen); om(k, g, 0.46, 0.16, true, true); }
    k.verf(GRIJS, MAT.steen).blok(-0.1, 0, -0.1, b + 0.1, 0.75, 0.1, 'ao').blok(-0.1, 6.45, -0.1, b + 0.1, 6.68, 0.14, 'a').blok(-0.16, 6.68, -0.1, b + 0.16, 6.86, 0.22, 'a').blok(-0.05, 7.2, -0.1, b + 0.05, 7.36, 0.08, 'a');
    hoeken(k, b, 0.8, 6.4, [146, 140, 126], 0.07, 0.56); k.verf([150, 144, 130], MAT.steen); for (const x of [0.02, b - 0.62]) k.blok(x, 7.36, 0, x + 0.6, 10.8, 0.12, 'a').blok(x - 0.07, 10.8, 0, x + 0.67, 11.05, 0.2, 'a');
    lijst(k, 0, b, 12, 0.52, [150, 143, 128], 0.55, MAT.steen, BENTHEIM);
    if (kop) { // het fronton met het stadswapen tussen twee leeuwen
      const t = 14.55, m = b / 2; k.verf([100, 95, 86], MAT.steen).drie([-0.3, 12, 0.06], [b + 0.3, 12, 0.06], [m, t - 0.12, 0.06]); k.verf([156, 148, 132], MAT.steen); balk(k, -0.6, 12, m, t, 0.3, -0.4, 0.56); balk(k, m, t, b + 0.6, 12, 0.3, -0.4, 0.56);
      schild(k, m, 13.05, 0.12, 1.05, STAD, true); k.verf([168, 158, 136], MAT.steen);
      for (const s of [-1, 1]) { const X = (v: number) => m + s * v; // klimmende leeuw: lijf, manen, kop, poten en een krul in de staart
        k.romp([[12.14, 0.44, 0.16, 0.14, X(1.72)], [12.5, 0.4, 0.2, 0.17, X(1.6)], [12.85, 0.25, 0.18, 0.19, X(1.3)], [13.15, 0.27, 0.22, 0.2, X(1.12)], [13.4, 0.2, 0.18, 0.22, X(1.02)], [13.56, 0.03, 0.03, 0.2, X(1)]], 7).ring(X(0.86), 0.26, 0.1, 0.07, 13.2, 13.34, 6);
        k.staaf([X(1.2), 12.95, 0.24], [X(0.68), 13.1, 0.26], 0.075, 5).staaf([X(1.3), 12.75, 0.24], [X(0.72), 12.62, 0.26], 0.075, 5).staaf([X(1.5), 12.35, 0.24], [X(1), 12.14, 0.28], 0.1, 5); const S: P[] = [[X(2.05), 12.3, 0.14], [X(2.5), 12.28, 0.14], [X(2.72), 12.5, 0.14], [X(2.55), 12.78, 0.14], [X(2.3), 12.7, 0.14]]; for (let q = 0; q < 4; q++) k.staaf(S[q], S[q + 1], 0.055, 5);
        for (const [x, r] of [[3.1, 0.2], [3.7, 0.15]]) k.rondel(X(x), 12.14 + r, 0.12, r, 9); }
      k.verf(LEI, MAT.lei).vlak([-0.55, 12.1, 0.3], [m, t + 0.12, 0.3], [m, t + 0.12, -2.2], [-0.55, 12.1, -0.4]).vlak([m, t + 0.12, 0.3], [b + 0.55, 12.1, 0.3], [b + 0.55, 12.1, -0.4], [m, t + 0.12, -2.2]);
    }
    if (i === 0) { // het marmeren reliëf: kaas op de weegschaal
      const m = b / 2, R: Kleur = [226, 222, 212]; k.verf([150, 143, 128], MAT.steen).blok(m - 1.72, 7.4, 0, m + 1.72, 10.86, 0.16, 'a').blok(m - 1.9, 10.86, 0, m + 1.9, 11.08, 0.3, 'a').verf(R, MAT.steen).blok(m - 1.45, 7.6, 0.16, m + 1.45, 10.62, 0.2, 'a').verf([176, 168, 154], MAT.steen);
      k.staaf([m, 8, 0.27], [m, 10.4, 0.27], 0.05).staaf([m - 0.95, 9.95, 0.27], [m + 0.95, 10.05, 0.27], 0.045); for (const s of [-1, 1]) { const x = m + s * 0.92; for (const t of [-0.24, 0.24]) k.staaf([x, 10, 0.26], [x + t, 8.95, 0.26], 0.012, 3); k.blok(x - 0.32, 8.88, 0.2, x + 0.32, 8.95, 0.42, 'a').ring(x - 0.1, 0.3, 0.13, 0.13, 8.95, 9.1, 8).schijf(x - 0.1, 9.1, 0.3, 0.13, 8); }
      for (const [x, h] of [[-1.15, 1.35], [-0.62, 1.05], [0.5, 1.2], [1.12, 1.4]]) k.romp([[7.62, 0.17, 0.1, 0.26, m + x], [7.62 + h * 0.5, 0.13, 0.1, 0.28, m + x], [7.62 + h * 0.78, 0.17, 0.1, 0.28, m + x], [7.62 + h * 0.85, 0.05, 0.05, 0.28, m + x], [7.62 + h * 0.93, 0.085, 0.08, 0.29, m + x], [7.62 + h, 0.02, 0.02, 0.29, m + x]], 6);
      for (const [x, c] of [[0.5, [[210, 170, 70], [40, 60, 110]]], [m - 2.13, [[176, 40, 44], [230, 200, 110]]], [m + 2.13, [[52, 84, 130], [236, 232, 220]]], [b - 0.5, [[60, 100, 70], [222, 182, 86]]]] as [number, Kleur[]][]) schild(k, x, 9.05, 0.14, 0.62, c);
    }
    if (!kop) { // drie gebogen witte luifels waaronder de kaas droog stond
      const n = 3, d = 3.1, v = 8.7 / n, x0 = (b - 8.7) / 2; for (let q = 0; q < n; q++) { const l = x0 + q * v, boog = (s: number): [number, number] => [l + v * (0.5 - 0.5 * Math.cos(s * Math.PI)), 4.5 + 0.95 * Math.sin(s * Math.PI)]; for (let i = 0; i < 6; i++) { const [a0, h0] = boog(i / 6), [a1, h1] = boog((i + 1) / 6); k.verf([206, 212, 212], MAT.lei).vlak([a0, h0, d], [a1, h1, d], [a1, h1 + 0.35, 0], [a0, h0 + 0.35, 0]).verf(WIT).vlak([a0, 4.05, d], [a1, 4.05, d], [a1, h1, d], [a0, h0, d]); } k.staaf([l, 4.05, 0.05], [l, 4.05, d], 0.06); }
      k.verf(WIT).blok(x0 - 0.1, 3.95, 0, x0 + 8.8, 4.12, d + 0.06, 'ab').blok(x0 - 0.1, 4.12, 0, x0, 4.7, d + 0.02, 'a').blok(x0 + 8.7, 4.12, 0, x0 + 8.8, 4.7, d + 0.02, 'a').verf([60, 66, 70], MAT.glans); for (let q = 0; q <= n; q++) k.staaf([x0 + q * v, 2.7, 0.04], [x0 + q * v, 4.02, 1.7], 0.05);
      const y0 = 12.55, y1 = 14.45; for (const c of [b * 0.32, b * 0.68]) { k.verf(WIT).blok(c - 0.8, y0 - 0.4, -2.4, c + 0.8, y1, -0.35, 'ao').blok(c - 0.95, y1, -2.5, c + 0.95, y1 + 0.16, -0.2, 'a').drie([c - 0.95, y1 + 0.16, -0.2], [c + 0.95, y1 + 0.16, -0.2], [c, y1 + 0.6, -0.2]).verf(LEI, MAT.lei).vlak([c - 0.95, y1 + 0.16, -0.2], [c, y1 + 0.6, -0.2], [c, y1 + 0.6, -2.6], [c - 0.95, y1 + 0.16, -2.6]).vlak([c, y1 + 0.6, -0.2], [c + 0.95, y1 + 0.16, -0.2], [c + 0.95, y1 + 0.16, -2.6], [c, y1 + 0.6, -2.6]).verf([44, 50, 58], MAT.glas).vlak([c - 0.56, y0 + 0.12, -0.33], [c + 0.56, y0 + 0.12, -0.33], [c + 0.56, y1 - 0.14, -0.33], [c - 0.56, y1 - 0.14, -0.33]).verf(WIT).blok(c - 0.03, y0, -0.35, c + 0.03, y1, -0.3, 'a').blok(c - 0.6, y0 + 1.1, -0.35, c + 0.6, y0 + 1.17, -0.3, 'a'); }
    }
  }
  opGevel(k, A, B); const u = 0.45, i = 3.1, y0 = 12, y1 = 16.45, a0: P = [-u, y0, u], b0: P = [w + u, y0, u], c0: P = [w + u, y0, -D - u], d0: P = [-u, y0, -D - u], a1: P = [i, y1, -i], b1: P = [w - i, y1, -i], c1: P = [w - i, y1, -D + i], d1: P = [i, y1, -D + i];
  k.verf(LEI, MAT.lei).vlak(a0, b0, b1, a1).vlak(b0, c0, c1, b1).vlak(c0, d0, d1, c1).vlak(d0, a0, a1, d1).verf([140, 150, 156], MAT.steen).blok(i - 0.12, y1 - 0.08, -D + i - 0.12, w - i + 0.12, y1 + 0.16, -i + 0.12, 'o');
  for (const [x, z] of [[i, -i], [w - i, -i], [w - i, -D + i], [i, -D + i]]) vaas(k, x, y1 + 0.16, z, 1.05);
  k.verf([224, 224, 220], MAT.glans).staaf([w / 2, y1, -D / 2], [w / 2, y1 + 5.4, -D / 2], 0.05, 5); opGevel(los, A, B); vlag(los, w / 2, y1 + 5.3, -D / 2, STAD);
}
/** Vlag aan een mast; de shader laat hem wapperen (MAT.vlag hangt aan een vaste lijn, dus dit doek golft uit zichzelf). */
function vlag(k: Bouwer, x: number, y: number, z: number, banen: Kleur[], l = 2.1, h = 1.3) {
  const p = (s: number, t: number): P => [x + 0.06 + s * l, y - h + t * h - 0.22 * s * s + 0.05 * Math.sin(s * 9), z + 0.17 * Math.sin(s * 7.5) * s]; banen.forEach((c, i) => { k.verf(c, MAT.doek); for (let j = 0; j < 7; j++) k.vlak(p(j / 7, i / banen.length), p((j + 1) / 7, i / banen.length), p((j + 1) / 7, (i + 1) / banen.length), p(j / 7, (i + 1) / banen.length)); });
}

// ---------------------------------------------------------------- Hotel de Zalm, 1670
const ZALM: Punt[] = [[89.6, 110.65], [85.2, 98.55], [80.75, 86.3], [79.15, 82.4], [87.75, 75.45], [88.95, 77.8]];
function zalm(k: Bouwer, los: Bouwer) {
  const wit: [Kleur, number] = [[202, 199, 192], MAT.pleister], raam = { hout: [46, 44, 46] as Kleur, glas: true };
  for (let i = 0; i < 5; i++) if (i !== 3) { // de lange witte zijgevel
    const w = opGevel(k, ZALM[i], ZALM[i + 1]), n = Math.floor(w / 2.05), X = Array.from({ length: n }, (_, j) => (w * (j + 0.5)) / n), kort = w < 3;
    wand(k, 0, w, 0, 12.35, kort ? [] : X.flatMap((x, j) => [{ x, b: 0.95, onder: 7.9, top: 10.1 }, { x, b: 0.95, onder: 4.2, top: 6.5 }, ...(j % 3 === 1 ? [] : [{ x, b: 0.95, onder: 1, top: 2.9 }])]), wit, 0.22, raam);
    lijst(k, 0, w, 12.5, 0.4, WIT, 0.95, MAT.mat, wit[0]); k.verf([206, 204, 198], MAT.steen).blok(0, 0, 0, w, 0.55, 0.06, 'ao').verf([214, 212, 206]).blok(0, 7.2, 0, w, 7.32, 0.07, 'a'); k.verf([198, 200, 196], MAT.glans).staaf([w - 0.3, 0.1, 0.1], [w - 0.3, 12, 0.1], 0.055, 5);
    if (i === 1) { k.verf([176, 166, 146], MAT.steen).blok(w - 2.6, 3.2, 0, w - 1.5, 4, 0.08, 'a').verf(GOUD, MAT.glans); vis(k, ZALM[1], ZALM[2], w - 2.05, 3.62, 0.12, 0.8); } // de gevelsteen: niet te hooch, niet te laech
  }
  const A = ZALM[3], B = ZALM[4], w = opGevel(k, A, B), X = [0.118, 0.309, 0.5, 0.691, 0.882].map(f => f * w), laag: Gat[] = X.map(x => ({ x, b: 1.26, onder: 0.25, top: 2.75 })), een: Gat[] = X.map(x => ({ x, b: 1.26, onder: 3.85, top: 6.75 })), twee: Gat[] = X.map((x, i) => ({ x, b: 1.26, onder: 7.7, top: 10.2, boog: i === 2 ? 0.22 : 0 }));
  wand(k, 0, w, 0, 12, [...laag, ...een, ...twee], wit, 0.26, raam);
  k.verf([190, 187, 180], MAT.pleister); for (let y = 3.75; y < 7.3; y += 0.45) for (const [x0, x1] of [[0, X[0] - 0.85], [X[4] + 0.85, w]]) k.blok(x0, y, 0, x1, y + 0.4, 0.045, 'a');
  for (const [i, g] of een.entries()) { // boven de ramen een gebogen kuif met krullen
    k.verf(WIT); om(k, g, 0.13, 0.08); const m = i === 2; k.blok(g.x - 0.92, 6.9, 0, g.x + 0.92, 7, 0.2, 'a'); if (!m) { plak(k, dubbel(g.x, [[0.86, 7], [0.66, 7.16], [0.3, 7.27], [0, 7.3]]), 0, 0.17, [g.x, 7.05]); k.verf(ROOM, MAT.steen).ring(g.x, 0.17, 0.1, 0.04, 7.02, 7.2, 6); for (const s of [-1, 1]) k.ring(g.x + s * 0.34, 0.17, 0.08, 0.03, 7, 7.12, 6); } else k.blok(g.x - 1.05, 7, 0, g.x + 1.05, 7.16, 0.3, 'a');
    hek(k, g.x - 0.68, g.x + 0.68, 3.85, m ? 0.5 : 0.1); if (m) { k.verf(WIT).blok(g.x - 0.8, 3.68, 0, g.x + 0.8, 3.85, 0.56, 'a'); for (const s of [-1, 1]) k.verf(IJZER, MAT.glans).staaf([g.x + s * 0.68, 4.42, 0.05], [g.x + s * 0.68, 4.42, 0.5], 0.02); }
  }
  for (const [i, g] of twee.entries()) { k.verf(WIT); om(k, g, 0.14, 0.09); hek(k, g.x - 0.66, g.x + 0.66, 7.7, 0.1, 0.56); if (i === 2) for (const s of [-1, 1]) k.verf(WIT).blok(g.x + s * 0.95 - 0.1, 7.6, 0, g.x + s * 0.95 + 0.1, 10.5, 0.16, 'a'); else k.verf(ROOM).blok(g.x - 0.16, 10.2, 0, g.x + 0.16, 10.46, 0.16, 'a'); }
  k.verf(WIT).blok(X[2] - 1.15, 10.5, 0, X[2] + 1.15, 10.66, 0.26, 'a').verf([196, 198, 200]).blok(-0.06, 7.38, 0, w + 0.06, 7.56, 0.14, 'a');
  k.verf(GOUD, MAT.glans); tekst(k, 'HOTEL', w * 0.215, 10.68, 0.06, 0.5, 0.6); tekst(k, 'DE ZALM', w * 0.785, 10.68, 0.06, 0.5, 0.42);
  k.verf(WIT).blok(-0.04, 11.24, 0, w + 0.04, 11.36, 0.1, 'a'); lijst(k, 0, w, 12.2, 0.55, WIT, 0.62, MAT.mat, wit[0]); k.verf(ROOM); for (let i = 0; i <= 12; i++) { const x = (w * i) / 12; k.vlak([x - 0.1, 11.4, 0.13], [x + 0.1, 11.4, 0.13], [x + 0.1, 11.85, 0.36], [x - 0.1, 11.85, 0.36]); }
  k.verf(WIT).blok(-0.1, 12.2, -0.5, w + 0.1, 12.85, 0.05).blok(-0.18, 12.85, -0.55, w + 0.18, 12.97, 0.14);
  k.verf(LEI, MAT.lei).vlak([-0.1, 12.4, 0], [w + 0.1, 12.4, 0], [8.3, 15.4, -2.4], [3.15, 15.4, -2.4]); // het schuine dak achter de kuif
  const c = w / 2; k.verf(WIT); plak(k, dubbel(c, [[1.75, 12.6], [1.75, 13.05], [1.42, 13.2], [1.16, 13.45], [1.12, 14.1], [1.42, 14.2], [1.42, 14.34], [1.06, 14.42], [0.8, 14.66], [0.42, 14.84], [0.3, 15.02], [0, 15.1]]), -0.35, 0.16, [c, 13.4]); k.verf(ROOM, MAT.steen); plak(k, dubbel(c, [[0.62, 13.05], [0.8, 13.5], [0.72, 14.02], [0.36, 14.3], [0, 14.36]]), 0.1, 0.24, [c, 13.6]);
  k.verf(WIT).rondel(c, 13.6, 0.26, 0.42, 16).verf([44, 50, 58], MAT.glas).rondel(c, 13.6, 0.28, 0.32, 16).verf([50, 48, 50]).blok(c - 0.02, 13.28, 0.28, c + 0.02, 13.92, 0.3).blok(c - 0.32, 13.58, 0.28, c + 0.32, 13.62, 0.3);
  k.verf(ROOM, MAT.steen).romp([[14.95, 0.34, 0.1, 0.05, c], [15.25, 0.42, 0.12, 0.05, c], [15.5, 0.24, 0.1, 0.05, c], [15.75, 0.02, 0.02, 0.05, c]], 7); for (const s of [-1, 1]) for (const [x, y, r] of [[1.55, 13.1, 0.24], [1.95, 12.95, 0.16], [1.25, 14.42, 0.13]]) k.rondel(c + s * x, y, 0.2, r, 10).ring(c + s * x, 0.1, r, r, y - r * 0.2, y + r * 0.2, 8);
  // terrasluifel van glas en ijzer, met de gouden zalm erop
  const yb = 3.45, yv = 2.95, d = 2.3; k.verf([150, 160, 164], MAT.glans).vlak([0, yv, d], [w, yv, d], [w, yb, 0.06], [0, yb, 0.06]).verf([92, 92, 90]); for (let i = 0; i <= 12; i++) k.staaf([(w * i) / 12, yv + 0.03, d], [(w * i) / 12, yb + 0.03, 0.06], 0.03); k.verf([228, 220, 200]).blok(-0.08, yv - 0.42, d - 0.08, w + 0.08, yv + 0.02, d + 0.04).verf([110, 30, 30]); tekst(k, 'DE ZALM', w / 2, yv - 0.32, d + 0.055, 0.22, 0.4);
  k.verf(IJZER, MAT.glans); for (const x of [0.1, w * 0.33, w * 0.67, w - 0.1]) k.ring(x, d - 0.02, 0.07, 0.06, 0, yv - 0.4, 6); k.verf(GOUD, MAT.glans); vis(k, A, B, w / 2, yb + 0.42, 1.5, 2.1); for (const s of [-0.45, 0.45]) k.verf(IJZER, MAT.glans).staaf([w / 2 + s, yb - 0.2, 1.5], [w / 2 + s, yb + 0.32, 1.5], 0.025);
  k.verf(IJZER, MAT.glans).staaf([c + 0.05, 4.6, 0.5], [c + 0.25, 8, 2], 0.035, 5); opGevel(los, A, B); vlag(los, c + 0.24, 7.95, 1.95, [[34, 70, 140], [244, 240, 232], [200, 30, 44]], 1.7, 1.1);
}
/** Een zalm die van links naar rechts zwemt, l meter lang. */
function vis(k: Bouwer, a: Punt, b: Punt, x: number, y: number, z: number, l: number) {
  binnen(k, a, b, new Matrix4().makeRotationZ(-Math.PI / 2 + 0.1).setPosition(x, y, z), () => {
    const s = l / 2; k.romp([[-s, 0.03, 0.02], [-s * 0.72, 0.09 * l * 0.5, 0.03 * l], [-s * 0.3, 0.2 * l * 0.5, 0.06 * l], [s * 0.2, 0.23 * l * 0.5, 0.07 * l], [s * 0.66, 0.16 * l * 0.5, 0.05 * l], [s, 0.02, 0.01]], 8);
    for (const d of [0.012, -0.012]) k.vlak(...(d > 0 ? [[-0.16 * l, -s - 0.16 * l, d], [0, -s + 0.06 * l, d], [0.16 * l, -s - 0.16 * l, d], [0, -s - 0.07 * l, d]] : [[0, -s - 0.07 * l, d], [0.16 * l, -s - 0.16 * l, d], [0, -s + 0.06 * l, d], [-0.16 * l, -s - 0.16 * l, d]]) as P[]); k.vlak([-0.1 * l, -0.02 * l, 0], [-0.2 * l, -0.12 * l, 0], [-0.1 * l, 0.12 * l, 0]).vlak([-0.1 * l, 0.12 * l, 0], [-0.2 * l, -0.12 * l, 0], [-0.1 * l, -0.02 * l, 0]);
  });
}

// ---------------------------------------------------------------- Agnietenkapel, 15e eeuw
const AGNIET: Punt[] = [[75.1, 171.95], [81.35, 163.75], [92, 171.1], [94.35, 175.75], [91.85, 180], [86.4, 180.2]];
function agniet(k: Bouwer) {
  const steen: [Kleur, number] = [GEEL, MAT.baksteen], anker = (x: number, y: number) => k.verf(IJZER).blok(x - 0.03, y - 0.42, 0, x + 0.03, y + 0.42, 0.06, 'a').staaf([x - 0.11, y + 0.3, 0.05], [x + 0.11, y + 0.42, 0.05], 0.02, 3);
  const w = opGevel(k, AGNIET[0], AGNIET[1]), X = [0.18, 0.47, 0.8].map(f => f * w), deur: Gat = { x: w * 0.46, b: 1.15, onder: 0.12, top: 2.75, kruis: false }, hoog: Gat[] = X.map(x => ({ x, b: 0.74, onder: 6.7, top: 8.9 }));
  wand(k, 0, w, 0, 5, [deur], steen, 0.24); wand(k, 0, w, 5, 9.6, hoog, steen, 0.24, { hout: [120, 116, 108] }); for (const g of hoog) luiken(k, g, ROOD, [-1], 0.52, 0.85);
  k.verf([204, 198, 184], MAT.steen).blok(-0.03, 6.36, 0, w + 0.03, 6.5, 0.05, 'a').verf([190, 168, 134], MAT.baksteen); for (const x of [0.24, 0.5, 0.78].map(f => f * w)) om(k, { x, b: 1.5, onder: 3.3, top: 6.2, boog: 1.1 }, 0.22, 0.03, false); // dichtgemetselde gotische ramen
  for (const f of [0.07, 0.31, 0.62, 0.93]) anker(f * w, 4.5);
  k.verf([222, 216, 200], MAT.steen).blok(deur.x - 1.02, 0, 0, deur.x - 0.6, 2.95, 0.16, 'a').blok(deur.x + 0.6, 0, 0, deur.x + 1.02, 2.95, 0.16, 'a').blok(deur.x - 1.1, 2.75, 0, deur.x + 1.1, 3.05, 0.2, 'a').blok(deur.x - 1.2, 3.05, 0, deur.x + 1.2, 3.2, 0.32, 'a').blok(deur.x - 0.85, 3.2, 0, deur.x + 0.85, 3.52, 0.1, 'a'); schild(k, deur.x, 3.98, 0.08, 0.62, STAD, true);
  k.verf([86, 46, 34]).blok(deur.x - 0.56, 0.12, -0.24, deur.x + 0.56, 2.74, -0.16, 'a').verf([112, 66, 44]); for (const s of [-0.28, 0.28]) k.blok(deur.x + s - 0.2, 0.4, -0.16, deur.x + s + 0.2, 2.4, -0.13, 'a'); k.verf([28, 30, 32]).blok(deur.x + 1.7, 1.9, 0, deur.x + 2.35, 2.75, 0.08, 'a').blok(deur.x - 2, 1.5, 0, deur.x - 1.35, 2.1, 0.04, 'a');
  k.verf(WIT).blok(-0.1, 9.35, -0.1, w + 0.1, 9.75, 0.12, 'a').blok(-0.3, 9.75, -0.3, w + 0.3, 9.95, 0.3, 'a').blok(-0.55, 9.95, -0.4, w + 0.55, 10.25, 0.55, 'a').blok(-0.68, 10.25, -0.5, w + 0.68, 10.42, 0.68, 'a').verf([104, 110, 112], MAT.lei).vlak([-0.68, 10.44, 0.68], [w + 0.68, 10.44, 0.68], [w + 0.2, 10.75, -0.35], [-0.2, 10.75, -0.35]);
  for (let i = 1; i < 6; i++) { // schip en koor: spitse ramen met steunberen ertussen
    const a = AGNIET[i], b = AGNIET[(i + 1) % 6], l = opGevel(k, a, b), lang = l > 8, n = lang ? 3 : 1, G: Gat[] = Array.from({ length: n }, (_, j) => ({ x: (l * (j + 0.5)) / n, b: lang ? 1.7 : 1.5, onder: 2.8, top: 8.5, boog: 1.5 }));
    wand(k, 0, l, 0, 9.7, G, steen, 0.3, { lood: true }); k.verf([198, 186, 160], MAT.steen); for (const g of G) om(k, g, 0.2, 0.05, false); k.verf(WIT).blok(-0.05, 9.5, -0.1, l + 0.05, 9.95, 0.26, 'a'); k.verf([152, 128, 98], MAT.baksteen).blok(-0.04, 0, 0, l + 0.04, 0.8, 0.1, 'ao');
    for (const x of lang ? [l / 3, (l * 2) / 3, l] : [l]) { k.verf(GEEL, MAT.baksteen).blok(x - 0.34, 0, -0.3, x + 0.34, 5, 1, 'ao').vlak([x - 0.34, 5, 1], [x + 0.34, 5, 1], [x + 0.34, 7.6, 0], [x - 0.34, 7.6, 0]).drie([x + 0.34, 5, 1], [x + 0.34, 5, 0], [x + 0.34, 7.6, 0]).drie([x - 0.34, 5, 0], [x - 0.34, 5, 1], [x - 0.34, 7.6, 0]); k.verf([206, 198, 180], MAT.steen).blok(x - 0.4, 4.94, 0.9, x + 0.4, 5.08, 1.08); }
  }
}

// ---------------------------------------------------------------- Gouwekerk, 1903
const GOUWE: [Punt, Punt] = [[-72.5, -235.3], [-81.05, -243.1]], KRUISING: Punt = [-52.3, -267.1];
/** Pinakel met een bol of kruis. */
const spits = (k: Bouwer, x: number, z: number, r: number, y0: number, y1: number, kleur: Kleur, n = 4) => k.verf(kleur, MAT.steen).ring(x, z, r, r, y0, y0 + (y1 - y0) * 0.4, n).ring(x, z, r * 1.35, r * 1.35, y0 + (y1 - y0) * 0.4, y0 + (y1 - y0) * 0.46, n).ring(x, z, r * 1.1, 0.02, y0 + (y1 - y0) * 0.46, y1, n);
const kruis = (k: Bouwer, x: number, y: number, z: number, h: number, kleur: Kleur = IJZER) => k.verf(kleur, MAT.glans).staaf([x, y, z], [x, y + h, z], h * 0.045).staaf([x - h * 0.28, y + h * 0.66, z], [x + h * 0.28, y + h * 0.66, z], h * 0.045);
function gouwekerk(k: Bouwer) {
  const [A, B] = GOUWE, w = opGevel(k, A, B), Z = 0.7, m = w / 2, r = 1.72, steen: [Kleur, number] = [BRUIN, MAT.baksteen], NAT: Kleur = [206, 192, 166], SPITS: Kleur = [116, 128, 128], D8 = 0.5;
  for (const x of [0, w]) { // de twee achtkante torens
    k.verf(...steen).ring(x, 0, r, r, 0, 26.4, 8, D8).verf(NAT, MAT.steen); for (const y of [7.6, 15.4, 21.4, 26.2]) k.ring(x, 0, r + 0.16, r + 0.16, y, y + 0.34, 8, D8).ring(x, 0, r + 0.16, r, y + 0.34, y + 0.62, 8, D8).ring(x, 0, r, r + 0.16, y - 0.18, y, 8, D8);
    k.verf([162, 106, 82], MAT.baksteen).ring(x, 0, r - 0.08, r - 0.08, 26.6, 30, 8, D8).ring(x, 0, r - 0.08, r + 0.42, 30, 30.9, 8, D8).verf(NAT, MAT.steen).ring(x, 0, r + 0.5, r + 0.5, 30.9, 31.3, 8, D8);
    for (let i = 0; i < 8; i++) { const h = (i / 8) * Math.PI * 2 + Math.PI / 8 + (0.5 / 8) * Math.PI * 2 - Math.PI / 8 + Math.PI / 8, ap = r * Math.cos(Math.PI / 8); const nis = (y0: number, y1: number, b: number, d: number, c: Kleur, a = ap) => { const q = (u: number, v: number): P => [x + Math.cos(h) * (a + d) - Math.sin(h) * u, v, Math.sin(h) * (a + d) + Math.cos(h) * u]; k.verf(c, c === DONKER ? MAT.mat : MAT.steen).vlak(q(b, y0), q(-b, y0), q(-b, y1 - b * 1.3), q(b, y1 - b * 1.3)).drie(q(b, y1 - b * 1.3), q(-b, y1 - b * 1.3), q(0, y1)); };
      nis(26.9, 30.1, 0.36, 0.0, NAT); nis(27, 29.9, 0.26, 0.03, DONKER); if (i % 2) { nis(22.2, 25.6, 0.3, 0.02, NAT); nis(22.3, 25.4, 0.2, 0.05, DONKER); } else { nis(16.6, 20, 0.28, 0.02, NAT); nis(16.7, 19.8, 0.18, 0.05, DONKER); nis(9, 12.6, 0.18, 0.04, DONKER); }
      const e = ((i + D8) / 8) * Math.PI * 2; spits(k, x + Math.cos(e) * (r + 0.42), Math.sin(e) * (r + 0.42), 0.12, 31.3, 32.6, NAT); }
    k.verf(SPITS, MAT.lei).ring(x, 0, r + 0.28, 0.1, 31.3, 44.6, 8, D8).verf(NAT, MAT.steen).ring(x, 0, 0.17, 0.17, 44.4, 44.7, 6); kruis(k, x, 44.6, 0, 1.5);
  }
  // het middenstuk: portaal, groot raam, galerij en topgevel
  const x0 = 1.4, x1 = w - 1.4, vlakZ = new Matrix4().makeTranslation(0, 0, Z);
  binnen(k, A, B, vlakZ, () => {
    const poort: Gat = { x: m, b: 4.3, onder: 0.1, top: 6.6, boog: 2.6, kruis: false };
    wand(k, x0, x1, 0, 23.2, [poort], steen, 1.1); // de rest van de muur komt per gat
    k.verf(NAT, MAT.steen); for (const [d, z] of [[0, -0.7], [0.32, -0.34], [0.64, 0.05]]) { k.verf(d === 0.32 ? [150, 94, 72] : NAT, d === 0.32 ? MAT.baksteen : MAT.steen); om(k, { ...poort, b: poort.b - 1.3 + d * 2, top: poort.top - 0.65 + d }, 0.34, z + 0.1, true); }
    k.verf([88, 46, 30]).blok(m - 1.5, 0.1, -1.08, m + 1.5, 3.4, -0.95, 'a').verf([60, 32, 24]).blok(m - 0.05, 0.1, -0.95, m + 0.05, 3.4, -0.9).verf(IJZER, MAT.glans); for (const s of [-1, 1]) for (const y of [0.9, 2.6]) k.blok(m + s * 0.75 - 0.6, y, -0.95, m + s * 0.75 + 0.6, y + 0.08, -0.91); k.verf(NAT, MAT.steen).blok(m - 1.6, 3.4, -1.08, m + 1.6, 3.65, -0.85);
    k.verf(...steen).drie([x0, 23.2, 0], [x1, 23.2, 0], [m, 31, 0]).verf(NAT, MAT.steen); balk(k, x0 - 0.1, 23.2, m, 31, 0.3, -0.6, 0.16); balk(k, m, 31, x1 + 0.1, 23.2, 0.3, -0.6, 0.16); kruis(k, m, 31.2, -0.2, 2, NAT); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) k.verf(NAT, MAT.steen).ring(m + s * (x1 - m) * (1 - i / 5), -0.1, 0.2, 0.04, 23.2 + (7.8 * i) / 5 + 0.2, 23.2 + (7.8 * i) / 5 + 0.62, 4);
  });
  for (const [g, d] of [[{ x: 0, b: 3.9, onder: 9.4, top: 19.6, boog: 3.4 }, 0.12], [{ x: 0, b: 1.5, onder: 24, top: 27.6, boog: 1.5 }, 0.12]] as [Gat, number][]) binnen(k, A, B, new Matrix4().makeTranslation(m, 0, Z + d), () => { // een raam met eigen omlijsting, iets vóór de muur
    const h = g.b / 2 + 0.35; wand(k, -h, h, g.onder - 0.2, g.top + 0.15, [g], steen, 0.1, { lood: true }); k.verf(NAT, MAT.steen); om(k, g, 0.3, 0.07); });
  binnen(k, A, B, vlakZ, () => { const n = 9, l = x1 - x0; k.verf(NAT, MAT.steen).blok(x0, 21.3, 0, x1, 21.6, 0.35, 'a').blok(x0, 23, 0, x1, 23.25, 0.35, 'a'); for (let i = 0; i < n; i++) { const x = x0 + (l * (i + 0.5)) / n; k.verf(DONKER).vlak([x - 0.27, 21.6, 0.06], [x + 0.27, 21.6, 0.06], [x + 0.27, 22.6, 0.06], [x - 0.27, 22.6, 0.06]).drie([x - 0.27, 22.6, 0.06], [x + 0.27, 22.6, 0.06], [x, 22.95, 0.06]).verf(NAT, MAT.steen).blok(x0 + (l * i) / n - 0.07, 21.6, 0, x0 + (l * i) / n + 0.07, 23, 0.3, 'ab'); } k.verf(NAT, MAT.steen).blok(x0, 7.7, 0, x1, 8, 0.2, 'a'); for (const s of [-1, 1]) { k.blok(m + s * 2.9 - 0.16, 9.6, 0, m + s * 2.9 + 0.16, 9.8, 0.5); } });
  // de zijbeuken links en rechts: een poortje, spitse ramen en een gekanteelde rand
  for (const s of [-1, 1]) { const a = s < 0 ? -6 : w + 1.6, b = a + 4.4; binnen(k, A, B, new Matrix4().makeTranslation(0, 0, -0.5), () => {
    const c = (a + b) / 2, P: Gat = { x: c, b: 1.9, onder: 0.1, top: 4.6, boog: 1.5, kruis: false }, R: Gat[] = [-1.05, 0, 1.05].map(d => ({ x: c + d, b: 0.62, onder: 9, top: 12.3, boog: 0.7, kruis: false }));
    wand(k, a, b, 0, 8, [P], steen, 0.5); wand(k, a, b, 8, 15.2, R, steen, 0.3, { lood: true }); k.verf([88, 46, 30]).blok(c - 0.94, 0.1, -0.5, c + 0.94, 3.1, -0.42, 'a').verf(NAT, MAT.steen); om(k, P, 0.3, 0.12); for (const g of R) om(k, g, 0.14, 0.06); k.blok(a - 0.1, 7.6, 0, b + 0.1, 7.9, 0.18, 'a').blok(a - 0.1, 14.9, -0.4, b + 0.1, 15.2, 0.25); for (let i = 0; i < 6; i++) k.verf(BRUIN, MAT.baksteen).blok(a + (i * 4.4) / 6 + 0.1, 15.2, -0.3, a + (i * 4.4) / 6 + 0.55, 15.9, 0.1).verf(NAT, MAT.steen).blok(a + (i * 4.4) / 6 + 0.05, 15.9, -0.35, a + (i * 4.4) / 6 + 0.6, 16.02, 0.15); k.verf(...steen).blok(s < 0 ? a : b - 0.05, 0, -3, s < 0 ? a + 0.05 : b, 15.2, 0); }); }
  vieringtoren(k, NAT);
}
/** De slanke vieringtoren, tachtig meter hoog: een achtkant, een open lantaarn met pinakels en een lange spits. */
function vieringtoren(k: Bouwer, NAT: Kleur) {
  k.zet(KRUISING[0], 0, -KRUISING[1], 0.4); const D = 0.5, hoek = (i: number, r: number): [number, number] => { const a = ((i + D) / 8) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
  k.verf(ZINK, MAT.lei).ring(0, 0, 4.1, 3.3, 25, 33.5, 8, D).ring(0, 0, 3.3, 3.3, 33.5, 38.6, 8, D).verf([176, 186, 188], MAT.steen).ring(0, 0, 3.6, 3.6, 38.6, 39.1, 8, D).schijf(0, 39.1, 0, 3.6, 8, D);
  const boogwerk = (r: number, y0: number, y1: number, b: number) => { for (let i = 0; i < 8; i++) { const [ax, az] = hoek(i, r), [bx, bz] = hoek(i + 1, r); k.verf([184, 192, 194], MAT.steen).staaf([ax, y0, az], [ax, y1, az], b, 6); const n = 6, P = (t: number): P => { const s = Math.abs(t * 2 - 1); return [ax + (bx - ax) * t, y1 - (y1 - y0) * 0.24 * Math.pow(s, 1.8) - 0.1, az + (bz - az) * t]; }; for (let j = 0; j < n; j++) { const p = P(j / n), q = P((j + 1) / n); k.vlak(p, q, [q[0], y1, q[2]], [p[0], y1, p[2]]); } } k.ring(0, 0, r + 0.2, r + 0.2, y1, y1 + 0.35, 8, D).schijf(0, y1 + 0.35, 0, r + 0.2, 8, D); };
  for (let i = 0; i < 8; i++) { const [ax, az] = hoek(i, 3.45), [bx, bz] = hoek(i + 1, 3.45); k.verf([184, 192, 194], MAT.steen).staaf([ax, 40.1, az], [bx, 40.1, bz], 0.07); for (let j = 0; j < 4; j++) { const t = j / 4; k.staaf([ax + (bx - ax) * t, 39.1, az + (bz - az) * t], [ax + (bx - ax) * t, 40.1, az + (bz - az) * t], 0.04, 3); } spits(k, ax, az, 0.2, 39.1, 44.6, [184, 192, 194]); }
  k.verf([130, 142, 150], MAT.lei).ring(0, 0, 1.1, 1.1, 39.1, 45.6, 8, D); boogwerk(2.5, 39.1, 46.2, 0.17); for (let i = 0; i < 8; i++) { const [x, z] = hoek(i, 2.5); spits(k, x, z, 0.16, 46.5, 50.6, [184, 192, 194]); }
  boogwerk(1.65, 46.5, 51.4, 0.13); for (let i = 0; i < 8; i++) { const [x, z] = hoek(i, 1.72); spits(k, x, z, 0.11, 51.7, 54.2, [184, 192, 194]); }
  k.verf(ZINK, MAT.lei).ring(0, 0, 1.6, 0.98, 51.7, 58.6, 8, D).ring(0, 0, 0.98, 0.08, 58.6, 78, 8, D).verf(NAT, MAT.steen); for (const y of [58.4, 66]) k.ring(0, 0, 1.12 - (y - 58) * 0.055, 1.12 - (y - 58) * 0.055, y, y + 0.3, 8, D); k.verf(GOUD, MAT.glans).ring(0, 0, 0.2, 0.2, 77.7, 78.1, 6); kruis(k, 0, 78, 0, 2.2, GOUD);
}

// ---------------------------------------------------------------- hulp voor klassieke gevels
const ZANDSTEEN: Kleur = [212, 200, 174], WITHOUT = { hout: [236, 230, 218] as Kleur };
/** Ronde schijf met dikte, plat tegen de gevel. */
function schijfje(k: Bouwer, x: number, y: number, r: number, z0: number, z1: number, n = 11) {
  k.rondel(x, y, z1, r, n); for (let i = 0; i < n; i++) { const p = (i / n) * Math.PI * 2, q = ((i + 1) / n) * Math.PI * 2; k.vlak([x + Math.cos(p) * r, y + Math.sin(p) * r, z1], [x + Math.cos(p) * r, y + Math.sin(p) * r, z0], [x + Math.cos(q) * r, y + Math.sin(q) * r, z0], [x + Math.cos(q) * r, y + Math.sin(q) * r, z1]); }
}
/** Pilaster met voet en kapiteel; `krul` geeft hem de twee ronde krullen van een ionisch kapiteel. */
function pilaster(k: Bouwer, x: number, b: number, y0: number, y1: number, z: number, kleur: Kleur, krul = false) {
  const h = b / 2; k.verf(kleur, MAT.steen).blok(x - h - 0.07, y0, 0, x + h + 0.07, y0 + 0.24, z + 0.07, 'a').blok(x - h, y0 + 0.24, 0, x + h, y1 - 0.32, z, 'abo').blok(x - h - 0.05, y1 - 0.32, 0, x + h + 0.05, y1 - 0.22, z + 0.04, 'a').blok(x - h - 0.12, y1 - 0.1, 0, x + h + 0.12, y1, z + 0.12, 'a');
  if (!krul) { k.blok(x - h - 0.06, y1 - 0.22, 0, x + h + 0.06, y1 - 0.1, z + 0.07, 'a'); return; }
  k.blok(x - h, y1 - 0.24, 0, x + h, y1 - 0.1, z + 0.05, 'a'); for (const s of [-1, 1]) { schijfje(k, x + s * h, y1 - 0.24, 0.15, 0, z + 0.13, 9); k.verf([kleur[0] * 0.72, kleur[1] * 0.72, kleur[2] * 0.72], MAT.steen).rondel(x + s * h, y1 - 0.24, z + 0.137, 0.055, 7).verf(kleur, MAT.steen); }
}
/** Een figuurtje in steen: mantel, schouders en hoofd, vrij voor de muur. */
function beeldje(k: Bouwer, x: number, y: number, z: number, h: number, kleur: Kleur, scheef = 0, hoofd: Kleur = kleur) {
  const X = (t: number) => x + scheef * t * h; k.verf(kleur, MAT.steen).romp([[y, 0.17 * h, 0.1 * h, z, X(0)], [y + 0.45 * h, 0.12 * h, 0.085 * h, z, X(0.45)], [y + 0.72 * h, 0.16 * h, 0.085 * h, z, X(0.72)], [y + 0.8 * h, 0.05 * h, 0.05 * h, z, X(0.8)]], 6).verf(hoofd, MAT.steen).romp([[y + 0.79 * h, 0.04 * h, 0.04 * h, z, X(0.79)], [y + 0.88 * h, 0.075 * h, 0.075 * h, z + 0.01, X(0.88)], [y + 0.97 * h, 0.05 * h, 0.05 * h, z, X(0.97)], [y + h, 0.01, 0.01, z, X(1)]], 6);
}
/** Bakstenen korfboog met om en om natuursteen, en een schelp in het boogveld. */
function korfboog(k: Bouwer, x: number, b: number, y: number, h: number, schelp = true, kleur: Kleur = ZANDSTEEN) {
  const g: Gat = { x, b, onder: y, top: y + h, boog: h, rond: true }, n = 9, A = boogLijn(g, n), B = boogLijn(g, n, 0.24); for (let i = 0; i < n; i++) { k.verf(i % 2 ? [168, 100, 78] : kleur, i % 2 ? MAT.baksteen : MAT.steen).vlak([A[i][0], A[i][1], 0.05], [A[i + 1][0], A[i + 1][1], 0.05], [B[i + 1][0], B[i + 1][1], 0.05], [B[i][0], B[i][1], 0.05]).vlak([B[i][0], B[i][1], 0.05], [B[i + 1][0], B[i + 1][1], 0.05], [B[i + 1][0], B[i + 1][1], 0], [B[i][0], B[i][1], 0]); }
  if (schelp) for (let i = 0; i < n; i++) k.verf(i % 2 ? kleur : [kleur[0] * 0.78, kleur[1] * 0.76, kleur[2] * 0.72], MAT.steen).drie([x, y + 0.04, 0.05], [A[i + 1][0], A[i + 1][1] - 0.03, 0.025], [A[i][0], A[i][1] - 0.03, 0.025]);
  k.verf(kleur, MAT.steen).vlak([x - 0.1, y + h - 0.06, 0.12], [x + 0.1, y + h - 0.06, 0.12], [x + 0.15, y + h + 0.34, 0.12], [x - 0.15, y + h + 0.34, 0.12]);
}
/** Natuurstenen banden in het metselwerk, met uitsparingen voor de ramen. */
function banden(k: Bouwer, x0: number, x1: number, Y: number[], gaten: Gat[], kleur: Kleur = ZANDSTEEN) {
  k.verf(kleur, MAT.steen); for (const y of Y) { let x = x0; for (const g of gaten.filter(g => g.onder - 0.16 < y + 0.14 && g.top > y).sort((a, b) => a.x - b.x)) { if (g.x - g.b / 2 - 0.1 > x) k.blok(x, y, 0, g.x - g.b / 2 - 0.1, y + 0.14, 0.035, 'a'); x = g.x + g.b / 2 + 0.1; } if (x1 > x) k.blok(x, y, 0, x1, y + 0.14, 0.035, 'a'); }
}
/** Krul naast een geveltop: onder een ronde krul, met een staart die tegen de hals omhoogloopt en een opgelegde rand erlangs. `s` is de kant. */
function voluut(k: Bouwer, x: number, y: number, b: number, h: number, s: 1 | -1, kleur: Kleur, z0 = -0.3, z1 = 0.12) {
  const X = (t: number) => x + s * t * b, r = Math.min(h * 0.17, b * 0.3), cx = X(1) - s * r * 0.9, cy = y + r, L: Lijn2 = [[X(0), y], [cx, y], [cx, y + r * 1.9], [X(0.52), y + h * 0.4], [X(0.3), y + h * 0.62], [X(0.2), y + h * 0.86], [X(0.24), y + h], [X(0), y + h]], D: Kleur = [kleur[0] * 0.72, kleur[1] * 0.7, kleur[2] * 0.66];
  k.verf(kleur, MAT.steen); plak(k, s > 0 ? L : [...L].reverse(), z0, z1, [X(0.12), y + h * 0.22]); schijfje(k, cx, cy, r, z0, z1 + 0.06); k.verf(D, MAT.steen).rondel(cx, cy, z1 + 0.066, r * 0.7, 12).verf(kleur, MAT.steen).rondel(cx, cy, z1 + 0.072, r * 0.42, 10).verf(D, MAT.steen).rondel(cx, cy, z1 + 0.078, r * 0.18, 7);
  const W = L.slice(2, 7); k.verf(kleur, MAT.steen); for (let i = 0; i < W.length - 1; i++) k.staaf([W[i][0], W[i][1], z1], [W[i + 1][0], W[i + 1][1], z1], 0.075, 5); k.verf(D, MAT.steen); for (let i = 1; i < 4; i++) k.staaf([X(0.05), y + h * 0.05 + h * 0.1 * i, z1], [X(0.62 - 0.13 * i), y + h * 0.05 + h * 0.13 * i, z1], 0.028, 4); schijfje(k, X(0.12), y + h * 0.94, h * 0.055, z1 - 0.05, z1 + 0.09);
}

// ---------------------------------------------------------------- De Moriaan, 1617
const MORIAAN: [Punt, Punt] = [[119.3, -269.9], [116, -263.5]];
function moriaan(k: Bouwer) {
  const [A, B] = MORIAAN, w = opGevel(k, A, B), m = w / 2, GROEN: Kleur = [34, 62, 52], steen: [Kleur, number] = [[148, 82, 64], MAT.baksteen], X = [0.19, 0.5, 0.81].map(f => f * w);
  // de houten winkelpui, met tralies en kleine ruitjes
  wand(k, 0, w, 0, 2.72, [{ x: w * 0.22, b: 2.1, onder: 0.95, top: 2.55 }, { x: m, b: 1.15, onder: 0.1, top: 2.55, kruis: false }, { x: w * 0.78, b: 2.1, onder: 0.95, top: 2.55 }], [GROEN, MAT.mat], 0.2, WITHOUT); wand(k, 0, w, 2.72, 3.9, [{ x: w * 0.22, b: 2.1, onder: 2.92, top: 3.7 }, { x: m, b: 1.15, onder: 2.92, top: 3.7 }, { x: w * 0.78, b: 2.1, onder: 2.92, top: 3.7 }], [GROEN, MAT.mat], 0.2, WITHOUT);
  k.verf([54, 30, 26]).blok(m - 0.55, 0.1, -0.2, m + 0.55, 2.5, -0.12, 'a').verf([110, 34, 32]).blok(m - 0.42, 0.3, -0.12, m + 0.42, 1.2, -0.09, 'a').blok(m - 0.42, 1.36, -0.12, m + 0.42, 2.3, -0.09, 'a').verf(IJZER, MAT.glans); for (const x of [w * 0.22, w * 0.78]) for (let i = -3; i <= 3; i++) k.staaf([x + i * 0.3, 0.98, -0.04], [x + i * 0.3, 2.52, -0.04], 0.014, 3);
  k.verf([24, 46, 40]); for (const x of [0.12, m - 0.75, m + 0.75, w - 0.12]) k.blok(x - 0.12, 0, 0, x + 0.12, 3.85, 0.1, 'a'); k.verf([166, 160, 146], MAT.steen).blok(-0.05, 0, 0, w + 0.05, 0.16, 0.5, 'ao'); lijst(k, 0, w, 4.42, 0.34, [218, 206, 180], 0, MAT.mat, GROEN);
  for (const x of [0.24, m - 0.75, m + 0.75, w - 0.24]) k.verf(GOUD, MAT.glans).romp([[3.86, 0.03, 0.04, 0.22, x], [3.96, 0.12, 0.09, 0.26, x], [4.1, 0.14, 0.1, 0.26, x], [4.2, 0.05, 0.05, 0.22, x]], 7); // leeuwenkoppen
  for (const x of [m - 1.05, m + 1.05]) for (const d of [-0.11, 0.11]) k.verf([112, 70, 42]).romp([[2.42, 0.02, 0.02, 0.42, x + d], [2.6, 0.075, 0.075, 0.42, x + d], [3.2, 0.085, 0.085, 0.42, x + d], [3.5, 0.03, 0.03, 0.42, x + d]], 7).verf([204, 176, 118]).ring(x + d, 0.42, 0.09, 0.09, 2.9, 2.96, 7); // tabakskarotten
  const helt = new Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0.062, 1, -0.27, 0, 0, 0, 1); // op de vlucht gebouwd: de gevel helt naar voren
  binnen(k, A, B, helt, () => {
    const een: Gat[] = X.map(x => ({ x, b: 1.22, onder: 4.95, top: 6.95 })), twee: Gat[] = X.map(x => ({ x, b: 1.22, onder: 8.45, top: 10.15 })), Z: Kleur = ZANDSTEEN;
    wand(k, 0, w, 4.4, 11.4, [...een, ...twee], steen, 0.22, WITHOUT); banden(k, 0, w, [4.9, 5.55, 6.2, 6.85, 8.4, 9.1, 9.8], [...een, ...twee]); for (const g of [...een, ...twee]) { luiken(k, g, [150, 34, 36], [-1, 1], 0.55, 0.32); korfboog(k, g.x, 1.42, g.top + 0.1, 0.62); }
    k.verf(Z, MAT.steen).blok(-0.04, 8, 0, w + 0.04, 8.14, 0.14, 'a').blok(-0.08, 8.14, 0, w + 0.08, 8.24, 0.2, 'a').blok(-0.04, 11.2, 0, w + 0.04, 11.34, 0.14, 'a').blok(-0.1, 11.34, -0.4, w + 0.1, 11.46, 0.22, 'a');
    for (const x of [w * 0.345, w * 0.655]) for (const y of [7.15, 10.4]) beeldje(k, x, y - 0.5, 0.1, 0.62, Z); k.verf(IJZER).blok(0.1, 9.4, 0, 0.16, 10.3, 0.06, 'a').blok(w - 0.16, 9.4, 0, w - 0.1, 10.3, 0.06, 'a');
    k.verf(...steen).drie([0, 11.4, -0.03], [m - 1.5, 11.4, -0.03], [m - 1.5, 14.7, -0.03]).drie([w, 11.4, -0.03], [m + 1.5, 14.7, -0.03], [m + 1.5, 11.4, -0.03]).vlak([0, 4.4, -1.2], [0, 4.4, 0], [0, 11.4, 0], [0, 11.4, -1.2]).vlak([w, 4.4, 0], [w, 4.4, -1.2], [w, 11.4, -1.2], [w, 11.4, 0]);
    const top: Gat = { x: m, b: 1.15, onder: 12.2, top: 13.7 }; wand(k, m - 1.5, m + 1.5, 11.46, 15.5, [top], steen, 0.18, WITHOUT); luiken(k, top, [150, 34, 36], [-1, 1], 1, 0.4); korfboog(k, m, 1.35, 13.82, 0.6); banden(k, m - 1.5, m + 1.5, [11.9, 14.9], []); k.verf(...steen).vlak([m - 1.5, 11.46, -1.3], [m - 1.5, 11.46, 0], [m - 1.5, 15.5, 0], [m - 1.5, 15.5, -1.3]).vlak([m + 1.5, 11.46, 0], [m + 1.5, 11.46, -1.3], [m + 1.5, 15.5, -1.3], [m + 1.5, 15.5, 0]);
    voluut(k, m - 1.5, 11.46, 1.95, 2.9, -1, Z); voluut(k, m + 1.5, 11.46, 1.95, 2.9, 1, Z); lijst(k, m - 1.5, m + 1.5, 15.95, 0.34, WIT); k.verf(LEI, MAT.lei).vlak([m - 1.9, 15.96, 0.34], [m + 1.9, 15.96, 0.34], [m + 1, 16.9, -1.6], [m - 1, 16.9, -1.6]);
  });
  // het uithangbord met de naam en twee kleipijpen
  k.verf(IJZER, MAT.glans).staaf([m + 1.9, 5.15, 0], [m + 1.9, 5.15, 1.5], 0.025).staaf([m + 1.9, 4.5, 0.02], [m + 1.9, 5.12, 0.9], 0.016); for (const z of [0.55, 1.35]) k.staaf([m + 1.9, 5.15, z], [m + 1.9, 4.98, z], 0.01, 3);
  binnen(k, A, B, new Matrix4().makeRotationY(Math.PI / 2).setPosition(m + 1.9, 0, 0.95), () => { for (const s of [1, -1]) { k.matrix(M2.copy(M).multiply(new Matrix4().makeRotationY((s * Math.PI) / 2).setPosition(m + 1.9, 0, 0.95))); k.verf([40, 74, 62]).blok(-0.55, 4.02, 0, 0.55, 4.98, 0.03, 'a').verf(GOUD, MAT.glans); tekst(k, 'DE', 0, 4.76, 0.034, 0.13, 0.4); tekst(k, 'MORIAAN', 0, 4.56, 0.034, 0.14, 0.26); k.verf([240, 234, 220]).staaf([-0.36, 4.14, 0.04], [0.26, 4.42, 0.04], 0.012, 3).staaf([0.36, 4.14, 0.04], [-0.26, 4.42, 0.04], 0.012, 3).rondel(0.3, 4.44, 0.045, 0.05, 7).rondel(-0.3, 4.44, 0.045, 0.05, 7); } });
}

// ---------------------------------------------------------------- Museum Gouda: het Catharina Gasthuis (1665) en de gasthuiskapel (1474)
const GASTHUIS: [Punt, Punt] = [[82.9, -168.3], [93.2, -177.8]], KAPEL: [Punt, Punt] = [[73.85, -160.1], [81.4, -167]];
const GASTDAK = { goot: 12.3, nok: 18.4, in: 4.4, diep: 9 };
function gasthuis(k: Bouwer, los: Bouwer) {
  const [A, B] = GASTHUIS, w = opGevel(k, A, B), m = w / 2, H = 12.3, steen: [Kleur, number] = [[146, 80, 62], MAT.baksteen], Z: Kleur = [206, 194, 168], vak = w / 5, X = [0.5, 1.5, 2.5, 3.5, 4.5].map(f => f * vak), D = 9;
  const laag: Gat[] = X.filter((_, i) => i !== 2).map(x => ({ x, b: 1.35, onder: 1.7, top: 5 })), hoog: Gat[] = X.map(x => ({ x, b: 1.35, onder: 6.7, top: 9.7 })), poort: Gat = { x: m, b: 1.7, onder: 0.4, top: 4.1, boog: 0.85, rond: true, kruis: false };
  wand(k, 0, w, 0, 5.9, [...laag, poort], steen, 0.24, WITHOUT); wand(k, 0, w, 5.9, H - 0.6, hoog, steen, 0.24, WITHOUT); k.verf([150, 143, 128], MAT.steen).blok(-0.06, 0, 0, m - 1.2, 1, 0.12, 'ao').blok(m + 1.2, 0, 0, w + 0.06, 1, 0.12, 'ao');
  for (const g of [...laag, ...hoog]) { k.verf(Z, MAT.steen).blok(g.x - 0.82, g.onder - 0.16, 0, g.x + 0.82, g.onder, 0.13, 'a'); om(k, { ...g, onder: g.top }, 0.3, 0.05, false); k.verf(Z, MAT.steen).vlak([g.x - 0.13, g.top, 0.1], [g.x + 0.13, g.top, 0.1], [g.x + 0.19, g.top + 0.38, 0.1], [g.x - 0.19, g.top + 0.38, 0.1]); }
  for (const x of [...X.filter((_, i) => i === 0 || i === 1 || i === 3 || i === 4)].filter(x => x !== m)) { k.verf(Z, MAT.steen).blok(x - 0.6, 5.75, 0, x + 0.6, 6.25, 0.07, 'a'); for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, y = 6.1 - 0.26 * Math.sin(t * Math.PI); k.verf([186, 172, 142], MAT.steen).ring(x - 0.48 + 0.96 * t, 0.1, 0.08, 0.02, y - 0.05, y + 0.07, 5); } } // guirlandes tussen de verdiepingen
  for (let i = 0; i <= 5; i++) pilaster(k, Math.min(w - 0.3, Math.max(0.3, i * vak)), 0.56, 1, H - 1.25, 0.16, Z, true);
  k.verf(Z, MAT.steen).blok(-0.04, H - 1.25, 0, w + 0.04, H - 0.62, 0.16, 'a'); lijst(k, 0, w, H, 0.58, [214, 204, 180], 0.42, MAT.steen, steen[0]);
  // de ingang: een stenen boog met gouden letters en het wapen in een groene krans
  k.verf([190, 180, 158], MAT.steen); om(k, poort, 0.36, 0.2, true, true); k.verf([46, 74, 58]).blok(m - 0.85, 0.4, -0.24, m + 0.85, 3.3, -0.14, 'a').verf([66, 98, 78]); for (const s of [-0.42, 0.42]) for (const [y, h] of [[0.6, 0.9], [1.75, 1.35]]) k.blok(m + s - 0.3, y, -0.14, m + s + 0.3, y + h, -0.1, 'a'); k.verf([176, 170, 156], MAT.steen); for (const [y, d] of [[0, 1], [0.13, 0.72], [0.26, 0.44]]) k.blok(m - 1.35 - d * 0.3, y, 0, m + 1.35 + d * 0.3, y + 0.135, d, 'ao');
  k.verf(Z, MAT.steen).blok(m - 1.3, 4.62, 0, m + 1.3, 5.12, 0.24, 'a').blok(m - 1.42, 5.12, 0, m + 1.42, 5.26, 0.36, 'a').verf(GOUD, MAT.glans); tekst(k, 'MUSEUM GOUDA', m, 4.74, 0.25, 0.23, 0.34); k.verf([52, 96, 56]); for (let i = 0; i < 14; i++) { const h = (i / 14) * Math.PI * 2; k.ring(m + Math.cos(h) * 0.5, 0.3, 0.14, 0.03, 5.92 + Math.sin(h) * 0.52, 6.08 + Math.sin(h) * 0.52, 5); } schild(k, m, 5.95, 0.2, 0.62, STAD, false);
  // het fronton: een ovaal met twee afhangende guirlandes
  const x0 = X[1] - vak / 2 - 0.3, x1 = X[3] + vak / 2 + 0.3, t = H + 2.75; k.verf(...steen).drie([x0, H, 0.05], [x1, H, 0.05], [m, t - 0.1, 0.05]).verf([214, 204, 180], MAT.steen); balk(k, x0 - 0.3, H, m, t, 0.32, -0.5, 0.6); balk(k, m, t, x1 + 0.3, H, 0.32, -0.5, 0.6);
  binnen(k, A, B, new Matrix4().makeScale(1.35, 1, 1).setPosition(m, H + 1.12, 0), () => { k.verf([222, 212, 188], MAT.steen).rondel(0, 0, 0.16, 0.62, 18).verf([44, 50, 58], MAT.glas).rondel(0, 0, 0.18, 0.46, 18).verf(WIT).blok(-0.018, -0.46, 0.18, 0.018, 0.46, 0.21, 'a').blok(-0.46, -0.018, 0.18, 0.46, 0.018, 0.21, 'a'); });
  k.verf([222, 212, 188], MAT.steen); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const u = i / 7, x = m + s * (0.95 + 1.75 * u), y = H + 1.25 - 0.85 * u - 0.28 * Math.sin(u * Math.PI); k.ring(x, 0.14, 0.12 - 0.05 * u, 0.03, y - 0.09, y + 0.1, 5); }
  k.verf(LEI, MAT.lei).vlak([x0 - 0.3, H + 0.05, 0.4], [m, t + 0.3, 0.4], [m, t + 0.3, -3], [x0 - 0.3, H + 0.05, -0.2]).vlak([m, t + 0.3, 0.4], [x1 + 0.3, H + 0.05, 0.4], [x1 + 0.3, H + 0.05, -0.2], [m, t + 0.3, -3]);
  // het hoge schilddak met twee schoorstenen
  const u = 0.4, { nok: y1, in: i0 } = GASTDAK, a0: P = [-u, H, u], b0: P = [w + u, H, u], c0: P = [w + u, H, -D - 1.6], d0: P = [-u, H, -D - 1.6], a1: P = [i0, y1, -D / 2], b1: P = [w - i0, y1, -D / 2]; k.vlak(a0, b0, b1, a1).drie(b0, c0, b1).vlak(c0, d0, a1, b1).drie(d0, a0, a1); k.verf(...steen).vlak([w, 0, 0], [w, 0, -D], [w, H, -D], [w, H, 0]).vlak([0, 0, -D], [0, 0, 0], [0, H, 0], [0, H, -D]).vlak([w, 8, -D], [0, 8, -D], [0, H, -D], [w, H, -D]);
  for (const x of [i0 - 0.4, w - i0 + 0.4]) k.verf(...steen).blok(x - 0.6, 16.4, -D / 2 - 0.42, x + 0.6, 19.5, -D / 2 + 0.42, 'o').verf(Z, MAT.steen).blok(x - 0.72, 19.5, -D / 2 - 0.54, x + 0.72, 19.68, -D / 2 + 0.54);
  k.verf(IJZER, MAT.glans).staaf([X[1] - vak / 2 + 0.1, 5.4, 0.2], [X[1] - vak / 2 - 0.1, 8.6, 1.7], 0.035, 5); opGevel(los, A, B); vlag(los, X[1] - vak / 2 - 0.1, 8.55, 1.66, STAD, 1.6, 1.1);
}
function kapel(k: Bouwer) {
  const [A, B] = KAPEL, w = opGevel(k, A, B), m = 5.36, steen: [Kleur, number] = [[156, 94, 72], MAT.baksteen], Z: Kleur = [204, 194, 170], goot = 10.4, nok = 17.95, deur: Gat = { x: m, b: 1.9, onder: 0.15, top: 4, boog: 1.4, kruis: false }, raam: Gat = { x: m, b: 3.3, onder: 5.9, top: 12.4, boog: 2.9 };
  wand(k, 0, w, 0, 5.2, [deur], steen, 0.34); wand(k, 0, w, 5.2, goot, [{ ...raam, top: goot, boog: 0 }].slice(1), steen); // onder de deur, daarboven de muur waar het raam vóór komt
  k.verf(...steen).drie([0, goot, 0], [w, goot, 0], [m, nok, 0]); binnen(k, A, B, new Matrix4().makeTranslation(m, 0, 0.1), () => { const h = raam.b / 2 + 0.4; wand(k, -h, h, raam.onder - 0.2, raam.top + 0.3, [{ ...raam, x: 0 }], steen, 0.08, { lood: true }); k.verf(Z, MAT.steen); om(k, { ...raam, x: 0 }, 0.26, 0.1, true, false); for (const s of [-1, 1]) k.blok(s * 0.55 - 0.05, raam.onder, -0.06, s * 0.55 + 0.05, raam.top - 1.5, 0.04, 'a'); });
  k.verf(Z, MAT.steen); om(k, deur, 0.34, 0.16, true, true); k.verf([92, 50, 34]).blok(m - 0.95, 0.15, -0.34, m + 0.95, 2.7, -0.24, 'a').verf(IJZER, MAT.glans); for (const y of [0.7, 1.9]) k.blok(m - 0.88, y, -0.24, m + 0.88, y + 0.07, -0.21, 'a');
  k.verf(Z, MAT.steen); balk(k, -0.25, goot - 0.2, m, nok, 0.3, -0.5, 0.18); balk(k, m, nok, w + 0.25, goot - 0.2, 0.3, -0.5, 0.18); kruis(k, m, nok + 0.2, -0.1, 1.5, Z); k.verf(Z, MAT.steen).blok(-0.05, 5.1, 0, w + 0.05, 5.26, 0.12, 'a').blok(-0.05, 0, 0, m - 1.35, 0.7, 0.12, 'ao').blok(m + 1.35, 0, 0, w + 0.05, 0.7, 0.12, 'ao');
  for (const x of [0.35, w - 0.35]) { k.verf(...steen).blok(x - 0.42, 0, 0, x + 0.42, 7.2, 0.75, 'ao').verf(Z, MAT.steen).vlak([x - 0.46, 7.2, 0.8], [x + 0.46, 7.2, 0.8], [x + 0.46, 8.3, 0], [x - 0.46, 8.3, 0]).drie([x + 0.46, 7.2, 0.8], [x + 0.46, 7.2, 0], [x + 0.46, 8.3, 0]).drie([x - 0.46, 7.2, 0], [x - 0.46, 7.2, 0.8], [x - 0.46, 8.3, 0]); }
  for (const s of [-1, 1]) for (const [d, y0, y1] of [[3.1, 6.6, 9.6], [2.55, 12.4, 13.6]] as const) if (d < 3 || s) { const g: Gat = { x: m + s * d, b: 0.72, onder: y0, top: y1, boog: 0.6 }; if (Math.abs(g.x - m) > 2.2) { k.verf([120, 70, 54], MAT.baksteen); const R = boogLijn(g, 6); k.vlak([g.x - 0.36, y0, 0.01], [g.x + 0.36, y0, 0.01], ...R.reverse().map(([x, y]): P => [x, y, 0.01])); k.verf(Z, MAT.steen); om(k, g, 0.12, 0.04, true); } }
  k.verf([44, 50, 58], MAT.mat).rondel(m, 14.9, 0.03, 0.42, 14).verf(Z, MAT.steen); for (let i = 0; i < 12; i++) { const p = (i / 12) * Math.PI * 2, q = ((i + 1) / 12) * Math.PI * 2; k.vlak([m + Math.cos(p) * 0.42, 14.9 + Math.sin(p) * 0.42, 0.06], [m + Math.cos(p) * 0.58, 14.9 + Math.sin(p) * 0.58, 0.06], [m + Math.cos(q) * 0.58, 14.9 + Math.sin(q) * 0.58, 0.06], [m + Math.cos(q) * 0.42, 14.9 + Math.sin(q) * 0.42, 0.06]); }
}

// ---------------------------------------------------------------- Lazaruspoortje, 1609, Gregorius Cool
const LAZARUS: [Punt, Punt] = [[122.1, -116.72], [118.2, -116.62]];
function lazarus(k: Bouwer) {
  const [A, B] = LAZARUS, w = opGevel(k, A, B), m = w / 2, steen: [Kleur, number] = [[160, 98, 74], MAT.baksteen], Z: Kleur = [214, 202, 176], D: Kleur = [186, 172, 144], poort: Gat = { x: m, b: 1.4, onder: 0.12, top: 2.75, boog: 0.7, rond: true, kruis: false }, raam: Gat = { x: m, b: 0.95, onder: 6.55, top: 7.75 };
  wand(k, 0, w, 0, 6.2, [poort], steen, 0.4); wand(k, 0, w, 6.2, 8.05, [raam], steen, 0.2, WITHOUT); luiken(k, raam, ROOD, [-1, 1], 1, 0.62); k.verf(...steen).drie([0, 8.05, 0], [w, 8.05, 0], [m, 10.2, 0]).verf(Z, MAT.steen); balk(k, -0.12, 7.95, m, 10.18, 0.18, -0.3, 0.1); balk(k, m, 10.18, w + 0.12, 7.95, 0.18, -0.3, 0.1);
  k.verf([60, 34, 28]).blok(m - 0.7, 0.12, -0.4, m + 0.7, 2.1, -0.3, 'a').verf(Z, MAT.steen); om(k, poort, 0.2, 0.1, true, true);
  for (const s of [-1, 1]) { pilaster(k, m + s * 1.16, 0.38, 0.12, 3.1, 0.2, Z); k.verf(D, MAT.steen); for (const y of [0.7, 1.3, 1.9, 2.45]) k.blok(m + s * 1.16 - 0.23, y, 0, m + s * 1.16 + 0.23, y + 0.22, 0.25, 'a'); }
  k.verf(Z, MAT.steen).blok(m - 1.5, 3.1, 0, m + 1.5, 3.36, 0.26, 'a').blok(m - 1.62, 3.36, 0, m + 1.62, 3.48, 0.4, 'a').verf([150, 138, 114], MAT.steen).blok(m - 0.98, 3.48, 0, m + 0.98, 4.85, 0.06, 'a').verf(Z, MAT.steen).blok(m - 1.06, 3.48, 0, m - 0.96, 4.9, 0.2, 'a').blok(m + 0.96, 3.48, 0, m + 1.06, 4.9, 0.2, 'a').blok(m - 1.5, 4.88, 0, m + 1.5, 5.02, 0.28, 'a').blok(m - 1.6, 5.02, 0, m + 1.6, 5.12, 0.38, 'a');
  // de rijke man aan tafel, met Lazarus en de honden ervoor
  k.verf([198, 184, 154], MAT.steen).blok(m - 0.2, 4.02, 0.06, m + 0.82, 4.08, 0.26, 'a').blok(m - 0.12, 3.62, 0.06, m - 0.06, 4.02, 0.2, 'a').blok(m + 0.68, 3.62, 0.06, m + 0.74, 4.02, 0.2, 'a'); for (const [x, h] of [[0, 0.72], [0.32, 0.8], [0.62, 0.7]]) beeldje(k, m + x, 3.98, 0.1, h * 0.9, [206, 192, 162]); for (const x of [0.1, 0.36, 0.58]) k.verf(D, MAT.steen).ring(m + x, 0.18, 0.05, 0.06, 4.08, 4.13, 6);
  k.verf([206, 192, 162], MAT.steen).staaf([m - 0.82, 3.6, 0.16], [m - 0.36, 3.66, 0.16], 0.075, 5).rondel(m - 0.28, 3.84, 0.2, 0.075, 7).staaf([m - 0.4, 3.62, 0.16], [m - 0.3, 3.82, 0.16], 0.06, 5); for (const x of [-0.78, -0.56]) k.staaf([m + x, 3.86, 0.18], [m + x + 0.2, 3.9, 0.18], 0.045, 5).staaf([m + x + 0.02, 3.72, 0.18], [m + x + 0.02, 3.86, 0.18], 0.02, 3).staaf([m + x + 0.18, 3.72, 0.18], [m + x + 0.18, 3.88, 0.18], 0.02, 3);
  for (const s of [-1, 1]) { beeldje(k, m + s * 1.28, 3.48, 0.2, 1.3, [208, 194, 164]); k.verf(D, MAT.steen).staaf([m + s * 1.12, 4.1, 0.3], [m + s * 1.05, 4.3, 0.34], 0.03, 4).ring(m + s * 1.42, 0.32, 0.03, 0.07, 4.05, 4.12, 6); } // twee leprozen met klepper en nap
  const c = 5.12, b: Lijn2 = [[1.25, c], [1.2, c + 0.35], [0.95, c + 0.72], [0.55, c + 0.98], [0, c + 1.08]]; k.verf(Z, MAT.steen); plak(k, dubbel(m, b), 0, 0.2, [m, c + 0.3]); k.verf([176, 162, 134], MAT.steen); plak(k, dubbel(m, b.map(([x, y]): [number, number] => [x * 0.82, c + 0.06 + (y - c) * 0.8])), 0.19, 0.21, [m, c + 0.3]); beeldje(k, m, c + 0.08, 0.26, 0.86, [214, 200, 170]); beeldje(k, m + 0.08, c + 0.24, 0.34, 0.36, [222, 210, 184]); for (const s of [-1, 1]) spits(k, m + s * 1.42, 0.14, 0.1, c, c + 0.75, Z);
}

// ---------------------------------------------------------------- Weeshuis, 1642
const WEES: [Punt, Punt] = [[216.5, -101.5], [219.1, -116]];
function weeshuis(k: Bouwer) {
  const [A, B] = WEES, W = opGevel(k, A, B), g0 = 7.95, m = g0 / 2, steen: [Kleur, number] = [[154, 88, 66], MAT.baksteen], Z: Kleur = [216, 204, 178], X = [0.18, 0.5, 0.82].map(f => f * g0), R: Kleur = [158, 34, 38];
  const laag: Gat[] = X.map(x => ({ x, b: 1.2, onder: 1.15, top: 3.55 })), een: Gat[] = X.map(x => ({ x, b: 1.2, onder: 5.15, top: 7.15 })), kl: Gat[] = X.map(x => ({ x, b: 0.95, onder: 8.65, top: 9.65 }));
  wand(k, 0, g0, 0, 4.7, laag, steen, 0.24, WITHOUT); wand(k, 0, g0, 4.7, 8.3, een, steen, 0.24, WITHOUT); wand(k, 0, g0, 8.3, 10.3, kl, steen, 0.2, WITHOUT); for (const g of [...laag, ...een]) { luiken(k, g, R, [-1, 1], 0.56, 0.36); korfboog(k, g.x, 1.5, g.top + 0.12, 0.6); } banden(k, 0, g0, [0.95, 1.7, 2.45, 3.2, 5, 5.75, 6.5, 7.1, 8.5, 9.2], [...laag, ...een, ...kl]);
  k.verf(...steen).vlak([0, 0, -0.9], [0, 0, 0], [0, 10.4, 0], [0, 10.4, -0.9]).vlak([g0, 6.3, 0], [g0, 6.3, -0.9], [g0, 10.4, -0.9], [g0, 10.4, 0]).verf(Z, MAT.steen).blok(-0.04, 0, 0, g0 + 0.04, 0.6, 0.08, 'ao'); for (const y of [4.55, 8.15, 10.2]) k.blok(-0.04, y, 0, g0 + 0.04, y + 0.14, 0.13, 'a').blok(-0.1, y + 0.14, -0.05, g0 + 0.1, y + 0.24, 0.22, 'a');
  // de geveltop: drie lagen met rolwerk
  k.verf(...steen); for (const [b, y0, y1] of [[2.45, 10.4, 13.2], [1.3, 13.2, 15.3]]) { const r = (y: number) => 0.35 + ((16.6 - y) / 6.2) * (m - 0.35); k.vlak([m - r(y0), y0, -0.02], [m - b, y0, -0.02], [m - b, y1, -0.02], [Math.min(m - b, m - r(y1)), y1, -0.02]).vlak([m + b, y0, -0.02], [m + r(y0), y0, -0.02], [Math.max(m + b, m + r(y1)), y1, -0.02], [m + b, y1, -0.02]); } const top: Gat = { x: m, b: 1.2, onder: 11.1, top: 12.7 }; wand(k, m - 2.45, m + 2.45, 10.44, 13.2, [top], steen, 0.18, WITHOUT); luiken(k, top, R, [-1, 1], 1, 0.42); korfboog(k, m, 1.4, 12.75, 0.42, false); banden(k, m - 2.45, m + 2.45, [11, 11.75, 12.5], [top]); k.verf(IJZER); [...'1642'].forEach((c, i) => tekst(k, c, m + [-1.9, -1.35, 1.35, 1.9][i], 11.6, 0.05, 0.52, 0.3, 0.085));
  voluut(k, m - 2.45, 10.44, 1.45, 2.6, -1, Z); voluut(k, m + 2.45, 10.44, 1.45, 2.6, 1, Z); k.verf(Z, MAT.steen).blok(m - 2.62, 13.2, -0.35, m + 2.62, 13.34, 0.16, 'a').blok(m - 2.72, 13.34, -0.4, m + 2.72, 13.46, 0.24, 'a');
  wand(k, m - 1.3, m + 1.3, 13.46, 15.3, [{ x: m, b: 0.7, onder: 13.85, top: 14.75 }], steen, 0.16, WITHOUT); banden(k, m - 1.3, m + 1.3, [14.9], []); voluut(k, m - 1.3, 13.46, 1.15, 1.75, -1, Z); voluut(k, m + 1.3, 13.46, 1.15, 1.75, 1, Z); k.verf(Z, MAT.steen).blok(m - 1.45, 15.3, -0.35, m + 1.45, 15.42, 0.16, 'a').blok(m - 1.55, 15.42, -0.4, m + 1.55, 15.54, 0.24, 'a');
  plak(k, dubbel(m, [[1.3, 15.54], [1.2, 15.85], [0.75, 16.2], [0.3, 16.42], [0, 16.5]]), -0.3, 0.16, [m, 15.8]); schild(k, m, 15.93, 0.12, 0.5, STAD); spits(k, m, -0.05, 0.13, 16.45, 17.7, Z); for (const s of [-1, 1]) spits(k, m + s * 2.6, -0.05, 0.12, 13.46, 14.5, Z);
  // de lage vleugel met het stenen poortje: twee wezen met het stadswapen
  const p = 11.35, poort: Gat = { x: p, b: 1.75, onder: 0.12, top: 3.15, boog: 0.87, rond: true, kruis: false }, rest: Gat[] = [{ x: 8.95, b: 0.95, onder: 1.3, top: 3.3 }, { x: 13.85, b: 0.95, onder: 1.3, top: 3.3 }]; wand(k, g0, W, 0, 6.4, [...rest, poort], steen, 0.36, WITHOUT); for (const g of rest) luiken(k, g, R, [-1, 1], 1, 0.36); k.verf([62, 34, 28]).blok(p - 0.88, 0.12, -0.36, p + 0.88, 2.3, -0.26, 'a').verf([96, 52, 40]); for (const s of [-0.44, 0.44]) k.blok(p + s - 0.32, 0.4, -0.26, p + s + 0.32, 2.1, -0.22, 'a');
  k.verf(Z, MAT.steen); om(k, poort, 0.22, 0.12, true, true); for (const s of [-1, 1]) pilaster(k, p + s * 1.4, 0.4, 0.12, 3.6, 0.22, Z, true); k.verf(Z, MAT.steen).blok(p - 1.72, 3.6, 0, p + 1.72, 3.95, 0.24, 'a').blok(p - 1.84, 3.95, 0, p + 1.84, 4.1, 0.4, 'a').blok(p - 1.35, 4.1, 0, p + 1.35, 5.72, 0.14, 'a').verf([184, 168, 138], MAT.steen).blok(p - 1.18, 4.22, 0.14, p + 1.18, 5.6, 0.16, 'a');
  schild(k, p, 4.95, 0.2, 0.72, STAD, true); for (const s of [-1, 1]) { beeldje(k, p + s * 0.82, 4.22, 0.26, 1.28, [172, 50, 48], -s * 0.05, [226, 206, 178]); k.verf([226, 206, 178], MAT.steen).staaf([p + s * 0.7, 5.08, 0.32], [p + s * 0.4, 5.0, 0.36], 0.035, 4); voluut(k, p + s * 1.35, 4.1, 0.5, 1.4, s as 1 | -1, Z, 0, 0.16); }
  k.verf(Z, MAT.steen).blok(p - 1.5, 5.72, 0, p + 1.5, 5.9, 0.32, 'a'); plak(k, dubbel(p, [[1.5, 5.9], [1.25, 6.35], [0.7, 6.68], [0, 6.8]]), 0, 0.3, [p, 6.1]); k.verf([184, 168, 138], MAT.steen); plak(k, dubbel(p, [[1.2, 5.96], [1, 6.25], [0.55, 6.5], [0, 6.6]]), 0.29, 0.31, [p, 6.1]); k.verf([226, 210, 184], MAT.steen).romp([[6.02, 0.05, 0.05, 0.36, p], [6.14, 0.12, 0.09, 0.38, p], [6.28, 0.12, 0.09, 0.38, p], [6.4, 0.03, 0.03, 0.36, p]], 7).vlak([p - 0.1, 6.1, 0.34], [p - 0.1, 6.26, 0.34], [p - 0.52, 6.34, 0.33], [p - 0.44, 6.12, 0.33]).vlak([p + 0.1, 6.26, 0.34], [p + 0.1, 6.1, 0.34], [p + 0.44, 6.12, 0.33], [p + 0.52, 6.34, 0.33]).verf(GOUD, MAT.glans); tekst(k, '16', p - 0.78, 5.98, 0.325, 0.16, 0.3); tekst(k, '43', p + 0.78, 5.98, 0.325, 0.16, 0.3); k.verf(WIT).blok(g0, 6.3, 0, p - 1.5, 6.5, 0.16, 'a').blok(p + 1.5, 6.3, 0, W, 6.5, 0.16, 'a');
}

// ---------------------------------------------------------------- Jeruzalemkapel, rond 1497: twaalf hoeken, zoals de kerk van het Heilig Graf
const JERUZALEM: Punt = [219.3, -94.4], JR = 4.35;
function jeruzalem(k: Bouwer) {
  const steen: [Kleur, number] = [[158, 96, 72], MAT.baksteen], Z: Kleur = [214, 204, 182], H = 8.1, hoek = (i: number, r = JR): Punt => { const h = ((i + 0.5) / 12) * Math.PI * 2; return [JERUZALEM[0] + Math.cos(h) * r, JERUZALEM[1] + Math.sin(h) * r]; };
  for (let i = 0; i < 12; i++) {
    const midden = ((i + 1) / 12) * Math.PI * 2; if (Math.cos(midden) > 0.7) continue; // daar zit de aanbouw
    const w = opGevel(k, hoek(i), hoek(i + 1)), m = w / 2, deur = i === 5, G: Gat[] = deur ? [{ x: m, b: 1.15, onder: 0.12, top: 2.7, boog: 0.7, kruis: false }] : i % 2 ? [{ x: m, b: 1.05, onder: 2.5, top: 6.6, boog: 1 }] : [];
    wand(k, 0, w, 0, H, G, steen, 0.28, { lood: true }); k.verf(Z, MAT.steen); for (const g of G) om(k, g, 0.18, 0.06, true, deur); if (!G.length) { const g: Gat = { x: m, b: 1.05, onder: 2.5, top: 6.6, boog: 1 }; k.verf([136, 80, 60], MAT.baksteen).vlak([m - 0.52, 2.5, 0.01], [m + 0.52, 2.5, 0.01], ...boogLijn(g, 6).reverse().map(([x, y]): P => [x, y, 0.01])).verf(Z, MAT.steen); om(k, g, 0.1, 0.04, true); }
    if (deur) { k.verf([92, 46, 34]).blok(m - 0.58, 0.12, -0.28, m + 0.58, 2.1, -0.18, 'a').verf(Z, MAT.steen).blok(m - 0.75, 3.3, 0, m + 0.75, 3.42, 0.14, 'a'); schild(k, m, 3.95, 0.06, 0.55, [[236, 232, 220], [200, 160, 60], [236, 232, 220]]); const g: Gat = { x: m, b: 0.8, onder: 5, top: 6.6, boog: 0.7 }; k.verf([44, 50, 58], MAT.lood).vlak([m - 0.4, 5, 0.03], [m + 0.4, 5, 0.03], ...boogLijn(g, 6).reverse().map(([x, y]): P => [x, y, 0.03])).verf(Z, MAT.steen); om(k, g, 0.13, 0.07, true); }
    for (let y = 0.5, j = 0; y < H - 0.4; y += 0.52, j++) for (const s of [0, 1]) { const b = (j + s) % 2 ? 0.2 : 0.42; k.verf(Z, MAT.steen).blok(s ? w - b : 0, y, 0, s ? w : b, y + 0.34, 0.05, 'a'); }
    k.verf([176, 164, 140], MAT.steen).blok(0, 0, 0, w, 0.5, 0.12, 'ao').verf(Z, MAT.steen).blok(-0.03, H - 0.32, 0, w + 0.03, H - 0.12, 0.12, 'a').blok(-0.06, H - 0.12, 0, w + 0.06, H, 0.24, 'a');
  }
  k.zet(JERUZALEM[0], 0, -JERUZALEM[1]); const R: [number, number][] = [[JR + 0.42, H - 0.06], [JR * 0.72, 9.85], [JR * 0.36, 12.2], [0.16, 14.3]];
  k.verf([100, 110, 122], MAT.lei); for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) { const Q = (t: number, r: number, y: number): P => { const h = ((t + 0.5) / 12) * Math.PI * 2; return [Math.cos(h) * r, y, -Math.sin(h) * r]; }; k.vlak(Q(j, ...R[i]), Q(j + 1, ...R[i]), Q(j + 1, ...R[i + 1]), Q(j, ...R[i + 1])); k.verf([146, 156, 164], MAT.lei).staaf(Q(j, ...R[i]), Q(j, ...R[i + 1]), 0.045, 4).verf([100, 110, 122], MAT.lei); }
  k.verf([150, 158, 164], MAT.steen).ring(0, 0, 0.24, 0.2, 14.1, 14.5, 8).verf(GOUD, MAT.glans).romp([[14.5, 0.04, 0.04], [14.62, 0.16, 0.16], [14.78, 0.16, 0.16], [14.9, 0.03, 0.03]], 8); k.verf(IJZER, MAT.glans).staaf([0, 14.8, 0], [0, 16.3, 0], 0.03).staaf([-0.34, 15.7, 0], [0.34, 15.7, 0], 0.03);
}

// ---------------------------------------------------------------- Arti Legi, 1855, W.C. van Goor
const ARTI: [Punt, Punt] = [[100.4, 57.8], [104.6, 50.3]];
function arti(k: Bouwer, los: Bouwer) {
  const [A, B] = ARTI, w = opGevel(k, A, B), m = w / 2, C: Kleur = [176, 160, 132], pl: [Kleur, number] = [C, MAT.pleister], L: Kleur = [212, 200, 174], X = [0.175, 0.5, 0.825].map(f => f * w), D: Kleur = [150, 136, 110];
  const laag: Gat[] = [X[0], X[2]].map(x => ({ x, b: 1.35, onder: 1.05, top: 3.55, boog: 0.4, rond: true })), poort: Gat = { x: m, b: 1.6, onder: 0.3, top: 3.75, boog: 0.8, rond: true, kruis: false }, een: Gat[] = X.map(x => ({ x, b: 1.3, onder: 5.15, top: 8.05 })), twee: Gat[] = X.map(x => ({ x, b: 1.2, onder: 9.15, top: 10.85, boog: 0.35, rond: true })), H: { hout: Kleur; glas: boolean } = { hout: [240, 234, 220], glas: true };
  wand(k, 0, w, 0, 4.45, [...laag, poort], pl, 0.3, H); wand(k, 0, w, 4.45, 8.75, een, pl, 0.26, H); wand(k, 0, w, 8.75, 11.7, twee, pl, 0.24, H);
  k.verf([162, 146, 118], MAT.pleister); for (let y = 0.75; y < 4.2; y += 0.42) { let x = 0; for (const g of [laag[0], poort, laag[1]]) { const h = g.b / 2 + 0.2; if (y < g.top + 0.2) { k.blok(x, y, 0, g.x - h, y + 0.36, 0.05, 'a'); x = g.x + h; } } k.blok(x, y, 0, w, y + 0.36, 0.05, 'a'); } // bossage
  k.verf(L, MAT.steen); for (const g of laag) om(k, g, 0.18, 0.09, true, true); om(k, poort, 0.28, 0.14, true, true); k.verf([150, 142, 126], MAT.steen).blok(-0.05, 0, 0, m - 1.1, 0.72, 0.1, 'ao').blok(m + 1.1, 0, 0, w + 0.05, 0.72, 0.1, 'ao').blok(m - 1.15, 0, 0, m + 1.15, 0.15, 0.7, 'ao').blok(m - 1.05, 0.15, 0, m + 1.05, 0.3, 0.38, 'ao'); k.verf([62, 40, 30]).blok(m - 0.8, 0.3, -0.3, m + 0.8, 2.95, -0.2, 'a').verf([92, 62, 44]); for (const s of [-0.4, 0.4]) for (const [y, h] of [[0.5, 0.75], [1.4, 1.35]]) k.blok(m + s - 0.28, y, -0.2, m + s + 0.28, y + h, -0.16, 'a');
  k.verf(L, MAT.steen).blok(-0.05, 4.32, 0, w + 0.05, 4.45, 0.14, 'a').blok(-0.12, 4.45, 0, w + 0.12, 4.58, 0.24, 'a'); for (const x of [0.22, w / 2 - 1.42, w / 2 + 1.42, w - 0.22]) pilaster(k, x, 0.4, 4.6, 11.4, 0.13, L, true);
  for (const g of een) { k.verf(L, MAT.steen); om(k, g, 0.16, 0.08, true); k.blok(g.x - 0.95, 8.25, 0, g.x + 0.95, 8.38, 0.28, 'a'); if (g.x === m) plak(k, dubbel(m, [[0.98, 8.38], [0.6, 8.62], [0, 8.8]]), 0, 0.24, [m, 8.48]); else hek(k, g.x - 0.7, g.x + 0.7, 5.15, 0.12, 0.6); } for (const g of twee) { k.verf(L, MAT.steen); om(k, g, 0.15, 0.08, true, true); }
  // het balkon boven de ingang
  k.verf(L, MAT.steen).blok(m - 1.5, 4.72, 0, m + 1.5, 4.94, 1.05, 'a'); for (const s of [-1.15, 1.15]) k.verf(D, MAT.steen).vlak([m + s - 0.12, 3.95, 0.12], [m + s + 0.12, 3.95, 0.12], [m + s + 0.12, 4.72, 0.95], [m + s - 0.12, 4.72, 0.95]).vlak([m + s - 0.12, 3.95, 0], [m + s - 0.12, 3.95, 0.12], [m + s - 0.12, 4.72, 0.95], [m + s - 0.12, 4.72, 0]).vlak([m + s + 0.12, 3.95, 0.12], [m + s + 0.12, 3.95, 0], [m + s + 0.12, 4.72, 0], [m + s + 0.12, 4.72, 0.95]); hek(k, m - 1.42, m + 1.42, 4.94, 0.98, 0.92); k.verf(IJZER, MAT.glans); for (const s of [-1.42, 1.42]) k.staaf([m + s, 5.83, 0], [m + s, 5.83, 0.98], 0.025).staaf([m + s, 5.02, 0], [m + s, 5.02, 0.98], 0.02);
  // kroonlijst en attiek met de naam: voor de kunst en voor de wet
  lijst(k, 0, w, 12.02, 0.6, L, 0.46, MAT.steen, C); k.verf(...pl).blok(0, 12.02, -0.5, w, 13.05, 0.02, 'o').verf(L, MAT.steen).blok(-0.08, 13.05, -0.56, w + 0.08, 13.2, 0.12).blok(m - 1.75, 12.2, 0, m + 1.75, 12.92, 0.08, 'a').verf([74, 50, 26]); tekst(k, 'ARTI LEGI', m, 12.36, 0.09, 0.4, 0.36, 0.075); k.verf(L, MAT.steen); plak(k, dubbel(m, [[1.5, 13.2], [1.3, 13.42], [0.7, 13.7], [0, 13.82]]), -0.3, 0.1, [m, 13.35]); for (const x of [0.25, w - 0.25]) vaas(k, x, 13.2, -0.22, 0.8, L);
  k.verf(IJZER, MAT.glans).staaf([m, 5.5, 0.98], [m, 8.6, 2.5], 0.035, 5); opGevel(los, A, B); vlag(los, m, 8.55, 2.46, [[34, 70, 140], [244, 240, 232], [200, 30, 44]], 1.7, 1.1);
}

// ---------------------------------------------------------------- De Visbanken, 1588 en 1706: twee open galerijen aan de Gouwe
/** Per galerij: de lange zijde aan de straat (van buiten gezien van links naar rechts), de diepte en het aantal zuilen. */
export const VISBANK: { a: Punt; b: Punt; d: number; n: number }[] = [{ a: [-39.2, -170.3], b: [-53.7, -183.3], d: 3.75, n: 9 }, { a: [-43.9, -194.4], b: [-31.6, -182.1], d: 3.6, n: 8 }], COMMIES: Punt[] = [[-54.7, -184.6], [-57.3, -186.9], [-55, -189.6], [-52.4, -187.1]];
function visbanken(k: Bouwer) {
  const Z: Kleur = [206, 196, 174], S: Kleur = [150, 146, 134], WITH: Kleur = [232, 226, 210]; const nr = k.nr; k.nr = -1;
  for (const { a, b, d, n } of VISBANK) {
    const w = opGevel(k, a, b), X = Array.from({ length: n }, (_, i) => 0.42 + ((w - 0.84) * i) / (n - 1)); k.verf([122, 78, 62], MAT.baksteen).blok(0, -1.2, -d, w, -0.02, 0, 'bo').verf(S, MAT.steen).blok(-0.06, -0.06, -d - 0.06, w + 0.06, 0.14, 0.06, 'o');
    for (const z of [-0.34, -d + 0.34]) for (const x of X) k.verf(Z, MAT.steen).blok(x - 0.24, 0.14, z - 0.24, x + 0.24, 0.32, z + 0.24, 'o').ring(x, z, 0.2, 0.2, 0.32, 0.4, 9).ring(x, z, 0.17, 0.145, 0.4, 2.5, 9, 0.5, true).ring(x, z, 0.16, 0.16, 2.42, 2.48, 9).ring(x, z, 0.145, 0.24, 2.5, 2.62, 9).blok(x - 0.25, 2.62, z - 0.25, x + 0.25, 2.74, z + 0.25);
    for (const z of [-0.34, -d + 0.34]) k.verf(WITH).blok(0.16, 2.74, z - 0.18, w - 0.16, 3.16, z + 0.18); for (const x of [0.34, w - 0.34]) k.blok(x - 0.18, 2.74, -d + 0.34, x + 0.18, 3.16, -0.34, 'va'); k.verf([176, 164, 138], MAT.steen); for (let x = 0.42; x < w - 0.2; x += 0.62) { k.blok(x - 0.07, 2.82, -0.16, x + 0.07, 3.12, -0.12, 'a'); k.blok(x - 0.07, 2.82, -d + 0.12, x + 0.07, 3.12, -d + 0.16, 'v'); } // trigliefen
    k.verf(WITH).blok(-0.12, 3.16, -d - 0.12, w + 0.12, 3.26, 0.12).blok(-0.26, 3.26, -d - 0.26, w + 0.26, 3.36, 0.26).verf([150, 118, 84]).vlak([0.2, 3.15, -0.2], [0.2, 3.15, -d + 0.2], [w - 0.2, 3.15, -d + 0.2], [w - 0.2, 3.15, -0.2]);
    const u = 0.34, h1 = 3.36, h2 = 4.0, h3 = 5.05, q = (t: number, y: number): [P, P, P, P] => [[-u + t, y, u - t], [w + u - t, y, u - t], [w + u - t, y, -d - u + t], [-u + t, y, -d - u + t]], r0 = q(0, h1), r1 = q(0.85, h2), r2 = q(d / 2 + u - 0.06, h3); k.verf(LEI, MAT.lei); for (const [p, o] of [[r0, r1], [r1, r2]] as const) for (let i = 0; i < 4; i++) k.vlak(p[i], p[(i + 1) % 4], o[(i + 1) % 4], o[i]); k.verf([150, 160, 168], MAT.steen).staaf(r2[0], r2[1], 0.07, 5); for (let i = 0; i < 4; i++) k.staaf(r0[i], r1[i], 0.045, 4).staaf(r1[i], r2[i], 0.045, 4); for (const p of [r2[0], r2[1]]) k.verf(GOUD, MAT.glans).romp([[h3, 0.05, 0.05, p[2], p[0]], [h3 + 0.16, 0.13, 0.13, p[2], p[0]], [h3 + 0.3, 0.12, 0.12, p[2], p[0]], [h3 + 0.55, 0.01, 0.01, p[2], p[0]]], 7);
    for (let i = 1; i < n - 1; i += 2) { const x = (X[i] + X[i + 1 < n ? i + 1 : i]) / 2; if (i % 4 === 3) continue; k.verf(S, MAT.steen).blok(x - 0.72, 0.84, -d + 0.42, x + 0.72, 0.94, -d + 1.15).blok(x - 0.55, 0.14, -d + 0.5, x - 0.38, 0.84, -d + 1.05, 'bo').blok(x + 0.38, 0.14, -d + 0.5, x + 0.55, 0.84, -d + 1.05, 'bo'); } // de stenen banken waarop de vis lag, het pad erlangs blijft vrij
  }
  k.nr = nr; for (let i = 0; i < 4; i++) { // het huisje van de commissaris
    const w = opGevel(k, COMMIES[i], COMMIES[(i + 1) % 4]), g: Gat = i === 1 ? { x: w / 2, b: 1, onder: 0.12, top: 2.35, kruis: false } : { x: w / 2, b: 1.05, onder: 1.15, top: 2.4 }; wand(k, 0, w, 0, 3.05, [g], [[158, 94, 70], MAT.baksteen], 0.2, WITHOUT); if (i === 1) k.verf([40, 70, 56]).blok(w / 2 - 0.5, 0.12, -0.2, w / 2 + 0.5, 2.35, -0.12, 'a'); else luiken(k, g, [40, 70, 56], [-1, 1], 1, 0.4);
    k.verf([176, 110, 84], MAT.baksteen); for (let y = 0.35, j = 0; y < 2.8; y += 0.42, j++) for (const s of [0, 1]) { const b = j % 2 ? 0.34 : 0.5; k.blok(s ? w - b : -0.05, y, 0, s ? w + 0.05 : b, y + 0.34, 0.06, 'a'); } k.verf(WIT).blok(-0.14, 2.85, -0.05, w + 0.14, 3.08, 0.16, 'a').blok(-0.24, 3.08, -0.05, w + 0.24, 3.18, 0.28, 'a').verf(LEI, MAT.lei).drie([-0.3, 3.18, 0.32], [w + 0.3, 3.18, 0.32], [w / 2, 5.15, -w / 2]);
  }
  k.verf(GOUD, MAT.glans); { const c = COMMIES.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]); k.zet(c[0], 0, -c[1]).romp([[5.05, 0.04, 0.04], [5.2, 0.15, 0.15], [5.36, 0.13, 0.13], [5.62, 0.01, 0.01]], 7); }
}

export const ICONEN: Icoon[] = [
  { naam: 'De Waag', nr: 1214, jaar: 1668, bij: [68, 93], verf: VERF.grijsPan, alles: true, bouw: waag },
  { naam: 'Hotel De Zalm', nr: 1093, jaar: 1670, bij: [84, 82], verf: VERF.witLei, weg: [ZALM], strook: { a: ZALM[3], b: ZALM[4], z: -2.75, rand: 0.7 }, bouw: zalm },
  { naam: 'Agnietenkapel', nr: 1610, jaar: 1480, bij: [83, 172], verf: VERF.geelPan, weg: [[...AGNIET, AGNIET[0]]], bouw: agniet },
  { naam: 'Gouwekerk', nr: 230, jaar: 1903, bij: [-60, -255], verf: VERF.roodLei, strook: { a: GOUWE[0], b: GOUWE[1], z: -2.2, rand: 2.4 }, rond: { p: KRUISING, r: 7, y: 30.6 }, bouw: gouwekerk },
  { naam: 'De Moriaan', nr: 170, jaar: 1625, bij: [112, -270], verf: VERF.roodPan, weg: [[...MORIAAN]], voor: MORIAAN, bouw: moriaan },
  { naam: 'Museum Gouda', nr: 653, jaar: 1619, bij: [92, -170], verf: VERF.roodPan, weg: [[...GASTHUIS]], voor: GASTHUIS, strook: { a: GASTHUIS[0], b: GASTHUIS[1], z: -9.2, rand: 2 }, bouw: gasthuis },
  { naam: 'Gasthuiskapel', nr: 654, jaar: 1443, bij: [88, -156], verf: VERF.roodLei, weg: [[...KAPEL]], voor: KAPEL, bouw: kapel },
  { naam: 'Lazaruspoortje', nr: 617, jaar: 1963, bij: [120, -119], verf: VERF.roodPan, weg: [[...LAZARUS]], voor: LAZARUS, bouw: lazarus },
  { naam: 'Weeshuis', nr: 814, jaar: 1642, bij: [240, -104], verf: VERF.roodPan, weg: [[...WEES]], voor: WEES, bouw: weeshuis },
  { naam: 'Jeruzalemkapel', nr: 776, jaar: 1497, bij: [220, -94], verf: VERF.roodPan, rond: { p: JERUZALEM, r: 6, y: -1 }, bouw: jeruzalem },
  { naam: 'Arti Legi', nr: 1086, jaar: 1853, bij: [108, 60], verf: VERF.witLei, weg: [[...ARTI]], voor: ARTI, bouw: arti },
  { naam: 'De Visbanken', nr: 651, jaar: 1830, bij: [-55, -187], verf: VERF.roodLei, alles: true, bouw: visbanken },
];
const OP_NR = new Map(ICONEN.map(i => [i.nr, i]));
export const isIcoon = (nr: number) => OP_NR.has(nr);

/** Vervalt dit stadsvlak? `p` zijn de hoeken op de kaart, met hoogte. */
export function vervalt(nr: number, isMuur: boolean, p: P[]): boolean {
  const i = OP_NR.get(nr); if (!i) return false; if (i.alles) return true;
  if (isMuur && i.weg?.some(rij => rij.some((a, j) => { const b = rij[j + 1]; if (!b) return false; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return p.every(([x, y]) => { const u = (x - a[0]) * tx + (y - a[1]) * ty, d = (x - a[0]) * ty - (y - a[1]) * tx; return Math.abs(d) < 0.75 && u > -1.1 && u < l + 1.1; }); }))) return true;
  if (i.strook) { const { a, b, z, rand } = i.strook, l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; if (p.every(([x, y]) => { const u = (x - a[0]) * tx + (y - a[1]) * ty, d = (x - a[0]) * ty - (y - a[1]) * tx; return d > z && u > -rand && u < l + rand; })) return true; }
  return !!i.rond && p.every(([x, y, h]) => h > i.rond!.y && Math.hypot(x - i.rond!.p[0], y - i.rond!.p[1]) < i.rond!.r);
}
/** Het oude dak van het gasthuis loopt achter de gevel door. Wat boven het nieuwe schilddak uitsteekt, zakt eronder. */
export function druk(nr: number, pos: Float32Array, van: number, tot: number) {
  if (nr !== 653) return; const [a, b] = GASTHUIS, l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, { goot, nok, in: i0, diep } = GASTDAK;
  for (let i = van; i < tot; i++) { const x = pos[i * 3] - a[0], y = -pos[i * 3 + 2] - a[1], u = x * tx + y * ty, z = x * ty - y * tx; if (u < -1 || u > l + 1 || z > 0.5 || z < -diep - 1.4) continue; const f = Math.min(1, (0.4 - z) / (diep / 2 + 0.4), (z + diep + 1.6) / (diep / 2 + 1.6), (u + 0.4) / (i0 + 0.4), (l + 0.4 - u) / (i0 + 0.4)); pos[i * 3 + 1] = Math.min(pos[i * 3 + 1], goot - 0.4 + (nok - goot) * Math.max(0, f)); }
}
export const verfVan = (nr: number) => OP_NR.get(nr)?.verf;

/** Bouwt alle iconen; elk houdt zijn pandnummer voor de spiegeling in het water. */
export function bouwIconen(k: Bouwer, los: Bouwer) { const oud = k.nr; for (const i of ICONEN) { k.nr = i.nr; i.bouw?.(k, los); } k.nr = oud; k.zet(); los.zet(); }

/** Bomen staan in de Goudse straten soms pal voor een bekende gevel. Die schuiven langs de straat op tot net naast het pand. */
export function vrijZicht(bomen: Int16Array): Int16Array {
  const uit = bomen.slice(); for (const { voor } of ICONEN) if (voor) {
    const [a, b] = voor, w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w;
    for (let i = 0; i < uit.length; i += 3) { const x = uit[i] / 40 - a[0], y = uit[i + 1] / 40 - a[1], u = x * tx + y * ty, d = x * ty - y * tx; if (d < 0 || d > 12 || u < -0.5 || u > w + 0.5) continue; const s = (u < w / 2 ? -1.4 : w + 1.4) - u; uit[i] += Math.round(s * tx * 40); uit[i + 1] += Math.round(s * ty * 40); }
  }
  return uit;
}
