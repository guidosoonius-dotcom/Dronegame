// De Oostpoort: de landpoort met zijn twee torens, het stuk stadsmuur, de waterpoort over de gracht en de witte ophaalbrug uit 1903. Door beide poorten kun je heen vliegen.
// Maten uit de 3DBAG, de hoogtekaart en de luchtfoto; het uiterlijk is afgekeken van foto's. Kaartmeters: x naar het oosten, y naar het noorden.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { anker, hoeken, kozijn, opGevel, punt, WIT, type Muur, type P, type Punt } from '../../stad/gevelhulp';
import { boogLijn, nisbeeld, wand, type Gat } from '../../stad/landmarks';
import { BAND, boogrand, DAK, LOOD, makelaar, naar, ROND, schoorsteen, ZWART } from './steen';

const ROOD: Kleur = [146, 92, 72], BRUIN: Kleur = [124, 100, 84], GEEL: Kleur = [176, 150, 118], PAN: Kleur = [150, 82, 60], LICHT: Kleur = [204, 194, 172], GRIJSWIT: Kleur = [226, 230, 230];
const M: Muur = [BRUIN, MAT.baksteen], drieD = ([x, y]: Punt, h: number): P => [x, h, -y];

/** Een van de twee poorttorens: rond en onderaan roder, met een achtkantige kraag van gele steen en een hoge leien spits. */
function poorttoren(k: Bouwer, x: number, y: number, r: number, draai: number) {
  k.zet(x, 0, -y, draai); k.verf(ROOD, ROND).ring(0, 0, r * 1.035, r * 1.01, -0.2, 4.75, 20, 0, true).verf(BAND, MAT.steen).ring(0, 0, r * 1.05, r * 1.05, 4.75, 4.97, 20).ring(0, 0, r * 1.05, r, 4.97, 5.06, 20).verf(BRUIN, ROND).ring(0, 0, r, r, 5.06, 11.9, 20, 0, true).verf(LICHT, MAT.steen).ring(0, 0, r * 1.012, r * 1.012, 8.3, 8.42, 20);
  for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3, y0 = [2.2, 6.4, 9.6, 2.9, 7.4, 10.1, 5.6][i], c = Math.cos(a), s = Math.sin(a), q = (u: number, h: number): P => [c * (r * 1.045) - s * u, h, s * (r * 1.045) + c * u]; k.verf(LICHT, MAT.steen).vlak(q(0.17, y0 - 0.1), q(-0.17, y0 - 0.1), q(-0.17, y0 + 0.92), q(0.17, y0 + 0.92)); const o = (u: number, h: number): P => [c * (r * 1.052) - s * u, h, s * (r * 1.052) + c * u]; k.verf(ZWART).vlak(o(0.08, y0), o(-0.08, y0), o(-0.08, y0 + 0.8), o(0.08, y0 + 0.8)); } // schietgaten
  // de kraag: elke kant een blinde drielobbige boog, om en om met een klein wit raam
  const R = (r + 0.16) / Math.cos(Math.PI / 8), ap = r + 0.16, kant = 2 * R * Math.sin(Math.PI / 8); k.verf(LICHT, MAT.steen).ring(0, 0, r, R, 11.62, 11.95, 8).ring(0, 0, R + 0.05, R + 0.05, 11.95, 12.12, 8).verf(GEEL, MAT.baksteen).ring(0, 0, R, R, 12.12, 14.25, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (u: number, h: number, d: number): P => [c * (ap + d) - s * u, h, s * (ap + d) + c * u], b = kant * 0.36, boog = (t: number): [number, number] => { const h = Math.PI * t, l = 0.86 + 0.14 * Math.abs(Math.cos(h * 1.5)); return [Math.cos(h) * b * l, 13.2 + Math.sin(h) * b * 1.12 * l]; };
    k.verf([132, 108, 84], MAT.baksteen); for (let j = 0; j < 9; j++) { const [u, h] = boog(j / 9), [w, g] = boog((j + 1) / 9); k.vlak(q(u, 12.35, 0.012), q(w, 12.35, 0.012), q(w, g, 0.012), q(u, h, 0.012)); }
    k.verf(LICHT, MAT.steen); for (let j = 0; j < 9; j++) { const [u, h] = boog(j / 9), [w, g] = boog((j + 1) / 9), m = 1.13, f = (n: number) => 13.2 + (n - 13.2) * m; k.vlak(q(u, h, 0.03), q(w, g, 0.03), q(w * m, f(g), 0.03), q(u * m, f(h), 0.03)); } k.ring(Math.cos(a + Math.PI / 8) * R, Math.sin(a + Math.PI / 8) * R, 0.1, 0.1, 12.12, 14.25, 4);
    if (i % 2 === 0) k.verf(WIT).vlak(q(0.3, 12.55, 0.03), q(-0.3, 12.55, 0.03), q(-0.3, 13.5, 0.03), q(0.3, 13.5, 0.03)).verf([40, 46, 52], MAT.glas).vlak(q(0.22, 12.63, 0.04), q(-0.22, 12.63, 0.04), q(-0.22, 13.42, 0.04), q(0.22, 13.42, 0.04)).verf(WIT).vlak(q(0.02, 12.63, 0.05), q(-0.02, 12.63, 0.05), q(-0.02, 13.42, 0.05), q(0.02, 13.42, 0.05));
  }
  k.verf(LICHT, MAT.steen).ring(0, 0, R, R + 0.2, 14.12, 14.34, 8).verf([92, 74, 58]).ring(0, 0, R + 0.24, R + 0.24, 14.34, 14.46, 8);
  k.verf([54, 57, 64], MAT.lei); const L: [number, number][] = [[14.46, R + 0.24], [15.1, R * 0.86], [16.3, R * 0.68], [18.4, R * 0.48], [21, R * 0.27], [24.6, 0.05]]; for (let i = 0; i < L.length - 1; i++) k.ring(0, 0, L[i][1], L[i + 1][1], L[i][0], L[i + 1][0], 8);
  k.verf([232, 182, 74], MAT.glans).romp([[24.5, 0.07, 0.07], [24.72, 0.17, 0.17], [24.94, 0.06, 0.06]], 7); makelaar(k, 0, 24.7, 0, 1.7); k.verf([232, 182, 74], MAT.glans).vlak([0.04, 26, 0], [0.6, 26.02, 0], [0.5, 26.3, 0], [0.04, 26.34, 0]);
}

