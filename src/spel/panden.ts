// De bekende panden die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';
import { kaart } from '../stad/sintjan';
import { FEITEN, type Pandnaam } from './feiten';

export interface Landmark { naam: string; pos: Vector3; straal: number; feit: string; van?: number | null } // van: de kant waar het album het van laat zien (src/spel/uitkijk.ts)
const pand = (naam: Pandnaam, oost: number, noord: number, hoog: number, straal: number, van?: number | null): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit: FEITEN[naam], van });

/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Stadhuis', 44, 19, 12, 24),
  pand('Sint-Janskerk', 100, -76, 20, 55),
  pand('Toren van de Sint-Jan', 49.3, -84.9, 38, 14),
  pand('De Waag', 66.5, 86, 9, 11),
  pand('De Zalm', 83, 78.3, 8, 8),
  pand('Agnietenkapel', 77.6, 167, 6.5, 9),
  pand('Arti Legi', 101.8, 53.8, 7, 8),
  pand('Gouwekerk', -60, -256, 30, 26, null),
  pand('De Moriaan', 118.8, -266, 7.5, 8),
  pand('Museum Gouda', 86.8, -174, 8, 11),
  pand('Lazaruspoortje', 120, -115, 4.5, 6),
  pand('Weeshuis', 216.4, -107.5, 7, 9, null),
  pand('Jeruzalemkapel', 219.3, -94.4, 7.5, 7),
  pand('Visbanken', -43.5, -181.5, 3, 11, null),
  pand('Sint-Joostkapel', -196.5, -151, 7.5, 9),
  pand('Oud-Katholieke kerk', -235.2, -149.6, 6.5, 9),
  pand('De Doelen', 309, 76.3, 7, 10),
  pand('Regenboogpad', 371.6, 97.2, 0.6, 5),
  pand('Chocoladefabriek', 440.4, 80, 6.5, 17),
  pand('Vrouwetoren', -119.6, 227, 13, 13),
  pand('Hofje van Cincq', -268.4, 129.6, 4.4, 7),
  pand('Hofje van Letmaet', -282.8, 116.9, 3.6, 7),
  pand('Latijnse School', 278.8, -106, 5, 9),
  pand('Swanenburghshofje', 259, -142, 3.4, 8, null),
  pand('Goudse Glazen', ...kaart(74.05, -21.5), 12.5, 8), // het grote glas in het noorden van het dwarspand
  pand('Koorhek', ...kaart(78.8, 0), 3.4, 5),
  pand('Orgel', ...kaart(8.6, 0), 9, 6),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`onbekend pand: ${naam}`); return l; };
