// Het gemeentehuis aan de Beukenhof: lange witte platen met donkere stroken glas die per travee verspringen, een houten portaal met de naam erop, en ervoor een bordes met trappen, een hellingbaan en hagen.
// De verdeling van de voorgevel is gemeten op een rechtgezette foto; omtrek, dak en bordes komen uit de kaart en de luchtfoto. x loopt langs de voorgevel van zuid naar noord, z is naar het plein toe.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { naden, Vak } from './bouwdoos';
import { haag } from './groen';

export const GEMEENTEHUIS = new Vak(-93.9, 180.4, 1.287), BORDES = 0.6;
const G = GEMEENTEHUIS, B = BORDES, TOP = B + 8.24, L = 44.6, D = -27.1;
const WIT: Kleur = [226, 229, 228], DONKER: Kleur = [38, 41, 45], RAND: Kleur = [168, 173, 176], HOUT: Kleur = [148, 106, 70], NERF: Kleur = [98, 68, 46], TEGEL: Kleur = [164, 163, 158], RVS: Kleur = [186, 190, 192], HAAG: Kleur = [44, 58, 38];
const kans = (n: number) => { const v = Math.sin(n * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };

/** De voorgevel: waar elke travee begint, en dan van boven naar beneden waar plaat en glas elkaar afwisselen. De bovenste strook is altijd wit. */
const VOOR: [number, number[]][] = [
  [0, [8.1, 7.1, 6.7, 5.9, 4.9, 4.4, 4, 2.9, 2.5, 1.65, 0.6, 0]], [1.86, [8.1, 7.3, 6.93, 5.65, 4.48, 3.35, 2.73, 1.45, 0.6, 0]], [5.58, [8.1, 7.1, 6.73, 5.9, 4.88, 4.4, 4.02, 2.95, 2.55, 1.68, 0.62, 0]], [9.29, [8.1, 7.3, 6.73, 5.5, 4.6, 3.5, 2.9, 2.1, 0.65, 0]],
  [13, [8.1, 7.3, 6.7, 5.45, 4.48, 3.4]], [16.7, [8.1, 7.3, 6.5, 5.65, 5.07, 4.62, 4.25, 3.4]], [20.4, [8.1, 7.27, 6.28, 5.45, 4.48, 3.4]], [24.2, [8.1, 7.08, 6.5, 5.6, 4.7, 3]], [27.9, [8.1, 6.88, 6.28, 5.65, 4.88, 4.45, 4.05, 2.83]],
  [31.6, [8.1, 7.08, 6.68, 5.65, 4.68, 3.15]], [35.3, [8.1, 6.88, 6.5, 5.65, 4.68, 2.83]], [39, [8.1, 7.08, 6.68, 5.67, 4.68, 3.15]], [42.7, [8.1, 6.88, 6.5, 5.88, 4.88, 4.47, 4.05, 2.83]],
], HEEL = VOOR.filter(([, h]) => h[h.length - 1] === 0).map(([, h]) => h);

const vlak = (k: Bouwer, x0: number, y0: number, x1: number, y1: number, z: number) => k.vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
/** Een ruit met een kantoor erachter; `licht` is hoe hard de lamp brandt. Blauw is de hoogte van de vloer erachter: zie het kantoor in beeld/shaders/model.ts. */
const ruit = (k: Bouwer, x0: number, y0: number, x1: number, y1: number, z: number, zaad: number, licht = 150) => vlak(k.verf([kans(zaad) * 255, kans(zaad + 5) > 0.25 ? licht * (0.7 + 0.5 * kans(zaad + 9)) : 0, 128 + (y0 > B + 3 ? 42 : B * 10)], MAT.raam), x0, y0, x1, y1, z);

/** Eén travee: witte platen en daartussen stroken glas in een donker kozijn, een paar met de zonwering half omlaag. */
function travee(k: Bouwer, los: Bouwer, x0: number, x1: number, H: number[], zaad: number) {
  const Z = -0.09, m = (x0 + x1) / 2, breed = x1 - x0 > 2.4;
  for (let i = 1; i < H.length; i++) {
    const b = H[i - 1] + B, a = H[i] + B; if (i % 2) { vlak(k.verf(WIT), x0, a, x1, b, 0); if (breed) vlak(los.verf([176, 180, 180]), m - 0.008, a, m + 0.008, b, 0.004); continue; }
    ruit(k, x0, a, x1, b, Z, zaad + i * 3.7); los.verf([170, 174, 174]).vlak([x0, a, Z], [x0, a, 0], [x1, a, 0], [x1, a, Z]).verf([120, 124, 126]).vlak([x0, b, 0], [x0, b, Z], [x1, b, Z], [x1, b, 0]);
    los.verf(DONKER); vlak(los, x0, a, x1, a + 0.06, Z + 0.03); vlak(los, x0, b - 0.06, x1, b, Z + 0.03); vlak(los, x0, a + 0.06, x0 + 0.05, b - 0.06, Z + 0.03); vlak(los, x1 - 0.05, a + 0.06, x1, b - 0.06, Z + 0.03); if (breed) vlak(los, m - 0.04, a + 0.06, m + 0.04, b - 0.06, Z + 0.03);
    if (b - a > 0.75 && kans(zaad * 1.9 + i) > 0.55) for (const [p, q] of breed ? [[x0, m], [m, x1]] : [[x0, x1]]) { if (kans(p * 3.1 + i) > 0.7) continue; const s = b - (b - a) * (0.25 + 0.5 * kans(zaad + i * 2.3)); los.verf([84, 86, 88], MAT.doek); vlak(los, p + 0.06, s, q - 0.06, b - 0.05, Z + 0.036); los.verf([206, 208, 206]); vlak(los, p + 0.06, s - 0.05, q - 0.06, s, Z + 0.04); }
  }
  los.verf([44, 47, 50]); vlak(los, x0 - 0.014, H[H.length - 1] + B, x0 + 0.014, H[0] + B, 0.006);
}
/** Een zijde van het gebouw vanaf (u0, v0): de plint, de traveeën, en de grijze rand eromheen. */
function zijde(k: Bouwer, los: Bouwer, u0: number, v0: number, u1: number, v1: number, zaad: number) {
  const w = G.muur(k, u0, v0, u1, v1); G.muur(los, u0, v0, u1, v1); const n = Math.max(1, Math.round(w / 3.717)); vlak(k.verf([116, 118, 118], MAT.pleister), 0, 0, w, B, 0);
  for (let i = 0; i < n; i++) travee(k, los, (w * i) / n, (w * (i + 1)) / n, HEEL[Math.floor(kans(zaad + i * 1.3) * HEEL.length)], zaad * 7 + i * 13); k.verf(RAND, MAT.glans).blok(-0.05, B + 8.1, -0.3, w + 0.05, TOP + 0.08, 0.07, 'a');
}
/** Glas van vloer tot plafond, een stuk teruggezet onder de platen, met om de 1,86 meter een stijl. */
function pui(k: Bouwer, los: Bouwer, x0: number, x1: number, top: number, z: number, zaad: number, licht = 220) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.86)), d = (x1 - x0) / n; for (let i = 0; i < n; i++) ruit(k, x0 + d * i, B, x0 + d * (i + 1), B + top, z, zaad + i * 0.01, licht);
  los.verf(DONKER); for (let i = 0; i <= n; i++) los.blok(x0 + d * i - 0.03, B, z, x0 + d * i + 0.03, B + top, z + 0.1, 'aob'); los.blok(x0, B, z, x1, B + 0.08, z + 0.1, 'alro').blok(x0, B + top - 0.1, z, x1, B + top, z + 0.1, 'alrb');
}

