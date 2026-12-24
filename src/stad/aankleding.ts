// Wat Gouda bewoond maakt: lantaarns, fietsen, sloepen, terrassen en mensen. Elk soort is één tekenopdracht.
import { BufferGeometry } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { omDeBoom } from './kerst';
import type { Rit, Wie } from './leven';
import { inMarkt, KLANTEN, opMarkt, vuurBij } from './markt';
import { POSE, VORMEN, type Vorm } from './mensen';
import { FIETSENREK } from './stadhuis';

export interface Plek { soort: number; x: number; y: number; hoek: number; extra: number }
/** `schim` is de vorm van de slagschaduw; `null` is geen schaduw, en zonder keuze dezelfde vorm. Voorbij `ver` meter wordt niets getekend; over de laatste `zacht` meter krimpt het weg.
 *  `straal` is hoe ver één exemplaar om zijn plek heen reikt. `rond` laat iets rondjes rijden: midden x en z, halve lengte en breedte, draai, snelheid en begin. `wissel`: wie er per stijl op een andere plek staat.
 *  `rit`: wie er over een lijn rijdt, vaart of rent. `voor`: zoveel meter voor de wandelaar uit, zoals een kinderwagen. `volk`: dit zijn mensen; hier staat alleen waar ze zijn, src/stad/volk.ts en src/beeld/volk.ts tekenen ze. `beeld` en `weg`: waar een wandelaar te zien is (plek en draai) en hoe hij loopt (meters, en hoe stil hij staat). `telt`: alleen de eerste zoveel tellen mee voor het keurmerk. `mens`: iemand met iets in zijn handen, waar het toestel overheen tilt. `spiegel`: alleen in het water te zien, of juist niet. `spul`: hier staat een echt model (src/beeld/spullen.ts). `wijkt`: deze eenvoudige vorm maakt plaats zodra dat pakket met modellen binnen is. */
export interface Groep { vorm: BufferGeometry; plek: Float32Array; tint: Float32Array; loopt?: Float32Array; schim?: BufferGeometry | null; ver?: number; vanaf?: number; zacht?: number; stijl?: Stijl; straal?: number; enkelSchim?: boolean; rond?: Float32Array; wissel?: { i: number; plek: Record<Stijl, number[]> }[]; lamp?: boolean; rit?: Rit[]; voor?: number; telt?: number; mens?: boolean; spiegel?: 'alleen' | 'niet'; volk?: Rol[]; beeld?: Float32Array; weg?: Float32Array; spul?: Spul; wijkt?: Pak }
export type Stijl = 'goud' | 'pijpaarde';
export type Spul = 'kaaskraam' | 'groentekraam' | 'broodkraam' | 'orgel' | 'bloemenkar' | 'wafelkar' | 'kerstkraam' | 'slee' | 'tjalk' | 'sloep' | 'zwaan' | 'eend' | 'eendin' | 'terras';
export type Pak = 'beide' | Stijl;
/** Wat iemand draagt, en wat hij doet als dat niet uit zijn houding blijkt. `nr`: de hoeveelste klant op de Markt. */
export interface Rol { v: Vorm; doet?: 'klant' | 'terras' | 'bank' | 'boot' | 'roer' | 'bak' | 'zitje' | 'bakfiets' | 'praat' | 'luistert' | 'bal' | 'slee' | 'schaatst' | 'vist' | 'schildert' | 'speelt' | 'veegt' | 'schept' | 'zeemt'; nr?: number }
/** Voor groepen waarvan alleen de plekken tellen. */
export const LEEG = new BufferGeometry();

