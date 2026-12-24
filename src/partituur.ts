// De soundtrack van Gouda, gemaakt met Suno: welke bestanden, waar de maatstrepen staan en in welke toonsoort het carillon meespeelt.
import type { Stijl } from './beeld/sfeer';
import goudMelodie from './klank/goud_melodie.mp3?url'; import goudSlag from './klank/goud_slag.mp3?url';
import winterMelodie from './klank/winter_melodie.mp3?url'; import winterSlag from './klank/winter_slag.mp3?url';

/** Eén nummer in twee lagen die gelijk oplopen: de melodie hoor je altijd, de slag komt erbij als je vaart en flow hebt. */
export interface Nummer {
  melodie: string; slag: string;
  /** Alle maatstrepen in seconden, vier tellen uit elkaar. Bij de eerste valt het thema in, en van de eerste tot de laatste loopt het rond. Het zijn echte muzikanten: de ene maat duurt een fractie langer dan de andere. */
  maten: readonly number[];
  /** De grondtoon van het klokkenspel, met vanaf welke seconde die geldt: zo klinkt elk lichtje dat je pakt in de toonsoort van de muziek. */
  toon: readonly (readonly [vanaf: number, hertz: number])[];
}

/** Zonder eigen winternummer klinkt in de winter hetzelfde als in het gouden uur. */
export const PARTITUUR: Partial<Record<Stijl, Nummer>> = {
  // Carillon boven de gracht. In G, en halverwege je vlucht een halve toon omhoog.
  goud: {
    melodie: goudMelodie, slag: goudSlag, toon: [[0, 783.99], [38.83, 830.61]],
    maten: [0.25, 2.408, 4.557, 6.704, 8.847, 10.991, 13.133, 15.276, 17.417, 19.552, 21.694, 23.838, 25.978, 28.115, 30.254, 32.399, 34.546, 36.69, 38.834, 40.979, 43.124, 45.268, 47.41, 49.552, 51.693, 53.835, 55.976, 58.119, 60.262, 62.405, 64.549, 66.692, 68.829],
  },
  // Winter in Gouda. In E, en halverwege een halve toon omhoog.
  pijpaarde: {
    melodie: winterMelodie, slag: winterSlag, toon: [[0, 659.26], [34.45, 698.46]],
    maten: [0.25, 2.391, 4.535, 6.68, 8.824, 10.967, 13.111, 15.254, 17.394, 19.529, 21.659, 23.79, 25.923, 28.055, 30.188, 32.32, 34.455, 36.595, 38.73, 40.862, 42.995, 45.128, 47.259, 49.391, 51.525, 53.657, 55.788, 57.915, 60.04, 62.163, 64.284, 66.408, 68.532, 70.656, 72.781, 74.905],
  },
};
