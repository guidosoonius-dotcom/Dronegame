// Wat Gouda bewoond maakt: lantaarns, fietsen, sloepen, terrassen en mensen. Elk soort is één tekenopdracht.
import { BufferGeometry } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { omDeBoom } from './kerst';
import { inMarkt, KLANTEN, opMarkt } from './markt';
import { mens, POSE, VORMEN, type Vorm } from './mensen';

export interface Plek { soort: number; x: number; y: number; hoek: number; extra: number }
/** `schim` is de vorm van de slagschaduw; `null` is geen schaduw, en zonder keuze dezelfde vorm. Voorbij `ver` meter wordt niets getekend; over de laatste `zacht` meter krimpt het weg.
 *  `straal` is hoe ver één exemplaar om zijn plek heen reikt. `rond` laat iets rondjes rijden: midden x en z, halve lengte en breedte, draai, snelheid en begin. `wissel`: wie er per stijl op een andere plek staat. */
export interface Groep { vorm: BufferGeometry; plek: Float32Array; tint: Float32Array; loopt?: Float32Array; schim?: BufferGeometry | null; ver?: number; zacht?: number; stijl?: Stijl; straal?: number; enkelSchim?: boolean; rond?: Float32Array; wissel?: { i: number; plek: Record<Stijl, number[]> }[] }
export type Stijl = 'goud' | 'pijpaarde';

export const leesPlekken = (a: Int16Array): Plek[] => Array.from({ length: a.length / 5 }, (_, i) => ({ soort: a[i * 5], x: a[i * 5 + 1] / 40, y: a[i * 5 + 2] / 40, hoek: a[i * 5 + 3] / 400, extra: a[i * 5 + 4] / 40 }));

const IJZER: Kleur = [34, 44, 42], HOUT: Kleur = [150, 104, 66], VERF: Kleur = [255, 255, 255];
const JASSEN: Kleur[] = [[52, 84, 98], [74, 66, 56], [214, 200, 172], [84, 98, 70], [132, 84, 66], [66, 66, 76], [178, 92, 58], [196, 156, 96], [104, 74, 88], [70, 88, 122]], REGENJAS: Kleur[] = [[232, 188, 66], [206, 84, 62], [84, 140, 158], [118, 150, 92]];
const FIETS: Kleur[] = [[36, 38, 42], [120, 34, 38], [40, 76, 110], [60, 96, 76], [196, 190, 176]];

export function lantaarn() {
  const b = new Bouwer().verf(IJZER, MAT.glans);
  b.ring(0, 0, 0.16, 0.13, 0, 0.5, 8).ring(0, 0, 0.07, 0.05, 0.5, 3.1, 7, 0, true).ring(0, 0, 0.1, 0.1, 2.35, 2.45, 7).staaf([-0.34, 2.72, 0], [0.34, 2.72, 0], 0.025).ring(0, 0, 0.05, 0.19, 3.1, 3.22, 6);
  b.verf([255, 214, 140], MAT.lamp).ring(0, 0, 0.16, 0.24, 3.24, 3.72, 6); b.verf(IJZER, MAT.glans).ring(0, 0, 0.29, 0.1, 3.72, 3.95, 6).ring(0, 0, 0.1, 0.02, 3.95, 4.12, 6);
  for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * Math.PI * 2; b.staaf([Math.cos(a) * 0.17, 3.22, Math.sin(a) * 0.17], [Math.cos(a) * 0.25, 3.73, Math.sin(a) * 0.25], 0.013, 3); }
  return b.bouw();
}

