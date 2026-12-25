// Het oude laboratorium aan de Kanaalweg (1903, rijksbouwmeester J. van Lokhorst), nu kantoor van DUWO: met de hand gebouwd op de maten van de 3DBAG, naar foto's en de luchtfoto.
// Een lange vleugel aan het kanaal tussen twee trapgevels, een tussenlid, en daarachter het blok met de gehoorzalen. De ingang zit in de kopgevel aan het plein.
import { Matrix4 } from 'three';
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { opGevel, WIT, type Lijn2, type P, type Punt } from '../../stad/gevelhulp';
import { tekst } from '../../stad/letters';
import type { Gat } from '../../stad/landmarks';
import { ankertje, balustrade, BAND, CORTEN, DAK, dekrand, gevel, goot, HARDSTEEN, LOOD, makelaar, ORANJE, PANEEL, pijp, PLAT, rijen, schoorsteen, spitsvenster, STEEN, strek, topmuur, torentje, trapgevel, verdeel, ZWART, type Raam } from './steen';

const HOEK = (31.3 * Math.PI) / 180, C = Math.cos(HOEK), S = Math.sin(HOEK), VLAK = new Matrix4().set(C, 0, S, 178, 0, 1, 0, 0, -S, 0, C, 240, 0, 0, 0, 1);
/** Eigen assen van het terrein: u langs de Kanaalweg naar het noordoosten, v van het kanaal af. */
export const opKaart = (u: number, v: number): Punt => [178 + u * C + v * S, -240 + u * S - v * C];
export const vrij = (k: Bouwer) => k.matrix(VLAK);
/** Zet het assenstelsel op een muur van (u0, v0) naar (u1, v1), van buiten gezien van links naar rechts. */
export const aan = (k: Bouwer, u0: number, v0: number, u1: number, v1: number) => opGevel(k, opKaart(u0, v0), opKaart(u1, v1));

const B: [Kleur, number] = [STEEN, MAT.baksteen], GOOT = 14.1, NOK = 20.4, LAAG: [number, number][] = [[1.6, 4.85], [6.35, 9.3], [10.75, 13.1]], LIJST = [5.95, 10.35], HOUT: Kleur = [74, 58, 48], ROOD: Kleur = [214, 40, 34], BLAUW: Kleur = [38, 92, 118];

/** Zadeldak met de nok evenwijdig aan u (langs = 0) of aan v (langs = 1). */
function zadel(k: Bouwer, langs: 0 | 1, a: number, b: number, l: number, m: number, r: number, y0: number, y1: number) {
  const p = (s: number, y: number, d: number): P => (langs ? [d, y, s] : [s, y, d]); vrij(k).verf(DAK, MAT.lei).vlak(p(a, y0, l), p(b, y0, l), p(b, y1, m), p(a, y1, m)).vlak(p(b, y0, r), p(a, y0, r), p(a, y1, m), p(b, y1, m)).verf(LOOD, MAT.steen);
  const [q, s] = [p(a, y1 - 0.06, m - 0.17), p(b, y1 + 0.1, m + 0.17)]; k.blok(Math.min(q[0], s[0]), q[1], Math.min(q[2], s[2]), Math.max(q[0], s[0]), s[1], Math.max(q[2], s[2]), 'o');
}
/** Kapel met een plat dakje op de helling: vooraan bij v, `s` is de kant waar hij heen kijkt. */
function kapel(k: Bouwer, u: number, v: number, s: 1 | -1, y: number, b = 0.95) {
  const d = 1.3, z0 = Math.min(v, v - s * d), z1 = Math.max(v, v - s * d); vrij(k).verf(DAK, MAT.lei).blok(u - b, y - 0.3, z0, u + b, y + 1.05, z1, s > 0 ? 'vob' : 'aob').verf([96, 104, 116], MAT.lei).blok(u - b - 0.14, y + 1.05, z0 - 0.12, u + b + 0.14, y + 1.18, z1 + 0.12);
  const f = v + s * 0.01, V = (x0: number, y0: number, x1: number, y1: number, z: number) => (s > 0 ? k.vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]) : k.vlak([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z])); k.verf(WIT); V(u - b, y - 0.3, u + b, y + 1.05, f); k.verf([52, 58, 66], MAT.glas); for (const t of [-1, 1]) V(u + t * b * 0.5 - b * 0.4, y + 0.08, u + t * b * 0.5 + b * 0.4, y + 0.9, f + s * 0.015);
}