// Twee lantaarns stonden midden in de Stoofsteeg; die staan nu tegen de muur, zodat je erlangs kunt vliegen. Aan de westkant van het Stadhuis gaan een lantaarn
// en twee wandelaars opzij voor de luifel met fietsen. Per rij: oude plek, nieuwe plek en eventueel hoe ver iemand loopt.
const VERZET = [[127.75, 26.575, 128.65, 25.45], [151.25, 44.9, 152.3, 43.75], [36.1, 13.425, 35.345, 16.231], [34.9, 10.25, 32.594, 3.14, 26], [40.875, 29.375, 40.875, 29.375, 9]];
export const leesPlekken = (a: Int16Array): Plek[] => Array.from({ length: a.length / 5 }, (_, i) => { const x = a[i * 5 + 1] / 40, y = a[i * 5 + 2] / 40, v = VERZET.find(v => v[0] === x && v[1] === y); return { soort: a[i * 5], x: v ? v[2] : x, y: v ? v[3] : y, hoek: a[i * 5 + 3] / 400, extra: v?.[4] ?? a[i * 5 + 4] / 40 }; });

const IJZER: Kleur = [34, 44, 42], HOUT: Kleur = [150, 104, 66], VERF: Kleur = [255, 255, 255];
export const JASSEN: Kleur[] = [[52, 84, 98], [74, 66, 56], [214, 200, 172], [84, 98, 70], [132, 84, 66], [66, 66, 76], [178, 92, 58], [196, 156, 96], [104, 74, 88], [70, 88, 122]], REGENJAS: Kleur[] = [[232, 188, 66], [206, 84, 62], [84, 140, 158], [118, 150, 92]];
const FIETS: Kleur[] = [[36, 38, 42], [120, 34, 38], [40, 76, 110], [60, 96, 76], [196, 190, 176]];

export function lantaarn() {
  const b = new Bouwer().verf(IJZER, MAT.glans);
  b.ring(0, 0, 0.16, 0.13, 0, 0.5, 8).ring(0, 0, 0.07, 0.05, 0.5, 3.1, 7, 0, true).ring(0, 0, 0.1, 0.1, 2.35, 2.45, 7).staaf([-0.34, 2.72, 0], [0.34, 2.72, 0], 0.025).ring(0, 0, 0.05, 0.19, 3.1, 3.22, 6);
  b.verf([255, 214, 140], MAT.lamp).ring(0, 0, 0.16, 0.24, 3.24, 3.72, 6); b.verf(IJZER, MAT.glans).ring(0, 0, 0.29, 0.1, 3.72, 3.95, 6).ring(0, 0, 0.1, 0.02, 3.95, 4.12, 6);
  for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * Math.PI * 2; b.staaf([Math.cos(a) * 0.17, 3.22, Math.sin(a) * 0.17], [Math.cos(a) * 0.25, 3.73, Math.sin(a) * 0.25], 0.013, 3); }
  return b.bouw();
}

/** Op de Markt hangt onder elke lantaarn een grote mand met bloemen. */
export const opDeMarkt = (p: { x: number; y: number }) => Math.hypot(p.x - 38, p.y - 10) < 76;
function bloemenmand() {
  const b = new Bouwer(), R = 0.56, bloei: Kleur[] = [[206, 44, 44], [240, 236, 224], [236, 178, 62], [226, 96, 58], [240, 236, 224], [214, 58, 92]]; let z = 7; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  b.verf([44, 52, 44]).ring(0, 0, 0.12, 0.38, 1.94, 2.18, 8).verf([74, 104, 52]).romp([[2.08, 0.34, 0.34], [2.22, R, R], [2.48, R * 0.95, R * 0.95], [2.7, R * 0.6, R * 0.6], [2.8, 0.06, 0.06]], 9);
  for (let i = 0; i < 120; i++) { // bloemen rondom, elk een stompe punt die naar buiten wijst
    const a = i * 2.39996, h = -0.62 + 1.55 * ((i + 0.5) / 120), s = Math.sqrt(Math.max(0.05, 1 - Math.min(1, h * h))), n = [Math.cos(a) * s, h * 0.8, Math.sin(a) * s], q = R * (0.98 + 0.14 * rnd()), c: [number, number, number] = [n[0] * q, 2.38 + n[1] * q * 0.85, n[2] * q], g = 0.035 + 0.028 * rnd(), t = [-Math.sin(a), 0, Math.cos(a)], o = [-n[1] * Math.cos(a), s, -n[1] * Math.sin(a)];
    const punt = (u: number, v: number, w: number): [number, number, number] => [c[0] + t[0] * u + o[0] * v + n[0] * w, c[1] + o[1] * v + n[1] * w, c[2] + t[2] * u + o[2] * v + n[2] * w], k = i % 3 === 2 ? ([92, 128, 58] as Kleur) : bloei[Math.floor(rnd() * bloei.length)], top = punt(0, 0, g * 0.6), P = [punt(-g, -g, 0), punt(g, -g, 0), punt(g, g, 0), punt(-g, g, 0)]; b.verf(k); for (let j = 0; j < 4; j++) b.drie(P[(j + 1) % 4], P[j], top);
  }
  return b.bouw();
}

