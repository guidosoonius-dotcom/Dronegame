// De Chocoladefabriek aan Klein Amerika: alle maten van het gebouw en van de bibliotheek die erin zit. Vormen, licht, botsingen en de route rekenen hier allemaal mee.
// De buitenkant komt uit de 3DBAG, de hoogtekaart en foto's; de grote trap, de stalen trap, de leeshoek en het dakterras staan waar ze echt staan. Eén ding is ruimer dan in het echt: een drone past erdoor.
import type { Bouwer } from './bouwer';

/** Het gebouw heeft zijn eigen richting: u loopt van de voorgevel naar achter (oost), v langs de gevel naar het noorden. */
export const HOEK = 0.1363, OORSPRONG: readonly [number, number] = [449.38, 36.74];
const C = Math.cos(HOEK), S = Math.sin(HOEK);
export const kaart = (u: number, v: number): [number, number] => [OORSPRONG[0] + u * C - v * S, OORSPRONG[1] + u * S + v * C];
export const terug = (x: number, y: number): [number, number] => { const dx = x - OORSPRONG[0], dy = y - OORSPRONG[1]; return [dx * C + dy * S, -dx * S + dy * C]; };
/** Hierna tekent `b` in de maten van het gebouw: x is u, y is de hoogte en z is min v. */
export const huis = (b: Bouwer) => b.zet(OORSPRONG[0], 0, -OORSPRONG[1], HOEK);

/** Om de 4,7 meter staat een spant; vak 0 is het noordelijkste. In elk vak zit een raam, behalve waar de kern zit. */
export const RASTER = 4.7, NOORDSPANT = 56.8, spant = (i: number) => NOORDSPANT - RASTER * i;
export const RAAM = { van: 0.26, tot: 0.31 } as const; // zoveel blijft er in een vak ten zuiden en ten noorden van het raam over
export const vakraam = (i: number): [number, number] => [spant(i + 1) + RAAM.van, spant(i) - RAAM.tot];

/** Vloer, onderkant van het plafond en onderkant van de balken per verdieping, en hoe hoog de ramen zitten. */
export const VLOER = [0, 4.45, 8.85] as const, PLAFOND = [4.18, 8.58, 12.86] as const, BALK = [3.72, 8.12, 12.36] as const;
export const RUIT = [[0.1, 3.6], [5.4, 8.13], [9.79, 12.04]] as const;
/** Buitenmaten: het hoofdblok van drie lagen, de strook van twee lagen eromheen, en het dak. */
export const BLOK = { u0: 0, u1: 18.6, v0: 4.9, v1: 57.1, dak: 13.1, rand: 13.5 } as const, STROOK = { u1: 23.25, v0: 0, v1: 63.4, west: 0.96, dak: 9.1, rand: 9.32 } as const;
export const MUUR = 0.35;
/** De gesloten kern aan de voorkant, met de lift en het trappenhuis. */
export const KERN = { u: 4.9, v0: 28.6, v1: 42.7 } as const;
/** Waar je naar binnen gaat: het middelste vak, onder het bord. De schuifdeuren staan helemaal open. */
export const POORT = { v0: vakraam(1)[0] + 0.12, v1: vakraam(1)[1] - 0.12, hoog: 3.6 } as const;
/** De open ruimte boven de grote trap. Aan de oostkant loopt nog een smal pad langs de ramen. */
export const VIDE = { u0: 14.2, u1: 20.9, v0: 33.3, v1: 47.4 } as const;
/** De grote houten trap waar je ook op kunt zitten: van de voet in het noorden naar de eerste verdieping. */
export const TRIBUNE = { u0: 14.5, u1: 20.6, voet: 45.6, top: 33.5, treden: 10 } as const;
export const tribune = (v: number) => (VLOER[1] * Math.min(1, Math.max(0, (TRIBUNE.voet - v) / (TRIBUNE.voet - TRIBUNE.top))));
/** De opening naar de tweede verdieping, met de stalen trap erin. */
export const GAT = { u0: 5.5, u1: 14.2, v0: 28.6, v1: 42.7 } as const;
export const STAALTRAP = { west: [11.35, 12.6], oost: [12.72, 13.97], voet: 42.3, bordes: 37.6 } as const;
/** De leeshoek met de grote stoelen, op lage houten vlonders. */
export const VLONDERS = [{ u0: 10, u1: 13.7, v0: 32.6, v1: 36.6 }, { u0: 10, u1: 13.7, v0: 28.2, v1: 31.7 }] as const;
/** De vouwdeuren naar het dakterras, en het hek dat daar voor de drones openstaat. */
export const DEUREN = { u0: 2.3, u1: 10.7, hoog: 12.34 } as const, TERRAS = { vloer: 9.1, v0: 57.1, v1: 63.4, u0: 0.96, u1: 23.25, dicht: 16.4 } as const, HEK = { v0: 57.55, v1: 61.55 } as const;
/** De witte betonnen balken boven het terras: waar ze liggen, en de onder- en bovenkant. */
export const PERGOLA = { u: [1.14, 4.9, 9.5], dik: 0.36, onder: 12.46, top: 12.94 } as const;
/** Kolommen (u, v) per verdieping. */
export const KOLOMMEN: readonly (readonly [number, number])[][] = [0, 1, 2].map(l => [5.2, 13.4].flatMap(u => Array.from({ length: 11 }, (_, i): readonly [number, number] => [u, spant(i)]).filter(([u, v]) => (l < 2 || (v < 56 && v > 6)) && !(u < 6 && v > KERN.v0 - 1 && v < KERN.v1 + 1) && (l > 0 || v > KERN.v0 - 1))));

