// De buren van het kantoor: het studentenhuis van cortenstaal (cepezed, 2017), de Dynamohal met zijn schoorsteen, en alles wat er op het plein staat. Maten uit de 3DBAG, de hoogtekaart en de luchtfoto.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { WIT, type P } from '../../stad/gevelhulp';
import { tekst } from '../../stad/letters';
import { aan, opKaart, vrij } from './kantoor';
import { ankertje, BAND, CORTEN, gevel, HAAG, HARDSTEEN, LOOD, naar, PANEEL, PLAT, rijen, schoorsteen, STEEN, strek, verdeel, ZWART, type Raam } from './steen';

export const ROEST: Kleur = [196, 106, 52]; const KADER: Kleur = [34, 37, 42], GLAS: Kleur = [66, 80, 92], LUCHT: Kleur = [150, 186, 208], BETON: Kleur = [186, 186, 180];

/** Muur van stalen cassettes met raamgaten: donker kader, twee ruiten, en een rolgordijn achter een deel van de ramen. */
function cassette(k: Bouwer, w: number, y0: number, y1: number, ramen: Raam[], zaad = 0, x0 = 0) {
  const d = 0.22, kol = new Map<number, Raam[]>(); for (const r of ramen) kol.set(r.x, [...(kol.get(r.x) ?? []), r]); let x = x0; const muur = () => k.verf(ROEST, CORTEN), vak = (a: number, b: number, c: number, e: number, z = 0) => { if (c - a > 1e-3 && e - b > 1e-3) k.vlak([a, b, z], [c, b, z], [c, e, z], [a, e, z]); };
  for (const [cx, rij] of [...kol].sort((a, b) => a[0] - b[0])) {
    const l = cx - rij[0].b / 2, r = cx + rij[0].b / 2; muur(); vak(x, y0, l, y1); x = r; let y = y0;
    rij.sort((a, b) => a.y - b.y).forEach((g, i) => {
      muur(); vak(l, y, r, g.y); k.verf(KADER).vlak([l, g.y, -d], [l, g.y, 0.02], [l, g.t, 0.02], [l, g.t, -d]).vlak([r, g.y, 0.02], [r, g.y, -d], [r, g.t, -d], [r, g.t, 0.02]).vlak([l, g.y, 0.02], [r, g.y, 0.02], [r, g.y, -d], [l, g.y, -d]).vlak([l, g.t, -d], [r, g.t, -d], [r, g.t, 0.02], [l, g.t, 0.02]);
      k.verf(GLAS, MAT.glas); vak(l, g.y, r, g.t, -d); const n = g.licht ?? 2; k.verf(KADER); for (let j = 1; j < n; j++) { const c = l + ((r - l) * j) / n; vak(c - 0.045, g.y, c + 0.045, g.t, -d + 0.03); }
      const kies = Math.abs(Math.sin((cx * 7.1 + i * 3.7 + zaad) * 12.9898)) % 1; if (kies < 0.42) { const s = kies < 0.2 ? 0 : 1, a = l + ((r - l) * s) / n + 0.06; k.verf(kies < 0.1 ? [120, 132, 148] : [206, 208, 204]); vak(a, g.y + (kies * 7 % 1) * 0.8, a + (r - l) / n - 0.12, g.t, -d + 0.012); } // een dicht gordijn
      y = g.t;
    }); muur(); vak(l, y, r, y1);
  }
  muur(); vak(x, y0, w, y1); k.verf([150, 78, 40], CORTEN).blok(x0, y1, -0.3, w, y1 + 0.12, 0.05, 'ao');
}
/** Glazen gevel van vloer tot dak, met een donkere rand. */
const vlies = (k: Bouwer, x0: number, x1: number, y0: number, y1: number, kleur = GLAS, z = 0) => k.verf(kleur, PANEEL).vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]).verf(KADER).blok(x0 - 0.02, y1 - 0.14, z - 0.1, x1 + 0.02, y1 + 0.02, z + 0.05, 'a').blok(x0 - 0.02, y0, z - 0.1, x1 + 0.02, y0 + 0.14, z + 0.05, 'a').blok(x0 - 0.03, y0, z - 0.1, x0 + 0.05, y1, z + 0.05, 'aob').blok(x1 - 0.05, y0, z - 0.1, x1 + 0.03, y1, z + 0.05, 'aob');
/** Balkon van glas en staal, met af en toe een stoel erop. */
function balkon(k: Bouwer, x: number, y: number, b = 3.3, d = 1.7) {
  const l = x - b / 2, r = x + b / 2, G: Kleur = [172, 188, 194]; k.verf(BETON).blok(l, y - 0.2, 0, r, y, d, 'a').verf(KADER).blok(l, y - 0.24, d - 0.05, r, y + 0.05, d + 0.03, 'a').blok(l - 0.02, y - 0.24, 0, l + 0.04, y + 0.05, d, 'a').blok(r - 0.04, y - 0.24, 0, r + 0.02, y + 0.05, d, 'a');
  k.verf(G, MAT.glas).blok(l, y + 0.1, d - 0.02, r, y + 1.06, d, 'ob').blok(l, y + 0.1, 0.02, l + 0.02, y + 1.06, d, 'ob').blok(r - 0.02, y + 0.1, 0.02, r, y + 1.06, d, 'ob').verf(KADER).blok(l - 0.02, y + 1.06, d - 0.04, r + 0.02, y + 1.11, d + 0.02).blok(l - 0.02, y + 1.06, 0, l + 0.04, y + 1.11, d).blok(r - 0.04, y + 1.06, 0, r + 0.02, y + 1.11, d); for (let i = 0; i <= 3; i++) k.blok(l + (b * i) / 3 - 0.025, y, d - 0.04, l + (b * i) / 3 + 0.025, y + 1.06, d + 0.02, 'ob');
}
/** Ramen van twee ruiten breed, `n` lagen boven de glazen begane grond. */
const lagen = (X: number[], n: number, y = 5.5, b = 2.1): Raam[] => rijen(X, b, Array.from({ length: n }, (_, i): [number, number] => [y + i * 3.1, y + i * 3.1 + 2.05]));
const deuren = (X: number[], n: number, y = 4.95): Raam[] => rijen(X, 1.9, Array.from({ length: n }, (_, i): [number, number] => [y + i * 3.1, y + i * 3.1 + 2.6]));
const dak = (k: Bouwer, u0: number, v0: number, u1: number, v1: number, y: number, kleur: Kleur = [104, 112, 84]) => vrij(k).verf(kleur).vlak([u0, y - 0.25, v1], [u1, y - 0.25, v1], [u1, y - 0.25, v0], [u0, y - 0.25, v0]);

