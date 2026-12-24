// Wat er in Amstelveen staat en beweegt: verkeer op de A9 en in de straten, geparkeerde auto's, lantaarns, verkeerslichten, fietsers en wandelaars, en het groen op de daktuinen.
import { bouwAankleding, fiets, FIETSSCHIM, JASSEN, type Groep, type Plek } from '../../stad/aankleding';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { Dieren } from '../../stad/dieren';
import { maakLijn, rijdRit, type Lijn, type Rit, type Wie } from '../../stad/leven';
import { POSE, VORMEN } from '../../stad/mensen';
import { Kist } from '../../stad/modellen';
import { DING, type Ding } from '../../stad/straat';
import { auto, autoschim, LAADBAK, LAKKEN } from './autos';
import leven from './data/leven.json';
import verkeer from './data/verkeer.json';
import { kans } from './gevels';
import { bouwKerst } from './kerst';
import { binnen, EILAND, KERNEN, OPRIT, PEIL, TUIN, TUINRAND, VINNEN } from './kpmg';
import { KERSTBOOM } from './markt';
import type { P2 } from './schil';
import type { Terrein } from './terrein';
import { boomCode, boomMaat } from './tuin';

const kwart = Math.PI / 2, WIT: Kleur = [255, 255, 255], STAAL: Kleur = [146, 150, 154], FIETS: Kleur[] = [[30, 32, 36], [120, 34, 38], [36, 74, 108], [54, 94, 74], [206, 200, 184]];
/** Hoe hoog je staat op en om het gebouw. */
export const vloer = (x: number, y: number) => (binnen(EILAND, x, y) ? PEIL.oprit + 0.5 : binnen(OPRIT, x, y) ? PEIL.oprit : HAL.some(h => binnen(h, x, y)) ? 3 : binnen(TUIN, x, y) ? PEIL.tuin : 0);
const HAL: P2[][] = [[[-3, 5.5], [5, -4], [13.5, -13], [17.5, -23.5], [28.5, -31], [32, -40], [22, -35], [12, -28], [7, -20], [4, -14], [-4, -6]]];
/** De omtrek van het gebouw zelf, ruim: daar kan geen boom staan. */
const GEBOUW: P2[][] = [[[-170, 28], [-118, 28], [-100, 43], [-84, 48], [-60, 45], [-20, 34], [0, 26], [16, 10], [20, -16], [34, -30], [61, -51], [68, -43], [48, -12], [50, 4], [62, 20], [100, 38], [98, 50], [40, 48], [0, 52], [-30, 57], [-60, 66], [-86, 74], [-108, 85], [-152, 112], [-158, 98], [-130, 76], [-124, 58], [-170, 46]]];

/** Verhoogt wat op het dek en in de bakken staat, en vult de daktuinen aan met struiken langs de rand. */
export function metDaktuin(a: Int16Array): Int16Array {
  const uit: number[] = [], zet = (x: number, y: number, straal: number, soort: number, trede: number) => uit.push(Math.round(x * 40), Math.round(y * 40), boomCode(straal, soort, trede));
  for (let i = 0; i < a.length; i += 3) { const x = a[i] / 40, y = a[i + 1] / 40, { straal, soort } = boomMaat(a[i + 2]); if (GEBOUW.some(g => binnen(g, x, y)) || Math.hypot(x - KERSTBOOM.x, y - KERSTBOOM.y) < 6) continue; const h = vloer(x, y); if (h === PEIL.oprit || h === 3) continue; if (h > 0) zet(x, y, Math.min(straal, 2.6), soort, h > 4 ? 2 : 1); else uit.push(a[i], a[i + 1], a[i + 2]); }
  let n = 0; for (const k of [TUINRAND.oost, TUINRAND.west]) for (const rij of [1.7, 4.2]) for (let u = 3; u < k.lang - 3; u += 2.1 + 1.3 * kans(n, 1), n++) { const o = k.op(u); if (kans(n, 2) < 0.24) continue; zet(o.x - o.nx * (rij + kans(n, 3)), o.y - o.ny * (rij + kans(n, 3)), 0.9 + 0.8 * kans(n, 4), kans(n, 5) < 0.7 ? 2 : 4, 2); }
  for (let i = 0; i < 34; i++) { const x = -78 + 62 * kans(i, 11), y = -8 + 27 * kans(i, 12); if (!binnen(EILAND, x, y) || Math.hypot(x - KERSTBOOM.x, y - KERSTBOOM.y) < 5) continue; zet(x, y, 0.8 + 0.7 * kans(i, 13), kans(i, 14) < 0.6 ? 2 : 4, 1); }
  return Int16Array.from(uit);
}

