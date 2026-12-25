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
  regio: { x: -6, y: 26, half: 424 },
  toren: { naam: 'Toren van de Nieuwe Kerk', straal: 12, hoog: 8, langs: zeg('langs de toren', 'past the tower') },
  smal: 'Steeg',
  menu: { oog: [292, 26, 312], toren: [233.2, 21, 244.8], neus: 0.07, laag: 0.12, midden: 0.04 },
  teZien: {},
};
