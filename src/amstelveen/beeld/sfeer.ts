// Het licht van Amstelveen. Hetzelfde verloop als in Gouda, maar de lucht is blauwer en helderder: zonder straten vol gevels ertussen telt hij veel zwaarder mee.
export * from '../../beeld/sfeer';
import * as gouds from '../../beeld/sfeer';

type Kleur = [number, number, number];
/** `avond` loopt van 0 (laat in de middag) tot 1 (de zon is bijna onder). */
export function sfeerOp(stijl: gouds.Stijl, avond: number): gouds.Sfeer {
  const s = gouds.sfeerOp(stijl, avond); if (stijl === 'pijpaarde') return s; const t = Math.min(1, Math.max(0, avond)), koel = (a: Kleur, r: number, g: number, b: number): Kleur => [a[0] * r, a[1] * g, a[2] * b];
  return { ...s, luchtK: koel(s.luchtK, 0.84, 1, 1.22 - 0.1 * t), hemel: koel(s.hemel, 0.96, 1.02, 1.12) };
}

/** Het licht achter het menu. Hier kijk je naar het noordwesten; met de zon van links strijkt hij langs alle gevels en krijgt het gebouw diepte. */
export const affiche: Record<gouds.Stijl, gouds.Sfeer> = {
  goud: ((g: gouds.Sfeer) => ({ ...g, richting: 270, hoogte: 14, belichting: 1.04, stralen: 0.1, contrast: 1.34, mist: [0.0006, 1.3, 0.012] as Kleur, luchtK: [g.luchtK[0] * 1.4, g.luchtK[1] * 1.36, g.luchtK[2] * 1.32] as Kleur }))(sfeerOp('goud', 0.22)),
  pijpaarde: { ...gouds.affiche.pijpaarde, richting: 280, hoogte: 9, belichting: 1.1, zon: [2.3, 1.2, 1.0], luchtK: [1.42, 1.4, 1.48], hemel: [0.23, 0.3, 0.55], hemelZ: [0.6, 0.42, 0.48], hemelS: [0.22, 0.26, 0.46], kaars: [3.6, 1.6, 0.47], mist: [0.0011, 1.35, 0.008] },
};
