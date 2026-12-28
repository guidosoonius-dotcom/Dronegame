// De Sint-Janskerk van binnen: alle maten van de kerkzaal. Vormen, licht, botsingen, mensen en de vlieglijn rekenen hier allemaal mee.
// Een eigen assenkruis: u loopt van de toren (west) naar het koor (oost), v van noord (min) naar zuid (plus). De plattegrond en de hoogten volgen de echte kerk; de twee doorgangen zijn iets ruimer dan in het echt, want een drone past erdoor.
import { Matrix4 } from 'three';

export type UV = [u: number, v: number];
const X = 49.3, Z = 84.9, C = Math.cos(0.045), S = Math.sin(0.045);
/** Van de maten van de kerk naar de wereld: x is u, y is de hoogte en z is v. De buitenkant (kerk.ts) staat op hetzelfde kruis. */
export const STAND = new Matrix4().makeRotationY(0.045).setPosition(X, 0, Z);
export const kaart = (u: number, v: number): [number, number] => [X + u * C + v * S, -(Z - u * S + v * C)];
export const terug = (x: number, y: number): UV => { const dx = x - X, dz = -y - Z; return [dx * C - dz * S, dx * S + dz * C]; };
export const DRAAI = 0.045, OORSPRONG = [X, Z] as const;

/** Bovenkant van de kapitelen, en waar de lage en de hoge gewelven beginnen. */
export const KAP = 7, LAAG = { voet: 12, h: 4.3 } as const, KRANS = { voet: 12, h: 3.7 } as const, HOOG = { voet: 18.2, h: 4.9 } as const;
/** De binnenkant van de muren. Het schip en het koor hebben een muur met bogen: `v` is de kant van het midden, `uit` die van de zijbeuk. */
export const SCHIP = { u0: 4.6, u1: 69.2, v: 4.9, uit: 6 } as const, KOOR = { u0: 78.9, u1: 105.1, v: 4.9, uit: 6.2 } as const;
export const DWARS = { u0: 69.2, u1: 78.9, n: -23.8, z: 22.8 } as const;
/** De smalle zijbeuken in het westen, en de brede waar nog een rij zuilen staat (op `lijn`). wn en wz: de westmuur in het noorden en in het zuiden. */
export const SMAL = { n: -13.7, z: 13.9, wn: 0.8, wz: 0.6 } as const, WIJD = { n: -23.2, z: 22.9, wn: 28.1, wz: 27.5, u1: 67.9, lijn: 14.6 } as const;
/** Naar binnen door het portaal van de zuidbeuk, naar buiten onder de toren door. */
export const POORT = { v: 9.9, b: 2.7, top: 3.9, buiten: -0.5 } as const, TOREN = { b: 2.5, top: 3.9, buiten: -3.7, u0: -2.9, u1: 2.9, v: 2.5, y: 6.2, oost: 3, oosttop: 4.5 } as const;

/** De steunbeer op de zuidwesthoek staat met zijn pijler aan de overkant van de straat: Achter de Kerk loopt er onderdoor. `v` is de kerkmuur, `pijler` en `uit` zijn de binnen- en buitenkant van de pijler (zo ingemeten in de BGT en de 3DBAG); hoe de boog zelf loopt is naar eigen inzicht. */
export const STRAATBOOG = { u: 26.96, b: 1.12, v: 23.54, pijler: 25.61, uit: 26.36, voet: 3.3, top: 4.75, h: 12.2 } as const;

/** Waar de zuilen staan langs het schip, langs de brede zijbeuken en langs het koor; het koor eindigt in een halve kring. */
export const RIJ = [10.7, 18.7, 27, 37.5, 47.9, 58.1] as const, KOORRIJ = [86.3, 92.6, 98.9, 105.1] as const, VIER = [68.55, 79.5] as const;
const kring = (r: number, graden: number): UV => [KOOR.u1 + r * Math.cos((graden * Math.PI) / 180), r * Math.sin((graden * Math.PI) / 180)];
export interface Zuil { u: number; v: number; r: number; h: number }
export const ZUILEN: Zuil[] = [
  ...[-1, 1].flatMap(s => [...RIJ.map(u => ({ u, v: s * 5.45, r: 0.62, h: KAP })), ...RIJ.slice(3).map(u => ({ u, v: s * WIJD.lijn, r: 0.58, h: KAP })), ...KOORRIJ.map(u => ({ u, v: s * 5.55, r: 0.57, h: KAP }))]),
  ...[-54, -18, 18, 54].map(g => { const [u, v] = kring(5.72, g); return { u, v, r: 0.5, h: KAP }; }),
];

