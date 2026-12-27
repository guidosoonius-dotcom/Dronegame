// De rondjes waar het verkeer in Waddinxveen over rijdt, en waar het stopt: bij de stoplichten aan de voet van de hefbrug, voor de slagbomen, voor de overweg en in de mond van de Oranjelaan. Zuivere rekenkunde, los van three.js.
import type { Lijn } from '../../stad/leven';
import { maakBaan, type Baan } from '../../stad/rijden';
import { brugwegOp } from './brugweg';
import verkeer from './data/verkeer.json';
import { opBrug } from './hefbrug';
import { HOOG, opHelling } from './helling';
import { hoogte } from './laagte';
import { opOverweg } from './spoor';

/** Zover loopt de kaart. Daarbuiten keert iedereen om en zie je niemand. */
export const RAND = 797;
const buiten = (x: number, y: number) => Math.max(Math.abs(x), Math.abs(y)) > RAND;
/** Hoe hoog de weg ligt: vlak, behalve op de hellingen, het brugdek en de bult van de overweg, en laag achter het Gouweplein. */
export function wegHoogte(x: number, y: number): number { const [u, z] = opBrug(x, y); if (Math.abs(u) < 26.2 && Math.abs(z) < 8.6) return HOOG; return Math.max(opHelling(x, y), opOverweg(x, y)) + (opBrugweg(x, y) ? 0.03 : 0) + hoogte(x, y); }
/** Rijd je hier op de smalle Brugweg? */
export const opBrugweg = (x: number, y: number) => x > 262 && Math.abs(y - brugwegOp(x)[1]) < 4.5;

/** Hoe hard je er mag, in meters per seconde: dertig op de Brugweg en in het dorp, vijftig op de doorgaande weg. */
const mag = (i: number, x: number, y: number) => (opBrugweg(x, y) ? 8.4 : i === 5 && x > -450 ? 8.3 : i === 4 && y > 231 ? 8 : Math.abs(opBrug(x, y)[0]) < 60 && Math.abs(opBrug(x, y)[1]) < 9 ? 10.5 : i === 1 ? 13.4 : 11.6);
/** Auto's: 0 Brugweg en Kerkweg-Oost, 1 de Henegouwerweg rechtdoor, 2 uit het noorden de brug op en terug, 3 uit het zuiden de Brugweg op en terug, 4 Oranjelaan en Noordkade, 5 van de overweg naar het Raadhuisplein, 6 de Oude Dreef onder het spoor door, 7 de trekker op de Brugweg (tools/waddinxveen/verkeer.py). */
export const BANEN: Baan[] = verkeer.lijnen.map((l, i) => {
  const b = maakBaan(l, 0, i === 7 ? 2 : 4, wegHoogte); for (let j = 0; j < b.n; j++) b.mag[j] = Math.min(b.mag[j], mag(i, b.x[j], -b.z[j])); for (let k = 0; k < 2; k++) for (let j = b.n - 1; j >= 0; j--) b.mag[j] = Math.min(b.mag[j], Math.sqrt(b.mag[(j + 1) % b.n] ** 2 + 3.4 * b.stap)); return b;
});
/** Fietsers: 0 van de Brugweg over de brug naar de rotonde en terug, 1 langs de Henegouwerweg. */
export const FIETSBANEN: Baan[] = verkeer.fiets.map(l => { const b = maakBaan(l, 0, 2, wegHoogte); for (let j = 0; j < b.n; j++) if (buiten(b.x[j], -b.z[j])) b.h[j] = -60; return b; });
/** Dezelfde lijnen, zoals src/stad/leven.ts ze gebruikt. */
export const FIETSLIJNEN: Lijn[] = FIETSBANEN.map(b => ({ p: Float32Array.from({ length: b.n * 2 }, (_, i) => (i % 2 ? b.z : b.x)[i >> 1]), stap: b.stap, lang: b.lang, h: b.h }));
/** En die van de trekker, voor wie erop zit. */
export const TREKKERLIJN: Lijn = { p: Float32Array.from({ length: BANEN[7].n * 2 }, (_, i) => (i % 2 ? BANEN[7].z : BANEN[7].x)[i >> 1]), stap: BANEN[7].stap, lang: BANEN[7].lang, h: BANEN[7].h };
/** Het punt van een rondje dat het dichtst bij een plek op de kaart ligt, in meters vanaf het begin. */
export function dichtst(b: Baan, x: number, y: number) { let m = 1e9, s = 0; for (let i = 0; i < b.n; i++) { const d = (b.x[i] - x) ** 2 + (b.z[i] + y) ** 2; if (d < m) { m = d; s = i * b.stap; } } return s; }

/** De richtingen op het kruispunt. Auto's: 0 naar het zuiden, 1 naar het noorden, 2 uit het noorden rechtsaf de brug op, 3 van de brug af, 4 uit de Brugweg, 5 uit het zuiden rechtsaf de Brugweg in. Fietsers: 6 langs de Henegouwerweg, 7 naar de brug, 8 van de brug. */
export const RICHTINGEN = 9;
/** Wie niet samen groen mag hebben. */
const BOTST = [[0, 3], [0, 4], [0, 7], [0, 8], [1, 3], [1, 4], [1, 7], [1, 8], [2, 4], [2, 7], [3, 4], [3, 5], [3, 6], [3, 7], [4, 6], [4, 8], [5, 6], [5, 8], [6, 7], [6, 8]] as const;
export const MET: readonly (readonly number[])[] = Array.from({ length: RICHTINGEN }, (_, i) => BOTST.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])));
/** De drie blokken van de regeling: wie er groen krijgt, en hoe lang. Fietsers krijgen alleen in het begin groen, dan zijn ze op tijd over. */
export const BLOKKEN: { wie: number[]; duur: number }[] = [{ wie: [0, 1, 2, 6], duur: 14 }, { wie: [3, 2, 8], duur: 9 }, { wie: [4, 5, 7], duur: 9 }];

