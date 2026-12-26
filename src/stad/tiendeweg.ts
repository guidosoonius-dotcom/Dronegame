// De Lange Tiendeweg, op weg naar de Chocoladefabriek. De Doelen is naar oude gevelfoto's van de Rijksdienst: zeven assen donkere baksteen, een poort links, en een gebeeldhouwde deur die net naast het midden zit.
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { dubbel, GOUD, kozijn, type Muur, om, opGevel, type P, plak, type Punt, rol, schild, STAD, WIT } from './gevelhulp';
import type { Gat } from './landmarks';
import { wand } from './landmarks';
import { kamer, kroon, verdiepingen } from './marktpanden';

const HARD: Kleur = [122, 124, 124], NATUUR: Kleur = [206, 198, 180];
const vakje = (x: number, b: number, onder: number, top: number, boog = 0): Gat => ({ x, b, onder, top, boog, rond: boog > 0, kruis: false, leeg: true });
export const DOELEN: [Punt, Punt] = [[300.42, 70.82], [316.62, 83.02]];

export function doelen(k: Bouwer) {
  const w = opGevel(k, ...DOELEN), B: Muur = [[104, 80, 70], MAT.baksteen], X = Array.from({ length: 7 }, (_, i) => 1.62 + ((w - 3.24) * i) / 6), H: Kleur = [34, 42, 40], P0 = 0.55;
  const poort = vakje(X[0], 2.3, 0.05, 3.95, 0.85), deur = vakje(X[4], 1.5, 0.42, 4.55), onder = [1, 2, 3, 5, 6].map(i => vakje(X[i], 1.24, 0.78, 3.95));
  wand(k, 0, w, 0, 4.85, [poort, deur, ...onder], B, 0.2); for (const g of onder) { kamer(k, g, -0.195); kozijn(k, g, -0.19, WIT, 2, [-0.6, 0.3]); k.verf(HARD, MAT.steen).blok(g.x - 0.78, g.onder - 0.16, 0, g.x + 0.78, g.onder, 0.14, 'a'); }
  verdiepingen(k, w, 4.85, 13.1, B, [{ x: X, b: 1.24, y: 5.6, h: 2.85, kol: 2, rij: [-0.6, 0.3] }, { x: X, b: 1.24, y: 9.95, h: 2.15, kol: 2, rij: [-0.55] }], 0.2); k.verf(HARD, MAT.steen); for (const x of X) for (const y of [5.6, 9.95]) k.blok(x - 0.78, y - 0.16, 0, x + 0.78, y, 0.14, 'a');
  for (const [a, b] of [[0, X[0] - 1.3], [X[0] + 1.3, X[4] - 1.2], [X[4] + 1.2, w]]) k.blok(a, 0, 0, b, P0, 0.08, 'ao'); // hardstenen plint
  kroon(k, w, 14.66, 1.56, [214, 206, 188], X.slice(0, 6).map((x, i) => (x + X[i + 1]) / 2).concat([0.34, w - 0.34]), [226, 218, 200], 0.62);
  { // de koetspoort: twee donkere deuren met een waaier erboven
    const g = poort, l = g.x - 1.15, r = g.x + 1.15, y = 2.95; kamer(k, { ...g, onder: y }, -0.19); k.verf(H).blok(l, 0.05, -0.2, r, y + 0.1, -0.14, 'alr'); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 1], [1.15, 2.75]]) k.verf([46, 56, 52]).blok(g.x + s * 0.56 - 0.42, a, -0.14, g.x + s * 0.56 + 0.42, b, -0.1, 'ao'); k.verf(H).vlak([g.x - 0.02, 0.05, -0.095], [g.x + 0.02, 0.05, -0.095], [g.x + 0.02, y, -0.095], [g.x - 0.02, y, -0.095]);
    k.verf(WIT); for (const a of [0.18, 0.34, 0.5, 0.66, 0.82]) k.staaf([g.x, y + 0.1, -0.15], [g.x + Math.cos(a * Math.PI) * 1.05, y + 0.1 + Math.sin(a * Math.PI) * 0.84, -0.15], 0.022, 3); k.verf(NATUUR, MAT.steen); om(k, g, 0.16, 0.05, false, true); for (const s of [-1, 1]) k.verf(HARD, MAT.steen).blok(g.x + s * 1.3 - 0.13, 0, 0, g.x + s * 1.3 + 0.13, 0.7, 0.22, 'ao');
  }
  { // de voordeur: pilasters met verdiepte velden, en in het bovenlicht gesneden hout met het wapen van de stad
    const c = X[4], z = -0.18; k.verf([30, 38, 36]).vlak([c - 0.75, 0.42, z], [c + 0.75, 0.42, z], [c + 0.75, 2.85, z], [c - 0.75, 2.85, z]).verf([44, 54, 50]); for (const s of [-1, 1]) for (const [a, b] of [[0.62, 1.3], [1.45, 2.65]]) k.blok(c + s * 0.36 - 0.25, a, z, c + s * 0.36 + 0.25, b, z + 0.04, 'ao'); k.verf(GOUD, MAT.glans).blok(c + 0.05, 1.42, z, c + 0.13, 1.5, z + 0.1, 'a');
    k.verf([40, 44, 48], MAT.glans).vlak([c - 0.75, 2.95, z], [c + 0.75, 2.95, z], [c + 0.75, 4.55, z], [c - 0.75, 4.55, z]).verf(WIT).blok(c - 0.75, 2.85, z, c + 0.75, 2.98, 0, 'alr'); schild(k, c, 3.78, z + 0.08, 0.62, STAD, true, WIT); for (const s of [-1, 1]) { rol(k, c + s * 0.5, 3.26, 0.15, WIT, z + 0.02, z + 0.1); rol(k, c + s * 0.54, 4.2, 0.12, WIT, z + 0.02, z + 0.1); k.verf(WIT).staaf([c + s * 0.55, 3.32, z + 0.06], [c + s * 0.6, 4.12, z + 0.06], 0.035, 4).staaf([c + s * 0.12, 3.08, z + 0.06], [c + s * 0.46, 3.2, z + 0.06], 0.03, 4); }
    for (const s of [-1, 1]) { const x = c + s * 0.98; k.verf(NATUUR, MAT.steen).blok(x - 0.22, 0.42, 0, x + 0.22, 4.62, 0.17, 'ab').blok(x - 0.27, 0, 0, x + 0.27, 0.62, 0.24, 'ao').blok(x - 0.26, 4.36, 0, x + 0.26, 4.62, 0.25, 'ab').verf([186, 178, 160], MAT.steen).vlak([x - 0.13, 0.85, 0.172], [x + 0.13, 0.85, 0.172], [x + 0.13, 4.15, 0.172], [x - 0.13, 4.15, 0.172]); }
    k.verf(NATUUR, MAT.steen).blok(c - 1.26, 4.62, 0, c + 1.26, 4.86, 0.22, 'a').blok(c - 1.4, 4.86, 0, c + 1.4, 5, 0.36, 'a'); plak(k, dubbel(c, [[0.5, 5], [0.42, 5.16], [0.2, 5.24], [0, 5.34]]), 0, 0.16, [c, 5.1]); k.verf(HARD, MAT.steen).blok(c - 1.05, 0, 0, c + 1.05, 0.2, 0.72, 'ao').blok(c - 0.92, 0.2, 0, c + 0.92, 0.42, 0.4, 'ao');
  }
  const q = (x: number, y: number, z: number): P => [x, y, z]; k.verf(...B).vlak(q(w, 0, 0), q(w, 0, -0.9), q(w, 14.4, -0.9), q(w, 14.4, 0)).vlak(q(0, 0, -0.9), q(0, 0, 0), q(0, 14.4, 0), q(0, 14.4, -0.9));
}