/** De vleugel aan het kanaal, met de dwarsvleugels, de traptoren en de kapellen op het dak. */
function voorvleugel(k: Bouwer) {
  // de twee dwarsvleugels eindigen aan beide kanten in een trapgevel
  for (const u of [-0.3, 48.5]) {
    aan(k, u + 9.1, -0.4, u, -0.4); trapgevel(k, 9.1, GOOT, LAAG, { lijsten: LIJST }); for (const y of [5.1, 9.6]) for (const x of [0.5, 4.55, 8.6]) ankertje(k, x, y);
    aan(k, u, 16.7, u + 9.1, 16.7); trapgevel(k, 9.1, GOOT, LAAG, { lijsten: LIJST }); for (const y of [5.1, 9.6]) for (const x of [0.5, 4.55, 8.6]) ankertje(k, x, y);
    zadel(k, 1, -0.35, 16.65, u - 0.3, u + 4.55, u + 9.4, GOOT, NOK);
  }
  let w = aan(k, -0.3, -0.4, -0.3, 16.7); gevel(k, w, GOOT, rijen(verdeel(0.6, w - 0.6, 4), 1.9, LAAG), { lijsten: LIJST }); goot(k, 0, w, GOOT); for (const x of [0.35, w - 0.35]) pijp(k, x, GOOT);
  w = aan(k, 57.6, 16.7, 57.6, -0.4); gevel(k, w, GOOT, [...rijen([1.9, 4.9], 1.7, LAAG), ...rijen([8.4, 11.6, 14.8], 1.7, [LAAG[2]])], { lijsten: LIJST }); goot(k, 0, w, GOOT); pijp(k, 0.35, GOOT);
  w = aan(k, 8.8, 0.7, 8.8, -0.4); gevel(k, w, GOOT, [], { lijsten: LIJST }); w = aan(k, 48.5, -0.4, 48.5, 0.7); gevel(k, w, GOOT, [], { lijsten: LIJST });
  // de lange gevel met negen vakken en de toren met de trap
  w = aan(k, 48.5, 0.7, 8.8, 0.7); const X = [...verdeel(0.2, 15.5, 4), ...verdeel(20, w - 0.2, 5)]; gevel(k, w, GOOT, rijen(X, 2.1, LAAG), { lijsten: LIJST }); goot(k, 0, 15.6, GOOT); goot(k, 19.9, w, GOOT);
  for (const x of [...X.slice(1, 4), ...X.slice(5)].map(x => x - 1.95)) for (const y of [5.05, 9.5]) ankertje(k, x, y); for (const x of [0.4, 15.1, 20.4, w - 0.4]) pijp(k, x, GOOT);
  vrij(k); torentje(k, 30.75, 0.75, 2.2, 15.4, 23.4, { banden: LIJST, klok: 2.7, spleten: [1.9, 6.7], voet: 1.2, piek: 2.2 });
  for (const [a, b] of [[16.7, 22.3], [38.9, 44.5]]) { w = aan(k, a, 11, b, 11); gevel(k, w, GOOT, rijen(verdeel(0.3, w - 0.3, 2), 1.7, LAAG), { lijsten: LIJST }); goot(k, 0, w, GOOT); }
  zadel(k, 0, 4.25, 53.05, 0.3, 5.85, 11.4, GOOT, NOK); for (const u of [19.6, 23.6, 27.6, 35.6, 39.6, 43.6]) kapel(k, u, 9.7, 1, 16.05); for (const u of [12.6, 16.6, 20.6, 24.6, 36.6, 40.6, 44.6]) kapel(k, u, 2.0, -1, 16.05);
  for (const [u, v] of [[14, 6.9], [46.6, 4.8], [2.2, 9], [6.6, 3], [55.6, 12.8], [55.6, 4.2]]) schoorsteen(k, u, v, 0.9, 0.7, 16, 23.2);
  // de uitbouw achter de westvleugel, met een afgeknot dak
  w = aan(k, 8.8, 16.2, 16.7, 16.2); gevel(k, w, GOOT, rijen(verdeel(0.4, w - 0.4, 2), 1.9, LAAG), { lijsten: LIJST }); goot(k, 0, w, GOOT); w = aan(k, 16.7, 16.2, 16.7, 11); gevel(k, w, GOOT, rijen([w / 2], 1.9, LAAG), { lijsten: LIJST }); goot(k, 0, w, GOOT);
  vrij(k).verf(DAK, MAT.lei).vlak([6, GOOT, 16.55], [17.05, GOOT, 16.55], [14.4, 17.5, 14], [6, 17.5, 14]).vlak([17.05, GOOT, 16.55], [17.05, GOOT, 9], [14.4, 17.5, 9], [14.4, 17.5, 14]).verf(PLAT).vlak([5, 17.5, 14], [14.4, 17.5, 14], [14.4, 17.5, 8], [5, 17.5, 8]).verf([176, 180, 182], MAT.glans).blok(8, 17.5, 10.2, 11.2, 18.5, 12.2, 'o');
  // het lage blok in de hoek, met een witte tuindeur
  w = aan(k, 44.5, 11, 44.5, 16.2); gevel(k, w, 12.6, rijen([w / 2], 1.5, [[6.35, 9.3], [10.3, 11.8]]), { lijsten: LIJST }); w = aan(k, 44.5, 16.2, 48.5, 16.2); gevel(k, w, 12.6, [...rijen([1.1, 2.9], 0.55, [[6.6, 8.6], [10.6, 11.7]]), { x: 2, b: 1.7, y: 0.25, t: 3.7, licht: 2, dwars: 0.68 }], { lijsten: LIJST, plint: 0 });
  vrij(k).verf(PLAT).vlak([44.5, 12.6, 16.2], [48.5, 12.6, 16.2], [48.5, 12.6, 11], [44.5, 12.6, 11]).verf(BAND, MAT.steen).blok(44.4, 12.55, 16.05, 48.5, 12.8, 16.35).blok(44.35, 12.55, 11, 44.65, 12.8, 16.35);
}

