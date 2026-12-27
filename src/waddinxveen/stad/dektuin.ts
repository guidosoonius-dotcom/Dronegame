// Wat er op en rond het dek van het Gouweplein staat: de twee daktuinen met heggen, pergola's en speelplek, de letters op de zuidrand, de trap naar de daktuin, en de spullen op de twee pleinen. De hal en de lage kant staan in hal.ts en zuidplein.ts.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { opGevel, type P } from '../../stad/gevelhulp';
import { strepen, tekstBreed } from '../../stad/letters';
import { BUXUS, haag, heglijn, struik } from './groen';
import { hal } from './hal';
import { parasol, plantenbak } from './kroon';
import { ROND } from './steen';
import { zuidplein } from './zuidplein';

export const DEK = 4.6;
type XY = [x: number, y: number];
const STAAL: Kleur = [74, 72, 72], ROEST: Kleur = [120, 74, 56], WIT: Kleur = [228, 226, 218], HOUT: Kleur = [146, 112, 80], ROODBRUIN: Kleur = [140, 84, 70];
const kans = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Zet de bouwer op het dek, met x naar het oosten en z naar het zuiden. */
const dek = (k: Bouwer) => k.zet(0, DEK, 0), op = (l: XY[], y: number) => { for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); } return l[l.length - 1][0]; };

/** Een rij tuintjes tegen een gevel: witte muurtjes ertussen, een heg aan de kant van het pad, en in elk tuintje iets anders. */
function tuintjes(k: Bouwer, los: Bouwer, gevel: XY[], heg: XY[], van: number, tot: number, zaad: number) {
  dek(k); dek(los); const n = Math.round(Math.abs(tot - van) / 6.1), s = (tot - van) / n;
  for (let i = 0; i <= n; i++) { const y = van + i * s, x0 = op(gevel, y), x1 = op(heg, y), a = Math.min(x0, x1), b = Math.max(x0, x1); k.verf(WIT, MAT.pleister).blok(a, 0, -y - 0.07, b, 1.55, -y + 0.07, 'o'); if (i === n) continue;
    const m = y + s / 2, y2 = y + s * 0.92, y1 = y + s * 0.08; heglijn(k, [op(heg, y1), -y1], [op(heg, y2), -y2], 0.95 + 0.35 * kans(i, zaad), 0.9, [62 + 20 * kans(i, zaad + 1), 86 + 14 * kans(i, zaad + 2), 42]); const gx = (op(gevel, m) + op(heg, m)) / 2 + (x0 < x1 ? -0.5 : 0.5), t = kans(i, zaad + 3);
    if (t < 0.24) parasol(k, gx, -m, 1.35, ([[196, 186, 168], [176, 92, 74], [120, 132, 138]] as Kleur[])[i % 3], 2.2); else if (t < 0.5) { k.verf(HOUT, MAT.steen).blok(gx - 0.5, 0.68, -m - 0.9, gx + 0.5, 0.74, -m + 0.9); for (const q of [-0.8, 0.8]) k.blok(gx - 0.4, 0, -m + q - 0.04, gx + 0.4, 0.68, -m + q + 0.04, 'o'); for (const q of [-0.75, 0.75]) k.verf([78, 80, 84]).blok(gx + q - 0.24, 0, -m - 0.7, gx + q + 0.24, 0.42, -m + 0.7, 'o'); } else if (t < 0.7) { k.verf([150, 132, 112], MAT.steen).ring(gx, -m, 0.34, 0.4, 0, 0.6, 9); k.zet(gx, DEK + 0.3, m); struik(k, 0, 0, 0.55, BUXUS); dek(k); } else if (t < 0.85) k.verf([206, 204, 196], MAT.pleister).blok(gx - 0.9, 0, -m - 0.7, gx + 0.9, 0.38, -m + 0.7, 'o'); }
}
/** Lantaarn van het dek: een dunne mast met een witte bol. */
function bol(k: Bouwer, los: Bouwer, x: number, y: number, h = 3.9) { k.verf([70, 72, 76]).staaf([x, 0, -y], [x, h, -y], 0.05, 6); los.verf([236, 232, 220], MAT.lamp).romp([[h - 0.02, 0.05, 0.05, -y, x], [h + 0.08, 0.21, 0.21, -y, x], [h + 0.26, 0.27, 0.27, -y, x], [h + 0.44, 0.2, 0.2, -y, x], [h + 0.52, 0.02, 0.02, -y, x]], 8); }
/** Twee achthoekige ringen van staal op palen, waar het pad onderdoor loopt. */
function pergola(k: Bouwer, los: Bouwer, x: number, y: number) {
  const P8 = (r: number, h: number): P[] => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * (Math.PI / 4); return [x + Math.cos(a) * r, h, -y + Math.sin(a) * r]; }); k.verf(ROEST); const A = P8(5.3, 2.7), B = P8(3.2, 2.7); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; for (const R of [A, B]) k.staaf(R[i], R[j], 0.09, 4).staaf([R[i][0], 0, R[i][2]], R[i], 0.065, 4); k.staaf(A[i], B[i], 0.06, 4); los.verf(ROEST); for (const q of [0.25, 0.5, 0.75]) { const m = (U: P[]): P => [U[i][0] + (U[j][0] - U[i][0]) * q, 2.72, U[i][2] + (U[j][2] - U[i][2]) * q]; los.staaf(m(A), m(B), 0.035, 3); } }
  // de helft is dicht met klimplant
  for (const i of [3, 4, 5]) { const j = (i + 1) % 8, a = A[i], b = A[j]; heglijn(k, [a[0], a[2]], [b[0], b[2]], 1.7, 0.35, [84, 92, 44]); }
}
const bank = (k: Bouwer, x: number, y: number, hoek: number, h = DEK, kleur: Kleur = HOUT) => { k.zet(x, h, -y, hoek).verf(kleur, MAT.steen); for (const z of [-0.18, 0, 0.18]) k.blok(-0.95, 0.42, z - 0.075, 0.95, 0.47, z + 0.075); k.blok(-0.95, 0.6, -0.33, 0.95, 0.7, -0.29).blok(-0.95, 0.76, -0.36, 0.95, 0.86, -0.32).verf(STAAL); for (const u of [-0.8, 0.8]) k.blok(u - 0.03, 0, -0.26, u + 0.03, 0.42, 0.24, 'ob').blok(u - 0.03, 0.42, -0.34, u + 0.03, 0.84, -0.28); };
const picknick = (k: Bouwer, x: number, y: number, hoek: number) => { k.zet(x, DEK, -y, hoek).verf(HOUT, MAT.steen).blok(-1, 0.72, -0.38, 1, 0.78, 0.38).blok(-1, 0.44, -0.85, 1, 0.49, -0.55).blok(-1, 0.44, 0.55, 1, 0.49, 0.85); for (const u of [-0.7, 0.7]) for (const s of [1, -1]) k.staaf([u, 0, s * 0.75], [u, 0.74, s * 0.22], 0.05, 4); };

