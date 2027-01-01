// Het licht van 1450: een donderdagochtend in oktober. De zon komt op in het zuidoosten en klimt tijdens de vlucht van net boven de daken naar vol ochtendlicht. Lantaarns zijn er niet.
export * from '../../beeld/sfeer';
import * as gouds from '../../beeld/sfeer';

type Kleur = [number, number, number];
const meng = (a: number, b: number, t: number) => a + (b - a) * t, kleur = (a: Kleur, b: Kleur, t: number): Kleur => [meng(a[0], b[0], t), meng(a[1], b[1], t), meng(a[2], b[2], t)];
const VROEG = { zon: [6.6, 3.7, 1.75] as Kleur, luchtK: [1.55, 1.36, 1.26] as Kleur, gloed: [1.7, 0.95, 0.48] as Kleur, hemel: [0.46, 0.50, 0.60] as Kleur, hemelZ: [1.10, 0.80, 0.58] as Kleur, hemelW: [0.30, 0.36, 0.48] as Kleur, hemelS: [0.45, 0.47, 0.52] as Kleur, laag: [0.36, 0.29, 0.22] as Kleur, kaats: [5.2, 3.4, 1.9] as Kleur };
const LATER = { zon: [7.3, 5.2, 3.2] as Kleur, luchtK: [1.72, 1.62, 1.56] as Kleur, gloed: [1.1, 0.75, 0.45] as Kleur, hemel: [0.56, 0.62, 0.74] as Kleur, hemelZ: [1.12, 0.92, 0.74] as Kleur, hemelW: [0.36, 0.44, 0.58] as Kleur, hemelS: [0.52, 0.56, 0.62] as Kleur, laag: [0.42, 0.35, 0.27] as Kleur, kaats: [6, 4.2, 2.6] as Kleur };

/** `avond` loopt net als in de andere steden van 0 naar 1, maar hier wordt het lichter. */
export function sfeerOp(_stijl: gouds.Stijl, avond: number): gouds.Sfeer {
  const t = Math.min(1, Math.max(0, avond)), basis = gouds.sfeerOp('goud', 0), k = (n: keyof typeof VROEG) => kleur(VROEG[n], LATER[n], t);
  return { ...basis, richting: 118 + 16 * t, hoogte: 9.5 + 11 * t, zon: k('zon'), lucht: [1, 0, 0], luchtK: k('luchtK'), gloed: k('gloed'), hemel: k('hemel'), hemelZ: k('hemelZ'), hemelW: k('hemelW'), hemelS: k('hemelS'), laag: k('laag'), kaats: k('kaats'), kaars: [0, 0, 0], lamp: [0, 0, 0], mist: [meng(0.0016, 0.0009, t), 1.32, meng(0.034, 0.016, t)], stralen: meng(0.24, 0.12, t), belichting: meng(0.98, 0.92, t), lampen: 0, contrast: 1.24, kleur: 1.12 };
}
/** Het licht van het Gouda van nu, voor de sprong. */
export const sfeerVanNu = gouds.sfeerOp;
const menu = sfeerOp('goud', 0.2);
export const affiche: Record<gouds.Stijl, gouds.Sfeer> = { goud: menu, pijpaarde: menu };
