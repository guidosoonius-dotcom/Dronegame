// Langerhuize, het hoofdkantoor van KPMG in Amstelveen (architect Marcel van der Schalk, 2010), met de hand gebouwd naar foto's, de hoogtekaart en de 3DBAG.
// Een vlinder: twee knopen met elk twee holle vleugels, verbonden door een gebogen middenstuk. Elke vleugel eindigt in een vin van natuursteen.
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { ATRIUM, INGANG, KAPGAT } from './ruimte';
import { Kromme, Schil, SOORT as S, type P2, type P4 } from './schil';

/** De bovenkant van de sokkel, de eerste kantoorvloer en de hoogte van een verdieping. */
export const PEIL = { oprit: 2.6, tuin: 5.8, vloer: 10.25, laag: 3.55 } as const;
const H = (lagen: number) => PEIL.vloer + PEIL.laag * lagen + 1; // de dakrand boven zoveel lagen
export const DAK = { knoopW: H(4), west: H(5), midW: H(6), hal: H(6), mid: H(7), nw: H(7), zuid: H(8), noordoost: H(9), top: H(10) };

// De gevellijnen, tegen de klok in om het gebouw heen: rechts is buiten.
export const ZW = new Kromme([[-168.5, 30.6], [-153, 31], [-138, 31], [-122.5, 31.2], [-118.3, 33.4]]);
export const ZUID = new Kromme([[-118.3, 33.4], [-110, 40.2], [-104, 43.8], [-97, 47], [-88.5, 49], [-80, 50], [-70, 49.6], [-60, 47.3], [-50, 44], [-43, 41.6], [-33, 39], [-22, 36.6], [-10.5, 33.6], [-3, 30.6], [4, 26.2], [12.5, 18.3], [18, 11], [21, 3.5], [22.6, -6], [23, -15.5]]);
const ZARM = new Kromme([[23, -15.5], [28.5, -21.5], [35, -27.5], [43.5, -34.6], [52, -41.9], [60.5, -49.3]]);
export const OOST = new Kromme([[66.5, -43.5], [59, -34], [50.5, -23], [46.2, -15.5], [44.7, -7], [45.6, 1.5], [50, 11], [56.5, 19], [64, 25.8], [75.5, 31.2], [84, 33.9], [91.5, 35.8]]);
const N1 = new Kromme([[94, 49.4], [84, 47.8], [75.5, 46.6], [57.5, 45.2], [41.2, 44.6]]);
export const N2 = new Kromme([[27.6, 44.6], [21.5, 44.9], [0, 47.5], [-17.5, 50], [-30, 52.4], [-43, 55.5], [-54, 58.7]]);
const N3 = new Kromme([[-54, 58.7], [-61, 60.9], [-69, 64.3], [-77, 68], [-84.5, 71.2], [-88.4, 69.6]]);
const N4 = new Kromme([[-104.5, 79.8], [-112, 84.7], [-133.5, 97.6], [-143, 103.8], [-151.5, 109.6]]);
export const WEST = new Kromme([[-156, 98.5], [-147, 91], [-137, 84], [-129, 78.2], [-123.5, 72.5], [-120.6, 66], [-120, 59.5], [-122, 53.8], [-127, 49.6], [-134, 46.9], [-145, 45], [-168.5, 44.2]]);

/** De vier vinnen: waar ze tegen het gebouw staan, welke kant ze op wijzen, en hoe hoog. */
export const VINNEN: { naam: string; x: number; y: number; dx: number; dy: number; h: number }[] = ([
  ['noordoost', 95.5, 43.6, 0.995, 0.1, 47.6], ['zuid', 65.2, -47.6, 0.74, -0.67, 40.6], ['west', -170.2, 37.2, -0.985, -0.17, 30], ['noordwest', -154.6, 104.2, -0.79, 0.61, 37],
] as const).map(([naam, x, y, dx, dy, h]) => ({ naam, x, y, dx, dy, h }));

/** De liftkernen: de voet en de punt van de ellips, hoe hoog de steen komt en hoeveel het glas daar nog boven steekt. */
export const KERNEN: { van: P2; naar: P2; dak: number; steen: number; punt: number }[] = [
  { van: [-118.4, 81.5], naar: [-108.4, 62], dak: DAK.nw - 1, steen: 42.2, punt: 5.4 }, { van: [-126.2, 42.6], naar: [-110.8, 51.2], dak: DAK.west - 1, steen: 35.4, punt: 4.6 }, { van: [-80.8, 62.4], naar: [-98, 57.4], dak: DAK.midW - 1, steen: 39.4, punt: 5 },
  { van: [17, 35], naar: [24.4, 16.6], dak: DAK.mid - 1, steen: 42.4, punt: 5 }, { van: [54.4, 33], naar: [45.4, 15.4], dak: DAK.noordoost - 1, steen: 50.4, punt: 5.6 }, { van: [35.2, -10.4], naar: [34.6, 8.4], dak: DAK.zuid - 1, steen: 46.2, punt: 5.4 },
];

