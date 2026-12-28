// Wat in elke Goudse tuin terugkomt: een rij planten, een bankje en een oude lantaarn.
import { MAT, type Bouwer, type Kleur } from './bouwer';

export type Punt = readonly [number, number];
export const ZWART: Kleur = [30, 32, 34], GROEN: Kleur = [38, 62, 48];

/** Een rij planten: kaartjes om en om gedraaid, half in de grond gestoken zodat van de bloembak alleen de bloemen te zien zijn. */
export function border(k: Bouwer, a: Punt, b: Punt, soort: 0 | 1, breed: number, hoog: number, diep: number) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(w / (breed * 0.62)); k.zet(a[0], 0, -a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) * w) / n, s = Math.sin(i * 12.9898) * 43758.5453, f = s - Math.floor(s), t = (i % 2 ? 0.55 : -0.55) + (f - 0.5) * 0.5, z = (f - 0.5) * 0.7, c = Math.cos(t) * breed * 0.5, e = Math.sin(t) * breed * 0.5, h = hoog * (0.85 + 0.3 * f); k.plant([[x - c, -diep, z - e], [x + c, -diep, z + e], [x + c, h, z + e], [x - c, h, z - e]], soort, f > 0.5); }
}
export const bankje = (k: Bouwer, x: number, y: number, hoek: number) => { k.zet(x, 0, -y, hoek).verf(GROEN); for (const z of [-0.17, 0, 0.17]) k.blok(-0.85, 0.42, z - 0.07, 0.85, 0.46, z + 0.07, 'o'); for (const h of [0.6, 0.78]) k.blok(-0.85, h, -0.3, 0.85, h + 0.13, -0.26, 'o'); k.verf(ZWART, MAT.glans); for (const s of [-0.7, 0.7]) k.blok(s - 0.03, 0, -0.28, s + 0.03, 0.42, 0.22, 'ob').blok(s - 0.03, 0.42, -0.33, s + 0.03, 0.9, -0.29, 'o'); };
export const lantaarn = (k: Bouwer, x: number, y: number) => k.zet(x, 0, -y).verf(ZWART, MAT.glans).ring(0, 0, 0.13, 0.1, 0, 0.5, 6).ring(0, 0, 0.055, 0.045, 0.5, 3, 5).ring(0, 0, 0.05, 0.15, 3, 3.1, 4).ring(0, 0, 0.26, 0.02, 3.55, 3.82, 4).verf([255, 226, 170], MAT.lamp).ring(0, 0, 0.13, 0.2, 3.1, 3.55, 4);