const groep = (vorm: Groep['vorm'], l: { x?: number; y?: number; h?: number; w?: number; tint?: Kleur; maat?: number; rit?: Omit<Rit, 'i'> }[], meer: Partial<Groep> = {}): Groep => {
  const rit = l.flatMap((e, i) => (e.rit ? [{ i, ...e.rit }] : [])), g: Groep = { vorm, plek: Float32Array.from(l.flatMap(e => [e.x ?? 0, e.h ?? 0, -(e.y ?? 0), e.w ?? 0])), tint: Float32Array.from(l.flatMap(e => [...(e.tint ?? WIT).map(v => v / 255), e.maat ?? 1])), ...meer }; if (rit.length) { g.rit = rit; rijdRit(g, 0); } return g; };
/** Dichtbij met alles eraan, verderop dezelfde auto in minder vlakken. */
const wagens = (soort: number, l: Parameters<typeof groep>[1], schim: boolean): Groep[] => { if (!l.length) return []; const straal = [2.4, 3, 8, 6.6][soort], g = groep(auto(soort), l, { ver: 75, straal, schim: null }), s = schim ? { schim: autoschim(soort) } : { schim: null }; return [{ ...g, ...s }, { vorm: auto(soort, true), plek: g.plek, tint: g.tint, vanaf: 75, ver: 480, straal, schim: null }]; };

function verkeersgroepen(t: Terrein): Groep[] {
  const LIJN: Lijn[] = verkeer.lijnen.map(p => maakLijn(Array.from({ length: p.length / 2 }, (_, j): [number, number] => [p[j * 2] / 10, -p[j * 2 + 1] / 10]), 1.5)), { p } = LIJN[0], n = p.length / 2;
  /** Elke rijstrook van de A9 volgt zelf het talud: naast een afrit ligt de ene strook lager dan de andere. */
  const STROOK = Object.fromEntries([-36, 0, 36].map(zij => [zij, { ...LIJN[0], h: Float32Array.from({ length: n }, (_, j) => { const a = ((j + n - 1) % n) * 2, b = ((j + 1) % n) * 2, dx = p[b] - p[a], dz = p[b + 1] - p[a + 1], m = Math.hypot(dx, dz) || 1; return t.op(p[j * 2] + (dz / m) * (zij / 10), -p[j * 2 + 1] + (dx / m) * (zij / 10)) + 0.05; }) }]));
  const snel = (l: number, zij: number) => (l ? LIJN[l].lang / 330 : zij < 0 ? 22 : zij > 0 ? 29 : 25.5), per = [0, 1].map(() => [[], [], [], []] as Parameters<typeof groep>[1][]);
  (verkeer.wie as number[][]).forEach(([l, zij, start, soort], n) => per[l ? 1 : 0][soort].push({ tint: soort === 3 ? [214, 222, 226] : soort === 2 || (soort === 1 && kans(n, 3) < 0.7) ? LAADBAK[Math.floor(kans(n, 1) * (soort === 1 ? 2 : 6))] : LAKKEN[Math.floor(kans(n, 1) * LAKKEN.length)], maat: 0.97 + 0.06 * kans(n, 2), rit: { lijn: l ? LIJN[l] : STROOK[zij], start, snel: snel(l, zij), voor: 0, zij: zij / 10, y: l ? 0.03 : 0, draai: 0, neus: l ? 2.4 : 6, hop: 0, deint: 0 } }));
  return per.flatMap((s, stad) => s.flatMap((l, soort) => wagens(soort, l, stad > 0)));
}