/** Waar je langs de gevel een steenveld vindt: van en tot, hoe hoog, en of een rand trapsgewijs terugspringt. */
interface Veld { k: Kromme; van: P2; tot: P2; hoog: number; trapL?: boolean; trapR?: boolean }
const VELDEN: Veld[] = [
  { k: ZW, van: [-162, 30.8], tot: [-118.3, 33.4], hoog: DAK.west, trapL: true },
  { k: ZUID, van: [-118.3, 33.4], tot: [-111.5, 39], hoog: DAK.west, trapR: true },
  { k: ZUID, van: [-99.5, 46], tot: [-88.5, 49], hoog: DAK.knoopW, trapL: true }, { k: ZUID, van: [-88.5, 49], tot: [-46.5, 42.8], hoog: DAK.midW, trapR: true },
  { k: ZUID, van: [-25.5, 37.4], tot: [15.6, 14.6], hoog: DAK.mid, trapL: true, trapR: true },
  { k: ZUID, van: [22.5, -4.4], tot: [23, -15.5], hoog: DAK.zuid, trapL: true }, { k: ZARM, van: [23, -15.5], tot: [55, -44.6], hoog: DAK.zuid, trapR: true },
  { k: OOST, van: [61.5, -37], tot: [45.2, -11], hoog: DAK.zuid, trapL: true, trapR: true },
  { k: OOST, van: [46.6, 4.2], tot: [62, 24.2], hoog: DAK.noordoost, trapL: true }, { k: OOST, van: [62, 24.2], tot: [86, 34.4], hoog: DAK.top, trapR: true },
  { k: N1, van: [87.5, 48.3], tot: [70, 46.2], hoog: DAK.top, trapL: true }, { k: N1, van: [70, 46.2], tot: [41.8, 44.6], hoog: DAK.noordoost },
  { k: N2, van: [27, 44.6], tot: [-39.5, 54.6], hoog: DAK.mid, trapR: true },
  { k: N3, van: [-56.6, 59.5], tot: [-84.3, 71.1], hoog: DAK.midW, trapL: true },
  { k: N4, van: [-106, 80.8], tot: [-145.5, 105.5], hoog: DAK.nw, trapR: true },
  { k: WEST, van: [-150.5, 94], tot: [-123.6, 72.6], hoog: DAK.nw, trapL: true, trapR: true }, { k: WEST, van: [-120.6, 55.6], tot: [-161.5, 44.4], hoog: DAK.west, trapL: true, trapR: true },
];

/** Metselwerk in velden van twee lagen, elk met een schuine rand en een ruwe natuurstenen band eronder. */
function steenveld(s: Schil, v: Veld) {
  const a = v.k.bij(...v.van), b = v.k.bij(...v.tot), UIT = 0.42, UITBAND = 0.56, grenzen: number[] = [PEIL.vloer]; while (v.hoog - grenzen[grenzen.length - 1] - PEIL.laag * 2 > 2) grenzen.push(grenzen[grenzen.length - 1] + PEIL.laag * 2); grenzen.push(v.hoog);
  const n = grenzen.length - 1; for (let i = 0; i < n; i++) {
    const [h0, h1] = [grenzen[i], grenzen[i + 1]], terug = (n - 1 - i) * 2.15, scheef = 1.15 * ((h1 - h0) / 7.1), L = [a + (v.trapL ? terug + scheef : 0), a + (v.trapL ? terug : 0)], R = [b - (v.trapR ? terug + scheef : 0), b - (v.trapR ? terug : 0)]; if (R[0] - L[0] < 2) continue;
    const m = Math.max(1, Math.ceil((R[1] - L[1]) / 2.6)), P = (t: number, k: number, uit: number): { q: P4; n: [number, number, number] } => { const u = (L[0] + (R[0] - L[0]) * t) * (1 - k) + (L[1] + (R[1] - L[1]) * t) * k, o = v.k.op(u); return { q: [o.x + o.nx * uit, o.y + o.ny * uit, h0 + (h1 - h0) * k, u], n: [o.nx, o.ny, 0] }; }, maat = [(L[0] + L[1]) / 2, (R[0] + R[1]) / 2, h0] as const;
    for (let j = 0; j < m; j++) { const V = [P(j / m, 0, UIT), P((j + 1) / m, 0, UIT), P((j + 1) / m, 1, UIT), P(j / m, 1, UIT)]; s.vlak(V.map(x => x.q), S.steen, maat, V.map(x => x.n)); const A = P(j / m, 0, UIT).q, B = P((j + 1) / m, 0, UIT).q, C = P((j + 1) / m, 0, 0).q, D = P(j / m, 0, 0).q; s.vlak([D, C, B, A], S.natuur); }
    for (const [t, links] of [[0, true], [1, false]] as const) { const p = [P(t, 0, UIT).q, P(t, 1, UIT).q, P(t, 1, 0).q, P(t, 0, 0).q]; s.vlak(links ? p : [...p].reverse(), S.steen, [1e4, 1e4, h0]); }
    // de band: vanaf een trapsgewijze rand een meter of achttien naar binnen
    const band = (t0: number, t1: number) => { const c = Math.max(1, Math.ceil(((R[0] - L[0]) * (t1 - t0)) / 2.6)); for (let j = 0; j < c; j++) { const [p, q] = [t0 + ((t1 - t0) * j) / c, t0 + ((t1 - t0) * (j + 1)) / c], X = P(p, 0, UITBAND), Y = P(q, 0, UITBAND), dik = 0.5, h = ([o, w, z, u]: P4, d: number): P4 => [o, w, z + d, u]; s.vlak([h(X.q, 0), h(Y.q, 0), h(Y.q, dik), h(X.q, dik)], S.natuur, [0, 0, 0], [X.n, Y.n, Y.n, X.n]); s.vlak([h(X.q, dik), h(Y.q, dik), h(P(q, 0, UIT - 0.02).q, dik), h(P(p, 0, UIT - 0.02).q, dik)], S.natuur); s.vlak([h(P(p, 0, UIT - 0.02).q, 0), h(P(q, 0, UIT - 0.02).q, 0), h(Y.q, 0), h(X.q, 0)], S.natuur); } };
    const l = Math.min(1, 18 / (R[0] - L[0])); if (v.trapL) band(0, v.trapR && l > 0.5 ? 0.5 : l); if (v.trapR) band(1 - (v.trapL && l > 0.5 ? 0.5 : l), 1);
  }
  s.wand(v.k, v.hoog, v.hoog + 0.02, S.beton, { van: a, tot: b, uit: [0.42, 0.42] }); { const c = Math.ceil((b - a) / 3.2); for (let j = 0; j < c; j++) { const [p, q] = [v.k.op(a + ((b - a) * j) / c), v.k.op(a + ((b - a) * (j + 1)) / c)], O = (o: typeof p, d: number): P4 => [o.x + o.nx * d, o.y + o.ny * d, v.hoog + 0.02]; s.vlak([O(p, 0.42), O(q, 0.42), O(q, -0.3), O(p, -0.3)], S.beton); } } // de afdekking van de dakrand
}