/** Boven de leesplekken hangt een bordje dat je hier niet mag vliegen: de onderkant, met de voorkant naar de trap. */
export const STIL = { u: 18.4, v: 20.4, h: VLOER[1] + 1.75 } as const;

/** Zo loopt de vlieglijn door het gebouw: u, v en hoogte. De bochten binnen zijn ronder dan een looproute, want met je drone haal je geen haakse hoek. */
const boog = (u: number, v: number, r: number, van: number, tot: number, n: number, h0: number, h1 = h0): [number, number, number][] => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = van + (tot - van) * t; return [u + r * Math.cos(a), v + r * Math.sin(a), h0 + (h1 - h0) * t]; });
const H = Math.PI / 2;
export const LIJN: [u: number, v: number, h: number][] = [
  [-9, 49.76, 2.1], [-3, 49.76, 1.9], [3, 49.76, 1.8], [7.5, 49.76, 1.8], ...boog(11.5, 43.75, 6, H, 0, 5, 1.8, 2.5), [17.5, 39.2, 4.1], [17.5, 34.4, 5.85], [17.5, 30.4, 6.25],
  ...boog(12.5, 26.2, 5, 0, -Math.PI, 7, 6.25), [7.5, 29.2, 6.6], [7.5, 34, 8.5], [7.5, 38.8, 10.3], [7.5, 43.4, 10.62], [7.5, 48.6, 10.62], ...boog(0.5, 52.6, 7, 0, H, 5, 10.62, 10.94), [-5, 59.6, 11.1],
];

/** Waar je bent: 0 buiten, 1 op de begane grond of boven de grote trap, 2 op de eerste en 3 op de tweede verdieping. */
export function waar(x: number, y: number, h: number): 0 | 1 | 2 | 3 {
  const [u, v] = terug(x, y); if (u < 0.2 || h > BLOK.dak) return 0;
  if (h < STROOK.dak) { if (u > STROOK.u1 - 0.2 || v < 0.2 || v > STROOK.v1 - 0.2) return 0; if (h < VLOER[1] + 0.02) return 1; if (h < VLOER[2] - 0.15) return 2; }
  return u < BLOK.u1 - 0.2 && v > BLOK.v0 + 0.2 && v < BLOK.v1 - 0.1 ? 3 : 0;
}