/** Een straatlantaarn: een dunne mast met een platte kop die over de weg steekt. */
function lichtmast() { const b = new Bouwer().verf([112, 118, 122], MAT.glans).ring(0, 0, 0.085, 0.05, 0, 4.9, 7, 0, true).staaf([0, 4.86, 0], [0.62, 5.0, 0], 0.035, 5).blok(0.42, 4.97, -0.13, 1.12, 5.05, 0.13, 'o').verf([255, 236, 204], MAT.lamp).vlak([0.46, 4.965, -0.11], [1.08, 4.965, -0.11], [1.08, 4.965, 0.11], [0.46, 4.965, 0.11]); return b.bouw(); }
/** De hoge masten in de middenberm van de A9. */
function snelwegmast() { const b = new Bouwer().verf([132, 138, 142], MAT.glans).ring(0, 0, 0.16, 0.08, -0.2, 13.4, 6, 0, true); for (const s of [1, -1]) b.verf([132, 138, 142], MAT.glans).staaf([0, 13.3, 0], [s * 1.7, 13.7, 0], 0.05, 4).blok(s * 2.0 - 0.5, 13.66, -0.16, s * 2.0 + 0.5, 13.78, 0.16, 'o').verf([255, 232, 196], MAT.lamp).vlak([s * 2 - 0.44, 13.65, -0.13], [s * 2 + 0.44, 13.65, -0.13], [s * 2 + 0.44, 13.65, 0.13], [s * 2 - 0.44, 13.65, 0.13]); return b.bouw(); }

