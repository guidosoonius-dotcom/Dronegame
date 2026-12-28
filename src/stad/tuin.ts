// De tuin tussen de Sint-Jan en de Jeruzalemkapel, tegenover het Willem Vroesenhuis: een gietijzeren hek op een bakstenen muurtje, een oude rode beuk, heesters, bloembedden en een paar beelden.
// De plek van het gras, het pad en de gewone bomen komt uit de kaart; de aankleding komt van foto's.
import { biebBots } from './biebspul';
import { kerkBots } from './sintjanbots';
import { MAT, type Bouwer, type Kleur } from './bouwer';

type Punt = readonly [number, number];
/** Hek van noordoost naar het poortje, en van het poortje naar het water. */
const HEK: Punt[][] = [[[204.9, -69], [205.9, -80], [206.5, -91], [206.6, -96.5], [206.3, -99.3], [204.5, -101.3], [202, -102.2], [199.9, -102.2]], [[196.2, -101.2], [190, -99.2], [183, -96.8], [174.9, -94]]];
const ZWART: Kleur = [30, 32, 34], STEEN: Kleur = [150, 146, 134], BRONS: Kleur = [62, 54, 42], GROEN: Kleur = [38, 62, 48], HOOG = 0.52;

/** Soort boom, in de duizendtallen van de straal: 0 straatboom, 1 rode beuk met stam, 2 groene heester, 3 zijkruin van de beuk, 4 heester in herfstkleur. */
export const boomMaat = (v: number) => ({ soort: v >= 9000 ? -1 : Math.floor(v / 1000), straal: (v % 1000) / 40 });
const BEUK: Punt = [187, -84.4], KRUIN: [number, number, number][] = [[3.6, 0.8, 3.7], [-1.2, 3.7, 3.5], [-3.7, -0.6, 3.6], [1, -3.6, 3.7]];
const HEESTERS: [x: number, y: number, straal: number, soort: 2 | 4][] = [[202.6, -72, 1.35, 2], [203.4, -76.2, 1.1, 4], [203.9, -83, 1.4, 2], [204.2, -87.2, 1.05, 4], [204.3, -93, 1.3, 2], [202.2, -98.6, 1.15, 4], [189.2, -97.1, 1.2, 2], [176.4, -87.2, 1.35, 2], [178.4, -93, 1.1, 4], [181.6, -109, 1.2, 2], [184.2, -113, 1.05, 4]];
/** Zet de rode beuk op zijn plek en plant de heesters. */
export function metTuin(bomen: Int16Array): Int16Array {
  const q = (x: number, y: number, straal: number, soort: number) => [Math.round(x * 40), Math.round(y * 40), Math.round(straal * 40) + soort * 1000];
  let i = 0, d = 1e9; for (let j = 0; j < bomen.length; j += 3) { const e = Math.hypot(bomen[j] / 40 - 182.4, bomen[j + 1] / 40 + 92.7); if (e < d) { d = e; i = j; } }
  const uit = Int16Array.from([...bomen, ...KRUIN.flatMap(([x, y, r]) => q(BEUK[0] + x, BEUK[1] + y, r, 3)), ...HEESTERS.flatMap(h => q(...h))]); uit.set(q(...BEUK, 4.7, 1), i); return uit;
}

/** Botsvorm: het hek en de sokkels, en alles binnen in de Chocoladefabriek. */
export function tuinBots(b: Bouwer) {
  biebBots(b); kerkBots(b);
  for (const l of HEK) for (let i = 1; i < l.length; i++) { const [p, q] = [l[i - 1], l[i]]; b.zet().vlak([p[0], 0, -p[1]], [q[0], 0, -q[1]], [q[0], 2.1, -q[1]], [p[0], 2.1, -p[1]]); }
  for (const [x, y, h, r] of [[194, -96, 2.4, 0.5], [202.4, -95.6, 2, 0.35]]) b.zet(x, 0, -y).ring(0, 0, r, r, 0, h, 4);
}

