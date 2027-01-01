// Weetjes over Gouda in 1450. Achter elk weetje staat hoe zeker het is; de bronnen staan in het Bronnenboek bij het ontwerp. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { TIPS as gewoon } from '../../spel/feiten';
import { zeg } from '../../taal';

/** Vier tekens. Zeker: het staat in een stuk uit die tijd of is opgegraven. Waarschijnlijk: afgeleid uit bronnen van iets later. Van elders: zo ging het in andere steden van toen. Eigen keuze: niemand weet het. */
export const TEKEN = { zeker: zeg('● zeker', '● certain'), denk: zeg('◐ waarschijnlijk', '◐ likely'), elders: zeg('◇ van elders', '◇ from elsewhere'), eigen: zeg('○ eigen keuze', '○ our own choice') } as const;
const w = (t: keyof typeof TEKEN, nl: string, en: string) => `${zeg(nl, en)} ${TEKEN[t]}`;

export const FEITEN = {
  'Stadhuis in aanbouw': w('zeker', 'Zo\'n twintig mensen bouwen hier aan het nieuwe stadhuis. Een steenhouwer verdient tien groot per dag, een sjouwer zes.', 'About twenty people are building the new town hall here. A stonemason earns ten groats a day, a labourer six.'),
  'Oud raadhuis': w('zeker', 'Tot het nieuwe af is, vergadert het stadsbestuur hier: een houten huis met glas in de ramen en negenduizend tegels op het dak.', 'Until the new one is ready, the council meets here: a timber house with glass windows and nine thousand tiles on its roof.'),
  'Hal': w('zeker', 'De hal is van 1439, een jaar na de grote brand. Er gingen zeventienduizend platte tegels op.', 'The hall dates from 1439, a year after the great fire. Its roof took seventeen thousand flat tiles.'),
  'Sint-Janskerk': w('zeker', 'Drie even brede beuken, elk met een eigen dak. De beroemde Goudse Glazen komen pas in 1555.', 'Three naves of equal width, each with its own roof. The famous Gouda Windows will not come until 1555.'),
  'Kasteel': w('zeker', 'Gebouwd vanaf 1361, met zes torens en muren van tweeënhalve meter dik. Na 1577 brak Gouda het zelf af.', 'Built from 1361, with six towers and walls two and a half metres thick. After 1577 Gouda pulled it down itself.'),
  'Chartertoren': w('zeker', 'In deze achthoekige toren lag het archief van Holland. Alleen de voet is in 1973 teruggevonden.', 'This octagonal tower held the archives of Holland. Only its base survives, found again in 1973.'),
  'Dijkspoort': w('zeker', 'Hier komt de weg over de IJsseldijk de stad in. De twee ronde torens zijn wit gepleisterd.', 'This is where the road along the river dyke enters the town. Its two round towers are plastered white.'),
  'Drijfboom': w('zeker', 'Elke avond trekt de boomsluiter deze scheepsmast voor de Haven. Dan komt er niemand meer in of uit.', 'Every night the boom keeper pulls this ship\'s mast across the harbour. After that, nobody gets in or out.'),
  'Noodgodskapel': w('denk', 'Een kapel uit 1381, met een van de twee stadsklokken in de toren. De toren staat aan de kant van de brug.', 'A chapel from 1381 with one of the two town clocks in its tower, which stands on the bridge side.'),
  'Stadskraan': w('zeker', 'Deze kraan stond er al in 1429. Binnenin lopen mannen in een rad om de lading op te hijsen.', 'This crane was already here in 1429. Inside, men walk in a wheel to hoist the cargo.'),
  'Donkere Sluis': w('denk', 'Een stenen sluis uit 1442. Twee loopraderen trekken de deur omhoog als er een schip door moet.', 'A stone lock from 1442. Two treadwheels haul up the gate whenever a ship needs to pass.'),
  'Catharina Gasthuis': w('zeker', 'Het gasthuis geeft zieken en arme reizigers een bed. In 1448 is de straat ervoor bestraat.', 'The hospital gives a bed to the sick and to poor travellers. The street in front was paved in 1448.'),
  'School': w('zeker', 'In dit houten huis zitten zo\'n driehonderd jongens op school. Nu staat hier Arti Legi.', 'Some three hundred boys go to school in this timber house. Today Arti Legi stands here.'),
} as const;
export type Pandnaam = keyof typeof FEITEN;

export const TIPS: [kop: string, tekst: string][] = [
  [zeg('Hoe zeker is het?', 'How certain is it?'), zeg(`Achter elk weetje staat een teken: ${TEKEN.zeker}, ${TEKEN.denk}, ${TEKEN.elders} of ${TEKEN.eigen}.`, `Every fact carries a sign: ${TEKEN.zeker}, ${TEKEN.denk}, ${TEKEN.elders} or ${TEKEN.eigen}.`)],
  [zeg('Na de brand', 'After the fire'), w('zeker', 'Op 25 augustus 1438 brandde Gouda bijna helemaal af. Er bleven vier of vijf huizen staan.', 'On 25 August 1438 almost all of Gouda burned down. Four or five houses were left standing.')],
  [zeg('Rode daken', 'Red roofs'), w('zeker', 'De stad betaalde mee aan dakpannen in plaats van riet: 47.000 vierkante meter platte tegels in twee jaar.', 'The town helped pay for tiles instead of thatch: 47,000 square metres of flat tiles in two years.')],
  [zeg('Straf in stenen', 'Fined in bricks'), w('zeker', 'Wie iets misdeed, kon worden veroordeeld tot bakstenen: vierduizend, of twaalfduizend als het erg was.', 'Offenders could be fined in bricks: four thousand of them, or twelve thousand if it was serious.')],
  [zeg('Bierstad', 'Beer town'), w('denk', 'Gouda brouwt in deze jaren tienduizend keer per jaar, telkens 28 vaten.', 'In these years Gouda brews ten thousand times a year, 28 barrels at a time.')],
  ...gewoon.filter((_, i) => i < 2),
];
