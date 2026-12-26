// Het leven in de straten zoals in Gouda, met erbij de fietsers van Waddinxveen en een boer op zijn trekker. Die rijden niet op de klok maar in het verkeer mee: verkeer.ts zegt elke tel waar ze zijn, en of ze staan te wachten.
import type { Kleur } from '../../stad/bouwer';
import { BASIS, bouwLeven as gewoon } from '../../stad/leven';
import { POSE } from '../../stad/mensen';
import { STELLEN } from './fietsers';
import { FIETSLIJNEN, TREKKERLIJN } from './kruisen';
import { ZIT } from './trekker';
export * from '../../stad/leven';

const WIT: Kleur = [255, 255, 255];
export const bouwLeven: typeof gewoon = (k, leven) => {
  const uit = gewoon(k, leven); STELLEN.forEach((s, nr) => { for (const f of s.leden) uit.wie.push({ x: 0, y: 0, w: 0, v: f.v, tint: WIT, maat: (f.kind ? (f.doet === 'bak' ? 0.6 : 0.52) : 1) + (f.zit ? POSE.zit : POSE.fietst), ...(f.doet && { doet: f.doet }), rit: { ...BASIS, i: 0, lijn: FIETSLIJNEN[s.lijn], start: nr, snel: 0, voor: f.voor, zij: f.zij, y: f.y, rust: 0 } }); });
  uit.wie.push({ x: 0, y: 0, w: 0, v: 'pet', tint: WIT, maat: 1 + POSE.zit, rit: { ...BASIS, i: 0, lijn: TREKKERLIJN, start: 0, snel: 0, voor: ZIT.voor, y: ZIT.y, rust: 0 } }); return uit; // en de boer op zijn trekker
};
