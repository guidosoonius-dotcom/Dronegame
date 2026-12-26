// Wat er in de bibliotheek staat, als kale maten: boekenkasten, balies, tafels en lampen. De vormen (biebwerk.ts), de schaduw op de vloer (src/beeld/bieb.ts) en de botsingen hieronder lezen dezelfde lijst.
import type { Bouwer } from './bouwer';
import { BALK, BLOK, DEUREN, GAT, HEK, huis, KERN, KOLOMMEN, PERGOLA, PLAFOND, POORT, STAALTRAP, STROOK, TERRAS, TRIBUNE, tribune, VIDE, VLOER, VLONDERS } from './bieb';

type Vak = readonly [u0: number, u1: number, v0: number, v1: number];
/** Een blok op een verdieping (0, 1 of 2) van zoveel meter hoog. */
export interface Blok { l: 0 | 1 | 2; p: Vak; h: number }
/** `kant`: naar welke kanten de boeken wijzen. De planken liggen 36 cm boven elkaar, de onderste op 12 cm. `vol: 2`: met de omslagen naar voren. */
export interface Kast extends Blok { kant: 'uv' | 'u' | 'v' | 'oost' | 'noord' | 'zuid' | 'west'; vol?: number }

const rijen = (l: 0 | 1 | 2, van: number[], u: [number, number][], h: number, d = 0.62): Kast[] => van.flatMap(v => u.map(([a, b]): Kast => ({ l, p: [a, b, v - d / 2, v + d / 2], h, kant: 'v' })));
export const KASTEN: Kast[] = [
  // begane grond: nieuwe boeken bij de ingang en de jeugdboeken onder de eerste verdieping
  { l: 0, p: [6.1, 12, 45.1, 45.7], h: 1.2, kant: 'v', vol: 2 }, ...[6.4, 9, 11.6].map((u): Kast => ({ l: 0, p: [u - 0.31, u + 0.31, 30.2, 43.6], h: 1.56, kant: 'u' })), { l: 0, p: [5, 23, 28.7, 29.1], h: 2.28, kant: 'noord' }, { l: 0, p: [15.4, 20.4, 62.55, 62.95], h: 2.28, kant: 'zuid', vol: 2 },
  // eerste verdieping: de lange wand voor de kern, en daarvoor en daarachter rijen met een pad in het midden
  { l: 1, p: [4.92, 5.34, 28.9, 42.4], h: 2.28, kant: 'oost' }, ...rijen(1, [50.6, 53.2, 55.8, 58.4], [[0.9, 5.9], [9.1, 12.9]], 1.92), ...rijen(1, [12.9, 10.3, 7.7, 5.1], [[1.2, 9.2], [13, 21.6]], 1.92), { l: 1, p: [9.4, 12.8, 0.45, 0.85], h: 2.28, kant: 'noord' },
];
/** Balies, tafels, containers en kisten waar je tegenaan kunt vliegen. */
export const BLOKKEN = {
  bar: { l: 0, p: [9.2, 14.6, 57.6, 58.5], h: 1.12 }, achterbar: { l: 0, p: [9.2, 14.6, 61.9, 62.9], h: 2.5 }, balie: { l: 0, p: [6.2, 8.6, 53.1, 54.3], h: 1.1 },
  service: { l: 1, p: [9.9, 13.1, 17.4, 18.3], h: 1.1 }, container3: { l: 1, p: [2.4, 8.4, 15.4, 17.8], h: 2.6 }, container4: { l: 1, p: [14.9, 20.9, 15.4, 17.8], h: 2.6 }, stapel1: { l: 1, p: [10.6, 12.9, 45.2, 46.4], h: 0.95 }, stapel2: { l: 1, p: [15.4, 17.6, 49.2, 50.6], h: 0.95 },
  tribune2: { l: 2, p: [13.6, 18.2, 50.6, 55.6], h: 1.35 }, werkbank: { l: 2, p: [17.3, 18.2, 43.4, 49.6], h: 0.94 }, tafel: { l: 2, p: [12.2, 14.8, 45, 46.4], h: 0.92 }, kamer: { l: 2, p: [0.36, 4.7, 43.2, 49.4], h: 2.9 },
} as const satisfies Record<string, Blok>;
/** Tafels met stoelen: verdieping, midden en richting (langs u of langs v). */
export const TAFELS: readonly (readonly [l: 0 | 1 | 2, u: number, v: number, langsV: boolean])[] = [[0, 3.1, 54.4, true], [0, 3.1, 58.6, true], [0, 6.4, 60.6, true], [0, 6.4, 57.2, true], [1, 18.6, 58, false], [1, 18.6, 54.8, false], [2, 2.2, 52.4, true]];
/** De rechte lampen aan het plafond: rijen langs v, om de `stap` meter, met in elk vak een lamp van `lang` meter. */
export const LICHTLIJN = { u0: 2.6, stap: 4.6, lang: 2.1, onder: [3.66, 7.62, 11.9] } as const;
/** Of er op verdieping l bij (u, v) plafond is met ruimte eronder. */
export const plafondvrij = (l: number, u: number, v: number) => !(u < KERN.u + 0.3 && v > KERN.v0 - 0.3 && v < KERN.v1 + 0.5) && (l === 0 ? v > KERN.v0 + 0.5 && !(u > VIDE.u0 - 0.4 && u < VIDE.u1 + 0.4 && v > VIDE.v0 - 0.4 && v < VIDE.v1 + 0.4) : l === 1 ? !(u > GAT.u0 - 0.4 && u < GAT.u1 + 0.4 && v > GAT.v0 - 0.4 && v < GAT.v1 + 0.4) : u < BLOK.u1 - 0.5 && v > 27 && v < BLOK.v1 - 0.6 && !(u > 11 && v > 37.6 && v < 43 && u < 14.4));
/** De grote ronde lampen boven de vide en verderop: u, v, hoogte van de onderkant en straal. */
export const LAMPEN: readonly (readonly [number, number, number, number])[] = [[19.5, 44.6, 7.3, 1.5], [15.3, 42.2, 7.62, 0.8], [19.9, 39.2, 7.72, 0.72], [15.2, 37, 7.82, 0.5], [19.7, 35.4, 7.55, 0.95], [16.4, 24.6, 7.9, 0.8], [11.4, 34.4, 7.9, 0.62], [7.4, 61.2, 7.5, 0.9]];

