// De gebouwen en plekken van 1670 die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';
import type { Landmark } from '../../spel/panden';
import { FEITEN, type Pandnaam } from './feiten';

export type { Landmark };
const pand = (naam: Pandnaam, oost: number, noord: number, hoog: number, straal: number, van?: number | null): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit: FEITEN[naam], van });
/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Potterspoort', -440.6, 24.6, 8, 9),
  pand('Lazaruspoortje', -367.7, -71.9, 3.4, 5),
  // de weg van de pijp: de klei, de tafel van de pijpmaker, de dragers op de Koningsbrug en het vuur
  pand('Kleischuit', -349.5, -131, 0.2, 4),
  pand('Pijpmaker', -291.2, -207.2, 1.3, 3),
  pand('Pijpenpot', -246.1, -244.2, 2.6, 3),
  pand('Pottenoven', -248.6, -288.2, 1.7, 3.5),
  pand('Visbanken', -47.05, -195.2, 2.2, 10),
  pand('Stadskraan', 80.6, -174.8, 8, 8),
  pand('Catharina Gasthuis', 98, -174, 6, 13),
  pand('\'t Hooge Huys', 151.9, -158, 8, 8),
  pand('Sint-Jan', 86, -84, 14, 36),
  pand('Waag', 66.5, 86.3, 6, 8),
  pand('Stadhuis', 50.3, 36, 9, 11),
  pand('Ooievaarsnest', 49.5, 33.7, 23.2, 3),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`Onbekend pand: ${naam}`); return l; };