/** De groene vliesgevel achter de steen, per gevel met de hoogte van het dak daar. */
const VLIES: [Kromme, P2 | null, P2 | null, number][] = [
  [ZW, null, null, DAK.west], [ZUID, null, [-111, 39.4], DAK.west], [ZUID, [-111, 39.4], [-88.5, 49], DAK.knoopW], [ZUID, [-88.5, 49], [-46.8, 42.9], DAK.midW], [ZUID, [-46.8, 42.9], [-25, 37.3], DAK.mid + 0.8], [ZUID, [-25, 37.3], [17.4, 12], DAK.mid], [ZUID, [17.4, 12], [22.4, -4], DAK.hal], [ZUID, [22.4, -4], null, DAK.zuid],
  [ZARM, null, null, DAK.zuid], [OOST, null, [44.9, -9.5], DAK.zuid], [OOST, [44.9, -9.5], [46.3, 3.4], DAK.hal], [OOST, [46.3, 3.4], [62, 24.2], DAK.noordoost], [OOST, [62, 24.2], null, DAK.top],
  [N1, null, [70, 46.2], DAK.top], [N1, [70, 46.2], null, DAK.noordoost], [N2, null, [-42, 55.2], DAK.mid], [N3, null, null, DAK.midW], [N4, null, null, DAK.nw], [WEST, null, [-120.7, 66.6], DAK.nw], [WEST, [-120.7, 66.6], null, DAK.west],
];

/** De blauwe trappenhuizen tussen een vleugel en zijn vin. */
const TRAPPEN: { p: P2[]; h: number }[] = [
  { p: [[91.5, 35.8], [99.5, 39.6], [100.4, 45], [94, 49.4]], h: DAK.top }, { p: [[60.5, -49.3], [66, -52], [71.2, -47], [66.5, -43.5]], h: DAK.zuid }, { p: [[-168.5, 44.2], [-176, 40], [-176.4, 34.8], [-168.5, 30.6]], h: DAK.west }, { p: [[-151.5, 109.6], [-157.6, 111.4], [-161.4, 106], [-156, 98.5]], h: DAK.nw },
];

function daken(s: Schil) {
  const u = (k: Kromme, x: number, y: number) => k.bij(x, y), dak = (p: P2[], h: number, ...gaten: P2[][]) => s.plat(p, h - 1, S.grind, [0, 0, 0], false, gaten);
  dak([...ZW.stuk(), ...ZUID.stuk(0, u(ZUID, -111, 39.4)), [-111, 47.5], [-114, 51.5], [-120, 59.5], ...WEST.stuk(u(WEST, -120, 59.5), WEST.lang)], DAK.west);
  dak([...ZUID.stuk(u(ZUID, -111, 39.4), u(ZUID, -88.5, 49)), [-88.5, 60], [-89.5, 67], [-97, 65.3], [-104.4, 69], [-107.5, 62], [-113.5, 65.5], [-120.6, 66], [-120, 59.5], [-114, 51.5], [-111, 47.5]], DAK.knoopW);
  dak([[-104.5, 69], [-104.5, 79.8], ...N4.stuk(), ...WEST.stuk(0, u(WEST, -120.6, 66)), [-113.5, 65.5], [-107.5, 62]], DAK.nw);
  dak([...ZUID.stuk(u(ZUID, -88.5, 49), u(ZUID, -46.8, 42.9)), [-50, 53], ...N3.stuk(), [-89.5, 67], [-88.5, 60]], DAK.midW);
  dak([...ZUID.stuk(u(ZUID, -46.8, 42.9), u(ZUID, 17.4, 12)), [27.6, 17], ...N2.stuk(), [-50, 53]], DAK.mid);
  dak([...ZUID.stuk(u(ZUID, 17.4, 12), u(ZUID, 22.4, -4)), [30, 1.5], [37, 2.5], [44.6, -9.5], ...OOST.stuk(u(OOST, 44.9, -9.5), u(OOST, 46.3, 3.4)), [41.2, 20], [41.2, 41], [27.6, 41], [27.6, 17]], DAK.hal, KAPGAT); // het gat ligt onder het glazen dak van het atrium (src/amstelveen/stad/atrium.ts)
  dak([...ZUID.stuk(u(ZUID, 22.4, -4), ZUID.lang), ...ZARM.stuk(), ...OOST.stuk(0, u(OOST, 44.9, -9.5)), [37, 2.5], [30, 1.5]], DAK.zuid);
  dak([...OOST.stuk(u(OOST, 46.3, 3.4), u(OOST, 62, 24.2)), ...N1.stuk(u(N1, 70, 46.2), N1.lang), [41.2, 20]], DAK.noordoost);
  dak([...OOST.stuk(u(OOST, 62, 24.2), OOST.lang), ...N1.stuk(0, u(N1, 70, 46.2))], DAK.top);
  // waar een hoger dak tegen een lager stuit
  const trap = (p: P2[], h0: number, h1: number, soort: number = S.metaal) => s.wand(p, h0 - 1, h1, soort);
  trap(([[-114, 51.5], [-111, 47.5], [-111, 39.4]] as P2[]).reverse(), DAK.knoopW, DAK.west, S.vlies); trap([[-120, 59.5], [-114, 51.5]], DAK.knoopW, DAK.west); trap(([[-88.5, 49], [-88.5, 60], [-89.5, 67], [-88.4, 69.6]] as P2[]).reverse(), DAK.knoopW, DAK.midW, S.vlies); trap(([[-104.5, 69], [-107.5, 62], [-113.5, 65.5], [-120.6, 66]] as P2[]).reverse(), DAK.knoopW, DAK.nw, S.vlies);
  trap(([[-46.8, 42.9], [-50, 53], [-54, 58.7]] as P2[]).reverse(), DAK.midW, DAK.mid); trap([[17.4, 12], [27.6, 17], [27.6, 44.6]], DAK.hal, DAK.mid, S.vlies); trap(([[22.4, -4], [30, 1.5], [37, 2.5], [44.6, -9.5]] as P2[]).reverse(), DAK.hal, DAK.zuid, S.vlies); trap(([[46.3, 3.4], [41.2, 20], [41.2, 44.6]] as P2[]).reverse(), DAK.hal, DAK.noordoost, S.vlies); trap(([[62, 24.2], [70, 46.2]] as P2[]).reverse(), DAK.noordoost, DAK.top);
  // de glazen kap boven de westelijke hal
  const kap = (p: P2[], h: number, nok: [P2, P2], op: number) => { const [a, b] = nok; s.vlak([[...p[0], h], [...p[1], h], [...b, h + op], [...a, h + op]], S.ruit); s.vlak([[...p[2], h], [...p[3], h], [...a, h + op], [...b, h + op]], S.ruit); s.vlak([[...p[1], h], [...p[2], h], [...b, h + op]], S.ruit); s.vlak([[...p[3], h], [...p[0], h], [...a, h + op]], S.ruit); };
  kap([[-111, 52.5], [-101, 51.5], [-99.5, 58.5], [-109, 60]], DAK.knoopW - 0.4, [[-107.5, 56], [-103, 55.2]], 1.4);
  // installaties op het dak
  const kist = (p: P2[], h0: number, h1: number) => s.blok(p, h0 - 1, h1, S.metaal, S.zink);
  kist([[-127, 88], [-129.5, 83.5], [-119.5, 74], [-118, 70.5], [-112.5, 66.6], [-107.6, 63], [-107.6, 77]], DAK.nw, 40.4); kist([[-142, 46], [-142, 36], [-121.5, 35.6], [-113.5, 44], [-114, 50], [-122, 49.4], [-131, 45.6]], DAK.west, 33.4); kist([[-96, 58.4], [-91, 55.6], [-66.5, 53.2], [-64.2, 57.6], [-85, 66], [-89.4, 62.6]], DAK.midW, 37.4);
  kist([[-2, 42], [-2, 37], [13.5, 25.4], [16.2, 20], [23.4, 17.4], [23, 34], [16.5, 41]], DAK.mid, 40.8); kist([[42.4, 39.6], [42.4, 22], [46.4, 17.6], [52.6, 16.4], [61.5, 25], [60.8, 42.4], [45, 41]], DAK.noordoost, 47.6); kist([[62.6, 27], [75, 32.6], [75.4, 38.4], [66.4, 42.4], [61, 42]], DAK.top, 49.4); kist([[25, -3], [25.4, -15], [30, -20], [40.5, -29], [44, -23.5], [42.4, -13], [42, -6], [36.6, 0.6], [30, -0.4]], DAK.zuid, 43.8);
}

