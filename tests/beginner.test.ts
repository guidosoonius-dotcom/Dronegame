// Bewaakt het vluchtgevoel: wordt tuning.ts zo aangepast dat nagebootste spelers het niet meer redden, dan valt deze test om.
import { expect, it } from 'vitest';
import { tuning } from '../src/tuning';
import { AARD, vlieg } from './beginner';

it('een handige speler haalt de proef in een keer', () => {
  for (let z = 1; z <= 10; z++) { const v = vlieg(AARD.handig, z); expect(v.tijd).toBe(20); expect(v.lichtjes).toBeGreaterThan(tuning.proef.lichtjes + 2); }
});
it('een beginner vliegt minstens 20 seconden zonder crash binnen drie pogingen, vier van de vijf keer', () => {
  const N = 45; let goed = 0; for (let k = 0; k < N; k++) if ([0, 1, 2].some(p => vlieg(AARD.beginner, k * 97 + p * 13 + 1).tijd >= 20)) goed++; // genoeg testers dat één pechvogel de uitslag niet bepaalt
  expect(goed / N).toBeGreaterThanOrEqual(0.8);
});
it('wie verdwaalt pakt geen lichtjes', () => { for (let z = 1; z <= 6; z++) expect(vlieg(AARD.verdwaald, z * 7).lichtjes).toBeLessThan(5); });
