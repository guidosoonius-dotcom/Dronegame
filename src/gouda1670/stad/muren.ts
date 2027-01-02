// De stadsmuur van 1670: nog helemaal rond, van baksteen en recht in het water. Naast de Potterspoort zit de boog voor de schepen (Blaeu 1649; Bronnenboek 1670, 'De muur, de poorten en de molens').
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, DONKER, EIK, H, IJZER, LEI, NATHOUT, nrVan, tint, VERS, ZIE, type Timmer, type Werk } from '../../gouda1450/stad/hout';
import { BAKDONKER, boogwand, booglijn, kruisraam, muur, NATUUR, ronde, spleet, spits, vierkant, type Boog } from '../../gouda1450/stad/metsel';

type Punt = [number, number];
/** De hoeken van de muur, met de klok mee: links ligt het water. */
const ROND: Punt[] = [[85.9, -472.7], [53.9, -454.3], [-14, -473.8], [-55.5, -472.8], [-163, -436.1], [-209.4, -405.6], [-287, -346.1], [-393.4, -253.1], [-433.3, -209.6], [-455.8, -173.7], [-458.5, -122.7], [-454.4, -30.6], [-438.2, 19.1], [-360.3, 115.4], [-90.2, 360.5], [-16.3, 421.7], [31.7, 414.1], [53.6, 404], [132.3, 338.7], [139, 337.5], [233.6, 255.2], [296.6, 144.8], [336.8, 93.5], [349.5, -38.2], [396.3, -388.6], [369, -421.5]];
const IJSSEL: Punt[] = [[250, -487], [239, -489], [224, -493], [215, -497], [201, -501], [186, -504], [151, -507], [122, -506], [118, -496], [101, -481]];
/** Rode baksteen, lichter dan de muur van 1450: er is twee eeuwen aan gelapt. */
const MUUR: Kleur = [158, 100, 76], POORT: Kleur = [172, 104, 76], HOOG = 5.4;
/** [x, y, soort]: 0 rond met een spits, 1 rond en plat, 2 vierkant met een zadeldak, 3 vierkant en plat. Plaats en vorm volgens de kaart van Blaeu en Gouda Tijdmachine. */
const TORENS: [number, number, 0 | 1 | 2 | 3][] = [[37, -463, 1], [-12, -474, 1], [-98, -460, 0], [-245, -382, 0], [-405, -244, 1], [-454, -178, 3], [-459, -73, 0], [-401, 69, 1], [-345, 132, 2], [-270, 200, 2], [-174, 287, 0], [-88, 365, 1], [46, 410, 0], [138, 333, 0], [228, 264, 0], [281, 175, 1], [351, -34, 0], [366, -137, 0], [389, -315, 0], [399, -394, 1], [215, -497, 0]];
/** De andere poorten: [x, y, hoek van de doorgang, twee torentjes]. */
const POORTEN: [number, number, number, boolean][] = [[-16, 422, 1.67, true], [337, 94, 0.62, true], [120, -503, 4.6, true], [186, -504, 4.55, false], [239, -489, 4.5, false], [379, -239, 0.13, false], [-324, -313, 3.85, false]];
/** De boog voor de schepen: midden in de muur, met de vaarrichting de stad in. */
export const BOOG = { x: -420.5, y: 41, hoek: -0.681, b: 5.6, ys: 1.1, top: 3.9, dik: 2.6, half: 5.2 };
/** De Potterspoort (1618 vernieuwd): midden van het blok, de doorgang loopt langs `hoek` de stad in. */
export const POTTERSPOORT = { x: -440.6, y: 24.6, hoek: -0.14 };

/** Een punt op de muurlijn van de boog, `s` meter verder met de klok mee. */
const langsBoog = (s: number): Punt => [BOOG.x + Math.cos(BOOG.hoek + Math.PI / 2) * s, BOOG.y + Math.sin(BOOG.hoek + Math.PI / 2) * s];

