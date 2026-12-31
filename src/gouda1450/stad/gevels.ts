// De gevels van nu bestaan in 1450 niet; hier staat alleen het rekenhulpje waar de rest van de stad om vraagt.
export type { Gevel } from '../../stad/gevels';
/** Hetzelfde toeval voor dezelfde getallen, van 0 tot 1. */
export const kans = (nr: number, k: number) => { let h = Math.imul(nr + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