/** Een liftkern: een ellips van natuursteen met een glazen punt die er schuin bovenuit steekt, en daar een stalen ring omheen. */
function kern(s: Schil, b: Bouwer, k: (typeof KERNEN)[number]) {
  const [ax, ay] = k.van, [bx, by] = k.naar, A = Math.hypot(bx - ax, by - ay) / 2, B = 2.95, dx = (bx - ax) / (2 * A), dy = (by - ay) / (2 * A), mx = (ax + bx) / 2, my = (ay + by) / 2, n = 40, zacht = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const P = (i: number, h: number, wijd = 0): P4 => { const f = (i / n) * Math.PI * 2, x = Math.cos(f) * (A + wijd), y = Math.sin(f) * (B + wijd); return [mx + dx * x - dy * y, my + dy * x + dx * y, h, (i / n) * Math.PI * (A + B)]; }, N = (i: number): [number, number, number] => { const f = (i / n) * Math.PI * 2, x = Math.cos(f) / A, y = Math.sin(f) / B, l = Math.hypot(x, y); return [(dx * x - dy * y) / l, (dy * x + dx * y) / l, 0]; }, c = (i: number) => Math.cos((i / n) * Math.PI * 2);
  const steen = (i: number) => k.dak + (k.steen - k.dak) * (1 - zacht((c(i) - 0.18) / 0.78) ** 0.8), glas = (i: number) => k.steen + k.punt * Math.max(0, (c(i) - 0.1) / 0.9) ** 0.75;
  for (let i = 0; i < n; i++) { const j = i + 1, V = [N(i), N(j), N(j), N(i)]; s.vlak([P(i, k.dak - 0.4), P(j, k.dak - 0.4), P(j, steen(j)), P(i, steen(i))], S.natuur, [0, 0, 0], V); if (glas(i) - steen(i) > 0.02 || glas(j) - steen(j) > 0.02) s.vlak([P(i, steen(i), -0.12), P(j, steen(j), -0.12), P(j, glas(j), -0.12), P(i, glas(i), -0.12)], S.ruit, [0, 0, 0], V); }
  for (let i = 0; i < n / 2; i++) { const j = i + 1, dakje = c(i) < 0.12 ? S.beton : S.ruit; s.vlak([P(i, glas(i), -0.12), P(j, glas(j), -0.12), P(n - j, glas(n - j), -0.12), P(n - i, glas(n - i), -0.12)], dakje); }
  const h = k.steen + 0.5, ring = [-14, 14]; b.verf([176, 180, 184], MAT.glans); for (let i = ring[0]; i < ring[1]; i++) for (const w of [1.25, 0.72]) { const [p, q] = [P(i, h, w), P(i + 1, h, w)]; b.staaf([p[0], p[2], -p[1]], [q[0], q[2], -q[1]], w > 1 ? 0.085 : 0.05, 4); if (w > 1 && i % 2 === 0) { const r = P(i, h, 0); b.staaf([r[0], r[2], -r[1]], [p[0], p[2], -p[1]], 0.05, 3); } }
}

