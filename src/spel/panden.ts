// De bekende panden die je kunt filmen, met een feit voor op het kaartje. Zuivere gegevens, zonder browser.
import { Vector3 } from 'three';

export interface Landmark { naam: string; pos: Vector3; straal: number; feit: string }
const pand = (naam: string, oost: number, noord: number, hoog: number, straal: number, feit: string): Landmark => ({ naam, pos: new Vector3(oost, hoog, -noord), straal, feit });

/** `pos` is het midden van wat je wilt zien, een stukje vóór de gevel; `straal` is ongeveer de halve breedte of hoogte. */
export const LANDMARKS: Landmark[] = [
  pand('Stadhuis', 44, 19, 12, 24, 'Gebouwd tussen 1448 en 1450, los op de Markt vanwege brandgevaar.'),
  pand('Sint-Janskerk', 100, -76, 20, 55, 'Met 123 meter de langste kerk van Nederland, met 72 Goudse Glazen.'),
  pand('Toren van de Sint-Jan', 49.3, -84.9, 38, 14, 'In de lantaarn boven op de toren hangt het carillon.'),
  pand('De Waag', 66.5, 86, 9, 11, 'Hier werd vanaf 1668 de kaas gewogen. Boven zat de wapenkamer van de schutterij.'),
  pand('De Zalm', 83, 78.3, 8, 8, 'Al in 1551 stond hier een herberg. De gevel moest zes voet lager blijven dan de Waag.'),
  pand('Agnietenkapel', 77.6, 167, 6.5, 9, 'Het enige wat over is van het Sint-Agnietenklooster, van rond 1450.'),
  pand('Arti Legi', 101.8, 53.8, 7, 8, 'Voor kunst en wet: in 1855 gebouwd als tekenschool en kantongerecht.'),
  pand('Gouwekerk', -60, -256, 30, 26, 'Gebouwd tussen 1902 en 1904. De toren is met 80 meter het hoogste punt van Gouda.'),
  pand('De Moriaan', 118.8, -266, 7.5, 8, 'Een gevel uit 1617. Jarenlang zat hier een tabakswinkel, met houten tabaksrollen aan de pui.'),
  pand('Museum Gouda', 86.8, -174, 8, 11, 'Het oude Catharina Gasthuis. De voorgevel met de pilasters is van 1665.'),
  pand('Lazaruspoortje', 120, -115, 4.5, 6, 'Uit 1609, van het leprozenhuis. Boven de poort ligt de arme Lazarus voor de deur van de rijke man.'),
  pand('Weeshuis', 216.4, -107.5, 7, 9, 'Boven het poortje uit 1643 houden twee weeskinderen het wapen van de stad vast.'),
  pand('Jeruzalemkapel', 219.3, -94.4, 7.5, 7, 'Twaalf hoeken, naar het voorbeeld van de kerk van het Heilig Graf in Jeruzalem.'),
  pand('Visbanken', -43.5, -181.5, 3, 11, 'Sinds 1588 de vismarkt. Aan de ene kant stond de vis uit Gouda, aan de andere kant die van buiten.'),
];
export const vind = (naam: string): Landmark => { const l = LANDMARKS.find(x => x.naam === naam); if (!l) throw new Error(`onbekend pand: ${naam}`); return l; };
