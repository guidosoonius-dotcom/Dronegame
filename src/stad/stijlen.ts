// Geeft elk huis een bouwstijl die past bij zijn jaartal en anders is dan die van de buren.
// De shader tekent muur, ramen, omlijsting en luiken; gevels.ts zet er de top, de lijst en de losse onderdelen op. Beide lezen hetzelfde getal.
import type { Kleur } from './bouwer';
import { boek, SMAL } from './gevelboek';
import { kans, type Gevel, type Pand } from './gevels';
import { lagen } from './vrij';

/** Muurkleuren. Tot BAKSTEEN is het kale steen, tot PLEISTER geverfde steen, daarna pleisterwerk. */
export const MUUR: Kleur[] = [
  [158, 82, 60], [150, 98, 76], [128, 88, 70], [104, 78, 68], [176, 116, 94], [186, 128, 100], [204, 162, 104], [190, 160, 124], [160, 136, 118], [122, 80, 74], [172, 100, 68],
  [234, 230, 220], [142, 151, 154], [82, 88, 94], [194, 198, 196], [224, 210, 178],
  [234, 229, 218], [226, 210, 172], [208, 180, 128], [176, 188, 166], [172, 186, 194], [220, 190, 172], [206, 204, 194], [166, 170, 166], [200, 172, 134], [118, 130, 126], [224, 208, 160], [194, 118, 90],
];
export const BAKSTEEN = 11, PLEISTER = 16;
/** Dezelfde kleuren voor de shaders, alvast omgerekend naar licht. */
export const muurGlsl = `const vec3 MUUR[${MUUR.length}]=vec3[${MUUR.length}](${MUUR.map(k => `vec3(${k.map(v => ((v / 255) ** 2.2).toFixed(4)).join()})`).join()});\n`;
/** Breedte van één raamvak, in meters. De shader rekent met dezelfde formule. */
export const vakBreed = (i: number) => (SMAL && i === 7 ? SMAL : 1.45 + 0.15 * i + 0.02 * i * i);

/** Waar de ramen van een gevel zitten, met dezelfde sommen als de shader: per verdieping de middens, de halve breedte, onderkant en bovenkant. */
export function ramen(s: Stijlkeuze, w: number, goot: number, laag: number) {
  const et = lagen(goot), eh = (goot % 100) / et, n = Math.max(1, Math.floor(w / vakBreed(s.vak))), kb = w / n, b = Math.min(s.ruit === 4 ? 1.15 : s.ruit === 5 ? 0.9 : 0.6, kb * (s.ruit === 4 || s.ruit === 5 ? 0.36 : s.luik ? 0.25 : 0.31));
  const h = Math.min(1.14, eh * (s.ruit === 2 ? 0.375 : s.ruit === 3 ? 0.355 : s.ruit === 4 ? 0.25 : 0.34)) * (laag > 1 ? (s.ruit === 2 ? 0.76 : 0.86) : 1), y = (laag + 0.5) * eh - 0.02;
  return { et, eh, x: Array.from({ length: n }, (_, i) => (i + 0.5) * kb), b, onder: y - h, top: y + h };
}

export type Top = 'trap' | 'sier' | 'klok' | 'hals' | 'tuit' | 'recht';
export type Lijst = 'wit' | 'console' | 'tand' | 'fronton' | 'steen' | 'goot' | 'plat';
/** boog: 0 recht, 1 getoogd, 2 rond, 3 heel flauw. ruit: 0 T-raam, 1 zesruits, 2 fijne roeden, 3 kruiskozijn, 4 modern, 5 bovenlicht, 6 twee om twee, 7 stolpraam. kozijn: 0 wit, 1 crème, 2 groen, 3 bruin.
 *  rand: 0 strek, 1 vlakke band, 2 lijst met sluitsteen, 3 natuursteenblokken, 4 kroonlijstje, 5 strek met witte stenen, 6 gekleurde boog, 7 niets. luik: 1 hele, 2 halve in rood en wit, 3 halve in de kleur van de deur. band: 1 speklagen, 2 een band per verdieping, 3 voegen in het pleister. dak: 0 rode pan, 1 grijze pan, 2 bruine pan, 3 lei. */
export interface Bouwstijl { naam: string; van: number; tot: number; muur: number[]; dak: number[]; vak: number[]; boog: number[]; ruit: number[]; kozijn: number[]; rand: number[]; luik?: number[]; band?: number[]; top: Top[]; lijst: Lijst[] }
export interface Stijlkeuze { stijl: Bouwstijl; muur: number; vak: number; ruit: number; rand: number; luik: number; top: Top; lijst: Lijst; code: number }