/** Het tussenlid naar de gehoorzalen: drie lagen, een balustrade rondom en zonnepanelen op het dak. */
function tussenlid(k: Bouwer) {
  for (const s of [0, 1]) {
    let w = s ? aan(k, 38.9, 26.5, 38.9, 11) : aan(k, 22.3, 11, 22.3, 26.5); gevel(k, w, 14.2, rijen(verdeel(0, w, 4), 1.9, [[1.6, 4.85], [6.35, 9.3], [10.75, 13.2]]), { lijsten: LIJST }); goot(k, 0, w, 14.3, 0.26, 0); balustrade(k, 0, w, 14.35); for (const y of [5.05, 9.5]) for (const x of [3.87, 7.75, 11.62]) ankertje(k, x, y); pijp(k, s ? w - 4 : 4, 14.2);
    w = s ? aan(k, 38.9, 32.5, 38.9, 26.5) : aan(k, 22.3, 26.5, 22.3, 32.5); gevel(k, w, 15, [...rijen([1.6, 4.3], 1.5, [[6.35, 9.3], [10.75, 13.2]]), { x: 4.3, b: 1.5, y: 1.6, t: 4.85 }, { x: 1.6, b: 1.4, y: 0.2, t: 3.4, licht: 2, dwars: 0.75 }], { lijsten: LIJST, plint: 0 }); goot(k, 0, w, 15.1, 0.26, 0); balustrade(k, 0, w, 15.15);
    vrij(k); const u = s ? 38.8 : 22.4, v = 26.6; k.verf(ORANJE, MAT.baksteen).blok(u - 0.32, 14.3, v - 0.32, u + 0.32, 17, v + 0.32, 'o').verf(BAND, MAT.steen).blok(u - 0.42, 17, v - 0.42, u + 0.42, 17.16, v + 0.42, 'o').ring(u, v, 0.46, 0.05, 17.16, 18, 4).ring(u, v, 0.14, 0.02, 17.9, 18.4, 5);
  }
  vrij(k).verf(PLAT).vlak([22.3, 14.25, 26.5], [38.9, 14.25, 26.5], [38.9, 14.25, 11], [22.3, 14.25, 11]).vlak([22.3, 15.05, 32.5], [38.9, 15.05, 32.5], [38.9, 15.05, 26.5], [22.3, 15.05, 26.5]).verf(...B).vlak([38.9, 14.2, 26.5], [22.3, 14.2, 26.5], [22.3, 15.2, 26.5], [38.9, 15.2, 26.5]);
  for (const a of [23.1, 31.3]) for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) { const u = a + i * 1.36, v = 12 + j * 1.78; k.verf([24, 34, 62], MAT.glans).vlak([u, 14.62, v + 1.7], [u + 1.28, 14.62, v + 1.7], [u + 1.28, 14.72, v], [u, 14.72, v]).verf([176, 184, 192], MAT.glans).vlak([u + 0.62, 14.632, v + 1.7], [u + 0.66, 14.632, v + 1.7], [u + 0.66, 14.732, v], [u + 0.62, 14.732, v]); }
  k.verf([196, 204, 210], MAT.glans); for (const a of [23.05, 31.25]) k.blok(a, 14.3, 11.95, a + 6.8, 14.6, 26.2, 'b'); for (const [u, v] of [[29.3, 29], [30.9, 29], [29.3, 30.6], [30.9, 30.6]]) k.verf(WIT).ring(u, v, 0.62, 0.62, 15.05, 15.4, 8).verf([190, 206, 214], MAT.glas).ring(u, v, 0.6, 0.3, 15.4, 15.75, 8).schijf(u, 15.75, v, 0.3, 8);
}

const DORMER = [20.8, 27.1, 34.6, 40.5], KAP = 22;
/** Een spits venster in een eigen topgevel, met een dakje dat in de grote kap loopt. x is het midden in het gevelvlak. */
function zaalvenster(k: Bouwer, x: number) {
  const g: Gat = { x, b: 2.9, onder: 13.95, top: 19.35, boog: 2.6, punt: true }, uit = (y: number) => (y < 17 ? 2.3 : 2.3 - (y - 17) * 0.53); topmuur(k, g, 13.75, 20.5, uit, B, [17]); spitsvenster(k, g, 3);
  dekrand(k, [[x - 2.36, 16.9], [x - 0.5, 20.45]], 0.17, -0.3, 0.13); dekrand(k, [[x - 0.52, 20.45], [x + 0.52, 20.45]], 0.17, -0.3, 0.13); dekrand(k, [[x + 0.5, 20.45], [x + 2.36, 16.9]], 0.17, -0.3, 0.13); k.verf(DAK, MAT.lei);
  for (const s of [-1, 1]) { const p = (d: number, y: number, z: number): P => [x + s * d, y, z]; k.vlak(p(2.5, 16.8, 0.02), p(2.5, 16.8, -1.55), p(0.42, 20.72, -5.4), p(0.42, 20.72, 0.02)).verf(...B).vlak(p(2.3, 15, 0), p(2.3, 15, 0.3), p(2.3, 16.95, 0), p(2.3, 16.95, -1.7)).verf(DAK, MAT.lei); }
  k.vlak([x - 0.42, 20.72, 0], [x + 0.42, 20.72, 0], [x + 0.06, 21.15, -0.7], [x - 0.06, 21.15, -0.7]); for (const s of [-1, 1]) k.vlak([x + s * 0.42, 20.72, 0], [x + s * 0.42, 20.72, -5.4], [x + s * 0.06, 21.15, -5], [x + s * 0.06, 21.15, -0.7]); makelaar(k, x, 21.05, -0.7, 1.25);
}
/** De omtrek van de kopgevel: recht tot de goot, dan met de kap mee tot waar het schild begint. */
const kopgevel = (y: number) => (y < 15 ? 6.8 : 6.8 - (y - 15) * 0.95), KOP: Lijn2 = [[0, 14.95], [4.5, 19.7], [9.1, 19.7], [13.6, 14.95]];
const zaalramen: Raam[] = [...rijen([4.1, 23.8], 3.3, [[1.7, 5], [6.45, 9.9]], 4), ...rijen([8.9, 19.4], 1.25, [[1.7, 5], [6.45, 9.9]])];

