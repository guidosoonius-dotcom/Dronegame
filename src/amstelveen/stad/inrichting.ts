// Wat er in Amstelveen staat en beweegt: verkeer op de A9 en in de straten, geparkeerde auto's, lantaarns, verkeerslichten, fietsers en wandelaars, en het groen op de daktuinen.
import { bezoek } from './bezoek';
import type { Groep } from '../../stad/aankleding';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { Dieren } from '../../stad/dieren';
import { Kist } from '../../stad/modellen';
import { DING, type Ding } from '../../stad/straat';
import leven from './data/leven.json';
import { kans } from './gevels';
import { bouwKerst } from './kerst';
import { binnen, EILAND, KERNEN, OPRIT, PEIL, TUIN, TUINRAND, VINNEN } from './kpmg';
import { Maker } from './maker';
import { KERSTBOOM } from './markt';
import type { P2 } from './schil';
import { terras, TERRASRUIMTE } from './terras';
import type { Terrein } from './terrein';
import { boomCode, boomMaat } from './tuin';
import { OP_DE_WAL, verstop, VRIJHOUDEN, ZWEMMERS } from './verstopt';
import { maakWagen, SOORT, Verkeer, type Wagen } from './verkeer';
import { KLIP, Volk, WIE } from './volk';
import { verkeerslichten } from './wegdek';

const kwart = Math.PI / 2, WIT: Kleur = [255, 255, 255], STAAL: Kleur = [146, 150, 154];
/** Hoe hoog je staat op en om het gebouw. */
export const vloer = (x: number, y: number) => (binnen(EILAND, x, y) ? PEIL.oprit + 0.5 : binnen(OPRIT, x, y) ? PEIL.oprit : HAL.some(h => binnen(h, x, y)) ? 3 : binnen(TUIN, x, y) ? PEIL.tuin : 0);
const HAL: P2[][] = [[[-3, 5.5], [5, -4], [13.5, -13], [17.5, -23.5], [28.5, -31], [32, -40], [22, -35], [12, -28], [7, -20], [4, -14], [-4, -6]]];
/** De omtrek van het gebouw zelf, ruim: daar kan geen boom staan. */
const GEBOUW: P2[][] = [[[-170, 28], [-118, 28], [-100, 43], [-84, 48], [-60, 45], [-20, 34], [0, 26], [16, 10], [20, -16], [34, -30], [61, -51], [68, -43], [48, -12], [50, 4], [62, 20], [100, 38], [98, 50], [40, 48], [0, 52], [-30, 57], [-60, 66], [-86, 74], [-108, 85], [-152, 112], [-158, 98], [-130, 76], [-124, 58], [-170, 46]]];

/** Hier vlieg je over de daktuin: wat er staat blijft laag, anders zit je met je lens in het blad. */
const LAAG = [[44.1, 48.9], [3, 56], [8.2, 54.1], [21, 53.3], [69.6, 20.6], [77.5, 20.6], [96.3, 8.7], [100.9, 6.8], [71.6, -24], [75.5, -22]];

/** Verhoogt wat op het dek en in de bakken staat, en vult de daktuinen aan met struiken langs de rand. */
export function metDaktuin(a: Int16Array): Int16Array {
  const uit: number[] = [], zet = (x: number, y: number, straal: number, soort: number, trede: number) => [...VRIJHOUDEN, ...TERRASRUIMTE].every(([a, b, r]) => Math.hypot(x - a, y - b) > r) && uit.push(Math.round(x * 40), Math.round(y * 40), LAAG.some(([p, q]) => Math.hypot(x - p, y - q) < 0.6) ? boomCode(0.8, soort || 4, trede) : boomCode(straal, soort, trede));
  for (let i = 0; i < a.length; i += 3) { const x = a[i] / 40, y = a[i + 1] / 40, { straal, soort } = boomMaat(a[i + 2]); if (GEBOUW.some(g => binnen(g, x, y)) || Math.hypot(x - KERSTBOOM.x, y - KERSTBOOM.y) < 6) continue; const h = vloer(x, y); if (h === PEIL.oprit || h === 3) continue; if (h > 0) zet(x, y, Math.min(straal, 2.6), soort, h > 4 ? 2 : 1); else uit.push(a[i], a[i + 1], a[i + 2]); }
  let n = 0; for (const k of [TUINRAND.oost, TUINRAND.west]) for (const rij of [1.7, 4.2]) for (let u = 3; u < k.lang - 3; u += 2.1 + 1.3 * kans(n, 1), n++) { const o = k.op(u); if (kans(n, 2) < 0.24) continue; zet(o.x - o.nx * (rij + kans(n, 3)), o.y - o.ny * (rij + kans(n, 3)), 0.9 + 0.8 * kans(n, 4), kans(n, 5) < 0.7 ? 2 : 4, 2); }
  for (let i = 0; i < 34; i++) { const x = -78 + 62 * kans(i, 11), y = -8 + 27 * kans(i, 12); if (!binnen(EILAND, x, y) || Math.hypot(x - KERSTBOOM.x, y - KERSTBOOM.y) < 5) continue; zet(x, y, 0.8 + 0.7 * kans(i, 13), kans(i, 14) < 0.6 ? 2 : 4, 1); }
  return Int16Array.from(uit);
}