function west(k: Bouwer, los: Bouwer) {
  const wand: XY[] = [[-449.5, -60], [-449.6, -73.2], [-450.7, -115.2], [-452.5, -150], [-454.4, -201]], hegW: XY[] = [[-441.6, -60], [-442.1, -84], [-443.2, -116], [-444, -150], [-445.4, -201]], tuin: XY[] = [[-418.4, -66.5], [-417.4, -84], [-415.5, -100], [-413.2, -120], [-412.4, -150], [-411.8, -180], [-412.2, -205], [-414.2, -256]], hegO: XY[] = [[-423.2, -62], [-421.6, -84], [-419.7, -100], [-418.4, -120], [-417.2, -150], [-416.6, -180], [-417.1, -205], [-422, -254]];
  tuintjes(k, los, wand, hegW, -62, -114, 3); tuintjes(k, los, wand, hegW, -123.6, -200, 11); tuintjes(k, los, tuin, hegO, -67, -115.6, 17); tuintjes(k, los, tuin, hegO, -121.4, -201, 23); tuintjes(k, los, tuin, hegO, -207.4, -253, 29); dek(k); dek(los);
  pergola(k, los, -431, -118.6); pergola(k, los, -431.4, -203.6); for (let i = 0; i < 13; i++) { const y = -68.6 - i * 15.3; bol(k, los, -437.7 - i * 0.55 + (y < -204 ? 1.2 : 0), y); bol(k, los, y < -118 ? -420.4 + (y < -206 ? (-206 - y) * -0.12 : 0) : -426.2 + (-63 - y) * 0.1, y - 1.4); }
  for (const [x, y, h] of [[-427.6, -74.8, 1.45], [-436, -78.6, 1.5], [-427, -86.2, 1.5], [-436, -95.6, 1.5], [-425, -102, 1.5], [-437.8, -146, 1.5]]) picknick(k, x, y, h);
  // de speelplek op de lichte ellips: twee okerkleurige valzones, een klimtoestel, een glijbaan en een blauwe waterplek
  dek(k); dek(los); const vlek = (x: number, y: number, r: number, kleur: Kleur, h = 0.1) => { los.verf(kleur, MAT.pleister); const n = 28; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI; los.drie([x, h, -y], [x + Math.cos(b) * r, h, -y + Math.sin(b) * r], [x + Math.cos(a) * r, h, -y + Math.sin(a) * r]); } }; vlek(-433, -153.6, 5.9, [186, 132, 58]); vlek(-430.6, -165.4, 4.5, [186, 132, 58], 0.105); vlek(-430.4, -141, 2, [76, 118, 82]); vlek(-432.5, -181, 2.1, [96, 134, 172]);
  const R = 3.1, H = (i: number, h: number, r = R): P => [-433.4 + Math.cos((i * Math.PI) / 3) * r, h, 153.4 + Math.sin((i * Math.PI) / 3) * r]; k.verf([196, 62, 44]); for (let i = 0; i < 6; i++) { k.staaf(H(i, 0), H(i, 2.6), 0.06, 5).staaf(H(i, 2.5), H(i + 1, 2.5), 0.045, 4).staaf(H(i, 0.5), H(i + 1, 1.7), 0.022, 3).staaf(H(i + 1, 0.5), H(i, 1.7), 0.022, 3); k.staaf(H(i, 2.5), [-433.4, 3.3, 153.4], 0.03, 3); }
  k.verf([204, 74, 40], MAT.glans).blok(-430.9, 1.35, 161, -429.9, 1.42, 163).verf(STAAL); for (const [x, z] of [[-430.9, 161], [-429.9, 161], [-430.9, 163], [-429.9, 163]]) k.staaf([x, 0, z], [x, 2.5, z], 0.045, 5); k.verf([212, 160, 60]).blok(-431, 2.5, 160.9, -429.8, 2.58, 163.1); k.verf([196, 200, 202], MAT.glans).vlak([-430.8, 0.25, 166.6], [-430, 0.25, 166.6], [-430, 1.38, 163], [-430.8, 1.38, 163]).vlak([-430, 0.24, 166.6], [-430.8, 0.24, 166.6], [-430.8, 1.37, 163], [-430, 1.37, 163]); k.verf([70, 110, 160]).staaf([-433.8, 0, 180.2], [-433.4, 1.5, 180.6], 0.07, 6).staaf([-433.4, 1.5, 180.6], [-432.4, 1.7, 181], 0.05, 5);
  for (const [x, y, h] of [[-430.4, -213.4, 1.57], [-432.4, -226.6, 0.9], [-435.4, -233, 0.9], [-438.8, -236, 0.9], [-424.6, -231, -0.7]]) bank(k, x, y, h); bank(k, -450.8, -213, 1.57); dek(k);
  k.verf(ROEST); for (let i = 0; i < 9; i++) { const z = 208.4 + i * 3.7; k.staaf([-458.6, 2.5, z], [-455.4, 2.5, z], 0.05, 4).staaf([-455.5, 0, z], [-455.5, 2.5, z], 0.05, 4); } k.staaf([-455.5, 2.5, 208.2], [-455.5, 2.5, 238.4], 0.06, 4);
}
/** CENTRUM WADDINXVEEN in losse witte letters op de zuidrand van het dek, leesbaar vanaf het parkeerterrein. */
function letters(k: Bouwer) {
  const s = 'CENTRUM WADDINXVEEN', h = 1.62, a: XY = [-455.6, -257.7], b: XY = [-416, -257.7]; opGevel(k, a, b); const L = tekstBreed(s, h, 0.27), x0 = (b[0] - a[0] - L) / 2, y = DEK + 0.42; k.verf([86, 88, 92]).staaf([x0 - 0.3, y - 0.1, -0.12], [x0 + L + 0.3, y - 0.1, -0.12], 0.05, 4); for (let x = x0; x < x0 + L + 0.5; x += 2.2) k.staaf([x, DEK, -0.12], [x, y + h * 0.7, -0.12], 0.035, 4);
  k.verf([238, 236, 228], MAT.glans); for (const [x1, y1, x2, y2] of strepen(s, h, 0.27)) { const l = Math.hypot(x2 - x1, y2 - y1) || 1, e = 0.07, ux = ((x2 - x1) / l) * e, uy = ((y2 - y1) / l) * e; k.staaf([x0 + x1 - ux, y + y1 - uy, 0], [x0 + x2 + ux, y + y2 + uy, 0], 0.125, 4); }
  // hek langs de rand, aan de tuinkant van de letters
  opGevel(k, a, b); k.verf([110, 114, 118]).blok(0.5, DEK, -0.9, 38.6, DEK + 0.06, -0.84); for (let x = 0.5; x <= 38.7; x += 1.9) k.staaf([x, DEK, -0.87], [x, DEK + 1.05, -0.87], 0.03, 4); k.staaf([0.5, DEK + 1.05, -0.87], [38.6, DEK + 1.05, -0.87], 0.03, 4);
}

