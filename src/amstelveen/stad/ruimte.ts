// De maten van de parkeergarage en het grote atrium van Langerhuize, nagebouwd naar foto's van binnen. De vormen, het licht, de botsingen en de route rekenen er allemaal mee.
// Alles in meters oost, noord en hoog. De plattegrond zelf is bedacht: van de garage bestaan geen openbare tekeningen.
import type { P2 } from './schil';

/** De ingang in de voormuur van het voorplein, van west naar oost. */
export const INGANG = { van: [-60.5, 1.65] as P2, knik: [[-58, 1], [-42, -4]] as P2[], tot: [-38, -5.13] as P2, hoog: 2.36 };

/** De garage. Onder het voorplein (`voor`) hangt het plafond laag, onder de daktuin is het hoger en liggen er balken. */
export const GARAGE = {
  west: -76, oost: 49, noord: 59.3, oostVoor: -14.5, zuidOost: 27, atrium: 20, voorAtrium: 43.2,
  hoogVoor: INGANG.hoog, hoog: 3.3, balk: 2.92, lampVoor: 2.27, lamp: 2.99, kolom: 0.25,
  /** De kolommen staan om de acht meter; precies ertussen passen drie parkeervakken. */
  x0: 30.5, stap: 8,
  /** De rijbanen van west naar oost, en die van zuid naar noord: [x, van, tot]. */
  banen: [51, 35, 19, 3], dwars: [[-45.5, -6, 35], [-13.5, 35, 51], [34.5, 43, 51]] as [number, number, number][],
};

/** Het atrium: de begane grond is breed, daarboven loopt een smalle hal omhoog tot het glazen dak. */
export const ATRIUM = {
  vloer: [[22, 5], [44.6, 5], [48.6, 13], [48.6, 41], [20, 41], [20, 10]] as P2[],
  /** Het hart van de hal, de glazen gevels aan weerskanten en waar ze beginnen; daar houden de balkons op. */
  x: 34.5, west: 28.3, oost: 40.7, zuid: 7.6, balkon: 24, noord: 41,
  /** De eerste verdieping, de hoogte van een laag en hoeveel er zijn. */
  laag0: 3.15, laag: 3.55, lagen: 8, dak: 31.55,
  deur: { x0: 31, x1: 38, hoog: 2.9 }, raam: { y0: 28.4, y1: 40, laag: 0.5, hoog: 2.7 },
  lift: { x: 34.5, y: 11.2, r: 1.25, hoog: 9.75 }, bar: { x: 41.6, y: 25.2, r: 3, open: 1.99, half: 0.98 },
  /** De potten met bomen: x, y, straal van de kroon en hoogte. */
  bomen: [[30.3, 37, 1.55, 8.4], [30.2, 31, 1.7, 9.2], [30.4, 25.2, 1.5, 7.8], [38.7, 37, 1.6, 8.9], [38.8, 31.2, 1.5, 8.1]] as [number, number, number, number][],
  /** Het dakluik dat openstaat: x en y van tot. */
  luik: { x0: 31.8, x1: 37.2, y0: 14.2, y1: 24.8 },
};
export const verdieping = (k: number) => ATRIUM.laag0 + ATRIUM.laag * k;

/** Waar de garage in het zuiden ophoudt: de schuine voormuur met de ingang, en verder naar het oosten de muren van het atrium. `zuidmuur` in shaders/binnenlicht.ts rekent met dezelfde getallen. */
export const VOORLIJN = { a: -16.58, b: -0.3013, c: 20, d: -1.73 };
export const zuidmuur = (x: number) => (x < GARAGE.oostVoor ? Math.max(VOORLIJN.a + VOORLIJN.b * x, VOORLIJN.c + VOORLIJN.d * (x + 76)) : x < GARAGE.atrium ? GARAGE.zuidOost : GARAGE.voorAtrium);
/** In welke ruimte je bent: 0 buiten, 1 in de garage, 2 in het atrium (met de doorgang ernaartoe). */
export function waar(x: number, y: number, h: number): 0 | 1 | 2 {
  if (x > ATRIUM.vloer[4][0] && x < 48.7 && y > 4.5 && y < GARAGE.voorAtrium && h < ATRIUM.dak + 0.4) return h < 5.9 || (x > ATRIUM.west - 4 && x < ATRIUM.oost + 4) ? 2 : 0;
  return x > GARAGE.west && x < GARAGE.oost && y < GARAGE.noord && h < 3.35 && y > zuidmuur(x) ? 1 : 0;
}

/** De balustrade van de balkons: een U met de korte kant in het zuiden, van noordwest via zuid naar noordoost. `uit`: zoveel meter naar achteren. */
export function balkonrand(uit = 0): P2[] {
  const { x, west, zuid, balkon } = ATRIUM, p: P2[] = [], half = x - west, smal = half - 1.25, r = 2.6, n = 7, y0 = 12.5, kort = Math.atan2(half - smal, balkon - y0); // eerst de schuine zijde, dan een ronde hoek
  const voeg = (dx: number, y: number, nx: number, ny: number) => p.push([dx + nx * uit, y + ny * uit]);
  voeg(-half, balkon, -Math.cos(kort), 0); voeg(-half + (half - smal) * 0.5, (balkon + y0) / 2, -Math.cos(kort), -Math.sin(kort)); const cx = -smal + r * 0.985, cy = zuid + r; for (let i = 0; i <= n; i++) { const a = Math.PI + kort + ((Math.PI / 2 - kort) * i) / n; voeg(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)); }
  const links = p.map(([dx, y]): P2 => [x + dx, y]), rechts = [...p].reverse().map(([dx, y]): P2 => [x - dx, y]); return [...links, ...rechts];
}
/** De omtrek van het gat in het dak van de hal, tegen de klok in. */
export const KAPGAT: P2[] = (() => { const { west, oost, noord } = ATRIUM, r = balkonrand(0); return [...r, [oost, noord - 0.4], [west, noord - 0.4]]; })();

/** Waar alles binnen van gemaakt is (src/amstelveen/beeld/shaders/binnen.ts). */
export const BIN = {
  beton: 0, vloer: 1, plafond: 2, balk: 3, kolom: 4, buis: 5, lak: 6, bord: 7, spijl: 8, goot: 9,
  tegel: 10, band: 11, strip: 12, soffiet: 13, gevel: 14, hout: 15, steen: 16, lei: 17, mozaiek: 18, tapijt: 19, spant: 20, lamel: 21, stof: 23, kantoor: 24, aarde: 25, kooi: 26, wit: 27, kooilicht: 28,
} as const;
/** En de soorten glas, die apart worden getekend omdat je erdoorheen kijkt. */
export const GLAS = { hek: 0, lift: 1, kap: 2, raam: 3, noord: 4 } as const;
