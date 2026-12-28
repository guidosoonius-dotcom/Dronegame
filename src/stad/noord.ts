// De Vrouwetoren en de twee hofjes aan de Nieuwehaven. Breedte, goot en nok komen uit 3DBAG, de indeling van foto's in de beeldbank van de Rijksdienst voor het Cultureel Erfgoed.
// In de hofjes wonen mensen. Het spel laat daarom alleen de straatkant zien, met de poort dicht.
import { Matrix4 } from 'three';
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { anker, banden, binnen, blokboog, bol, dubbel, GOUD, IJZER, kozijn, kruis, lijst, type Muur, om, opGevel, type P, plak, type Punt, rol, schijfje, WIT } from './gevelhulp';
import { VERF, type Icoon } from './icoon';
import { boogLijn, wand, type Gat } from './landmarks';
import { tekst } from './letters';
import { banden as voegen, kamer } from './marktpanden';

const BAK = MAT.baksteen, STEEN: Kleur = [206, 197, 176], ROOMWIT: Kleur = [228, 221, 202], RUIT: Kleur = [34, 40, 48];
const open = (x: number, b: number, onder: number, top: number, boog = 0): Gat => ({ x, b, onder, top, boog, rond: boog > 0, leeg: true, kruis: false });

// ---------------------------------------------------------------- Vrouwetoren: wat overbleef van de Onze-Lieve-Vrouwekapel, met de houten lantaarn uit 1754
const HART: Punt = [-120, 222.7], DRAAI = 0.035, HOUT: Kleur = [226, 217, 194];
/** Zijde i van de toren (noord, west, zuid, oost) op h meter van het hart, van buiten gezien van links naar rechts. */
const zijde = (i: number, h: number): [Punt, Punt] => { const f = DRAAI + ((i + 1) * Math.PI) / 2, x = Math.cos(f) * h, y = Math.sin(f) * h; return [[HART[0] + x + y, HART[1] + y - x], [HART[0] + x - y, HART[1] + y + x]]; };
/** Lichte blokken langs de hoeken, om en om lang en kort. */
function hoekwerk(k: Bouwer, w: number, y0: number, y1: number) { k.verf(STEEN, MAT.steen); for (let y = y0, i = 0; y < y1 - 0.15; y += 0.46, i++) { const b = i % 2 ? 0.2 : 0.38; for (const s of [0, 1]) k.blok(s ? w - b : -0.02, y, -0.02, s ? w + 0.02 : b, y + 0.21, 0.02, 'aob'); } }
/** Boog van lichte steen om een spaarveld, met blokken langs de rechte zijden. */
function veldrand(k: Bouwer, g: Gat) { k.verf(STEEN, MAT.steen); om(k, g, 0.2, 0.03, false); const l = g.x - g.b / 2, r = g.x + g.b / 2, v = g.top - (g.boog ?? 0); for (let y = g.onder, i = 0; y < v - 0.05; y += 0.42, i++) { const b = i % 2 ? 0.13 : 0.28, t = Math.min(v, y + 0.21); for (const [a, e] of [[l - b, l], [r, r + b]]) k.vlak([a, y, 0.022], [e, y, 0.022], [e, t, 0.022], [a, t, 0.022]); } }
/** Geleding boven de eerste: een spaarveld met daarin een paar kleine boogvensters, en onderaan een waterlijst. */
function geleding(k: Bouwer, los: Bouwer, i: number, h: number, uit: number, y0: number, y1: number, veld: Gat, vensters: Gat[], stangen: [number, number, number][]) {
  const S: Muur = [[142, 92, 74], BAK], T: Muur = [[134, 86, 70], BAK], a = zijde(i, h), w = opGevel(k, ...a); opGevel(los, ...a); wand(k, 0, w, y0, y1, [veld], S, 0.18);
  k.verf(STEEN, MAT.steen).blok(-uit - 0.06, y0 - 0.08, -0.3, w + uit + 0.06, y0 + 0.1, uit + 0.1, 'a').vlak([-uit - 0.06, y0 + 0.1, uit + 0.1], [w + uit + 0.06, y0 + 0.1, uit + 0.1], [w, y0 + 0.34, 0], [0, y0 + 0.34, 0]);
  hoekwerk(los, w, y0 + 0.4, y1); veldrand(los, veld); const achter = new Matrix4().makeTranslation(0, 0, -0.18);
  binnen(k, ...a, achter, () => wand(k, veld.x - veld.b / 2, veld.x + veld.b / 2, veld.onder - 0.02, veld.top + 0.02, vensters.map(g => ({ ...g, leeg: false })), T, 0.12)); binnen(los, ...a, achter, () => { for (const g of vensters) { los.verf(STEEN, MAT.steen); om(los, g, 0.12, 0.035, true); if (g.dicht) { los.verf([96, 88, 78]); for (let y = g.onder + 0.08; y < g.top - 0.24; y += 0.17) los.vlak([g.x - g.b / 2, y, -0.1], [g.x + g.b / 2, y, -0.1], [g.x + g.b / 2, y + 0.1, -0.05], [g.x - g.b / 2, y + 0.1, -0.05]); } } });
  los.verf(IJZER, MAT.glans); for (const [x, y, l] of stangen) { const z = Math.abs(x - w / 2) < 0.2 && y > veld.onder ? -0.14 : 0.05; los.blok(x - 0.03, y, z - 0.05, x + 0.03, y + l, z, 'ab').blok(x - 0.1, y + l * 0.8, z - 0.02, x + 0.1, y + l * 0.8 + 0.05, z, 'a'); }
}
function vrouwetoren(k: Bouwer, los: Bouwer) {
  const S: Muur = [[146, 95, 77], BAK], Y = Array.from({ length: 8 }, (_, i) => 0.92 + i * 0.75);
  for (let i = 0; i < 4; i++) {
    // onderaan speklagen van lichte steen, met aan de kant van het water de nis met de deur en het ronde venster
    const a = zijde(i, 3.04), w = opGevel(k, ...a), m = w / 2, nis = open(m, 2.5, 0.02, 6.4, 1.25), D = i === 1; opGevel(los, ...a); wand(k, 0, w, 0, 7.5, D ? [nis] : [], S, 0.42);
    banden(los, 0, w, Y, D ? [nis] : [], STEEN); hoekwerk(los, w, 0.62, 7.3); k.verf([152, 144, 128], MAT.steen); if (D) k.blok(-0.06, 0, 0, m - 1.25, 0.55, 0.07, 'ao').blok(m + 1.25, 0, 0, w + 0.06, 0.55, 0.07, 'ao').blok(m - 0.95, -0.02, -0.42, m + 0.95, 0.12, 0.3, 'ao'); else k.blok(-0.06, 0, 0, w + 0.06, 0.55, 0.07, 'ao');
    los.verf(IJZER, MAT.glans); for (const x of [0.62, w - 0.62]) los.blok(x - 0.03, 5.45, 0, x + 0.03, 6.5, 0.07, 'ab').blok(x - 0.1, 6.28, 0, x + 0.1, 6.34, 0.06, 'a');
    if (D) {
      veldrand(los, nis); const achter = new Matrix4().makeTranslation(0, 0, -0.42); binnen(k, ...a, achter, () => wand(k, m - 1.25, m + 1.25, 0, 6.42, [], [[136, 88, 72], BAK]));
      binnen(los, ...a, achter, () => {
        los.verf(STEEN, MAT.steen).blok(m - 0.83, 0, 0, m - 0.65, 3.74, 0.1, 'ao').blok(m + 0.65, 0, 0, m + 0.83, 3.74, 0.1, 'ao').blok(m - 0.86, 3.74, 0, m + 0.86, 3.92, 0.12, 'a').verf(ROOMWIT).blok(m - 0.65, 0.1, 0, m + 0.65, 3.02, 0.05, 'ao').verf([204, 196, 176]);
        for (const s of [-1, 1]) for (const [u, v] of [[0.28, 0.95], [1.1, 1.8], [1.95, 2.85]]) los.vlak([m + s * 0.325 - 0.22, u, 0.056], [m + s * 0.325 + 0.22, u, 0.056], [m + s * 0.325 + 0.22, v, 0.056], [m + s * 0.325 - 0.22, v, 0.056]);
        los.verf(IJZER).vlak([m - 0.012, 0.12, 0.058], [m + 0.012, 0.12, 0.058], [m + 0.012, 3, 0.058], [m - 0.012, 3, 0.058]).verf(RUIT, MAT.glans).vlak([m - 0.65, 3.1, 0.03], [m + 0.65, 3.1, 0.03], [m + 0.65, 3.74, 0.03], [m - 0.65, 3.74, 0.03]).verf(ROOMWIT).blok(m - 0.65, 3.02, 0, m + 0.65, 3.12, 0.09, 'a'); for (const x of [-0.33, 0, 0.33]) los.vlak([m + x - 0.025, 3.1, 0.04], [m + x + 0.025, 3.1, 0.04], [m + x + 0.025, 3.74, 0.04], [m + x - 0.025, 3.74, 0.04]);
        los.verf(STEEN, MAT.steen); schijfje(los, m, 5.1, 0.68, 0, 0.07, 18); los.verf(RUIT, MAT.glans).rondel(m, 5.1, 0.076, 0.5, 18).verf(ROOMWIT); for (const [bx, by] of [[0.025, 0.5], [0.5, 0.025]]) for (const u of [-0.17, 0.17]) { const x = bx < by ? m + u : m, y = bx < by ? 5.1 : 5.1 + u, r = Math.sqrt(0.25 - u * u), X = bx < by ? bx : r, Q = bx < by ? r : by; los.vlak([x - X, y - Q, 0.084], [x + X, y - Q, 0.084], [x + X, y + Q, 0.084], [x - X, y + Q, 0.084]); }
      });
    }
    { const h = 2.78, W = h * 2, c = W / 2; geleding(k, los, i, h, 0.26, 7.5, 14.9, open(c, 3.45, 8.9, 14.4, 0.82), [{ ...open(c, 0.56, 9.8, 10.9, 0.28) }, { ...open(c, 0.56, 12.5, 13.6, 0.28) }], [[0.6, 11, 1.25], [W - 0.6, 11, 1.25], [c, 11.35, 0.95], [0.6, 8, 0.8], [W - 0.6, 8, 0.8]]); }
    { const h = 2.575, W = h * 2, c = W / 2, L: Kleur = [58, 52, 46]; geleding(k, los, i, h, 0.205, 14.9, 19.9, open(c, 3.36, 15.6, 19.2, 0.85), [-0.875, 0.875].map(x => ({ ...open(c + x, 0.55, 17.2, 18.3, 0.27), dicht: L })), [[0.55, 16.3, 1.3], [W - 0.55, 16.3, 1.3], [c, 16.4, 1.5]]); k.verf(STEEN, MAT.steen).blok(-0.1, 19.7, -0.2, W + 0.1, 19.88, 0.13, 'a').blok(-0.3, 19.88, -0.4, W + 0.3, 20.08, 0.34, 'a'); }
  }
  // het lage dak gaat van vierkant over in achtkant
  k.zet(HART[0], 0, -HART[1], DRAAI); los.zet(HART[0], 0, -HART[1], DRAAI); const R = 1.86, acht = (i: number, r: number, y: number): P => { const h = ((i + 0.5) / 8) * Math.PI * 2; return [Math.cos(h) * r, y, Math.sin(h) * r]; }, hoek = (j: number): P => { const h = Math.PI / 4 + (j * Math.PI) / 2; return [Math.cos(h) * 4.12, 20.08, Math.sin(h) * 4.12]; }, LEI: Kleur = [84, 92, 104], LOOD: Kleur = [178, 184, 188];
  k.verf(LEI, MAT.lei); for (let j = 0; j < 4; j++) k.drie(hoek(j), acht(2 * j, R, 21.75), acht(2 * j + 1, R, 21.75)).vlak(hoek(j + 1), hoek(j), acht(2 * j + 1, R, 21.75), acht(2 * j + 2, R, 21.75)); los.verf(LOOD, MAT.steen); for (let j = 0; j < 4; j++) for (const i of [0, 1]) los.staaf(hoek(j), acht(2 * j + i, R, 21.77), 0.055, 4);
  // de open lantaarn: acht zuiltjes met bogen, een hekje van balusters en de klok uit 1590
  k.verf(HOUT).ring(0, 0, 1.84, 1.84, 21.72, 22.24).ring(0, 0, 1.96, 1.96, 22.24, 22.38).schijf(0, 22.38, 0, 1.96); const Q = 1.74;
  for (let i = 0; i < 8; i++) {
    const p = acht(i, Q, 0), q = acht(i + 1, Q, 0), op = (t: number, y: number, r = 1): P => [(p[0] + (q[0] - p[0]) * t) * r, y, (p[2] + (q[2] - p[2]) * t) * r]; k.verf(HOUT).staaf(op(0, 22.38), op(0, 25.2), 0.125, 6); los.verf([206, 196, 170]).ring(p[0], p[2], 0.18, 0.14, 22.38, 22.52, 6).ring(p[0], p[2], 0.13, 0.19, 24.34, 24.46, 6);
    los.verf(HOUT).staaf(op(0, 23.06), op(1, 23.06), 0.055, 4).staaf(op(0, 22.52), op(1, 22.52), 0.035, 4); for (const t of [0.22, 0.41, 0.59, 0.78]) { const [x, , z] = op(t, 0); los.ring(x, z, 0.03, 0.055, 22.52, 22.7, 5).ring(x, z, 0.055, 0.028, 22.7, 23.04, 5); }
    const n = 7, boog = (t: number, r = 1): P => op(0.09 + 0.82 * t, 24.45 + 0.58 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), r), rij = Array.from({ length: n + 1 }, (_, j) => j / n); k.verf(HOUT); for (let j = 0; j < n; j++) { const a = boog(rij[j]), b = boog(rij[j + 1]), A: P = [a[0], 25.2, a[2]], B: P = [b[0], 25.2, b[2]], d = (v: P): P => [v[0] * 0.93, v[1], v[2] * 0.93]; k.vlak(b, a, A, B).vlak(d(a), d(b), d(B), d(A)).vlak(a, b, d(b), d(a)); } // buitenkant, binnenkant en de onderkant van de boog
  }
  k.verf(HOUT); for (let i = 0; i < 8; i++) k.drie([0, 25.14, 0], acht(i, 1.74, 25.14), acht(i + 1, 1.74, 25.14)); k.ring(0, 0, 1.76, 2, 25.18, 25.36).ring(0, 0, 2, 2, 25.36, 25.5).ring(0, 0, 2.06, 2.16, 25.5, 25.62).ring(0, 0, 2.16, 2.16, 25.62, 25.82);
  los.verf([150, 122, 70], MAT.glans).romp([[23.52, 0.66, 0.66], [23.6, 0.63, 0.63], [23.86, 0.5, 0.5], [24.3, 0.41, 0.41], [24.52, 0.29, 0.29], [24.6, 0.02, 0.02]], 14).verf([92, 74, 56]).staaf([-1.62, 24.78, 0], [1.62, 24.78, 0], 0.1, 4).staaf([0, 24.55, 0], [0, 24.8, 0], 0.08, 4).verf(IJZER, MAT.glans).staaf([0, 24, 0], [0, 23.36, 0], 0.04, 4);
  // de spits met lichte ribben, de bol en het smeedijzeren kruis
  k.verf(LEI, MAT.lei).ring(0, 0, 2.18, 1.62, 25.8, 26.3).ring(0, 0, 1.62, 0.1, 26.3, 33.1); los.verf(LOOD, MAT.steen); for (let i = 0; i < 8; i++) los.staaf(acht(i, 2.18, 25.82), acht(i, 1.63, 26.32), 0.05, 4).staaf(acht(i, 1.63, 26.32), acht(i, 0.11, 33.1), 0.045, 4);
  los.verf(LOOD, MAT.steen).ring(0, 0, 0.18, 0.1, 32.8, 33.2, 8); bol(los, 0, 33.46, 0, 0.29, [150, 146, 128], MAT.glans); kruis(los, 0, 33.7, 0, 2.85); const c = 33.7 + 2.85 * 0.66; for (const s of [-1, 1]) for (const t of [-1, 1]) los.staaf([s * 0.42, c, 0], [0, c + t * 0.42, 0], 0.035, 4).ring(s * 0.86, 0, 0.09, 0.01, c - 0.02, c + 0.16, 5).staaf([s * 0.24, c + t * 0.24, 0], [s * 0.4, c + t * 0.42, 0], 0.03, 4);
  // vier wijzerplaten vrij voor de spits; het is kwart voor vijf, net als op de Sint-Jan
  for (let i = 0; i < 4; i++) {
    const w = opGevel(los, ...zijde(i, 1.8)), m = w / 2, y = 26.95, z = 0.07; los.verf([30, 32, 38]); schijfje(los, m, y, 0.84, -0.06, 0.05, 20); los.verf(GOUD, MAT.glans); for (let j = 0; j < 12; j++) { const h = (j / 12) * Math.PI * 2, s = Math.sin(h), e = Math.cos(h), d = j % 3 ? 0.035 : 0.055, p = (u: number, r: number): P => [m + s * r + e * u, y + e * r - s * u, z]; los.vlak(p(-d, 0.54), p(d, 0.54), p(d, 0.77), p(-d, 0.77)); }
    los.staaf([m, y, z + 0.02], [m + 0.26, y - 0.34, z + 0.02], 0.035, 4).staaf([m + 0.14, y, z + 0.04], [m - 0.68, y, z + 0.04], 0.026, 4).rondel(m, y, z + 0.08, 0.07, 8);
  }
  // het trapje van de aanbouw, met een schuin dak tegen de toren
  const w = opGevel(k, ...zijde(2, 3.04)); opGevel(los, ...zijde(2, 3.04)); k.verf(...S).blok(1.16, 0, -0.1, 4.14, 7.9, 2.45, 'abo').drie([1.16, 7.9, -0.3], [1.16, 7.9, 2.45], [1.16, 11.6, -0.3]).drie([4.14, 7.9, 2.45], [4.14, 7.9, -0.3], [4.14, 11.6, -0.3]).verf(LEI, MAT.lei).vlak([1.04, 7.82, 2.6], [4.26, 7.82, 2.6], [4.26, 11.66, -0.26], [1.04, 11.66, -0.26]); los.verf(STEEN, MAT.steen); for (const x of [1.1, 4.2]) los.staaf([x, 7.84, 2.6], [x, 11.7, -0.26], 0.08, 4);
  opGevel(los, ...zijde(2, 5.49)); const q = w / 2 + 2.06; los.verf([60, 74, 64]).blok(q - 0.5, 0, 0, q + 0.5, 2.2, 0.05, 'ao').verf(STEEN, MAT.steen).blok(q - 0.66, 0, 0, q - 0.5, 2.3, 0.08, 'ao').blok(q + 0.5, 0, 0, q + 0.66, 2.3, 0.08, 'ao').blok(q - 0.7, 2.2, 0, q + 0.7, 2.42, 0.1, 'a');
}