export function bouwMuren(w: Werk) {
  const P = POTTERSPOORT, c = Math.cos(P.hoek), s = Math.sin(P.hoek), op = (u: number, v: number): Punt => [P.x + c * u - s * v, P.y + s * u + c * v];
  muur(w, IJSSEL.slice(0, 7), HOOG, 1, MUUR, { bogen: false }); muur(w, [IJSSEL[9], ...ROND.slice(0, 12), op(1.5, -5.2)], HOOG, 1, MUUR);
  muur(w, [op(2.6, 5), langsBoog(-BOOG.half + 0.1)], HOOG, 1, MUUR); muur(w, [langsBoog(BOOG.half - 0.1), ...ROND.slice(13), IJSSEL[0]], HOOG, 1, MUUR);
  for (const [x, y, soort] of TORENS) {
    const k = tint(MUUR, 0.9 + ((Math.abs(x * 7 + y * 3) % 10) / 10) * 0.18), spleten = [Math.PI, Math.PI * 0.68, Math.PI * 1.32];
    if (soort < 2) ronde(w, x, y, 3.6, soort ? 6.6 : 7.8, { k, dak: soort ? null : { h: 4.4, k: LEI }, n: 16, kraag: 0.22, spleten });
    else if (soort === 3) vierkant(w, x, y, 1.45, 3.6, 3.2, 7.4, { k, dak: null, kraag: 0.2 });
    else { vierkant(w, x, y, 0.84, 3.4, 3.6, 7.4, { k, dak: null, kraag: 0.16 }); w.vorm.langs(x, y, 8.4, 0.84); w.vorm.nr = nrVan(ZIE.lei); w.vorm.zadel(3.7, 7.6, 0, 3.4, { z0: 3.8, dik: 0 }); w.vast.langs(x, y, 8.4, 0.84).verf(k, MAT.baksteen).punt(3.5, 0, 3.3, 3.5).punt(3.5, 0, 3.3, -3.5, 0, true).verf([150, 92, 70], H.tegel).zadel(3.7, 7, 0, 3.4, { z0: 3.5, voor: -0.2, achter: -0.2 }); }
  }
  for (const [x, y, a, paar] of POORTEN) {
    const gang: Boog = { x: 0, b: 3.6, y0: 0.03, ys: 2.1 }; vierkant(w, x, y, a, 3.6, 4.2, 8.4, { k: tint(POORT, 0.94), dak: { h: 4.4 }, gang, nr: ZIE.steen });
    if (paar) for (const q of [-1, 1]) { const X = x - Math.cos(a) * 4 - Math.sin(a) * 4.4 * q, Y = y - Math.sin(a) * 4 + Math.cos(a) * 4.4 * q; ronde(w, X, Y, 1.7, 9.4, { k: tint(POORT, 0.9), dak: { h: 4.6 }, n: 12, kraag: 0.16 }); }
  }
  scheepsboog(w); potterspoort(w); voorpoort(w); rabat(w);
}