/** Hoe de letters van de naam geschreven worden, in eenheden van een kleine letter hoog; `b` is hoe breed ze zijn. */
type Lijn = [number, number][];
const boog = (x: number, y: number, rx: number, ry: number, a: number, b: number, n = 12): Lijn => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; });
const N: Lijn = [[0, 0.62], [0.12, 0.88], [0.36, 1], [0.58, 0.92], [0.7, 0.66], [0.7, 0]], E: Lijn[] = [[[0.04, 0.52], [0.84, 0.52], ...boog(0.44, 0.5, 0.42, 0.5, 4, 315)]];
const LETTER: Record<string, { b: number; l: Lijn[] }> = {
  G: { b: 1.22, l: [[...boog(0.68, 0.72, 0.64, 0.74, 48, 318), [1.18, 0.34], [1.18, 0.66], [0.74, 0.66]]] }, e: { b: 0.86, l: E }, n: { b: 0.7, l: [[[0, 0], [0, 1]], N] }, m: { b: 1.36, l: [[[0, 0], [0, 1]], N.map(([x, y]) => [x * 0.95, y]), N.map(([x, y]) => [0.68 + x * 0.97, y])] },
  t: { b: 0.52, l: [[[0.2, 1.36], [0.2, 0.26], [0.3, 0.05], [0.52, 0.02]], [[0, 1], [0.5, 1]]] }, h: { b: 0.7, l: [[[0, 0], [0, 1.5]], N] }, u: { b: 0.72, l: [[[0, 1], [0, 0.34], [0.12, 0.08], [0.34, 0], [0.58, 0.12], [0.72, 0.38]], [[0.72, 1], [0.72, 0]]] },
  i: { b: 0.04, l: [[[0.02, 0], [0.02, 1]], [[0.02, 1.32], [0.02, 1.44]]] }, s: { b: 0.7, l: [[[0.66, 0.86], [0.42, 1], [0.16, 0.95], [0.05, 0.76], [0.2, 0.58], [0.5, 0.45], [0.68, 0.26], [0.54, 0.05], [0.26, 0], [0.02, 0.13]]] },
};
/** De naam in losse letters, van `x0` tot `x1`, met de voet op hoogte `y`. */
function naam(k: Bouwer, woord: string, x0: number, x1: number, y: number, z: number) {
  const L0 = [...woord].map(c => LETTER[c]), tot = L0.reduce((s, l) => s + l.b, 0), wit = 0.36, m = (x1 - x0) / (tot + wit * (L0.length - 1)); k.verf([62, 66, 70]); let x = x0;
  for (const l of L0) { for (const s of l.l) for (let i = 0; i < s.length - 1; i++) { const [a, b] = s[i], [c, d] = s[i + 1], e = 0.13 * m, w = Math.hypot(c - a, d - b) || 1, ex = ((c - a) / w) * e * 0.4, ey = ((d - b) / w) * e * 0.4; k.staaf([x + a * m - ex, y + b * m - ey, z], [x + c * m + ex, y + d * m + ey, z], e, 4); } x += (l.b + wit) * m; }
}