function oost(k: Bouwer, los: Bouwer) {
  const wand: XY[] = [[-325.3, -73.6], [-323.6, -100], [-321, -130], [-319.6, -150], [-318.6, -171.2]], heg: XY[] = [[-318.9, -73.6], [-317.4, -100], [-315.2, -130], [-313.9, -150], [-312.6, -171]]; tuintjes(k, los, wand, heg, -74.4, -129, 37); tuintjes(k, los, wand, heg, -140.6, -170.4, 43); dek(k); dek(los);
  for (const [a, b] of [[[-315.4, 58.8], [-298, 61.6]], [[-296.6, 62], [-289, 63.2]], [[-289.8, 84], [-293.6, 104]], [[-294.6, 107], [-296.6, 124]], [[-297.4, 127], [-299.6, 143]], [[-300, 146], [-301.4, 166]]] as [XY, XY][]) heglijn(k, a, b, 1.25, 0.8);
  bank(k, -305, -84.4, Math.PI); bank(k, -310, -85, Math.PI); bank(k, -299.8, -91, 1.57); bank(k, -305.4, -143.4, 0.2); picknick(k, -302.6, -139.4, 0.4); dek(k); dek(los); for (let i = 0; i < 7; i++) bol(k, los, -315.6 + i * 0.85, -76 - i * 14.6); for (let i = 0; i < 6; i++) bol(k, los, -296.8 - i * 1.0, -96 - i * 13.4);
  // de binnentuinen in het middenblok, elk met een laag paviljoen
  for (const [x0, y0, x1, y1] of [[-368.4, -124, -363, -116.2], [-372.4, -169.4, -368, -165.6]]) { k.verf([76, 78, 80], MAT.pleister).blok(x0, 0, -y1, x1, 2.9, -y0, 'o').verf([128, 126, 122], MAT.steen).blok(x0 - 0.15, 2.9, -y1 - 0.15, x1 + 0.15, 3.05, -y0 + 0.15); } haag(k, -380, 107.6, -358, 109, 1.1); haag(k, -378.6, 164.4, -355, 165.6, 1.1); bol(k, los, -369, -112.4); bol(k, los, -368.8, -130.2); bol(k, los, -366, -176.6);
}