/** De boog voor de schepen: een dik stuk muur met een ronde boog van natuursteen, wijd genoeg voor een schip met de mast plat. Plaatselijk +x is de vaarrichting, +z ligt aan stuurboord. */
function scheepsboog(w: Werk) {
  const { vast: t, vorm } = w, B = BOOG, r = B.b / 2, h = HOOG + 0.9, D = B.dik / 2, L = B.half, n = 14, lijn: Punt[] = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * r, B.ys + Math.sin(a) * (B.top - B.ys)]; });
  vorm.langs(B.x, B.y, 0, B.hoek); vorm.nr = nrVan(ZIE.steen); vorm.blok(-D, -3.3, -L, D, h + 1.2, -r, 'o').blok(-D, -3.3, r, D, h + 1.2, L, 'o'); for (let i = 1; i < lijn.length; i++) vorm.blok(-D, Math.min(lijn[i - 1][1], lijn[i][1]), lijn[i - 1][0], D, h + 1.2, lijn[i][0], 'ba');
  for (const zij of [-1, 1]) t.langs(B.x, B.y, 0, B.hoek).even(0, 0, 0, (zij * Math.PI) / 2, () => { // zij -1 kijkt naar buiten, +1 naar de stad
    t.verf(tint(MUUR, 1.04), MAT.baksteen); const z = D; for (const s of [-1, 1]) { const a = s < 0 ? -L : r, b = s < 0 ? -r : L; t.vlak([a, -3.3, z], [b, -3.3, z], [b, h, z], [a, h, z]); }
    for (let i = 1; i < lijn.length; i++) { const [a, b] = lijn[i - 1], [c, d] = lijn[i]; t.vlak([a, b, z], [c, d, z], [c, h, z], [a, h, z]); }
    // de boog zelf: blokken natuursteen, om en om hoog, met een sluitsteen
    for (let i = 1; i < lijn.length; i++) { const f = i % 2 ? 1.16 : 1.1, [a, b] = lijn[i - 1], [c, d] = lijn[i], uit = (p: number, q: number, g: number): [number, number, number] => [p * g, B.ys + (q - B.ys) * (g + 0.03), z + 0.09], k = tint(NATUUR, 0.78 + 0.07 * (i % 3)); t.verf(k, MAT.steen).vlak([a, b, z + 0.09], [c, d, z + 0.09], uit(c, d, f), uit(a, b, f)).vlak(uit(a, b, f), uit(c, d, f), [c * f, B.ys + (d - B.ys) * (f + 0.03), z], [a * f, B.ys + (b - B.ys) * (f + 0.03), z]); }
    t.verf(tint(NATUUR, 0.92), MAT.steen).blok(-0.34, B.top - 0.12, z, 0.34, B.top + 0.72, z + 0.2, 'a'); for (const s of [-1, 1]) for (let y = -1.3; y < B.ys; y += 0.48) { const g = Math.round(y * 10) % 2 ? 0.56 : 0.36; t.verf(tint(NATUUR, 0.74), MAT.steen).blok(s > 0 ? r - 0.02 : -r - g, y, z - 0.02, s > 0 ? r + g : -r + 0.02, y + 0.44, z + 0.08, 'a'); }
    // kraag, kantelen en een waterlijst
    t.verf(tint(NATUUR, 0.72), MAT.steen).blok(-L, h - 0.62, z, L, h - 0.48, z + 0.14, 'a').verf(tint(MUUR, 0.94), MAT.baksteen).blok(-L - 0.1, h - 0.1, z - 0.42, L + 0.1, h + 0.5, z + 0.24); for (let i = 0; i < 5; i++) { const x = -L + 0.1 + i * 2.14; t.verf(MUUR, MAT.baksteen).blok(x, h + 0.5, z - 0.42, x + 1.5, h + 1.2, z + 0.24, 'o').verf(tint(NATUUR, 0.8), MAT.steen).blok(x - 0.05, h + 1.2, z - 0.48, x + 1.55, h + 1.3, z + 0.3); }
    if (zij < 0) { t.verf(tint(NATUUR, 0.96), MAT.steen).blok(-0.95, h - 2.05 + 1, z, 0.95, h - 2 + 1.06, z + 0.16, 'a'); }
  });
  t.langs(B.x, B.y, 0, B.hoek).verf(tint(MUUR, 0.7), MAT.baksteen); for (let i = 1; i < lijn.length; i++) { const [a, b] = lijn[i - 1], [c, d] = lijn[i]; t.vlak([-D, b, a], [D, b, a], [D, d, c], [-D, d, c]); } // het gewelf van onderen
  for (const s of [-1, 1]) { const z = s * r; if (s < 0) t.vlak([-D, -3.3, z], [D, -3.3, z], [D, B.ys, z], [-D, B.ys, z]); else t.vlak([D, -3.3, z], [-D, -3.3, z], [-D, B.ys, z], [D, B.ys, z]); const e = s * L; if (s < 0) t.vlak([D, -3.3, e], [-D, -3.3, e], [-D, h, e], [D, h, e]); else t.vlak([-D, -3.3, e], [D, -3.3, e], [D, h, e], [-D, h, e]); }
  t.verf(tint(MUUR, 0.8), MAT.baksteen).vlak([-D, h, L], [D, h, L], [D, h, -L], [-D, h, -L]);
  // ringen en een touw om het schip aan door te trekken
  for (const s of [-1, 1]) for (const x of [-D - 0.12, D + 0.12]) t.verf(IJZER, MAT.glans).ring(x, s * (r + 1), 0.16, 0.16, 0.9, 0.97, 8).verf([150, 128, 92], 0).staaf([x, 0.9, s * (r + 1)], [x, -1.2, s * (r + 1.05)], 0.035, 5);
}