/** Een vin: een plak natuursteen van anderhalve meter die naar buiten helt, met een holle voorkant en een schuine kop. */
function vin(s: Schil, v: (typeof VINNEN)[number]) {
  const n = 10, dik = 0.78, r = (t: number) => 6.6 + 1.6 * t + 3.6 * t * t, kop = v.h + 4.4, [nx, ny] = [-v.dy, v.dx], P = (d: number, h: number, kant: number): P4 => [v.x + v.dx * d + nx * dik * kant, v.y + v.dy * d + ny * dik * kant, h, d];
  const top = (d: number, D: number) => v.h + 0.9 + (kop - v.h - 0.9) * Math.sin((Math.min(1, d / D) * Math.PI) / 2) ** 1.2, D = r(1);
  for (let i = 0; i < n; i++) { const [a, b] = [i / n, (i + 1) / n], [h0, h1] = [a * v.h * 0.98, b * v.h * 0.98], [d0, d1] = [r(a), r(b)];
    s.vlak([P(0, h0, -1), P(d0, h0, -1), P(d1, h1, -1), P(0, h1, -1)], S.natuur); s.vlak([P(d0, h0, 1), P(0, h0, 1), P(0, h1, 1), P(d1, h1, 1)], S.natuur); s.vlak([P(d0, h0, -1), P(d0, h0, 1), P(d1, h1, 1), P(d1, h1, -1)], S.natuur); s.vlak([P(0, h0, 1), P(0, h0, -1), P(0, h1, -1), P(0, h1, 1)], S.natuur); }
  const hb = v.h * 0.98, m = 8; for (let i = 0; i < m; i++) { const [a, b] = [(D * i) / m, (D * (i + 1)) / m]; s.vlak([P(a, hb, -1), P(b, hb, -1), P(b, top(b, D), -1), P(a, top(a, D), -1)], S.natuur); s.vlak([P(b, hb, 1), P(a, hb, 1), P(a, top(a, D), 1), P(b, top(b, D), 1)], S.natuur); s.vlak([P(a, top(a, D), -1), P(b, top(b, D), -1), P(b, top(b, D), 1), P(a, top(a, D), 1)], S.beton); }
  s.vlak([P(D, hb, -1), P(D, hb, 1), P(D, top(D, D), 1), P(D, top(D, D), -1)], S.natuur); s.vlak([P(0, hb, 1), P(0, hb, -1), P(0, top(0, D), -1), P(0, top(0, D), 1)], S.natuur);
}

// --- de sokkel met de parkeergarage, de daktuinen en het voorplein ---
export const TUINRAND = { oost: new Kromme([[70, -51.5], [78, -45], [88, -33], [96, -18], [101, -2], [103.6, 15], [104, 30], [102.4, 42]]), west: new Kromme([[-163, 110.5], [-170, 98], [-175, 84], [-177.6, 68], [-178, 52], [-176.2, 41]]), noord: [[100, 47.4], [86, 57], [40, 73], [-17, 93], [-30, 80], [-47, 87], [-95, 104], [-146, 121], [-158, 113.4]] as P2[] };
export const TERRASRAND = new Kromme([[-97, 31], [-86, 31.4], [-72, 31.4], [-58, 30], [-45, 27], [-33, 22], [-22, 15], [-12, 8.4], [-3, 5.5]]);
const ZUIDRAND = new Kromme([[-171, 30], [-150, 28.6], [-119, 26.6], [-108, 28.4], [-97, 31]]);
const SPUI: P2[] = [[-3, 5.5], [5, -4], [13.5, -13], [17.5, -23.5], [28.5, -31], [37, -36.4], [58, -52.4], [65, -49.5]];

/** De omtrek van het dek met de daktuinen, en die van de beplanting midden op het voorplein. */
export const TUIN: P2[] = [[-171, 30], ...ZUIDRAND.stuk(), ...TERRASRAND.stuk(), [11, 11], [22, -4], [23, -16], [29, -23], [44, -36], [61, -50.4], [65, -49.5], ...TUINRAND.oost.stuk(), ...TUINRAND.noord, ...TUINRAND.west.stuk()];
export const EILAND: P2[] = [[-80, 18.4], [-70, 19.6], [-57, 18.4], [-44, 13.4], [-31, 4.6], [-15, -4], [-13.4, -9], [-24, -7.4], [-42, -2.4], [-58, 2.8], [-66, 5.2]];
export const OPRIT: P2[] = [[-99, 31], ...TERRASRAND.stuk(), [5, -4], [13, -12.6], [1, -13.4], [-3.4, -14.6], [-15, -11.6], [-42, -4], [-58, 1], [-66.5, 3.2], [-84, 17], [-96, 14.6]];
export const binnen = (p: readonly P2[], x: number, y: number) => { let in_ = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[i], [bx, by] = p[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) in_ = !in_; } return in_; };

