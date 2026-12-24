// De soundtrack van Amstelveen, gemaakt met Suno.
import type { Stijl } from '../beeld/sfeer';
import type { Nummer } from '../partituur';
import goudMelodie from './klank/goud_melodie.mp3?url'; import goudSlag from './klank/goud_slag.mp3?url';
import winterMelodie from './klank/winter_melodie.mp3?url'; import winterSlag from './klank/winter_slag.mp3?url';

export type { Nummer };
export const PARTITUUR: Partial<Record<Stijl, Nummer>> = {
  // Langs de vinnen.
  goud: {
    melodie: goudMelodie, slag: goudSlag, toon: [[0, 783.99]],
    maten: [0.25, 2.192, 4.133, 6.075, 8.016, 9.957, 11.901, 13.842, 15.77, 17.698, 19.632, 21.563, 23.494, 25.424, 27.352, 29.279, 31.204, 33.128, 35.052, 36.975, 38.899, 40.818, 42.739, 44.66, 46.579, 48.499, 50.418, 52.338, 54.258, 56.178, 58.097, 60.017, 61.937, 63.857, 65.776, 67.696, 69.617, 71.534, 73.452, 75.373, 77.295],
  },
  // Kerst in Amstelveen, met arrensleebellen, celesta en buisklokken.
  pijpaarde: {
    melodie: winterMelodie, slag: winterSlag, toon: [[0, 783.99]],
    maten: [0.25, 2.179, 4.109, 6.039, 7.964, 9.892, 11.82, 13.748, 15.673, 17.595, 19.517, 21.439, 23.36, 25.281, 27.2, 29.12, 31.038, 32.954, 34.871, 36.788, 38.704, 40.62, 42.532, 44.442, 46.352, 48.264, 50.176, 52.087, 53.997, 55.907, 57.819, 59.727, 61.633, 63.535, 65.435, 67.338, 69.241, 71.144, 73.046, 74.949, 76.85, 78.751, 80.651, 82.551, 84.451, 86.35, 88.246, 90.142, 92.038, 93.935, 95.83, 97.726, 99.624, 101.52, 103.416],
  },
};
