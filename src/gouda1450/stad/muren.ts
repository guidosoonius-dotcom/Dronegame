// De stadsmuur met zijn torens en poorten. De steden rekenden in stenen: een muur van 0,8 tot 1,2 meter dik en zo'n zes meter hoog, met om de honderd meter een toren (Bronnenboek, 'De muur').
import { MAT } from '../../stad/bouwer';
import { dobbel, DONKER, EIK, H, IJZER, LEI, NATHOUT, nrVan, tint, ZIE, type Werk } from './hout';
import { BAK, BAKDONKER, boogvulling, boogwand, KALK, muur, NATUUR, ronde, spleet, vierkant, type Boog } from './metsel';

const M: [number, number][] = [[250, -487], [239, -489], [224, -493], [215, -497], [201, -501], [186, -504], [151, -507], [122, -506], [118, -496], [101, -481]];
const ROND: [number, number][] = [[85.9, -472.7], [53.9, -454.3], [-14, -473.8], [-55.5, -472.8], [-163, -436.1], [-209.4, -405.6], [-287, -346.1], [-393.4, -253.1], [-433.3, -209.6], [-455.8, -173.7], [-458.5, -122.7], [-454.4, -30.6], [-438.2, 19.1], [-360.3, 115.4], [-90.2, 360.5], [-16.3, 421.7], [31.7, 414.1], [53.6, 404], [132.3, 338.7], [139, 337.5], [233.6, 255.2], [296.6, 144.8], [336.8, 93.5], [349.5, -38.2], [396.3, -388.6], [369, -421.5]];
const TORENS: [number, number, boolean][] = [[37, -463, true], [-12, -474, true], [-98, -460, true], [-245, -382, false], [-405, -244, false], [-454, -178, false], [-459, -73, false], [-401, 69, false], [-345, 132, false], [-270, 200, false], [-174, 287, false], [-88, 365, false], [46, 410, false], [138, 333, false], [228, 264, false], [281, 175, false], [351, -34, false], [366, -137, false], [389, -315, true], [399, -394, true]];
const POORTEN: [number, number, number][] = [[-16, 422, 0.1], [337, 94, 2.2], [-437, 25, 1], [379, -239, 1.7], [-324, -313, 2.45], [-176, -426, 2.7], [364, -426, 0.8]];
/** De poort staat haaks op de weg over de IJsseldijk. */
export const DIJKSPOORT = { x: 118, y: -500, hoek: 0.25 };
/** De houten brug over de gracht, in meters vanaf het midden van de poort: eerst de ophaalbrug, dan de vaste brug tot op de dijk. */
/** De doorgang: breed genoeg voor een volgeladen wagen. De maat is van poorten elders. */
export const DOORGANG: Boog = { x: 0, b: 4.6, y0: 0.03, ys: 2.7, spits: true };
export const DIJKBRUG = { poort: 5.4, vast: 13.6, dijk: 51.8, breed: 4 };