function sokkel(s: Schil) {
  const T = PEIL.tuin; s.plat(TUIN, T, S.tegels, [0, 0, 0], false, [ATRIUM.vloer]);
  // twee lagen donkere planken; de onderste steekt aan de tuinkant een paar meter uit
  for (const k of [TUINRAND.oost, TUINRAND.west]) { s.wand(k, -1.3, 2.95, S.planken, { uit: [3.2, 3.7], maat: [1, 0, 0] }); s.wand(k, 2.7, T + 1.05, S.planken, { uit: [0, 0.65], maat: [2, 0, 0] }); const m = Math.ceil(k.lang / 3.2); for (let i = 0; i < m; i++) { const [p, q] = [k.op((k.lang * i) / m), k.op((k.lang * (i + 1)) / m)]; s.vlak([[p.x + p.nx * 3.7, p.y + p.ny * 3.7, 2.7], [q.x + q.nx * 3.7, q.y + q.ny * 3.7, 2.7], [q.x, q.y, 2.7], [p.x, p.y, 2.7]], S.beton); } }
  s.wand(TUINRAND.noord, -1.3, 2.9, S.planken, { uit: [0.5, 1], maat: [1, 0, 0] }); s.wand(TUINRAND.noord, 2.9, T + 1.05, S.planken, { uit: [0, 0.4], maat: [2, 0, 0] }); s.wand(ZUIDRAND, 0, T + 1, S.planken, { uit: [0, 0.4], maat: [1, 0, 0] }); s.wand(TERRASRAND, PEIL.oprit - 0.1, T + 0.9, S.planken, { maat: [3, 0, 0] });
  // de tuinen: een gazon met een rand van steen, en perken eromheen
  const vloer = (p: P2[], soort: number, op = 0.05) => s.plat(p, T + op, soort), rij = (k: Kromme, a: number, c: number, uit: number) => k.stuk(k.lang * a, k.lang * c, uit);
  vloer([...rij(TUINRAND.oost, 0.12, 0.97, -0.8), ...rij(TUINRAND.oost, 0.97, 0.12, -5.6)], S.perk); vloer([...rij(TUINRAND.west, 0.04, 0.95, -0.8), ...rij(TUINRAND.west, 0.95, 0.04, -5.6)], S.perk);
  vloer([[88, 16], [92, 4], [96.8, 2], [98, 16], [97, 27], [90, 29], [84, 27]], S.gras); vloer([[64, 15], [84, 14], [86.5, 24], [82, 30.4], [74, 28], [66, 23]], S.perk); vloer([[63, -13.5], [86, -17.4], [90, -20.5], [82.5, -32.5], [74, -39.5], [69.5, -39.4], [60, -27]], S.gras); vloer([[52, -20.5], [58, -14], [56, -27.5]], S.perk);
  vloer([[-171.6, 76], [-171.8, 57], [-164, 53], [-161.5, 63], [-152, 76.5], [-160, 90], [-166.5, 90]], S.gras); vloer([[-158, 88], [-149, 79.5], [-135.5, 73.5], [-129, 75], [-139, 83], [-151, 92.5]], S.perk); vloer([[-164, 47], [-145, 47.6], [-137, 50.5], [-138, 53.6], [-160, 60]], S.perk);
  vloer([[-88, 33], [-70, 33], [-52, 30.4], [-36, 25.4], [-20, 16.4], [-8, 8.4], [-3, 12], [-14, 22], [-30, 30], [-50, 36.4], [-70, 40.4], [-86, 41]], S.perk); vloer([[-140, 116.6], [-96, 101.4], [-49, 84.6], [-32, 77.6], [-31, 74], [-60, 82], [-100, 95], [-138, 110]], S.perk); vloer([[-14, 89.6], [38, 71], [78, 57.6], [72, 54.6], [30, 63], [-20, 78]], S.perk);
  s.nr++;
  // de paviljoens in de tuinen: natuursteen aan de ene kant, hellend groen glas aan de andere, en een zinken dak
  const pav = (p: P2[], dicht: number[], h: (x: number, y: number) => number) => { for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); s.vlak([[...a, T, 0], [...c, T, l], [...c, h(...c), l], [...a, h(...a), 0]], dicht.includes(i) ? S.natuur : S.begane, [T, 0, 0]); } const m: P2 = [p.reduce((x, q) => x + q[0], 0) / p.length, p.reduce((y, q) => y + q[1], 0) / p.length]; s.plat(p.map(([x, y]): P2 => [x + (x - m[0]) * 0.035, y + (y - m[1]) * 0.035]), (x, y) => h(x, y) + 0.32, S.zink); s.plat(p.map(([x, y]): P2 => [x + (x - m[0]) * 0.035, y + (y - m[1]) * 0.035]), (x, y) => h(x, y), S.beton, [0, 0, 0], true); };
  pav([[60.6, -8.2], [86, -13.6], [84, 11.4], [64.6, 12.6]], [0], (x, y) => 12.6 + 0.045 * (x - 60) + 0.02 * (y + 8)); pav([[-159.8, 63], [-139.4, 55.6], [-133.4, 66.6], [-148.6, 77.6]], [1], (x, y) => 11.8 - 0.05 * (x + 146) - 0.02 * (y - 66));
  // lage uitbouwen tegen de voet van het gebouw, met een zinken dak
  const laag = (p: P2[], h: number, van: number = T) => { s.blok(p, van, h - 0.35, S.begane, S.zink, { maat: [van, 0, 0] }); s.blok(p, h - 0.35, h, S.luifel, S.zink); };
  laag([[-120.5, 28.4], [-111.5, 31.4], [-102.5, 36.8], [-93.5, 41.4], [-87, 44], [-86.6, 49.5], [-98, 47], [-111, 40], [-119, 33.4]], 13.7); laag([[-120.4, 57], [-127.5, 55.4], [-133.6, 58.6], [-137, 64], [-128.5, 66], [-120.8, 68]], 13.7); laag([[45.4, -14.6], [46.6, -16.6], [50.5, -14.6], [54, -5], [57.6, 3], [61.4, 9.6], [56, 13.8], [52.4, 14.2], [47, 6], [45, -6]], 13.7); laag([[21, 44.8], [18, 48.6], [-3.5, 54], [-11, 55.8], [-17, 50]], 10.4);
}