// ---------------------------------------------------------------- Hofje van Cincq, 1700: een gepleisterd poortgebouw tussen twee lage vleugels
const CINCQ: [Punt, Punt] = [[-270.9, 128.78], [-267.77, 131.5]], LINKS: [Punt, Punt] = [[-275.38, 125.1], [-271.02, 128.95]], RECHTS: [Punt, Punt] = [[-267.82, 131.7], [-263.45, 135.5]];
const KALK: Kleur = [208, 204, 192], VOEG: Kleur = [178, 173, 160], RAND: Kleur = [230, 225, 210];
/** Schijnvoegen in het pleisterwerk: liggende lijnen, met de staande om en om verspringend. */
function blokwerk(k: Bouwer, w: number, y1: number, G: Gat[]) {
  const h = 0.47, n = Math.floor(y1 / h); voegen(k, w, Array.from({ length: n - 1 }, (_, i) => h * (i + 1)), 0.022, VOEG, G, 0.14); k.verf(VOEG, MAT.steen);
  for (let i = 1; i < n; i++) for (let x = i % 2 ? 0.42 : 0.84; x < w - 0.2; x += 0.84) if (!G.some(g => Math.abs(x - g.x) < g.b / 2 + 0.16 && h * (i + 1) > g.onder - 0.1 && h * i < g.top + 0.1)) k.vlak([x - 0.011, h * i, 0.014], [x + 0.011, h * i, 0.014], [x + 0.011, h * (i + 1), 0.014], [x - 0.011, h * (i + 1), 0.014]);
}
const tand = (k: Bouwer, x0: number, x1: number, y: number, uit: number, h = 0.09) => { const n = Math.round((x1 - x0) / 0.17); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; k.blok(x - 0.045, y, 0, x + 0.045, y + h, uit, 'ab'); } };
function cincq(k: Bouwer, los: Bouwer) {
  const S: Muur = [KALK, MAT.pleister], w = opGevel(k, ...CINCQ), c = w / 2, deur = open(2.16, 1.46, 0.02, 2.55, 0.41), raam = open(2.11, 1.72, 3.86, 5.86); opGevel(los, ...CINCQ);
  wand(k, 0, w, 0, 3.5, [deur], S, 0.24); wand(k, 0, w, 3.5, 6.3, [raam], S, 0.2); k.verf(...S).blok(0, 0, -4.65, w, 6.3, -0.02, 'vbo').verf([170, 172, 170], MAT.steen).vlak([0, 6.2, -0.3], [w, 6.2, -0.3], [w, 6.2, -4.65], [0, 6.2, -4.65]).verf(RAND).blok(-0.05, 6.3, -4.72, w + 0.05, 6.38, -4.5, 'o');
  blokwerk(los, w, 5.92, [{ ...deur, b: 2.44, top: 3.82 }, { ...raam, b: 2 }]);
  // dubbele deur met panelen, een kalf en een waaier in het bovenlicht
  const D: Kleur = [36, 50, 44], V: Kleur = [50, 66, 58], z = -0.2; los.verf(D).vlak([1.43, 0.02, z], [2.89, 0.02, z], [2.89, 2.04, z], [1.43, 2.04, z]).verf(V); for (const s of [-1, 1]) for (const [u, v] of [[0.16, 0.62], [0.76, 1.32], [1.44, 1.92]]) los.blok(2.16 + s * 0.365 - 0.25, u, z, 2.16 + s * 0.365 + 0.25, v, z + 0.035, 'a'); los.verf([22, 28, 26]).vlak([2.145, 0.02, z + 0.01], [2.175, 0.02, z + 0.01], [2.175, 2.02, z + 0.01], [2.145, 2.02, z + 0.01]).verf(GOUD, MAT.glans).rondel(2.5, 1.38, z + 0.05, 0.06, 8).blok(2.24, 1, z, 2.29, 1.12, z + 0.07, 'a');
  los.verf(WIT).blok(1.43, 2.02, -0.24, 2.89, 2.15, -0.06, 'alr'); kamer(los, { ...deur, onder: 2.15 }, z); los.verf(WIT); for (const a of [0.18, 0.34, 0.5, 0.66, 0.82]) los.staaf([2.16, 2.15, z + 0.03], [2.16 + Math.cos(a * Math.PI) * 0.72, 2.15 + Math.sin(a * Math.PI) * 0.4, z + 0.03], 0.016, 3);
  // de omlijsting: pilasters, een lijst met tandjes, een wapen met krullen en daarboven het hoge venster
  const A = boogLijn(deur, 8); los.verf(RAND, MAT.steen); for (let i = 0; i < 8; i++) los.vlak([A[i][0], A[i][1], 0.05], [A[i + 1][0], A[i + 1][1], 0.05], [A[i + 1][0], 2.7, 0.05], [A[i][0], 2.7, 0.05]).vlak([A[i + 1][0], A[i + 1][1], 0.05], [A[i][0], A[i][1], 0.05], [A[i][0], A[i][1], 0], [A[i + 1][0], A[i + 1][1], 0]);
  for (const s of [-1, 1]) { const x = 2.16 + s * 1.035; los.blok(x - 0.15, 0.36, 0, x + 0.15, 2.7, 0.12, 'ao').blok(x - 0.19, 0, 0, x + 0.19, 0.36, 0.17, 'ao').blok(x - 0.18, 2.52, 0, x + 0.18, 2.6, 0.16, 'a').blok(2.16 + s * 0.81 - 0.08, 0.02, 0, 2.16 + s * 0.81 + 0.08, 2.7, 0.05, 'ao').blok(x - 0.13, 2.97, 0, x + 0.13, 3.69, 0.1, 'ao'); rol(los, 2.12 + s * 0.52, 3.16, 0.13, RAND, 0, 0.07); rol(los, 2.12 + s * 0.44, 3.5, 0.085, RAND, 0, 0.07); los.verf(RAND, MAT.steen).staaf([2.12 + s * 0.6, 3.22, 0.04], [2.12 + s * 0.46, 3.44, 0.04], 0.04, 4); }
  los.blok(0.84, 2.7, 0, 3.46, 2.78, 0.14, 'a'); tand(los, 0.92, 3.4, 2.78, 0.19); los.blok(0.74, 2.87, 0, 3.56, 2.98, 0.28, 'a').blok(0.84, 3.69, 0, 3.4, 3.82, 0.19, 'a');
  const W: Kleur = [196, 190, 172], K = dubbel(2.12, [[0, 3.04], [0.2, 3.12], [0.29, 3.3], [0.27, 3.52], [0.14, 3.55]]); los.verf(W, MAT.steen); plak(los, K, 0, 0.1, [2.12, 3.3]); los.verf(RAND, MAT.steen).blok(2.12 - 0.17, 3.36, 0.1, 2.12 + 0.17, 3.42, 0.125, 'a').vlak([1.98, 3.15, 0.115], [2.04, 3.12, 0.115], [2.26, 3.5, 0.115], [2.2, 3.53, 0.115]); for (const i of [-1, 0, 1]) los.ring(2.12 + i * 0.12, 0.06, 0.05, 0.015, 3.55, 3.67 - Math.abs(i) * 0.02, 5);
  kamer(los, raam, -0.19); kozijn(los, raam, -0.18, WIT, 4, [0.26, -0.5, 0.75], 0.08); los.verf(RAND, MAT.steen); om(los, raam, 0.13, 0.07, true);
  k.verf(RAND, MAT.steen).blok(-0.08, 5.94, 0, w + 0.08, 6.03, 0.09, 'a').blok(-0.26, 6.13, -0.3, w + 0.26, 6.28, 0.3, 'a'); los.verf(RAND, MAT.steen); tand(los, 0, w, 6.03, 0.17, 0.1);
  // het segmentvormige fronton met tandjes en het losse jaartal
  const H = c + 0.26, t = 1.03, r = (H * H + t * t) / (2 * t), y0 = 6.28 + t - r, f = Math.asin(H / r), n = 14, op = (i: number, d: number, z: number): P => { const h = f * ((i / n) * 2 - 1); return [c + Math.sin(h) * (r - d), Math.max(6.28, y0 + Math.cos(h) * (r - d)), z]; };
  for (let i = 0; i < n; i++) { k.verf(...S).drie([c, 6.28, 0], op(i + 1, 0.16, 0), op(i, 0.16, 0)).drie([c, 6.28, -0.3], op(i, 0, -0.3), op(i + 1, 0, -0.3)).verf(RAND, MAT.steen).vlak(op(i, 0.17, 0.28), op(i + 1, 0.17, 0.28), op(i + 1, 0, 0.28), op(i, 0, 0.28)).vlak(op(i, 0, 0.28), op(i + 1, 0, 0.28), op(i + 1, 0, -0.3), op(i, 0, -0.3)).vlak(op(i + 1, 0.17, 0.28), op(i, 0.17, 0.28), op(i, 0.17, 0), op(i + 1, 0.17, 0)); for (const u of [0.25, 0.75]) { const p = op(i + u, 0.25, 0); if (p[1] > 6.36) los.verf(RAND, MAT.steen).blok(p[0] - 0.045, p[1] - 0.05, 0, p[0] + 0.045, p[1] + 0.07, 0.13, 'a'); } }
  los.verf([64, 60, 56]); for (const [l, x] of [['1', 1.25], ['7', 1.76], ['0', 2.31], ['0', 2.86]] as [string, number][]) tekst(los, l, x, 6.5, 0.03, 0.24, 0.32, 0.1);
  k.verf([188, 184, 172], MAT.pleister).blok(c + 0.5, 6.2, -3.1, c + 1.1, 8, -2.5, 'o').verf([70, 68, 66], MAT.steen).blok(c + 0.42, 8, -3.18, c + 1.18, 8.12, -2.42);
  los.verf([140, 146, 148], MAT.glans).ring(0.04, 0.1, 0.05, 0.05, 0, 5.9, 6);
}
/** Vleugel naast de poort: twee schuiframen onder een vlakke boog, en een witte lijst. */
const vleugel = (a: [Punt, Punt], X: number[], schouw: number) => (k: Bouwer, los: Bouwer) => {
  const S: Muur = [KALK, MAT.pleister], w = opGevel(k, ...a), G = X.map(x => open(x, 1.36, 0.85, 2.76)); opGevel(los, ...a); wand(k, 0, w, 0, 4.2, G, S, 0.16); blokwerk(los, w, 3.76, G); lijst(k, 0.02, w - 0.02, 4.24, 0.32, RAND, 0, MAT.mat, KALK);
  for (const g of G) { kamer(k, g, -0.155); kozijn(k, g, -0.15, WIT, 4, [0.33, -0.66], 0.08); k.verf(RAND, MAT.steen); om(k, g, 0.09, 0.05, true); los.verf(RAND, MAT.steen); for (let i = 0; i < 6; i++) { const y = (t: number) => 3.0 + 0.15 * (1 - (2 * t - 1) ** 2), q = (t: number) => g.x + (t - 0.5) * 1.72; los.staaf([q(i / 6), y(i / 6), 0.05], [q((i + 1) / 6), y((i + 1) / 6), 0.05], 0.055, 4); } for (const s of [-1, 1]) los.blok(g.x + s * 0.86 - 0.07, 2.84, 0, g.x + s * 0.86 + 0.07, 3.04, 0.11, 'a'); }
  k.verf([150, 147, 138], MAT.steen).blok(0, 0, 0, w, 0.44, 0.05, 'ao').verf([152, 96, 76], BAK).blok(schouw - 0.32, 6.4, -4, schouw + 0.32, 9, -3.4, 'o').verf([196, 190, 176], MAT.steen).blok(schouw - 0.38, 9, -4.06, schouw + 0.38, 9.1, -3.34); los.verf([120, 124, 126], MAT.glans).ring(schouw, -3.7, 0.13, 0.13, 9.1, 9.5, 8).ring(schouw, -3.7, 0.2, 0.04, 9.56, 9.7, 8);
};