function wiel(b: Bouwer, x: number, r: number, n = 14) {
  const y = r + 0.02; for (let i = 0; i < n; i++) { const p = (i / n) * 6.2832, q = ((i + 1) / n) * 6.2832; b.verf([30, 30, 32]).staaf([x + Math.cos(p) * r, y + Math.sin(p) * r, 0], [x + Math.cos(q) * r, y + Math.sin(q) * r, 0], 0.018, 3); if (i % 2 === 0) b.verf([170, 172, 176], MAT.glans).staaf([x, y, 0], [x + Math.cos(p) * (r - 0.01), y + Math.sin(p) * (r - 0.01), 0], 0.004, 3); }
  return b;
}
export function fiets(licht = false) {
  const b = wiel(wiel(new Bouwer(), -0.53, 0.33), 0.53, 0.33);
  b.verf(VERF, MAT.glans); for (const [p, q] of [[[-0.53, 0.35], [-0.12, 0.3]], [[-0.12, 0.3], [-0.2, 0.86]], [[-0.53, 0.35], [-0.2, 0.8]], [[-0.12, 0.3], [0.36, 0.78]], [[-0.2, 0.78], [0.36, 0.82]], [[0.53, 0.35], [0.33, 1.0]]] as const) b.staaf([p[0], p[1], 0], [q[0], q[1], 0], 0.02, 4);
  b.verf([44, 34, 28]).blok(-0.34, 0.88, -0.07, -0.08, 0.95, 0.07).staaf([0.3, 1.02, -0.27], [0.3, 1.02, 0.27], 0.016, 4).verf(HOUT).blok(-0.82, 0.68, -0.08, -0.42, 0.71, 0.08);
  if (licht) b.verf([255, 226, 160], MAT.lamp).blok(0.4, 0.78, -0.035, 0.46, 0.85, 0.035).verf([214, 40, 36], MAT.lamp).blok(-0.86, 0.6, -0.03, -0.83, 0.65, 0.03); // wie rijdt heeft licht
  return b.bouw();
}

export function sloep() {
  const b = new Bouwer(), n = 8, L = 2.5, B = 0.85, rand: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return [-L + 2 * L * s, B * (s < 0.15 ? 0.72 + s * 1.9 : Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.15) / 0.85, 2.6))))]; });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const [x0, w0] = rand[i], [x1, w1] = rand[i + 1], y0 = 0.42 + 0.14 * (i / n) ** 2, y1 = 0.42 + 0.14 * ((i + 1) / n) ** 2; const p = (x: number, y: number, z: number): [number, number, number] => [x, y, s * z];
    const zet = (...v: [number, number, number][]) => b.vlak(...(s > 0 ? v : v.reverse())); b.verf(VERF, MAT.glans); zet(p(x0, -0.1, w0 * 0.72), p(x1, -0.1, w1 * 0.72), p(x1, y1, w1), p(x0, y0, w0)); b.verf([238, 226, 200]); zet(p(x0, y0, w0), p(x1, y1, w1), p(x1, y1 + 0.02, w1 * 0.88), p(x0, y0 + 0.02, w0 * 0.88)); b.verf(HOUT); zet(p(x1, 0.12, w1 * 0.7), p(x0, 0.12, w0 * 0.7), p(x0, y0 + 0.02, w0 * 0.88), p(x1, y1 + 0.02, w1 * 0.88)); zet(p(x0, 0.12, 0), p(x0, 0.12, w0 * 0.7), p(x1, 0.12, w1 * 0.7), p(x1, 0.12, 0)); }
  b.verf(VERF, MAT.glans).vlak([-L, -0.1, -B * 0.52], [-L, -0.1, B * 0.52], [-L, 0.42, B * 0.72], [-L, 0.42, -B * 0.72]); b.verf([206, 186, 150]).blok(-1.9, 0.3, -0.6, -1.5, 0.36, 0.6).blok(-0.3, 0.3, -0.7, 0.05, 0.36, 0.7).blok(-0.3, 0.36, -0.7, -0.2, 0.36, 0.7).verf([52, 56, 60], MAT.glans).blok(-2.72, 0.1, -0.14, -2.45, 0.75, 0.14);
  return b;
}

