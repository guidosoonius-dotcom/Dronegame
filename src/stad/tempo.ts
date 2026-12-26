// In de bibliotheek van de Chocoladefabriek vliegt je toestel vanzelf rustiger, en op weg naar de deur remt het al af.
import { DEUREN, terug, waar } from './bieb';

/** Hoe hard je hier mag, als deel van gewoon. x en y op de kaart, h de hoogte. Een stad zonder zulke plekken heeft hier niets staan. */
export const tempo: ((x: number, y: number, h: number) => number) | undefined = (x, y, h) => {
  if (Math.abs(x - 460) > 45 || Math.abs(y - 70) > 60) return 1; const [u, v] = terug(x, y); if (waar(x, y, h) > 0) return 0.6; if (v > 57 && v < 63.5 && u > 0 && u < DEUREN.u1 + 2 && h > 8.6 && h < 12.8) return 0.62;
  const ver = u < 0 && h < 6 && Math.abs(v - 49.75) < 5 ? -u : u < 1 && v > 50 && v < 68 && h > 8 && h < 14 ? 1 - u : 99; return ver > 11 ? 1 : 0.6 + 0.4 * Math.max(0, ver / 11);
};