/** Verbindt de omtrek van een gat in de ene gevel met die in de gevel ertegenover: zo ontstaat een echte doorgang. `a` en `b` lopen allebei van links naar rechts, gezien van buiten. */
function doorgang(k: Bouwer, A: [Punt, Punt], ga: Gat, B: [Punt, Punt], gb: Gat, y0: number, kleur: Kleur, mat: number) {
  const n = 8, lijn = (g: Gat): [number, number][] => { const L = boogLijn(g, n); return [[g.x - g.b / 2, y0], ...L, [g.x + g.b / 2, y0]]; }, op = ([a, b]: [Punt, Punt], L: [number, number][]) => L.map(([x, y]) => drieD(punt(a, b, x, 0), y)), p = op(A, lijn(ga)), q = op(B, lijn(gb)).reverse(), oog: P = [0, 0, 0]; for (const v of [...p, ...q]) for (let i = 0; i < 3; i++) oog[i] += v[i] / (p.length + q.length); oog[1] = y0 + (ga.top - y0) * 0.45;
  for (let i = 0; i < p.length - 1; i++) { const d = i === 0 || i === p.length - 2 ? 1 : 0.78; k.verf([kleur[0] * d, kleur[1] * d, kleur[2] * d], mat); naar(k, oog, p[i], p[i + 1], q[i + 1], q[i]); }
}
/** Wit raam met kleine ruiten en een bloembak eronder. */
function raam(k: Bouwer, g: Gat, bak = false, lichten = 2) { kozijn(k, g, -0.12, WIT, lichten, [-0.5], 0.09); k.verf(WIT); for (const s of [-1, 1]) k.blok(g.x + (s * g.b) / 2 - 0.05, g.onder - 0.04, -0.1, g.x + (s * g.b) / 2 + 0.05, g.top + 0.05, 0.03, 'a'); if (bak) { k.verf([48, 44, 42]).blok(g.x - g.b * 0.32, g.onder - 0.5, 0.02, g.x + g.b * 0.32, g.onder - 0.28, 0.26, 'a'); k.plant([[g.x - g.b * 0.36, g.onder - 0.34, 0.2], [g.x + g.b * 0.36, g.onder - 0.34, 0.2], [g.x + g.b * 0.36, g.onder - 0.02, 0.24], [g.x - g.b * 0.36, g.onder - 0.02, 0.24]], 1); } }