/** De parasol van een terras: tussen acht baleinen hangt het doek een beetje door. Op elke tafel staat een lichtje. */
function parasol() {
  const b = new Bouwer(), n = 16, R = 1.45, hoog = (r: number, i: number) => 2.74 - 0.46 * r - 0.05 * (i % 2) * r * (0.4 + r), P = (i: number, r: number, y = hoog(r, i)): [number, number, number] => { const a = (i / n) * 2 * Math.PI, u = R * r * (i % 2 ? 0.965 : 1); return [Math.cos(a) * u, y, Math.sin(a) * u]; };
  b.verf(HOUT).ring(0, 0, 0.028, 0.028, 0, 2.78, 8, 0.5, true).ring(0, 0, 0.045, 0.012, 2.72, 2.86, 8).verf([90, 90, 94], MAT.steen).ring(0, 0, 0.27, 0.25, 0, 0.09, 12).schijf(0, 0.09, 0, 0.25, 12).ring(0, 0, 0.05, 0.05, 0.09, 0.42, 8);
  for (let i = 0; i < n; i++) { b.verf(Math.floor(i / 2) % 2 ? [244, 238, 224] : VERF, MAT.doek).vlak(P(i, 0.5), P(i, 0.02), P(i + 1, 0.02), P(i + 1, 0.5)).vlak(P(i, 1), P(i, 0.5), P(i + 1, 0.5), P(i + 1, 1)).vlak(P(i, 1, hoog(1, i) - (i % 2 ? 0.19 : 0.13)), P(i, 1), P(i + 1, 1), P(i + 1, 1, hoog(1, i + 1) - (i % 2 ? 0.13 : 0.19))); if (i % 2 === 0) b.verf(HOUT).staaf([0, 2.3, 0], P(i, 0.62, hoog(0.62, i) - 0.03), 0.009, 3); }
  for (const s of [-1, 1]) b.verf([255, 190, 96], MAT.lamp).ring(s * 0.95 + 0.17, 0.25, 0.028, 0.024, 0.715, 0.78, 6);
  return b.bouw();
}
/** Zijn twee tafels, met aan elke tafel twee stoelen. */
function tafels() {
  const b = new Bouwer(); for (const s of [-1, 1]) { b.verf([66, 70, 74], MAT.glans).ring(s * 0.95, 0.25, 0.03, 0.03, 0, 0.72, 5).verf([226, 214, 190]).ring(s * 0.95, 0.25, 0.34, 0.34, 0.72, 0.75, 10).schijf(s * 0.95, 0.75, 0.25, 0.34, 10); for (const t of [-1, 1]) b.verf(HOUT).blok(s * 0.95 - 0.2, 0.42, 0.25 + t * 0.66 - 0.2, s * 0.95 + 0.2, 0.46, 0.25 + t * 0.66 + 0.2).blok(s * 0.95 - 0.2, 0.46, 0.25 + t * 0.85 - 0.015, s * 0.95 + 0.2, 0.88, 0.25 + t * 0.85 + 0.015); for (const t of [-1, 1]) for (const p of [-1, 1]) for (const q of [-1, 1]) b.verf(HOUT).staaf([s * 0.95 + p * 0.17, 0, 0.25 + t * 0.66 + q * 0.17], [s * 0.95 + p * 0.16, 0.43, 0.25 + t * 0.66 + q * 0.16], 0.016, 3); }
  return b.bouw();
}