/** Verkeerslichten met de zwart-wit gestreepte paal. `kijkt` is de kant waar het licht naartoe schijnt. */
const LICHTEN: [x: number, y: number, kijkt: number, arm: number, groen: boolean][] = [[86, -76, 2.8, 6, false], [98, -130, 2.8, 0, false], [92, -122, 2.8, 5, false], [146, -98, -0.35, 6, false], [128, -74, 1.2, 7, true], [104, -133, -1.8, 5, true], [118, -78, 1.2, 0, true], [-214, 31, -0.2, 6, true], [-262, 31, 2.8, 6, true], [-222, -7, -1.9, 4, false], [-261, 1, 2.8, 0, true], [146, 64, -1.9, 5, true], [208, 72, 1.2, 5, true], [159, 93, 2.8, 6, false], [272, 346, 1.2, 6, true], [318, 312, -1.9, 6, true]];
function verkeerslicht(b: Bouwer, [x, y, kijkt, arm, groen]: (typeof LICHTEN)[number]) {
  const h = arm ? 5.4 : 3.1, w = kijkt + kwart; b.zet(x, 0, -y, w); for (let i = 0; i < Math.round(h / 0.45); i++) b.verf(i % 2 ? [236, 236, 232] : [28, 28, 30], MAT.glans).ring(0, 0, 0.075, 0.075, i * 0.45, (i + 1) * 0.45, 6, 0, true); if (arm) b.verf([32, 32, 34], MAT.glans).staaf([0, h, 0], [arm, h + 0.35, 0], 0.055, 5);
  const kop = (kx: number, ky: number) => { b.verf([22, 22, 24], MAT.mat).blok(kx - 0.24, ky, -0.12, kx + 0.24, ky + 1.0, 0.1); ([[220, 34, 26], [240, 160, 30], [44, 210, 120]] as Kleur[]).forEach((k, i) => { const aan = groen ? i === 2 : i === 0; b.verf(aan ? k : [k[0] * 0.2, k[1] * 0.2, k[2] * 0.2], aan ? MAT.lamp : MAT.mat).rondel(kx, ky + 0.82 - i * 0.32, 0.105, 0.105, 9); }); }; kop(0.32, 2.2); if (arm) kop(arm, h - 0.55); b.zet();
}
/** Een bushokje van glas met een bankje. */
function abri(b: Bouwer, x: number, y: number, hoek: number) { b.zet(x, 0.02, -y, hoek).verf([70, 76, 82], MAT.glans).blok(-2.2, 2.35, -0.85, 2.2, 2.47, 0.75).verf(STAAL, MAT.glans); for (const s of [-2.05, 0, 2.05]) b.blok(s - 0.04, 0, -0.8, s + 0.04, 2.35, -0.72); b.verf([150, 172, 180], MAT.glans).blok(-2.05, 0.35, -0.77, 2.05, 2.2, -0.75).verf([140, 104, 72]).blok(-1.4, 0.44, -0.62, 1.1, 0.5, -0.22).verf([226, 232, 236], MAT.lamp).blok(1.5, 0.5, -0.66, 1.98, 2.1, -0.56).zet(); }
/** Een portaal over de snelweg met blauwe borden, vijfenhalve meter boven het asfalt. Er staat niets op dan pijlen: verzonnen bestemmingen horen hier niet. */
function portaal(b: Bouwer, x: number, y0: number, y1: number, hoek: number, t: Terrein, bots: Bouwer) {
  const l = y1 - y0, h = Math.max(...Array.from({ length: 19 }, (_, i) => t.op(x, y0 + (l * i) / 18))) + 6.1, midden = (y0 + y1) / 2; b.zet(x, 0, -midden, hoek); bots.zet(x, 0, -midden, hoek); for (const s of [-1, 1]) { const voet = t.op(x, midden + (s * l) / 2) - 0.3; b.verf(STAAL, MAT.glans).blok(-0.18, voet, -s * l / 2 - 0.18, 0.18, h + 0.9, -s * l / 2 + 0.18); bots.blok(-0.18, voet, -s * l / 2 - 0.18, 0.18, h + 0.9, -s * l / 2 + 0.18); }
  for (const [dx, dy] of [[-0.35, 0], [0.35, 0], [-0.35, 0.8], [0.35, 0.8]]) b.staaf([dx, h + dy, -l / 2], [dx, h + dy, l / 2], 0.05, 4); for (let i = 0; i < l / 1.6; i++) { const z = -l / 2 + i * 1.6; b.staaf([-0.35, h, z], [-0.35, h + 0.8, z + 0.8], 0.03, 3).staaf([0.35, h + 0.8, z + 0.8], [0.35, h, z + 1.6], 0.03, 3); } bots.blok(-0.45, h - 0.5, -l / 2, 0.45, h + 2.4, l / 2);
  for (const [z, breed, kant] of [[-l * 0.3, 7, 1], [-l * 0.12, 4.6, 1], [l * 0.16, 4.6, -1], [l * 0.33, 7, -1]] as const) { const X = 0.46 * kant, P = (u: number, v: number, d = 0): [number, number, number] => [X + d * kant, h - 0.6 + v, z - u * kant]; b.verf([240, 242, 244], MAT.glans).vlak(P(-breed / 2, 0), P(breed / 2, 0), P(breed / 2, 3), P(-breed / 2, 3)).verf([18, 72, 152], MAT.glans).vlak(P(-breed / 2 + 0.1, 0.1, 0.02), P(breed / 2 - 0.1, 0.1, 0.02), P(breed / 2 - 0.1, 2.9, 0.02), P(-breed / 2 + 0.1, 2.9, 0.02)).verf([244, 246, 248], MAT.glans);
    for (const u of breed > 6 ? [-1.8, 1.8] : [0]) b.vlak(P(u - 0.09, 1.0, 0.04), P(u + 0.09, 1.0, 0.04), P(u + 0.09, 2.3, 0.04), P(u - 0.09, 2.3, 0.04)).drie(P(u, 0.45, 0.04), P(u + 0.42, 1.05, 0.04), P(u - 0.42, 1.05, 0.04)); b.verf([120, 124, 128]).vlak(P(breed / 2, 0, -0.02), P(-breed / 2, 0, -0.02), P(-breed / 2, 3, -0.02), P(breed / 2, 3, -0.02)); } b.zet(); bots.zet();
}