export const STIJLEN: Bouwstijl[] = [
  { naam: 'renaissance', van: 1400, tot: 1690, muur: [0, 10, 4, 7], dak: [0, 2, 0], vak: [5, 4], boog: [1], ruit: [3], kozijn: [0, 1], rand: [5, 3], luik: [2, 2, 3], band: [1, 1, 0], top: ['trap'], lijst: ['goot'] },
  { naam: 'ijsselsteen', van: 1400, tot: 1780, muur: [7, 8, 1, 4], dak: [0, 2], vak: [4, 3], boog: [1, 3], ruit: [3, 6], kozijn: [1, 2], rand: [0, 0, 5], luik: [3, 0, 1], band: [0], top: ['tuit', 'trap'], lijst: ['goot'] },
  { naam: 'hals', van: 1640, tot: 1790, muur: [1, 2, 9, 0], dak: [0, 1], vak: [2, 3], boog: [0], ruit: [2], kozijn: [1, 0], rand: [5, 0], band: [0], top: ['hals'], lijst: ['console', 'wit'] },
  { naam: 'klok', van: 1690, tot: 1830, muur: [11, 15, 12, 1, 17, 20, 4], dak: [0, 1, 0], vak: [3, 4], boog: [0, 3], ruit: [2, 2, 1], kozijn: [1], rand: [2], band: [0], top: ['klok'], lijst: ['console'] },
  { naam: 'patricier', van: 1690, tot: 1830, muur: [2, 1, 9, 3], dak: [1, 3, 0], vak: [2, 3], boog: [0], ruit: [2], kozijn: [0, 1], rand: [0, 5, 1], band: [0], top: ['klok', 'tuit'], lijst: ['console', 'fronton'] },
  { naam: 'buitenluik', van: 1700, tot: 1880, muur: [11, 15, 5, 14], dak: [0, 0, 2], vak: [5, 6], boog: [0], ruit: [1, 2], kozijn: [0], rand: [1, 7], luik: [1], band: [0], top: ['tuit', 'recht'], lijst: ['goot', 'wit'] },
  { naam: 'empire', van: 1790, tot: 1875, muur: [16, 17, 21, 20, 22, 5, 24], dak: [0, 1, 3], vak: [2, 3, 4], boog: [0], ruit: [1], kozijn: [0], rand: [1, 1, 4], band: [0, 3], top: ['recht', 'klok'], lijst: ['tand', 'wit'] },
  { naam: 'donker', van: 1750, tot: 1910, muur: [13, 12, 25], dak: [1, 0], vak: [3, 2], boog: [0, 3], ruit: [1, 0, 2], kozijn: [0, 1], rand: [1, 2], band: [0], top: ['klok', 'tuit'], lijst: ['console', 'tand'] },
  { naam: 'eclectisch', van: 1845, tot: 1905, muur: [17, 18, 23, 19, 21, 26, 22], dak: [3, 1], vak: [3, 2], boog: [1, 0], ruit: [0], kozijn: [0, 3], rand: [4, 2], band: [3, 2, 3], top: ['recht'], lijst: ['console', 'fronton'] },
  { naam: 'neorenaissance', van: 1872, tot: 1914, muur: [0, 10, 9], dak: [3, 0], vak: [3, 2], boog: [2, 1], ruit: [0, 6], kozijn: [0, 1], rand: [3, 3, 5], band: [1, 1, 2], top: ['sier'], lijst: ['fronton', 'console'] },
  { naam: 'ambacht', van: 1860, tot: 1925, muur: [1, 2, 0, 3, 4], dak: [0, 1], vak: [2, 3, 1], boog: [1, 3], ruit: [0, 6], kozijn: [0, 1, 2], rand: [5, 0, 5], band: [2, 0], top: ['tuit', 'recht'], lijst: ['tand', 'steen', 'wit'] },
  { naam: 'jugendstil', van: 1892, tot: 1920, muur: [6, 7, 10, 11], dak: [1, 0], vak: [4, 3], boog: [2, 1], ruit: [5], kozijn: [2, 0, 3], rand: [6], band: [2], top: ['sier', 'recht'], lijst: ['steen', 'fronton'] },
  { naam: 'dertig', van: 1914, tot: 1946, muur: [2, 3, 1, 8], dak: [2, 0, 1], vak: [6, 5], boog: [0], ruit: [5], kozijn: [1, 0, 2], rand: [7, 0], band: [0, 2], top: ['tuit', 'recht'], lijst: ['steen', 'plat'] },
  { naam: 'wederopbouw', van: 1940, tot: 1984, muur: [8, 5, 1, 22, 7], dak: [2, 1], vak: [6, 5, 7], boog: [0], ruit: [4], kozijn: [0, 3], rand: [7], band: [0], top: ['recht'], lijst: ['plat'] },
  { naam: 'nieuw oud', van: 1968, tot: 2100, muur: [1, 4, 0, 14, 17, 7, 2], dak: [0, 1, 2], vak: [4, 5, 3], boog: [0, 1], ruit: [7, 4, 1], kozijn: [0, 2, 3], rand: [0, 7, 1], band: [0, 0, 2], top: ['recht', 'tuit'], lijst: ['plat', 'goot'] },
];

