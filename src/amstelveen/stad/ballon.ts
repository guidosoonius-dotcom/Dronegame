// De luchtballon van de maker boven de berm van de A9: een envelop van 24 bolle banen, een rieten mand en een brander. Alles staat rond de vloer van de mand; src/amstelveen/beeld/ballon.ts tekent hem en zet er de naam van het spel op.
import type { BufferGeometry } from 'three';
import { Bouwer, type Kleur } from '../../stad/bouwer';
import { strepen } from '../../stad/letters';

/** Waarvan iets gemaakt is; staat in de alfa van de kleur, voor de shader. */
export const STOF = { doek: 0, riet: 1, vast: 2, vuur: 3 } as const;
export const BANEN = 24;
/** De vloer van de mand is nul. De mond van de envelop, de band met de naam (onderkant en hoogte van de letters) en de brander. */
export const MAAT = { mond: 3.7, naam: 14.8, letter: 1.7, rond: 8.15, brander: 2.5, top: 22.15 };

/** Hoe wijd de envelop is, van de mond tot de kruin: hoogte boven de mond en straal. */
const PROFIEL = [[0, 1.15], [1.2, 1.75], [3, 3.05], [5, 4.6], [7, 6.05], [9, 7.2], [11, 7.95], [12.6, 8.2], [14.2, 7.95], [15.7, 7.1], [16.9, 5.7], [17.8, 3.9], [18.3, 2.1], [18.45, 0.02]] as const;
/** Een vloeiende lijn door het profiel; `t` telt de punten. */
function door(t: number): [number, number] {
  const i = Math.min(Math.floor(t), PROFIEL.length - 2), u = t - i, q = [-1, 0, 1, 2].map(k => PROFIEL[Math.min(PROFIEL.length - 1, Math.max(0, i + k))]);
  return [0, 1].map(a => 0.5 * (2 * q[1][a] + (q[2][a] - q[0][a]) * u + (2 * q[0][a] - 5 * q[1][a] + 4 * q[2][a] - q[3][a]) * u * u + (3 * q[1][a] - q[0][a] - 3 * q[2][a] + q[3][a]) * u ** 3)) as [number, number];
}