export function studentenhuisNoord(k: Bouwer) {
  const V = 4.9; let w = aan(k, 131.4, -21, 91.8, -21); vlies(k, 0, w, 0, V); cassette(k, w, V, 18.4, lagen(verdeel(0.8, w - 0.8, 10), 4), 1); // kant van het kanaal
  w = aan(k, 91.8, -7.1, 117.4, -7.1); vlies(k, 5.9, w, 0, V); cassette(k, w, V, 18.4, [...lagen([8.4, 11.6, 17.6, 20.8, 23.6], 4), ...deuren([14.6], 4)], 2, 0); for (let i = 0; i < 4; i++) balkon(k, 14.6, 4.95 + i * 3.1); w = aan(k, 131.4, -7, 131.4, -21); vlies(k, 0, w, 0, V); cassette(k, w, V, 18.4, lagen([2.6, 7, 11.4], 4), 3);
  dak(k, 91.8, -21, 131.4, -7, 18.4); vrij(k).verf([30, 36, 54], MAT.glans); for (const [a, b] of [[97, 125]]) for (const v of [-9.7, -14.8]) for (let u = a; u < b; u += 2) k.vlak([u, 18.45, v], [u + 1.9, 18.45, v], [u + 1.9, 19.6, v - 2.1], [u, 19.6, v - 2.1]);
  // de toren: naar het westen en op de hoek helemaal van glas, en onderaan een stuk teruggelegd
  w = aan(k, 76.5, -21, 76.5, -7.2); vlies(k, 0, w, 6.1, 30.5, LUCHT); aan(k, 81.4, -21, 81.4, -7.2); vlies(k, 0, w, 0, 6.1); w = aan(k, 76.5, -7.2, 91.8, -7.2); vlies(k, 0, 3.7, 6.1, 30.5, LUCHT); cassette(k, w, 0, 30.5, [], 4, 4.9); k.verf(ROEST, CORTEN).vlak([3.7, 6.1, 0], [4.9, 6.1, 0], [4.9, 30.5, 0], [3.7, 30.5, 0]);
  w = aan(k, 91.8, -21, 76.5, -21); vlies(k, 0, 10.4, 0, V); cassette(k, 11.6, V, 30.5, lagen([2.6, 6, 9.4], 8), 5); vlies(k, 11.6, w, 6.1, 30.5, LUCHT); k.verf(ROEST, CORTEN).vlak([10.4, 0, 0], [10.4, 0, 0], [10.4, V, 0], [10.4, V, 0]); w = aan(k, 91.8, -7.2, 91.8, -21); cassette(k, w, 18.4, 30.5, lagen([3.4, 10], 3, 20.2), 6);
  vrij(k).verf(BETON).vlak([76.5, 6.1, -21], [81.4, 6.1, -21], [81.4, 6.1, -7.2], [76.5, 6.1, -7.2]); dak(k, 76.5, -21, 91.8, -7.2, 30.5, PLAT); k.verf(ZWART).blok(83.8, 30.2, -10.6, 86.2, 31.5, -7.8, 'o');
  // het lage blok aan het plein
  w = aan(k, 83.8, -7.2, 83.8, 7.3); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, [...lagen([2.2, 5.4, 8.4], 3), ...deuren([11.6], 3)], 7); for (let i = 0; i < 3; i++) balkon(k, 11.6, 4.95 + i * 3.1); w = aan(k, 83.8, 7.3, 97.7, 7.3); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, rijen([10.2], 2.4, [[5.9, 8.4], [8.6, 11.1], [11.3, 13.8]], 1), 8);
  w = aan(k, 97.7, 7.3, 97.7, -7.1); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, lagen([2.2, 6, 9.8], 3), 9); dak(k, 83.8, -7.2, 97.7, 7.3, 15.4);
  // de oostvleugel, met een glazen kop
  w = aan(k, 117.4, -7, 117.4, 26.3); vlies(k, 0, w, 0, V); cassette(k, w - 4, V, 15.4, [...lagen([3, 6.4, 12.8, 16, 22.4], 3), ...deuren([9.6, 26.2], 3)], 10); for (const x of [9.6, 26.2]) for (let i = 0; i < 3; i++) balkon(k, x, 4.95 + i * 3.1); vlies(k, w - 4, w, V, 15.4); w = aan(k, 117.4, 26.3, 131.4, 26.3); vlies(k, 0, w, 0, 15.4); trap(k, w, 15.4);
  w = aan(k, 131.4, 26.3, 131.4, -7); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, lagen(verdeel(0.6, w - 0.6, 9), 3), 11); dak(k, 117.4, -7, 131.4, 26.3, 15.4);
}
/** Trappen en vloeren die je achter het glas ziet schemeren. */
function trap(k: Bouwer, w: number, top: number) { k.verf([120, 132, 140], MAT.glans); for (let y = 5.2; y < top - 1; y += 3.1) k.vlak([0.1, y, 0.012], [w - 0.1, y, 0.012], [w - 0.1, y + 0.16, 0.012], [0.1, y + 0.16, 0.012]); for (let i = 0, y = 2.1; y + 3.1 < top; i++, y += 3.1) { const a = i % 2 ? w * 0.3 : w * 0.62, b = i % 2 ? w * 0.62 : w * 0.3; k.vlak([Math.min(a, b), a < b ? y : y + 3.1, 0.014], [Math.max(a, b), a < b ? y + 3.1 : y, 0.014], [Math.max(a, b), (a < b ? y + 3.1 : y) + 0.26, 0.014], [Math.min(a, b), (a < b ? y : y + 3.1) + 0.26, 0.014]); } }