export function bouwMuren(w: Werk) {
  const { vast: t, vorm } = w;
  muur(w, [M[1], M[2], M[3], M[4], [189, -503.4]], 5.2, 1, BAK); muur(w, [[183, -504.7], M[6], [119.8, -504.6]], 5.2, 1, BAK); muur(w, [[110, -494], M[9], ...ROND, [362, -430], [343, -452], [336, -468]], 5.2, 1, BAKDONKER);
  ronde(w, 215, -497, 3.6, 7.4, { k: KALK, mat: MAT.pleister, nr: ZIE.kalk, dak: { h: 2.6 }, n: 20, steenvoet: 0.2, spleten: [2.4, 3.3, 4.1] }); // Pieter Hugesztoren, wit van buiten en zonder hoge spits
  for (const [x, y, dak] of TORENS) ronde(w, x, y, 3.5, 7.4, { k: BAKDONKER, dak: dak ? { h: 3.6 } : { h: 3.2 }, n: 14, kraag: 0.25, spleten: [Math.PI, Math.PI * 0.7, Math.PI * 1.3] });
  for (const [x, y, a] of POORTEN) { vierkant(w, x, y, a, 4.2, 4, 9.5, { k: BAK, dak: { h: 4.6 } }); for (const r of [0, Math.PI]) t.even(0, 0, 0, r, () => poortboog(w, 4.02, 2.6)); for (const s of [-1, 1]) { const c = Math.cos(a), d = Math.sin(a); ronde(w, x + c * s * 5.2 - d * 3, y + d * s * 5.2 + c * 3, 2, 8.6, { k: BAK, dak: { h: 3.2 }, n: 12, kraag: 0.2 }); } }

  // ---- de Dijkspoort: een vierkant blok met een tentdak, en aan de veldkant twee ronde witte torens
  const { x, y, hoek } = DIJKSPOORT; vierkant(w, x, y, hoek, 5.5, 6.5, 10, { k: KALK, mat: MAT.pleister, dak: { h: 6.2 }, nr: ZIE.kalk, kraag: 0.42, gang: DOORGANG }); t.langs(x, y, 0, hoek);
  for (const r of [-Math.PI / 2, Math.PI / 2]) t.even(0, 0, 0, r, () => { openboog(w, 5.5, r > 0); for (const p of [-4.4, 0, 4.4]) spleet(t, p, p ? 6.8 : 7.9, 5.52, 0, KALK, 0.4, 1.1); });
  for (const z of [-6.1, 6.1]) ronde(w, x - 7 * Math.cos(hoek) + z * Math.sin(hoek), y - 7 * Math.sin(hoek) - z * Math.cos(hoek), 3.3, 11.6, { k: KALK, mat: MAT.pleister, nr: ZIE.kalk, dak: { h: 5.4 }, n: 20, kraag: 0.35, spleten: [-1.2, -0.4, -2, -1.6] });
  t.langs(x, y, 0, hoek).verf([124, 98, 72], H.plank).blok(1.2, 4.6, 6.5, 3, 6.6, 7.7).verf(LEI, MAT.lei).vlak([1, 6.6, 7.9], [3.2, 6.6, 7.9], [3.2, 7.3, 6.5], [1, 7.3, 6.5]).verf(tint(EIK, 0.8), H.balk).balk([1.4, 3.7, 6.5], [1.4, 4.6, 7.5], 0.16).balk([2.8, 3.7, 6.5], [2.8, 4.6, 7.5], 0.16); // het houten urinaal
  t.verf(EIK, H.lig).blok(-13.5, -0.16, -2, -5.4, 0.04, 2).verf(tint(EIK, 0.9), H.balk); for (const s of [-2.1, 2.1]) t.balk([-5.6, 6.2, s], [-13.2, 0.3, s], 0.05).balk([-13.5, 0, s], [-13.5, 1.1, s], 0.14).balk([-13.5, 1.05, s], [-7.6, 1.05, s], 0.09);
  // ---- de vaste brug: planken op drie liggers, en om de vijf meter een juk in het water
  const { dijk, vast, breed } = DIJKBRUG, B = breed / 2, r = dobbel(118); vorm.langs(x, y, 0, hoek); vorm.nr = nrVan(ZIE.hout); vorm.blok(-dijk, -0.4, -B, -5.4, 0.04, B);
  for (let i = 0, n = 86, b = (dijk - vast) / n; i < n; i++) t.verf(tint([170, 140, 104], 0.8 + 0.35 * r()), H.balk).blok(-vast - (i + 1) * b + 0.015, -0.06, -B - 0.1 * r(), -vast - i * b, 0.04, B + 0.1 * r(), 'o');
  t.verf(tint(EIK, 1.1), H.ligger); for (const z of [-B + 0.2, 0, B - 0.2]) t.blok(-dijk, -0.42, z - 0.15, -vast, -0.06, z + 0.15, 'b');
  for (let i = 0; i <= 7; i++) { const a = -vast - 0.4 - i * 5; t.verf(NATHOUT, H.nat); for (const z of [-B + 0.2, 0, B - 0.2]) t.blok(a - 0.16, -2.6, z - 0.16, a + 0.16, -0.42, z + 0.16, 'ob'); t.verf(tint(EIK, 0.9), H.balk).balk([a, -0.52, -B - 0.3], [a, -0.52, B + 0.3], 0.22).balk([a + 0.18, -1.5, -B], [a + 0.18, -0.55, B], 0.1); }
  for (const s of [-1, 1]) { t.verf(tint(EIK, 1.1), H.balk); for (let i = 0; i <= 10; i++) { const a = -vast - 0.2 - (i / 10) * (dijk - vast - 0.4); t.blok(a - 0.07, -0.3, s * (B + 0.06) - 0.07, a + 0.07, 1.08, s * (B + 0.06) + 0.07, 'o'); } t.verf(tint(EIK, 1.2), H.ligger).blok(-dijk, 1.02, s * (B + 0.06) - 0.08, -vast, 1.15, s * (B + 0.06) + 0.08).blok(-dijk, 0.5, s * (B + 0.06) - 0.04, -vast, 0.61, s * (B + 0.06) + 0.04); }
}
/** De lijst om de doorgang van de Dijkspoort. Aan de stadskant staan de deuren open; aan de veldkant bewegen hek en deuren, en die staan in src/gouda1450/stad/toneelstukken.ts. */
function openboog(w: Werk, z: number, deuren: boolean) {
  const t = w.vast, g = DOORGANG, b = g.b, top = g.ys + b * 0.88 + 0.35; t.verf(tint(NATUUR, 0.86), MAT.steen); boogwand(t, -b / 2 - 0.5, b / 2 + 0.5, 0, top, z + 0.14, [g], 0.16, 10); t.vlak([-b / 2 - 0.5, top, z + 0.14], [b / 2 + 0.5, top, z + 0.14], [b / 2 + 0.5, top, z], [-b / 2 - 0.5, top, z]);
  for (const s of [-1, 1]) t.blok(s < 0 ? -b / 2 - 0.5 : b / 2 + 0.46, 0, z, s < 0 ? -b / 2 - 0.46 : b / 2 + 0.5, top, z + 0.14, 'ob');
  if (deuren) { t.verf([116, 82, 56], H.plank); for (const s of [-1, 1]) t.even((s * b) / 2, 0, z + 0.2, -s * 1.9, () => t.blok(s > 0 ? -b * 0.48 : 0, 0.05, -0.06, s > 0 ? 0 : b * 0.48, 4.2, 0.06)); }
}
/** Een dichte doorgang met een spitsboog, open deuren en een valhek dat omhoog staat, voor de poorten ver van de route. Het vlak ligt op z. */
function poortboog(w: Werk, z: number, b: number) {
  const t = w.vast, g: Boog = { x: 0, b, y0: 0, ys: 2.5, spits: true }; t.verf(tint(NATUUR, 0.86), MAT.steen); boogwand(t, -b / 2 - 0.5, b / 2 + 0.5, 0, 2.5 + b * 0.98 + 0.35, z + 0.14, [g], 0.16, 8); t.vlak([-b / 2 - 0.5, 2.85 + b * 0.98, z + 0.14], [b / 2 + 0.5, 2.85 + b * 0.98, z + 0.14], [b / 2 + 0.5, 2.85 + b * 0.98, z], [-b / 2 - 0.5, 2.85 + b * 0.98, z]); t.verf([40, 34, 30], 0); boogvulling(t, g, z + 0.02);
  t.verf(IJZER, 0); for (let i = -3; i <= 3; i++) t.blok((i * b) / 7 - 0.04, 2.7, z + 0.03, (i * b) / 7 + 0.04, 2.6 + b * 0.86 - Math.abs(i) * b * 0.16, z + 0.1, 'ab'); t.blok(-b * 0.42, 3.2, z + 0.03, b * 0.42, 3.3, z + 0.11, 'a'); t.verf([116, 82, 56], H.plank); for (const s of [-1, 1]) t.even((s * b) / 2, 0, z + 0.12, s * 0.5, () => t.blok(s > 0 ? 0 : -b * 0.46, 0.05, -0.06, s > 0 ? b * 0.46 : 0, 2.7, 0.06)); void DONKER;
}