/** De kooromgang: binnenpunten (langs de zuilen) en buitenpunten (langs de buitenmuur) van de dertien vakken, met de klok mee van noordwest naar zuidwest. */
const BUITEN: UV[] = [[80, -14.6], [86.4, -14.6], [93.1, -14.6], [100, -14.6], [107.7, -14.6], [114.4, -11.6], [119.3, -4.8], [119.4, 4.6], [115.2, 10.4], [107.6, 14.6], [100, 14.6], [93.4, 14.6], [86.4, 14.6], [80, 14.6]];
/** Schuift een lijn d meter naar rechts (gezien in de looprichting), met de hoeken netjes doorgetrokken. */
export function schuif(L: UV[], d: number): UV[] {
  const nor = (i: number): UV => { const [a, b] = [L[i], L[i + 1]], w = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / w, (b[0] - a[0]) / w]; };
  return L.map(([u, v], i): UV => { const a = nor(Math.max(0, i - 1)), b = nor(Math.min(L.length - 2, i)), k = d / (1 + a[0] * b[0] + a[1] * b[1]); return [u + (a[0] + b[0]) * k, v + (a[1] + b[1]) * k]; });
}
export const OMUIT: UV[] = schuif(BUITEN, 1.1).map(([u, v], i): UV => [i === 0 || i === 13 ? 80.1 : u, v]);
export const OMIN: UV[] = [[80.1, -KOOR.uit], ...KOORRIJ.map((u): UV => [u, -KOOR.uit]), kring(6.55, -54), kring(6.55, -18), kring(6.55, 18), kring(6.55, 54), ...[...KOORRIJ].reverse().map((u): UV => [u, KOOR.uit]), [80.1, KOOR.uit]];
/** De binnenkant van de halve kring boven het koor. */
export const APSIS: UV[] = [-90, -54, -18, 18, 54, 90].map(g => kring(KOOR.v, g));

