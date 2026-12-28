// Wat er in Amstelveen anders heet en anders staat dan in Gouda.
import type { PLAATS as Gouda } from '../plaats';
import { zeg } from '../taal';

export const PLAATS: typeof Gouda = {
  naam: 'Amstelveen',
  herfst: [0.46, 0.6, 0.68, 0.84],
  zonkleur: 1.28,
  kanaal: 'a-',
  mis: zeg('Amstelveen laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.', 'Amstelveen didn\'t load. Check your connection and open the page again.'),
  deel: zeg('Race met me mee over Amstelveen in Rakelings.', 'Race me over Amstelveen in Rakelings.'),
  niveaus: [],
  regio: { x: -14, y: 44, half: 300 },
  toren: { naam: 'Zuidvin', straal: 9, hoog: 20, langs: zeg('langs de vin', 'past the fin') },
  smal: 'Doorgang',
  menu: { oog: [95, 42, 165], toren: [72, 42.5, 54], neus: 0.07, laag: 0.0657, midden: -0.0093, draai: 0, ver: 1 },
  teZien: { 'Zuidvin': [0.729, 0.65], 'Glazen trap': [0.425, 0.65], 'Liftkernen': [0.696, 0.535], 'Westvin': [0.095, 0.632] },
};