// ---------------------------------------------------------------- Hofje van Letmaet, 1625: één laag bak- en natuursteen onder een hoog dak
const LETMAET: [Punt, Punt] = [[-288.38, 113.3], [-278.45, 122.1]];
/** Band langs een dakhelling, tussen x0 en x1, van p naar q (diepte, hoogte) en d dik naar boven. */
function helling(k: Bouwer, x0: number, x1: number, p: [number, number], q: [number, number], d: number) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nz = ((q[1] - p[1]) / l) * d, ny = (-(q[0] - p[0]) / l) * d, P = (x: number, a: [number, number], u: number): P => [x, a[1] + ny * u, a[0] + nz * u]; k.vlak(P(x0, p, 1), P(x1, p, 1), P(x1, q, 1), P(x0, q, 1)).vlak(P(x1, p, 0), P(x1, q, 0), P(x1, q, 1), P(x1, p, 1)).vlak(P(x0, q, 0), P(x0, p, 0), P(x0, p, 1), P(x0, q, 1)).vlak(P(x0, p, 0), P(x1, p, 0), P(x1, p, 1), P(x0, p, 1)); }
function letmaet(k: Bouwer, los: Bouwer) {
  const S: Muur = [[150, 101, 80], BAK], w = opGevel(k, ...LETMAET), ramen = [1.94, 8.49, 11.67].map(x => open(x, 1.42, 0.48, 1.87)), deuren = [3.72, 6.79, 10.19].map(x => open(x, 0.8, 0.06, 1.89)), poort = open(5.29, 1.12, 0.02, 2.02, 0.56), G = [...ramen, ...deuren, poort]; opGevel(los, ...LETMAET);
  wand(k, 0, w, 0, 3.52, G, S, 0.17); banden(los, 0, w, [1.87], [...ramen, ...deuren, { ...poort, b: 1.7, top: 2.4 }], STEEN); los.verf(STEEN, MAT.steen); for (const [x, y] of [[0.12, 0.98], [w - 0.4, 0.98], [0.12, 2.7], [w - 0.4, 2.7]]) los.blok(x, y, 0, x + 0.28, y + 0.14, 0.03, 'a');
  for (const g of ramen) { kamer(los, g, -0.165); kozijn(los, g, -0.16, WIT, 4, [0.34, -0.66], 0.07); los.verf(STEEN, MAT.steen); om(los, g, 0.1, 0.035, true); }
  for (const g of deuren) { los.verf([42, 62, 52]).vlak([g.x - 0.4, 0.06, -0.15], [g.x + 0.4, 0.06, -0.15], [g.x + 0.4, 1.89, -0.15], [g.x - 0.4, 1.89, -0.15]).verf([54, 78, 66]); for (const [u, v] of [[0.2, 0.86], [1, 1.72]]) los.blok(g.x - 0.28, u, -0.15, g.x + 0.28, v, -0.125, 'a'); los.verf(GOUD, MAT.glans).blok(g.x + 0.27, 0.92, -0.15, g.x + 0.32, 1.02, -0.08, 'a').verf(STEEN, MAT.steen); om(los, g, 0.13, 0.04, true); los.blok(g.x - 0.5, 0, 0, g.x + 0.5, 0.07, 0.3, 'ao'); }
  for (const g of [...ramen, ...deuren]) blokboog(los, g.x, g.b + 0.16, 2.02, g.b > 1 ? 0.27 : 0.2, 0.22, g.b > 1 ? 9 : 7, i => i % 2 === 0, STEEN, [160, 104, 82], 0.02);
  // de poort: een ronde boog van natuursteen, met een cartouche erboven en de deur een stukje terug in de doorgang
  blokboog(los, poort.x, 1.12, 1.46, 0.56, 0.31, 9, () => true, STEEN, STEEN, 0.05); los.verf(STEEN, MAT.steen); for (const s of [-1, 1]) for (let y = 0; y < 1.4; y += 0.36) { const x = poort.x + s * (0.56 + (Math.round(y / 0.36) % 2 ? 0.13 : 0.18)), b = Math.round(y / 0.36) % 2 ? 0.13 : 0.18; los.blok(x - b, y + 0.015, 0, x + b, Math.min(1.47, y + 0.345), 0.08, 'ao'); }
  k.verf([120, 78, 62], BAK).vlak([4.73, 0, -0.17], [4.73, 0, -1.2], [4.73, 1.46, -1.2], [4.73, 1.46, -0.17]).vlak([5.85, 0, -1.2], [5.85, 0, -0.17], [5.85, 1.46, -0.17], [5.85, 1.46, -1.2]); { const B = boogLijn(poort, 6); for (let i = 0; i < 6; i++) k.vlak([B[i + 1][0], B[i + 1][1], -0.17], [B[i][0], B[i][1], -0.17], [B[i][0], B[i][1], -1.2], [B[i + 1][0], B[i + 1][1], -1.2]); k.verf([46, 58, 50]); for (let i = 0; i < 6; i++) k.vlak([B[i][0], 0, -1.2], [B[i + 1][0], 0, -1.2], [B[i + 1][0], B[i + 1][1], -1.2], [B[i][0], B[i][1], -1.2]); }
  los.verf([34, 44, 38]); for (let i = 1; i < 7; i++) los.vlak([4.73 + i * 0.16 - 0.008, 0.02, -1.19], [4.73 + i * 0.16 + 0.008, 0.02, -1.19], [4.73 + i * 0.16 + 0.008, 1.7, -1.19], [4.73 + i * 0.16 - 0.008, 1.7, -1.19]); los.verf(IJZER, MAT.glans).blok(4.8, 0.45, -1.2, 5.5, 0.51, -1.17, 'a').blok(4.8, 1.3, -1.2, 5.5, 1.36, -1.17, 'a');
  los.verf(STEEN, MAT.steen); plak(los, dubbel(poort.x, [[0, 2.42], [0.3, 2.47], [0.46, 2.62], [0.38, 2.76], [0.44, 2.92], [0.16, 3.02]]), 0, 0.09, [poort.x, 2.7]); los.verf([188, 178, 154], MAT.steen); plak(los, dubbel(poort.x, [[0, 2.5], [0.24, 2.55], [0.3, 2.7], [0.24, 2.88], [0, 2.92]]), 0.09, 0.105, [poort.x, 2.7]); for (const s of [-1, 1]) rol(los, poort.x + s * 0.44, 2.54, 0.075, STEEN, 0, 0.1);
  for (const x of [0.52, 2.94, 4.33, 6.24, 7.53, 9.52, 10.86, w - 0.42]) anker(los, x, 2.12, 0.78);
  // goot op klossen, daarboven een witte houten rand, twee opgemetselde zijgevels en vier schoorstenen
  k.verf(ROOMWIT).blok(-0.05, 3.3, -0.05, w + 0.05, 3.48, 0.26, 'a').blok(0, 3.48, -0.08, w, 4.3, 0.02, 'ao').blok(-0.03, 4.3, -0.14, w + 0.03, 4.38, 0.08, 'o'); los.verf(ROOMWIT); for (let i = 0; i <= 16; i++) { const x = 0.12 + ((w - 0.24) * i) / 16; los.blok(x - 0.05, 3.1, 0, x + 0.05, 3.3, 0.19, 'ab'); } los.verf([206, 198, 178]); for (let i = 0; i <= 8; i++) { const x = 0.06 + ((w - 0.12) * i) / 8; los.blok(x - 0.05, 3.48, 0.02, x + 0.05, 4.3, 0.05, 'a'); }
  for (const x of [0, w - 0.26]) { k.verf(...S); helling(k, x, x + 0.26, [0.02, 3.5], [-3.27, 8.42], 0.34); helling(k, x, x + 0.26, [-3.27, 8.42], [-6.55, 3.5], 0.34); k.verf(STEEN, MAT.steen); helling(k, x - 0.05, x + 0.31, [0.32, 3.7], [-2.98, 8.62], 0.1); helling(k, x - 0.05, x + 0.31, [-3.56, 8.62], [-6.84, 3.7], 0.1); k.blok(x - 0.05, 8.5, -3.62, x + 0.31, 8.84, -2.92, 'o'); }
  for (const x of [0.62, 3.48, 8.36, w - 0.66]) k.verf(...S).blok(x - 0.42, 7.6, -3.6, x + 0.42, 9.7, -2.95, 'o').verf(STEEN, MAT.steen).blok(x - 0.48, 9.7, -3.66, x + 0.48, 9.8, -2.89).verf([150, 88, 66]).ring(x - 0.18, -3.27, 0.12, 0.1, 9.8, 10.12, 7).ring(x + 0.18, -3.27, 0.12, 0.1, 9.8, 10.12, 7);
}

export const NOORD: Icoon[] = [
  { naam: 'Vrouwetoren', nr: 1674, jaar: 1493, bij: [-120, 222], verf: VERF.roodLei, alles: true, bouw: vrouwetoren },
  { naam: 'Hofje van Cincq', nr: 1556, jaar: 1701, bij: [-270, 131], verf: VERF.witLei, alles: true, bouw: cincq },
  { naam: 'Hofje van Cincq, links van de poort', nr: 1553, jaar: 1701, bij: [-275, 128], verf: VERF.witPan, weg: [[...LINKS]], bouw: vleugel(LINKS, [1.7, 4.2], 0.9) },
  { naam: 'Hofje van Cincq, rechts van de poort', nr: 1558, jaar: 1701, bij: [-267, 134], verf: VERF.witPan, weg: [[...RECHTS]], bouw: vleugel(RECHTS, [1.65, 4.1], 4.9) },
  { naam: 'Hofje van Letmaet', nr: 1551, jaar: 1625, bij: [-285, 118], verf: VERF.bruinGrijs, weg: [[...LETMAET]], bouw: letmaet },
];
