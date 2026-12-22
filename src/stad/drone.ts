// Het toestel zelf, zoals je het in de herhaling en als geest in de race ziet. Neus naar -z, net als de vlucht.
import { Bouwer, MAT, type Kleur } from './bouwer';

export function bouwDrone(kleur: Kleur) {
  const b = new Bouwer(), carbon: Kleur = [30, 32, 38];
  b.verf(carbon, MAT.glans).blok(-0.055, -0.02, -0.13, 0.055, 0.03, 0.13).verf(kleur).blok(-0.042, 0.03, -0.09, 0.042, 0.075, 0.08).verf([20, 20, 24], MAT.glans).blok(-0.03, 0.005, -0.18, 0.03, 0.06, -0.11).verf([90, 170, 230], MAT.ruit).staaf([0, 0.035, -0.185], [0, 0.035, -0.2], 0.022, 8);
  b.verf([255, 90, 60], MAT.lamp).blok(-0.02, 0.0, 0.13, 0.02, 0.02, 0.14);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    b.verf(carbon, MAT.glans).staaf([x * 0.04, 0.005, z * 0.09], [x * 0.16, 0.012, z * 0.17], 0.013, 4).ring(x * 0.16, z * 0.17, 0.022, 0.02, 0.0, 0.05, 8);
    b.verf(kleur).ring(x * 0.16, z * 0.17, 0.105, 0.105, 0.028, 0.044, 16).ring(x * 0.16, z * 0.17, 0.098, 0.098, 0.044, 0.028, 16); // beschermring
    b.verf([210, 214, 222], MAT.doek); for (const h of [0.3, 2.4, 4.5]) { const c = Math.cos(h + x), s = Math.sin(h + x), X = x * 0.16, Z = z * 0.17; b.vlak([X, 0.054, Z], [X + c * 0.092 - s * 0.012, 0.056, Z + s * 0.092 + c * 0.012], [X + c * 0.092 + s * 0.012, 0.052, Z + s * 0.092 - c * 0.012]); }
  }
  return b.bouw();
}