function paal(k: Bouwer, x: number, z: number, zwaar = 1) { k.verf(ZWART, MAT.glans).romp([[HOOG, 0.15 * zwaar, 0.15 * zwaar, z, x], [HOOG + 0.22, 0.14 * zwaar, 0.14 * zwaar, z, x], [HOOG + 0.28, 0.085 * zwaar, 0.085 * zwaar, z, x], [HOOG + 1.2, 0.075 * zwaar, 0.075 * zwaar, z, x], [HOOG + 1.28, 0.135 * zwaar, 0.135 * zwaar, z, x], [HOOG + 1.42, 0.06, 0.06, z, x], [HOOG + 1.54, 0.09 * zwaar, 0.09 * zwaar, z, x], [HOOG + 1.78, 0.008, 0.008, z, x]], 5); }
function hekken(k: Bouwer) {
  for (const l of HEK) for (let i = 1; i < l.length; i++) { // plaatselijk: x langs het hek, +z de tuin in
    const [p, q] = [l[i - 1], l[i]], w = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(w / 3)); k.zet(p[0], 0, -p[1], Math.atan2(q[1] - p[1], q[0] - p[0]));
    k.verf([116, 84, 70], MAT.baksteen).blok(0, 0, -0.16, w, HOOG - 0.09, 0.16, 'ob').verf([136, 104, 88], MAT.baksteen).blok(0, HOOG - 0.09, -0.2, w, HOOG, 0.2, 'o');
    k.verf(ZWART, MAT.glans); for (const y of [0.16, 1.02]) k.blok(0, HOOG + y, -0.018, w, HOOG + y + 0.045, 0.018, 'lr'); for (let x = 0.14; x < w; x += 0.27) k.ring(x, 0, 0.013, 0.008, HOOG + 0.02, HOOG + 1.3, 3);
    for (let j = 0; j < n; j++) { const x = (j * w) / n; paal(k, x, 0); k.staaf([x, HOOG + 0.95, 0], [x, 0.1, 0.75], 0.018, 3); }
  }
  for (const [x, y, naar] of [[199.9, -102.2, 1], [196.2, -101.2, -1]] as const) { // het poortje staat open
    k.zet(x, 0, -y, naar > 0 ? 1.35 : 1.75).verf([116, 84, 70], MAT.baksteen).blok(-0.24, 0, -0.24, 0.24, HOOG, 0.24, 'o'); paal(k, 0, 0, 1.5); k.verf(ZWART, MAT.glans); for (const h of [0.16, 0.7, 1.5]) k.blok(0, h, -0.02, 1.6, h + 0.05, 0.02, 'l'); for (let u = 0.2; u < 1.65; u += 0.2) k.ring(u, 0, 0.012, 0.008, 0.14, 1.72, 3);
  }
}

/** Een rij planten: kaartjes om en om gedraaid, half in de grond gestoken zodat van de bloembak alleen de bloemen te zien zijn. */
function border(k: Bouwer, a: Punt, b: Punt, soort: 0 | 1, breed: number, hoog: number, diep: number) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(w / (breed * 0.62)); k.zet(a[0], 0, -a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) * w) / n, s = Math.sin(i * 12.9898) * 43758.5453, f = s - Math.floor(s), t = (i % 2 ? 0.55 : -0.55) + (f - 0.5) * 0.5, z = (f - 0.5) * 0.7, c = Math.cos(t) * breed * 0.5, e = Math.sin(t) * breed * 0.5, h = hoog * (0.85 + 0.3 * f); k.plant([[x - c, -diep, z - e], [x + c, -diep, z + e], [x + c, h, z + e], [x - c, h, z - e]], soort, f > 0.5); }
}

const bankje = (k: Bouwer, x: number, y: number, hoek: number) => { k.zet(x, 0, -y, hoek).verf(GROEN); for (const z of [-0.17, 0, 0.17]) k.blok(-0.85, 0.42, z - 0.07, 0.85, 0.46, z + 0.07, 'o'); for (const h of [0.6, 0.78]) k.blok(-0.85, h, -0.3, 0.85, h + 0.13, -0.26, 'o'); k.verf(ZWART, MAT.glans); for (const s of [-0.7, 0.7]) k.blok(s - 0.03, 0, -0.28, s + 0.03, 0.42, 0.22, 'ob').blok(s - 0.03, 0.42, -0.33, s + 0.03, 0.9, -0.29, 'o'); };
const lantaarn = (k: Bouwer, x: number, y: number) => k.zet(x, 0, -y).verf(ZWART, MAT.glans).ring(0, 0, 0.13, 0.1, 0, 0.5, 6).ring(0, 0, 0.055, 0.045, 0.5, 3, 5).ring(0, 0, 0.05, 0.15, 3, 3.1, 4).ring(0, 0, 0.26, 0.02, 3.55, 3.82, 4).verf([255, 226, 170], MAT.lamp).ring(0, 0, 0.13, 0.2, 3.1, 3.55, 4);

