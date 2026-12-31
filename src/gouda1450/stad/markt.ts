// De Markt van nu met zijn kaaskramen, vuurkorven en kerstboom bestaat nog niet; wat andere bestanden ervan vragen is hier leeg.
import type { Bouwer } from '../../stad/bouwer';
export { KERSTBOOM } from './plattegrond';
interface Plaats { x: number; y: number; hoek: number }
export const opMarkt = (a: number, b: number): [number, number] => [a, b];
export const inMarkt = (_x: number, _y: number, _rand = 0) => false;
export const KLANTEN: { goud: Plaats; pijpaarde: Plaats }[] = [];
export const vuurBij = (_x: number, _y: number, _ver: number): [number, number] | undefined => undefined;
export const WINTERLICHT: [number, number][] = [];
export const peer = (b: Bouwer, _x: number, _y: number, _z: number, _r = 0.055) => b;