/** Alles in 24 bits, negatief en één opgeschoven: zo blijft nul "geen stijl" en past het precies in een kommagetal. */
const pak = (...delen: [number, number][]) => { let code = 0, bit = 0; for (const [v, n] of delen) { code += v * 2 ** bit; bit += n; } return -(code + 1); };
export function maakStijl(s: Bouwstijl, k: (n: number) => number): Stijlkeuze {
  const kies = <T>(l: T[], n: number) => l[Math.floor(k(n) * l.length)], muur = kies(s.muur, 1), vak = kies(s.vak, 2), ruit = kies(s.ruit, 7), rand = kies(s.rand, 9), luik = s.luik ? kies(s.luik, 10) : 0;
  return { stijl: s, muur, vak, ruit, rand, luik, top: kies(s.top, 3), lijst: kies(s.lijst, 4), code: pak([muur, 5], [kies(s.dak, 5), 2], [vak, 3], [kies(s.boog, 6), 2], [ruit, 3], [kies(s.kozijn, 8), 2], [rand, 3], [luik, 2], [s.band ? kies(s.band, 11) : 0, 2]) };
}

/** Kiest per pand een stijl. Huizen aan straat kijken naar hun buren: niet dezelfde muur, en liefst ook niet dezelfde stijl. */
export function kiesStijlen(gevels: Gevel[], panden: Pand[]): Stijlkeuze[] {
  const buren = new Map<number, Set<number>>(), vak = new Map<number, [number, number, number][]>(), koppel = (a: number, b: number) => buren.set(a, (buren.get(a) ?? new Set()).add(b));
  for (const g of gevels) if (g.straat) for (const s of [0, g.w]) { // gevels die elkaar raken, zijn buren
    const x = g.x + g.tx * s, y = g.y + g.ty * s, i = Math.floor(x / 2), j = Math.floor(y / 2);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [u, v, nr] of vak.get((i + a) * 4096 + j + b) ?? []) if (nr !== g.nr && Math.hypot(u - x, v - y) < 1.6) { koppel(nr, g.nr); koppel(g.nr, nr); }
    vak.set(i * 4096 + j, [...(vak.get(i * 4096 + j) ?? []), [x, y, g.nr]]);
  }
  const uit: Stijlkeuze[] = [], licht = (m: number) => m === 11 || m === 16;
  panden.forEach((p, nr) => {
    const jaar = p.jaar < 1400 ? 1700 + 200 * kans(nr, 199) : p.jaar, past = boek?.stijlen(nr, STIJLEN, jaar) ?? STIJLEN.filter(s => jaar >= s.van && jaar <= s.tot), naast = [...(buren.get(nr) ?? [])].filter(b => b < nr).map(b => uit[b]); let best: Stijlkeuze | undefined, punten = 1e9;
    for (let i = 0; i < 10 && punten > 0; i++) {
      const s = maakStijl(past[Math.floor(kans(nr, 200 + i * 13) * past.length)], n => kans(nr, 200 + i * 13 + n)); let q = 0;
      for (const b of naast) q += (b.muur === s.muur ? 4 : 0) + (b.stijl.naam === s.stijl.naam ? 2 : 0) + (licht(b.muur) && licht(s.muur) ? 3 : 0) + (b.top === s.top ? 0.5 : 0); if (q < punten) { punten = q; best = s; }
    }
    uit.push(best!);
  });
  return uit;
}
