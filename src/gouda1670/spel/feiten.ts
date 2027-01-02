// Weetjes over Gouda in 1670. Achter elk weetje staat hoe zeker het is; de bronnen staan in het Bronnenboek 1670 bij het ontwerp. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { TIPS as gewoon } from '../../spel/feiten';
import { zeg } from '../../taal';

/** Vier tekens. Zeker: het staat in een stuk uit die tijd of is te zien op een tekening van toen. Waarschijnlijk: afgeleid uit bronnen van iets eerder of later. Van elders: zo ging het in andere steden van toen. Eigen keuze: niemand weet het. */
export const TEKEN = { zeker: zeg('● zeker', '● certain'), denk: zeg('◐ waarschijnlijk', '◐ likely'), elders: zeg('◇ van elders', '◇ from elsewhere'), eigen: zeg('○ eigen keuze', '○ our own choice') } as const;
const w = (t: keyof typeof TEKEN, nl: string, en: string) => `${zeg(nl, en)} ${TEKEN[t]}`;

export const FEITEN = {
  'Potterspoort': w('zeker', 'Nieuw in 1618, met twee slanke torens. Schepen gaan er niet onderdoor: die hebben een eigen boog in de muur ernaast.', 'New in 1618, with two slender towers. Ships do not go under it: they have their own arch in the wall beside it.'),
  'Lazaruspoortje': w('zeker', 'De ingang van het leprozenhuis, uit 1609. Nu staat dit poortje achter de Sint-Jan.', 'The entrance to the leper house, from 1609. Today this little gate stands behind the Sint-Jan.'),
  'Kleischuit': w('zeker', 'Witte klei voor pijpen komt per schip uit het buitenland. In 1670 sloten 35 pijpmakers daarvoor samen een contract.', 'White clay for pipes comes by ship from abroad. In 1670, 35 pipe makers signed a contract for it together.'),
  'Pijpmaker': w('zeker', 'Een gewoon huis, zonder oven. De pijpen zijn nog dik en kort: de lange Goudse pijp komt pas na 1700.', 'An ordinary house, without a kiln. The pipes are still short and thick: the long Gouda pipe only comes after 1700.'),
  'Pijpenpot': w('denk', 'In zo\'n pot gaan de pijpen naar het vuur. Een volle pot weegt honderdtwintig pond, staat in een tarief uit 1764.', 'In pots like this the pipes go to the fire. A full one weighs 120 pounds, says a price list from 1764.'),
  'Pottenoven': w('zeker', 'De oven is van de pottenbakker en staat achter zijn huis. Hij bakt ook de pijpen van de buren.', 'The kiln belongs to the potter and stands behind the house. The neighbours\' pipes are fired here too.'),
  'Visbanken': w('zeker', 'Twee lange, lage hallen op palen, open naar het water. De stenen zuilen van nu zijn jonger.', 'Two long, low halls on posts, open to the water. The stone columns of today are younger.'),
  'Stadskraan': w('zeker', 'In juni 1668 tilde kraanmeester Claes Bartelsen hier de stenen voor de Waag uit het schip.', 'In June 1668 crane master Claes Bartelsen lifted the stones for the Weigh House out of their ship here.'),
  'Catharina Gasthuis': w('zeker', 'De brede voorgevel met het stenen poortje is pas vijf jaar oud.', 'The wide front with its stone gateway is only five years old.'),
  '\'t Hooge Huys': w('zeker', 'Zeekapitein Jan den Haen kocht dit hoge huis in december 1667.', 'Sea captain Jan den Haen bought this tall house in December 1667.'),
  'Sint-Jan': w('zeker', 'In de toren hangen zo\'n zestien klokken uit 1591. Ze waren zo vals dat er een orgelmaker bij moest komen.', 'Some sixteen bells from 1591 hang in the tower. They were so out of tune that an organ builder had to be called in.'),
  'Waag': w('denk', 'Gloednieuw: deze maand ging hier de eerste kaas op de schaal. Pieter Post tekende het gebouw.', 'Brand new: the first cheese went on the scales here this month. Pieter Post designed the building.'),
  'Stadhuis': w('zeker', 'Het schavot is hier van roodgeverfd hout. Het stenen schavot van nu kwam er pas in 1697.', 'The scaffold here is made of red painted wood. The stone one of today only came in 1697.'),
  'Ooievaarsnest': w('zeker', 'Rond 1653 tekende David Beek een groot nest van takken op het dak van het stadhuis.', 'Around 1653 David Beek drew a large nest of branches on the roof of the town hall.'),
} as const;
export type Pandnaam = keyof typeof FEITEN;

export const TIPS: [kop: string, tekst: string][] = [
  [zeg('Hoe zeker is het?', 'How certain is it?'), zeg(`Achter elk weetje staat een teken: ${TEKEN.zeker}, ${TEKEN.denk}, ${TEKEN.elders} of ${TEKEN.eigen}.`, `Every fact carries a sign: ${TEKEN.zeker}, ${TEKEN.denk}, ${TEKEN.elders} or ${TEKEN.eigen}.`)],
  [zeg('Eerst laag water', 'Low water first'), w('zeker', 'De Donkere Sluis staat open bij laag water. Zodra de vloed komt, gaan de deuren dicht.', 'The Donkere Sluis stands open at low water. As soon as the tide comes in, its doors close.')],
  [zeg('Veertig per dag', 'Forty a day'), w('zeker', 'In deze jaren varen er bijna vijftienduizend schepen per jaar dwars door de stad.', 'In these years almost fifteen thousand ships a year sail right through the town.')],
  [zeg('Eenenzeventig namen', 'Seventy-one names'), w('zeker', 'Aan de Waag bouwden ongeveer honderd mensen mee, van vijf uur \'s ochtends tot zeven uur \'s avonds. Van 71 kennen we de naam.', 'About a hundred people worked on the Weigh House, from five in the morning until seven at night. We know 71 by name.')],
  [zeg('Opgemeten', 'Measured'), w('zeker', 'In 1617 is elke voorgevel van de stad opgemeten. Een gewoon huis is nog geen vijf meter breed.', 'In 1617 every house front in town was measured. An ordinary house is less than five metres wide.')],
  ...gewoon.filter((_, i) => i < 2),
];
