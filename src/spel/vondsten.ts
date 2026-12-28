// De verstopte grapjes van Gouda: dingen die je alleen vindt door goed te kijken. Waar ze staan: src/stad/verstopt.ts. Elke stad heeft zijn eigen lijst (src/<stad>/spel/vondsten.ts).
// Wat er over vroeger en nu gezegd wordt klopt: de Sint-Jan is 123 meter lang en heeft 72 gebrandschilderde ramen, graaf Floris V gaf Gouda op 19 juli 1272 stadsrechten, de binnenstad zakt gemiddeld drie millimeter
// per jaar, de spreuk over Erasmus bestaat (waar hij geboren is blijft een raadsel), Gouda bij Kaarslicht is er elk jaar in december, en dat van de hotelbedden in Las Vegas beweerde de chocoladefabriek zelf.
import type { Stijl } from '../beeld/sfeer';
import { VERSTOPT as V } from '../stad/verstopt';
import { zeg } from '../taal';

/** `pos`: x, hoogte en z in de wereld; wie hem beweegt zet hem elk beeld goed. `straal`: van hoever je hem kunt herkennen. `stijl`: alleen dan te zien. `beeld`: een portretje bij het kaartje, per stijl. */
export interface Vondst { id: string; kop: string; tekst: string; pos: [x: number, h: number, z: number]; straal: number; stijl?: Stijl; beeld?: Record<Stijl, string>; van?: number } // van: de kant waar het album het van laat zien, als kompasrichting in graden (0 noord, 90 oost)
const op = (p: { x: number; y: number; h: number }, hoger: number): [number, number, number] => [p.x, p.h + hoger, -p.y];

