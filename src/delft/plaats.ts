// Wat er in Delft anders heet en anders staat dan in Gouda.
import type { PLAATS as Gouda } from '../plaats';
import { zeg } from '../taal';

export const PLAATS: typeof Gouda = {
  naam: 'Delft',
  herfst: [0.44, 0.64, 0.76, 0.9],
  zonkleur: 1.12,
  kanaal: 'd-',
  mis: zeg('Delft laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.', 'Delft didn\'t load. Check your connection and open the page again.'),
  deel: zeg('Race met me mee over Delft in Rakelings.', 'Race me over Delft in Rakelings.'),
  niveaus: [],
  regio: { x: -6, y: 26, half: 424 },
  toren: { naam: 'Toren van de Nieuwe Kerk', straal: 12, hoog: 8, langs: zeg('langs de toren', 'past the tower') },
  smal: 'Steeg',
  menu: { oog: [303, 27, 301], toren: [233.2, 23, 244.8], neus: 0.07, laag: 0.119, midden: 0.026, draai: 0, ver: 1 }, // boven het Mijnbouwplein, over het oude laboratorium naar de Nieuwe Kerk; de lijn draait om het torentje naast de ingang
  teZien: { 'Oud laboratorium': [0.63, 0.69], 'Dynamohal': [0.255, 0.755], 'Toren van de Nieuwe Kerk': [0.859, 0.505], 'Maria van Jesse': [0.831, 0.55] },
};