export function studentenhuisZuid(k: Bouwer) {
  const V = 4.9; let w = aan(k, 97.6, 20.2, 83.7, 20.2); vlies(k, 0, w, 0, 15.4); trap(k, w, 15.4); w = aan(k, 83.7, 20.2, 83.7, 54); // de hoek met de vragen, en de lange gevel aan het plein
  vlies(k, 0, 4.3, 0, 15.4); vlies(k, 4.3, w, 0, V); cassette(k, w, V, 15.4, [...deuren([6.3, 17.6], 3), ...lagen([9.8, 13.2, 21.4, 24.6, 27.8, 31.2], 3)], 12, 4.3); for (const x of [6.3, 17.6]) for (let i = 0; i < 3; i++) balkon(k, x, 4.95 + i * 3.1);
  k.verf([240, 242, 240]); ['THREE KISSES.', 'WHAT ARE YOU UP TO?', 'LISTEN, DRINKS?', 'NICE TO MEET YOU.', 'HANDSHAKE. HUG ME.'].forEach((r, i) => tekst(k, r, 2.14, 2.86 - i * 0.44, 0.075, 0.235, 0.2, 0.13));
  w = aan(k, 83.6, 54, 83.6, 67.4); vlies(k, 0, w, 0, V); cassette(k, w, V, 21.4, lagen([2.4, 6.7, 11], 5), 13); w = aan(k, 83.6, 67.4, 131.2, 67.4); vlies(k, 0, w, 0, V); cassette(k, 15.2, V, 21.4, lagen([2.6, 7.6, 12.6], 5), 14); cassette(k, w, V, 15.4, lagen(verdeel(15.6, w - 0.6, 8), 3), 15, 15.2);
  w = aan(k, 98.8, 67.4, 98.8, 54); cassette(k, w, 15.4, 21.4, lagen([3.4, 10], 1, 17.2), 16); w = aan(k, 98.8, 54, 83.6, 54); vlies(k, 0, 5, 15.4, 21.4, LUCHT); cassette(k, w, 15.4, 21.4, [], 17, 5);
  w = aan(k, 97.6, 53.4, 97.6, 20.2); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, lagen(verdeel(0.6, w - 0.6, 9), 3), 18); w = aan(k, 117.2, 53.4, 97.6, 53.4); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, lagen(verdeel(0.6, w - 0.6, 5), 3), 19); w = aan(k, 117.2, 39, 117.2, 53.4); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, lagen([3, 7.2, 11.4], 3), 20);
  w = aan(k, 131.2, 39, 117.2, 39); vlies(k, 0, w, 0, 15.4); trap(k, w, 15.4); w = aan(k, 131.2, 67.4, 131.2, 39); vlies(k, 0, w, 0, V); cassette(k, w, V, 15.4, lagen(verdeel(0.6, w - 0.6, 8), 3), 21);
  dak(k, 83.7, 20.2, 97.6, 54, 15.4); dak(k, 97.6, 53.4, 131.2, 67.4, 15.4); dak(k, 117.2, 39, 131.2, 53.4, 15.4); dak(k, 83.6, 54, 98.8, 67.4, 21.4, PLAT); k.verf(ZWART).blok(88, 21.1, 55, 92, 22.8, 57.4, 'o'); k.verf([30, 36, 54], MAT.glans); for (const v of [60.6, 64.6]) for (let u = 86.2; u < 96; u += 2) k.vlak([u, 21.45, v], [u + 1.9, 21.45, v], [u + 1.9, 22.6, v - 2.1], [u, 22.6, v - 2.1]);
}