/** De Potterspoort: een blok baksteen met een hoog leien dak, twee slanke torens aan de veldkant en daarvoor een front van lichte steen. Achter het blok steekt een vierkante traptoren met een eigen dakje uit (Blaeu). */
function potterspoort(w: Werk) {
  const { vast: t, vorm } = w, P = POTTERSPOORT, c = Math.cos(P.hoek), s = Math.sin(P.hoek), op = (u: number, v: number): Punt => [P.x + c * u - s * v, P.y + s * u + c * v], gang: Boog = { x: 0, b: 4.2, y0: 0.03, ys: 2.5 };
  vierkant(w, P.x, P.y, P.hoek, 4.6, 5.4, 10.4, { k: POORT, gang, dak: null, kraag: 0.3, nr: ZIE.steen });
  // schilddak: nok dwars op de doorgang, met een dakkapel naar het veld
  const A = 5.15, B = 5.95, y0 = 11.5, yn = 18.2, N = 1.9; for (const [d, echt] of [[t, true], [vorm, false]] as const) { d.langs(P.x, P.y, 0, P.hoek); if (echt) t.verf(LEI, MAT.lei); else vorm.nr = nrVan(ZIE.lei); d.vlak([-A, y0, -B], [-A, y0, B], [0, yn, N], [0, yn, -N]).vlak([A, y0, B], [A, y0, -B], [0, yn, -N], [0, yn, N]).vlak([-A, y0, B], [A, y0, B], [0, yn, N]).vlak([A, y0, -B], [-A, y0, -B], [0, yn, -N]); }
  t.verf([92, 96, 104], MAT.lood).blok(-0.14, yn - 0.06, -N - 0.1, 0.14, yn + 0.1, N + 0.1); for (const z of [-N, N]) vaan(t, 0, yn, z, z < 0 ? 1 : -1);
  for (const q of [-1, 1]) { t.even(q * 3, 13.2, 0, (q * Math.PI) / 2, () => { t.verf(tint(POORT, 1.02), MAT.baksteen).blok(-0.9, -0.6, -1.6, 0.9, 1.3, 0, 'oa').punt(0.9, 1.3, 2.5, 0).verf(LEI, MAT.lei).zadel(0.9, 2.6, 1.3, 2.5, { voor: 0.18, zij: 0.16, dik: 0.06 }).verf([70, 62, 52], MAT.ruit).vlak([-0.42, -0.1, 0.02], [0.42, -0.1, 0.02], [0.42, 1, 0.02], [-0.42, 1, 0.02]).verf(NATUUR, MAT.steen).blok(-0.56, -0.22, 0, 0.56, -0.1, 0.1, 'a'); }); }
  for (const q of [-1, 1]) { const [X, Y] = op(-4.9, q * 4.7); ronde(w, X, Y, 1.9, 12.2, { k: tint(POORT, 0.96), dak: { h: 7.4 }, n: 20, kraag: 0.2, steenvoet: 0.3, spleten: [-Math.PI / 2, -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.9] }); } // de twee slanke torens
  // het stenen front: bossen naast de boog, een lijst, het wapen en de zonnewijzer
  t.langs(P.x, P.y, 0, P.hoek); for (const q of [-1, 1]) t.even(0, 0, 0, (q * Math.PI) / 2, () => {
    const z = 4.6, lijn = booglijn(gang, 12); t.verf(tint(NATUUR, q < 0 ? 0.96 : 0.86), MAT.steen); boogwand(t, -2.9, 2.9, 0, 5.5, z + 0.18, [gang], 0.2, 12); t.blok(-3.1, 5.5, z, 3.1, 5.82, z + 0.42, 'a'); for (const x of [-2.9, 2.9]) t.vlak(...(x < 0 ? [[x, 0, z], [x, 0, z + 0.18], [x, 5.5, z + 0.18], [x, 5.5, z]] : [[x, 0, z + 0.18], [x, 0, z], [x, 5.5, z], [x, 5.5, z + 0.18]]) as [number, number, number][]);
    for (const x of [-1, 1]) for (let i = 0; i < 9; i++) t.verf(tint(NATUUR, 0.84 + 0.1 * (i % 2)), MAT.steen).blok(x * 2.55 - (i % 2 ? 0.4 : 0.3), 0.05 + i * 0.6, z + 0.14, x * 2.55 + (i % 2 ? 0.4 : 0.3), 0.57 + i * 0.6, z + 0.3, 'a'); void lijn;
    t.verf(tint(NATUUR, 0.92), MAT.steen).blok(-0.3, 4.3, z + 0.1, 0.3, 5.5, z + 0.4, 'a').blok(-1.15, 5.82, z, 1.15, 7.9, z + 0.16, 'a').vlak([-1.4, 7.9, z + 0.2], [1.4, 7.9, z + 0.2], [0, 8.8, z + 0.2]).verf([164, 52, 40], 0).vlak([-0.5, 6.15, z + 0.19], [0.5, 6.15, z + 0.19], [0.5, 7.6, z + 0.19], [-0.5, 7.6, z + 0.19]).verf([236, 232, 220], 0).vlak([-0.16, 6.15, z + 0.2], [0.16, 6.15, z + 0.2], [0.16, 7.6, z + 0.2], [-0.16, 7.6, z + 0.2]).verf([232, 190, 84], MAT.glans); for (const x of [-0.33, 0.33]) for (let i = 0; i < 3; i++) t.blok(x - 0.06, 6.34 + i * 0.44, z + 0.19, x + 0.06, 6.46 + i * 0.44, z + 0.23, 'a');
    for (const x of [-3.4, 3.4]) kruisraam(t, x, 6.3, z, 0, 1.1, 1.9); if (q < 0) { t.verf([226, 216, 190], MAT.pleister).blok(-0.9, 9, z, 0.9, 10.1, z + 0.08, 'a').verf([40, 36, 32], 0); for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, X = Math.cos(a), Y = -Math.sin(a); t.blok(X * 0.7 - 0.03, 10 + Y * 0.72 - 0.03, z + 0.08, X * 0.7 + 0.03, 10 + Y * 0.72 + 0.03, z + 0.1, 'a'); } t.staaf([0, 10, z + 0.06], [0.16, 9.5, z + 0.5], 0.02, 4); }
    t.verf([108, 74, 52], H.plank); for (const x of [-1, 1]) t.even(x * 2.06, 0, z - 0.5, -x * 1.72, () => t.blok(x > 0 ? -2 : 0, 0.06, -0.07, x > 0 ? 0 : 2, 3.6, 0.07)); // de deuren staan open
    if (q < 0) { t.verf(IJZER, 0); for (let i = -4; i <= 4; i++) t.blok(i * 0.46 - 0.05, 3.5, z - 0.9, i * 0.46 + 0.05, 4.7, z - 0.8, 'b'); t.blok(-2.1, 3.7, z - 0.92, 2.1, 3.82, z - 0.78); }
  });
  // de traptoren aan de stadskant
  const [X, Y] = op(5.6, -3.2); vierkant(w, X, Y, P.hoek, 1.9, 1.9, 13.2, { k: tint(POORT, 1.03), dak: { h: 5 }, kraag: 0.22, voet: -0.2 }); t.langs(X, Y, 0, P.hoek); for (const [y, r] of [[2.4, 1], [5.2, 1], [8, 1], [10.9, 1], [6.5, 0], [10.9, 0]] as const) spleet(t, r ? 1.92 : 0, y, r ? 0 : 1.92, r ? Math.PI / 2 : 0, NATUUR, 0.3, 0.9);
  // de lange brug: planken op jukken, met een ophaalbrug aan de kant van de poort
  const L = 21.8, H0 = 0.34, b = 2, wit: Kleur = [222, 216, 200]; vorm.langs(P.x, P.y, 0, P.hoek); vorm.nr = nrVan(ZIE.hout); vorm.blok(-L, -0.2, -b, -4.6, H0, b); t.langs(P.x, P.y, 0, P.hoek); const r = dobbel(1618);
  for (let i = 0; i < 52; i++) { const x = -L + i * 0.33; t.verf(tint([140, 112, 82], 0.78 + 0.36 * r()), H.balk).blok(x, H0 - 0.1, -b - 0.08 * r(), x + 0.31, H0, b + 0.08 * r(), 'o'); } t.verf(tint(EIK, 1.1), H.ligger); for (const z of [-b + 0.2, 0, b - 0.2]) t.blok(-L, H0 - 0.46, z - 0.15, -4.6, H0 - 0.1, z + 0.15, 'b');
  for (const x of [-17.5, -12.6, -9]) { t.verf(NATHOUT, H.nat); for (const z of [-b + 0.1, 0, b - 0.1]) t.blok(x - 0.17, -3, z - 0.17, x + 0.17, H0 - 0.46, z + 0.17, 'ob'); t.verf(tint(EIK, 0.9), H.balk).balk([x, H0 - 0.56, -b - 0.3], [x, H0 - 0.56, b + 0.3], 0.24); }
  for (const z of [-b - 0.04, b + 0.04]) { t.verf(wit, MAT.pleister); for (let i = 0; i < 6; i++) { const x = -L + 0.2 + i * 2.2; t.blok(x - 0.07, H0, z - 0.07, x + 0.07, H0 + 1.1, z + 0.07, 'o'); } t.blok(-L, H0 + 1.02, z - 0.07, -10.2, H0 + 1.14, z + 0.07).blok(-L, H0 + 0.52, z - 0.05, -10.2, H0 + 0.62, z + 0.05); vorm.blok(-L, H0, z - 0.07, -10.2, H0 + 1.1, z + 0.07, 'o').blok(-9.2, H0, z - 0.14, -8.9, H0 + 4.6, z + 0.14, 'o'); }
  for (const z of [-b, b]) t.verf(wit, MAT.pleister).blok(-9.22, H0, z - 0.16, -8.9, H0 + 4.7, z + 0.16).balk([-5, H0 + 4.9, z], [-13, H0 + 4.5, z], 0.24); // het portaal van de ophaalbrug, wit geverfd zoals op de kaart van Blaeu
  t.even(-9.06, 0, 0, Math.PI / 2, () => t.verf(wit, MAT.pleister).balk([-b - 0.3, H0 + 4.6, 0], [b + 0.3, H0 + 4.6, 0], 0.3).balk([-b - 0.1, H0 + 4.9, -3.9], [b + 0.1, H0 + 4.9, -3.9], 0.2).balk([-b - 0.1, H0 + 4.52, 3.7], [b + 0.1, H0 + 4.52, 3.7], 0.34)); t.verf(IJZER, 0); for (const z of [-b + 0.1, b - 0.1]) t.staaf([-13, H0 + 4.4, z], [-13.1, H0, z], 0.035, 4); void VERS; void BAKDONKER;
}