export function oostpoort(k: Bouwer, los: Bouwer) {
  poorttoren(k, 319.2, 125.3, 2.12, 0.25); poorttoren(k, 321.4, 132.2, 2.2, 0.1);
  const O: [Punt, Punt] = [[320.35, 125.9], [322, 131.1]], W: [Punt, Punt] = [[318.7, 132.1], [316.9, 126.4]], wo = Math.hypot(1.65, 5.2), ww = Math.hypot(1.8, 5.7);
  const go: Gat = { x: wo / 2, b: 2.6, onder: 0, top: 3.95, boog: 1.75, punt: true, leeg: true, kruis: false }, gw: Gat = { x: ww / 2, b: 2.9, onder: 0, top: 4.3, boog: 1.8, punt: true, leeg: true, kruis: false }, raamO: Gat = { x: wo / 2, b: 1.15, onder: 6.35, top: 7.7, kruis: false }, nis: Gat = { x: wo / 2, b: 0.9, onder: 4.35, top: 5.85, boog: 0.42, rond: true, kruis: false, dicht: [150, 134, 110] };
  const deur = (g: Gat): Gat => ({ ...g, b: 2.6 }); // alle gaten in een kolom moeten even breed zijn: daarom de muur in lagen
  opGevel(k, ...O); wand(k, 0, wo, 0, 4.2, [deur(go)], M, 0.5); wand(k, 0, wo, 4.2, 6.05, [nis], M, 0.3); wand(k, 0, wo, 6.05, 9.4, [raamO], M, 0.14, { glas: true }); boogrand(k, go, 0.3, 0.03, 0.2); raam(k, raamO); nisbeeld(k, wo / 2, 4.5, -0.02, 0.8); k.verf(BAND, MAT.steen).blok(0, 9.18, 0, wo, 9.4, 0.14, 'a').blok(nis.x - 0.6, 6.02, 0, nis.x + 0.6, 6.14, 0.12, 'a');
  opGevel(k, ...W); const raamW: Gat[] = [1.75, ww - 1.75].map(x => ({ x, b: 1.05, onder: 5.7, top: 7.1, kruis: false })); wand(k, 0, ww, 0, 4.55, [gw], M, 0.5); wand(k, 0, ww, 4.55, 8.7, raamW, M, 0.14, { glas: true }); boogrand(k, gw, 0.32, 0.03, 0.2); for (const g of raamW) raam(k, g); hoeken(k, ww, 0.1, 8.5, BAND, 0.03, 0.5, [0.34, 0.55]); k.verf(BAND, MAT.steen).blok(0, 8.5, 0, ww, 8.7, 0.14, 'a');
  k.zet(); doorgang(k, O, go, W, gw, 0, [146, 112, 90], MAT.baksteen);
  { // zijmuren en het steile leien dak
    const [zo, no, nw, zw] = [O[0], O[1], W[0], W[1]], r0: Punt = [318.85, 126.15], r1: Punt = [320.5, 131.5], buiten: P = [312, 5, -122], noord: P = [324, 5, -140]; k.verf(...M); naar(k, buiten, drieD(zw, 0), drieD(zo, 0), drieD(zo, 9.4), drieD(r0, 12), drieD(zw, 8.7)); naar(k, noord, drieD(no, 0), drieD(nw, 0), drieD(nw, 8.7), drieD(r1, 12), drieD(no, 9.4));
    k.verf(DAK, MAT.lei); naar(k, [330, 30, -128], drieD([zo[0] + 0.2, zo[1]], 9.3), drieD([no[0] + 0.2, no[1]], 9.3), drieD(r1, 12.05), drieD(r0, 12.05)); naar(k, [305, 30, -132], drieD([nw[0] - 0.2, nw[1]], 8.6), drieD([zw[0] - 0.2, zw[1]], 8.6), drieD(r0, 12.05), drieD(r1, 12.05)); k.verf(LOOD, MAT.glans).staaf(drieD(r0, 12.05), drieD(r1, 12.05), 0.09, 5);
    k.zet(320.4, 0, -130.6, 0.3); schoorsteen(k, 0, 0, 0.85, 0.6, 10, 13.1, M); k.zet();
  }
  { // het lage uitbouwtje tegen de zuidtoren
    const p: Punt[] = [[312.7, 126.4], [316.5, 125.1], [317.4, 127.7], [313.8, 128.9]], m: P = [315, 1, -127]; k.verf(...M); for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4], u: P = [m[0] + (((a[0] + b[0]) / 2 - m[0]) * 4), 1, m[2] + ((-(a[1] + b[1]) / 2 - m[2]) * 4)]; naar(k, u, drieD(a, 0), drieD(b, 0), drieD(b, 2.6), drieD(a, 2.6)); } k.verf(PAN, MAT.lei); const t: P = [315.6, 3.7, -127]; for (let i = 0; i < 4; i++) naar(k, [m[0], 30, m[2]], drieD(p[i], 2.55), drieD(p[(i + 1) % 4], 2.55), t);
  }
  // het stuk stadsmuur met zijn pannendak, en de trapgevel op de hoek bij het water
  { const z0: Punt = [302.2, 137.1], z1: Punt = [318.1, 132.3], n0: Punt = [318.5, 134.1], n1: Punt = [304.7, 138.3], w = Math.hypot(z1[0] - z0[0], z1[1] - z0[1]), wn = Math.hypot(n1[0] - n0[0], n1[1] - n0[1]);
    opGevel(k, z0, z1); const poortje: Gat = { x: 13.7, b: 1.9, onder: 0, top: 3.1, boog: 0.95, rond: true, dicht: [44, 38, 34], kruis: false }, deurtje: Gat = { x: 11.5, b: 0.85, onder: 0, top: 2.05, boog: 0.2, dicht: [52, 40, 32], kruis: false }, hoog: Gat[] = [4.6, 8.3].map(x => ({ x, b: 0.95, onder: 2.9, top: 3.95, kruis: false })); wand(k, 1.6, w, 0, 5.6, [poortje, deurtje, ...hoog], M, 0.24, { glas: true }); boogrand(k, poortje, 0.28, 0.03, 0.1); for (const g of hoog) raam(k, g); for (const x of [3.2, 6.4, 10]) anker(k, x, 4.3, 0.7);
    k.verf([BRUIN[0] * 0.95, BRUIN[1] * 0.95, BRUIN[2]], MAT.baksteen).blok(9.6, 0, 0, 10.3, 5, 0.5, 'ao').verf(BAND, MAT.steen).vlak([9.6, 5, 0.5], [10.3, 5, 0.5], [10.3, 5.5, 0], [9.6, 5.5, 0]);
    opGevel(k, n0, n1); wand(k, 0, wn, -1.4, 5.6, [2.6, 6.4, 10.2].map(x => ({ x, b: 0.32, onder: 2.4, top: 3.7, boog: 0.15, kruis: false, dicht: [36, 32, 30] as Kleur })), M, 0.2); for (const x of [4.5, 8.4, 12]) k.verf([BRUIN[0] * 0.95, BRUIN[1] * 0.95, BRUIN[2]], MAT.baksteen).blok(x - 0.35, -1.4, 0, x + 0.35, 3.4, 0.45, 'ao').verf(BAND, MAT.steen).vlak([x - 0.35, 3.4, 0.45], [x + 0.35, 3.4, 0.45], [x + 0.35, 4, 0], [x - 0.35, 4, 0]);
    k.zet(); const mid = (t: number): Punt => [(z0[0] + (z1[0] - z0[0]) * t + n1[0] + (n0[0] - n1[0]) * t) / 2, (z0[1] + (z1[1] - z0[1]) * t + n1[1] + (n0[1] - n1[1]) * t) / 2], uit = (p: Punt, dx: number, dy: number): Punt => [p[0] + dx, p[1] + dy]; k.verf(PAN, MAT.lei); naar(k, [306, 40, -120], drieD(uit(z0, -0.06, -0.22), 5.45), drieD(uit(z1, -0.06, -0.22), 5.45), drieD(mid(1), 6.95), drieD(mid(0), 6.95)); naar(k, [314, 40, -150], drieD(uit(n0, 0.06, 0.22), 5.45), drieD(uit(n1, 0.06, 0.22), 5.45), drieD(mid(0), 6.95), drieD(mid(1), 6.95));
    opGevel(k, z0, [z0[0] + 1.62, z0[1] - 0.49]); // de hoge hoekpijler met trapjes
    const T: [number, number, number][] = [[0, 1.7, 5.9], [0.1, 1.6, 6.6], [0.32, 1.38, 7.3], [0.55, 1.15, 8]]; let y = 0; for (const [a, b, t] of T) { k.verf(...M).blok(a, y, -2.4, b, t, 0.16, y ? 'o' : 'ob').verf(BAND, MAT.steen).blok(a - 0.05, t, -2.45, b + 0.05, t + 0.1, 0.22, 'o'); y = t; } hoeken(k, 1.7, 0.1, 2.6, [178, 170, 152], 0.19, 0.4, [0.24, 0.42]);
  }
  waterpoort(k); ophaalbrug(k); treurwilg(los, 334.6, 129.2); k.zet(); los.zet();
}

