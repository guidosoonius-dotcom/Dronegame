// De gebouwen die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';
import type { Landmark } from '../../spel/panden';
import { FEITEN, type Pandnaam } from './feiten';

export type { Landmark };
const pand = (naam: Pandnaam, oost: number, noord: number, hoog: number, straal: number): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit: FEITEN[naam] });
/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Hefbrug', 199, 169, 20, 26),
  pand('Raadhuis', 158.6, 80, 6.5, 10),
  pand('Gemeentehuis', -87, 203, 4.8, 20),
  pand('Brugkerk', 99, 222, 11, 17),
  pand('Theo Thijssenschool', 56, 231, 6, 12),
  pand('De Stuurman', 76, 385, 5, 16),
  pand('Oranjelaan 1', 110.4, 387, 5, 7),
  pand('Huis met de gele banden', 405.6, 181.5, 4.4, 6.5),
  pand('De Eendracht', 270.8, 187, 6, 9),
  pand('Villa De Stoof', 698, 204.5, 4.4, 6.5),
  pand('De Kroon', -361, -60, 6, 13),
  pand('Woonblok met de kantelen', -362, -89, 12, 16),
  pand('Gouweplein', -368, -257, 5, 7),
  pand('De Wokkels', -726.9, -444, 7, 8),
  pand('Gemaal Van der Breggen', -343, -475, 4, 7),
  pand('Boerderij aan de Kanaaldijk', -242.5, -391, 4, 9),
  pand('Remonstrantse kerk', 95, -362, 4.4, 8),
  pand('Zuidkade 33 en 34', 135.8, -96, 5, 9),
  pand('Oude pastorie', -81.4, 262, 5, 8),
  pand('Landhuis Sonnevanck', -65.2, 258, 5, 7),
  pand('Herenhuis aan de Nesse', 176, 233, 5, 8),
  pand('De poort der bevrijding', -425, 309.6, 3.4, 5),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`onbekend pand: ${naam}`); return l; };