function fiets() {
  const b = new Bouwer(), n = 14;
  for (const x of [-0.53, 0.53]) for (let i = 0; i < n; i++) { const p = (i / n) * 6.2832, q = ((i + 1) / n) * 6.2832; b.verf([30, 30, 32]).staaf([x + Math.cos(p) * 0.33, 0.35 + Math.sin(p) * 0.33, 0], [x + Math.cos(q) * 0.33, 0.35 + Math.sin(q) * 0.33, 0], 0.018, 3); if (i % 2 === 0) b.verf([170, 172, 176], MAT.glans).staaf([x, 0.35, 0], [x + Math.cos(p) * 0.32, 0.35 + Math.sin(p) * 0.32, 0], 0.004, 3); }
  b.verf(VERF, MAT.glans); for (const [p, q] of [[[-0.53, 0.35], [-0.12, 0.3]], [[-0.12, 0.3], [-0.2, 0.86]], [[-0.53, 0.35], [-0.2, 0.8]], [[-0.12, 0.3], [0.36, 0.78]], [[-0.2, 0.78], [0.36, 0.82]], [[0.53, 0.35], [0.33, 1.0]]] as const) b.staaf([p[0], p[1], 0], [q[0], q[1], 0], 0.02, 4);
  b.verf([44, 34, 28]).blok(-0.34, 0.88, -0.07, -0.08, 0.95, 0.07).staaf([0.3, 1.02, -0.27], [0.3, 1.02, 0.27], 0.016, 4).verf(HOUT).blok(-0.82, 0.68, -0.08, -0.42, 0.71, 0.08);
  return b.bouw();
}

function sloep() {
  const b = new Bouwer(), n = 8, L = 2.5, B = 0.85, rand: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return [-L + 2 * L * s, B * (s < 0.15 ? 0.72 + s * 1.9 : Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.15) / 0.85, 2.6))))]; });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const [x0, w0] = rand[i], [x1, w1] = rand[i + 1], y0 = 0.42 + 0.14 * (i / n) ** 2, y1 = 0.42 + 0.14 * ((i + 1) / n) ** 2; const p = (x: number, y: number, z: number): [number, number, number] => [x, y, s * z];
    const zet = (...v: [number, number, number][]) => b.vlak(...(s > 0 ? v : v.reverse())); b.verf(VERF, MAT.glans); zet(p(x0, -0.1, w0 * 0.72), p(x1, -0.1, w1 * 0.72), p(x1, y1, w1), p(x0, y0, w0)); b.verf([238, 226, 200]); zet(p(x0, y0, w0), p(x1, y1, w1), p(x1, y1 + 0.02, w1 * 0.88), p(x0, y0 + 0.02, w0 * 0.88)); b.verf(HOUT); zet(p(x1, 0.12, w1 * 0.7), p(x0, 0.12, w0 * 0.7), p(x0, y0 + 0.02, w0 * 0.88), p(x1, y1 + 0.02, w1 * 0.88)); zet(p(x0, 0.12, 0), p(x0, 0.12, w0 * 0.7), p(x1, 0.12, w1 * 0.7), p(x1, 0.12, 0)); }
  b.verf(VERF, MAT.glans).vlak([-L, -0.1, -B * 0.52], [-L, -0.1, B * 0.52], [-L, 0.42, B * 0.72], [-L, 0.42, -B * 0.72]); b.verf([206, 186, 150]).blok(-1.9, 0.3, -0.6, -1.5, 0.36, 0.6).blok(-0.3, 0.3, -0.7, 0.05, 0.36, 0.7).blok(-0.3, 0.36, -0.7, -0.2, 0.36, 0.7).verf([52, 56, 60], MAT.glans).blok(-2.72, 0.1, -0.14, -2.45, 0.75, 0.14);
  return b.bouw();
}