export const VONDSTEN: Vondst[] = [
  { id: 'muizen', kop: zeg('Kaasroof', 'Cheese heist'), tekst: zeg('Zes muizen, één kaas van twaalf kilo. Handjeklap was ze te duur.', 'Six mice, one twelve-kilo cheese. They did not feel like haggling.'), pos: op(V.muizen, 0.7), straal: 24 },
  { id: 'wijzer', kop: zeg('Wereldreis', 'World tour'), tekst: zeg('Van Jeruzalem naar Amerika: in Gouda is dat vijf minuten lopen.', 'From Jerusalem to America: in Gouda it is a five-minute walk.'), pos: op(V.wijzer, 3.1), straal: 24 },
  { id: 'schaal', kop: zeg('Precies in evenwicht', 'Perfect balance'), tekst: zeg('Een kaas weegt twaalf kilo. De kat ook, na een middag op de kaasmarkt.', 'A cheese weighs twelve kilos. So does the cat, after an afternoon at the market.'), pos: op(V.schaal, 2.2), straal: 40 },
  { id: 'oorkonde', kop: zeg('Vliegrechten', 'Flying rights'), tekst: zeg('In 1272 gaf graaf Floris V Gouda stadsrechten. Dit stuk gaat over vliegrechten.', 'In 1272 Count Floris V granted Gouda its city rights. This one is about flying rights.'), pos: op(V.oorkonde, -1.1), straal: 32 },
  { id: 'sneeuwpop', kop: zeg('Gouda bij Kaarslicht', 'Gouda by Candlelight'), tekst: zeg('Iedereen vindt het gezellig. Bijna iedereen.', 'Everyone thinks it is lovely. Almost everyone.'), pos: op(V.sneeuwpop, 1), straal: 36, stijl: 'pijpaarde' },
  { id: 'siroop', kop: zeg('Even opwarmen', 'Warming up'), tekst: zeg('Op je thee is voor beginners. In Gouda leg je de siroopwafel op de schoorsteen.', 'Resting it on your mug is for beginners. In Gouda it goes on the chimney.'), pos: op(V.siroop, 3.9), straal: 34 },
  { id: 'rolmaat', kop: zeg('De langste van Nederland', 'The longest in the country'), tekst: zeg('De Sint-Jan is 123 meter lang. Ze hebben het nagemeten en de rolmaat laten liggen.', 'St John’s Church is 123 metres long. They checked, and left the tape measure behind.'), pos: op(V.rolmaat, 1.9), straal: 40, van: 357 },
  { id: 'gondel', kop: zeg('Nog negenenzestig te gaan', 'Sixty-nine to go'), tekst: zeg('De Sint-Jan heeft 72 beroemde ramen. De glazenwasser is bij raam drie.', 'St John’s Church has 72 famous windows. The window cleaner is on number three.'), pos: op(V.gondel, 1.4), straal: 28, van: 148 },
  { id: 'hok', kop: zeg('Welstand akkoord', 'Planning approved'), tekst: zeg('Aanbouw bij de Sint-Jan. Met steunberen, een spits en een eigen gebrandschilderd raam.', 'An extension to St John’s. With buttresses, a spire and its own stained-glass window.'), pos: op(V.hok, 1.6), straal: 26, van: 17 },
  { id: 'olifant', kop: zeg('Olifant in de plateelkast', 'Elephant among the pottery'), tekst: zeg('Met de hand beschilderd Gouds plateel. Tot nu toe gaat het goed.', 'Hand-painted Gouda pottery. So far, so good.'), pos: op(V.olifant, 1.3), straal: 24 },
  { id: 'pijp', kop: zeg('Goudse pijp', 'Gouda pipe'), tekst: zeg('Deze schoorsteen trekt uitstekend.', 'This chimney draws beautifully.'), pos: op(V.pijp, 3), straal: 34 },
  { id: 'turf', kop: zeg('Turfmarkt', 'The peat market'), tekst: zeg('Alles moet weg. De laatste klant is alweer een tijdje geleden.', 'Everything must go. The last customer was a while ago.'), pos: op(V.turf, 1.6), straal: 24 },
  { id: 'bezorger', kop: zeg('Kaas per drone', 'Cheese by drone'), tekst: zeg('Twaalf kilo op vier propellers. Hij is er bijna.', 'Twelve kilos on four propellers. Nearly there.'), pos: op(V.bezorger, 3), straal: 30 },
  { id: 'zon', kop: zeg('Zonnekazen', 'Solar cheese'), tekst: zeg('Geen zonnepanelen, maar kazen. Na tien maanden zon zijn ze oud.', 'Not solar panels but cheeses. After ten months of sun they are extra mature.'), pos: op(V.zon, 0.9), straal: 46 },
  { id: 'badkuip', kop: zeg('Historisch schip', 'Historic vessel'), tekst: zeg('Bouwjaar 1962, nog helemaal origineel. De douche is de mast.', 'Built in 1962, still entirely original. The shower is the mast.'), pos: op(V.badkuip, 1.4), straal: 40 },
  { id: 'wieg', kop: zeg('Enkele reis Rotterdam', 'One way to Rotterdam'), tekst: zeg('Volgens een oude spreuk is Erasmus in Gouda verwekt en in Rotterdam geboren. De wieg ligt klaar.', 'An old saying has Erasmus conceived in Gouda and born in Rotterdam. The cradle is ready to sail.'), pos: op(V.wieg, 1.3), straal: 26 },
  { id: 'regenboog', kop: zeg('Het eind van de regenboog', 'End of the rainbow'), tekst: zeg('Daar staat een pot met goud. In Gouda is het chocolade.', 'There is always a pot of gold. In Gouda it is chocolate.'), pos: op(V.regenboog, 1.2), straal: 26 },
  { id: 'laars', kop: zeg('Vastgelopen', 'Stuck'), tekst: zeg('De Kleiweg heet niet voor niets zo. Iemand loopt nu op één sok.', 'Kleiweg means clay road, and not without reason. Someone is walking home in one sock.'), pos: op(V.laars, 1.2), straal: 28, van: 70 },
  { id: 'vlecht', kop: zeg('De vrouw van de Vrouwetoren', 'The lady of the tower'), tekst: zeg('Trappen lopen vindt ze niets. Een drone mag ook.', 'She does not care for stairs. A drone will do nicely.'), pos: op(V.vlecht, -5.4), straal: 34, van: 0 },
  { id: 'eendenhof', kop: zeg('Hofje van Kwaak', 'Quack Almshouses'), tekst: zeg('Vrij wonen aan het water, voor eenden op leeftijd. Brood inbegrepen.', 'Free waterside homes for elderly ducks. Bread included.'), pos: op(V.eendenhof, 1.9), straal: 32 },
  { id: 'erasmuis', kop: zeg('Erasmuis', 'Erasmouse'), tekst: zeg('Erasmus ging in Gouda naar school. Zijn klasgenoot schreef de Lof der Kaas.', 'Erasmus went to school in Gouda. His classmate wrote In Praise of Cheese.'), pos: op(V.erasmuis, 1.2), straal: 28, van: 45 },
  { id: 'denker', kop: zeg('De Denker van Gouda', 'The Thinker of Gouda'), tekst: zeg('Jong, belegen of oud? Hij is er nog niet uit.', 'Young, mature or extra old? He has yet to decide.'), pos: op(V.denker, 1.7), straal: 28 },
  { id: 'kerkmuis', kop: zeg('De kerkmuis', 'The church mouse'), tekst: zeg('Zo arm als een kerkmuis? Niet in Gouda.', 'Poor as a church mouse? Not in Gouda.'), pos: op(V.kerkmuis, 1.5), straal: 26 },
  { id: 'glas', kop: zeg('Haring en wittebrood', 'Herring and white bread'), tekst: zeg('Zo ging dat dus, bij het Leidens Ontzet. Het staat gewoon op het glas.', 'So that is how they did it at the Relief of Leiden. It is right there in the glass.'), pos: op(V.glas, 0), straal: 32, van: 20 },
  { id: 'stil', kop: zeg('Sst!', 'Shh!'), tekst: zeg('Vier propellers in de stilteruimte. Dat gaat je je lenerspas kosten.', 'Four propellers in the quiet zone. That will cost you your library card.'), pos: op(V.stil, 0.6), straal: 22, van: 215 },
  { id: 'bed', kop: zeg('Welterusten', 'Sleep tight'), tekst: zeg('Volgens de fabriek lag op bijna elk hotelbed in Las Vegas een chocolademunt uit Gouda.', 'The factory claimed nearly every hotel bed in Las Vegas had a chocolate coin from Gouda.'), pos: op(V.bed, 0.9), straal: 22 },
  { id: 'vrijheid', kop: zeg('Klein Amerika', 'Little America'), tekst: zeg('Het Vrijheidsbeeld, maar dan op zijn Gouds: met een kaars en een kaas.', 'The Statue of Liberty, Gouda style: with a candle and a cheese.'), pos: op(V.vrijheid, 3.4), straal: 40 },
  { id: 'kabouters', kop: zeg('Gouda zakt', 'That sinking feeling'), tekst: zeg('De binnenstad zakt gemiddeld drie millimeter per jaar. De kabouters merken het als eerste.', 'The old town sinks about three millimetres a year. The gnomes are the first to notice.'), pos: op(V.kabouters, 1), straal: 28 },
];
/** Waar je moet zoeken; staat in het lijstje zolang je ze niet allemaal hebt. */
export const ZOEK = zeg('Kijk op de daken, op het water, in de straten en tuinen, in de kerk en in de bibliotheek.', 'Look on the roofs, on the water, in streets and gardens, in the church and in the library.');
/** De maker van het spel, die in een andere stad op elke route één keer opduikt. Telt apart. */
export const MAKERS: Vondst[] = [];
/** Wat erbij staat zolang je de maker nog niet overal zag, en als dat wel zo is. */
export const MAKER = { zoek: '', klaar: '' };
