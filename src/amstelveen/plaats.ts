// Wat er in Amstelveen anders heet en anders staat dan in Gouda.
import type { PLAATS as Gouda } from '../plaats';

export const PLAATS: typeof Gouda = {
  naam: 'Amstelveen',
  kanaal: 'a-',
  mis: 'Amstelveen laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.',
  deel: 'Race met me mee over Amstelveen in Rakelings.',
  regio: { x: -14, y: 44, half: 300 },
  toren: { naam: 'Zuidvin', straal: 9, hoog: 20, langs: 'langs de vin' },
  smal: 'Doorgang',
  menu: { oog: [95, 42, 165], toren: [72, 42.5, 54], neus: 0.07, laag: 0.0657, midden: -0.0093 },
  teZien: { 'Zuidvin': [0.729, 0.65], 'Glazen trap': [0.425, 0.65], 'Liftkernen': [0.696, 0.535], 'Westvin': [0.095, 0.632] },
};