function waterpoort(k: Bouwer) {
  const W: [Punt, Punt] = [[304.6, 145.4], [301.85, 138.7]], O: [Punt, Punt] = [[304.7, 138.3], [307.3, 144.3]], ww = Math.hypot(2.75, 6.7), wo = Math.hypot(2.6, 6), gw: Gat = { x: 3.52, b: 3.8, onder: -1.4, top: 1.5, boog: 1.7, rond: true, leeg: true, kruis: false }, go: Gat = { x: 3.22, b: 3.8, onder: -1.4, top: 1.5, boog: 1.7, rond: true, leeg: true, kruis: false }, muur: Muur = [[136, 108, 90], MAT.baksteen];
  opGevel(k, ...W); const rw: Gat[] = [1.75, 4.55].map(x => ({ x, b: 1.2, onder: 2.35, top: 3.45, kruis: false })); wand(k, 0, ww, -1.4, 1.95, [gw], muur, 0.5); wand(k, 0, ww, 1.95, 4.5, rw, muur, 0.13, { glas: true }); boogrand(k, gw, 0.34, 0.03, -1); for (const g of rw) raam(k, g, true); for (const x of [2.5, 5.4]) anker(k, x, 3.75, 0.62); hoeken(k, ww, 0.1, 2.2, BAND, 0.04, 0.5, [0.3, 0.5]);
  opGevel(k, ...O); const ro: Gat[] = [{ x: 3.6, b: 1.1, onder: 3.3, top: 4.3, kruis: false }, { x: 3.601, b: 1.1, onder: 1.95, top: 2.6, kruis: false }]; wand(k, 0, wo, -1.4, 1.72, [go], muur, 0.5); wand(k, 0, wo, 1.72, 3, [ro[1]], muur, 0.13, { glas: true }); wand(k, 0, wo, 3, 4.5, [ro[0]], muur, 0.13, { glas: true }); boogrand(k, go, 0.34, 0.03, -1); for (const g of ro) raam(k, g); k.verf([196, 40, 40], MAT.glans).blok(5.6, 0.25, 0, 6, 0.65, 0.04, 'a').verf(WIT).blok(5.68, 0.42, 0, 5.92, 0.48, 0.05, 'a'); for (const x of [0.9, 5.6]) anker(k, x, 3.4, 0.62);
  k.zet(); doorgang(k, W, gw, O, go, -1.4, [140, 116, 98], MAT.baksteen);
  const [nw, zw, zo, no] = [W[0], W[1], O[0], O[1]], r0: Punt = [303.25, 138.45], r1: Punt = [305.95, 144.85]; k.verf(PAN, MAT.lei); naar(k, [290, 30, -146], drieD([nw[0] - 0.22, nw[1] + 0.05], 4.38), drieD([zw[0] - 0.22, zw[1]], 4.38), drieD(r0, 6.35), drieD(r1, 6.35)); naar(k, [320, 30, -138], drieD([zo[0] + 0.22, zo[1]], 4.38), drieD([no[0] + 0.22, no[1]], 4.38), drieD(r1, 6.35), drieD(r0, 6.35)); k.verf([128, 66, 50], MAT.lei).staaf(drieD(r0, 6.36), drieD(r1, 6.36), 0.12, 5);
  opGevel(k, no, nw); const w = Math.hypot(no[0] - nw[0], no[1] - nw[1]); k.verf(...muur).vlak([0, -1.4, 0], [w, -1.4, 0], [w, 4.5, 0], [0, 4.5, 0]); let y = 4.5; for (const [i, t] of [5, 5.6, 6.2, 6.75].entries()) { const a = i * 0.36; k.verf(...muur).blok(a, y, -0.36, w - a, t, 0, 'o').verf(BAND, MAT.steen).blok(a - 0.05, t, -0.4, w - a + 0.05, t + 0.09, 0.06, 'o'); y = t; } // trapgeveltje aan de noordkant
  k.zet(303.9, 0, -142.8, 1.18); schoorsteen(k, 0, 0, 0.62, 0.52, 4.8, 7.5, muur);
}