function terras() {
  const b = new Bouwer(), n = 8; b.verf(HOUT).ring(0, 0, 0.03, 0.03, 0, 2.7, 6).verf([90, 90, 94], MAT.steen).ring(0, 0, 0.26, 0.26, 0, 0.08, 8).schijf(0, 0.08, 0, 0.26);
  for (let i = 0; i < n; i++) { const p = (i / n) * 6.2832, q = ((i + 1) / n) * 6.2832; b.verf(i % 2 ? [244, 238, 224] : VERF, MAT.doek).drie([0, 2.72, 0], [Math.cos(q) * 1.45, 2.28, Math.sin(q) * 1.45], [Math.cos(p) * 1.45, 2.28, Math.sin(p) * 1.45]).vlak([Math.cos(p) * 1.45, 2.12, Math.sin(p) * 1.45], [Math.cos(p) * 1.45, 2.28, Math.sin(p) * 1.45], [Math.cos(q) * 1.45, 2.28, Math.sin(q) * 1.45], [Math.cos(q) * 1.45, 2.12, Math.sin(q) * 1.45]); }
  for (const s of [-1, 1]) { b.verf([66, 70, 74], MAT.glans).ring(s * 0.95, 0.25, 0.03, 0.03, 0, 0.72, 5).verf([226, 214, 190]).ring(s * 0.95, 0.25, 0.34, 0.34, 0.72, 0.75, 10).schijf(s * 0.95, 0.75, 0.25, 0.34, 10); b.verf([255, 190, 96], MAT.lamp).ring(s * 0.95, 0.25, 0.035, 0.03, 0.75, 0.85, 5); for (const t of [-1, 1]) b.verf(HOUT).blok(s * 0.95 - 0.2, 0.42, 0.25 + t * 0.66 - 0.2, s * 0.95 + 0.2, 0.46, 0.25 + t * 0.66 + 0.2).blok(s * 0.95 - 0.2, 0.46, 0.25 + t * 0.85 - 0.015, s * 0.95 + 0.2, 0.88, 0.25 + t * 0.85 + 0.015); for (const t of [-1, 1]) for (const p of [-1, 1]) for (const q of [-1, 1]) b.verf(HOUT).staaf([s * 0.95 + p * 0.17, 0, 0.25 + t * 0.66 + q * 0.17], [s * 0.95 + p * 0.16, 0.43, 0.25 + t * 0.66 + q * 0.16], 0.016, 3); }
  return b.bouw();
}