const groep = (vorm: Groep['vorm'], l: { x?: number; y?: number; h?: number; w?: number; tint?: Kleur; maat?: number }[], meer: Partial<Groep> = {}): Groep => ({ vorm, plek: Float32Array.from(l.flatMap(e => [e.x ?? 0, e.h ?? 0, -(e.y ?? 0), e.w ?? 0])), tint: Float32Array.from(l.flatMap(e => [...(e.tint ?? WIT).map(v => v / 255), e.maat ?? 1])), ...meer });
/** Een straatlantaarn: een slanke mast met een voet, een gebogen arm en een platte, naar de punt toe smallere kop met koelribben. */
function lichtmast() {
  const b = new Bouwer(), K: Kleur = [74, 80, 86], kop = (h: number, rand: number): [number, number, number][] => [[0.5 + rand, h, 0.1 - rand * 0.6], [0.66, h, 0.15 - rand], [1.2 - rand, h, 0.1 - rand], [1.2 - rand, h, -0.1 + rand], [0.66, h, -0.15 + rand], [0.5 + rand, h, -0.1 + rand * 0.6]], o = kop(4.98, 0), t = kop(5.07, 0.045);
  b.verf(K, MAT.glans).ring(0, 0, 0.12, 0.11, 0, 0.75, 7, 0, true).ring(0, 0, 0.075, 0.045, 0.75, 4.62, 7, 0, true).staaf([0, 4.6, 0], [0.1, 4.88, 0], 0.042, 5).staaf([0.1, 4.87, 0], [0.56, 5.02, 0], 0.036, 5).vlak(...t); o.forEach((p, i) => { const j = (i + 1) % 6; b.vlak(p, o[j], t[j], t[i]); });
  b.verf([50, 54, 60]); for (const x of [0.66, 0.74, 0.82, 0.9]) b.vlak([x, 5.071, 0.08], [x + 0.03, 5.1, 0.08], [x + 0.03, 5.1, -0.08], [x, 5.071, -0.08]).vlak([x + 0.03, 5.1, 0.08], [x + 0.06, 5.071, 0.08], [x + 0.06, 5.071, -0.08], [x + 0.03, 5.1, -0.08]);
  b.vlak(...[...o].reverse()).verf([255, 236, 204], MAT.lamp).vlak([0.7, 4.975, -0.085], [1.12, 4.975, -0.06], [1.12, 4.975, 0.06], [0.7, 4.975, 0.085]); return b.bouw();
}
/** De hoge masten in de middenberm van de A9. */
function snelwegmast() { const b = new Bouwer().verf([132, 138, 142], MAT.glans).ring(0, 0, 0.16, 0.08, -0.2, 13.4, 6, 0, true); for (const s of [1, -1]) b.verf([132, 138, 142], MAT.glans).staaf([0, 13.3, 0], [s * 1.7, 13.7, 0], 0.05, 4).blok(s * 2.0 - 0.5, 13.66, -0.16, s * 2.0 + 0.5, 13.78, 0.16, 'o').verf([255, 232, 196], MAT.lamp).vlak([s * 2 - 0.44, 13.65, -0.13], [s * 2 + 0.44, 13.65, -0.13], [s * 2 + 0.44, 13.65, 0.13], [s * 2 - 0.44, 13.65, 0.13]); return b.bouw(); }

