// De Engelse naam van gebouwen en plekken in Waddinxveen. Straten houden hun eigen naam.
import { NAMEN as gewoon } from '../namen';

export const NAMEN: Record<string, string> = {
  ...gewoon,
  'Hefbrug': 'Lift Bridge', 'Raadhuis': 'Old Town Hall', 'Brugkerk': 'Brugkerk Church', 'Huis met de gele banden': 'House with the yellow bands', 'De Eendracht': 'De Eendracht', 'De Kroon': 'The Crown', 'Woonblok met de kantelen': 'Battlement Block',
  'Gemaal Van der Breggen': 'Van der Breggen Pumping Station', 'Boerderij aan de Kanaaldijk': 'Farmhouse on the Kanaaldijk', 'Remonstrantse kerk': 'Remonstrant Church', 'Zuidkade 33 en 34': 'Zuidkade 33 and 34', 'Oude pastorie': 'Old Vicarage',
  'Landhuis Sonnevanck': 'Sonnevanck Country House', 'Herenhuis aan de Nesse': 'Mansion on the Nesse', 'De poort der bevrijding': 'The Gate of Liberation', 'Station': 'Station', 'Doorgang': 'Passage', 'Tunneltje': 'Little tunnel', 'Dwarssloot': 'Cross ditch', 'Zuidkade': 'Zuidkade', 'Spoor': 'Railway',
};