function gehoorzalen(k: Bouwer, los: Bouwer) {
  // de twee lange gevels, elk met vier spitse vensters
  for (const s of [0, 1]) {
    const w = s ? aan(k, 44.7, 32.5, 16.7, 32.5) : aan(k, 16.7, 46.1, 44.7, 46.1), X = DORMER.map(u => (s ? 44.7 - u : u - 16.7)).sort((a, b) => a - b); gevel(k, w, 13.75, s ? rijen([2.9, 25.2], 1.7, LAAG) : zaalramen, { lijsten: [5.75, 13.6] });
    X.forEach(x => zaalvenster(k, x)); let a = 0; for (const x of [...X, w + 2.3]) { if (x - 2.3 > a) { k.verf(...B).vlak([a, 13.75, 0], [x - 2.3, 13.75, 0], [x - 2.3, 15, 0], [a, 15, 0]); goot(k, a, Math.min(w, x - 2.3), 15, 0.36, 0); if (!s && x - 2.3 - a > 0.8) pijp(k, (a + x - 2.3) / 2, 15); } a = x + 2.3; }
    if (!s) for (const x of [1.6, 6.6, 21.1, 26.4]) for (const y of [5.0, 10.4]) ankertje(k, x, y, 0.9);
  }
  vrij(k).verf(DAK, MAT.lei); for (const s of [-1, 1]) { const v = (d: number) => 39.3 + s * d; k.vlak([16.5, 14.95, v(6.6)], [44.9, 14.95, v(6.6)], [44.9, 19.75, v(2.35)], [43, KAP, v(0)], [18.4, KAP, v(0)], [16.5, 19.75, v(2.35)]); } for (const [a, b] of [[44.95, 43], [16.45, 18.4]]) k.drie([a, 19.75, 36.95], [a, 19.75, 41.65], [b, KAP, 39.3]);
  k.verf(LOOD, MAT.steen).blok(18.4, KAP - 0.08, 39.12, 43, KAP + 0.1, 39.48, 'o'); makelaar(k, 43, KAP, 39.3, 1.6); makelaar(k, 18.4, KAP, 39.3, 1.6); for (const u of [24.4, 37.2]) { k.verf([58, 62, 68], MAT.lei).blok(u - 1, 21.2, 38.5, u + 1, 23, 40.1, 'o'); k.verf([38, 40, 44]); for (let i = 0; i < 4; i++) k.blok(u - 1.04, 22 + i * 0.22, 38.46, u + 1.04, 22.1 + i * 0.22, 40.14, 'ob'); k.verf([74, 80, 88], MAT.lei).blok(u - 1.12, 23, 38.38, u + 1.12, 23.14, 40.22); }

  // ---- de kopgevel aan het plein, met de ingang
  let w = aan(k, 44.7, 46.1, 44.7, 32.5); const g: Gat = { x: 6.8, b: 3.3, onder: 12.35, top: 18.8, boog: 2.95, punt: true }, V = [2.75, 6.8, 10.75], P0 = 0.84;
  gevel(k, w, 12.1, [...rijen(V, 1.9, [[6, 9.4]]), ...V.map((x): Raam => ({ x, b: 1.9, y: 3.75, t: 5, dwars: 0 })), ...rijen([1.9, 3, 6.25, 7.35], 0.42, [[10.75, 11.55]], 1).map(r => ({ ...r, dwars: 0 }))], { lijsten: [5.65, 10.05, 11.95], plint: 1.75 });
  topmuur(k, g, 12.1, 19.7, kopgevel, B, [15]); spitsvenster(k, g, 4, { stof: MAT.lood, dik: 0.32 }); dekrand(k, KOP.slice(0, 2), 0.2, -0.4, 0.14); dekrand(k, KOP.slice(1, 3), 0.2, -0.4, 0.14); dekrand(k, KOP.slice(2), 0.2, -0.4, 0.14);
  for (const x of [4.72, 8.78]) for (const y of [5.0, 9.35]) ankertje(k, x, y, 0.95); pijp(k, 0.35, 15);
  for (const [i, x] of V.entries()) { // de drie opengezaagde ramen: in het midden zwarte glazen deuren, ernaast matglas
    k.verf(ZWART).blok(x - 0.95, P0, 0.02, x + 0.95, 3.75, 0.1, 'a').verf(i === 1 ? [58, 66, 72] : [166, 192, 196], i === 1 ? MAT.glas : MAT.glans); for (const s of [-1, 1]) k.vlak([x + s * 0.46 - 0.4, P0 + 0.08, 0.112], [x + s * 0.46 + 0.4, P0 + 0.08, 0.112], [x + s * 0.46 + 0.4, 3.62, 0.112], [x + s * 0.46 - 0.4, 3.62, 0.112]);
    if (i === 1) k.verf([214, 218, 218], MAT.glans).staaf([x - 0.09, 1.5, 0.18], [x - 0.09, 2.6, 0.18], 0.025).staaf([x + 0.09, 1.5, 0.18], [x + 0.09, 2.6, 0.18], 0.025);
  }
  { const [a, b, y0, y1, d] = [8.95, 12.35, 11.1, 14.2, 1.1]; // de houten erker onder het grote venster
    k.verf(HOUT).blok(a, y0, 0, b, y0 + 1.15, d, 'a').blok(a, y1 - 0.2, 0, b, y1, d, 'a').verf([44, 50, 56], MAT.glas).blok(a + 0.03, y0 + 1.15, 0, b - 0.03, y1 - 0.2, d - 0.05, 'aob').verf(HOUT); for (let i = 0; i <= 8; i++) { const x = a + ((b - a) * i) / 8; k.blok(x - 0.045, y0, d - 0.06, x + 0.045, y1, d + 0.03, 'aob'); } for (const x of [a, b]) for (const z of [0.35, 0.72]) k.blok(x - 0.03, y0, z - 0.04, x + 0.03, y1, z + 0.04, 'ob');
    k.verf(DAK, MAT.lei).vlak([a - 0.15, y1, d + 0.15], [b + 0.15, y1, d + 0.15], [b + 0.15, y1 + 0.75, 0], [a - 0.15, y1 + 0.75, 0]).drie([a - 0.15, y1, d + 0.15], [a - 0.15, y1 + 0.75, 0], [a - 0.15, y1, 0]).drie([b + 0.15, y1, 0], [b + 0.15, y1 + 0.75, 0], [b + 0.15, y1, d + 0.15]).verf(HOUT); for (const x of [a + 0.25, b - 0.25]) k.staaf([x, y0 - 1.25, 0.05], [x, y0, d - 0.15], 0.09).blok(x - 0.08, y0 - 1.4, 0, x + 0.08, y0, 0.12, 'a'); }
  vrij(k); for (const v of [36.6, 42]) schoorsteen(k, 44.25, v, 0.85, 0.95, 16.5, 24); torentje(k, 44.75, 32.35, 1.62, 18.4, 25.2, { banden: [5.65, 10.05, 14.9], klok: 2.2, spleten: [7.1, 11.6], piek: 2 });
  torentje(k, 16.1, 46.6, 1.55, 18.4, 25.2, { banden: [5.75, 10.05, 14.9], klok: 2.2, spleten: [2.2, 7.1, 11.6], piek: 2 });
  w = aan(k, 16.7, 32.5, 16.7, 46.1); gevel(k, w, 12.1, rijen(V, 1.8, [[6, 9.4]]), { lijsten: [10.05, 11.95], plint: 0 }); topmuur(k, g, 12.1, 19.7, kopgevel, B, [15]); spitsvenster(k, g, 4, { dik: 0.32 }); for (const i of [0, 1, 2]) dekrand(k, KOP.slice(i, i + 2), 0.2, -0.4, 0.14);

  // ---- het bordes: hardstenen treden aan alle kanten, met de helling er schuin doorheen
  vrij(k).verf(HARDSTEEN, MAT.steen).blok(44.7, 0, 35, 48.4, P0, 44.6, 'ol').vlak([48.4, P0, 44.6], [54.4, 0.03, 44.6], [54.4, 0.03, 35], [48.4, P0, 35]).drie([48.4, 0, 44.6], [54.4, 0, 44.6], [48.4, P0, 44.6]);
  for (let i = 0; i < 5; i++) { const y = P0 - (i + 1) * 0.14, e = 48.4 + (6 * (P0 - y)) / P0; k.blok(44.7, 0, 35 - (i + 1) * 0.36, Math.min(54.4, e), y, 35 - i * 0.36, 'ov').vlak([Math.min(54.4, e), y, 35 - i * 0.36], [54.4, 0.03, 35 - i * 0.36], [54.4, 0.03, 35 - (i + 1) * 0.36], [Math.min(54.4, e), y, 35 - (i + 1) * 0.36]); }
  k.verf([176, 100, 54], CORTEN).blok(46.3, P0, 37.6, 46.85, P0 + 1.3, 38.15, 'o'); aan(k, 46.86, 38.15, 46.86, 37.6); k.verf([232, 230, 224]); tekst(k, '4', 0.275, P0 + 0.86, 0.012, 0.26);
  // het rode tekstballonnetje aan de toren, aan weerszijden leesbaar
  for (const kant of [0, 1]) { if (kant) aan(k, 46.05, 31.25, 47.85, 31.25); else aan(k, 47.85, 31.15, 46.05, 31.15); const m = 0.9, y = 4.35, z = 0.05; k.verf(ROOD).rondel(m, y, z, 0.8, 18).drie([m - (kant ? -0.1 : 0.1), y - 0.72, z], [m + (kant ? 0.62 : -0.62), y - 1.12, z], [m + (kant ? 0.52 : -0.52), y - 0.55, z]).verf(WIT); tekst(k, 'DUWO', m, y - 0.17, z + 0.012, 0.36, 0.26, 0.13); } vrij(k).verf(ZWART).staaf([45.9, 4.5, 31.2], [46.2, 4.5, 31.2], 0.05);
  trappenhuis(k, los);
}

