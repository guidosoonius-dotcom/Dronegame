// Plantvakken: siergras, lavendel en bloemen op losse vellen (de sprieten tekent beeld/shaders/model.ts), en de stralen van een fontein. Alles in het stelsel waar de bouwer op dat moment in staat; niets hiervan botst.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';

export type Vlak = [number, number][];
/** Laag geel siergras, hoog gras met pluimen, lavendel, witte anemonen, roze herfstasters en hortensia. */
export const PLANT = { gras: 0, pluim: 1, lavendel: 2, wit: 3, roze: 4, hortensia: 5 } as const;
/** Breedte en hoogte van een pol, in meters. */
const MAAT: [number, number][] = [[1.05, 0.58], [1.15, 1.15], [0.8, 0.62], [0.95, 0.85], [0.95, 0.7], [1.15, 1]];
const STRAAL = 195;

/** Een toevalsreeks die elke keer hetzelfde loopt. */
export const reeks = (zaad: number) => { let z = Math.round(zaad); return () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const inVlak = (v: Vlak, x: number, y: number) => { let in_ = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) { const [a, b] = v[i], [c, d] = v[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) in_ = !in_; } return in_; };

/** Een rechtopstaand vel van a naar b, `h` hoog. De normaal helt en verschilt per vel: de shader gebruikt hem als toeval. */
function vel(los: Bouwer, ax: number, az: number, bx: number, bz: number, y: number, h: number, blauw: number, r: () => number) {
  const l = Math.hypot(bx - ax, bz - az) || 1, m = 0.5 + 0.9 * r(), n0: P = [(-(bz - az) / l) * m + (r() - 0.5) * 0.4, 1, ((bx - ax) / l) * m + (r() - 0.5) * 0.4], q = Math.hypot(...n0), n: P = [n0[0] / q, n0[1] / q, n0[2] / q], N: P[] = [n, n, n], k = (u: number, v: number): Kleur => [u * 255, v * 255, blauw], A: P = [ax, y, az], B: P = [bx, y, bz], C: P = [bx, y + h, bz], D: P = [ax, y + h, az];
  los.drie(A, B, C, N, [k(0, 0), k(1, 0), k(1, 1)]).drie(A, C, D, N, [k(0, 0), k(1, 1), k(0, 1)]);
}
/** Eén pol: twee vellen kruislings. */
export function pol(los: Bouwer, x: number, z: number, soort: number, r: () => number, maat = 1, y = 0) {
  const [b, h] = MAAT[soort], a = r() * Math.PI, m = maat * (0.8 + 0.4 * r()), w = (b * m) / 2, was = los.zweeft; los.zweeft = true; los.verf([0, 0, 170 + soort], MAT.plant);
  for (const t of [a, a + 1.4 + r() * 0.4]) vel(los, x - Math.cos(t) * w, z - Math.sin(t) * w, x + Math.cos(t) * w, z + Math.sin(t) * w, y - 0.02, h * m, 170 + soort, r); los.zweeft = was;
}
/** Een vak vol pollen. `mengsel` is [soort, aandeel][], `dicht` het aantal per vierkante meter; groepjes van dezelfde soort staan bij elkaar. */
export function perk(los: Bouwer, rand: Vlak, mengsel: [number, number][], dicht = 1, zaad = 1, maat = 1, vrij?: (x: number, z: number) => boolean) {
  const r = reeks(zaad * 7919 + rand[0][0] * 131 + rand[0][1] * 17), X = rand.map(p => p[0]), Z = rand.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), stap = 1 / Math.sqrt(dicht), tot = mengsel.reduce((s, m) => s + m[1], 0);
  for (let i = 0, x = x0 + stap / 2; x < x1; x += stap, i++) for (let z = z0 + (i % 2 ? stap * 0.75 : stap * 0.25); z < z1; z += stap) {
    const px = x + (r() - 0.5) * stap * 0.7, pz = z + (r() - 0.5) * stap * 0.7; if (!inVlak(rand, px, pz) || vrij?.(px, pz) === false) continue;
    const g = Math.sin(Math.floor(px / 2.3) * 127.1 + Math.floor(pz / 2.3) * 311.7 + zaad) * 43758.5453; let t = ((g - Math.floor(g)) * 0.75 + r() * 0.25) * tot, soort = mengsel[0][0]; for (const [s, deel] of mengsel) { if (t < deel) { soort = s; break; } t -= deel; } pol(los, px, pz, soort, r, maat);
  }
}
/** Een straal van een fontein: twee vellen kruislings, die in de shader bruisen. */
export function straal(los: Bouwer, x: number, z: number, h: number, y = 0.05) { const was = los.zweeft, r = reeks(x * 97 + z * 31), b = 0.13 + h * 0.17; los.zweeft = true; los.verf([0, 0, STRAAL], MAT.plant); for (const a of [0.4, 1.97]) vel(los, x - Math.cos(a) * b, z - Math.sin(a) * b, x + Math.cos(a) * b, z + Math.sin(a) * b, y, h, STRAAL, r); los.zweeft = was; }