/** Boograam in een hal: hoog, met een kozijn van dunne roeden. */
function boogramen(k: Bouwer, X: number[], b: number, y0: number, y1: number, kleur: Kleur = [232, 230, 220]) { for (const x of X) { const h = b / 2, n = 6, z = 0.02, top = (t: number): P => [x + (t * 2 - 1) * h, y1 - h * 0.5 + h * 0.5 * Math.sqrt(1 - (t * 2 - 1) ** 2) , z]; k.verf([52, 60, 66], MAT.glas); for (let i = 0; i < n; i++) { const p = top(i / n), q = top((i + 1) / n); k.vlak([p[0], y0, z], [q[0], y0, z], q, p); } k.verf(kleur); for (let i = 0; i <= 4; i++) { const c = x - h + (b * i) / 4, t = top(i / 4)[1]; k.vlak([c - 0.035, y0, z + 0.015], [c + 0.035, y0, z + 0.015], [c + 0.035, t, z + 0.015], [c - 0.035, t, z + 0.015]); } for (const y of [y0 + 0.02, y0 + (y1 - y0) * 0.33, y0 + (y1 - y0) * 0.64]) k.vlak([x - h, y - 0.035, z + 0.015], [x + h, y - 0.035, z + 0.015], [x + h, y + 0.035, z + 0.015], [x - h, y + 0.035, z + 0.015]); strek(k, x, b - 0.2, y1 - h * 0.42, [186, 104, 70], 0.34, h * 0.42); k.verf(BAND, MAT.steen).blok(x - h - 0.1, y0 - 0.14, 0, x + h + 0.1, y0, 0.12, 'a'); } }