/** Het trappenhuis op het achterplein: ooit doorgezaagd, en op de snede bekleed met cortenstaal. */
function trappenhuis(k: Bouwer, los: Bouwer) {
  const T = 14.9; let w = aan(k, 28.5, 55.3, 35.9, 55.3); const R: Kleur = [196, 106, 52], z = 0.14, vak = (x0: number, y0: number, x1: number, y1: number) => k.verf(R, CORTEN).vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  k.verf(...B).vlak([0, 0, 0], [w, 0, 0], [w, T, 0], [0, T, 0]); vak(-0.12, 0, 0.75, 13.05); vak(2.65, 0, 5.55, 14.2); vak(6.75, 0, w + 0.12, 14.2); vak(5.55, 0, 6.75, 8.75); vak(5.55, 11.95, 6.75, 14.2); for (const [a, b] of [[0, 1.05], [4.6, 8.05], [11.25, 13.05]]) vak(0.75, a, 2.65, b);
  for (const [y0, y1] of [[1.05, 4.6], [8.05, 11.25], [13.05, 14.75]]) { k.verf(ZWART).blok(0.75, y0, 0.02, 2.65, y1, z + 0.03, 'a').verf([84, 98, 108], MAT.glas).vlak([0.83, y0 + 0.08, z + 0.045], [2.57, y0 + 0.08, z + 0.045], [2.57, y1 - 0.08, z + 0.045], [0.83, y1 - 0.08, z + 0.045]); }
  k.verf([242, 242, 238]); ['THE RIGHT', 'ADDRESS', 'FOR THE', 'RIGHT', 'ADDRESS'].forEach((r, i) => tekst(k, r, 1.62, 4.05 - i * 0.36, z + 0.06, 0.21, 0.24, 0.13)); k.verf(ROOD).rondel(2.2, 1.95, z + 0.06, 0.26, 14).drie([2.1, 1.75, z + 0.06], [2.36, 1.6, z + 0.06], [2.36, 1.8, z + 0.06]).verf(WIT); tekst(k, 'DUWO', 2.2, 1.9, z + 0.066, 0.11, 0.26, 0.14);
  k.verf(ORANJE, MAT.baksteen).vlak([5.72, 9, 0.02], [6.58, 9, 0.02], [6.58, 11, 0.02], [5.72, 11, 0.02]).verf([60, 68, 76], MAT.ruit).vlak([5.88, 9.2, 0.035], [6.42, 9.2, 0.035], [6.42, 10.8, 0.035], [5.88, 10.8, 0.035]); strek(k, 6.15, 0.55, 10.95); k.verf(BAND, MAT.steen).blok(5.7, 9, 0, 6.6, 9.12, 0.1, 'a');
  k.verf(R, CORTEN).blok(w - 0.02, 0, -0.35, w + 0.13, 14.2, z, 'aol').blok(-0.13, 0, -0.35, 0.02, 13.05, z, 'aor');
  const smal: [number, number][] = [[1.7, 4], [5.3, 7.5], [8.7, 11], [12, 13.9]], kant = (a: number, n: number, deur = false) => gevel(k, a, T, [...rijen(verdeel(0.4, a - 0.2, n), 0.62, smal, 1).filter(r => !(deur && r.x > a - 1.8 && r.y < 2)), ...(deur ? [{ x: a - 1.05, b: 1.05, y: 0.15, t: 2.9, licht: 1, dwars: 0.78 }] : [])], { lijsten: [8.25, 11.55], plint: deur ? 0 : 1.2 });
  const vrijekant: [number, number, number, number, number, boolean][] = [[35.9, 55.3, 35.9, 49.9, 3, true], [35.9, 49.9, 34.3, 49.9, 0, false], [34.3, 49.9, 34.3, 46.1, 2, false], [28.5, 49.9, 28.5, 55.3, 3, false], [28.2, 46.1, 28.2, 49.9, 2, false], [28.5, 55.3, 35.9, 55.3, -1, false]];
  for (const [a, b, c, d, n, deur] of vrijekant) { w = aan(k, a, b, c, d); if (n >= 0) kant(w, n, deur); goot(k, 0, w, T + 0.1, 0.2, 0, BAND); balustrade(k, 0, w, T + 0.12, 0.04, 1.1, 0.4); }
  vrij(k).verf(PLAT).vlak([28.2, T + 0.05, 49.9], [34.3, T + 0.05, 49.9], [34.3, T + 0.05, 46.1], [28.2, T + 0.05, 46.1]).vlak([28.5, T + 0.05, 55.3], [35.9, T + 0.05, 55.3], [35.9, T + 0.05, 49.9], [28.5, T + 0.05, 49.9]);
  aan(k, 28.5, 55.3, 35.9, 55.3); pijp(k, -0.05, 14.6, 0.3); // het houten terras ernaast
  vrij(los).verf([128, 76, 58]).blok(21.4, 0, 48.8, 25.6, 0.16, 55.2, 'o').verf([98, 58, 44]); for (let i = 1; i < 16; i++) los.vlak([21.4, 0.165, 48.8 + i * 0.4], [25.6, 0.165, 48.8 + i * 0.4], [25.6, 0.165, 48.77 + i * 0.4], [21.4, 0.165, 48.77 + i * 0.4]); for (const v of [50.2, 52.1, 54]) { los.verf([196, 52, 40]).blok(22.6, 0.86, v - 0.38, 24.6, 0.93, v + 0.38); for (const s of [-0.75, 0.75]) los.blok(22.6, 0.56, v + s - 0.14, 24.6, 0.62, v + s + 0.14); for (const u of [22.9, 24.3]) los.staaf([u, 0.16, v - 0.7], [u, 0.86, v], 0.045).staaf([u, 0.16, v + 0.7], [u, 0.86, v], 0.045); }
}