export function bouwTuin(k: Bouwer) {
  hekken(k);
  border(k, [175.6, -93.3], [182.6, -95.6], 0, 1.15, 0.42, 0.62); border(k, [184, -96.2], [191.5, -98.6], 0, 1.15, 0.45, 0.62); border(k, [176.4, -92.4], [184.4, -95.2], 1, 1.1, 0.5, 0.08); // geraniums achter het hek aan het plein
  border(k, [203.6, -70.4], [204.8, -81], 1, 1.35, 0.72, 0.1); border(k, [205, -84], [205.3, -96], 1, 1.35, 0.72, 0.1); border(k, [202.7, -79], [203.4, -90], 1, 1.1, 0.5, 0.1); border(k, [201.4, -100.4], [204.2, -98.6], 0, 1.1, 0.42, 0.6); // varens langs de Jeruzalemstraat
  border(k, [182, -107], [186.2, -111.6], 1, 1.1, 0.5, 0.1);
  { // bronzen beeld op een blok natuursteen
    k.zet(194, 0, 96, 0.4).verf(STEEN, MAT.steen).blok(-0.62, 0, -0.5, 0.62, 0.18, 0.5, 'o').blok(-0.46, 0.18, -0.36, 0.46, 1.05, 0.36, 'o').verf(BRONS, MAT.glans);
    for (const s of [-1, 1]) k.romp([[1.05, 0.16, 0.13, 0.02, s * 0.2], [1.25, 0.13, 0.14, 0.1 - s * 0.04, s * 0.21], [1.55, 0.17, 0.15, 0.03, s * 0.19], [1.78, 0.2, 0.15, -0.02, s * 0.17], [1.96, 0.17, 0.12, 0, s * 0.16], [2.04, 0.06, 0.07, 0.03, s * 0.13], [2.12, 0.095, 0.115, 0.05, s * 0.11], [2.24, 0.085, 0.1, 0.04, s * 0.1], [2.3, 0.01, 0.01, 0.03, s * 0.1]], 7); // twee figuren die tegen elkaar aan leunen
    k.staaf([-0.32, 1.88, 0.04], [-0.1, 1.5, 0.2], 0.045, 5).staaf([0.32, 1.88, 0.04], [0.02, 1.56, 0.2], 0.045, 5);
  }
  { // borstbeeld op een zuil, tussen de heesters
    k.zet(202.4, 0, 95.6, -1.2).verf(STEEN, MAT.steen).blok(-0.32, 0, -0.32, 0.32, 0.12, 0.32, 'o').blok(-0.23, 0.12, -0.23, 0.23, 1.36, 0.23, 'o').blok(-0.28, 1.36, -0.28, 0.28, 1.44, 0.28, 'o').verf(BRONS, MAT.glans).romp([[1.44, 0.1, 0.1], [1.52, 0.2, 0.13], [1.66, 0.25, 0.15], [1.74, 0.09, 0.09], [1.8, 0.075, 0.08, 0.01], [1.9, 0.105, 0.125, 0.02], [2.02, 0.09, 0.1, 0.01], [2.07, 0.01, 0.01, 0.01]], 8);
  }
  k.zet(180.4, 0, 78.6, 0.5).verf([128, 126, 116], MAT.steen).blok(-0.36, 0, -0.07, 0.36, 0.95, 0.07, 'o').ring(0, 0, 0.4, 0.3, 0, 0.08, 4); k.vlak([-0.36, 0.95, 0.07], [0.36, 0.95, 0.07], [0.2, 1.1, 0.07], [-0.2, 1.1, 0.07]); // de ene overgebleven grafsteen
  for (const [x, y, h] of [[195.2, -92, 1.5], [196, -84, 1.5], [178.6, -98.4, 2.8]] as const) bankje(k, x, y, h); for (const [x, y] of [[201.6, -90.6], [195.4, -77], [191.6, -96.4]] as const) lantaarn(k, x, y);
  k.zet();
}
