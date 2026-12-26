// De tuin van Oranjelaan 1, naar foto's en de luchtfoto: een haag van klimop langs de stoep, een smeedijzeren poortje voor de deur, de grote rode beuk, een open houten carport op grind, en aan de schoolkant een terras boven een laag muurtje, thujazuilen, een trampoline en een jong boompje tussen twee palen. In meters op de kaart: x naar het oosten en -y als diepte.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { kapel, raam, tegels, Vak } from './bouwdoos';
import { BLAD, bladheg, bladstruik, bolblad, zuilblad } from './groen';
import { HUIS } from './meesterhuis';

type Q = [number, number];
const q = (x: number, y: number): Q => [x, -y], K = (u: number, v: number): Q => { const p = HUIS.punt(u, v); return [p[0], -p[1]]; }, IJZER: Kleur = [42, 45, 48], HOUT: Kleur = [132, 117, 99], KLIMOP: Kleur = [36, 54, 28];

/** Schutting van liggende planken tussen palen, elke plank net iets anders van kleur. */
export function planken(k: Bouwer, los: Bouwer, a: Q, b: Q, h: number, kleur: Kleur = HOUT, paal = 2, dicht = 0.93) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, n = Math.round(h / 0.15), m = Math.max(1, Math.round(l / paal)), p = (t: number, y: number, s: number): P => [a[0] + dx * t - dz * s, y, a[1] + dz * t + dx * s]; k.verf(kleur);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const t = 0.82 + 0.3 * (Math.abs(Math.sin(i * 7.1 + j * 3.7 + a[0])) % 1), y0 = 0.05 + (j * (h - 0.05)) / n, y1 = y0 + ((h - 0.05) / n) * dicht, x0 = (l * i) / m, x1 = (l * (i + 1)) / m; k.verf([kleur[0] * t, kleur[1] * t, kleur[2] * t]).vlak(p(x0, y0, 0.02), p(x1, y0, 0.02), p(x1, y1, 0.02), p(x0, y1, 0.02)).vlak(p(x1, y0, -0.02), p(x0, y0, -0.02), p(x0, y1, -0.02), p(x1, y1, -0.02)); }
  los.verf([kleur[0] * 0.82, kleur[1] * 0.82, kleur[2] * 0.82]); for (let i = 0; i <= m; i++) los.staaf(p((l * i) / m, 0, 0), p((l * i) / m, h + 0.06, 0), 0.065, 4);
}

function poortje(k: Bouwer, los: Bouwer) {
  const a = q(120.0, 387.1), b = q(120.98, 387.82), p = (t: number, y: number): P => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t], top = (t: number) => 1.12 + 0.34 * Math.sin(t * Math.PI), l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.verf(IJZER, MAT.glans); for (const t of [0, 1]) k.staaf(p(t, 0), p(t, 1.38), 0.04, 6).ring(p(t, 0)[0], p(t, 0)[2], 0.055, 0.02, 1.38, 1.46, 6);
  for (const y of [0.12, 0.62, 0.86]) k.staaf(p(0.04, y), p(0.96, y), 0.013, 4); for (let i = 0; i < 6; i++) k.staaf(p(0.04 + (0.92 * i) / 6, top(i / 6) - 0.08), p(0.04 + (0.92 * (i + 1)) / 6, top((i + 1) / 6) - 0.08), 0.014, 4); los.verf(IJZER, MAT.glans); for (let i = 0; i <= 8; i++) { const t = 0.04 + (0.92 * i) / 8, h = top((t - 0.04) / 0.92); los.staaf(p(t, 0.12), p(t, h), 0.009, 4); const r = p(t, h); los.ring(r[0], r[2], 0.022, 0.001, h, h + 0.1, 4); }
  // krullen: ringen tussen de twee regels, en één grote onder de boog
  const krul = (t: number, y: number, r: number) => { for (let i = 0; i < 8; i++) { const f = (i / 8) * 6.283, g = ((i + 1) / 8) * 6.283; los.staaf(p(t + (Math.cos(f) * r) / l, y + Math.sin(f) * r), p(t + (Math.cos(g) * r) / l, y + Math.sin(g) * r), 0.008, 3); } }; for (let i = 0; i < 4; i++) krul(0.155 + i * 0.23, 0.74, 0.1); krul(0.5, 1.12, 0.13);
  k.zet(119.93, 0, a[1] + 0.02, 0.62); k.verf([52, 56, 60], MAT.glans).blok(-0.42, 1.04, -0.09, -0.02, 1.36, 0.09).verf([66, 70, 74], MAT.glans).blok(-0.44, 1.36, -0.11, 0, 1.39, 0.12); los.zet(119.93, 0, a[1] + 0.02, 0.62); los.verf([20, 22, 24]).blok(-0.37, 1.26, 0.09, -0.07, 1.285, 0.096, 'a'); k.zet(); los.zet(); // de brievenbus
}

