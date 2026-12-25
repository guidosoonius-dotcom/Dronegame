// De rondjes waar het verkeer in Delft over rijdt, het rooster van de tram, en de verkeerslichten die daarop letten. Zuivere rekenkunde, los van three.js.
import { maakBaan, op, type Baan } from '../../stad/rijden';
import { dek } from './brug';
import verkeer from './data/verkeer.json';

export type P2 = readonly [number, number];
/** De doorgaande weg over de brug, het rustige rondje langs het kantoor, en de tram (tools/delft/verkeer.py). */
export const BANEN: Baan[] = verkeer.lijnen.map((l, i) => maakBaan(l, 0, [6, 10, 2][i], (x, y) => dek(x, y) ?? 0));
/** Het punt van een rondje dat het dichtst bij een plek op de kaart ligt, in meters vanaf het begin. */
export function dichtst(b: Baan, x: number, y: number) { let m = 1e9, s = 0; for (let i = 0; i < b.n; i++) { const d = (b.x[i] - x) ** 2 + (b.z[i] + y) ** 2; if (d < m) { m = d; s = i * b.stap; } } return s; }

/** De tram: vier bakken van 8,7 meter, en vier trams op het rondje. Zelf bedacht, zonder merk. */
export const TRAM = { aantal: 4, delen: 4, deel: 8.7 } as const;
const HALF = (TRAM.delen * TRAM.deel) / 2, STIL = 15, TREK = 0.95, REM = 1.1, TOP = 10.5, STAPT = 0.25;
/** Waar het midden van de tram stilstaat: tussen de twee hokjes aan de Zuidwal en bij de campus. */
const HALTES: P2[] = [[-29.9, -166.2], [27.1, -134.6], [284.9, -416.2], [303.6, -439.7]];

/** Het rooster: `wanneer(s)` is hoe laat het midden van een tram op meter `s` is, `waar` is de plek per kwart seconde, `duur` een heel rondje. */
export const ROOSTER = (() => {
  const b = BANEN[2], v = Float32Array.from(b.mag, m => Math.min(TOP, m * 0.7)), halte = new Set(HALTES.map(([x, y]) => Math.round(dichtst(b, x, y) / b.stap) % b.n)); for (const i of halte) v[i] = 0;
  for (let k = 0; k < 2; k++) { for (let i = b.n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[(i + 1) % b.n] ** 2 + 2 * REM * b.stap)); for (let i = 0; i < b.n; i++) v[(i + 1) % b.n] = Math.min(v[(i + 1) % b.n], Math.sqrt(v[i] ** 2 + 2 * TREK * b.stap)); }
  const t = new Float32Array(b.n + 1), wacht = new Float32Array(b.n + 1); for (let i = 0; i < b.n; i++) { wacht[i] = halte.has(i) ? STIL : 0; t[i + 1] = t[i] + wacht[i] + (2 * b.stap) / Math.max(v[i] + v[(i + 1) % b.n], 0.4); }
  const duur = t[b.n], n = Math.ceil(duur / STAPT), waar = new Float32Array(n + 1); for (let k = 0, i = 0; k <= n; k++) { const u = Math.min(k * STAPT, duur - 1e-3); while (i < b.n - 1 && t[i + 1] <= u) i++; const van = t[i] + wacht[i]; waar[k] = (i + (u <= van ? 0 : (u - van) / (t[i + 1] - van))) * b.stap; }
  return { duur, waar, wanneer: (s: number) => { const u = (((s % b.lang) + b.lang) % b.lang) / b.stap, i = Math.floor(u) % b.n; return t[i] + wacht[i] + (t[i + 1] - t[i] - wacht[i]) * (u - Math.floor(u)); } };
})();
const rond = (t: number, d: number) => ((t % d) + d) % d;
/** Waar tram `nr` nu is, in meters op zijn rondje, en hoe hard hij rijdt. */
export function tramOp(nr: number, tijd: number): { s: number; v: number } { const { duur, waar } = ROOSTER, u = rond(tijd + (nr * duur) / TRAM.aantal, duur) / STAPT, i = Math.min(Math.floor(u), waar.length - 2), d = waar[i + 1] - waar[i]; return { s: waar[i] + d * (u - i), v: Math.max(0, d / STAPT) }; }

