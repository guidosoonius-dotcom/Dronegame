import type { Groep, Stijl } from '../../stad/aankleding';
import type { Kist } from '../../stad/modellen';
export { inMarkt, opMarkt, peer } from '../../stad/markt';
export { KERSTBOOM } from './plattegrond';
export const KLANTEN: { goud: [number, number, number]; pijpaarde: [number, number, number] }[] = [];
export const vuurBij = (_x: number, _y: number, _ver: number): [number, number] | undefined => undefined;
export const WINTERLICHT: [number, number][] = [];
export function bouwMarkt(_k: Kist): { groepen: Groep[]; bots: Record<Stijl, Float32Array> } { return { groepen: [], bots: { goud: new Float32Array(0), pijpaarde: new Float32Array(0) } }; }