function beuk(k: Bouwer, los: Bouwer) {
  const x = 122.3, z = -387.9, G: Kleur = [108, 104, 97], g: Kleur = [96, 93, 87]; k.verf(G, MAT.pleister).romp([[-0.05, 0.98, 0.9, z, x], [0.1, 0.8, 0.74, z, x], [0.3, 0.66, 0.62, z, x], [0.8, 0.56, 0.54, z, x + 0.02], [2.2, 0.5, 0.49, z, x + 0.04], [3.0, 0.54, 0.53, z, x + 0.06], [3.7, 0.56, 0.6, z, x + 0.08], [4.3, 0.3, 0.36, z, x + 0.08]], 16);
  // de gesteltakken buigen eerst naar buiten en dan omhoog; elke tak splitst nog een keer
  for (const [voet, tx, h, ty, d] of [[2.7, 119.3, 8.2, 387.0, 0.25], [2.9, 125.0, 8.8, 386.4, 0.25], [3.1, 121.2, 11.4, 390.3, 0.3], [2.8, 124.6, 9.8, 390.2, 0.26], [3.2, 122.6, 13.2, 387.7, 0.38], [2.3, 117.6, 6.9, 388.9, 0.15], [2.6, 123.5, 8.6, 384.4, 0.18], [2.5, 126.6, 7.4, 389.4, 0.15]]) {
    const op = (t: number): [number, number, number] => { const s = t ** 0.8; return [x + 0.06 + (tx - x) * s, voet + (h - voet) * t, z - (ty + z) * s]; }, D: [number, number, number, number, number][] = []; for (let i = 0; i <= 6; i++) { const t = i / 6, p = op(t), r = d * (1 - 0.78 * t); D.push([p[1], r, r, p[2], p[0]]); } k.verf(g, MAT.pleister).romp(D, 9);
    los.verf(g, MAT.pleister); for (const [t, s] of [[0.42, 1], [0.6, -1], [0.78, 1]]) { const a = op(t), e = op(Math.min(1, t + 0.3)); los.staaf(a, [e[0] + s * (ty + z) * 0.34, e[1] + 0.5, e[2] + s * (tx - x) * 0.34], d * (0.42 - 0.3 * t), 5); }
  }
}

