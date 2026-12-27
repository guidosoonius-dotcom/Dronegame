// Bomen van Waddinxveen: de hoogtekaart levert ze, hier komen er bij die hij gemist heeft. En het glas van de hal, waar je wel tegenaan kunt vliegen.
import type { Bouwer } from '../../stad/bouwer';
import { halBots } from './hal';
import { hoogte } from './laagte';
/** Soort boom, in de duizendtallen van de straal: 0 straatboom, 1 rode beuk met stam, 2 groene heester, 3 zijkruin van de beuk, 4 heester in herfstkleur. */
export const boomMaat = (v: number) => ({ soort: Math.floor(v / 1000), straal: (v % 1000) / 40 });
/** Aan de lage kant van het Gouweplein zag de hoogtekaart de bomen voor heesters aan, want ze steken maar net boven het plein uit. Hier staan ze zoals van boven te zien is: oost, noord en de straal in veertigsten van een meter. */
const LAAG: readonly (readonly [x: number, y: number, straal: number])[] = [
  [-386.7, -272.7, 74], [-380.7, -276.1, 70], [-377.9, -267.6, 82], [-373.3, -268.6, 72], [-367, -272.4, 74], [-371.8, -276.1, 62], [-365.2, -277.4, 68], [-386.7, -284.8, 78], [-378.7, -286.5, 74], [-370.8, -285.2, 72], [-377.1, -290.7, 66], // het ronde perk
  [-345.9, -264, 76], [-336.4, -264.4, 72], [-332.7, -257.5, 78], [-323.6, -239.6, 80], [-324.6, -272.8, 60], [-320, -274.4, 64], [-317.5, -268.2, 66], [-312.5, -271.5, 60], [-311.3, -260.7, 58], [-308.8, -239.8, 64], [-305.4, -256.1, 72], [-302.5, -250.4, 78], [-300, -225.7, 82], [-300, -234.8, 76], [-340.8, -294.4, 70], [-324.6, -294.8, 62], [-316.7, -295.3, 62], [-331.1, -299.4, 58], [-322.8, -301.1, 62], [-308.3, -303.9, 58],
  [-437.8, -286.7, 74], [-431.1, -283.9, 78], [-429.4, -287.6, 72], [-425, -284, 64], [-452.2, -300, 66], [-443.3, -301, 66], [-437, -300.8, 66], [-428.3, -301.7, 70], [-453.9, -307.8, 70], [-444.4, -308.9, 70], [-435.6, -309.4, 74], [-408.9, -304.2, 66], [-401.7, -304.8, 70], [-393.3, -305.4, 66], [-385.6, -306.8, 66], [-377.8, -308.2, 58], [-410.6, -313.9, 62], [-403.3, -313.9, 66], [-395, -315, 62], [-386.1, -316.1, 62], [-378.3, -317.2, 62], [-342.2, -312.2, 66], [-333.9, -313.3, 66], [-325, -314.4, 66], [-317.2, -315.6, 62], [-308.3, -316.1, 58],
];
export function metTuin(a: Int16Array): Int16Array {
  const uit: number[] = []; for (let i = 0; i < a.length; i += 3) { const s = boomMaat(a[i + 2]).soort; if ((s === 2 || s === 4) && hoogte(a[i] / 40, a[i + 1] / 40) < -0.4) continue; uit.push(a[i], a[i + 1], a[i + 2]); }
  for (const [x, y, r] of LAAG) uit.push(Math.round(x * 40), Math.round(y * 40), r); return Int16Array.from(uit);
}
export function tuinBots(b: Bouwer) { halBots(b); }
export function bouwTuin(_k: Bouwer) {}