function voorplein(s: Schil, b: Bouwer) {
  const O = PEIL.oprit, T = PEIL.tuin; // de oprit ligt boven de ingang van de parkeergarage
  const zuid: P2[] = [[-96, 14.6], [-84, 17], [-66.5, 3.2], [-58, 1], [-42, -4], [-15, -11.6], [-3.4, -14.6]]; s.plat(OPRIT, O, S.asfalt, [1, 0, 0]);
  const { van, tot, knik, hoog } = INGANG; s.wand([...zuid.slice(0, 3), van], -0.2, O + 0.75, S.beton); s.wand([van, ...knik, tot], hoog, O + 0.75, S.beton); s.wand([tot, ...zuid.slice(5)], -0.2, O + 0.75, S.beton); // met de open ingang van de garage ertussen
  // twee hellingen naar de weg
  s.vlak([[-117, 8.6, 0], [-96, 14.6, O], [-99, 31, O], [-117, 26, 0]], S.asfalt, [1, 0, 0]); s.vlak([[-13.6, -31.6, 0], [-1.4, -35, 0], [1, -13.4, O], [-11.6, -12.6, O]], S.asfalt, [1, 0, 0]); s.vlak([[-117, 8.6, 0], [-96, 14.6, 0], [-96, 14.6, O + 0.75], [-117, 8.6, 0.6]], S.beton); s.vlak([[-1.4, -35, 0], [1, -13.4, 0], [1, -13.4, O + 0.4], [-1.4, -35, 0.4]], S.beton); s.vlak([[-11.6, -12.6, 0], [-13.6, -31.6, 0], [-13.6, -31.6, 0.4], [-11.6, -12.6, O + 0.4]], S.beton);
  // de beplanting in het midden
  s.blok(EILAND, O - 0.1, O + 0.55, S.beton, S.perk);
  // aan weerskanten de dichte poorten van de garage, tussen schuine witte muren
  for (const [a, c] of [[[-82.6, 15.9], [-68.4, 4.7]], [[-34.4, -6.2], [-16.4, -11.3]]] as [P2, P2][]) { const l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (c[1] - a[1]) / l, ny = -(c[0] - a[0]) / l; s.vlak([[a[0] + nx * 0.12, a[1] + ny * 0.12, 0, 0], [c[0] + nx * 0.12, c[1] + ny * 0.12, 0, l], [c[0] + nx * 0.12, c[1] + ny * 0.12, 2.15, l], [a[0] + nx * 0.12, a[1] + ny * 0.12, 2.15, 0]], S.donker);
    for (const [p, r] of [[a, -1], [c, 1]] as const) { const e: P2 = [p[0] + nx * 9 + (r * (c[0] - a[0])) / l * 1.4, p[1] + ny * 9 + (r * (c[1] - a[1])) / l * 1.4], w = 0.28; const tx = (c[0] - a[0]) / l * w, ty = (c[1] - a[1]) / l * w; for (const k of [-1, 1]) { const q: P4[] = [[p[0] + tx * k, p[1] + ty * k, -0.1], [e[0] + tx * k, e[1] + ty * k, -0.1], [e[0] + tx * k, e[1] + ty * k, 0.5], [p[0] + tx * k, p[1] + ty * k, O + 0.95]]; s.vlak(k > 0 ? q : [...q].reverse(), S.beton, [1, 0, 0]); } s.vlak([[p[0] - tx, p[1] - ty, O + 0.95], [e[0] - tx, e[1] - ty, 0.5], [e[0] + tx, e[1] + ty, 0.5], [p[0] + tx, p[1] + ty, O + 0.95]], S.beton, [1, 0, 0]); s.vlak([[e[0] + tx, e[1] + ty, -0.1], [e[0] - tx, e[1] - ty, -0.1], [e[0] - tx, e[1] - ty, 0.5], [e[0] + tx, e[1] + ty, 0.5]], S.beton, [1, 0, 0]); } }
  // de hal: een front van blauw glas onder twee lagen luifels, met brede trappen ervoor
  const B = 3; s.plat([[-3, 5.5], ...SPUI.slice(1, 5), [32, -40], [22, -35], [12, -28], [7, -20], [4, -14], [-4, -6]], B, S.tegels); s.wand([[-3, 5.5], [5, -4], [13.5, -13], [17.5, -23.5], [28.5, -31], [37, -36.4]], B, 9.7, S.trap, { maat: [1, 0, 0] });
  s.wand(SPUI.slice(5), 0, T, S.planken, { maat: [1, 0, 0], uit: [0.3, 0.6] }); s.wand(([[32, -40], [37, -36.4]] as P2[]).reverse(), 0, B, S.beton); s.wand([[7, -20], [12, -28], [22, -35], [32, -40]], 0, B + 0.9, S.planken, { maat: [1, 0, 0] });
  const luifel = (p: P2[], h: number, dik = 0.42) => s.blok(p, h - dik, h, S.luifel, S.zink, { onder: true });
  luifel([[-6.4, 5.6], [1.2, -7], [10.6, -16.2], [15, -26.4], [27.6, -34.8], [40, -42.6], [43.4, -38], [23, -16], [21, 3.5], [11, 18], [0, 12]], 10.2); luifel([[2, 13.6], [9.6, -0.4], [16.4, -13], [19.4, -22], [30.4, -30.2], [42.6, -38.4], [46, -36.6], [23, -15.4], [20.6, 4], [13, 17]], 13.9); s.wand([[3.4, 12.6], [10.6, -0.4], [17.4, -13], [20.4, -21.4], [31, -29.4], [41, -36]], 10.2, 13.5, S.begane, { maat: [10.2, 0, 0] });
  b.verf([150, 152, 154], MAT.steen); for (let i = 0; i < 15; i++) { const h = B - (i + 1) * 0.2, d = i * 0.42; b.zet(3.1 - d * 0.71, 0, 14 + d * 0.71, -0.765).blok(-1.2, 0, -0.42, 12.2, h, 0.02, 'oa'); } b.zet(); // van de hal omlaag naar het zuidwesten
  b.verf([44, 48, 54], MAT.glans).zet(9.4, 0, 8.4, -0.79 + Math.PI).ring(0, 0, 1.9, 1.9, B + 2.7, B + 3.1, 20).verf([120, 150, 176], MAT.glans).ring(0, 0, 1.75, 1.75, B, B + 2.7, 14).zet(); // de draaideur
  // drie vlaggenmasten voor de glazen trap
  for (const [x, y, k] of [[-46, 23.6, [[172, 40, 44], [240, 240, 238], [36, 70, 140]]], [-38, 20.6, [[240, 240, 238]]], [-30, 16.6, [[0, 74, 160]]]] as [number, number, Kleur[]][]) { b.zet(x, T - 0.4, -y).verf([232, 234, 236], MAT.glans).ring(0, 0, 0.09, 0.05, 0, 9.4, 7); k.forEach((c, i) => { const h = 9.1 - (i * 1.7) / k.length, d = 1.7 / k.length; b.verf(c, MAT.vlag); for (let j = 0; j < 6; j++) b.vlak([0.06 + j * 0.42, h - d, 0.12 * Math.sin(j)], [0.48 + j * 0.42, h - d, 0.12 * Math.sin(j + 1)], [0.48 + j * 0.42, h, 0.12 * Math.sin(j + 1)], [0.06 + j * 0.42, h, 0.12 * Math.sin(j)]); }); b.zet(); }
}

