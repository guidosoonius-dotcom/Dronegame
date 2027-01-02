// Waar de dieren van 1670 lopen. Kippen scharrelen los over de Markt (tekening van Roghman, 1646) en honden lopen er vrij rond; een varken zie je alleen nog bij de varkensmarkt (Bronnenboek 1670, 'Dieren').
import type { Groep } from '../../stad/aankleding';
import { DING, type Ding } from '../../stad/straat';
import { BEEN } from '../../gouda1450/stad/been';
import { dobbel, HOUT, tint, Werk } from '../../gouda1450/stad/hout';
import { karbak } from '../../gouda1450/stad/spullen';

const r = dobbel(1670), ding = (soort: number, x: number, y: number, h = 0, a = x, b = y): Ding => ({ soort, x, y, h, hoek: r() * 6.28, a, b });

/** Karren die bespannen klaarstaan: plek en richting. Het paard staat tussen de bomen. */
export const SPAN: [x: number, y: number, a: number][] = [[92, 70, 2.5], [33, 72, 0.4], [-44, -214, 0.65]];
/** Een voerman rijdt rondjes over de Markt, om het stadhuis heen. */
export const KADEROND: [number, number][] = [[24, 6], [26, 20], [31, 36], [38, 48], [48, 52], [58, 48], [64, 38], [64, 24], [60, 8], [54, -6], [42, -12], [30, -8]];
/** Waar varkens scharrelen: begin, richting, meters, meters per seconde. */
export const VARKENS: [number, number, number, number, number][] = [[67, 252, 0.4, 12, 0.5], [58, 262, 1.4, 10, 0.42], [-500, -74, 0.7, 14, 0.5], [-520, -96, 0.2, 12, 0.45], [74, 262, 2.2, 11, 0.5]];
export const KIPPEN: [number, number, number][] = [[55, 30, 6], [37, 40, 5], [29, 24, 5], [58, 50, 4], [47, -6, 4], [64, 64, 4], [-506, -66, 5], [-238, -292, 4]];
export const GANZEN: [number, number, number][] = [[-532, -70, 6], [-546, 8, 6]];
export const HONDEN: [x: number, y: number, w: number][] = [[60, 84, 0.6], [34, 60, 1.2], [44, 54, -0.6], [-52, -196, 2.2], [20, -128, 0.4], [-338, -48, 3], [150, -148, 1.1], [-258, -262, -2]];
export const VOGELS: Ding[] = [
  ...[[50, 56], [52, 57.4], [48.6, 58], [33, 30], [34.4, 31.4], [32, 32.6], [62, 30], [63.4, 31.6], [70, 62], [72, 63.4], [26, 56], [27.4, 57.6], [94, 84], [95.4, 85.6]].map(([x, y]) => ding(DING.duif, x, y, 0, x + 5, y + 4)),
  ...[[-60, -193], [-40, -178], [-24, -184], [60, -176], [70, -190], [-470, 62], [-500, 30], [-540, -10]].map(([x, y]) => ding(DING.meeuw, x, y, 0, x + 6, y - 7)),
  ...[[-540, -36], [-512, 2], [-350, -18], [-300, -190], [150, 76], [176, 32]].map(([x, y], i) => ding(DING.eend, x, y, -1.18, i % 2 ? 1.4 : 0, r() * 6)),
];
/** Twee zwanen zwemmen rondjes om dit punt. */
export const ZWANEN: readonly [x: number, y: number] = [-530, -22];

/** De rijdende kar, met de neus naar +z en wielen die draaien. */
export function rijtuig(): Groep['vorm'] {
  const w = new Werk(), t = w.vast; t.even(0, 0, 0, -Math.PI / 2, () => karbak(t, 'zak', true, dobbel(7))); t.even(0, 0, 0, -Math.PI / 2, () => { t.verf(tint(HOUT[1], 0.82), BEEN.wiel); for (const s of [-1, 1]) t.wiel(0, 0.66, s * 0.84, 0.66, 0.09, 8); });
  return t.bouw();
}