/** Het poortje op het Bolwerk, waar je eerst langs moest. */
function voorpoort(w: Werk) {
  const P = POTTERSPOORT, c = Math.cos(P.hoek), s = Math.sin(P.hoek), x = P.x - 25 * c, y = P.y - 25 * s, t = w.vast, gang: Boog = { x: 0, b: 3.3, y0: 0.03, ys: 1.9 }; vierkant(w, x, y, P.hoek, 2.6, 3.9, 5.4, { k: tint(POORT, 1.04), dak: null, kraag: 0.14, gang, voet: -0.3 });
  for (const q of [-1, 1]) { w.vorm.langs(x, y, 6.4, P.hoek); w.vorm.nr = nrVan(ZIE.lei); t.langs(x, y, 6.4, P.hoek); const z = q * 1.98; t.even(0, 0, z, Math.PI / 2, () => { t.verf(tint(POORT, 1.02), MAT.baksteen).punt(1.95, 0, 3.1, 2.7).punt(1.95, 0, 3.1, -2.7, 0, true).verf(LEI, MAT.lei).zadel(1.95, 5.4, 0, 3.1, { z0: 2.7, voor: 0.16, achter: 0.16, zij: 0.12 }); }); w.vorm.even(0, 0, z, Math.PI / 2, () => w.vorm.zadel(1.95, 5.4, 0, 3.1, { z0: 2.7, dik: 0 })); vaan(t, -2.6, 3.1, z, 1); }
  t.langs(x, y, 0, P.hoek); for (const q of [-1, 1]) t.even(0, 0, 0, (q * Math.PI) / 2, () => { t.verf(tint(NATUUR, 0.88), MAT.steen); boogwand(t, -2.1, 2.1, 0, 4, 2.72, [gang], 0.14, 10); t.blok(-2.3, 4, 2.6, 2.3, 4.2, 2.9, 'a'); for (const X of [-2.9, 2.9]) spleet(t, X, 3.4, 2.62, 0, NATUUR, 0.34, 0.9); });
}