/** Een fiets als schaduw: platte ringen en een paar strepen. */
function fietsschim() {
  const b = new Bouwer(), P = (x: number, y: number): [number, number, number] => [x, y, 0], n = 10; for (const x of [-0.53, 0.53]) for (let i = 0; i < n; i++) { const p = (i / n) * 6.2832, q = ((i + 1) / n) * 6.2832; b.vlak(P(x + Math.cos(p) * 0.31, 0.35 + Math.sin(p) * 0.31), P(x + Math.cos(p) * 0.355, 0.35 + Math.sin(p) * 0.355), P(x + Math.cos(q) * 0.355, 0.35 + Math.sin(q) * 0.355), P(x + Math.cos(q) * 0.31, 0.35 + Math.sin(q) * 0.31)); }
  for (const [x0, y0, x1, y1] of [[-0.53, 0.35, -0.12, 0.3], [-0.12, 0.3, -0.2, 0.9], [-0.12, 0.3, 0.36, 0.78], [-0.2, 0.78, 0.36, 0.82], [0.53, 0.35, 0.33, 1.02], [-0.82, 0.7, -0.42, 0.7], [-0.34, 0.92, -0.08, 0.92]]) { const l = Math.hypot(x1 - x0, y1 - y0), u = ((y0 - y1) / l) * 0.022, v = ((x1 - x0) / l) * 0.022; b.vlak(P(x0 - u, y0 - v), P(x1 - u, y1 - v), P(x1 + u, y1 + v), P(x0 + u, y0 + v)); } b.blok(0.28, 1.0, -0.27, 0.32, 1.04, 0.27);
  return b.bouw();
}
export const FIETSSCHIM = fietsschim();