/** Een kruispunt: waar je moet stoppen (rondje, en de plek van de streep), waar het spoor de weg kruist, of hoe lang het groen, oranje en rood duurt. `voorrang`: hier staat geen licht, maar wacht je tot de hoofdweg vrij is. */
export interface Kruis { stop: [baan: number, x: number, y: number][]; spoor: P2[]; ronde?: [number, number, number]; voorrang?: P2[] }
export const KRUISEN: Kruis[] = [
  { stop: [[0, -55.6, -219.1]], spoor: [[-61.8, -230.9], [-66.9, -241.7]] }, // de Zuidwal, waar de tram de bocht om komt
  { stop: [[0, 232, -392.1], [0, 252.2, -377.4]], spoor: [[243.2, -388.9], [247, -386.6], [241.7, -383.7], [236.9, -385.5]] }, // bij de campus
  { stop: [[0, 52, -148.6], [0, 62.4, -128.9]], spoor: [], ronde: [26, 3, 13] }, // de oversteek aan de voet van de brug
  { stop: [[1, 309.6, -337.3]], spoor: [], voorrang: [[313.2, -344.7], [320.7, -345.4]] }, // van het plein de hoofdweg op: beide rijstroken moeten vrij zijn
  { stop: [[0, -286.4, -459.2]], spoor: [[-293.2, -464.4], [-301.7, -471.4]] }, // buiten beeld
];
/** Per kruispunt de tijden, op het rooster van een tram, waarop de weg dicht moet: van twaalf tellen ervoor tot anderhalve tel erna. */
const DICHT = KRUISEN.map(k => k.spoor.map(([x, y]) => { const s = dichtst(BANEN[2], x, y); return [ROOSTER.wanneer(s - HALF) - 12, ROOSTER.wanneer(s + HALF) + 1.5] as const; }));
/** Welk licht brandt er voor de auto's: 0 rood, 1 oranje, 2 groen. `rest`: hoe lang nog. */
export function licht(kruis: number, tijd: number): { kleur: 0 | 1 | 2; rest: number } {
  const { ronde } = KRUISEN[kruis]; if (ronde) { const [g, o, r] = ronde, t = rond(tijd, g + o + r); return t < g ? { kleur: 2, rest: g - t } : t < g + o ? { kleur: 1, rest: g + o - t } : { kleur: 0, rest: g + o + r - t }; }
  let uit: { kleur: 0 | 1 | 2; rest: number } = { kleur: 2, rest: 99 }; const { duur } = ROOSTER;
  for (const [van, tot] of DICHT[kruis]) for (let n = 0; n < TRAM.aantal; n++) { const lang = rond(tot - van, duur), t = rond(tijd + (n * duur) / TRAM.aantal - van, duur); if (t >= lang) continue; if (t >= 3) { const rest = lang - t; if (uit.kleur || rest > uit.rest) uit = { kleur: 0, rest }; } else if (uit.kleur === 2) uit = { kleur: 1, rest: 3 - t }; }
  return uit;
}

/** Een lamp van een verkeerslicht. `plek` telt van boven naar beneden: rood, oranje, groen; bij een licht voor voetgangers en fietsers (`loopt`) zijn er twee. */
export interface Lens { x: number; y: number; h: number; kijkt: number; kruis: number; plek: 0 | 1 | 2; maat: number; loopt: boolean }
/** Een paal met een licht. `w` is de draai in het model: de lampen zitten aan de kant van +z. */
export interface Paal { x: number; y: number; h: number; w: number; kruis: number; loopt: boolean }
/** Zo zitten de lampen op een paal: straal, hoogte van het midden, en hoeveel het er zijn. */
export const KOP = { auto: { r: 0.105, h: 2.9, n: 3 }, loopt: { r: 0.1, h: 2.25, n: 2 } } as const;
/** De palen voor de auto's: rechts van de rijbaan, net voorbij de streep, met de lampen naar wie eraan komt. */
export const AUTOPALEN: Paal[] = KRUISEN.flatMap((k, kruis) => (k.voorrang ? [] : k.stop.map(([l, X, Y]) => { const b = BANEN[l], s = dichtst(b, X, Y), x0 = op(b, b.x, s - 1), z0 = op(b, b.z, s - 1), x1 = op(b, b.x, s + 1), z1 = op(b, b.z, s + 1), n = Math.hypot(x1 - x0, z1 - z0), rx = (x1 - x0) / n, ry = -(z1 - z0) / n, x = X + ry * 2.7 + rx * 1.1, y = Y - rx * 2.7 + ry * 1.1; return { x, y, h: dek(x, y) ?? 0, w: Math.atan2(-rx, ry), kruis, loopt: false }; })));
export const lenzen = (p: Paal): Lens[] => { const { r, h, n } = p.loopt ? KOP.loopt : KOP.auto; return Array.from({ length: n }, (_, i) => ({ x: p.x + Math.sin(p.w) * 0.075, y: p.y - Math.cos(p.w) * 0.075, h: p.h + h + (n * r * 3) / 2 - (i + 0.5) * r * 3, kijkt: p.w - Math.PI / 2, kruis: p.kruis, plek: (p.loopt ? i * 2 : i) as 0 | 1 | 2, maat: r, loopt: p.loopt })); };
/** Bij welk kruispunt een paal van de kaart hoort, of -1. Vlak bij een autolicht hoeft hij er niet te staan. */
export function kruisBij(x: number, y: number) { let m = 34, uit = -1; KRUISEN.forEach((k, i) => { if (!k.voorrang) for (const [, a, b] of k.stop) { const d = Math.hypot(a - x, b - y); if (d < m) { m = d; uit = i; } } }); return AUTOPALEN.some(p => Math.hypot(p.x - x, p.y - y) < 4) ? -1 : uit; }
