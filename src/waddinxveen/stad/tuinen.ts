// De achtertuinen aan de sloot achter de Brugweg: heggen en schuttingen op de echte kavelgrenzen. Waar ze staan kiest tools/waddinxveen/leven.py; de moestuinen, kasjes, vlonders en droogmolens ertussen staan in spullen.ts.
import type { Bouwer, Kleur } from '../../stad/bouwer';
import tuin from './data/tuinen.json';
import { BEUK, BUXUS, heglijn } from './groen';

type P = [number, number, number];
const LIGUSTER: Kleur = [84, 108, 52], PLANK: Kleur[] = [[134, 104, 78], [120, 96, 76], [146, 118, 90]];
/** Een schutting van planken tussen palen, om de 1,8 meter. */
function schutting(k: Bouwer, a: [number, number], b: [number, number], h: number, nr: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.8)), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], op = (s: number, y: number, z: number): P => [a[0] + u[0] * s - u[1] * z, y, a[1] + u[1] * s + u[0] * z], K = PLANK[nr % 3];
  for (let i = 0; i < n; i++) { const s0 = (i / n) * l, s1 = ((i + 1) / n) * l; for (let j = 0; j < 3; j++) { const t = 0.88 + 0.09 * ((i * 3 + j * 5 + nr) % 4), y0 = 0.06 + (j * (h - 0.1)) / 3, y1 = y0 + (h - 0.1) / 3 - 0.02; k.verf([K[0] * t, K[1] * t, K[2] * t]).vlak(op(s0, y0, 0.02), op(s1, y0, 0.02), op(s1, y1, 0.02), op(s0, y1, 0.02)).vlak(op(s1, y0, -0.02), op(s0, y0, -0.02), op(s0, y1, -0.02), op(s1, y1, -0.02)); } }
  k.verf([K[0] * 0.8, K[1] * 0.8, K[2] * 0.8]); for (let i = 0; i <= n; i++) k.staaf(op((i / n) * l, 0, 0), op((i / n) * l, h + 0.05, 0), 0.05, 4);
}
export function tuinen(k: Bouwer) {
  k.zet(); tuin.heg.forEach(([x0, y0, x1, y1, h, soort], i) => { const a: [number, number] = [x0 / 40, -y0 / 40], b: [number, number] = [x1 / 40, -y1 / 40]; if (soort === 2) schutting(k, a, b, h / 40, i); else heglijn(k, a, b, h / 40, soort === 3 ? 0.42 : 0.62, soort === 1 ? BEUK : (i >> 2) % 3 ? BUXUS : LIGUSTER); }); k.zet();
}