/** `erbij`: wie er in de straten bij komt (src/stad/leven.ts). Zij staan achteraan, zodat iedereen die er al was dezelfde blijft. */
export function bouwAankleding(plekken: Plek[], erbij: Wie[] = []): Groep[] {
  let z = 11; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, van = (s: number) => plekken.filter(p => p.soort === s);
  // hoek is wiskundig (oost = 0); een vorm die langs x ligt, draait daar gewoon in mee
  const groep = (vorm: BufferGeometry, lijst: { x: number; y: number; z?: number; hoek: number; tint?: Kleur; maat?: number }[]): Groep => ({ vorm, plek: Float32Array.from(lijst.flatMap(p => [p.x, p.z ?? 0, -p.y, p.hoek])), tint: Float32Array.from(lijst.flatMap(p => [...(p.tint ?? VERF).map(v => v / 255), p.maat ?? 1])) });
  van(0).forEach(omDeBoom); const klanten = new Map<Plek, number>(), raakt = (p: Plek) => { for (let d = 0; d <= Math.max(p.extra, 0); d += 0.5) if (inMarkt(p.x + Math.cos(p.hoek) * d, p.y + Math.sin(p.hoek) * d, 0.6)) return true; return false; };
  for (const p of van(0)) if (raakt(p) && klanten.size < KLANTEN.length) { klanten.set(p, klanten.size); p.extra = 0; } // wie over de markt liep, blijft daar nu staan kijken
  const lijn: (Plek & { v: Vorm; tint: Kleur; maat: number; klant?: number; nieuw?: Wie; doet?: Rol['doet'] })[] = van(0).map(p => { const v: Vorm = rnd() < 0.12 ? 'kind' : VORMEN[Math.floor(rnd() * 7)], jassen = v === 'kind' ? REGENJAS : JASSEN; return { ...p, v, klant: klanten.get(p), hoek: p.hoek + Math.PI / 2, tint: jassen[Math.floor(rnd() * jassen.length)], maat: (v === 'kind' ? 0.62 + 0.14 * rnd() : v === 'rok' || v === 'jas' ? 0.92 + 0.1 * rnd() : 0.97 + 0.12 * rnd()) + (p.extra < 3 ? POSE.staat : POSE.loopt) }; });
  for (const p of van(4)) for (const s of [-1, 1]) for (const t of [-1, 1]) { if (rnd() > 0.52) continue; // gasten op het terras
    const lx = s * 0.95, lz = 0.25 + t * 0.62, c = Math.cos(p.hoek), d = Math.sin(p.hoek); lijn.push({ soort: 0, x: p.x + c * lx + d * lz, y: p.y + d * lx - c * lz, extra: 0, v: (['jack', 'trui', 'colbert', 'pet'] as const)[Math.floor(rnd() * 4)], hoek: p.hoek + (t > 0 ? Math.PI : 0), tint: JASSEN[Math.floor(rnd() * JASSEN.length)], maat: 0.95 + 0.1 * rnd() + POSE.zit, doet: 'terras' }); }
  for (let i = klanten.size; i < KLANTEN.length; i++) lijn.push({ soort: 0, x: 0, y: 0, extra: 0, klant: i, v: VORMEN[(i * 3) % 7], hoek: 0, tint: JASSEN[(i * 7) % JASSEN.length], maat: 0.95 + 0.013 * (i % 9) + POSE.staat });
  for (const n of [...erbij].sort((a, b) => Number(!!a.rit) - Number(!!b.rit))) lijn.push({ soort: 0, x: n.x, y: n.y, hoek: n.w, extra: n.lang ?? 0, v: n.v, tint: n.tint, maat: n.maat, nieuw: n, doet: n.doet });
  const mensen = VORMEN.map(v => { const wie = lijn.filter(p => p.v === v), g = groep(LEEG, wie); g.volk = wie.map(p => ({ v, doet: p.klant === undefined ? p.doet : 'klant', nr: p.klant }));
    g.loopt = Float32Array.from(wie.filter(p => !p.nieuw?.rit).flatMap(p => [p.x, -p.y, Math.cos(p.hoek - Math.PI / 2), -Math.sin(p.hoek - Math.PI / 2), p.extra, ...(p.nieuw ? [p.nieuw.vaart ?? 1, p.nieuw.begin ?? 0] : p.x || p.y ? [(0.8 + 0.6 * rnd()) * (v === 'kind' ? 0.8 : 1), rnd() * 60] : [1, 0])]));
    g.telt = g.loopt.length / 7; g.rit = wie.flatMap((p, i) => (p.nieuw?.rit ? [{ ...p.nieuw.rit, i }] : []));
    const staat = ([a, b, kijkt]: readonly number[]) => { const [x, y] = opMarkt(a, b); return [x, 0, -y, kijkt + Math.PI / 2]; }; g.wissel = wie.flatMap((p, i) => { const nr = p.klant; return nr === undefined ? [] : [{ i, plek: { goud: staat(KLANTEN[nr].goud), pijpaarde: staat(KLANTEN[nr].pijpaarde) } }]; }); zetStijl(g, 'goud'); zacht(g); return g; });
  return [...mensen, { ...groep(lantaarn(), van(1)), lamp: true }, { stijl: 'goud', ver: 130, zacht: 15, ...groep(bloemenmand(), van(1).filter(opDeMarkt)) }, // in de winter hangen daar kransen
    { ver: 105, zacht: 20, schim: FIETSSCHIM, ...groep(fiets(), [...van(2), ...FIETSENREK].flatMap(p => Array.from({ length: p.extra }, (_, i) => ({ x: p.x + Math.cos(p.hoek) * i * 0.62, y: p.y + Math.sin(p.hoek) * i * 0.62, hoek: p.hoek + 1.05 + rnd() * 0.16, tint: FIETS[Math.floor(rnd() * FIETS.length)] })))) },
    { schim: null, spul: 'sloep', wijkt: 'beide', ...groep(sloep().bouw(), van(3).map(p => ({ ...p, z: -1.08, tint: ([[30, 62, 84], [120, 34, 38], [236, 232, 222], [44, 74, 58]] as Kleur[])[Math.floor(rnd() * 4)] }))) },
    ...(stel => [false, true].flatMap((vuur): Groep[] => { const l = stel.filter(p => vuur === !!vuurBij(p.x, p.y, 1.5)), als = { ...(vuur && { stijl: 'goud' as const }) }; return [{ ...als, ...groep(parasol(), l) }, { ...als, wijkt: 'beide', ...groep(tafels(), l) }, { ...als, spul: 'terras', ...groep(LEEG, l.flatMap(p => [-0.95, 0.95].map(s => ({ ...p, x: p.x + Math.cos(p.hoek) * s + Math.sin(p.hoek) * 0.25, y: p.y + Math.sin(p.hoek) * s - Math.cos(p.hoek) * 0.25 })))) }]; }))(van(4).map(p => ({ ...p, tint: ([[196, 62, 50], [46, 92, 78], [222, 164, 66]] as Kleur[])[Math.floor(rnd() * 3)] })))]; // waar 's winters een vuurkorf brandt staat dan geen terras
}

