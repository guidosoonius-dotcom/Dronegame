// Wat er in Gouda in 1670 anders heet en anders staat dan nu.
import type { PLAATS as Gouda } from '../plaats';
import { zeg } from '../taal';

export const PLAATS: typeof Gouda = {
  naam: 'Gouda in 1670',
  herfst: [0, 0, 0, 0],
  zonkleur: 1.06,
  kanaal: '1670-',
  mis: zeg('Gouda in 1670 laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.', 'Gouda in 1670 didn\'t load. Check your connection and open the page again.'),
  deel: zeg('Vlieg met me mee door Gouda in 1670, in Rakelings.', 'Fly with me through Gouda in 1670, in Rakelings.'),
  niveaus: [],
  regio: { x: -180, y: -90, half: 400 },
  toren: { naam: 'Sint-Jan', straal: 12, hoog: 9, langs: zeg('langs de toren', 'past the tower') },
  smal: 'Gang',
  menu: { oog: [-566, 15, 66], toren: [-438, 12, -22], neus: 0.1, laag: 0.12, midden: 0.04, draai: 0, ver: 1 }, // boven de Gouwe, met de Potterspoort en de boog achter het water
  teZien: {},
};
