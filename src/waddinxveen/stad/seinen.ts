// De stoplichten op het kruispunt aan de voet van de hefbrug: twee witte portalen over de Henegouwerweg, een zwanenhals boven de Brugweg en lage palen voor wie van de brug komt en voor wie fietst. De portalen staan waar ze op de luchtfoto staan.
// Welke lamp er brandt zegt de regeling in verkeer.ts; de lampen zelf zijn donker en src/waddinxveen/beeld/levend.ts tekent er licht overheen.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { wegHoogte } from './kruisen';

const WIT: Kleur = [226, 228, 226], ZWART: Kleur = [20, 20, 22], DOF: Kleur[] = [[44, 10, 8], [44, 30, 8], [8, 38, 22]];
/** Een lamp: `nr` is de richting op het kruispunt (zie RICHTINGEN), -1 is altijd rood. `plek` telt van boven: rood, oranje, groen. */
export interface Lens { x: number; y: number; h: number; kijkt: number; nr: number; plek: 0 | 1 | 2; maat: number }
/** Een kop met drie lampen: waar het midden hangt, waar hij heen kijkt (als pijl op de kaart), voor welke richting hij is, en hoe groot de lampen zijn. */
interface Kop { x: number; y: number; h: number; kijkt: [number, number]; nr: number; r: number }
const PORTAAL = [{ a: [230.3, 177.5], b: [246.8, 176.1] }, { a: [225.8, 157.2], b: [243, 155] }] as const, BALK = 5.9;
const NOORD: [number, number] = [0.22, 0.97], ZUID: [number, number] = [-0.33, -0.94], grond = 3.4, G = 0.105, K = 0.07;
const KOPPEN: Kop[] = [
  { x: 233.9, y: 177.2, h: grond + 5.35, kijkt: NOORD, nr: 2, r: G }, { x: 237.3, y: 176.9, h: grond + 5.35, kijkt: NOORD, nr: 0, r: G }, { x: 241, y: 176.6, h: grond + 5.35, kijkt: NOORD, nr: -1, r: G },
  { x: 232.4, y: 156.35, h: grond + 5.35, kijkt: ZUID, nr: 1, r: G }, { x: 236.6, y: 155.8, h: grond + 5.35, kijkt: ZUID, nr: 5, r: G },
  { x: 251, y: 165.6, h: grond + 5.05, kijkt: [0.99, 0.1], nr: 4, r: G }, { x: 253.48, y: 171.13, h: grond + 2.9, kijkt: [0.99, 0.1], nr: 4, r: G }, { x: 226.9, y: 160.5, h: grond + 2.9, kijkt: [-0.98, 0.17], nr: 3, r: G },
  { x: 254.4, y: 169.9, h: grond + 2.1, kijkt: [0.97, -0.2], nr: 7, r: K }, { x: 224.9, y: 152.5, h: grond + 2.1, kijkt: [-0.35, 0.93], nr: 8, r: K }, { x: 240.3, y: 147, h: grond + 2.1, kijkt: [-0.28, -0.96], nr: 6, r: K }, { x: 248.2, y: 181.8, h: grond + 2.1, kijkt: [0.1, 1], nr: 6, r: K },
];
export const LENZEN: Lens[] = KOPPEN.flatMap(({ x, y, h, kijkt: [fx, fy], nr, r }) => { const l = Math.hypot(fx, fy); return [0, 1, 2].map(i => ({ x: x + (fx / l) * 0.08, y: y + (fy / l) * 0.08, h: h + r * 3 * (1 - i), kijkt: Math.atan2(fy, fx), nr, plek: i as 0 | 1 | 2, maat: r })); });