/** De witte ophaalbrug: geklonken balansen op een portaal met een boog, lange trekstangen en gietijzeren leuningen. */
function ophaalbrug(k: Bouwer) {
  const N: Punt = [326.7, 119.35], Z: Punt = [329.65, 112.45], hoek = Math.atan2(Z[1] - N[1], Z[0] - N[0]), L = Math.hypot(Z[0] - N[0], Z[1] - N[1]), B = 1.98, V = GRIJSWIT, w = (m: number = MAT.glans) => k.verf(V, m); k.zet(N[0], 0, -N[1], hoek); // x langs de brug naar het zuiden, z dwars erop
  k.verf([108, 98, 88], MAT.steen); for (let i = 0; i < 26; i++) { const x = (L * i) / 26, d = i % 3 === 1 ? 0.9 : 1; k.verf([112 * d, 102 * d, 92 * d], MAT.steen).blok(x + 0.012, -0.05, -1.72, x + L / 26 - 0.012, 0.045, 1.72, 'alro'); } k.verf([92, 84, 76], MAT.steen).vlak([0, -0.1, -1.72], [L, -0.1, -1.72], [L, -0.1, 1.72], [0, -0.1, 1.72]); w(); for (const s of [-1, 1]) k.blok(0, -0.34, s * 1.78 - 0.08, L, 0.1, s * 1.78 + 0.08); for (let i = 0; i <= 5; i++) k.blok((L * i) / 5 - 0.07, -0.32, -1.72, (L * i) / 5 + 0.07, -0.1, 1.72, 'b');
  k.verf([120, 104, 92], MAT.baksteen).blok(-0.9, -1.4, -2.3, 0.35, -0.12, 2.3, 'o').verf([164, 156, 144], MAT.steen).blok(-0.95, -0.14, -2.35, 0.4, -0.02, 2.35, 'o').blok(L - 0.3, -1.4, -2.2, L + 0.7, -0.02, 2.2, 'o');
  for (const s of [-1, 1]) { w(); k.blok(-0.17, 0, s * B - 0.17, 0.17, 5.75, s * B + 0.17, 'o').blok(-0.24, 0, s * B - 0.24, 0.24, 0.5, s * B + 0.24, 'o').blok(-0.24, 3.05, s * B - 0.22, 0.24, 3.2, s * B + 0.22).blok(-0.24, 5.6, s * B - 0.24, 0.24, 5.85, s * B + 0.24); // de stijlen
    const y = (x: number) => 6.12 + x * 0.115, H = (x: number) => 0.24 - 0.012 * Math.abs(x), X = [-6.3, -3.2, 0, 3.4, L - 0.15]; for (let i = 0; i < 4; i++) { const [a, b] = [X[i], X[i + 1]], q = (x: number, h: number, z: number): P => [x, y(x) + h * H(x), s * B + z]; for (const z of [-0.16, 0.16]) k.vlak(...(z > 0 ? [q(a, -1, z), q(b, -1, z), q(b, 1, z), q(a, 1, z)] : [q(b, -1, z), q(a, -1, z), q(a, 1, z), q(b, 1, z)]) as P[]); k.vlak(q(a, 1, 0.2), q(b, 1, 0.2), q(b, 1, -0.2), q(a, 1, -0.2)).vlak(q(a, -1, -0.2), q(b, -1, -0.2), q(b, -1, 0.2), q(a, -1, 0.2)); }
    k.blok(L - 0.2, y(L) - 0.2, s * B - 0.16, L - 0.1, y(L) + 0.2, s * B + 0.16).blok(-6.42, y(-6.3) - 0.2, s * B - 0.16, -6.3, y(-6.3) + 0.2, s * B + 0.16);
    k.staaf([L - 0.2, y(L) - 0.1, s * B], [L - 0.25, 0.15, s * 1.8], 0.035, 5).staaf([L - 0.9, y(L - 0.9) - 0.15, s * B], [L - 0.95, 0.15, s * 1.8], 0.022, 4).staaf([L - 1.7, y(L - 1.7) - 0.15, s * B], [L - 1.75, 0.15, s * 1.8], 0.022, 4); // hangstangen
    k.staaf([-0.1, 5.5, s * B], [-5.1, 0.1, s * (B + 0.05)], 0.06, 5).staaf([-0.1, 3, s * B], [-3.2, 0.1, s * (B + 0.05)], 0.05, 5).staaf([0.1, 2.9, s * B], [2.6, 0.1, s * 1.82], 0.035, 4).staaf([-0.1, 4.6, s * B], [-4.1, 0.1, s * (B + 0.05)], 0.03, 4); // schoren naar de wal
    k.blok(-0.62, 0.05, s * B - 0.24, -0.2, 0.95, s * B + 0.24).verf([190, 196, 198], MAT.glans).romp([[0.55, 0.2, 0.05, s * (B + 0.3), -0.4], [0.75, 0.2, 0.05, s * (B + 0.3), -0.4]], 8); }
  w(); k.blok(-0.13, 5.35, -B, 0.13, 5.62, B, 'lr'); for (let i = 0; i < 8; i++) { const f = (t: number): P => [0, 4.55 + 0.8 * Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2)), (t * 2 - 1) * (B - 0.12)]; k.staaf(f(i / 8), f((i + 1) / 8), 0.08, 5); if (i > 0) k.staaf(f(i / 8), [0, 5.4, (i / 4 - 1) * (B - 0.12)], 0.03, 4); }
  k.blok(-6.25, 4.85, -B + 0.16, -5.1, 5.72, B - 0.16).verf([196, 202, 204], MAT.glans).blok(-6.3, 5.72, -B + 0.1, -5.05, 5.8, B - 0.1, 'o'); w(); k.blok(-3.4, 5.6, -B, -3.2, 5.85, B, 'lr').blok(3.3, 6.3, -B, 3.45, 6.5, B, 'lr'); // de ballastkist en de koppelbalken
  k.zet(); const leun = (L2: Punt[]) => { for (let i = 0; i < L2.length - 1; i++) leuning(k, L2[i], L2[i + 1]); }, op = (x: number, z: number): Punt => [N[0] + Math.cos(hoek) * x + Math.sin(hoek) * z, N[1] + Math.sin(hoek) * x - Math.cos(hoek) * z];
  for (const s of [-1, 1]) leun([op(0.4, s * 1.78), op(L - 0.1, s * 1.78)]); leun([[329.5, 122.8], [328.65, 120.6]]); leun([[321.1, 123.4], [324.6, 119.4]]); leun([[322.9, 133.5], [326, 132], [329.3, 131], [329.5, 122.8]]); leun([[331.4, 113.1], [333.4, 112.3], [331.6, 100.4]]); leun([[327.9, 111.7], [325, 107.7], [321.5, 102.9], [316, 97.8]]);
}
/** Witte gietijzeren leuning: balusters met een knop en drie stangen. */
export function leuning(k: Bouwer, a: Punt, b: Punt, stap = 1.9, y0 = 0, kleur: Kleur = [234, 236, 234]) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / stap)); k.verf(kleur, MAT.glans); for (const [h, d] of [[1.02, 0.034], [0.68, 0.02], [0.36, 0.02]]) k.staaf([a[0], y0 + h, -a[1]], [b[0], y0 + h, -b[1]], d, 4);
  for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = -(a[1] + ((b[1] - a[1]) * i) / n); k.romp([[y0, 0.11, 0.11, z, x], [y0 + 0.14, 0.1, 0.1, z, x], [y0 + 0.2, 0.05, 0.05, z, x], [y0 + 0.5, 0.075, 0.075, z, x], [y0 + 0.8, 0.045, 0.045, z, x], [y0 + 1.05, 0.05, 0.05, z, x], [y0 + 1.12, 0.09, 0.09, z, x], [y0 + 1.22, 0.02, 0.02, z, x]], 6); }
}