/** Een bushokje van glas met een bankje. */
function abri(b: Bouwer, x: number, y: number, hoek: number) {
  b.zet(x, 0.02, -y, hoek).verf([176, 172, 162], MAT.steen).blok(-3.1, -0.06, -1.15, 3.9, 0.05, 1.35, 'ovlra').verf([58, 64, 70], MAT.glans).blok(-2.25, 2.38, -0.9, 2.25, 2.47, 0.85).verf([205, 210, 212], MAT.glans).blok(-2.27, 2.33, 0.82, 2.27, 2.5, 0.88);
  b.verf(STAAL, MAT.glans); for (const s of [-2.05, -0.68, 0.68, 2.05]) b.blok(s - 0.03, 0, -0.8, s + 0.03, 2.38, -0.74); for (const [h, d] of [[0.28, 0.03], [2.2, 0.03]]) b.blok(-2.05, h, -0.79, 2.05, h + d, -0.75); b.blok(-2.08, 0, 0.3, -2.02, 2.38, 0.36).blok(-2.07, 0.28, -0.75, -2.03, 0.31, 0.33).blok(-2.07, 2.2, -0.75, -2.03, 2.23, 0.33); // het glas zelf zie je niet, wel de banden die erop zitten
  b.verf([238, 242, 244], MAT.doek); for (const h of [1.02, 1.12, 1.52]) for (let i = 0; i < 12; i++) b.vlak([-1.98 + i * 0.335, h, -0.765], [-1.76 + i * 0.335, h, -0.765], [-1.76 + i * 0.335, h + 0.05, -0.765], [-1.98 + i * 0.335, h + 0.05, -0.765]);
  b.verf([150, 112, 76]).blok(-1.7, 0.46, -0.62, 0.9, 0.51, -0.42).blok(-1.7, 0.46, -0.39, 0.9, 0.51, -0.19).verf(STAAL, MAT.glans).blok(-1.4, 0, -0.45, -1.32, 0.46, -0.37).blok(0.5, 0, -0.45, 0.58, 0.46, -0.37);
  b.verf([44, 48, 54], MAT.glans).blok(1.98, 0.35, -0.72, 2.12, 2.2, 0.5).verf([30, 78, 158], MAT.lamp).vlak([1.975, 0.45, -0.62], [1.975, 0.45, 0.4], [1.975, 2.1, 0.4], [1.975, 2.1, -0.62]).vlak([2.125, 0.45, 0.4], [2.125, 0.45, -0.62], [2.125, 2.1, -0.62], [2.125, 2.1, 0.4]);
  for (const [X, r] of [[1.97, 1], [2.13, -1]]) { const V = (z0: number, y0: number, z1: number, y1: number) => b.vlak([X, y0, -0.11 + z0 * r], [X, y0, -0.11 + z1 * r], [X, y1, -0.11 + z1 * r], [X, y1, -0.11 + z0 * r]); b.verf([255, 190, 84], MAT.lamp); for (let i = 0; i < 12; i++) { const [p, q] = [i, i + 1].map(k => (k / 12) * 2 * Math.PI); b.drie([X, 1.5, -0.11], [X, 1.5 + Math.sin(p) * 0.3, -0.11 + Math.cos(p) * 0.3 * r], [X, 1.5 + Math.sin(q) * 0.3, -0.11 + Math.cos(q) * 0.3 * r]); } b.verf([236, 242, 250], MAT.lamp); V(-0.36, 0.92, 0.36, 1.02); V(-0.36, 0.76, 0.12, 0.83); V(-0.36, 0.62, 0.24, 0.69); } // een affiche in de lichtbak, aan twee kanten
  b.verf([60, 64, 70], MAT.glans).staaf([3.3, 0, 0.7], [3.3, 2.75, 0.7], 0.035, 6).verf([24, 86, 168], MAT.glans).blok(3.05, 2.15, 0.685, 3.55, 2.75, 0.715).verf([244, 246, 248], MAT.glans); for (const z of [0.722, 0.678]) { const r = z > 0.7 ? 1 : -1, V = (x0: number, y0: number, x1: number, y1: number) => b.vlak([3.3 + x0 * r, y0, z], [3.3 + x1 * r, y0, z], [3.3 + x1 * r, y1, z], [3.3 + x0 * r, y1, z]); V(-0.16, 2.32, 0.16, 2.38); V(-0.16, 2.38, -0.12, 2.6); V(0.12, 2.38, 0.16, 2.6); V(-0.16, 2.56, 0.16, 2.62); V(-0.02, 2.38, 0.02, 2.56); V(-0.12, 2.27, -0.06, 2.32); V(0.06, 2.27, 0.12, 2.32); } // een bus van voren
  b.verf([22, 24, 28], MAT.glans).blok(0.95, 2.02, -0.1, 1.85, 2.3, 0.0).verf([255, 176, 60], MAT.lamp); for (const h of [2.08, 2.16, 2.23]) b.vlak([1.0, h, 0.004], [1.36 + (h * 7 % 1) * 0.12, h, 0.004], [1.36 + (h * 7 % 1) * 0.12, h + 0.03, 0.004], [1.0, h + 0.03, 0.004]).vlak([1.66, h, 0.004], [1.8, h, 0.004], [1.8, h + 0.03, 0.004], [1.66, h + 0.03, 0.004]);
  b.verf([70, 78, 74], MAT.glans).ring(-2.7, 0.35, 0.2, 0.2, 0.05, 0.85, 8).schijf(-2.7, 0.85, 0.35, 0.2, 8).zet();
}
/** Een portaal over de snelweg met blauwe borden, vijfenhalve meter boven het asfalt. Er staat niets op dan pijlen: verzonnen bestemmingen horen hier niet. */
function portaal(b: Bouwer, x: number, y0: number, y1: number, hoek: number, t: Terrein, bots: Bouwer) {
  const l = y1 - y0, h = Math.max(...Array.from({ length: 19 }, (_, i) => t.op(x, y0 + (l * i) / 18))) + 6.1, midden = (y0 + y1) / 2; b.zet(x, 0, -midden, hoek); bots.zet(x, 0, -midden, hoek); for (const s of [-1, 1]) { const voet = t.op(x, midden + (s * l) / 2) - 0.3; b.verf(STAAL, MAT.glans).blok(-0.18, voet, -s * l / 2 - 0.18, 0.18, h + 0.9, -s * l / 2 + 0.18); bots.blok(-0.18, voet, -s * l / 2 - 0.18, 0.18, h + 0.9, -s * l / 2 + 0.18); }
  for (const [dx, dy] of [[-0.35, 0], [0.35, 0], [-0.35, 0.8], [0.35, 0.8]]) b.staaf([dx, h + dy, -l / 2], [dx, h + dy, l / 2], 0.05, 4); for (let i = 0; i < l / 1.6; i++) { const z = -l / 2 + i * 1.6; b.staaf([-0.35, h, z], [-0.35, h + 0.8, z + 0.8], 0.03, 3).staaf([0.35, h + 0.8, z + 0.8], [0.35, h, z + 1.6], 0.03, 3); } bots.blok(-0.45, h - 0.5, -l / 2, 0.45, h + 2.4, l / 2);
  for (const [z, breed, kant] of [[-l * 0.3, 7, 1], [-l * 0.12, 4.6, 1], [l * 0.16, 4.6, -1], [l * 0.33, 7, -1]] as const) { const X = 0.46 * kant, P = (u: number, v: number, d = 0): [number, number, number] => [X + d * kant, h - 0.6 + v, z - u * kant]; b.verf([240, 242, 244], MAT.glans).vlak(P(-breed / 2, 0), P(breed / 2, 0), P(breed / 2, 3), P(-breed / 2, 3)).verf([18, 72, 152], MAT.glans).vlak(P(-breed / 2 + 0.1, 0.1, 0.02), P(breed / 2 - 0.1, 0.1, 0.02), P(breed / 2 - 0.1, 2.9, 0.02), P(-breed / 2 + 0.1, 2.9, 0.02)).verf([244, 246, 248], MAT.glans);
    for (const u of breed > 6 ? [-1.8, 1.8] : [0]) b.vlak(P(u - 0.09, 1.0, 0.04), P(u + 0.09, 1.0, 0.04), P(u + 0.09, 2.3, 0.04), P(u - 0.09, 2.3, 0.04)).drie(P(u, 0.45, 0.04), P(u + 0.42, 1.05, 0.04), P(u - 0.42, 1.05, 0.04)); b.verf([120, 124, 128]).vlak(P(breed / 2, 0, -0.02), P(-breed / 2, 0, -0.02), P(-breed / 2, 3, -0.02), P(breed / 2, 3, -0.02)); } b.zet(); bots.zet();
}