/** Zet de mensen op de Markt bij de kramen of bij de ijsbaan. */
export function zetStijl(g: Groep, stijl: Stijl) { for (const w of g.wissel ?? []) g.plek.set(w.plek[stijl], w.i * 4); }

/** Rondjes over het ijs: een ovaal, met de neus in de rijrichting. */
export function rijd(g: Groep, tijd: number) {
  const r = g.rond!; for (let i = 0, j = 0; j < r.length; i += 4, j += 7) { const [x, z, lang, breed, draai, vaart, begin] = r.subarray(j, j + 7), a = begin + (tijd * vaart) / ((lang + breed) / 2), c = Math.cos(draai), s = Math.sin(draai), p = Math.cos(a) * lang, q = Math.sin(a) * breed, dp = -Math.sin(a) * lang, dq = Math.cos(a) * breed; g.plek.set([x + p * c - q * s, 0.05, z - p * s - q * c, Math.atan2(dp * c - dq * s, -dp * s - dq * c)], i); }
}

/** Zoveel meter voor het eind van zijn stukje straat houdt iemand in om zich om te draaien. */
const OM = 0.75;
/** Bereidt een groep wandelaars voor op zacht omdraaien. */
export function zacht(g: Groep): Groep { if (g.loopt?.length) { g.beeld = g.plek.slice(); g.weg = new Float32Array((g.loopt.length / 7) * 2); } return g; }

/** Laat de mensen heen en weer lopen over hun eigen stukje straat. `plek` keert aan het eind meteen om, en daar rekent het spel mee; te zien is `beeld`, dat inhoudt, draait en terugloopt. */
export function loop(g: Groep, tijd: number) {
  const l = g.loopt!, p = g.plek, q = g.beeld, w = g.weg;
  for (let i = 0, j = 0; j < l.length; i += 4, j += 7) {
    const lengte = l[j + 4]; if (lengte < 3) { if (q) for (let k = 0; k < 4; k++) q[i + k] = p[i + k]; continue; }
    const al = tijd * l[j + 5] + l[j + 6], s = al % (2 * lengte), heen = s < lengte, d = (heen ? s : 2 * lengte - s) + (g.voor ? (heen ? g.voor : -g.voor) : 0), h = Math.atan2(l[j + 2], l[j + 3]);
    p[i] = l[j] + l[j + 2] * d; p[i + 2] = l[j + 1] + l[j + 3] * d; p[i + 3] = heen ? h : h + Math.PI; if (!q || !w) continue;
    const k = Math.round(al / lengte), u = al - k * lengte, v = Math.abs(u), rem = v < OM, bij = rem ? (v * v) / (2 * OM) + OM / 2 : v, t = Math.min(1, Math.max(0, (u + OM) / (2 * OM))), e = k % 2 ? lengte - bij : bij, a = h + ((k % 2 ? 0 : 1) + t * t * (3 - 2 * t)) * Math.PI * (Math.floor(l[j + 6] * 7) % 2 ? 1 : -1), voor = g.voor ?? 0;
    q[i] = l[j] + l[j + 2] * e + Math.sin(a) * voor; q[i + 1] = p[i + 1]; q[i + 2] = l[j + 1] + l[j + 3] * e + Math.cos(a) * voor; q[i + 3] = a; w[(i / 4) * 2] = k * (lengte - OM) + Math.sign(u) * (rem ? (v * v) / (2 * OM) : v - OM / 2); w[(i / 4) * 2 + 1] = rem ? 1 - v / OM : 0;
  }
}