/** De Oostpoortbrug over het kanaal: een vlakke klapbrug met lichte leuningen, slagbomen en seinlichten voor de schepen. */
export function oostpoortbrug(k: Bouwer) {
  const zuid: Punt[] = [[344.6, 64.6], [371.1, 65.6]], noord: Punt[] = [[371, 75.4], [344.3, 74.35]];
  for (const [a, b] of [zuid, noord]) {
    const w = opGevel(k, a, b), z = a === zuid[0], [p, q] = z ? [0.7, 16.8] : [w - 16.8, w - 0.7]; k.verf([172, 178, 178], MAT.glans).blok(p, -0.62, -0.75, q, 0.14, 0.05).verf([120, 126, 128], MAT.glans).blok(p, -0.3, 0.05, q, -0.18, 0.13, 'a').blok(p, 0.02, 0.05, q, 0.14, 0.13, 'a'); for (let x = p + 1.2; x < q; x += 1.96) k.blok(x, -0.62, 0.05, x + 0.1, 0.02, 0.11, 'a');
    k.verf([156, 150, 138], MAT.steen); for (const [e, f] of [[-0.6, p], [q, w + 0.4]]) if (f > e) k.blok(e, -1.4, -0.75, f, 0.16, 0.06); k.verf([198, 52, 44], MAT.lamp).rondel(w / 2 - 0.3, -0.25, 0.15, 0.11, 10).verf([60, 170, 96], MAT.lamp).rondel(w / 2 + 0.3, -0.25, 0.15, 0.11, 10); k.zet(); leuning(k, a, b, 2.05, 0.14);
  }
  // slagbomen, rechtop, en een klein bedieningshuisje op de westkant
  for (const [x, y] of [[343.2, 64.2], [343, 75.6], [373.2, 64.6], [373, 76.4]] as Punt[]) { k.zet(x, 0, -y); k.verf([222, 224, 222], MAT.glans).blok(-0.24, 0, -0.2, 0.24, 1.15, 0.2, 'o'); for (let i = 0; i < 7; i++) k.verf(i % 2 ? [236, 236, 232] : [196, 44, 38], MAT.glans).blok(-0.05, 1.15 + i * 0.62, -0.04, 0.05, 1.77 + i * 0.62, 0.04, 'o'); k.verf([196, 44, 38], MAT.lamp).schijf(0, 5.5, 0, 0.09, 8); }
  k.zet(341.2, 0, -62.2, 0.03); k.verf([122, 84, 70], MAT.baksteen).blok(-1.3, 0, -1.3, 1.3, 1.05, 1.3, 'o').verf([40, 48, 54], MAT.glas).blok(-1.22, 1.05, -1.22, 1.22, 2.5, 1.22, 'bo').verf([228, 230, 226]); for (const s of [-1, 1]) for (const t of [-1, 1]) k.blok(s * 1.24 - 0.07, 1.05, t * 1.24 - 0.07, s * 1.24 + 0.07, 2.5, t * 1.24 + 0.07, 'bo'); k.verf([92, 98, 100], MAT.glans).blok(-1.65, 2.5, -1.65, 1.65, 2.72, 1.65).zet();
}

