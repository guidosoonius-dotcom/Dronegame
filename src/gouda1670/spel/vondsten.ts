// De verstopte verhalen van 1670. Bijna alles is echt gebeurd: het teken erachter zegt hoe zeker het is, de bronnen staan in het Bronnenboek. Waar ze staan: src/gouda1670/stad/verstopt.ts.
import type { Vondst } from '../../spel/vondsten';
import { zeg } from '../../taal';
import { VERSTOPT as V } from '../stad/verstopt';
import { TEKEN } from './feiten';
export type { Vondst };

export const ZOEK = zeg('Kijk aan de stadsmuur, naar de uithangborden, op de schepen en boven op het schavot.', 'Look at the town wall, the shop signs, the decks of the ships and the top of the scaffold.');
const v = (id: keyof typeof V, straal: number, teken: keyof typeof TEKEN, kop: [string, string], tekst: [string, string]): Vondst => ({ id: `1670.${id}`, kop: zeg(...kop), tekst: `${zeg(...tekst)} ${TEKEN[teken]}`, pos: [V[id].x, V[id].h, -V[id].y], straal });
export const VONDSTEN: Vondst[] = [
  v('post', 42, 'denk', ['Nog van vannacht', 'Last night\'s post'], ['\'s Nachts mocht ook de postbode er niet in. Zijn brieven gingen soms aan een touw over de muur.', 'At night even the postman was kept out. His letters sometimes went over the wall on a rope.']),
  v('jonas', 32, 'zeker', ['Met huid en haar', 'Swallowed whole'], ['Pijpmaker Reynier Jansz Blom maakte pijpen met Jonas in de walvis. Alleen zijn hoofd steekt er nog uit.', 'Pipe maker Reynier Jansz Blom made pipes of Jonah and the whale. Only the head still sticks out.']),
  v('leerling', 28, 'zeker', ['Elf jaar', 'Eleven years old'], ['In 1626 ging een jongen van elf in de leer bij een pijpmaker. \'s Zomers begon zijn dag om vijf uur.', 'In 1626 a boy of eleven was apprenticed to a pipe maker. In summer his day began at five.']),
  v('schuil', 36, 'zeker', ['Achterom', 'Round the back'], ['Hier, achter de huizen, hadden de remonstranten hun schuilkerk. Die was er al sinds 1630.', 'The Remonstrants had their hidden church here, behind the houses. It dated from 1630.']),
  v('paard', 34, 'zeker', ['Belangstellende', 'Interested party'], ['Op 15 april kondigde de stad een paardenmarkt aan, op 9 en 10 juni. Deze wil graag weten waar.', 'On 15 April the town announced a horse fair for 9 and 10 June. This one would like the details.']),
  v('vis', 24, 'zeker', ['Vreemde vis', 'Strange fish'], ['Verkopers van buiten moesten aan deze kant staan, zei een regel uit 1652. Over armen stond er niets in.', 'Sellers from elsewhere had to stand on this side, by a rule of 1652. It did not mention arms.']),
  v('tuin', 30, 'zeker', ['In de wacht', 'On hold'], ['Wachten voor de Donkere Sluis duurde soms drie dagen. Deze schipper heeft zich erop ingericht.', 'The wait for the Donkere Sluis could take three days. This skipper has settled in.']),
  v('kwakel', 36, 'denk', ['De brug is weg. Zij niet.', 'Outlasted the bridge'], ['De Kwakelbrug verderop heette misschien naar de oude mannen die er zaten te praten. In 1662 ging hij weg.', 'The Kwakel bridge, further on, may be named after the old men who sat talking on it. It went in 1662.']),
  v('delft', 36, 'zeker', ['Toch uit Gouda', 'Made in Gouda'], ['De Goudse drukker Dyvoort maakte in 1670 een almanak. Op het titelblad zette hij Delft.', 'In 1670 the Gouda printer Dyvoort made an almanac. On the title page he put Delft.']),
  v('spin', 30, 'eigen', ['In de Vliegende Spin', 'The Flying Spider'], ['Een schilder zag je vanochtend overvliegen. Een spin kwam nog het dichtst in de buurt.', 'A sign painter saw you fly over this morning. A spider was the closest he could get.']),
  v('zand', 26, 'zeker', ['Nog een stadhuis', 'One more town hall'], ['Voor de straat rond de Waag kwamen 32 schepen zand. Niet alles ligt al onder de stenen.', 'Thirty-two shiploads of sand came for the paving round the Weigh House. Not all of it is in place yet.']),
  v('niets', 30, 'zeker', ['Omkijken', 'Look behind you'], ['Een Poolse reiziger vond in 1657 dat Gouda geen mooie gebouwen had. Hij keek de verkeerde kant op.', 'In 1657 a Polish traveller found no fine buildings in Gouda. He was looking the wrong way.']),
  v('kip', 36, 'denk', ['Hoog en droog', 'High and dry'], ['Op marktdagen stonden de kippenverkopers onder dit schavot. Deze zes zochten het hogerop.', 'On market days the poultry sellers stood under this scaffold. These six moved up in the world.']),
  v('salm', 46, 'zeker', ['Van passe', 'Just right'], ['De buurman moest zijn goot lager houden dan die van de Waag. Op zijn steen: niet te hoog, niet te laag.', 'The neighbour had to keep his gutter below the Weigh House. His stone says: not too high, not too low.']),
];
export const MAKERS: Vondst[] = [], MAKER = { zoek: '', klaar: '' };
