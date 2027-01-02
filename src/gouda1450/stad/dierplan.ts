// Waar de dieren van 1450 lopen. De varkens van het Sint-Antoniusgasthuis mochten los over straat; aan hun bel hoorde iedereen van wie ze waren (Bronnenboek, 'Dieren').
import type { Groep } from '../../stad/aankleding';
import { DING, type Ding } from '../../stad/straat';
import { BEEN } from './been';
import { dobbel, HOUT, tint, Werk } from './hout';
import { karbak } from './spullen';
import { VERSTOPT as V } from './verstopt';

/** De trekpaarden horen bij de dieren. In een later tijdperk lopen ze bij de mensen mee. */
export const TREKT: boolean = true;

const r = dobbel(1450), ding = (soort: number, x: number, y: number, h = 0, a = x, b = y): Ding => ({ soort, x, y, h, hoek: r() * 6.28, a, b });

/** Karren die bespannen klaarstaan (haven.ts en marktveld.ts): plek en richting. Het paard staat tussen de bomen. */
export const SPAN: [x: number, y: number, a: number][] = [[199, -513, 0.4], [152, -523, 3.3], [33, -8.5, 0.8], [3.5, 62, 1.4], [55.5, 44, 2]];
/** Een voerman rijdt rondjes over de kade, tussen de opgestapelde vracht en de huizen door. */
export const KADEROND: [number, number][] = [[190, -509.8], [165, -510.3], [141, -511], [135, -512], [132.6, -514.6], [133.6, -517.8], [137, -519.2], [142, -518.4], [165, -516.7], [184, -516], [191.5, -515.4], [194.4, -513], [193.4, -510.6]];
/** Waar varkens scharrelen: begin, richting, meters, meters per seconde. */
export const VARKENS: [number, number, number, number, number][] = [[-62, -553.6, 0.42, 14, 0.5], [21, -523.5, 0.3, 12, 0.42], [173, -533.5, 0, 11, 0.5], [213.5, -392, 1.9, 16, 0.55], [V.bel.x, V.bel.y, V.bel.w, 13, 0.5], [31.6, 14, -1.8, 11, 0.45], [70, 48, 2.2, 14, 0.5], [16.4, -73, 1.55, 9, 0.4], [140, -292, -1.1, 12, 0.5], [-24, -536.5, 0.35, 12, 0.5], [84, -536, 0.1, 12, 0.45], [150, -536.5, 0.1, 12, 0.5], [209, -381, 1.85, 13, 0.5], [110, -249, 2.1, 13, 0.45], [57, 31, 0.9, 9, 0.5], [19.5, -108, 1.7, 9, 0.4], [60, 47, 2.8, 11, 0.5]];
export const KIPPEN: [number, number, number][] = [[-71, -546.6, 5], [-30, -539.5, 4], [7, -526.3, 4], [203.5, -412.1, 3], [23.8, -27.3, 5], [64, 58, 4], [116, -248.1, 3], [-52, -541, 5], [-14, -528, 4], [34.2, -514.9, 5], [100, -538, 5], [172, -513.5, 4], [176, -366, 4], [98, -226, 4], [194, -338, 4], [19.1, -97.7, 4], [50, 62, 5], [74, 20, 5]];
export const GANZEN: [number, number, number][] = [[37.5, -21.4, 6], [-92, -566, 5], [52, -534, 6], [158, -541, 6], [55.8, 48.8, 5]];
/** Losse honden; wie in 1450 een hond had, liet hem gewoon op straat. */
export const HONDEN: [x: number, y: number, w: number][] = [[V.ring.x + 0.1, V.ring.y - 1.05, Math.PI], [30, -527, 1.2], [158, -520, -0.6], [-56, -547.5, 2.2], [44, 42, 0.4], [18.5, -94, 3], [215.3, -393.5, 1.1], [124, -262, -2], [96, -182, 0.7]];
export const VOGELS: Ding[] = [
  ...[[38, -4], [40.4, -2.6], [36.8, -1.8], [66, 30], [68, 28.4], [67.4, 31.6], [28.6, 34], [30, 35.6], [20.4, -51], [152, -300], [33, 46], [34.2, 47.5], [35, 45.4], [58, 60], [59.4, 61.2], [62, -12], [18, -41], [130, -520], [131.6, -521], [96, -528], [-36, -537], [-34.6, -536]].map(([x, y]) => ding(DING.duif, x, y, x === 152 ? 1.35 : 0, x + 5, y + 4)),
  ...[[136, -534.5], [160, -536.2], [188, -524.6], [205, -520.4], [122, -520], [-40, -566], [148, -541], [172, -536], [214, -516], [228, -511], [196, -530], [240, -498], [110, -540], [90, -546], [218, -522]].map(([x, y]) => ding(DING.meeuw, x, y, 0, x + 6, y - 7)),
  ...[[151, -292.6], [148.6, -288], [97, -204], [60, -170], [57, -167.4], [226, -434], [222.6, -430], [30, -140]].map(([x, y], i) => ding(DING.eend, x, y, -1.18, i % 2 ? 1.4 : 0, r() * 6)),
];
/** Twee zwanen zwemmen rondjes om dit punt. */
export const ZWANEN: readonly [x: number, y: number] = [V.zwaan.x, V.zwaan.y];

/** De rijdende kar, met de neus naar +z: dezelfde bak als de karren die stilstaan, met wielen die draaien. */
export function rijtuig(): Groep['vorm'] {
  const w = new Werk(), t = w.vast; t.even(0, 0, 0, -Math.PI / 2, () => karbak(t, 'zak', true, dobbel(7))); t.even(0, 0, 0, -Math.PI / 2, () => { t.verf(tint(HOUT[1], 0.82), BEEN.wiel); for (const s of [-1, 1]) t.wiel(0, 0.66, s * 0.84, 0.66, 0.09, 8); });
  return t.bouw();
}
