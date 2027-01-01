// De gebouwen van 1450 die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';
import type { Landmark } from '../../spel/panden';
import { FEITEN, type Pandnaam } from './feiten';

export type { Landmark };
const pand = (naam: Pandnaam, oost: number, noord: number, hoog: number, straal: number, van?: number | null): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit: FEITEN[naam], van });
/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Stadhuis in aanbouw', 44, 19, 7, 17),
  pand('Oud raadhuis', 14, -27, 5, 8),
  pand('Hal', 17, -14.6, 5, 9),
  pand('Sint-Janskerk', 86, -84, 12, 36),
  pand('Kasteel', 295, -472, 9, 32),
  pand('Chartertoren', 297.4, -452, 19, 9),
  pand('Dijkspoort', 118, -502, 8, 12),
  pand('Drijfboom', 255, -506, 0, 8),
  pand('Noodgodskapel', 146, -304, 15, 14),
  pand('Stadskraan', 80, -172, 8, 8),
  pand('Donkere Sluis', 40.5, -150, 4, 6),
  pand('Catharina Gasthuis', 98, -176, 7, 14),
  pand('School', 74, 77, 6, 8),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`Onbekend pand: ${naam}`); return l; };