/** Het houten portaal: een luifel op twee wangen, links een wand van planken, dan glas, en rechts het tochtportaal met de schuifdeuren. */
function portaal(k: Bouwer, los: Bouwer) {
  const x0 = 14.49, x1 = 25.28, y0 = B + 3, y1 = B + 3.46, Z = 2.05, planken = (a: number, b: number, c: number, d: number, z: number) => naden(los, a, b, c, d, z + 0.006, 0.17, NERF, true);
  k.verf(HOUT).blok(x0, y0, 0, x1, y1, Z, 'ab').verf([96, 98, 98], MAT.pleister).vlak([x0, y1, Z], [x1, y1, Z], [x1, y1, 0], [x0, y1, 0]).verf(HOUT).blok(x0, B, 0, x0 + 0.36, y0, Z - 0.1, 'aob').blok(x1 - 0.32, B, 0, x1, y0, Z, 'aob'); planken(x0, x1, y0, y1, Z);
  vlak(k.verf(HOUT), x0 + 0.36, B, 17.05, y0, 0.1); planken(x0 + 0.36, 17.05, B, y0, 0.1); los.verf(DONKER); vlak(los, 15.5, B + 1.1, 15.95, B + 1.7, 0.112); los.verf([238, 238, 232]); vlak(los, 15.53, B + 1.13, 15.92, B + 1.67, 0.116);
  pui(k, los, 17.05, 21.58, 2.98, 0.1, 31, 245); G.zet(k); G.zet(los);
  // het tochtportaal: twee glazen zijkanten en voorin de schuifdeuren
  for (const [a, b] of [[[21.58, 0.12], [21.58, 1.7]], [[24.92, 1.7], [24.92, 0.12]]] as [[number, number], [number, number]][]) { const w = G.muur(k, b[0], b[1], a[0], a[1]); G.muur(los, b[0], b[1], a[0], a[1]); ruit(k, 0, B, w, y0, 0, 44, 245); los.verf(DONKER).blok(0, B, -0.02, 0.07, y0, 0.05, 'ob').blok(w - 0.07, B, -0.02, w, y0, 0.05, 'ob'); }
  G.zet(k); G.zet(los); for (const [a, b, s] of [[21.58, 22.4, 1], [22.4, 23.25, 2], [23.25, 24.1, 2], [24.1, 24.92, 1]]) { ruit(k, a, B, b, y0, s === 2 ? 1.64 : 1.7, 51, 245); los.verf(DONKER); vlak(los, a, B, a + 0.05, y0, 1.72); vlak(los, b - 0.05, B, b, y0, 1.72); vlak(los, a, B, b, B + 0.1, 1.72); }
  los.verf(DONKER); vlak(los, 21.58, B + 2.4, 24.92, B + 2.52, 1.725); for (let i = 0; i < 6; i++) los.verf([255, 226, 178], MAT.lamp).blok(15.6 + i * 1.7, y0 - 0.02, 0.95, 15.8 + i * 1.7, y0, 1.15, 'b');
  naam(k, 'Gemeentehuis', 16.75, 23.5, y1 + 0.03, Z - 0.16); los.verf([120, 124, 126], MAT.glans).staaf([16.8, y1 + 0.05, Z - 0.16], [23.5, y1 + 0.05, Z - 0.16], 0.03, 4);
}

