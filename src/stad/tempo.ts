// In de bibliotheek van de Chocoladefabriek en in de Sint-Janskerk vliegt je toestel vanzelf rustiger, en vlak voor de deur remt het al af.
import { DEUREN, terug, waar } from './bieb';
import { POORT, terug as kerk, TOREN, waar as inKerk } from './sintjan';

/** In de kerk, recht voor het portaal en vlak na de poort onder de toren. Buiten is die strook smal en laag, zodat wie er op een andere route langskomt er niets van merkt. */
function kerktempo(x: number, y: number, h: number): number {
  const [u, v] = kerk(x, y); if (inKerk(x, y, h)) return 0.6; if (h > 3.6 || u > 0) return 1;
  const poort = u > -5.5 && Math.abs(v - POORT.v) < 2 ? 0.6 + 0.4 * Math.max(0, (POORT.buiten - u) / 5) : 1, toren = u < TOREN.buiten + 0.1 && u > -7 && Math.abs(v) < 1.8 ? 0.6 : 1; return Math.min(poort, toren);
}

/** Hoe hard je hier mag, als deel van gewoon. x en y op de kaart, h de hoogte. Een stad zonder zulke plekken heeft hier niets staan. */
export const tempo: ((x: number, y: number, h: number) => number) | undefined = (x, y, h) => {
  if (x < 180) return Math.abs(x - 108) < 72 && Math.abs(y + 82) < 34 ? kerktempo(x, y, h) : 1; if (Math.abs(x - 460) > 45 || Math.abs(y - 70) > 60) return 1; const [u, v] = terug(x, y); if (waar(x, y, h) > 0) return 0.6; if (v > 57 && v < 63.5 && u > 0 && u < DEUREN.u1 + 2 && h > 8.6 && h < 12.8) return 0.62;
  const ver = u < 0 && h < 6 && Math.abs(v - 49.75) < 5 ? -u : u < 1 && v > 50 && v < 68 && h > 8 && h < 14 ? 1 - u : 99; return ver > 11 ? 1 : 0.6 + 0.4 * Math.max(0, ver / 11);
};