/** `eenden`: waar elke eend zwemt (x, hoogte, z, draai); src/amstelveen/beeld/beelden.ts tekent ze. */
export interface Inrichting { groepen: Groep[]; dieren: Dieren; levend: { verkeer: Verkeer; volk: Volk; eenden: Float32Array; maker: Maker } }
const WATER = -1.1;
/** Bushokjes: plek en draai. */
const ABRI = [[-100.5, 1.4, -0.27], [-98, -36.4, -0.27 + Math.PI], [140.2, 40.7, 1.27], [174.8, 2, 1.27 + Math.PI]];
/** `los` is wat vaststaat, `bots` waar je tegenaan vliegt, `dek` het nummer van het gebouw. */
export function richtIn(modellen: ArrayBuffer, parkeer: Int16Array, t: Terrein, los: Bouwer, bots: Bouwer, dek: number): Inrichting {
  const k = new Kist(modellen); verkeerslichten(los); { const nr = los.nr; los.nr = dek; for (const [x, y, h] of ABRI) abri(los, x, y, h); los.nr = nr; } // geen gras op het dak
  portaal(los, -214, 184, 254, 0.31, t, bots); portaal(los, 292, 58, 130, 0.23, t, bots);
  for (const l of leven.rails) for (let i = 0; i + 3 < l.length; i += 2) { // de vangrail: een balk op paaltjes
    const [x0, y0, x1, y1] = [l[i], l[i + 1], l[i + 2], l[i + 3]].map(v => v / 10), lang = Math.hypot(x1 - x0, y1 - y0), h0 = t.langsDek(x0, y0), h1 = t.langsDek(x1, y1); if (lang > 12) continue; los.zet().verf([176, 180, 184], MAT.glans); const n: P2 = [(y1 - y0) / lang * 0.05, -(x1 - x0) / lang * 0.05];
    for (const s of [1, -1]) { const P = (e: number, v: number, u: number): [number, number, number] => [(e ? x1 : x0) + n[0] * s * u, (e ? h1 : h0) + v, -((e ? y1 : y0) + n[1] * s * u)]; for (const [a, u, b, w] of [[0.45, 0.5, 0.54, 1.5], [0.54, 1.5, 0.62, 0.4], [0.62, 0.4, 0.70, 1.5], [0.70, 1.5, 0.79, 0.5]]) { const p = [P(0, a, u), P(1, a, u), P(1, b, w), P(0, b, w)]; los.vlak(...(s > 0 ? p : p.reverse())); } } for (const u of [0, 0.5]) { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, h = h0 + (h1 - h0) * u; los.staaf([x, h - 0.1, -y], [x, h + 0.74, -y], 0.045, 3); } }

  // wandelaars van de kaart, en met de hand erbij: op het dek, in de tuinen en bij de ingang
  const eigen = [[-22, 11.5, 2.7, 24], [-60, 24.6, -0.2, 20], [-92, 24, -0.1, 14], [8, -33, -0.6, 9], [92.5, -4, 1.45, 16], [70, 18, 0.2, 12], [57, -20, 0.9, 9], [-170, 66, 1.4, 14], [-146, 82, 2.4, 10], [-20, 74, 2.8, 22], [40, 58, 2.8, 18], [-14.6, -15, -1.57, 15], [-15, -31, 2.2, 14], [-30, -2, 2.9, 20]];
  const volk = new Volk(vloer, eigen, ABRI.flatMap(([x, y, h]) => [-0.9, 0.1, 0.75].map(u => [x + Math.cos(h) * u - Math.sin(h) * 0.34, y + Math.sin(h) * u + Math.cos(h) * 0.34, 0.02, h])));
  volk.kring(-5.2, -8.8, [WIE.pak, WIE.blazer, WIE.grijs]); volk.kring(9.5, -21, [WIE.jas, WIE.vest]); volk.kring(-18.5, -24, [WIE.pak, WIE.hijab, WIE.trui, WIE.rugzak], 0.85); volk.kring(-19, -14.5, [WIE.grijs, WIE.blazer]); volk.kring(88.6, -11.4, [WIE.puffer, WIE.trui]); volk.kring(-151.5, 62, [WIE.rugzak, WIE.jas, WIE.puffer], 0.8); volk.los(WIE.hijab, -1.4, -12.6, 2.2, KLIP.bel); volk.los(WIE.pak, 13.6, -25.4, -1.1, KLIP.bel);
  // voor de ingang staat een auto te wachten, met de chauffeur ernaast; op het grasveld aan de overkant is het sporten in de pauze
  volk.los(WIE.pak, -11.6, 2.6, -2.7, KLIP.kijk, { stof: [0.012, 0.014, 0.024] }); volk.los(WIE.blazer, -4.8, 2.2, -1.9, KLIP.bel); volk.kring(-31, 11.2, [WIE.rugzak, WIE.trui]);
  volk.los(WIE.jogger, -6.4, -91.4, -kwart, KLIP.zwaai, {}, true); [[-10, -93.4], [-10.6, -91.3], [-10.1, -89.3], [-12.6, -92.4], [-12.9, -90.2]].forEach(([x, y], i) => volk.los([WIE.jogger, WIE.trui, WIE.jogger, WIE.vest, WIE.trui][i], x, y, kwart, KLIP.dans, { klok: 0.12 * i }, true));
  volk.los(WIE.zorg, 122, -86, 2.4, KLIP.kijk); { const nr = los.nr; los.nr = dek; terras(los, bots, volk); los.nr = nr; } // wat bij het gebouw hoort is geen berm: daar groeit geen gras doorheen

  const lampen = Array.from({ length: leven.lampen.length / 3 }, (_, i) => { const [x, y, h] = leven.lampen.slice(i * 3); return { x: x / 10, y: y / 10, w: h / 100 }; }), staat: Wagen[] = [];
  for (let i = 0; i < parkeer.length; i += 4) if (parkeer[i + 3]) { const n = 900 + (i >> 2); staat.push(maakWagen(kans(n, 21) < 0.08 ? SOORT.bestel : 0, n, { x: parkeer[i] / 40, z: -parkeer[i + 1] / 40, h: 0.02, w: (parkeer[i + 2] * Math.PI) / 180 + kwart + (kans(n, 22) < 0.5 ? Math.PI : 0) + 0.03 * (kans(n, 23) - 0.5), stuur: 0.5 * (kans(n, 26) - 0.5) })); }
  staat.push(maakWagen(SOORT.sedan, 907, { x: -9, z: -5.2, h: PEIL.oprit + 0.02, w: 1.255, lak: [0.012, 0.012, 0.014, 0] }), maakWagen(SOORT.suv, 913, { x: -28.5, z: -17, h: PEIL.oprit + 0.02, w: 1.0 }));
  const dingen: Ding[] = ZWEMMERS.map(([x, y, a], i) => ({ soort: DING.eend, x, y, h: WATER, hoek: 0, a, b: kans(i, 31) * 6 }));
  for (const [x, y, b] of OP_DE_WAL) dingen.push({ soort: DING.eend, x, y, h: 0.075, hoek: 0, a: 0, b });
  lampen.forEach((l, i) => { if (kans(i, 32) < 0.16) dingen.push({ soort: DING.meeuw, x: l.x + Math.cos(l.w) * 0.8, y: l.y + Math.sin(l.w) * 0.8, h: 5.05, hoek: kans(i, 33) * 6, a: l.x + 9 * (kans(i, 34) - 0.5), b: l.y + 14 }); });
  VINNEN.forEach((v, i) => dingen.push({ soort: DING.meeuw, x: v.x + v.dx * 9, y: v.y + v.dy * 9, h: v.h + 5.2, hoek: i, a: v.x + v.dx * 20, b: v.y + v.dy * 20 })); KERNEN.forEach((q, i) => dingen.push({ soort: DING.meeuw, x: q.naar[0], y: q.naar[1], h: q.dak + 0.05, hoek: i * 2, a: q.naar[0] + 8, b: q.naar[1] + 6 }));
  for (let i = 0; i < 14; i++) dingen.push({ soort: DING.duif, x: -8 + 9 * kans(i, 35), y: -8 + 7 * kans(i, 36), h: PEIL.oprit, hoek: kans(i, 37) * 6, a: 2, b: 2 });
  const dieren = new Dieren(k, dingen, [], volk.laatUit([[-20, -104], [-84, -80], [20, -128], [-90, 112], [170, -40], [-215, 0], [-250, -90]])), grapjes = verstop(los, volk, staat); bezoek(volk); const nr = los.nr; los.nr = dek; const maker = new Maker(los, bots, volk); los.nr = nr;
  return { dieren, levend: { verkeer: new Verkeer((x, y) => t.op(x, y), staat), volk, eenden: dieren.eend.plek, maker }, groepen: [groep(lichtmast(), lampen, { lamp: true, ver: 260 }), groep(snelwegmast(), Array.from({ length: leven.masten.length / 3 }, (_, i) => { const [x, y, h] = leven.masten.slice(i * 3); return { x: x / 10, y: y / 10, h: t.langsDek(x / 10, y / 10), w: h / 100 }; }), { ver: 600, schim: null, straal: 14 }), ...dieren.groepen.filter(g => g !== dieren.eend), ...grapjes, ...maker.groepen, ...bouwKerst()] };
}