/** Een raam met een spitse kop. x: het midden langs de muur, `boog`: hoe hoog de kop is, n: lichten naast elkaar, laag: welk ontwerp (GLAS), hoog: het beslaat er twee boven elkaar. */
export interface Raam { x: number; b: number; onder: number; top: number; boog: number; n: number; laag: number; spiegel?: boolean; hoog?: boolean }
/** De ontwerpen van de glazen: elk een laag in later/glazen.webp. */
export const GLAS = { koning: 0, tempel: 2, doop: 4, ontzet: 5, geboorte: 6, koningin: 7, jona: 8, zegewagen: 9, wapens: 10, tent: 11, bevrijding: 12, licht: 13 } as const, LAGEN = 14;
/** Een stuk muur van a naar b, met de kerkzaal aan de kant van +z van `langs` (sintjanwerk.ts); de ramen tellen vanaf a. */
export interface Muur { a: UV; b: UV; ramen: Raam[] }
const G = GLAS, lang = (a: UV, b: UV) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const zij = (x: number, laag: number, spiegel = false, b = 4.9, n = 6): Raam => ({ x, b, onder: 4.7, top: 15.5, boog: 3.7, n, laag, spiegel });
/** De grens van elk vak in de vier zijbeuken, van west naar oost. */
export const VAKKEN = { smalN: [SMAL.wn, 10.7, 18.7, 27], smalZ: [SMAL.wz, 10.7, 18.7, 27], wijdN: [WIJD.wn, 37.5, 47.9, 58.1, WIJD.u1], wijdZ: [WIJD.wz, 37.5, 47.9, 58.1, WIJD.u1] } as const;
const hart = (V: readonly number[], i: number) => (V[i] + V[i + 1]) / 2;
/** Wat er in de buitenmuren van de zijbeuken zit, per vak van west naar oost. */
export const ZIJRAMEN = {
  smalN: [zij(hart(VAKKEN.smalN, 0), G.zegewagen, false, 4.6), zij(hart(VAKKEN.smalN, 1), G.wapens, false, 4, 4), zij(hart(VAKKEN.smalN, 2), G.licht, false, 4.4, 4)],
  smalZ: [zij(hart(VAKKEN.smalZ, 0), G.wapens, true, 4.6, 4), zij(hart(VAKKEN.smalZ, 1), G.tent, true, 4, 4), zij(hart(VAKKEN.smalZ, 2), G.bevrijding, false, 4, 4)],
  wijdN: [zij(hart(VAKKEN.wijdN, 0), G.wapens), zij(hart(VAKKEN.wijdN, 1), G.geboorte, true, 4.9, 4), zij(hart(VAKKEN.wijdN, 2), G.koningin), zij(hart(VAKKEN.wijdN, 3), G.tent, false, 4.9, 4)],
  wijdZ: [zij(hart(VAKKEN.wijdZ, 0), G.zegewagen, true), zij(hart(VAKKEN.wijdZ, 1), G.ontzet, false, 4.9, 4), zij(hart(VAKKEN.wijdZ, 2), G.doop, true), zij(hart(VAKKEN.wijdZ, 3), G.geboorte, false, 4.9, 4)],
} as const;
/** De ramen op het westen: zuid boven de deur, noord, en in de knik naar de brede zijbeuken. v is het midden. */
export const WESTRAMEN = { zuid: { v: POORT.v, b: 3.6, onder: 8, top: 14.8, boog: 2.8, n: 4, laag: G.jona }, noord: { v: -9.85, b: 3.6, onder: 5, top: 14.8, boog: 2.8, n: 4, laag: G.wapens }, wijdZ: { v: 18.6, b: 4, onder: 5.2, top: 11.6, boog: 2.6, n: 4, laag: G.licht }, wijdN: { v: -18.9, b: 4, onder: 5.2, top: 11.6, boog: 2.6, n: 4, laag: G.licht } } as const;
/** De twee grote glazen in het dwarspand, en het raam op het oosten daarnaast. */
export const DWARSRAMEN = { noord: { x: 0, b: 4.9, onder: 6.2, top: 22.2, boog: 4, n: 6, laag: G.koning, hoog: true }, zuid: { x: 0, b: 4.9, onder: 6.2, top: 22.2, boog: 4, n: 6, laag: G.tempel, hoog: true }, oost: { x: 19.3, b: 3.9, onder: 8, top: 17.4, boog: 2.9, n: 4, laag: G.licht } } as const;
/** De ramen van de kooromgang; het midden is de doop, net als in het echt. */
export const KRANSRAMEN: Raam[] = [G.licht, G.koningin, G.wapens, G.geboorte, G.tent, G.zegewagen, G.doop, G.koningin, G.ontzet, G.licht, G.jona, G.wapens, G.tent].map((laag, i) => { const groot = i >= 4 && i <= 8, w = lang(OMUIT[i], OMUIT[i + 1]); return { x: w / 2, b: groot ? 4 : 3.2, onder: groot ? 4.8 : 7, top: groot ? 14.7 : 14.4, boog: groot ? 3.1 : 2.5, n: 4, laag, spiegel: i % 2 === 1 }; });
/** Het hoge licht boven de bogen: het midden, langs het schip en langs het koor. */
export const LICHTBEUK = { schip: [7.6, 14.7, 22.85, 32.25, 42.7, 53, 63], koor: [83.2, 89.45, 95.75, 102], onder: 13.5, top: 17.8, boog: 1.45, b: 2.5 } as const;

// ---- wat er groot in staat of hangt: de vorm staat in sintjaninboedel.ts, de botsvorm in sintjanbots.ts
/** De poort is iets ruimer dan in het echt, en de twee deurhelften staan open naar het koor. */
export const HEK = { u: 79.05, half: 1.32, top: 3.72 } as const;
/** De preekstoel tegen een zuil van het schip. */
export const PREEK = { u: 47.9, v: 3.72, r: 0.78, vloer: 1.85, rand: 3.0, klank: 4.95 } as const;
/** Een koperen kroon aan een lange stang, met een of twee kransen van gebogen armen. y: de hoogte van de onderste krans. */
export interface Kroon { u: number; v: number; y: number; r: number; n: number; twee: boolean; nok: number }
export const KRONEN: Kroon[] = [...[14.7, 22.85, 32.25, 42.7, 53, 63].map((u, i): Kroon => ({ u, v: 0, y: i === 0 ? 6.9 : i === 1 ? 6.6 : 6.05, r: 0.92, n: 8, twee: true, nok: HOOG.voet + HOOG.h })), ...[91.2, 99.6].map((u): Kroon => ({ u, v: 0, y: 5.6, r: 0.9, n: 8, twee: true, nok: HOOG.voet + HOOG.h })), ...[-1, 1].flatMap(s => [32.4, 42.7, 53].map((u): Kroon => ({ u, v: s * 10.2, y: 5.9, r: 0.72, n: 8, twee: false, nok: LAAG.voet + LAAG.h })))];
/** De kerstboom in de viering, alleen 's winters. */
export const BOOM = { u: 76.6, v: -2.7, r: 1.45, h: 6 } as const;

