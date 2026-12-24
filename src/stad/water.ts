// Wat er in de grachten ligt en zwemt en een eigen model heeft: twee tjalken aan de kade, zwanen en eenden. De sloepen staan in aankleding.ts en leven.ts.
// Alles is alleen om naar te kijken, en ligt ruim naast de vlieglijnen en de rondjes van de sloepen.
import { LEEG, sloep, type Groep } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { kans } from './gevels';
import { BASIS, groep, LEEF, maakLijn, type Exemplaar } from './leven';
import { lampje } from './lichtjes';
import type { Kist } from './modellen';
import { DING, type Ding } from './straat';

const PEIL = -1.1, HOUT: Kleur = [150, 104, 66], TOUW: Kleur = [206, 188, 150], IJZER: Kleur = [40, 42, 44], KADE = -PEIL, BOOT: Kleur[] = [[56, 104, 142], [58, 112, 84], [176, 66, 54], [214, 158, 62]];
/** Waar een tjalk ligt: het midden, en waar de boeg heen wijst. Links ervan is de wal. */
export const TJALKEN = [{ x: 120.2, y: -224.8, w: -0.931 }, { x: -155.9, y: -209.3, w: 2.555 }];
/** Waar twee zwanen samen hun rondje zwemmen: midden, richting, en hoe lang en breed het rondje is. */
export const ZWANEN = [{ x: 169.2, y: 44.9, w: -0.998, a: 4.6, b: 0.75 }, { x: 147.3, y: -273.8, w: -1.107, a: 4.6, b: 0.75 }, { x: -130.8, y: -211.3, w: -0.546, a: 4.6, b: 0.75 }, { x: -54.3, y: 114.2, w: 0.647, a: 4.6, b: 0.8 }, { x: 80.7, y: -112.1, w: -0.189, a: 3.2, b: 0.55 }];

