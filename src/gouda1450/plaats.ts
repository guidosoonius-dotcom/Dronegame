// Wat er in Gouda in 1450 anders heet en anders staat dan nu.
import type { PLAATS as Gouda } from '../plaats';
import { zeg } from '../taal';

export const PLAATS: typeof Gouda = {
  naam: 'Gouda in 1450',
  herfst: [0.14, 0.24, 0.3, 0.62],
  zonkleur: 1.06,
  kanaal: '1450-',
  mis: zeg('Gouda in 1450 laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.', 'Gouda in 1450 didn\'t load. Check your connection and open the page again.'),
  deel: zeg('Vlieg met me mee door Gouda in 1450, in Rakelings.', 'Fly with me through Gouda in 1450, in Rakelings.'),
  niveaus: [],
  regio: { x: 90, y: -230, half: 392 },
  toren: { naam: 'Toren van de Noodgodskapel', straal: 9, hoog: 9, langs: zeg('langs de toren', 'past the tower') },
  smal: 'Steeg',
  menu: { oog: [196, 15, 566], toren: [297.4, 12, 452], neus: 0.1, laag: 0.12, midden: 0.04, draai: 0, ver: 1 }, // boven de IJssel, met het kasteel achter de havenmond
  teZien: { 'Kasteel': [0.866, 0.605] },
};