/** Zoveel meter na de stopstreep ben je het kruispunt weer af, per richting. Pas dan mag wie er dwars op rijdt. */
export const KRUIS = [44, 42, 26, 36, 35, 32, 38, 32, 30];

/** Een plek waar je soms moet wachten. `sein`: een richting op het kruispunt, `brug`: een van de twee slagbomen waar je op de brug aankomt (0 west, 3 oost), `overweg`, of `voorrang` (zie VOORRANG). */
export interface Halte { s: number; soort: 'sein' | 'brug' | 'overweg' | 'voorrang'; nr: number }
type Plek = [baan: number, soort: Halte['soort'], nr: number, x: number, y: number];
const AUTO: Plek[] = [
  [1, 'sein', 0, 239.6, 187.2], [1, 'sein', 1, 229.4, 144.5], [2, 'sein', 2, 236.2, 187.2], [0, 'sein', 3, 223.4, 163.6], [2, 'sein', 3, 223.4, 163.6], [0, 'sein', 4, 250.6, 166.2], [3, 'sein', 4, 250.6, 166.2], [3, 'sein', 5, 232.4, 143.9],
  [0, 'brug', 0, 170.6, 173.4], [2, 'brug', 0, 170.6, 173.4], [5, 'overweg', 0, -481.2, 343.2], [5, 'overweg', 1, -460.4, 340.9], [4, 'voorrang', 0, -16.6, 234.5], [4, 'voorrang', 1, -19.8, 223.2], [7, 'voorrang', 2, 369.6, 170.4], [7, 'voorrang', 3, 371, 164.4],
];
const FIETS: Plek[] = [[0, 'sein', 7, 253.6, 168.1], [0, 'sein', 8, 226.7, 153.4], [0, 'brug', 0, 170.2, 170.6], [1, 'sein', 6, 238.5, 146.3], [1, 'sein', 6, 249.9, 182.6]];
const per = (b: Baan[], l: Plek[]): Halte[][] => b.map((baan, i) => l.filter(p => p[0] === i).map(([, soort, nr, x, y]) => ({ s: dichtst(baan, x, y), soort, nr })));
export const HALTES = per(BANEN, AUTO), FIETSHALTES = per(FIETSBANEN, FIETS);

/** Op wie je let voordat je oprijdt: een punt op een ander rondje, met hoeveel meter ervoor en erna er vrij moet zijn. 0 de Oranjelaan uit, 1 de Oranjelaan in, 2 de trekker de keerplek op, 3 en er weer af. */
export interface Let { fiets: boolean; baan: number; s: number; voor: number; na: number }
const let_ = (fiets: boolean, banen: number[], x: number, y: number, voor: number, na: number): Let[] => banen.map(baan => ({ fiets, baan, s: dichtst((fiets ? FIETSBANEN : BANEN)[baan], x, y), voor, na }));
export const VOORRANG: Let[][] = [
  [...let_(false, [0, 2], -21.2, 226.4, 44, 8), ...let_(true, [0], -17.8, 231.4, 17, 4)],
  [...let_(false, [0, 2], -17.3, 225.5, 46, 6), ...let_(true, [0], -14.9, 230.5, 24, 4)],
  [...let_(false, [0, 3], 362.8, 167.4, 54, 8), ...let_(true, [0], 362.4, 166.3, 26, 5)],
  [...let_(false, [0, 3], 374.5, 167.3, 48, 10), ...let_(true, [0], 374.5, 166.6, 22, 7)],
];

/** Wie de brug op gaat, in meters op zijn rondje: de lijn waar je niet meer terug kunt, dan voorbij de eerste boom, van het val af, en voorbij de laatste boom. `in_` en `uit`: het nummer van die bomen. */
export interface Over { lijn: number; na: number; val: number; weg: number; in_: number; uit: number }
const over = (b: Baan, sein: [number, number], fiets: boolean): Over[] => {
  const bij = (u: number, oost: boolean) => { let uit = 0, best = 1e9; for (let i = 0; i < b.n; i++) { const [a, z] = opBrug(b.x[i], -b.z[i]); if (Math.abs(z) > (fiets ? 8 : 6) || z > 0 !== oost) continue; const d = Math.abs(a - u); if (d < best) { best = d; uit = i * b.stap; } } return uit; };
  return [{ lijn: bij(-28.7, true), na: bij(-26, true), val: bij(14.9, true), weg: bij(27.8, true), in_: 0, uit: 2 }, { lijn: dichtst(b, ...sein), na: bij(25.4, false), val: bij(-14.9, false), weg: bij(-28.4, false), in_: 3, uit: 1 }];
};
export const OVER: Record<'auto' | 'fiets', (Over[] | undefined)[]> = { auto: [over(BANEN[0], [250.6, 166.2], false), undefined, over(BANEN[2], [236.2, 187.2], false)], fiets: [over(FIETSBANEN[0], [253.6, 168.1], true)] };
