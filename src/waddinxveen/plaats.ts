// Wat er in Waddinxveen anders heet en anders staat dan in Gouda.
import type { PLAATS as Gouda } from '../plaats';
import { zeg } from '../taal';

export const PLAATS: typeof Gouda = {
  naam: 'Waddinxveen',
  herfst: [0.42, 0.6, 0.7, 0.86],
  zonkleur: 1.12,
  kanaal: 'w-',
  mis: zeg('Waddinxveen laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.', 'Waddinxveen didn\'t load. Check your connection and open the page again.'),
  deel: zeg('Race met me mee over Waddinxveen in Rakelings.', 'Race me over Waddinxveen in Rakelings.'),
  niveaus: [],
  regio: { x: 0, y: 0, half: 780 },
  toren: { naam: 'Hefbrug', straal: 24, hoog: 12, langs: zeg('langs de torens van de hefbrug', 'past the towers of the lift bridge') },
  smal: 'Doorgang',
  menu: { oog: [322, 33, -206], toren: [215.5, 24, -166.4], neus: 0.03, laag: 0.118, midden: 0.039, draai: -108, ver: 1.27 }, // boven het kruispunt, naar het westen: de zon zakt achter de torens
  teZien: { 'Hefbrug': [0.765, 0.56], 'Raadhuis': [0.481, 0.655] },
};