/** De brede trap tussen de blokken door naar de oostelijke daktuin. */
function trap(k: Bouwer, los: Bouwer) {
  const x0 = -324, x1 = -316.5, T = (y0: number, y1: number, h0: number, h1: number) => { const n = Math.round((h1 - h0) / 0.165); for (let i = 0; i < n; i++) { const a = y0 + ((y1 - y0) * i) / n, h = h0 + ((h1 - h0) * (i + 1)) / n, b = y0 + ((y1 - y0) * (i + 1)) / n; k.verf([186, 180, 168], MAT.steen).blok(x0, h0 - 0.2, -a, x1, h, -b, 'oa'); los.verf([98, 94, 90]).vlak([x0, h + 0.004, -a + 0.09], [x1, h + 0.004, -a + 0.09], [x1, h + 0.004, -a + 0.02], [x0, h + 0.004, -a + 0.02]); } };
  k.zet(); los.zet(); T(-45, -48.6, 0, 2.2); k.verf([172, 168, 158], MAT.steen).blok(x0, 0, 48.6, x1, 2.2, 52, 'oa'); T(-52, -55.7, 2.2, DEK); k.verf(STAAL); for (const x of [x0 + 0.35, (x0 + x1) / 2, x1 - 0.35]) { const L: P[] = [[x, 0, 44.8], [x, 2.2, 48.6], [x, 2.2, 52], [x, DEK, 55.7]]; for (let i = 0; i < 3; i++) for (const h of [0.95, 0.62]) k.staaf([L[i][0], L[i][1] + h, L[i][2]], [L[i + 1][0], L[i + 1][1] + h, L[i + 1][2]], 0.03, 5); for (const p of L) k.staaf(p, [p[0], p[1] + 0.95, p[2]], 0.035, 5); }
}

