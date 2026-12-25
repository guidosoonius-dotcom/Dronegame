// De soundtrack van Delft, gemaakt met Suno.
import type { Stijl } from '../beeld/sfeer';
import type { Nummer } from '../partituur';
import goudMelodie from './klank/goud_melodie.mp3?url'; import goudSlag from './klank/goud_slag.mp3?url';
import winterMelodie from './klank/winter_melodie.mp3?url'; import winterSlag from './klank/winter_slag.mp3?url';

export type { Nummer };
export const PARTITUUR: Partial<Record<Stijl, Nummer>> = {
  // Delfts blauw. In D.
  goud: {
    melodie: goudMelodie, slag: goudSlag, toon: [[0, 587.33]],
    maten: [0.25, 2.358, 4.465, 6.572, 8.679, 10.785, 12.89, 14.994, 17.097, 19.2, 21.304, 23.41, 25.516, 27.628, 29.743, 31.857, 33.968, 36.069, 38.172, 40.278, 42.387, 44.493, 46.599, 48.707, 50.817, 52.926, 55.033, 57.138, 59.24, 61.339, 63.439, 65.54, 67.64, 69.742, 71.848, 73.954, 76.061, 78.165, 80.268, 82.373, 84.479, 86.583, 88.692, 90.805, 92.912],
  },
  // Lichtjesavond: dezelfde melodie, met celesta, klokkenspel en sleebellen. Ook in D. De naad zit bij maat 31, zodat je vlucht met het thema begint.
  pijpaarde: {
    melodie: winterMelodie, slag: winterSlag, toon: [[0, 587.33]],
    maten: [0.25, 2.352, 4.455, 6.555, 8.658, 10.762, 12.86, 14.959, 17.062, 19.164, 21.264, 23.363, 25.46, 27.555, 29.654, 31.755, 33.848, 35.938, 38.023, 40.107, 42.19, 44.269, 46.348, 48.43, 50.512, 52.6, 54.688, 56.771, 58.854, 60.936, 63.019, 65.124, 67.228, 69.331, 71.434, 73.537, 75.643, 77.75, 79.855, 81.967, 84.078, 86.187, 88.293, 90.395],
  },
};