export function bouwBallon(): BufferGeometry {
  const b = new Bouwer(), rijen = 22, m = BANEN * 2, S = Array.from({ length: rijen }, (_, i) => door((i / (rijen - 1)) * (PROFIEL.length - 1))), hoek = (j: number) => (j / m) * 2 * Math.PI;
  const P = (i: number, j: number): [number, number, number] => { const [h, r] = S[i], q = r * (j % 2 ? 1.008 : 0.978); return [Math.sin(hoek(j)) * q, MAAT.mond + h, Math.cos(hoek(j)) * q]; }, N = (i: number, j: number): [number, number, number] => { const a = S[Math.max(0, i - 1)], c = S[Math.min(rijen - 1, i + 1)], dh = c[0] - a[0], dr = c[1] - a[1], l = Math.hypot(dh, dr); return [(Math.sin(hoek(j)) * dh) / l, -dr / l, (Math.cos(hoek(j)) * dh) / l]; };
  b.verf([255, 255, 255], STOF.doek); for (let i = 0; i < rijen - 1; i++) for (let j = 0; j < m; j++) b.drie(P(i, j), P(i, j + 1), P(i + 1, j + 1), [N(i, j), N(i, j + 1), N(i + 1, j + 1)]).drie(P(i, j), P(i + 1, j + 1), P(i + 1, j), [N(i, j), N(i + 1, j + 1), N(i + 1, j)]);
  const rond = Array.from({ length: 16 }, (_, i) => (i / 16) * 2 * Math.PI), LEER: Kleur = [74, 44, 28], TOUW: Kleur = [196, 178, 142], STAAL: Kleur = [150, 154, 160], mand = { hoekig: 5 };
  b.verf([150, 104, 58], STOF.riet).net([[0, 0.56, 0.56], [0.1, 0.6, 0.6], [0.6, 0.605, 0.605], [1.07, 0.62, 0.62]], rond, undefined, mand).verf([110, 74, 42], STOF.vast).net([[0.06, 0.01, 0.01], [0.061, 0.58, 0.58]], rond, undefined, mand).verf(LEER, STOF.vast).net([[1.04, 0.635, 0.635], [1.09, 0.668, 0.668], [1.14, 0.65, 0.65], [1.15, 0.605, 0.605], [1.08, 0.59, 0.59]], rond, undefined, mand).net([[0.0, 0.575, 0.575], [0.05, 0.62, 0.62], [0.1, 0.61, 0.61]], rond, undefined, mand);
  const F = 0.3, H = 2.08; for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    b.verf(LEER, STOF.vast).staaf([x * 0.53, 1.08, z * 0.53], [x * F, H, z * F], 0.028, 5).verf(TOUW, STOF.vast).staaf([x * 0.6, 1.1, z * 0.255], [x * 0.36, 2.05, z * 0.15], 0.014, 4); // aan deze vier touwen kun je je vasthouden
    b.verf(STAAL, STOF.vast).staaf([x * F, H, z * F], [x > 0 === z > 0 ? -x * F : x * F, H, x > 0 === z > 0 ? z * F : -z * F], 0.02, 5);
    for (const u of [-0.5, 0, 0.5]) { const a = Math.atan2(x, z) + u; b.verf(STAAL, STOF.vast).staaf([x * F, H, z * F], [Math.sin(a) * 1.14, MAAT.mond + 0.05, Math.cos(a) * 1.14], 0.007, 3); }
  }
  for (const x of [-0.13, 0.13]) b.verf(STAAL, STOF.vast).staaf([x, H, -F], [x, H, F], 0.016, 4).ring(x, 0, 0.075, 0.075, H, 2.34, 9).verf([198, 142, 74], STOF.vast).ring(x, 0, 0.115, 0.115, 2.3, 2.46, 11).ring(x, 0, 0.1, 0.1, 2.46, 2.3, 11).verf([255, 200, 120], STOF.vuur).romp([[2.4, 0.05, 0.05, 0, x], [2.75, 0.15, 0.15, 0, x], [3.3, 0.14, 0.14, 0, x], [3.9, 0.08, 0.08, 0, x], [4.5, 0.01, 0.01, 0, x]], 8);
  return b.bouw();
}

/** Waar je tegenaan vliegt, van de laagste tot de hoogste stand van de mand; `slag` is hoeveel hij stijgt. */
export function ballonBots(b: Bouwer, slag: number) {
  b.blok(-0.66, 0, -0.66, 0.66, 1.1, 0.66, 'b').blok(-0.66, 1.1, -0.66, 0.66, 1.1 + slag, 0.66, 'bo').romp([[MAAT.mond, 1.2, 1.2], [6.8, 3.2, 3.2], [10.8, 6.4, 6.4], [14.8, 8.1, 8.1], [18 + slag, 8.1, 8.1], [20 + slag, 6.6, 6.6], [21.6 + slag, 3.6, 3.6], [22.2 + slag, 0.1, 0.1]], 12);
}

/** De naam van het spel als afstandsveld: hoe ver elk puntje van de dichtstbijzijnde streep ligt. Zo blijven de letters van dichtbij én van ver scherp. `breed` is hoeveel letterhoogtes het beeld beslaat, met rondom `RAND`. */
export const RAND = 0.2, DIK = 0.1;
export function naamveld(naam = 'RAKELINGS', H = 44): { a: Uint8Array<ArrayBuffer>; b: number; h: number; breed: number } {
  const l = strepen(naam, 1, 0.36), lang = Math.max(...l.flatMap(([x0, , x1]) => [x0, x1])), breed = lang + 2 * RAND, hoog = 1 + 2 * RAND, B = Math.ceil((H * breed) / hoog / 4) * 4, a = new Uint8Array(B * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) {
    const x = ((i + 0.5) / B) * breed - RAND, y = ((j + 0.5) / H) * hoog - RAND; let d = 9; for (const [x0, y0, x1, y1] of l) { const dx = x1 - x0, dy = y1 - y0, u = Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))), e = Math.hypot(x - x0 - u * dx, y - y0 - u * dy); if (e < d) d = e; }
    a[j * B + i] = Math.round(255 * Math.min(1, Math.max(0, 0.5 + (DIK - d) / (2 * RAND))));
  } return { a, b: B, h: H, breed };
}