/** Treurwilg: een stam en ringen hangende twijgen tot op het gras. */
export function treurwilg(los: Bouwer, x: number, y: number, h = 6.4, r = 3.3) {
  los.zet(x, 0, -y).verf([92, 78, 62], MAT.steen).romp([[0, 0.42, 0.42], [0.5, 0.3, 0.3], [2.6, 0.26, 0.26, 0.1, 0.1], [4.6, 0.2, 0.2, 0.2, 0.05]], 7); for (let i = 0; i < 6; i++) { const a = i * 1.05; los.staaf([0.05, 3.2 + i * 0.2, 0.12], [Math.cos(a) * r * 0.62, h * 0.88, Math.sin(a) * r * 0.62], 0.07, 4); }
  const ring = (m: number, y0: number, y1: number, n: number, zaad: number, bol: number) => { for (let i = 0; i < n; i++) { const a = ((i + zaad) / n) * Math.PI * 2, b = ((i + 1.35 + zaad) / n) * Math.PI * 2, kn = Math.abs(Math.sin((i + zaad) * 7.3)), q = (t: number, u: number, hh: number): P => [Math.cos(t) * u, hh, Math.sin(t) * u], hoog = y1 - kn * 0.5, laag = y0 + kn * 0.7, u0 = m * (1.02 + 0.08 * kn); los.verf([0, 0, 255], MAT.plant); const A = q(a, u0, laag), B = q(b, u0, laag), C = q(b, u0 * bol, hoog), D = q(a, u0 * bol, hoog), U = (s: number, t: number): Kleur => [s * 255, t * 255, 255]; los.drie(A, B, C, undefined, [U(0, 0), U(1, 0), U(1, 1)]).drie(A, C, D, undefined, [U(0, 0), U(1, 1), U(0, 1)]); } };
  ring(r, 0.15, h * 0.72, 13, 0, 0.86); ring(r * 0.86, h * 0.3, h * 0.92, 11, 0.4, 0.6); ring(r * 0.62, h * 0.52, h, 8, 0.7, 0.3); ring(r * 0.72, 0.4, h * 0.7, 9, 0.2, 0.9); los.zet();
}