export function bouwAankleding(plekken: Plek[]): Groep[] {
  let z = 11; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, van = (s: number) => plekken.filter(p => p.soort === s);
  // hoek is wiskundig (oost = 0); een vorm die langs x ligt, draait daar gewoon in mee
  const groep = (vorm: BufferGeometry, lijst: { x: number; y: number; z?: number; hoek: number; tint?: Kleur; maat?: number }[]): Groep => ({ vorm, plek: Float32Array.from(lijst.flatMap(p => [p.x, p.z ?? 0, -p.y, p.hoek])), tint: Float32Array.from(lijst.flatMap(p => [...(p.tint ?? VERF).map(v => v / 255), p.maat ?? 1])) });
  van(0).forEach(omDeBoom); const klanten = new Map<Plek, number>(), raakt = (p: Plek) => { for (let d = 0; d <= Math.max(p.extra, 0); d += 0.5) if (inMarkt(p.x + Math.cos(p.hoek) * d, p.y + Math.sin(p.hoek) * d, 0.6)) return true; return false; };
  for (const p of van(0)) if (raakt(p) && klanten.size < KLANTEN.length) { klanten.set(p, klanten.size); p.extra = 0; } // wie over de markt liep, blijft daar nu staan kijken
  const lijn: (Plek & { v: Vorm; tint: Kleur; maat: number; klant?: number })[] = van(0).map(p => { const v: Vorm = rnd() < 0.12 ? 'kind' : VORMEN[Math.floor(rnd() * 4)], jassen = v === 'kind' ? REGENJAS : JASSEN; return { ...p, v, klant: klanten.get(p), hoek: p.hoek + Math.PI / 2, tint: jassen[Math.floor(rnd() * jassen.length)], maat: (v === 'kind' ? 0.62 + 0.14 * rnd() : v === 'rok' || v === 'jas' ? 0.92 + 0.1 * rnd() : 0.97 + 0.12 * rnd()) + (p.extra < 3 ? POSE.staat : POSE.loopt) }; });
  for (const p of van(4)) for (const s of [-1, 1]) for (const t of [-1, 1]) { if (rnd() > 0.52) continue; // gasten op het terras
    const lx = s * 0.95, lz = 0.25 + t * 0.62, c = Math.cos(p.hoek), d = Math.sin(p.hoek); lijn.push({ soort: 0, x: p.x + c * lx + d * lz, y: p.y + d * lx - c * lz, extra: 0, v: rnd() < 0.6 ? 'jack' : 'pet', hoek: p.hoek + (t > 0 ? Math.PI : 0), tint: JASSEN[Math.floor(rnd() * JASSEN.length)], maat: 0.95 + 0.1 * rnd() + POSE.zit }); }
  for (let i = klanten.size; i < KLANTEN.length; i++) lijn.push({ soort: 0, x: 0, y: 0, extra: 0, klant: i, v: VORMEN[(i * 3) % 4], hoek: 0, tint: JASSEN[(i * 7) % JASSEN.length], maat: 0.95 + 0.013 * (i % 9) + POSE.staat });
  const mensen = VORMEN.map(v => { const wie = lijn.filter(p => p.v === v), g = groep(mens(v), wie); g.schim = mens(v, { grof: true }); g.ver = 170;
    g.loopt = Float32Array.from(wie.flatMap(p => [p.x, -p.y, Math.cos(p.hoek - Math.PI / 2), -Math.sin(p.hoek - Math.PI / 2), p.extra, ...(p.x || p.y ? [(0.8 + 0.6 * rnd()) * (v === 'kind' ? 0.8 : 1), rnd() * 60] : [1, 0])]));
    const staat = ([a, b, kijkt]: readonly number[]) => { const [x, y] = opMarkt(a, b); return [x, 0, -y, kijkt + Math.PI / 2]; }; g.wissel = wie.flatMap((p, i) => { const nr = p.klant; return nr === undefined ? [] : [{ i, plek: { goud: staat(KLANTEN[nr].goud), pijpaarde: staat(KLANTEN[nr].pijpaarde) } }]; }); zetStijl(g, 'goud'); return g; });
  return [...mensen, groep(lantaarn(), van(1)),
    { ver: 105, zacht: 20, ...groep(fiets(), van(2).flatMap(p => Array.from({ length: p.extra }, (_, i) => ({ x: p.x + Math.cos(p.hoek) * i * 0.62, y: p.y + Math.sin(p.hoek) * i * 0.62, hoek: p.hoek + 1.05 + rnd() * 0.16, tint: FIETS[Math.floor(rnd() * FIETS.length)] })))) },
    { schim: null, ...groep(sloep(), van(3).map(p => ({ ...p, z: -1.08, tint: ([[30, 62, 84], [120, 34, 38], [236, 232, 222], [44, 74, 58]] as Kleur[])[Math.floor(rnd() * 4)] }))) },
    groep(terras(), van(4).map(p => ({ ...p, tint: ([[196, 62, 50], [46, 92, 78], [222, 164, 66]] as Kleur[])[Math.floor(rnd() * 3)] })))];
}

/** Zet de mensen op de Markt bij de kramen of bij de ijsbaan. */
export function zetStijl(g: Groep, stijl: Stijl) { for (const w of g.wissel ?? []) g.plek.set(w.plek[stijl], w.i * 4); }

/** Rondjes over het ijs: een ovaal, met de neus in de rijrichting. */
export function rijd(g: Groep, tijd: number) {
  const r = g.rond!; for (let i = 0, j = 0; j < r.length; i += 4, j += 7) { const [x, z, lang, breed, draai, vaart, begin] = r.subarray(j, j + 7), a = begin + (tijd * vaart) / ((lang + breed) / 2), c = Math.cos(draai), s = Math.sin(draai), p = Math.cos(a) * lang, q = Math.sin(a) * breed, dp = -Math.sin(a) * lang, dq = Math.cos(a) * breed; g.plek.set([x + p * c - q * s, 0.05, z - p * s - q * c, Math.atan2(dp * c - dq * s, -dp * s - dq * c)], i); }
}

export const PILOOT = { x: 97.4, y: 126.4, kijkt: -0.25 }; // op de kade, vlak achter de startplek

