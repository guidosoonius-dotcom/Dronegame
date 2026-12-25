// De gebouwen die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';
import type { Landmark } from '../../spel/panden';
import { FEITEN, type Pandnaam } from './feiten';

export type { Landmark };
const pand = (naam: Pandnaam, oost: number, noord: number, hoog: number, straal: number): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit: FEITEN[naam] });
/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Oud laboratorium', 218, -239, 14, 30),
  pand('Dynamohal', 186, -284, 7, 14),
  pand('Sterrenwacht', 309, -131, 21, 16),
  pand('Studentenhuis', 272, -190, 12, 24),
  pand('Sebastiaansbrug', 120, -214, 4, 26),
  pand('Oostpoort', 320, 126, 12, 16),
  pand('Waterpoort', 303.6, 142, 3.5, 7),
  pand('Witte ophaalbrug', 328, 118, 5, 8),
  pand('Nieuwe Kerk', -215, 312, 20, 40),
  pand('Toren van de Nieuwe Kerk', -260, 289, 50, 30),
  pand('Stadhuis', -366, 217, 13, 20),
  pand('Maria van Jesse', -222, 226, 20, 16),
  pand('Hugo de Groot', -286, 262, 4, 5),
  pand('Het Blauwe Hart', -228.3, 254.4, 2.8, 5),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`onbekend pand: ${naam}`); return l; };
