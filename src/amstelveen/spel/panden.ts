// De gebouwen die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';
import type { Landmark } from '../../spel/panden';
import { FEITEN, type Pandnaam } from './feiten';

export type { Landmark };
const pand = (naam: Pandnaam, oost: number, noord: number, hoog: number, straal: number): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit: FEITEN[naam] });
/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Noordoostvin', 101, 44.6, 32, 20),
  pand('Zuidvin', 70, -52, 27, 22),
  pand('Westvin', -177, 36, 19, 18),
  pand('Noordwestvin', -159, 108, 24, 22),
  pand('Zwevende vergaderzalen', 35, 53.5, 24, 16),
  pand('Glazen trap', -36, 39.4, 20, 15),
  pand('Daktuin oost', 80, 10, 9, 20),
  pand('Daktuin west', -164, 71, 7, 20),
  pand('Liftkernen', 36, 13, 47, 17),
  pand('Atrium', -105, 56, 31, 18),
  pand('Ziekenhuis Amstelland', -175, -186, 11, 48),
  pand('Viaduct', 199, 122, 5, 30),
  pand('Parkeergarage', -49.4, -4.2, 1.7, 9),
  pand('Mozaïekbar', 40.2, 28.4, 1.6, 3.4),
  pand('Glazen lift', 34.5, 12.6, 5.6, 5),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`onbekend pand: ${naam}`); return l; };