/** Waar je bent: 0 buiten, 1 in de kerk, 2 onder de toren. */
export function waar(x: number, y: number, h: number): 0 | 1 | 2 {
  if (Math.abs(x - 108) > 66 || Math.abs(y + 80) > 34 || h > 24) return 0; const [u, v] = terug(x, y), av = Math.abs(v);
  if (u < SCHIP.u0) return av < TOREN.v ? (u > TOREN.buiten && h < TOREN.y ? 2 : 0) : u > (v < 0 ? SMAL.wn : SMAL.wz) - (Math.abs(v - POORT.v) < POORT.b / 2 && h < POORT.top ? 1.1 : 0) && av > SCHIP.uit && (v < 0 ? v > SMAL.n : v < SMAL.z) && h < 16.4 ? 1 : 0;
  if (u < DWARS.u0) return av < SCHIP.v ? 1 : h < 16.4 && (u < (v < 0 ? WIJD.wn : WIJD.wz) ? v > SMAL.n && v < SMAL.z : v > WIJD.n && v < WIJD.z) ? 1 : 0;
  if (u < DWARS.u1) return v > DWARS.n && v < DWARS.z ? 1 : 0;
  if (av < KOOR.v && u < KOOR.u1) return 1; if (h > 15.8 && Math.hypot(u - KOOR.u1, v) > KOOR.v) return 0;
  for (let i = 0; i < 13; i++) { const [a, b] = [OMUIT[i], OMUIT[i + 1]]; if ((b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0]) < 0) return 0; } return 1;
}

/** Hoe de kerk klinkt waar je bent (src/orgel.ts): binnen galmt alles na en wordt het orgel voller naarmate je dichterbij komt; buiten hoor je het zacht als je voor een open deur langskomt. */
export function klinkt(x: number, y: number, h: number): { galm: number; orgel: number; helder: number } | null {
  const plek = waar(x, y, h), [u, v] = terug(x, y); if (plek) { const d = Math.exp(-((Math.hypot(u - 8, v, h - 8) / 30) ** 2)); return { galm: plek > 1 ? 0.8 : 1, orgel: 0.4 + 0.6 * d, helder: 0.35 + 0.65 * d }; }
  const deur = Math.min(Math.hypot(u - POORT.buiten, v - POORT.v), Math.hypot(u - TOREN.buiten, v)), k = u < SMAL.wz && deur < 26 ? (1 - deur / 26) ** 2 : 0; return k > 0.01 ? { galm: 0, orgel: 0.3 * k, helder: 0.3 * k } : null;
}

/** Zo loopt de vlieglijn door de kerk: u, v en hoogte. Door de zuidbeuk langs de glazen, dwars onder de viering door, om het koor heen, door het koorhek, tussen de kronen door het schip, en onder het orgel en de toren naar buiten. */
const ring = (r: number, van: number, tot: number, n: number, h: number): [number, number, number][] => Array.from({ length: n }, (_, i) => { const a = ((van + ((tot - van) * i) / (n - 1)) * Math.PI) / 180; return [KOOR.u1 + r * Math.cos(a), r * Math.sin(a), h]; });
export const LIJN: [u: number, v: number, h: number][] = [
  [0.4, 9.9, 1.95], [6, 9.9, 2.05], [13, 9.9, 2.35], [20, 10.3, 2.75], [26.5, 11.9, 3.15], [31, 14.1, 3.5], [35.6, 16.8, 3.8], [40.6, 18.5, 4.05], [47.9, 19, 4.2], [56, 19, 4.3], [63, 19, 4.45], [68.4, 18.9, 4.6],
  [71.5, 17.9, 4.75], [73.5, 15.5, 4.95], [74.05, 12, 5.1], [74.05, 6, 5.35], [74.05, 0, 5.5], [74.2, -4.4, 5.3], [75.7, -8, 5], [78.9, -9.7, 4.7], [84, -9.9, 4.5], [91, -9.9, 4.4], [98, -9.9, 4.4],
  ...ring(9.9, -90, 90, 8, 4.4), [100.6, 9.4, 4.2], [97.4, 7.3, 3.9], [94.6, 4.6, 3.5], [91, 2, 3.1], [86, 0.4, 2.7], [79.5, 0, 2.45], [74, 0, 3], [68.6, 0.7, 4.4],
  [63, 2, 5.8], [58, 0, 6.3], [53, -2, 6.3], [47.8, 0, 6.3], [42.7, 2, 6.2], [37.5, 0, 6.1], [32.2, -2, 5.9], [27, -0.6, 5.2], [21.5, 0.2, 4.1], [16, 0.1, 3.1], [10.5, 0, 2.45], [4.6, 0, 2.15], [0, 0, 2], [-4.2, 0, 1.95],
];