function kop(b: Bouwer, { x, y, h, kijkt: [fx, fy], r }: Kop) {
  const half = r * 1.55, t = r * 4.6; b.zet(x, h, -y, Math.atan2(fx, -fy)).verf(ZWART).blok(-half, -t, -0.13, half, t, 0.05); const s = r * 1.6; b.verf(WIT, MAT.glans).vlak([-half - s, -t - s, -0.03], [half + s, -t - s, -0.03], [half + s, t + s, -0.03], [-half - s, t + s, -0.03]).verf(ZWART).vlak([-half - s * 0.7, -t - s * 0.7, -0.02], [half + s * 0.7, -t - s * 0.7, -0.02], [half + s * 0.7, t + s * 0.7, -0.02], [-half - s * 0.7, t + s * 0.7, -0.02]);
  for (let i = 0; i < 3; i++) { const m = r * 3 * (1 - i); b.verf(DOF[i], MAT.glans).rondel(0, m, 0.056, r, 9).verf(ZWART); for (let j = 0; j < 4; j++) { const p = (v: number, z: number): [number, number, number] => { const a = -0.25 + (v / 4) * (Math.PI + 0.5); return [Math.cos(a) * r * 1.12, m + Math.sin(a) * r * 1.12, z]; }; b.vlak(p(j, 0.05), p(j, 0.05 + r * 1.6), p(j + 1, 0.05 + r * 1.6), p(j + 1, 0.05)); } }
}

export function seinen(k: Bouwer, los: Bouwer) {
  k.zet().verf(WIT, MAT.glans); for (const { a: [ax, ay], b: [bx, by] } of PORTAAL) {
    const ha = wegHoogte(ax, ay), hb = wegHoogte(bx, by), top = grond + BALK, l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l; k.zet(ax, 0, -ay).ring(0, 0, 0.16, 0.11, ha - 0.1, top, 8, 0, true).zet(bx, 0, -by).ring(0, 0, 0.16, 0.11, hb - 0.1, top - 0.5, 8, 0, true);
    k.zet().staaf([ax - ux * 0.3, top - 0.06, -(ay - uy * 0.3)], [bx - ux * 0.7, top - 0.06, -(by - uy * 0.7)], 0.115, 6).staaf([bx - ux * 0.75, top - 0.06, -(by - uy * 0.75)], [bx - ux * 0.2, top - 0.2, -(by - uy * 0.2)], 0.105, 6).staaf([bx - ux * 0.22, top - 0.18, -(by - uy * 0.22)], [bx, top - 0.55, -by], 0.105, 6); // rechts loopt de balk met een bocht de poot in
  }
  // de zwanenhals boven de Brugweg, en de lage palen
  { const [x, y] = [253.2, 171.1], h = wegHoogte(x, y), top = grond + 5.7; k.zet(x, 0, -y).ring(0, 0, 0.14, 0.085, h - 0.1, top - 0.9, 8, 0, true).zet().staaf([x, top - 0.95, -y], [x - 0.35, top - 0.25, -(y - 0.9)], 0.075, 6).staaf([x - 0.33, top - 0.28, -(y - 0.86)], [x - 1.05, top, -(y - 2.6)], 0.07, 6).staaf([x - 1.02, top, -(y - 2.55)], [251, top, -165.5], 0.065, 6); }
  for (const p of KOPPEN) if (p.h < grond + 4) { const h = wegHoogte(p.x, p.y); if (p.nr !== 4) k.zet(p.x, 0, -p.y); if (p.nr !== 4) for (let i = 0; i < 6; i++) k.verf(i % 2 ? WIT : ZWART, MAT.glans).ring(0, 0, p.r > 0.09 ? 0.065 : 0.05, p.r > 0.09 ? 0.065 : 0.05, h - 0.1 + ((p.h - h + p.r * 4) * i) / 6, h - 0.1 + ((p.h - h + p.r * 4) * (i + 1)) / 6, 7, 0, true); }
  for (const p of KOPPEN) { kop(los, p); if (p.h > grond + 4) los.zet(p.x, 0, -p.y).verf(WIT, MAT.glans).ring(0, 0, 0.03, 0.03, p.h + p.r * 4.6, grond + (p.nr === 4 ? 5.7 : BALK), 5, 0, true); } k.zet(); los.zet();
}
