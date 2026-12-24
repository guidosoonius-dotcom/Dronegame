// De nagebootste vliegers boven Gouda.
import { BANEN } from '../src/route';
import { tuning } from '../src/tuning';
import { gouda } from './hulp';
import { maakVlieger, type Aard } from './vlieger';

export { AARD, type Aard } from './vlieger';
export const vlieg = maakVlieger(gouda, BANEN);
/** Aandeel testers dat binnen drie pogingen de proef haalt, en de gemiddelde tijd per poging. */
export function toets(aard: Aard, testers = 40) {
  let gehaald = 0, eerste = 0, som = 0, n = 0;
  for (let k = 0; k < testers; k++) for (let p = 0; p < tuning.proef.pogingen; p++) {
    const v = vlieg(aard, k * 97 + p * 13 + 1); som += v.tijd; n++;
    if (v.tijd >= tuning.proef.doel && v.lichtjes >= tuning.proef.lichtjes) { gehaald++; if (p === 0) eerste++; break; }
  }
  return { binnenDrie: gehaald / testers, meteen: eerste / testers, gemiddeld: som / n };
}
