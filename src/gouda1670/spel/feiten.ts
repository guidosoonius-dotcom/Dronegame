// Weetjes over Gouda in 1670. Achter elk weetje staat hoe zeker het is; de bronnen staan in het Bronnenboek 1670 bij het ontwerp. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { zeg } from '../../taal';

/** Vier tekens. Zeker: het staat in een stuk uit die tijd of is te zien op een tekening van toen. Waarschijnlijk: afgeleid uit bronnen van iets eerder of later. Van elders: zo ging het in andere steden van toen. Eigen keuze: niemand weet het. */
export const TEKEN = { zeker: zeg('● zeker', '● certain'), denk: zeg('◐ waarschijnlijk', '◐ likely'), elders: zeg('◇ van elders', '◇ from elsewhere'), eigen: zeg('○ eigen keuze', '○ our own choice') } as const;
const w = (t: keyof typeof TEKEN, nl: string, en: string) => `${zeg(nl, en)} ${TEKEN[t]}`;

export const FEITEN = {
  'Waag': w('zeker', 'De Waag is net twee jaar open. De gevel is van natuursteen, de zijkanten en de achterkant zijn van baksteen.', 'The Weigh House has been open for just two years. Its front is natural stone, the sides and back are brick.'),
  'Stadhuis': w('zeker', 'Het stadhuis staat er in 1670 al ruim tweehonderd jaar. Achteraan staat een houten schavot, rood geverfd.', 'By 1670 the town hall is more than two centuries old. At the back stands a wooden scaffold, painted red.'),
  'Sint-Jan': w('zeker', 'De grote kerk van de stad, met de Goudse Glazen. Tussen de steunberen staan lage huisjes.', 'The town\'s great church, with the Gouda Windows. Small houses stand between its buttresses.'),
  'Raam': w('zeker', 'Hier wonen pijpenmakers en pottenbakkers naast elkaar. De ovens staan achter de huizen, binnen de muur.', 'Pipe makers and potters live side by side here. The kilns stand behind the houses, inside the wall.'),
} as const;
export type Pandnaam = keyof typeof FEITEN;

export const TIPS: [kop: string, tekst: string][] = [
  [zeg('Hoe zeker is het?', 'How certain is it?'), zeg(`Achter elk weetje staat een teken: ${TEKEN.zeker}, ${TEKEN.denk}, ${TEKEN.elders} of ${TEKEN.eigen}.`, `Every fact carries a sign: ${TEKEN.zeker}, ${TEKEN.denk}, ${TEKEN.elders} or ${TEKEN.eigen}.`)],
];