function carport(k: Bouwer, los: Bouwer) {
  const T = 2.12, palen: Q[] = [[8.2, -7.5], [10.25, -7.4], [12.1, -7.3], [13.35, -9.45], [10.8, -10.05], [8.2, -10.1]], lig = (a: Q, b: Q, y: number, d = 0.055) => { const A = K(...a), B = K(...b); k.verf(HOUT).staaf([A[0], y, A[1]], [B[0], y, B[1]], d, 4); }; k.verf(HOUT); for (const [u, v] of palen) { const p = K(u, v); k.staaf([p[0], 0, p[1]], [p[0], T, p[1]], 0.075, 4); }
  for (let i = 0; i < palen.length; i++) lig(palen[i], palen[(i + 1) % palen.length], T + 0.05, 0.085); for (const [a, b] of [[[9.2, -7.45], [9.2, -10.08]], [[10.25, -7.4], [10.25, -10.05]], [[11.3, -7.35], [11.3, -9.95]], [[12.1, -7.3], [12.35, -9.72]]] as [Q, Q][]) lig(a, b, T + 0.14); planken(k, los, K(8.2, -7.5), K(10.25, -7.4), 1.86, [156, 133, 106]); planken(k, los, K(7.7, -10.1), K(7.7, -7.5), 1.86, [156, 133, 106]);
  const p = K(8.1, -7.3); los.zet(p[0], 0, p[1], HUIS.hoek); los.verf([232, 234, 232], MAT.glans).blok(-0.12, 1.08, -0.02, 0.14, 1.46, 0.1).verf([60, 64, 66]).ring(0.01, 0.1, 0.05, 0.05, 1.0, 1.08, 6); los.zet(); // de laadpaal
  bladheg(k, los, q(127.0, 394.3), q(116.8, 400.35), 2.35, 0.95, [20, 30, 18], BLAD.donker, 8, 0.46); bladheg(k, los, q(121.12, 387.98), q(121.62, 388.34), 1.32, 0.6, KLIMOP, BLAD.klimop, 15, 0.36); k.verf(IJZER, MAT.glans).staaf([122.35, 0, -388.85], [122.35, 1.32, -388.85], 0.045, 4);
}