/** Botsvorm van alles binnen: muren met glas, vloeren met hun openingen, balken, trappen en inrichting. */
export function biebBots(b: Bouwer) {
  huis(b); const plat = (u0: number, u1: number, v0: number, v1: number, h: number) => b.vlak([u0, h, -v0], [u1, h, -v0], [u1, h, -v1], [u0, h, -v1]), langs = (u: number, v0: number, v1: number, h0: number, h1: number) => b.vlak([u, h0, -v0], [u, h0, -v1], [u, h1, -v1], [u, h1, -v0]), dwars = (v: number, u0: number, u1: number, h0: number, h1: number) => b.vlak([u0, h0, -v], [u1, h0, -v], [u1, h1, -v], [u0, h1, -v]);
  const doos = ([u0, u1, v0, v1]: Vak, h0: number, h1: number) => b.blok(u0, h0, -v1, u1, h1, -v0, 'o'), S1 = STROOK.u1, V1 = STROOK.v1;
  // muren en ramen; alleen de ingang en de deuren naar het terras staan open
  langs(0.2, BLOK.v0, POORT.v0, 0, BLOK.dak); langs(0.2, POORT.v1, BLOK.v1, 0, BLOK.dak); langs(0.2, POORT.v0, POORT.v1, POORT.hoog, BLOK.dak); langs(STROOK.west + 0.2, BLOK.v1, V1, 0, STROOK.dak); langs(S1 - 0.2, 0, V1, 0, STROOK.dak); dwars(V1 - 0.2, STROOK.west, S1, 0, STROOK.dak); dwars(0.2, 0, S1, 0, STROOK.dak);
  langs(BLOK.u1 - 0.2, BLOK.v0, BLOK.v1, STROOK.dak, BLOK.dak); dwars(BLOK.v0 + 0.2, 0, BLOK.u1, STROOK.dak, BLOK.dak); const n = BLOK.v1 - 0.15; dwars(n, 0, DEUREN.u0, VLOER[2], BLOK.dak); dwars(n, DEUREN.u1, BLOK.u1, VLOER[2], BLOK.dak); dwars(n, DEUREN.u0, DEUREN.u1, DEUREN.hoog, BLOK.dak); dwars(BLOK.v1, STROOK.west, BLOK.u1, STROOK.dak - 1, STROOK.dak);
  // vloeren: boven en onder, met de opening ertussenuit, en daar een rand met een hek
  const laag = (l: 0 | 1, u: number, g: { u0: number; u1: number; v0: number; v1: number }, v0: number, v1: number) => { for (const h of [BALK[l], VLOER[l + 1]]) { plat(0.2, g.u0, v0, v1, h); plat(g.u1, u, v0, v1, h); plat(g.u0, g.u1, v0, g.v0, h); plat(g.u0, g.u1, g.v1, v1, h); } const hek = VLOER[l + 1] + 1.05; langs(g.u0, g.v0, g.v1, BALK[l], hek); langs(g.u1, g.v0, g.v1, BALK[l], hek); return hek; };
  const h1 = laag(0, S1 - 0.2, VIDE, 0.2, V1 - 0.2), h2 = laag(1, BLOK.u1, GAT, BLOK.v0, BLOK.v1); dwars(VIDE.v1, VIDE.u0, VIDE.u1, BALK[0], h1); dwars(VIDE.v0, VIDE.u0, VIDE.u1, BALK[0], VLOER[1]); dwars(GAT.v0, GAT.u0, GAT.u1, BALK[1], h2); dwars(GAT.v1, GAT.u0, GAT.u1, BALK[1], VLOER[2]); dwars(GAT.v1, STAALTRAP.west[0] - 1.6, GAT.u1, VLOER[2], h2);
  plat(BLOK.u1, S1, 0, V1, PLAFOND[1]); plat(0.2, BLOK.u1, 0, BLOK.v0, PLAFOND[1]); plat(STROOK.west, BLOK.u1, BLOK.v1, V1, PLAFOND[1]); plat(0, BLOK.u1, BLOK.v0, BLOK.v1, BALK[2]);
  // de kern, de kolommen en de achterwanden
  doos([0.36, KERN.u, KERN.v0, KERN.v1], 0, BALK[2]); KOLOMMEN.forEach((rij, l) => { for (const [u, v] of rij) doos([u - 0.2, u + 0.2, v - 0.2, v + 0.2], VLOER[l], BALK[l]); }); dwars(KERN.v0, 0.2, S1, 0, BALK[0]); dwars(26.4, 0.2, BLOK.u1, VLOER[2], BALK[2]);
  // de grote trap en de stalen trap
  const { u0, u1, voet, top } = TRIBUNE; b.vlak([u0, 0, -voet], [u1, 0, -voet], [u1, VLOER[1], -top], [u0, VLOER[1], -top]); for (const u of [u0, u1]) b.vlak([u, 0, -voet], [u, 0, -top], [u, VLOER[1] + 1.05, -top], [u, tribune(voet) + 1.05, -voet]);
  doos([STAALTRAP.west[0], STAALTRAP.oost[1], STAALTRAP.bordes, STAALTRAP.voet], VLOER[1], VLOER[2] + 1);
  for (const q of VLONDERS) doos([q.u0, q.u1, q.v0, q.v1], VLOER[1], VLOER[1] + 1.45); for (const k of [...KASTEN, ...Object.values(BLOKKEN) as Blok[]]) doos(k.p, VLOER[k.l], VLOER[k.l] + k.h); for (const [l, u, v, om] of TAFELS) { const [a, c] = om ? [0.8, 1.25] : [1.25, 0.8]; doos([u - a, u + a, v - c, v + c], VLOER[l], VLOER[l] + 0.86); } for (const [u, v, h, r] of LAMPEN) doos([u - r * 0.9, u + r * 0.9, v - r * 0.9, v + r * 0.9], h, h + 0.2);
  // het dakterras: vloer, hek, balken en het portret
  const T = TERRAS; plat(T.u0, S1, T.v0, T.v1, T.vloer); for (const [a, c] of [[T.v0, HEK.v0], [HEK.v1, T.v1]]) langs(T.u0 + 0.1, a, c, T.vloer - 0.6, T.vloer + 1.12); dwars(T.v1 - 0.12, T.u0, T.dicht, T.vloer, T.vloer + 1.12); langs(T.dicht, T.v0, T.v1, T.vloer, T.vloer + 1.12);
  const d = PERGOLA.dik / 2; for (const u of PERGOLA.u) { doos([u - d, u + d, T.v0, T.v1], PERGOLA.onder, PERGOLA.top); doos([u - d, u + d, T.v1 - 0.4, T.v1], T.vloer, PERGOLA.onder); b.vlak([u - d, PERGOLA.onder, -T.v0], [u + d, PERGOLA.onder, -T.v0], [u + d, PERGOLA.onder, -T.v1], [u - d, PERGOLA.onder, -T.v1]); } langs(PERGOLA.u[0], T.v1 - 3.4, T.v1, PERGOLA.top, PERGOLA.top + 2.8);
}