/** De piloot met zijn bril en zender, en de twee agenten die hem komen halen. */
export function bouwFiguranten(): { piloot: Groep; agenten: Groep } {
  const HUIDTOON: Kleur = [255, 255, 0], arm = (b: Bouwer) => { for (const s of [-1, 1]) { b.verf(VERF, MAT.lijf).staaf([s * 0.19, 1.38, 0], [s * 0.25, 1.12, 0.06], 0.056, 6).staaf([s * 0.25, 1.13, 0.05], [s * 0.12, 1.1, 0.27], 0.046, 6).verf(HUIDTOON, MAT.lijf).staaf([s * 0.13, 1.1, 0.25], [s * 0.1, 1.1, 0.32], 0.036, 6); } };
  const piloot = mens('jack', { armen: false, extra: b => { arm(b); b.verf([24, 24, 28], MAT.glans).blok(-0.12, 1.59, 0.08, 0.12, 1.7, 0.21).verf([255, 170, 60], MAT.lamp).blok(-0.085, 1.625, 0.21, 0.085, 1.67, 0.215).verf([40, 42, 48]).blok(-0.13, 1.07, 0.27, 0.13, 1.13, 0.4).staaf([-0.09, 1.13, 0.36], [-0.12, 1.27, 0.4], 0.007).staaf([0.09, 1.13, 0.36], [0.12, 1.27, 0.4], 0.007); } });
  const agent = mens('jack', { extra: b => { b.verf([22, 30, 58], MAT.lijf).romp([[1.735, 0.122, 0.13], [1.77, 0.15, 0.158], [1.83, 0.15, 0.158], [1.85, 0.02, 0.02]], 10).verf([16, 18, 26], MAT.lijf).blok(-0.09, 1.728, 0.1, 0.09, 1.745, 0.23).verf([214, 232, 40], MAT.lijf); for (const y of [1.0, 1.2]) b.romp([[y, 0.196, 0.144], [y + 0.07, 0.2, 0.147]], 10); b.verf([28, 30, 36], MAT.lijf).romp([[0.85, 0.182, 0.14], [0.92, 0.184, 0.142]], 10); } });
  const g = (vorm: BufferGeometry, n: number, tint: number[]): Groep => ({ vorm, plek: Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 === 1 ? -50 : 0)), tint: Float32Array.from(Array.from({ length: n }, () => tint).flat()), schim: mens('jack', { grof: true }) });
  const p = g(piloot, 1, [0.94, 0.5, 0.16, 1.02 + POSE.staat]); p.plek.set([PILOOT.x, 0, -PILOOT.y, PILOOT.kijkt + Math.PI / 2]);
  return { piloot: p, agenten: g(agent, 2, [0.1, 0.15, 0.34, 1.04]) };
}

/** De agenten lopen vanuit de Zeugstraat naar de piloot; `deel` 1 is naast hem. */
export function zetAgenten(plek: Float32Array, deel: number | null) {
  for (const i of [0, 1]) { if (deel === null) { plek[i * 4 + 1] = -50; continue; } const s = 1 - Math.min(1, deel) ** 0.8, x = PILOOT.x - 1.35 - i * 0.5 - s * 9, y = PILOOT.y + (i ? 0.85 : -0.75) + s * (i ? 2.4 : 1.2); plek.set([x, 0, -y, Math.PI / 2 + (i ? 0.25 : -0.12)], i * 4); }
}

/** Laat de mensen heen en weer lopen over hun eigen stukje straat. */
export function loop(g: Groep, tijd: number) {
  const l = g.loopt!, p = g.plek;
  for (let i = 0, j = 0; j < l.length; i += 4, j += 7) {
    const lengte = l[j + 4]; if (lengte < 3) continue;
    const s = (tijd * l[j + 5] + l[j + 6]) % (2 * lengte), heen = s < lengte, d = heen ? s : 2 * lengte - s, h = Math.atan2(l[j + 2], l[j + 3]);
    p[i] = l[j] + l[j + 2] * d; p[i + 2] = l[j + 1] + l[j + 3] * d; p[i + 3] = heen ? h : h + Math.PI;
  }
}
