// Wie er binnen in Langerhuize is: in de garage, aan de bar, op de trap en op de balkons. Zonder browser.
import { ATRIUM as A, balkonrand, verdieping } from './ruimte';
import type { P2 } from './schil';
import { KLIP, WIE, type Volk } from './volk';

const VLOER = 0.03, W = Math.PI / 2;
/** Welke kant je opkijkt als je van de ene plek naar de andere kijkt. */
const naar = ([x, y]: P2, [u, v]: P2) => Math.atan2(u - x, y - v);
/** Een looplijn met bij elk punt de hoogte, voor de trap. */
const langs = (p: [number, number, number][]): [P2[], (s: number) => number] => {
  const af = [0]; for (let i = 1; i < p.length; i++) af.push(af[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return [p.map(([x, y]) => [x, y]), s => { let i = 0; while (i < p.length - 2 && af[i + 1] < s) i++; const t = Math.min(1, Math.max(0, (s - af[i]) / (af[i + 1] - af[i]))); return p[i][2] + (p[i + 1][2] - p[i][2]) * t; }];
};

/** Zet iedereen binnen neer. Niemand staat dicht bij de vlieglijn. */
export function bezoek(volk: Volk) {
  const begin = volk.mensen.length, een = verdieping(0), staat = (wie: number, x: number, y: number, w: number, klip: number, h = VLOER, vast = klip === KLIP.zit) => volk.los(wie, x, y, w, klip, { h }, vast);
  // de garage: over het groene pad naar boven, bij de laadpaal en bij de auto
  volk.loop(WIE.pak, [[-9, 53.5], [31.4, 53.5]], VLOER, 1.35); volk.loop(WIE.rugzak, [[31, 53.7], [2, 53.7]], VLOER, 1.2); volk.loop(WIE.blazer, [[-41, 37.5], [-18, 37.5]], VLOER, 1.3); volk.loop(WIE.jas, [[-52, 21.6], [-70, 21.6]], VLOER, 1.15);
  staat(WIE.trui, 25.25, 44.6, -W, KLIP.kijk); staat(WIE.grijs, 10.6, 47.9, 0.3, KLIP.bel); volk.kring(-28.2, 40.2, [WIE.vest, WIE.blazer], 0.55, VLOER); staat(WIE.wegwerker, -36.6, 1.2, -1.1, KLIP.kijk);
  // de hal: van de deur naar de trap, aan de hoge tafels en op de banken
  volk.loop(WIE.blazer, [[31.7, 41.4], [31.7, 24.4]], VLOER, 1.3); volk.loop(WIE.puffer, [[37.3, 24.6], [37.3, 41]], VLOER, 1.2); volk.kring(30.9, 34, [WIE.pak, WIE.hijab, WIE.trui], 0.72, VLOER); volk.kring(38.2, 34.2, [WIE.grijs, WIE.rugzak], 0.7, VLOER); volk.kring(38, 28.9, [WIE.vest, WIE.blazer], 0.74, VLOER);
  staat(WIE.jas, 22.35, 26.6, W, KLIP.zit); staat(WIE.blazer, 22.35, 27.5, W, KLIP.zit); staat(WIE.pak, 46.85, 33.4, -W, KLIP.zit); staat(WIE.trui, 46.85, 37.2, -W, KLIP.zit);
  // de bar: iemand erachter en twee die op hun koffie wachten
  { const { x, y, open } = A.bar, op = (r: number, a: number): P2 => [x + Math.cos(a) * r, y + Math.sin(a) * r], c: P2 = [x, y], b = op(1.35, open); staat(WIE.vest, ...b, naar(b, op(5, open)), KLIP.praat, VLOER, true); for (const [wie, a, klip] of [[WIE.hijab, open - 0.3, KLIP.kijk], [WIE.pak, open + 0.22, KLIP.klets]]) { const p = op(3.75, a); staat(wie, ...p, naar(p, c), klip); } }
  // op en af over de trappen
  for (const [m, wie, hard] of [[1, WIE.rugzak, 0.95], [-1, WIE.pak, 0.85]]) volk.loop(wie, ...langs([[A.x + m * 2.4, 24, VLOER], [A.x + m * 1.2, 22.5, VLOER], [A.x + m * 1.2, 22, 0.33], [A.x + m * 1.2, 20.1, 0.33], [A.x + m * 3.25, 13.3, een], [A.x + m * 4.3, 12.5, een], [A.x + m * 5.6, 13.45, een], [A.x + m * 8.2, 13.3, een]]), hard);
  // de eerste verdieping: banken en een groepje bij de reling
  staat(WIE.grijs, 24.15, 20.4, W, KLIP.zit, een); staat(WIE.hijab, 45.65, 20.9, -W, KLIP.zit, een); staat(WIE.trui, 45.25, 17.4, -W, KLIP.zit, een); volk.kring(25.6, 14.2, [WIE.blazer, WIE.jas, WIE.vest], 0.7, een); volk.kring(43.8, 14.6, [WIE.pak, WIE.rugzak], 0.6, een);
  // op de balkons: leunend, bellend, en wie de drone ziet zwaait
  const rand = balkonrand(0.5), n = rand.length, midden: P2 = [A.x, 16]; for (const [v, i, wie, klip] of [[1, 3, WIE.blazer, KLIP.praat], [1, n - 2, WIE.trui, KLIP.kijk], [2, 1, WIE.pak, KLIP.bel], [2, n - 5, WIE.hijab, KLIP.kijk], [3, 1, WIE.jas, KLIP.kijk], [3, n - 3, WIE.grijs, KLIP.klets], [4, 1, WIE.vest, KLIP.kijk], [4, 9, WIE.rugzak, KLIP.zwaai], [5, 1, WIE.trui, KLIP.bel], [5, n - 2, WIE.blazer, KLIP.kijk], [6, 2, WIE.hijab, KLIP.klets], [6, n - 2, WIE.pak, KLIP.kijk], [7, 5, WIE.jas, KLIP.zwaai], [7, n - 2, WIE.puffer, KLIP.kijk]]) { const p = rand[i]; staat(wie, ...p, naar(p, midden), klip, verdieping(v)); }
  volk.kring(27, 21, [WIE.pak, WIE.trui], 0.5, verdieping(2)); volk.kring(42, 20.4, [WIE.vest, WIE.jas], 0.5, verdieping(3)); volk.kring(34.2, 6, [WIE.blazer, WIE.grijs, WIE.rugzak], 0.6, verdieping(4)); volk.kring(27.2, 19.5, [WIE.hijab, WIE.blazer], 0.5, verdieping(6));
  for (const m of volk.mensen.slice(begin)) m.binnen = true;
}
