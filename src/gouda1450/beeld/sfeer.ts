// Het licht van 1450: een donderdagochtend in oktober. De zon komt op in het zuidoosten en klimt tijdens de vlucht van net boven de daken naar vol ochtendlicht. Lantaarns zijn er niet, vuurkorven wel: bij de poort en op de kade (eigen keuze).
export * from '../../beeld/sfeer';
import * as gouds from '../../beeld/sfeer';

type Kleur = [number, number, number];
const meng = (a: number, b: number, t: number) => a + (b - a) * t, kleur = (a: Kleur, b: Kleur, t: number): Kleur => [meng(a[0], b[0], t), meng(a[1], b[1], t), meng(a[2], b[2], t)];
/** Het licht op vier momenten van de vlucht: blauwe mist met vuurkorven voor de poort, de zon die erdoor breekt op de kade, goud licht in de Haven, en een heldere Markt. */
interface Stand { op: number; zon: Kleur; luchtK: Kleur; gloed: Kleur; hemel: Kleur; hemelZ: Kleur; hemelW: Kleur; hemelS: Kleur; laag: Kleur; kaats: Kleur; hoogte: number; mist: Kleur; stralen: number; belichting: number; vuur: number }
const STANDEN: Stand[] = [
  { op: 0.08, zon: [2.5, 1.45, 1.0], luchtK: [0.72, 0.94, 1.40], gloed: [0.95, 0.56, 0.44], hemel: [0.33, 0.45, 0.68], hemelZ: [0.60, 0.55, 0.62], hemelW: [0.23, 0.34, 0.54], hemelS: [0.32, 0.42, 0.59], laag: [0.27, 0.26, 0.26], kaats: [2.8, 2.0, 1.5], hoogte: 6.8, mist: [0.0105, 1.3, 0.060], stralen: 0.3, belichting: 1.12, vuur: 0.62 },
  { op: 0.25, zon: [7.0, 3.7, 1.65], luchtK: [1.58, 1.34, 1.2], gloed: [2.3, 1.25, 0.58], hemel: [0.45, 0.50, 0.61], hemelZ: [1.16, 0.80, 0.56], hemelW: [0.30, 0.36, 0.49], hemelS: [0.45, 0.47, 0.53], laag: [0.35, 0.29, 0.22], kaats: [5.3, 3.4, 1.8], hoogte: 9.5, mist: [0.0038, 1.3, 0.050], stralen: 0.4, belichting: 0.98, vuur: 0.26 },
  { op: 0.5, zon: [7.1, 4.35, 2.3], luchtK: [1.62, 1.46, 1.36], gloed: [1.5, 0.9, 0.48], hemel: [0.50, 0.55, 0.66], hemelZ: [1.13, 0.84, 0.64], hemelW: [0.32, 0.39, 0.52], hemelS: [0.48, 0.51, 0.56], laag: [0.38, 0.31, 0.24], kaats: [5.5, 3.7, 2.1], hoogte: 13.5, mist: [0.0015, 1.32, 0.030], stralen: 0.24, belichting: 0.96, vuur: 0 },
  { op: 0.85, zon: [7.4, 5.5, 3.6], luchtK: [1.74, 1.68, 1.66], gloed: [1.0, 0.72, 0.46], hemel: [0.57, 0.64, 0.78], hemelZ: [1.1, 0.94, 0.79], hemelW: [0.38, 0.47, 0.63], hemelS: [0.53, 0.58, 0.66], laag: [0.43, 0.37, 0.29], kaats: [6.1, 4.4, 2.8], hoogte: 21, mist: [0.0007, 1.32, 0.012], stralen: 0.1, belichting: 0.92, vuur: 0 },
];
/** Zo sterk branden de vuurkorven als `uLampen` op dit getal staat. */
export const VUUR_VOL = STANDEN[0].vuur;

/** `avond` loopt net als in de andere steden van 0 naar 1, maar hier wordt het lichter. */
export function sfeerOp(_stijl: gouds.Stijl, avond: number): gouds.Sfeer {
  const a = Math.min(0.85, Math.max(0.08, avond)); let i = 0; while (i < STANDEN.length - 2 && a > STANDEN[i + 1].op) i++;
  const A = STANDEN[i], B = STANDEN[i + 1], r = (a - A.op) / (B.op - A.op), t = r * r * (3 - 2 * r), basis = gouds.sfeerOp('goud', 0), k = (n: 'zon' | 'luchtK' | 'gloed' | 'hemel' | 'hemelZ' | 'hemelW' | 'hemelS' | 'laag' | 'kaats' | 'mist') => kleur(A[n], B[n], t), g = (n: 'hoogte' | 'stralen' | 'belichting' | 'vuur') => meng(A[n], B[n], t);
  return { ...basis, richting: 118 + 18 * Math.min(1, avond), hoogte: g('hoogte'), zon: k('zon'), lucht: [1, 0, 0], luchtK: k('luchtK'), gloed: k('gloed'), hemel: k('hemel'), hemelZ: k('hemelZ'), hemelW: k('hemelW'), hemelS: k('hemelS'), laag: k('laag'), kaats: k('kaats'), kaars: [0, 0, 0], lamp: [0, 0, 0], mist: k('mist'), stralen: g('stralen'), belichting: g('belichting'), lampen: g('vuur'), contrast: 1.24, kleur: 1.12 };
}
/** Het licht van het Gouda van nu, voor de sprong. */
export const sfeerVanNu = gouds.sfeerOp;
const menu = sfeerOp('goud', 0.4);
export const affiche: Record<gouds.Stijl, gouds.Sfeer> = { goud: menu, pijpaarde: menu };