/** De hal met het geribde metalen dak en de lage strook ervoor. */
function werkplaats(k: Bouwer) {
  const M: Kleur = [150, 164, 176], a = 25.9, b = 70.3, L = b - a, n = 10; for (const s of [0, 1]) {
    const w = s ? aan(k, 12.7, b, 12.7, a) : aan(k, -0.7, a, -0.7, b); gevel(k, w, 4.6, s ? [] : verdeel(0, w, n).map((x): Raam => ({ x, b: 2.9, y: 1.35, t: 3.9, licht: 4, dwars: 0.6 })), { lijsten: [4.45], plint: 1 });
    k.verf([52, 62, 70], PANEEL).vlak([0, 4.6, -0.05], [w, 4.6, -0.05], [w, 8.45, -0.05], [0, 8.45, -0.05]).verf(ZWART); for (let i = 0; i <= n; i++) k.blok((w * i) / n - 0.12, 4.6, -0.05, (w * i) / n + 0.12, 8.45, 0.08, 'aob'); k.blok(0, 6.4, -0.05, w, 6.62, 0.06, 'a').verf(M, MAT.glans).blok(-0.2, 8.4, -0.1, w + 0.2, 8.62, 0.34, 'a');
  }
  for (const s of [0, 1]) { const w = s ? aan(k, -0.7, b, 12.7, b) : aan(k, 12.7, a, -0.7, a); gevel(k, w, 8.5, [...rijen([2.4, w - 2.4], 2.4, [[1.4, 4], [5.2, 7.4]], 3), { x: w / 2, b: 3.4, y: 0.1, t: 4.2, licht: 4, dwars: 0.7 }], { lijsten: [4.45], plint: 0, hout: [54, 60, 66] }); k.verf(...B).vlak([0, 8.5, 0], [w, 8.5, 0], [w / 2 + 3.4, 9.5, 0], [w / 2 - 3.4, 9.5, 0]).vlak([w / 2 - 3.4, 9.4, 0], [w / 2 + 3.4, 9.4, 0], [w / 2 + 3.4, 10.7, 0], [w / 2, 11.5, 0], [w / 2 - 3.4, 10.7, 0]); }
  vrij(k).verf(M, MAT.glans); for (const s of [-1, 1]) { const u = (d: number) => 6 + s * d; k.vlak([u(7.05), 8.55, a - 0.15], [u(7.05), 8.55, b + 0.15], [u(3.3), 9.5, b + 0.15], [u(3.3), 9.5, a - 0.15]).verf([58, 70, 78], PANEEL).vlak([u(3.3), 9.4, a], [u(3.3), 9.4, b], [u(3.3), 10.7, b], [u(3.3), 10.7, a]).verf(M, MAT.glans).vlak([u(3.6), 10.65, a - 0.2], [u(3.6), 10.65, b + 0.2], [u(0), 11.6, b + 0.2], [u(0), 11.6, a - 0.2]);
    k.verf([116, 128, 140], MAT.glans); for (let i = 0; i <= 32; i++) { const v = a + (L * i) / 32; k.vlak([u(7.05), 8.575, v - 0.035], [u(7.05), 8.575, v + 0.035], [u(3.3), 9.53, v + 0.035], [u(3.3), 9.53, v - 0.035]).vlak([u(3.6), 10.68, v - 0.035], [u(3.6), 10.68, v + 0.035], [u(0), 11.63, v + 0.035], [u(0), 11.63, v - 0.035]); } k.verf(M, MAT.glans); }
  let w = aan(k, 16.7, 70, 16.7, 47.8); gevel(k, w, 4.1, verdeel(0, w, 7).map((x): Raam => ({ x, b: 1.9, y: 1.5, t: 3.1, licht: 3, dwars: 0 })), { lijsten: [3.95], plint: 0.9 }); w = aan(k, 12.7, 70, 16.7, 70); gevel(k, w, 4.1, [], { lijsten: [3.95], plint: 0.9 });
  vrij(k).verf(PLAT).vlak([12.7, 4.12, 70], [16.7, 4.12, 70], [16.7, 4.12, 32.7], [12.7, 4.12, 32.7]); w = aan(k, 16.7, 32.7, 12.7, 32.7); gevel(k, w, 4.1, [], { plint: 0 });
}