export function dynamohal(k: Bouwer) {
  const B: [Kleur, number] = [[140, 88, 70], MAT.baksteen], P: Kleur = [112, 78, 68], lei = (...p: P[]) => k.verf(P, MAT.lei).vlak(...p);
  const muur = (w: number, h: number, X: number[], b = 2.1, y0 = 1.6, y1 = 4.6, op = {}) => { gevel(k, w, h, [], { steen: B, lijsten: [h - 0.55], plint: 1, ...op }); boogramen(k, X, b, y0, y1); }, top = (w: number, y0: number, n: number, y1: number) => { k.verf(...B).drie([0, y0, 0], [w, y0, 0], [n, y1, 0]).verf(BAND, MAT.steen); for (const [a, b, c, d] of [[-0.1, y0, n, y1 + 0.1], [n, y1 + 0.1, w + 0.1, y0]]) k.vlak([a, b, 0.1], [c, d, 0.1], [c, d + 0.24, 0.1], [a, b + 0.24, 0.1]).vlak([a, b + 0.24, 0.1], [c, d + 0.24, 0.1], [c, d + 0.24, -0.35], [a, b + 0.24, -0.35]); };
  // het voorste deel aan de Kanaalweg: twee topgevels naast elkaar
  let w = aan(k, -20.3, 14, -27.3, 14); muur(w, 7.9, [2, 5], 1.5, 1.5, 4.3); boogramen(k, [2, 5], 1.5, 5.1, 7); top(w, 7.9, w / 2, 10.1); k.verf([216, 208, 186], MAT.steen).rondel(w / 2, 8.9, 0.02, 0.42, 12); w = aan(k, -11.2, 13, -20.3, 13); muur(w, 5.2, [4.5], 3.4, 0.2, 4.3, { plint: 0 }); boogramen(k, [1.2, 7.9], 1.2, 1.5, 3.9); top(w, 5.2, w / 2, 8);
  w = aan(k, -27.3, 14, -27.3, 37.3); muur(w, 7.9, verdeel(0, w, 6), 2.2, 1.6, 5.6); w = aan(k, -11.2, 39, -11.2, 13); muur(w, 5.1, verdeel(0, w, 7), 2.2, 1.3, 4.1); for (let x = 3.7; x < w; x += 3.72) ankertje(k, x, 4.2, 0.55);
  vrij(k); lei([-27.6, 7.8, 13.9], [-27.6, 7.8, 37.4], [-23.8, 10.1, 37.4], [-23.8, 10.1, 13.9]); lei([-20.1, 7.8, 37.4], [-20.1, 7.8, 13.9], [-23.8, 10.1, 13.9], [-23.8, 10.1, 37.4]); k.verf(...B).vlak([-20.3, 4, 37.4], [-20.3, 4, 13], [-20.3, 7.9, 13], [-20.3, 7.9, 37.4]); lei([-20.4, 5.2, 12.9], [-20.4, 5.2, 39], [-15.75, 8.05, 39], [-15.75, 8.05, 12.9]); lei([-10.9, 5, 39], [-10.9, 5, 12.9], [-15.75, 8.05, 12.9], [-15.75, 8.05, 39]);
  k.verf([196, 208, 214], MAT.glas).ring(-15.75, 25, 2.1, 0.1, 7.4, 10, 4); // de glazen kap boven de voorhal
  // de grote hal zelf, met een lichtbeuk over de hele lengte
  w = aan(k, -27.5, 37.3, -27.5, 57.5); muur(w, 5.8, verdeel(0, w, 5), 2.6, 1.3, 4.9); w = aan(k, -10.5, 57.5, -10.5, 39); muur(w, 5.8, verdeel(0, w, 5), 2.6, 1.3, 4.9); for (const [a, b, c, d] of [[-20.3, 37.3, -27.5, 37.3], [-10.5, 39, -20.3, 39], [-27.5, 57.5, -10.5, 57.5]]) { w = aan(k, a, b, c, d); k.verf(...B).vlak([0, 0, 0], [w, 0, 0], [w, 5.8, 0], [0, 5.8, 0]); }
  w = aan(k, -27.5, 57.5, -10.5, 57.5); k.verf(...B).vlak([0, 5.8, 0], [w, 5.8, 0], [w / 2 + 2, 9.7, 0], [w / 2 - 2, 9.7, 0]); w = aan(k, -10.5, 38.4, -27.5, 38.4); k.verf(...B).vlak([0, 5.8, 0], [w, 5.8, 0], [w / 2 + 2, 9.7, 0], [w / 2 - 2, 9.7, 0]);
  vrij(k); lei([-27.8, 5.7, 37.2], [-27.8, 5.7, 57.6], [-20.8, 9.75, 57.6], [-20.8, 9.75, 37.2]); lei([-10.2, 5.7, 57.6], [-10.2, 5.7, 37.2], [-17.2, 9.75, 37.2], [-17.2, 9.75, 57.6]); k.verf([58, 70, 78], PANEEL).blok(-20.8, 9.6, 39.2, -17.2, 11.35, 57.5, 'ob'); lei([-21.1, 11.3, 39], [-21.1, 11.3, 57.7], [-19, 12.35, 57.7], [-19, 12.35, 39]); lei([-16.9, 11.3, 57.7], [-16.9, 11.3, 39], [-19, 12.35, 39], [-19, 12.35, 57.7]); k.verf(...B).drie([-21, 11.35, 57.55], [-17, 11.35, 57.55], [-19, 12.3, 57.55]).drie([-17, 11.35, 39.15], [-21, 11.35, 39.15], [-19, 12.3, 39.15]);
  // de werkplaats erachter, met de schoorsteen ernaast
  w = aan(k, -23.7, 57.5, -23.7, 76.8); muur(w, 4.5, verdeel(0, w, 5), 2, 1.2, 3.7); w = aan(k, -23.7, 76.8, -10.5, 76.8); muur(w, 4.7, [2.4, 10.8], 2, 1.2, 3.7); boogramen(k, [6.6], 3.2, 0.15, 3.9); w = aan(k, -10.5, 76.8, -10.5, 57.5); muur(w, 4.5, verdeel(0, w, 5), 2, 1.2, 3.7);
  vrij(k); lei([-23.9, 4.4, 57.5], [-23.9, 4.4, 77], [-20.2, 6.5, 73.6], [-20.2, 6.5, 57.5]); lei([-10.3, 4.4, 77], [-10.3, 4.4, 57.5], [-13.8, 6.5, 57.5], [-13.8, 6.5, 73.6]); lei([-23.9, 4.4, 77], [-10.3, 4.4, 77], [-13.8, 6.5, 73.6], [-20.2, 6.5, 73.6]); k.verf(PLAT).vlak([-20.2, 6.5, 73.6], [-13.8, 6.5, 73.6], [-13.8, 6.5, 57.5], [-20.2, 6.5, 57.5]);
  for (const [a, b, c, d] of [[-29.8, 57.1, -29.8, 65], [-29.8, 65, -23.7, 65], [-23.7, 57.1, -29.8, 57.1]]) { w = aan(k, a, b, c, d); gevel(k, w, 3.9, [], { steen: B, plint: 0.8 }); } vrij(k); lei([-30, 3.8, 57], [-30, 3.8, 65.2], [-26.3, 5.7, 65.2], [-26.3, 5.7, 57]); lei([-23.6, 4.3, 65.2], [-23.6, 4.3, 57], [-26.3, 5.7, 57], [-26.3, 5.7, 65.2]); k.verf(...B).drie([-29.8, 3.9, 65], [-23.7, 4.3, 65], [-26.3, 5.7, 65]).drie([-23.7, 4.3, 57.1], [-29.8, 3.9, 57.1], [-26.3, 5.7, 57.1]);
  k.verf([150, 92, 70], MAT.baksteen).ring(-26.9, 60, 1.15, 0.68, 0, 19.2, 12, 0, true).verf(BAND, MAT.steen).ring(-26.9, 60, 1.28, 1.22, 0, 1.2, 12).verf([168, 104, 78], MAT.baksteen).ring(-26.9, 60, 0.7, 0.95, 19.2, 19.7, 12, 0, true).ring(-26.9, 60, 0.95, 0.95, 19.7, 20.3, 12, 0, true).verf(ZWART).schijf(-26.9, 20.28, 60, 0.94, 12); k.verf([64, 60, 58], MAT.glans); for (const y of [4.4, 8.6, 12.8, 16.6]) k.ring(-26.9, 60, 1.17 - y * 0.0245, 1.17 - y * 0.0245, y, y + 0.14, 12, 0, true);
  schoorsteen(k, -23.8, 33.5, 0.8, 0.8, 9.6, 12.6, [STEEN, MAT.baksteen]);
}

