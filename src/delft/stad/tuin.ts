// Bomen en heggen van Delft: de kaart levert de straatbomen, hier komen de heggen op het plein bij en gaan er bomen weg die pal voor het kantoor staan.
import type { Bouwer } from '../../stad/bouwer';
import { heesters } from './terrein';
/** Soort boom, in de duizendtallen van de straal: 0 straatboom, 1 rode beuk met stam, 2 groene heester, 3 zijkruin van de beuk, 4 heester in herfstkleur. */
export const boomMaat = (v: number) => ({ soort: Math.floor(v / 1000), straal: (v % 1000) / 40 });
const C = Math.cos((31.3 * Math.PI) / 180), S = Math.sin((31.3 * Math.PI) / 180), kans = (i: number) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
/** De rij platanen het dichtst bij de voorgevel gaat open, zodat je het gebouw vanaf het water ziet. */
const voorDeGevel = (x: number, y: number) => { const u = (x - 178) * C + (y + 240) * S, v = (x - 178) * S - (y + 240) * C; return u > -4 && u < 74 && v > -34 && v < 1; };
/** Een verdwaalde struik op de trap van het Stadhuis. */
const opDeStoep = (x: number, y: number) => Math.hypot(x + 366, y - 217) < 9;
export function metTuin(a: Int16Array): Int16Array {
  const uit: number[] = []; let n = 0; for (let i = 0; i < a.length; i += 3) { const x = a[i] / 40, y = a[i + 1] / 40; if (opDeStoep(x, y)) continue; if (voorDeGevel(x, y) && (n++ % 3 || a[i + 2] % 1000 > 230)) continue; uit.push(a[i], a[i + 1], a[i + 2]); }
  heesters().forEach(([x, y], i) => uit.push(Math.round(x * 40), Math.round(y * 40), (kans(i) < 0.4 ? 4000 : 2000) + Math.round((0.7 + 0.24 * kans(i + 0.5)) * 40)));
  return Int16Array.from(uit);
}
export function tuinBots(_b: Bouwer) {}
export function bouwTuin(_k: Bouwer) {}