/** De bank van scherven: een ronde sofa in alle kleuren, voor De Kroon. */
function sofa(k: Bouwer) {
  k.zet(-372.4, 0, 66.6, 0.32); const S: [number, number][] = [[0.5, 0], [0.56, 0.22], [0.5, 0.45], [0.06, 0.42], [-0.06, 0.56], [-0.16, 0.98], [-0.34, 1.0], [-0.46, 0.6], [-0.48, 0]], n = 16, T: Kleur[] = [[232, 232, 226], [60, 96, 170], [222, 176, 52], [190, 62, 54], [86, 146, 96], [120, 176, 206], [224, 224, 218], [206, 126, 160]], p = (i: number, j: number): P => { const u = (i / n) * 2 - 1, rand = Math.abs(u) > 0.8 ? 1 : 0, s = Math.sqrt(1 - Math.pow(Math.abs(u), 7) * 0.72), [z, y] = S[j]; return [u * 1.5, (rand && j > 1 && j < 5 ? y + 0.24 : y) * (0.9 + 0.1 * s), z * s]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < S.length - 1; j++) k.verf(T[Math.floor(kans(i * 9 + j, 61) * 8)], MAT.glans).vlak(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)); for (const i of [0, n]) for (let j = 1; j < S.length - 2; j++) { k.verf(T[(j * 3) % 8], MAT.glans); if (i) k.drie(p(i, 0), p(i, j + 1), p(i, j)); else k.drie(p(i, 0), p(i, j), p(i, j + 1)); }
}
/** Lantaarn van de winkelstraat: een hoge mast met twee armen en twee hangende manden met bloemen, dwars op de straat of (`langs`) in de lengte. */
export function straatlamp(k: Bouwer, los: Bouwer, x: number, y: number, hoek: number, mand: boolean | 'langs' = true) {
  k.zet(x, 0, -y, hoek).verf([92, 98, 104]).ring(0, 0, 0.09, 0.09, 0, 0.7, 8).ring(0, 0, 0.055, 0.045, 0.7, 6.2, 7); los.zet(x, 0, -y, hoek); for (const s of [1, -1]) { k.staaf([0, 6.05, 0], [s * 1.15, 6.3, 0], 0.03, 5).verf([112, 118, 124]).blok(s * 1.35 - 0.32, 6.26, -0.12, s * 1.35 + 0.32, 6.34, 0.12); los.verf([255, 238, 206], MAT.lamp).vlak([s * 1.35 - 0.28, 6.255, -0.1], [s * 1.35 + 0.28, 6.255, -0.1], [s * 1.35 + 0.28, 6.255, 0.1], [s * 1.35 - 0.28, 6.255, 0.1]); k.verf([92, 98, 104]); if (!mand) continue; const om = hoek + (mand === 'langs' ? Math.PI / 2 : 0); k.zet(x, 0, -y, om); los.zet(x, 0, -y, om); k.staaf([0, 3.75, 0], [s * 0.55, 3.75, 0], 0.02, 4).staaf([s * 0.55, 3.75, 0], [s * 0.55, 3.3, 0], 0.012, 3); k.verf([88, 70, 54], MAT.steen).ring(s * 0.55, 0, 0.12, 0.25, 2.95, 3.18, 9); for (const h of [0.2, 1.25, 2.3]) { const c = Math.cos(h) * 0.42, z = Math.sin(h) * 0.42, m = s * 0.55; los.plant([[m - c, 2.92, -z], [m + c, 2.92, z], [m + c, 3.5, z], [m - c, 3.5, -z]], 0).plant([[m + c, 2.92, z], [m - c, 2.92, -z], [m - c, 3.5, -z], [m + c, 3.5, z]], 0); } k.zet(x, 0, -y, hoek).verf([92, 98, 104]); los.zet(x, 0, -y, hoek); }
}
function pleinen(k: Bouwer, los: Bouwer) {
  sofa(k); for (const [x, y, r] of [[-379.8, -220.3, 2.9], [-387.2, -227.7, 2.9], [-379.5, -227.8, 2.9]]) plantenbak(k, x, y, r);
  // tegels in alle kleuren in een kring, en een slang van krijt om te hinkelen
  los.zet(); const TK: Kleur[] = [[196, 64, 52], [226, 178, 56], [66, 122, 176], [82, 152, 92], [214, 214, 206], [196, 104, 150]]; for (const [r, n] of [[0.5, 5], [0.95, 10], [1.4, 15]]) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, x = -387.8 + Math.cos(a) * r, z = 216.7 + Math.sin(a) * r; los.verf(TK[(i + n) % 6]).vlak([x - 0.14, 0.022, z + 0.14], [x + 0.14, 0.022, z + 0.14], [x + 0.14, 0.022, z - 0.14], [x - 0.14, 0.022, z - 0.14]); }
  for (let i = 0; i < 13; i++) { const t = i / 12, x = -394.6 + t * 3.6, z = 231.4 + Math.sin(t * 9) * 0.9; los.verf(TK[i % 4]).vlak([x - 0.17, 0.022, z + 0.17], [x + 0.17, 0.022, z + 0.17], [x + 0.17, 0.022, z - 0.17], [x - 0.17, 0.022, z - 0.17]); }
  // het hoge kunstwerk op drie poten, met een ster bovenin
  k.zet(-331.5, 0, 206.6).verf([150, 158, 164], MAT.glans); const top: P = [0, 8.6, 0]; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; k.staaf([Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2], top, 0.09, 6); } for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * Math.PI + 0.3, p: P = [Math.cos(a) * 2.4, 9 + Math.sin(a) * 2.4, 0], q = (s: number, z: number): P => [Math.cos(a + s) * 0.55, 9 + Math.sin(a + s) * 0.55, z]; k.drie(q(-0.5, 0.12), p, q(0.5, 0.12)).drie(q(0.5, -0.12), p, q(-0.5, -0.12)).drie(q(0.5, 0.12), p, q(0.5, -0.12)).drie(q(-0.5, -0.12), p, q(-0.5, 0.12)); }
  for (const [x, y, h] of [[-344.6, -211.4, 3.2], [-340, -210.8, 3.2], [-335.6, -209.4, 3.3], [-320.6, -209.6, 3.1], [-315.8, -210.4, 3.1], [-312.4, -210.8, 3.1], [-357.6, -74.4, 0.4], [-356, -76.4, 0.4]]) bank(k, x, y, h, 0, ROODBRUIN);
  for (let i = 0; i < 9; i++) if (i !== 3) straatlamp(k, los, -398.4 - [5.9, 3, 0, 0, 0, 0, 0, 0, 1.4][i], -96.5 - i * 16, 0, 'langs'); /* tegenover de smalle doorgang blijft de straat vrij */ for (const [x, y, h] of [[-392.4, -72, 0.8], [-352, -83.4, 0], [-341.6, -47.6, 1.57], [-337.6, -98, 1.57], [-336.4, -114, 1.57], [-335.2, -130, 1.57], [-334, -148, 1.57], [-332.3, -164, 1.57], [-349, -210.6, 0], [-309.6, -209.4, 0], [-391, -216.6, 0.8]]) straatlamp(k, los, x, y, h, y > -90 || y < -200); void ROND;
}

export function dektuin(k: Bouwer, los: Bouwer) { west(k, los); oost(k, los); letters(k); trap(k, los); hal(k, los); zuidplein(k, los); pleinen(k, los); k.zet(); los.zet(); }
