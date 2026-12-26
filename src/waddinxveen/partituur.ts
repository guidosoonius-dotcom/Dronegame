// De soundtrack van Waddinxveen, gemaakt met Suno.
import type { Stijl } from '../beeld/sfeer';
import type { Nummer } from '../partituur';
import goudMelodie from './klank/goud_melodie.mp3?url'; import goudSlag from './klank/goud_slag.mp3?url';
import winterMelodie from './klank/winter_melodie.mp3?url'; import winterSlag from './klank/winter_slag.mp3?url';

export type { Nummer };
export const PARTITUUR: Partial<Record<Stijl, Nummer>> = {
  // Langs de Gouwe. In G. De naad zit bij maat 34, waar het nummer even rust neemt, zodat je vlucht met het thema begint.
  goud: {
    melodie: goudMelodie, slag: goudSlag, toon: [[0, 783.99]],
    maten: [0.25, 2.346, 4.442, 6.538, 8.633, 10.729, 12.825, 14.922, 17.018, 19.113, 21.207, 23.301, 25.395, 27.488, 29.582, 31.677, 33.77, 35.863, 37.955, 40.046, 42.138, 44.23, 46.321, 48.411, 50.502, 52.592, 54.683, 56.771, 58.86, 60.95, 63.038, 65.126, 67.216, 69.306, 71.391, 73.488, 75.588, 77.687, 79.785, 81.884, 83.982, 86.081, 88.179],
  },
  // Lichtjes aan de Gouwe: dezelfde melodie, met sleebellen, klokkenspel en buisklokken. Ook in G. De naad zit bij maat 39.
  pijpaarde: {
    melodie: winterMelodie, slag: winterSlag, toon: [[0, 783.99]],
    maten: [0.25, 2.331, 4.41, 6.488, 8.566, 10.646, 12.725, 14.805, 16.884, 18.961, 21.039, 23.117, 25.194, 27.271, 29.348, 31.425, 33.503, 35.58, 37.655, 39.731, 41.808, 43.883, 45.957, 48.03, 50.103, 52.176, 54.25, 56.324, 58.398, 60.471, 62.543, 64.615, 66.688, 68.759, 70.821, 72.887, 74.961, 77.034, 79.105, 81.175, 83.255],
  },
};