export interface Inrichting { groepen: Groep[]; dieren: Dieren }
/** `los` is wat vaststaat, `bots` waar je tegenaan vliegt. */
export function richtIn(modellen: ArrayBuffer, parkeer: Int16Array, t: Terrein, los: Bouwer, bots: Bouwer): Inrichting {
  const k = new Kist(modellen); LICHTEN.forEach(l => verkeerslicht(los, l)); for (const [x, y, h] of [[-92, -10.5, -0.27], [-78, -31, -0.27 + Math.PI], [120, 40, 1.27], [166, -22, 1.27 + Math.PI]]) abri(los, x, y, h);
  portaal(los, -214, 184, 254, 0.31, t, bots); portaal(los, 292, 58, 130, 0.23, t, bots);
  for (const l of leven.rails) for (let i = 0; i + 3 < l.length; i += 2) { // de vangrail: een balk op paaltjes
    const [x0, y0, x1, y1] = [l[i], l[i + 1], l[i + 2], l[i + 3]].map(v => v / 10), lang = Math.hypot(x1 - x0, y1 - y0), h0 = t.langsDek(x0, y0), h1 = t.langsDek(x1, y1); if (lang > 12) continue; los.zet().verf([176, 180, 184], MAT.glans); const n: P2 = [(y1 - y0) / lang * 0.05, -(x1 - x0) / lang * 0.05];
    for (const s of [1, -1]) { const P = (e: number, v: number): [number, number, number] => [(e ? x1 : x0) + n[0] * s, (e ? h1 : h0) + v, -((e ? y1 : y0) + n[1] * s)]; const p = [P(0, 0.46), P(1, 0.46), P(1, 0.78), P(0, 0.78)]; los.vlak(...(s > 0 ? p : p.reverse())); } los.staaf([x0, h0 - 0.1, -y0], [x0, h0 + 0.7, -y0], 0.05, 3); }

  // wandelaars: uit de lijst, en met de hand bij de ingang, op het dek en in de tuinen
  const eigen: Plek[] = [[-5.4, -9.2, 0.9, 0], [-4.2, -8.2, -2.2, 0], [9.5, -21, -0.9, 0], [-22, 11.5, 2.7, 24], [-60, 24.6, -0.2, 20], [-92, 24, -0.1, 14], [8, -33, -0.6, 9], [88, -12, 1.2, 0], [89.4, -10.8, -2, 0], [92.5, -4, 1.45, 16], [70, 18, 0.2, 12], [57, -20, 0.9, 9], [-152, 61.4, 1.4, 0], [-151, 62.6, -1.7, 0], [-170, 66, 1.4, 14], [-146, 82, 2.4, 10], [-20, 74, 2.8, 22], [40, 58, 2.8, 18]].map(([x, y, hoek, extra]) => ({ soort: 0, x, y, hoek, extra }));
  const plekken: Plek[] = [...Array.from({ length: leven.wandelaars.length / 4 }, (_, i) => { const [x, y, h, l] = leven.wandelaars.slice(i * 4); return { soort: 0, x: x / 10, y: y / 10, hoek: h / 100, extra: l / 10 }; }), ...eigen];
  const wie: Wie[] = [], fietsen: Parameters<typeof groep>[1] = [], paden = leven.fietslijnen.map(p => maakLijn(Array.from({ length: p.length / 2 }, (_, j): [number, number] => [p[j * 2] / 10, -p[j * 2 + 1] / 10]), 0.8));
  leven.rijders.forEach(([l, start, vaart], n) => { const rit = { lijn: paden[l], start: (start / 900) * paden[l].lang, snel: vaart / 10, voor: 0, zij: 0, y: 0, draai: 0, neus: 0.9, hop: 0, deint: 0 }; fietsen.push({ tint: FIETS[n % 5], rit: { ...rit, draai: -kwart } }); wie.push({ x: 0, y: 0, w: 0, v: VORMEN[(n * 3) % 7], tint: JASSEN[(n * 7) % JASSEN.length], maat: 0.98 + 0.06 * kans(n, 9) + POSE.fietst, rit: { ...rit, i: 0 } }); });
  const mensen = bouwAankleding(plekken, wie).filter(g => g.plek.length && !g.lamp); for (const g of mensen) for (let i = 0; i < g.plek.length; i += 4) if (!g.plek[i + 1]) g.plek[i + 1] = vloer(g.plek[i], -g.plek[i + 2]);

  const lampen = Array.from({ length: leven.lampen.length / 3 }, (_, i) => { const [x, y, h] = leven.lampen.slice(i * 3); return { x: x / 10, y: y / 10, w: h / 100 }; }), staat: Parameters<typeof wagens>[1][] = [[], []];
  for (let i = 0; i < parkeer.length; i += 4) if (parkeer[i + 3]) { const n = i >> 2, s = kans(n, 21) < 0.08 ? 1 : 0; staat[s].push({ x: parkeer[i] / 40, y: parkeer[i + 1] / 40, w: (parkeer[i + 2] * Math.PI) / 180 + kwart + (kans(n, 22) < 0.5 ? Math.PI : 0) + 0.03 * (kans(n, 23) - 0.5), tint: LAKKEN[Math.floor(kans(n, 24) * LAKKEN.length)], maat: 0.95 + 0.08 * kans(n, 25) }); }
  const dingen: Ding[] = Array.from({ length: leven.eenden.length / 3 }, (_, i) => ({ soort: DING.eend, x: leven.eenden[i * 3] / 10, y: leven.eenden[i * 3 + 1] / 10, h: 0, hoek: 0, a: leven.eenden[i * 3 + 2] / 10, b: kans(i, 31) * 6 }));
  lampen.forEach((l, i) => { if (kans(i, 32) < 0.16) dingen.push({ soort: DING.meeuw, x: l.x + Math.cos(l.w) * 0.8, y: l.y + Math.sin(l.w) * 0.8, h: 5.05, hoek: kans(i, 33) * 6, a: l.x + 9 * (kans(i, 34) - 0.5), b: l.y + 14 }); });
  VINNEN.forEach((v, i) => dingen.push({ soort: DING.meeuw, x: v.x + v.dx * 9, y: v.y + v.dy * 9, h: v.h + 5.2, hoek: i, a: v.x + v.dx * 20, b: v.y + v.dy * 20 })); KERNEN.forEach((q, i) => dingen.push({ soort: DING.meeuw, x: q.naar[0], y: q.naar[1], h: q.dak + 0.05, hoek: i * 2, a: q.naar[0] + 8, b: q.naar[1] + 6 }));
  for (let i = 0; i < 14; i++) dingen.push({ soort: DING.duif, x: -8 + 9 * kans(i, 35), y: -8 + 7 * kans(i, 36), h: PEIL.oprit, hoek: kans(i, 37) * 6, a: 2, b: 2 });
  const dieren = new Dieren(k, dingen, mensen);
  return { dieren, groepen: [...mensen, ...verkeersgroepen(t), ...staat.flatMap((l, s) => wagens(s, l, true)), groep(fiets(true), fietsen, { ver: 120, zacht: 15, schim: FIETSSCHIM }), groep(lichtmast(), lampen, { lamp: true, ver: 260 }), groep(snelwegmast(), Array.from({ length: leven.masten.length / 3 }, (_, i) => { const [x, y, h] = leven.masten.slice(i * 3); return { x: x / 10, y: y / 10, h: t.langsDek(x / 10, y / 10), w: h / 100 }; }), { ver: 600, schim: null, straal: 14 }), ...dieren.groepen, ...bouwKerst()] };
}