/** Lage heggen op het plein en bij de parkeerplaatsen: [u0, v0, u1, v1]. */
const HEGGEN = [[55, 20.4, 61, 20.4], [59.4, 23.4, 63, 23.4], [64, 23.4, 68, 23.4], [51.8, 26, 60.8, 26], [64, 19.8, 70.6, 19.8], [40, 49.4, 46.2, 49.4], [41, 52.4, 46.6, 52.4], [57.4, 53.4, 64.2, 53.4], [60, 60.9, 68.8, 60.9], [56, 63.1, 77, 63.1], [30.4, 61.4, 33.6, 61.4], [31.4, 64.4, 39.8, 64.4], [34.4, 67, 41.2, 67], [46.8, 64.6, 51.8, 64.6], [45.8, 67, 51, 67], [26, 72.7, 45, 72.7], [26.5, 73.6, 26.5, 77.8], [45.6, 72.6, 45.6, 77.6], [32, 86, 41.4, 86], [48, 86, 53.6, 86], [12, 72.2, 20.4, 72.2], [20.5, 73, 20.5, 78], [35.2, 57, 38, 57], [100, 0, 112, 0], [100, 12, 112, 12], [102, 30, 114, 30]];
/** Struiken langs die lijnen, in kaartmeters. */
/** Een paar losse heesters aan de koppen van de heggen. */
export const heesters = (): [number, number][] => HEGGEN.filter((_, i) => i % 3 === 0).map(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b) || 1, p = opKaart(c + ((c - a) / l) * 0.7, d + ((d - b) / l) * 0.7); return [p[0], p[1]]; });
/** Geschoren heg met een bolle bovenkant, in stukken van ongeveer twee meter. */
function heg(k: Bouwer, u0: number, v0: number, u1: number, v1: number, zaad: number) {
  const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / 2)), tx = (u1 - u0) / l, ty = (v1 - v0) / l, D: [number, number][] = [[-0.4, 0], [-0.42, 0.7], [-0.28, 0.98], [0.28, 0.98], [0.42, 0.7], [0.4, 0]];
  const p = (i: number, j: number): P => { const s = (l * i) / n, h = 0.94 + 0.12 * Math.sin(zaad * 3.7 + i * 2.3), b = 0.96 + 0.1 * Math.sin(zaad * 1.9 + i * 1.7); return [u0 + tx * s - ty * D[j][0] * b, D[j][1] * h, v0 + ty * s + tx * D[j][0] * b]; };
  k.verf([72, 92, 48], HAAG); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) naar(k, [(p(i, j)[0] + p(i + 1, j)[0]) / 2 - ty * D[j][0] * 9 - ty * D[j + 1][0] * 9, D[j][1] + D[j + 1][1] > 1.8 ? 30 : D[j][1] + 0.5, (p(i, j)[2] + p(i + 1, j)[2]) / 2 + tx * D[j][0] * 9 + tx * D[j + 1][0] * 9], p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)); for (const [i, s] of [[0, -1], [n, 1]]) naar(k, [u0 + tx * (l * i / n + s * 9), 0.5, v0 + ty * (l * i / n + s * 9)], ...D.map((_, j) => p(i, j)));
}

