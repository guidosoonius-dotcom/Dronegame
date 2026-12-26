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
  regio: { x: 0, y: 0, half: 780 },
  toren: { naam: 'Hefbrug', straal: 24, hoog: 12, langs: zeg('langs de torens van de hefbrug', 'past the towers of the lift bridge') },
  smal: 'Doorgang',
  menu: { oog: [196, 27, 62], toren: [183.4, 23, -171.8], neus: 0.07, laag: 0.119, midden: 0.026 },
  teZien: { 'Hefbrug': [0.7, 0.5] },
};
