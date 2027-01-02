// Het licht van 1670: donderdag 29 mei, van half negen tot half tien. De zon staat al hoog (40 tot 48 graden, uitgerekend voor Gouda), de nacht was nat en de lucht is schoongespoeld: stapelwolken, scherpe schaduwen en plassen.
export * from '../../beeld/sfeer';
import * as gouds from '../../beeld/sfeer';

type Kleur = [number, number, number];
const meng = (a: number, b: number, t: number) => a + (b - a) * t, kleur = (a: Kleur, b: Kleur, t: number): Kleur => [meng(a[0], b[0], t), meng(a[1], b[1], t), meng(a[2], b[2], t)];
/** Het licht op drie momenten van de vlucht: damp boven het water buiten de muur, helder ochtendlicht in de stad, en vol licht op de Markt. */
interface Stand { op: number; zon: Kleur; luchtK: Kleur; gloed: Kleur; hemel: Kleur; hemelZ: Kleur; hemelW: Kleur; hemelS: Kleur; laag: Kleur; kaats: Kleur; hoogte: number; mist: Kleur; stralen: number; belichting: number; vuur: number }
const STANDEN: Stand[] = [
  { op: 0.06, zon: [6.6, 5.2, 3.7], luchtK: [1.55, 1.62, 1.78], gloed: [0.9, 0.72, 0.52], hemel: [0.58, 0.68, 0.84], hemelZ: [1.02, 0.94, 0.84], hemelW: [0.40, 0.51, 0.70], hemelS: [0.54, 0.61, 0.72], laag: [0.42, 0.38, 0.30], kaats: [5.6, 4.4, 3.0], hoogte: 40, mist: [0.0030, 1.3, 0.050], stralen: 0.16, belichting: 0.94, vuur: 0.3 },
  { op: 0.35, zon: [7.3, 6.1, 4.6], luchtK: [1.62, 1.72, 1.92], gloed: [0.7, 0.6, 0.46], hemel: [0.60, 0.72, 0.92], hemelZ: [1.0, 0.96, 0.90], hemelW: [0.42, 0.55, 0.77], hemelS: [0.56, 0.65, 0.79], laag: [0.45, 0.40, 0.32], kaats: [6.0, 4.9, 3.4], hoogte: 43, mist: [0.0011, 1.32, 0.022], stralen: 0.08, belichting: 0.9, vuur: 0.3 },
  { op: 0.9, zon: [7.7, 6.7, 5.3], luchtK: [1.68, 1.80, 2.02], gloed: [0.6, 0.55, 0.45], hemel: [0.63, 0.77, 1.0], hemelZ: [1.0, 1.0, 0.98], hemelW: [0.45, 0.59, 0.83], hemelS: [0.58, 0.69, 0.84], laag: [0.48, 0.43, 0.35], kaats: [6.3, 5.3, 3.9], hoogte: 48, mist: [0.0006, 1.32, 0.012], stralen: 0.04, belichting: 0.88, vuur: 0.3 },
];
/** Zo sterk branden de ovens en vuren als `uLampen` op dit getal staat. */
export const VUUR_VOL = STANDEN[0].vuur;

/** `avond` loopt net als in de andere steden van 0 naar 1, maar hier wordt het lichter. */
export function sfeerOp(_stijl: gouds.Stijl, avond: number): gouds.Sfeer {
  const a = Math.min(0.9, Math.max(0.06, avond)); let i = 0; while (i < STANDEN.length - 2 && a > STANDEN[i + 1].op) i++;
  const A = STANDEN[i], B = STANDEN[i + 1], r = (a - A.op) / (B.op - A.op), t = r * r * (3 - 2 * r), basis = gouds.sfeerOp('goud', 0), k = (n: 'zon' | 'luchtK' | 'gloed' | 'hemel' | 'hemelZ' | 'hemelW' | 'hemelS' | 'laag' | 'kaats' | 'mist') => kleur(A[n], B[n], t), g = (n: 'hoogte' | 'stralen' | 'belichting' | 'vuur') => meng(A[n], B[n], t);
  return { ...basis, richting: 107 + 15 * Math.min(1, avond), hoogte: g('hoogte'), zon: k('zon'), lucht: [1, 0, 0], inFoto: 44.6, luchtK: k('luchtK'), gloed: k('gloed'), hemel: k('hemel'), hemelZ: k('hemelZ'), hemelW: k('hemelW'), hemelS: k('hemelS'), laag: k('laag'), kaats: k('kaats'), kaars: [0, 0, 0], lamp: [0, 0, 0], mist: k('mist'), stralen: g('stralen'), belichting: g('belichting'), lampen: g('vuur'), contrast: 1.18, kleur: 1.03 };
}
/** Het licht van het Gouda van nu, voor de sprong. */
export const sfeerVanNu = gouds.sfeerOp;
const menu = sfeerOp('goud', 0.3);
export const affiche: Record<gouds.Stijl, gouds.Sfeer> = { goud: menu, pijpaarde: menu };