function terras(k: Bouwer, los: Bouwer) {
  const H = HUIS, a = -6.9, b = -3.72, v0 = -4.0, v1 = 3.85, h = 0.28, MUUR: Kleur = [128, 131, 132], S: Kleur = [150, 128, 108]; H.zet(k); H.zet(los); k.verf(S).blok(a, 0, v0, b, h, v1, 'o'); tegels(los, H, a, b, v0, v1, [0.38, 0.25], [[172, 148, 124], [146, 122, 104], [160, 138, 118], [126, 112, 102], [182, 160, 136], [138, 126, 116]], MAT.pleister, h + 0.006);
  k.verf([64, 50, 40], MAT.pleister).blok(b, 0, 1.55, 1.75, h, v1, 'o'); // het plantvak onder de erker
  // het lage muurtje van gestapelde steen, met twee treden
  const rij = (u0: number, w0: number, u1: number, w1: number) => { k.verf(MUUR).blok(u0, 0, w0, u1, 0.44, w1, 'o'); for (const [p0, p1] of [[u0, u1]]) if (p1 - p0 > 0.5) for (let j = 0; j < 4; j++) for (let x = p0 + (j % 2 ? 0.1 : 0); x < p1 - 0.05; x += 0.21) { const t = 0.84 + 0.3 * Math.abs(Math.sin(x * 9.1 + j * 4.3)); los.verf([MUUR[0] * t, MUUR[1] * t, MUUR[2] * t], MAT.pleister).vlak([x + 0.008, j * 0.11 + 0.008, w1 + 0.008], [Math.min(p1, x + 0.2), j * 0.11 + 0.008, w1 + 0.008], [Math.min(p1, x + 0.2), j * 0.11 + 0.102, w1 + 0.008], [x + 0.008, j * 0.11 + 0.102, w1 + 0.008]); } los.verf([146, 149, 150], MAT.pleister).vlak([u0 - 0.02, 0.446, w1 + 0.02], [u1 + 0.02, 0.446, w1 + 0.02], [u1 + 0.02, 0.446, w0 - 0.02], [u0 - 0.02, 0.446, w0 - 0.02]); };
  rij(a, v1, -4.55, v1 + 0.28); rij(-3.35, v1, 1.95, v1 + 0.28); rij(1.67, 1.5, 1.95, v1); k.verf(S).blok(-4.55, 0, v1, -3.35, h, v1 + 0.3, 'o').blok(-4.55, 0, v1 + 0.3, -3.35, 0.14, v1 + 0.72, 'o');
  k.zet(); los.zet(); const st = (u: number, v: number, r: number, y: number, blad: number, n: number, kleur: Kleur = [28, 38, 20], maat?: number) => { const p = K(u, v); bladstruik(k, los, p[0], p[1], r, h + y, kleur, blad, n, maat); };
  for (const [u, v, r, blad] of [[-2.9, 3.25, 0.4, BLAD.buxus], [-2.0, 3.3, 0.34, BLAD.paars], [-1.2, 3.2, 0.42, BLAD.geelgroen], [-0.3, 3.3, 0.36, BLAD.klimop], [0.5, 3.1, 0.38, BLAD.geelgroen], [1.2, 3.25, 0.34, BLAD.paars], [-0.9, 2.2, 0.4, BLAD.klimop], [0.8, 2.2, 0.42, BLAD.rood], [-2.4, 2.2, 0.36, BLAD.klimop]] as const) st(u, v, r, r * 0.6, blad, 26, undefined, 0.28); st(1.35, 0.75, 0.3, 1.5, BLAD.geelgroen, 22); st(2.95, 1.35, 0.72, 0.75, BLAD.klimop, 52, undefined, 0.36); st(3.1, 1.2, 0.5, 1.6, BLAD.klimop, 34, undefined, 0.34);
  // roze bloemen tussen het groen
  los.verf([255, 255, 0], MAT.plant); for (let i = 0; i < 9; i++) { const [x, z] = K(-2.7 + i * 0.5, 2.75 + 0.4 * Math.sin(i * 2.3)), c = Math.cos(i * 1.9) * 0.26, s = Math.sin(i * 1.9) * 0.26, y = h - 0.02; los.plant([[x - c, y, z - s], [x + c, y, z + s], [x + c, y + 0.34, z + s], [x - c, y + 0.34, z - s]], 0, i % 2 === 0); los.plant([[x + s, y, z - c], [x - s, y, z + c], [x - s, y + 0.34, z + c], [x + s, y + 0.34, z - c]], 0, i % 2 === 1); }
  for (const [u, v, t] of [[-6.55, 3.15, 2.7], [-5.95, 3.2, 3.0], [-5.35, 3.12, 2.8], [-4.8, 3.2, 3.15]]) { const [x, z] = K(u, v); zuilblad(k, los, x, z, [[h, 0.24], [h + 0.3, 0.34], [h + t * 0.5, 0.32], [h + t * 0.8, 0.19], [h + t, 0.02]], [40, 58, 26], BLAD.liguster, 150, 0.27); }
  // de zwarte pot met siergras, een oranje picknicktafeltje en een lichtgroene tuinstoel
  const [px, pz] = K(-4.3, 0.55); k.verf([34, 35, 37], MAT.glans).ring(px, pz, 0.2, 0.3, h, h + 0.86, 12).verf([52, 42, 34]).schijf(px, h + 0.84, pz, 0.28, 12); bolblad(los, px, h + 0.95, pz, 0.26, BLAD.geelgroen, 22, 0.3); const [tx, tz] = K(-5.6, -1.6); k.zet(tx, h, tz, HUIS.hoek + 0.2); k.verf([204, 124, 58]).blok(-0.6, 0.56, -0.24, 0.6, 0.61, 0.24); for (const s of [-1, 1]) k.blok(-0.6, 0.31, s * 0.5 - 0.11, 0.6, 0.35, s * 0.5 + 0.11).staaf([s * 0.42, 0, -0.52], [s * 0.42, 0.57, -0.12], 0.028, 4).staaf([s * 0.42, 0, 0.52], [s * 0.42, 0.57, 0.12], 0.028, 4);
  const [cx, cz] = K(2.35, 0.9); k.zet(cx, 0, cz, HUIS.hoek - 0.3); k.verf([176, 202, 172]).vlak([-0.27, 0.36, 0.3], [0.27, 0.36, 0.3], [0.25, 0.27, -0.25], [-0.25, 0.27, -0.25]); for (let i = 0; i < 5; i++) k.vlak([-0.25 + i * 0.1, 0.27, -0.24], [-0.16 + i * 0.1, 0.27, -0.24], [-0.17 + i * 0.105, 0.98 - 0.02 * (i - 2) ** 2, -0.52], [-0.27 + i * 0.105, 0.98 - 0.02 * (i - 2) ** 2, -0.52]); for (const s of [-1, 1]) k.blok(s * 0.33 - 0.05, 0.54, -0.34, s * 0.33 + 0.05, 0.57, 0.36).staaf([s * 0.31, 0, 0.3], [s * 0.31, 0.54, 0.3], 0.025, 4).staaf([s * 0.31, 0, -0.42], [s * 0.31, 0.54, -0.3], 0.025, 4); k.zet(); los.zet();
}