export function plein(k: Bouwer, los: Bouwer) {
  vrij(k); HEGGEN.forEach(([a, b, c, d], i) => heg(k, a, b, c, d, i)); k.zet();
  // de zilveren kubus met ronde gaten, die op zijn punt staat
  { const c = opKaart(69.8, 52.9), h = 1.35, n = 16, Z: Kleur = [214, 218, 220]; k.zet(c[0], 1.72, -c[1], 0.7);
    const kant = (as: 0 | 1 | 2, s: number, r: number) => { const o = (x: number, y: number, z: number): P => { const q = [x, y, z], a: P = as === 0 ? [q[2] * s, q[0] * s, q[1]] : as === 1 ? [q[1], q[2] * s, q[0] * s] : [q[0] * s, q[1], q[2] * s], co = Math.cos(0.62), si = Math.sin(0.62), X = a[0] * co - a[1] * si, Y = a[0] * si + a[1] * co; return [X, Y * Math.cos(0.42) - a[2] * Math.sin(0.42), Y * Math.sin(0.42) + a[2] * Math.cos(0.42)]; };
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, R = (t: number) => h / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); k.verf(Z, MAT.glans).vlak(o(Math.cos(a) * r, Math.sin(a) * r, h), o(Math.cos(a) * R(a), Math.sin(a) * R(a), h), o(Math.cos(b) * R(b), Math.sin(b) * R(b), h), o(Math.cos(b) * r, Math.sin(b) * r, h)).verf([150, 158, 164], MAT.glans).vlak(o(Math.cos(b) * r, Math.sin(b) * r, h), o(Math.cos(b) * r * 0.8, Math.sin(b) * r * 0.8, h * 0.6), o(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, h * 0.6), o(Math.cos(a) * r, Math.sin(a) * r, h)); } k.verf([52, 58, 64]); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; k.drie(o(0, 0, h * 0.6), o(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, h * 0.6), o(Math.cos(b) * r * 0.8, Math.sin(b) * r * 0.8, h * 0.6)); } };
    kant(0, 1, 0.82); kant(0, -1, 0.5); kant(1, 1, 0.62); kant(1, -1, 0.7); kant(2, 1, 0.74); kant(2, -1, 0.86); }
  // hoge masten met vier schijnwerpers
  for (const [u, v] of [[47.4, 50], [61.3, 26.3], [53, 73], [76, 56], [27, 58.8]]) { vrij(k).verf([84, 88, 92], MAT.glans).ring(u, v, 0.11, 0.06, 0, 10.4, 8, 0, true).staaf([u - 0.75, 10.35, v], [u + 0.75, 10.35, v], 0.045, 5).staaf([u, 10.35, v - 0.6], [u, 10.35, v + 0.6], 0.045, 5); for (const [a, b] of [[-0.75, 0], [0.75, 0], [0, -0.6], [0, 0.6]]) k.verf([60, 64, 68], MAT.glans).blok(u + a - 0.2, 10.38, v + b - 0.16, u + a + 0.2, 10.68, v + b + 0.16, 'o').verf([255, 232, 194], MAT.lamp).vlak([u + a - 0.17, 10.37, v + b - 0.13], [u + a + 0.17, 10.37, v + b - 0.13], [u + a + 0.17, 10.37, v + b + 0.13], [u + a - 0.17, 10.37, v + b + 0.13]); }
  // de donkere beugels waar je je fiets aan zet
  vrij(k).verf([62, 60, 62], MAT.glans); for (let i = 0; i < 8; i++) { const u = 60.2 + i * 0.92; k.blok(u - 0.05, 0, 56.1, u + 0.05, 0.95, 56.2, 'b').blok(u - 0.05, 0, 57.7, u + 0.05, 0.95, 57.8, 'b').blok(u - 0.05, 0.95, 56.1, u + 0.05, 1.05, 57.8); }
  vrij(los).verf([190, 194, 198], MAT.glans); for (const [u0, u1, v] of [[34.4, 43, 61.6], [26.6, 44.4, 71]]) for (let u = u0; u < u1; u += 0.62) { los.staaf([u, 0, v - 0.75], [u + 0.1, 0.52, v - 0.35], 0.022, 4).staaf([u + 0.1, 0.52, v - 0.35], [u + 0.14, 0.04, v + 0.05], 0.022, 4).staaf([u + 0.14, 0.04, v + 0.05], [u + 0.14, 0.04, v + 0.75], 0.022, 4); if (u + 0.62 >= u1) los.blok(u0, 0, v - 0.02, u1, 0.05, v + 0.02); }
  // picknicktafel, bankjes, een rijtje afvalcontainers en de brievenbus-achtige lichtzuiltjes
  for (const [u, v] of [[78.6, 13], [66.4, 17.8]]) { vrij(k).verf([176, 134, 88]).blok(u - 0.9, 0.72, v - 0.38, u + 0.9, 0.78, v + 0.38).blok(u - 0.9, 0.42, v - 0.8, u + 0.9, 0.47, v - 0.55).blok(u - 0.9, 0.42, v + 0.55, u + 0.9, 0.47, v + 0.8); for (const s of [-0.65, 0.65]) k.staaf([u + s, 0, v - 0.75], [u + s, 0.72, v - 0.15], 0.045, 4).staaf([u + s, 0, v + 0.75], [u + s, 0.72, v + 0.15], 0.045, 4); }
  for (const u of [47.2, 49.2, 51.2]) k.verf([226, 228, 226], MAT.glans).blok(u - 0.45, 0, 72.9, u + 0.45, 1.15, 73.8).verf([70, 74, 78], MAT.glans).ring(u, 73.35, 0.34, 0.3, 1.15, 1.42, 10).schijf(u, 1.42, 73.35, 0.3, 10); k.verf(HARDSTEEN, MAT.steen).blok(51.2, 0.1, 36, 51.7, 0.55, 39.4); for (const [u, v] of [[55, 27.2], [64, 21.8], [58, 50.4]]) k.verf([70, 72, 74]).blok(u - 0.08, 0, v - 0.08, u + 0.08, 0.95, v + 0.08).verf([255, 226, 180], MAT.lamp).blok(u - 0.085, 0.72, v - 0.085, u + 0.085, 0.86, v + 0.085, 'ob');
  k.verf(LOOD).zet(); void WIT; void los.zet();
}