/** 't Rabat, de kleine sluis naast het Bolwerk, met zijn ophaalbrug. */
function rabat(w: Werk) {
  const { vast: t, vorm } = w, x = -499, y = -39, a = 2.0, b = 1.5, H0 = 0.5; vorm.langs(x, y, 0, a + Math.PI / 2); vorm.nr = nrVan(ZIE.hout); vorm.blok(-7.5, -0.1, -b, 7.5, H0, b); t.langs(x, y, 0, a + Math.PI / 2); const r = dobbel(39);
  for (let i = 0; i < 44; i++) t.verf(tint([140, 112, 82], 0.8 + 0.34 * r()), H.balk).blok(-7.5 + i * 0.34, H0 - 0.1, -b, -7.5 + i * 0.34 + 0.32, H0, b, 'o'); t.verf(tint(EIK, 1.1), H.ligger); for (const z of [-b + 0.2, b - 0.2]) t.blok(-7.5, H0 - 0.5, z - 0.15, 7.5, H0 - 0.1, z + 0.15, 'b');
  for (const z of [-b, b]) { t.verf([222, 216, 200], MAT.pleister).blok(-3.2, H0, z - 0.14, -2.9, H0 + 4, z + 0.14, 'o').balk([2.6, H0 + 4.25, z], [-7, H0 + 3.8, z], 0.2); for (let i = 0; i < 6; i++) t.blok(-7.3 + i * 2.9 - 0.06, H0, z - 0.06, -7.3 + i * 2.9 + 0.06, H0 + 1, z + 0.06, 'o'); t.blok(-7.4, H0 + 0.94, z - 0.06, 7.4, H0 + 1.05, z + 0.06); t.verf(IJZER, 0).staaf([2.6, H0 + 4.2, z], [2.7, H0, z], 0.03, 4); } void DONKER; void spits;
}

/** Een ijzeren windvaan op een piek. De wind komt uit het oosten. */
export function vaan(t: Timmer, x: number, y: number, z: number, zij: number) { t.verf([58, 54, 50], MAT.glans).ring(x, z, 0.05, 0.025, y - 0.1, y + 1.7, 5).romp([[y + 0.25, 0.02, 0.02, z, x], [y + 0.42, 0.15, 0.15, z, x], [y + 0.58, 0.02, 0.02, z, x]], 7).verf([168, 54, 40], 0).blok(x - 0.95, y + 1.2, z - 0.02, x - 0.04, y + 1.62, z + 0.02); void zij; }
