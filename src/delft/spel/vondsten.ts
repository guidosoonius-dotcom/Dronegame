// De verstopte grapjes van Delft. Waar ze staan: src/delft/stad/verstopt.ts. Wat er over vroeger gezegd wordt klopt: Hugo de Groot ontsnapte in 1621 in een boekenkist uit slot Loevestein, Antoni van Leeuwenhoek zag
// in Delft als eerste de diertjes in een waterdruppel, de dynamo's in de Dynamohal draaiden vanaf 1903, het laboratorium had een vleugel zonder ijzer voor proeven met magneten, en lijn 19 kwam er na 22 jaar voorbereiding.
import type { Vondst } from '../../spel/vondsten';
import { zeg } from '../../taal';
import { VERSTOPT as V } from '../stad/verstopt';
export type { Vondst };

/** Wat beweegt: src/delft/beeld/levend.ts houdt bij waar het is. */
export const PLEK: Record<'tegel', [number, number, number]> = { tegel: [0, -99, 0] };
const op = (p: { x: number; y: number; h: number }, hoger: number): [number, number, number] => [p.x, p.h + hoger, -p.y];

/** Waar je moet zoeken, voor de tip bij het lijstje. */
export const ZOEK = zeg('Kijk op de daken, in de grachten, langs de tram en boven in de torens.', 'Look on the roofs, in the canals, along the tram line and up in the towers.');
export const VONDSTEN: Vondst[] = [
  { id: 'magneet', kop: zeg('IJzervrij gebouw', 'Iron-free building'), tekst: zeg('Hier deden ze proeven met magneten, in een vleugel zonder ijzer. Eentje is blijven liggen. Is je fiets kwijt? Kijk even hier.', 'They used to test magnets here, in a wing built without iron. One got left behind. Lost your bike? Have a look here.'), pos: op(V.magneet, 1.8), straal: 34 },
  { id: 'kamer', kop: zeg('De kleinste kamer van Delft', 'The smallest room in Delft'), tekst: zeg('Zes ronde ramen, geen deur en een eigen plein. Er was één kandidaat.', 'Six round windows, no door and a private square. There was one applicant.'), pos: op(V.kamer, 0.2), straal: 24 },
  { id: 'dakterras', kop: zeg('Dit is geen dakterras', 'This is not a roof terrace'), tekst: zeg('Officieel niet, tenminste. De bank kwam er via het trappenhuis, de pion kwam vanzelf.', 'Not officially, anyway. The sofa came up the stairs, the traffic cone just turned up.'), pos: op(V.dakterras, 0.9), straal: 40 },
  { id: 'ufo', kop: zeg('Er is iemand die terugkijkt', 'Someone is looking back'), tekst: zeg('Jarenlang keken ze hier vanaf het dak naar de sterren. Op een dag kwam er bezoek. Het inparkeren kan beter.', 'For years they watched the stars from this roof. One day there was a visitor. The parking needs work.'), pos: op(V.ufo, 1), straal: 60 },
  { id: 'hamster', kop: zeg('Groene stroom', 'Green energy'), tekst: zeg('De dynamo\'s van 1903 zijn weg. Deze draait nog, op zonnebloempitten.', 'The dynamos of 1903 are gone. This one is still running, on sunflower seeds.'), pos: op(V.hamster, 1.5), straal: 26 },
  { id: 'dier', kop: zeg('Uit één druppel', 'From a single drop'), tekst: zeg('Antoni van Leeuwenhoek zag deze diertjes als eerste, in een druppel water. In het echt zijn ze iets kleiner.', 'Antoni van Leeuwenhoek was the first to see these creatures, in a drop of water. In real life they are slightly smaller.'), pos: op(V.dier, 0.9), straal: 24 },
  { id: 'schilder', kop: zeg('Nieuw gezicht op Delft', 'A new View of Delft'), tekst: zeg('Alles staat erop: de torens, het water, het licht. En iets wat Vermeer nog niet had.', 'It is all there: the towers, the water, the light. And one thing Vermeer never had.'), pos: op(V.schilder, 1.6), straal: 34 },
  { id: 'slak', kop: zeg('Lijn 19', 'Line 19'), tekst: zeg('De tram naar de campus kwam er na 22 jaar voorbereiding. De slak vertrok tegelijk en is er ook bijna.', 'The tram to the campus took 22 years to arrive. The snail set off at the same time and is nearly there too.'), pos: op(V.slak, 1.2), straal: 34 },
  { id: 'tegel', kop: zeg('Delfts blauw, van nu', 'Delft blue, brand new'), tekst: zeg('Bloem, schip, molen, vogel, tulp. En op één tegel een drone.', 'Flower, ship, windmill, bird, tulip. And on one tile, a drone.'), pos: PLEK.tegel, straal: 20 },
  { id: 'zwemfiets', kop: zeg('Zwemfiets', 'Parked at the deep end'), tekst: zeg('Stond gisteren nog netjes op slot. De eend heeft de sleutel.', 'It was locked to the bridge yesterday. The duck has the key.'), pos: op(V.zwemfiets, 0.9), straal: 20 },
  { id: 'hospiteren', kop: zeg('Hospiteeravond', 'Room viewing night'), tekst: zeg('Eén kamer van negen vierkante meter, twaalf kandidaten. Een drone mag achteraan aansluiten.', 'One room of nine square metres, twelve candidates. Drones may join the back of the queue.'), pos: [V.hospiteren.x - 3.8, 1.5, -(V.hospiteren.y - 2.6)], straal: 24 },
  { id: 'geslaagd', kop: zeg('Geslaagd!', 'Passed!'), tekst: zeg('De vlag mag uit en de tas mag eraan. Na elf jaar, maar daar heeft niemand het over.', 'Out goes the flag, with the school bag on top. It took eleven years, but nobody mentions that.'), pos: op(V.geslaagd, 1.4), straal: 36 },
  { id: 'kist', kop: zeg('Er zit iemand in', 'Someone is in there'), tekst: zeg('In 1621 ontsnapte Hugo de Groot in een boekenkist uit slot Loevestein. Niet verder vertellen.', 'In 1621 Hugo de Groot escaped from Loevestein Castle in a book chest. Do not tell a soul.'), pos: op(V.kist, 0.9), straal: 20 },
  { id: 'boven', kop: zeg('Eindelijk boven', 'Finally at the top'), tekst: zeg('Honderden treden, een prachtig uitzicht. De fietssleutels liggen nog beneden.', 'Hundreds of steps, a magnificent view. The bike keys are still downstairs.'), pos: op(V.boven, 1.4), straal: 42 },
  { id: 'parel', kop: zeg('Sneeuwpop met de parel', 'Snowman with a Pearl Earring'), tekst: zeg('Ze kijkt je recht aan. Vermeer had haar vóór de dooi moeten schilderen.', 'She looks straight at you. Vermeer should have painted her before the thaw.'), pos: op(V.oorbel, 1.5), straal: 24, stijl: 'pijpaarde' },
];
/** Delft heeft geen maker die opduikt. */
export const MAKERS: Vondst[] = [];
export const MAKER = { zoek: '', klaar: '' };