/** De naam op de gevel: witte schuine letters voor vier blauwe vlakken, zoals hij er echt hangt. */
/** De vier letters, vet en schreefloos: elke letter uit bolle stukken, 1 hoog. Tegen de klok in. */
const boog = (cx: number, cy: number, rx: number, ry: number, dx: number, dy: number, van: number, tot: number, n: number): P2[][] => Array.from({ length: n }, (_, i) => { const [p, q] = [i, i + 1].map(j => ((van + ((tot - van) * j) / n) * Math.PI) / 180); return [[cx + Math.cos(p) * (rx - dx), cy + Math.sin(p) * (ry - dy)], [cx + Math.cos(p) * rx, cy + Math.sin(p) * ry], [cx + Math.cos(q) * rx, cy + Math.sin(q) * ry], [cx + Math.cos(q) * (rx - dx), cy + Math.sin(q) * (ry - dy)]] as P2[]; });
const balk = (x0: number, y0: number, x1: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const LETTERS: { breed: number; delen: P2[][] }[] = [
  { breed: 0.92, delen: [balk(0, 0, 0.25, 1), [[0.25, 0.32], [0.42, 0.5], [0.92, 1], [0.6, 1], [0.25, 0.63]], [[0.34, 0.55], [0.63, 0], [0.95, 0], [0.55, 0.68]]] },
  { breed: 0.8, delen: [balk(0, 0, 0.25, 1), balk(0.25, 0.8, 0.5, 1), balk(0.25, 0.34, 0.5, 0.54), ...boog(0.5, 0.67, 0.31, 0.33, 0.24, 0.2, -90, 90, 9)] },
  { breed: 1.14, delen: [balk(0, 0, 0.23, 1), balk(0.91, 0, 1.14, 1), [[0.23, 1], [0.23, 0.72], [0.46, 0.06], [0.57, 0.06], [0.57, 0.36], [0.36, 1]], [[0.91, 0.72], [0.91, 1], [0.78, 1], [0.57, 0.36], [0.57, 0.06], [0.68, 0.06]]] },
  { breed: 0.98, delen: [...boog(0.5, 0.5, 0.5, 0.51, 0.25, 0.2, 38, 322, 16), balk(0.54, 0.36, 0.96, 0.54), balk(0.72, 0.1, 0.96, 0.36)] },
];
function letters(b: Bouwer, breed: number, hoog: number) {
  const tot = LETTERS.reduce((n, l) => n + l.breed + 0.1, -0.1); let x = -tot / 2; const f = breed / tot;
  for (const l of LETTERS) { for (const d of l.delen) { const p = d.map(([u, v]) => [(x + u) * f, v * hoog] as P2), n = p.length; b.verf([255, 255, 255], MAT.lamp).vlak(...p.map(([u, v]): [number, number, number] => [u, v, 0.16])); b.verf([196, 200, 208]); for (let i = 0; i < n; i++) { const [q, r] = [p[i], p[(i + 1) % n]]; b.vlak([q[0], q[1], 0], [r[0], r[1], 0], [r[0], r[1], 0.16], [q[0], q[1], 0.16]); } } x += l.breed + 0.1; }
}
function naam(b: Bouwer, k: Kromme, u: number, h: number, uit: number, maat = 1) {
  const o = k.op(u), zet = (scheef: number, z: number) => { const m = new Matrix4().set(-o.ny * 1, -o.ny * scheef, o.nx, o.x + o.nx * (uit + z), 0, 1, 0, h, -o.nx, -o.nx * scheef, -o.ny, -(o.y + o.ny * (uit + z)), 0, 0, 0, 1); return b.matrix(m); };
  zet(0, 0); for (let i = 0; i < 4; i++) b.verf([16, 62, 190], MAT.glans).blok((-3.55 + i * 1.8) * maat, 0.5 * maat, -0.1, (-1.93 + i * 1.8) * maat, 2.9 * maat, 0.08);
  zet(0.24, 0.24); letters(b, 6.9 * maat, 1.8 * maat); b.zet();
}

export function bouwKpmg(nr: number, b: Bouwer): Schil {
  const s = new Schil(); s.nr = nr;
  for (const [k, van, tot, hoog] of VLIES) { const a = van ? k.bij(...van) : 0, c = tot ? k.bij(...tot) : k.lang; s.wand(k, PEIL.tuin, PEIL.vloer, S.begane, { van: a, tot: c, maat: [PEIL.tuin, 0, 0] }); s.wand(k, PEIL.vloer, hoog, S.vlies, { van: a, tot: c }); }
  for (const v of VELDEN) steenveld(s, v);
  for (const t of TRAPPEN) { s.wand(t.p, PEIL.tuin - 5.8, t.h, S.trap); s.plat(t.p, t.h - 0.6, S.beton); }
  s.wand([[-88.4, 69.6], [-89.5, 67], [-97, 65.3], [-104.5, 69]], PEIL.tuin, DAK.knoopW, S.vlies); s.wand([[-104.5, 69], [-104.5, 79.8]], PEIL.tuin, DAK.nw, S.vlies);
  // de glazen trap in het midden, met de naam erboven
  s.wand(ZUID, PEIL.tuin, DAK.mid + 0.8, S.trap, { van: ZUID.bij(-40.6, 41), tot: ZUID.bij(-30.6, 38.6), uit: [0.55, 0.55] }); s.wand(N2, PEIL.tuin, DAK.mid + 0.8, S.trap, { van: N2.bij(-42, 55.2), tot: N2.lang, uit: [0.5, 0.5] }); naam(b, ZUID, ZUID.bij(-37.4, 40.2), DAK.mid - 1.4, 0.75, 1.25); naam(b, N2, N2.bij(-46.8, 56.6), DAK.mid - 1.4, 0.7, 1.25);
  // de open hal aan de noordkant, met de zwevende glazen doos ervoor
  s.wand([[41.2, 41], [27.6, 41]], PEIL.tuin, DAK.hal, S.trap, { maat: [1, 0, 0] }); s.wand([[41.2, 44.6], [41.2, 41]], PEIL.tuin, DAK.noordoost, S.steen, { maat: [1e4, 1e4, 0] }); s.wand([[27.6, 41], [27.6, 44.6]], PEIL.tuin, DAK.mid, S.steen, { maat: [1e4, 1e4, 0] });
  s.blok([[29.6, 42.4], [40.4, 42.4], [39.6, 51.4], [35.6, 52.6], [31.4, 51.4]], 17.3, 32.2, S.doos, S.zink, { onder: true });
  daken(s); for (const v of VINNEN) vin(s, v); for (const k of KERNEN) kern(s, b, k); sokkel(s); voorplein(s, b); return s;
}
