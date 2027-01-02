// Waar de dieren van 1670 lopen. Kippen scharrelen los over de Markt (tekening van Roghman, 1646) en honden lopen er vrij rond; koeien staan op marktdag aan de westkant van het stadhuis; een varken zie je alleen nog bij de varkensmarkt en buiten de stad (Bronnenboek 1670, 'Dieren').
import { DING, type Ding } from '../../stad/straat';
import { dobbel } from '../../gouda1450/stad/hout';
export { rijtuig } from './vee';
/** De paarden en koeien staan bij de mensen in volk.ts: ze lopen, grazen en zwaaien met hun staart op dezelfde manier als mensen bewegen. */
export const TREKT: boolean = false;

const r = dobbel(1670), ding = (soort: number, x: number, y: number, h = 0, a = x, b = y): Ding => ({ soort, x, y, h, hoek: r() * 6.28, a, b });

/** Geladen sleden die met een paard ervoor klaarstaan: plek en richting. Op de Markt zag je er meer dan wagens. */
export const SPAN: [x: number, y: number, a: number][] = [[74.7, 84.1, 1.25], [43.4, 65, 0.5], [-98.5, -231.8, -0.15], [88.8, -180, 1.7]];
/** Een voerman loopt met zijn slede rondjes over de Markt, om het stadhuis heen. */
export const KADEROND: [number, number][] = [[24, 6], [26, 20], [31, 36], [38, 48], [48, 52], [58, 48], [64, 38], [64, 24], [60, 8], [54, -6], [42, -12], [30, -8]];
/** Koeien: plek, richting van de kop, bont of egaal rood, en of hij graast. De eerste zes staan op de koemarkt, de rest buiten in de wei. */
export const KOEIEN: [x: number, y: number, a: number, bont: boolean, graast: boolean][] = [
  [20, 8.6, 3.1, true, false], [20, 11.4, 3.22, false, false], [20, 15.2, 3.05, true, false], [20, 18, 3.2, false, false], [20, 21.4, 3.1, true, false], [20, 24.6, 3.04, false, false],
  [-562, 12, 0.7, true, true], [-566.5, 7.5, 2.1, false, true], [-559.5, 16.7, -0.6, true, false], [-540.5, 41.5, 0.9, false, true], [-545, 36, 2.6, true, true], [-519, 57.5, -0.5, true, true], [-514.5, 63, 1.2, false, false], [-486.5, 9, 2.7, true, true], [-481, 18.5, 2.2, false, true], [-484, -6, 3, true, false], [-478, 2, -1.4, false, true],
];
/** Waar varkens scharrelen: begin, richting, meters, meters per seconde. */
export const VARKENS: [number, number, number, number, number][] = [[67, 252, 0.4, 12, 0.5], [58, 262, 1.4, 10, 0.42], [-495.4, -60, -1.55, 12, 0.5], [-534, -29, 0.35, 9, 0.45], [74, 262, 2.2, 11, 0.5]];
export const KIPPEN: [number, number, number][] = [[57, 29, 6], [37, 42, 5], [29, 24, 5], [60, 52, 4], [47, -8, 4], [67, 64, 4], [-517, -33, 5], [-236, -280, 4], [-251, -280.1, 3], [119.5, -144.5, 5]];
export const GANZEN: [number, number, number][] = [[-524, -24, 6], [-551.6, 22.6, 6], [-488.8, 23.8, 5]];
export const HONDEN: [x: number, y: number, w: number][] = [[60, 80, 0.6], [34, 60, 1.2], [54, 56, -0.6], [-63, -213.4, 2.2], [22, -126, 0.4], [-338, -48, 3], [147.9, -154.2, 1.1], [-258, -262, -2], [-536, 29, 0.8], [188, -76, 1.4]];
export const VOGELS: Ding[] = [
  ...[[50, 58], [52, 59.4], [48.6, 60], [33, 30], [34.4, 31.4], [32, 32.6], [62, 30], [63.4, 31.6], [70, 62], [72, 63.4], [26, 56], [27.4, 57.6], [86.7, 70.5], [88.2, 69.8], [186, -84], [184.6, -82]].map(([x, y]) => ding(DING.duif, x, y, 0, x + 5, y + 4)),
  ...[[-64.4, -187.6], [-31, -187.4], [-22, -190], [69.5, -165.4], [91.1, -185.9], [-468, 70], [-494, 20], [-552, 14], [98, -189], [-302.2, -197.1]].map(([x, y]) => ding(DING.meeuw, x, y, 0, x + 6, y - 7)),
  ...[[-540, -18], [-512, 2], [-350, 0], [-301, -56], [150, 76], [176, 32], [172, -88], [-478, 48]].map(([x, y], i) => ding(DING.eend, x, y, -1.18, i % 2 ? 1.4 : 0, r() * 6)),
];
/** Twee zwanen zwemmen rondjes om dit punt. */
export const ZWANEN: readonly [x: number, y: number] = [-530, 4];
