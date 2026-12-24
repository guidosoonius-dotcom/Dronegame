// Het licht van Amstelveen. Hetzelfde verloop als in Gouda, maar de lucht is blauwer en helderder: zonder straten vol gevels ertussen telt hij veel zwaarder mee.
export * from '../../beeld/sfeer';
import * as gouds from '../../beeld/sfeer';

type Kleur = [number, number, number];
/** `avond` loopt van 0 (laat in de middag) tot 1 (de zon is bijna onder). */
export function sfeerOp(stijl: gouds.Stijl, avond: number): gouds.Sfeer {
  const s = gouds.sfeerOp(stijl, avond); if (stijl === 'pijpaarde') return s; const t = Math.min(1, Math.max(0, avond)), koel = (a: Kleur, r: number, g: number, b: number): Kleur => [a[0] * r, a[1] * g, a[2] * b];
  return { ...s, luchtK: koel(s.luchtK, 0.84, 1, 1.22 - 0.1 * t), hemel: koel(s.hemel, 0.96, 1.02, 1.12) };
}
