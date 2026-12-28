// De tuin van Museum Gouda, tussen het Lazaruspoortje en de Sint-Jan. Op de luchtfoto is het een dichte groene plek met een slingerend pad en rechts een bestrate binnenplaats met tafeltjes onder een kastanje.
// Het gras en het pad liggen in de grondkaart (tools/stad/groen.py). De beplanting en de potten zijn zelf bedacht: van de tuin zelf is op de kaart niets te zien.
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { vaas } from './grapfiguren';
import { stand } from './grapvormen';
import { bankje, border } from './tuinhulp';

/** Bomen erbij: x, y en straal. Ze staan ruim naast de vlieglijn. */
export const BOMEN: [x: number, y: number, straal: number][] = [[92.8, -135.8, 2.6], [98.4, -135.4, 2.3], [77.2, -120.4, 2.9], [70.6, -124.6, 2.3], [99, -119.4, 2.2]];
/** Heesters, groen (2) of in herfstkleur (4). */
export const STRUIKEN: [x: number, y: number, straal: number, soort: 2 | 4][] = [
  [92.8, -139.6, 1.1, 2], [95.4, -138.6, 0.9, 4], [98.6, -138.2, 1.2, 2], [100.1, -134.8, 1, 4], [99.7, -131.4, 0.8, 2], [87.9, -127.9, 0.8, 2], [89.7, -135.2, 1.1, 2], [90.8, -138.6, 1, 4],
  [83.9, -116.3, 0.8, 4], [88.8, -116.2, 0.75, 2], [102.2, -116.8, 0.9, 2], [102.4, -119.2, 0.7, 4], [100.6, -122.6, 0.9, 4], [94, -122.9, 0.7, 2], [78.8, -128.1, 1, 2], [75, -127.4, 1.1, 4], [81.9, -126, 0.8, 4], [72.4, -119.7, 1, 2], [79.4, -116.6, 0.9, 4], [120.4, -132.4, 0.7, 2], [124.6, -132.6, 0.75, 4],
];
const STEEN: Kleur = [150, 146, 134], POTTEN: [x: number, y: number, soort: number, hoog: number, nr: number][] = [[99.5, -124.3, 1, 1.55, 1], [96.6, -130.6, 0, 1.7, 0], [84.5, -125, 2, 1.8, 4], [82.4, -119.8, 1, 1.4, 3], [108.7, -131, 2, 1.7, 2], [113.6, -125.6, 0, 1.5, 5]];

/** Botsvorm: de sokkels met de potten. */
export function museumtuinBots(b: Bouwer) { for (const [x, y, , h] of POTTEN) b.zet(x, 0, -y).ring(0, 0, 0.5, 0.42, 0, 0.45 + h, 6); }
export function bouwMuseumtuin(k: Bouwer) {
  for (const [x, y, soort, h, nr] of POTTEN) { k.zet(x, 0, -y, nr * 0.7).verf(STEEN, MAT.steen).blok(-0.46, 0, -0.46, 0.46, 0.09, 0.46, 'o').blok(-0.36, 0.09, -0.36, 0.36, 0.41, 0.36, 'o').blok(-0.41, 0.41, -0.41, 0.41, 0.48, 0.41, 'o'); vaas(k, stand({ x, y, h: 0.48, w: nr }), soort, h, nr); }
  k.zet(); border(k, [105.4, -126.2], [112.3, -124.8], 0, 1.05, 0.5, 0.5); border(k, [101.6, -129.8], [106.6, -129.2], 0, 1.05, 0.46, 0.5); // bloemen langs de muren van het museum
  border(k, [91.7, -122.5], [95.9, -122.6], 1, 1.1, 0.6, 0.1); border(k, [103, -116.6], [103.3, -124.4], 1, 1.1, 0.62, 0.1); border(k, [92.6, -140.9], [100.8, -137.7], 1, 1.2, 0.66, 0.1); border(k, [87.2, -127], [90.6, -138.4], 1, 1.1, 0.6, 0.1); border(k, [80.6, -115.7], [91, -115.7], 1, 1.1, 0.55, 0.1); border(k, [76.6, -129.2], [84.2, -124.9], 1, 1.1, 0.6, 0.1);
  border(k, [97.8, -125.9], [102.4, -126.3], 0, 0.9, 0.34, 0.5); border(k, [90.6, -126.1], [93.6, -127.9], 0, 0.9, 0.34, 0.5); border(k, [80.6, -121.4], [87, -121.1], 0, 0.9, 0.34, 0.5); // laag, langs het pad
  for (const [x, y, h] of [[98.7, -130, 0.1], [94.9, -134.9, -1.2], [86.6, -124.8, 0.2], [74.2, -122.6, 3], [111.4, -132.6, 1.3]] as const) bankje(k, x, y, h);
  k.zet();
}