function gazon(k: Bouwer, los: Bouwer) {
  // de trampoline: een zwarte mat in een donkere rand op zes poten
  const x = 108.4, z = -382.4, n = 18, R = 1.42, r = 1.14; k.verf([24, 26, 28]).schijf(x, 0.86, z, r, n); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283, p = (t: number, s: number, y: number): P => [x + Math.cos(t) * s, y, z + Math.sin(t) * s]; k.verf([46, 50, 58]).vlak(p(b, R, 0.88), p(a, R, 0.88), p(a, r, 0.88), p(b, r, 0.88)).vlak(p(a, R, 0.76), p(b, R, 0.76), p(b, R, 0.88), p(a, R, 0.88)); if (i % 3 === 0) k.verf([150, 156, 158], MAT.glans).staaf(p(a, R - 0.06, 0), p(a, R - 0.06, 0.78), 0.024, 4); }
  // het jonge boompje tussen twee palen (de kroon staat in bomen.txt)
  k.verf([112, 84, 62]); for (const s of [-0.42, 0.42]) k.staaf([104.6 + s, 0, -381.6 + s * 0.3], [104.6 + s, 1.25, -381.6 + s * 0.3], 0.045, 6); k.verf([124, 104, 84], MAT.pleister); for (const [x, y, h] of [[104.6, 381.6, 4.3], [102.4, 383.0, 4.9]]) { k.staaf([x, 0, -y], [x + 0.04, h * 0.5, -y], 0.05, 6).staaf([x + 0.04, h * 0.5, -y], [x, h, -y - 0.05], 0.028, 5); for (const [f, a] of [[0.34, 0.4], [0.42, 2.6], [0.5, 4.5], [0.6, 1.2], [0.68, 3.6]]) los.staaf([x + 0.03, h * f, -y], [x + Math.cos(a) * 0.5, h * f + 0.75, -y + Math.sin(a) * 0.5], 0.014, 4); }
  los.verf([30, 30, 32]).staaf([104.18, 1.05, -381.73], [105.02, 1.05, -381.47], 0.02, 4);
  for (const [sx, sy, r2, h, blad, n2, m] of [[111.4, 382.75, 0.9, 0.8, BLAD.rood, 64, 0.34], [110.0, 384.7, 0.62, 0.55, BLAD.klimop, 40, 0.34], [112.9, 384.0, 0.75, 0.7, BLAD.geelgroen, 46, 0.34], [114.5, 385.0, 0.72, 0.65, BLAD.buxus, 60, 0.28], [116.3, 386.1, 0.62, 0.55, BLAD.klimop, 40, 0.34], [100.6, 378.0, 0.95, 0.85, BLAD.klimop, 60, 0.4], [101.5, 380.2, 0.8, 0.9, BLAD.geelgroen, 50, 0.38], [102.2, 382.0, 0.9, 0.85, BLAD.donker, 54, 0.44], [102.9, 383.9, 0.8, 1.0, BLAD.rood, 50, 0.36], [106.9, 380.0, 0.66, 0.6, BLAD.liguster, 46, 0.3], [108.6, 380.6, 0.6, 0.5, BLAD.rood, 40, 0.32], [103.0, 378.6, 0.6, 0.55, BLAD.paars, 46, 0.3]] as const) bladstruik(k, los, sx, -sy, r2, h, blad === BLAD.rood ? [58, 22, 20] : [28, 38, 20], blad, n2, m);
}