/** Een leuning van roestvrij staal met liggende spijlen; de vloer mag schuin lopen. */
function leuning(k: Bouwer, los: Bouwer, a: [number, number], b: [number, number], h0 = B, h1 = h0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.6)), p = (t: number, y: number): P => [a[0] + (b[0] - a[0]) * t, h0 + (h1 - h0) * t + y, a[1] + (b[1] - a[1]) * t];
  k.verf(RVS, MAT.glans).staaf(p(0, 1), p(1, 1), 0.05, 5); los.verf(RVS, MAT.glans); for (let i = 0; i <= n; i++) los.staaf(p(i / n, 0), p(i / n, 1), 0.045, 4); for (const y of [0.18, 0.36, 0.54, 0.72]) los.staaf(p(0, y), p(1, y), 0.016, 3);
}
/** Het bordes van grijze platen: de brede trap voor de deur, links de hellingbaan, rechts treden rond de hoek, en hagen voor de rand. */
function bordes(k: Bouwer, los: Bouwer) {
  G.zet(k); G.zet(los); const V = 4.75; k.verf(TEGEL, MAT.steen).blok(14.6, 0, 0, 21.6, B, 3.05, 'aol').blok(21.6, 0, 0, 44.3, B, V, 'aol'); los.verf([112, 112, 108]); for (let x = 16; x < 44; x += 1.5) los.vlak([x - 0.008, B + 0.004, x < 21.6 ? 3.05 : V], [x + 0.008, B + 0.004, x < 21.6 ? 3.05 : V], [x + 0.008, B + 0.004, 0.2], [x - 0.008, B + 0.004, 0.2]); for (let z = 1.2; z < V; z += 1.2) los.vlak([z < 3 ? 14.6 : 21.6, B + 0.004, z + 0.008], [44.3, B + 0.004, z + 0.008], [44.3, B + 0.004, z - 0.008], [z < 3 ? 14.6 : 21.6, B + 0.004, z - 0.008]);
  k.verf(TEGEL, MAT.steen).vlak([14.6, 0.03, V], [21.6, B, V], [21.6, B, 3.05], [14.6, 0.03, 3.05]).vlak([14.6, 0, V], [21.6, 0, V], [21.6, B, V], [14.6, 0.03, V]); // hellingbaan
  for (let i = 1; i < 4; i++) { const y = B - 0.15 * i, z = V + 0.36 * i; k.verf([176, 175, 170], MAT.steen).blok(21.65, 0, z - 0.36, 25, y, z, 'ao').blok(35, 0, z - 0.36, 44.3 + 0.36 * i, y, z, 'ao').blok(44.3 + 0.36 * (i - 1), 0, 0.3, 44.3 + 0.36 * i, y, z, 'ao'); los.verf([92, 94, 94]); vlak(los, 21.65, y - 0.02, 25, y, z + 0.004); vlak(los, 35, y - 0.02, 44.3 + 0.36 * i, y, z + 0.004); }
  leuning(k, los, [14.7, 3.1], [21.5, 3.1], B); leuning(k, los, [14.7, V - 0.05], [21.6, V - 0.05], 0.03, B); leuning(k, los, [25.05, V - 0.08], [34.95, V - 0.08]); leuning(k, los, [14.66, 0.3], [14.66, 3.05]); leuning(k, los, [35, V - 0.05], [35, V - 1.1]);
  haag(k, 14.7, V + 0.1, 21.5, V + 0.9, 0.62, HAAG); haag(k, 25.1, V + 0.1, 34.8, V + 0.9, 0.62, HAAG);
}
/** Het dak: rijen zonnepanelen langs de randen, een veld met twintig daklichten en in het midden de installaties. */
function dak(k: Bouwer, los: Bouwer) {
  G.zet(k); G.zet(los); k.verf([78, 80, 82], MAT.pleister).vlak([0, TOP - 0.06, 0], [L, TOP - 0.06, 0], [L + 0.9, TOP - 0.06, D], [0.5, TOP - 0.06, D]); const y = TOP - 0.05;
  const rij = (u0: number, u1: number, v: number) => { const n = Math.floor((u1 - u0) / 1.72); for (let i = 0; i < n; i++) { const a = u0 + i * 1.72, b = a + 1.68; k.verf([112, 118, 124]).vlak([a, y + 0.1, v], [b, y + 0.1, v], [b, y + 0.4, v - 0.98], [a, y + 0.4, v - 0.98]).vlak([b, y, v - 0.98], [a, y, v - 0.98], [a, y + 0.4, v - 0.98], [b, y + 0.4, v - 0.98]); los.verf([24, 29, 44], MAT.glans).vlak([a + 0.03, y + 0.115, v - 0.03], [b - 0.03, y + 0.115, v - 0.03], [b - 0.03, y + 0.405, v - 0.95], [a + 0.03, y + 0.405, v - 0.95]); } };
  for (const v of [-1.4, -2.9, -4.4]) rij(1.4, 43.2, v); for (const v of [-22.2, -23.7, -25.2]) rij(1.6, 43.6, v); for (const v of [-7.4, -8.9, -13.4, -14.9, -16.4, -17.9]) rij(1.4, 8.4, v);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const a = 27.6 + i * 1.95, c = -9.6 - j * 2.2; k.verf([70, 73, 76]).blok(a, y, c - 1.5, a + 1.4, y + 0.3, c, 'o'); los.verf([104, 124, 138], MAT.glans).vlak([a + 0.08, y + 0.31, c - 0.08], [a + 1.32, y + 0.31, c - 0.08], [a + 1.32, y + 0.31, c - 1.42], [a + 0.08, y + 0.31, c - 1.42]); }
  k.verf([206, 208, 206]).blok(13, y, -17.4, 17.4, y + 1.9, -14.6, 'o').blok(19, y, -12.6, 21.6, y + 1.5, -10.6, 'o').verf([98, 102, 106]).blok(18.6, y, -18.6, 22.8, y + 1.2, -15.4, 'o').verf([172, 178, 182], MAT.glans); for (const [a, b] of [[[11, -9], [24.6, -9]], [[24.6, -9], [24.6, -19]], [[17.4, -16], [26, -16]], [[10.4, -20], [24.6, -20]], [[10.4, -20], [10.4, -10]]]) k.staaf([a[0], y + 0.42, a[1]], [b[0], y + 0.42, b[1]], 0.42, 6);
  los.verf([60, 63, 66]); for (let i = 0; i < 5; i++) los.blok(13.2 + i * 0.82, y + 0.4, -14.6, 13.8 + i * 0.82, y + 1.6, -14.58, 'a');
}

