// De gebouwen van 1670 die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';
import type { Landmark } from '../../spel/panden';
import { FEITEN, type Pandnaam } from './feiten';

export type { Landmark };
const pand = (naam: Pandnaam, oost: number, noord: number, hoog: number, straal: number, van?: number | null): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit: FEITEN[naam], van });
/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Waag', 69, 94, 6, 8),
  pand('Stadhuis', 44, 19, 11, 17),
  pand('Sint-Jan', 86, -84, 14, 36),
  pand('Raam', -262, -258, 5, 26),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`Onbekend pand: ${naam}`); return l; };