/** Het huis achter de carport: op het pannendak een brede witte dakkapel met een rij zonnepanelen eronder. De muren en het dak zelf komen uit de kaart. */
function buurhuis(k: Bouwer, los: Bouwer) {
  const B = new Vak(117.3, 401.5, -0.2418), y = (v: number) => 6.2 - v * 0.82; kapel(k, B, 'voor', 3.7, -1.35, y(-1.35) - 0.06, 3.9, 1.32, 1.9, { wang: [232, 233, 230], hout: [236, 237, 234], kol: 4, over: 0.26 });
  const DONKER: Kleur = [48, 50, 54]; B.muur(k, 0, 0, 7.52, 0); raam(k, 0.5, 3.75, 2.95, 5.65, DONKER, 3, 1, { glas: MAT.glas }); raam(k, 0.5, 0.7, 2.95, 2.5, DONKER, 3, 1, { glas: MAT.glas }); raam(k, 5.2, 0.9, 6.7, 2.4, DONKER, 2, 1, { glas: MAT.glas });
  B.muur(k, 7.52, 0, 7.52, -7.83); raam(k, 0.75, 3.75, 2.7, 5.5, DONKER, 2, 1, { glas: MAT.glas }); k.verf([228, 226, 218]).blok(0.6, 5.56, 0, 2.85, 5.8, 0.2, 'a'); raam(k, 4.6, 3.75, 6.6, 5.5, DONKER, 2, 1, { glas: MAT.glas }); raam(k, 3.1, 7.0, 4.7, 8.1, DONKER, 2, 1, { glas: MAT.glas });
  B.zet(k); B.zet(los); k.verf([226, 220, 200]).blok(-0.1, 6.0, 0.02, 7.6, 6.2, 0.5, 'a'); for (let i = 0; i < 4; i++) { const a = 0.35 + i * 1.72, p = (u: number, v: number): P => [u, y(v) + 0.12, v]; los.verf([46, 54, 70], MAT.glans).vlak(p(a, 0.12), p(a + 1.66, 0.12), p(a + 1.66, -0.86), p(a, -0.86)); }
  k.zet(); los.zet();
}

/** Het bord dat vrachtwagens hier weghoudt, met de voorkant naar het oosten. */
function bord(los: Bouwer) {
  const b = new Vak(119.75, 384.3, 1.48); b.zet(los); los.verf([150, 154, 156], MAT.glans).staaf([0, 0, 0], [0, 2.9, 0], 0.036, 6).verf([190, 30, 34], MAT.glans).rondel(0, 2.6, 0.05, 0.3, 20).verf([238, 238, 234], MAT.glans).rondel(0, 2.6, 0.056, 0.225, 20).verf([26, 28, 32]).blok(-0.085, 2.575, 0.05, 0.178, 2.69, 0.063, 'a').blok(-0.178, 2.575, 0.05, -0.097, 2.67, 0.063, 'a').blok(-0.178, 2.553, 0.05, 0.178, 2.58, 0.063, 'a').rondel(-0.132, 2.548, 0.066, 0.034, 10).rondel(0.072, 2.548, 0.066, 0.031, 10).rondel(0.138, 2.548, 0.066, 0.031, 10).verf([214, 218, 220]).vlak([-0.17, 2.618, 0.066], [-0.115, 2.618, 0.066], [-0.115, 2.655, 0.066], [-0.158, 2.655, 0.066]).verf([120, 124, 126]).rondel(0, 2.6, -0.045, -0.3, 12); los.zet();
}
export function meestertuin(k: Bouwer, los: Bouwer) {
  k.zet(); los.zet(); const L: [number, number, number][] = [[98.75, 374.95, 1.72], [101.4, 376.2, 1.6], [104.3, 377.65, 1.5], [110, 380.75, 1.45], [116.9, 384.85, 1.45], [119.72, 386.92, 1.42]]; for (let i = 0; i < L.length - 1; i++) bladheg(k, los, q(L[i][0], L[i][1]), q(L[i + 1][0], L[i + 1][1]), L[i][2], 0.72, KLIMOP, BLAD.klimop, 21, 0.36);
  poortje(k, los); beuk(k, los); carport(k, los); terras(k, los); gazon(k, los); buurhuis(k, los); bord(los); k.zet(); los.zet();
}