export function gemeentehuis(k: Bouwer, los: Bouwer) {
  // de voorgevel: links tot op de grond, in het midden boven het portaal, rechts boven teruggezet glas
  G.muur(k, 0, 0, L, 0); G.muur(los, 0, 0, L, 0); vlak(k.verf([116, 118, 118], MAT.pleister), 0, 0, 14.6, B, 0); VOOR.forEach(([x, H], i) => travee(k, los, x, VOOR[i + 1]?.[0] ?? L, H, i * 17 + 3)); k.verf(RAND, MAT.glans).blok(-0.05, B + 8.1, -0.3, L + 0.05, TOP + 0.08, 0.07, 'a');
  vlak(k.verf([112, 116, 118]), 13, B, 14.6, B + 3.4, 0); vlak(k.verf(HOUT), 14.4, B, 25.4, B + 3.4, 0.02); // achter het portaal
  pui(k, los, 25.3, L - 0.5, 3.15, -0.5, 73); for (const [i, [x, H]] of VOOR.entries()) if (x > 24) { const a = Math.max(25.3, x), b = VOOR[i + 1]?.[0] ?? L, y = B + H[H.length - 1]; k.verf([204, 207, 206]).vlak([a, y, 0], [a, y, -0.5], [b, y, -0.5], [b, y, 0]); if (y < B + 3.1) vlak(los.verf([204, 207, 206]), a, y, b, B + 3.16, -0.48); } k.verf(TEGEL, MAT.steen).vlak([25.3, B, 0], [L, B, 0], [L, B, -0.55], [25.3, B, -0.55]);
  portaal(k, los);
  // de andere drie kanten hebben dezelfde platen; aan de noordkant steken twee stukken iets uit
  zijde(k, los, 0.5, D, 0, 0, 5); zijde(k, los, L + 1.1, -26.5, 0.5, D, 9); zijde(k, los, L, 0, L, -4.7, 13); zijde(k, los, L + 0.8, -4.7, L + 0.8, -10.2, 17); zijde(k, los, L - 0.4, -10.2, L - 0.4, -19, 21); zijde(k, los, L + 1.1, -19, L + 1.1, -26.5, 25);
  G.zet(k); k.verf(WIT); for (const [u0, u1, v] of [[L, L + 0.8, -4.7], [L - 0.4, L + 0.8, -10.2], [L - 0.4, L + 1.1, -19]]) k.vlak([u0, 0, v], [u1, 0, v], [u1, TOP, v], [u0, TOP, v]); k.verf([78, 80, 82], MAT.pleister).vlak([L - 0.5, TOP - 0.06, -4.7], [L + 0.8, TOP - 0.06, -4.7], [L + 0.8, TOP - 0.06, -10.2], [L - 0.5, TOP - 0.06, -10.2]).vlak([L - 0.5, TOP - 0.06, -19], [L + 1.1, TOP - 0.06, -19], [L + 1.1, TOP - 0.06, -26.5], [L - 0.5, TOP - 0.06, -26.5]);
  bordes(k, los); dak(k, los); k.zet(); los.zet();
}