/** Trossen naar twee bolders op de wal, en een loopplank. De boeg wijst naar +x, de wal ligt aan -z. */
function trossen() {
  const b = new Bouwer(); for (const s of [-1, 1]) {
    const x = 7.9 * s, z = -2.92, [q, h, w] = s > 0 ? [5.9, 1.66, 1.58] : [-5.6, 1.56, 1.4], P = (t: number): [number, number, number] => [q + (x - q) * t, h + (KADE + 0.22 - h) * t - 0.13 * Math.sin(t * Math.PI), -w + (z + w) * t]; b.verf(IJZER, MAT.glans).ring(x, z, 0.12, 0.09, KADE, KADE + 0.1, 9).ring(x, z, 0.075, 0.075, KADE + 0.1, KADE + 0.32, 9, 0.5, true).ring(x, z, 0.075, 0.115, KADE + 0.32, KADE + 0.38, 9).ring(x, z, 0.115, 0.06, KADE + 0.38, KADE + 0.43, 9).schijf(x, KADE + 0.43, z, 0.06, 9);
    b.verf(TOUW); for (let i = 0; i < 6; i++) b.staaf(P(i / 6), P((i + 1) / 6), 0.02, 5); for (const y of [0.17, 0.205, 0.24]) b.ring(x, z, 0.095, 0.095, KADE + y, KADE + y + 0.032, 9);
  }
  const A: [number, number, number][] = [[-3.3, 1.5, -1.62], [-2.86, 1.5, -1.62], [-2.86, KADE + 0.05, -3.25], [-3.3, KADE + 0.05, -3.25]], L = (p: [number, number, number]): [number, number, number] => [p[0], p[1] - 0.045, p[2]], [p, q, r, s] = A; b.verf(HOUT).vlak(q, p, s, r).vlak(L(p), L(q), L(r), L(s)).vlak(p, L(p), L(s), s).vlak(L(q), q, r, L(r));
  b.verf([120, 82, 52]); for (let i = 1; i < 6; i++) { const t = i / 6, y = 1.5 + (KADE + 0.05 - 1.5) * t, z = -1.62 - 1.63 * t; b.blok(-3.28, y, z - 0.02, -2.88, y + 0.025, z + 0.02, 'o'); } return b.bouw();
}
/** Hoe breed en hoe hoog het boord van de tjalk is, van achter naar voor. */
const BOORD = [[-6, 1.2, 1.43], [-5.4, 1.5, 1.53], [-4.8, 1.65, 1.52], [-3, 1.76, 1.46], [-1.5, 1.8, 1.46], [1.2, 1.8, 1.42], [3, 1.78, 1.45], [4.8, 1.76, 1.52], [6, 1.62, 1.62], [6.6, 1.42, 1.72], [7.2, 1.0, 1.88]];
/** 's Winters: lampjes langs het boord en in een boog van de boeg over de mast naar het roer. */
function lichtsnoer() {
  const b = new Bouwer(), rand = (x: number) => { const i = Math.max(1, BOORD.findIndex(r => r[0] >= x)), [p, q] = [BOORD[i - 1], BOORD[i]], t = (x - p[0]) / (q[0] - p[0]); return [p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) { const x = -5.9 + (13 * i) / 29, [w, h] = rand(x); lampje(b, x, h, s * (w + 0.05), 0.05); }
  const boog = (p: number[], q: number[], n: number, door: number) => { const P = (t: number): [number, number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - door * 4 * t * (1 - t), 0]; for (let i = 0; i < n; i++) { b.verf(IJZER).staaf(P(i / n), P((i + 1) / n), 0.008, 3); if (i) lampje(b, ...P(i / n), 0.06); } };
  b.verf(HOUT).staaf([3.9, 1.0, 0], [3.9, 4.7, 0], 0.05, 7).staaf([3.9, 4.7, 0], [3.9, 5.1, 0], 0.03, 6); lampje(b, 3.9, 5.16, 0, 0.09); boog([7.35, 2.3], [3.9, 4.85], 9, 0.25); boog([3.9, 4.85], [-6.6, 2.45], 22, 0.5); return b.bouw();
}

/** `eend`: de eenvoudige eenden die dieren.ts laat zwemmen. De echte zwemmen op dezelfde plek: iets meer dan de helft is een woerd. */
export function bouwWater(k: Kist, dingen: Ding[], leven: Ding[], eend: Groep): Groep[] {
  eend.wijkt = 'beide'; const woerd = (i: number) => eend.tint[i * 4 + 1] < eend.tint[i * 4 + 2] * 1.35, n = eend.plek.length / 4, soort = (mannen: boolean): Groep => ({ vorm: LEEG, spul: mannen ? 'eend' : 'eendin', plek: eend.plek, tint: Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 < 3 ? 1 : woerd(i >> 2) === mannen ? 0.94 + 0.1 * ((i * 0.618) % 1) : 0)) });
  const paren = ZWANEN.flatMap(({ x, y, w, a, b }, nr) => { const c = Math.cos(w), s = Math.sin(w), lijn = maakLijn(Array.from({ length: 48 }, (_, i) => { const t = (i / 48) * 2 * Math.PI, u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + c * u - s * v, -(y + s * u + c * v)]; }), 0.25); return [0, 1.75].map(voor => ({ maat: voor ? 1 : 0.93, rit: { ...BASIS, lijn, start: nr * 3 + voor, snel: 0.26, neus: 0.4, y: PEIL, deint: 0.012 } })); });
  const roei = [...dingen.filter(d => d.soort === DING.roeiboot), ...leven.filter(d => d.soort === LEEF.roeiboot)].map((d, i): Exemplaar => ({ x: d.x, y: d.y, h: -1.02, w: d.hoek + Math.PI / 2, tint: BOOT[Math.floor(kans(i, 18) * 4)] })), ver = groep(sloep().bouw(), roei.map(e => ({ ...e, h: -1.08, w: e.w! - Math.PI / 2, maat: 0.74 })), { ver: 130, vanaf: 38, schim: null, spul: 'sloep', wijkt: 'beide' }); // tot het model er is: dichtbij een roeiboot, verderop een eenvoudige sloep
  const boten = TJALKEN.map(t => ({ ...t, h: PEIL }));
  return [soort(true), soort(false), groep(k.vorm('roeiboot'), roei, { ver: 38, schim: null, wijkt: 'beide' }), ver, groep(LEEG, paren, { spul: 'zwaan' }), groep(LEEG, boten, { spul: 'tjalk' }), groep(trossen(), boten, { schim: null, ver: 80, straal: 9 }), groep(lichtsnoer(), boten, { schim: null, ver: 200, straal: 9, stijl: 'pijpaarde' })];
}