/** Het huis van de directeur aan de oostkant, met een witte serre en een balkon erop. */
function directeurshuis(k: Bouwer) {
  const H = 9.6, Y: [number, number][] = [[1.5, 4.2], [5.7, 8.3]]; let w = aan(k, 71.4, 0.7, 57.6, 0.7); gevel(k, w, H, rijen(verdeel(1.6, w - 0.3, 4), 1.6, Y), { lijsten: [5.2] }); goot(k, 0, w, H, 0.5);
  w = aan(k, 71.4, 13.3, 71.4, 0.7); gevel(k, w, H, rijen([2, 5.2], 1.5, Y), { lijsten: [5.2] }); goot(k, 0, w, H, 0.5); w = aan(k, 65.6, 13.3, 71.4, 13.3); gevel(k, w, H, [...rijen([1.5], 1.5, [Y[1]]), { x: 4, b: 1.5, y: 5.1, t: 7.9, licht: 2, dwars: 0.75 }], { lijsten: [], plint: 0 }); goot(k, 0, w, H, 0.5);
  w = aan(k, 65.6, 16.7, 65.6, 13.3); gevel(k, w, H, [], { lijsten: [5.2] }); w = aan(k, 61.4, 16.7, 65.6, 16.7); trapgevel(k, w, 9.7, [[1.5, 4.2], [5.7, 8.3]], { lijsten: [5.2], top: 15.2, treden: 3, kaal: true }); w = aan(k, 61.4, 10.2, 61.4, 16.7); gevel(k, w, H, rijen([w / 2], 1.4, [Y[1]]), { plint: 0 });
  w = aan(k, 57.6, 16.7, 61.4, 16.7); gevel(k, w, 4.1, [{ x: 2.6, b: 1.1, y: 0.1, t: 2.7, licht: 1, dwars: 0.8 }], { lijsten: [3.95], plint: 0, hout: [40, 44, 48] }); w = aan(k, 57.6, 10.2, 61.4, 10.2); gevel(k, w, 9, rijen([w / 2], 1.5, [Y[1]]), { plint: 0 });
  vrij(k).verf(PLAT).vlak([57.6, 4.12, 16.7], [61.4, 4.12, 16.7], [61.4, 4.12, 10.2], [57.6, 4.12, 10.2]).verf(DAK, MAT.lei).vlak([57.6, 9, 10.4], [61.6, 9, 10.4], [61.6, 11.4, 5.6], [57.6, 11.4, 5.6]).vlak([61.6, 9, 0.5], [57.6, 9, 0.5], [57.6, 11.4, 5.6], [61.6, 11.4, 5.6]);
  // het schilddak met een plat stuk bovenop, het dakje achter de trapgevel en een kapel
  const [a, b, c, d] = [61.1, 71.9, 0.2, 13.8], [e, f, g, h] = [64, 68.4, 4, 9.8], y0 = H, y1 = 13.6; k.vlak([a, y0, d], [b, y0, d], [f, y1, h], [e, y1, h]).vlak([b, y0, d], [b, y0, c], [f, y1, g], [f, y1, h]).vlak([b, y0, c], [a, y0, c], [e, y1, g], [f, y1, g]).vlak([a, y0, c], [a, y0, d], [e, y1, h], [e, y1, g]).verf(PLAT).vlak([e, y1, h], [f, y1, h], [f, y1, g], [e, y1, g]).verf(LOOD, MAT.steen).blok(e, y1 - 0.05, g, f, y1 + 0.14, g + 0.2).blok(e, y1 - 0.05, h - 0.2, f, y1 + 0.14, h);
  zadel(k, 1, 8, 16.6, 61.2, 63.5, 65.8, 9.7, 13.7); kapel(k, 68.6, 12.6, 1, 10.4, 0.9); kapel(k, 66, 1.5, -1, 10.4, 0.9); for (const [u, v] of [[64.6, 5], [68, 8.6]]) schoorsteen(k, u, v, 0.8, 0.65, 12, 16.4);
  torentje(k, 71.5, 3.7, 1.95, 9.8, 14.2, { banden: [5.2], klok: 0, spleten: [2, 6.2], voet: 1.18, piek: 1.4 });
  // de serre
  w = aan(k, 65.7, 15.9, 71.2, 15.9); k.verf(HARDSTEEN, MAT.steen).blok(0, 0, -2.6, w, 0.7, 0, 'oa').blok(3.1, 0, 0, 4.9, 0.55, 0.5, 'oa').blok(2.9, 0, 0, 5.1, 0.3, 0.95, 'oa').verf(WIT).blok(-0.08, 3.55, -2.6, w + 0.08, 3.95, 0.12, 'a').blok(0, 0.7, -2.6, w, 1, 0.02, 'aob'); k.verf([60, 70, 76], MAT.glas).blok(0.05, 1, -2.6, w - 0.05, 3.55, -0.04, 'aob').verf(WIT); for (const x of [0.06, 1.55, 3.05, 4.95, w - 0.06]) k.blok(x - 0.07, 0.7, -0.1, x + 0.07, 3.55, 0.05, 'aob'); k.blok(0, 2.75, -0.08, w, 2.86, 0.03, 'a').verf(BLAUW).blok(3.12, 0.7, -0.06, 4.88, 2.75, 0.04, 'a').verf([70, 90, 100], MAT.glas); for (const x of [3.55, 4.45]) k.vlak([x - 0.3, 1.5, 0.05], [x + 0.3, 1.5, 0.05], [x + 0.3, 2.6, 0.05], [x - 0.3, 2.6, 0.05]);
  k.verf([92, 98, 104]).vlak([0, 3.96, 0.1], [w, 3.96, 0.1], [w, 3.96, -2.6], [0, 3.96, -2.6]); const hek = (l: number) => { k.verf(WIT).blok(0, 4.86, -0.06, l, 4.95, 0.06).blok(0, 4.06, -0.04, l, 4.12, 0.04); for (let i = 0, m = Math.round(l / 0.17); i <= m; i++) k.blok((l * i) / m - 0.03, 4.1, -0.03, (l * i) / m + 0.03, 4.88, 0.03, 'ob'); }; hek(w); aan(k, 71.2, 15.9, 71.2, 13.3); k.verf(WIT).blok(0, 3.55, 0, 2.6, 3.95, 0.12, 'a').blok(0, 0.7, 0, 2.6, 1, 0.02, 'aob'); hek(2.6); aan(k, 65.7, 13.3, 65.7, 15.9); hek(2.6);
}

export function kantoor(k: Bouwer, los: Bouwer) { voorvleugel(k); tussenlid(k); gehoorzalen(k, los); werkplaats(k); directeurshuis(k); k.zet(); los.zet(); }
