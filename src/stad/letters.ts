// Letters en cijfers uit rechte strepen, voor opschriften, jaartalankers en geschilderde muurreclames.
import type { Bouwer } from './bouwer';

type Streep = [number, number, number, number];
const pad = (...p: number[]): Streep[] => Array.from({ length: p.length / 2 - 1 }, (_, i) => [p[i * 2], p[i * 2 + 1], p[i * 2 + 2], p[i * 2 + 3]]);
const TEKEN: Record<string, Streep[]> = {
  A: [...pad(0, 0, 0.35, 1, 0.7, 0), [0.15, 0.36, 0.55, 0.36]], B: pad(0, 0, 0, 1, 0.44, 0.9, 0.44, 0.62, 0, 0.52, 0.52, 0.42, 0.52, 0.1, 0, 0), C: pad(0.6, 0.84, 0.32, 1, 0, 0.7, 0, 0.3, 0.32, 0, 0.6, 0.16), D: pad(0, 0, 0, 1, 0.45, 0.88, 0.62, 0.5, 0.45, 0.12, 0, 0),
  E: [...pad(0.5, 0, 0, 0, 0, 1, 0.5, 1), [0, 0.5, 0.42, 0.5]], F: [...pad(0, 0, 0, 1, 0.5, 1), [0, 0.5, 0.42, 0.5]], G: pad(0.62, 0.84, 0.32, 1, 0, 0.7, 0, 0.3, 0.32, 0, 0.62, 0.16, 0.62, 0.46, 0.36, 0.46), H: [[0, 0, 0, 1], [0.6, 0, 0.6, 1], [0, 0.5, 0.6, 0.5]], I: [[0, 0, 0, 1]], J: pad(0.4, 1, 0.4, 0.2, 0.2, 0, 0, 0.14),
  K: [[0, 0, 0, 1], ...pad(0.56, 1, 0, 0.42), [0.2, 0.6, 0.58, 0]], L: pad(0, 1, 0, 0, 0.5, 0), M: pad(0, 0, 0, 1, 0.4, 0.35, 0.8, 1, 0.8, 0), N: pad(0, 0, 0, 1, 0.6, 0, 0.6, 1), O: pad(0.33, 0, 0, 0.3, 0, 0.7, 0.33, 1, 0.66, 0.7, 0.66, 0.3, 0.33, 0), Q: [...pad(0.33, 0, 0, 0.3, 0, 0.7, 0.33, 1, 0.66, 0.7, 0.66, 0.3, 0.33, 0), [0.38, 0.26, 0.7, -0.1]], 'Ɔ': pad(0, 0.84, 0.28, 1, 0.6, 0.7, 0.6, 0.3, 0.28, 0, 0, 0.16), P: pad(0, 0, 0, 1, 0.5, 0.88, 0.5, 0.58, 0, 0.46), R: [...pad(0, 0, 0, 1, 0.5, 0.88, 0.5, 0.6, 0, 0.48), [0.18, 0.5, 0.56, 0]],
  S: pad(0.54, 0.86, 0.28, 1, 0.02, 0.8, 0.1, 0.58, 0.48, 0.42, 0.54, 0.18, 0.28, 0, 0, 0.14), T: [[0.3, 0, 0.3, 1], [0, 1, 0.6, 1]], U: pad(0, 1, 0.02, 0.2, 0.3, 0, 0.58, 0.2, 0.6, 1), V: pad(0, 1, 0.33, 0, 0.66, 1), W: pad(0, 1, 0.22, 0, 0.45, 0.7, 0.68, 0, 0.9, 1), Z: pad(0, 1, 0.6, 1, 0, 0, 0.6, 0),
  Y: [...pad(0, 1, 0.3, 0.46, 0.6, 1), [0.3, 0.46, 0.3, 0]], X: [[0, 0, 0.6, 1], [0, 1, 0.6, 0]], '.': [[0.05, 0, 0.05, 0.09]], ',': [[0.09, 0.08, 0.02, -0.16]], '?': [...pad(0, 0.8, 0.26, 1, 0.52, 0.76, 0.26, 0.5, 0.26, 0.28), [0.26, 0, 0.26, 0.09]],
  0: pad(0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.6, 0.7, 0.6, 0.3, 0.3, 0), 1: pad(0, 0.78, 0.2, 1, 0.2, 0), 2: pad(0, 0.8, 0.28, 1, 0.54, 0.74, 0, 0, 0.56, 0), 3: pad(0, 0.9, 0.3, 1, 0.52, 0.76, 0.22, 0.54, 0.54, 0.26, 0.28, 0, 0, 0.1), 4: pad(0.42, 0, 0.42, 1, 0, 0.32, 0.6, 0.32), 5: pad(0.5, 1, 0.06, 1, 0.02, 0.56, 0.32, 0.62, 0.54, 0.34, 0.3, 0, 0, 0.1), 6: pad(0.48, 1, 0.06, 0.5, 0.04, 0.2, 0.3, 0, 0.54, 0.2, 0.5, 0.46, 0.08, 0.46), 7: pad(0, 1, 0.56, 1, 0.18, 0), 8: pad(0.28, 0.54, 0.04, 0.78, 0.28, 1, 0.52, 0.78, 0.28, 0.54, 0, 0.26, 0.28, 0, 0.56, 0.26, 0.28, 0.54), 9: pad(0.08, 0, 0.5, 0.5, 0.52, 0.8, 0.28, 1, 0.02, 0.8, 0.06, 0.54, 0.48, 0.54),
};
const breed = (l: string) => Math.max(...TEKEN[l].map(q => Math.max(q[0], q[2])));
export const tekstBreed = (s: string, h: number, spatie = 0.32) => [...s].reduce((b, l) => b + (l === ' ' ? 0.5 : breed(l) + spatie) * h, -spatie * h);
/** De strepen van een opschrift van `h` hoog, elk van (x0, y0) naar (x1, y1), met de linkeronderhoek op nul. */
export function strepen(s: string, h: number, spatie = 0.32): Streep[] { const uit: Streep[] = []; let x = 0; for (const l of s) { if (l === ' ') { x += 0.5 * h; continue; } for (const [a, b, c, e] of TEKEN[l]) uit.push([x + a * h, b * h, x + c * h, e * h]); x += (breed(l) + spatie) * h; } return uit; }
/** Schrijft `s` rond cx, onderkant op y, in het vlak z. */
export function tekst(k: Bouwer, s: string, cx: number, y: number, z: number, h: number, spatie = 0.32, dik = 0.095) {
  let x = cx - tekstBreed(s, h, spatie) / 2; const d = h * dik;
  for (const l of s) {
    if (l === ' ') { x += 0.5 * h; continue; }
    for (const [a, b, c, e] of TEKEN[l]) { const X0 = x + a * h, Y0 = y + b * h, X1 = x + c * h, Y1 = y + e * h, L = Math.hypot(X1 - X0, Y1 - Y0), ux = ((X1 - X0) / L) * d, uy = ((Y1 - Y0) / L) * d; k.vlak([X0 - ux * 0.7 + uy, Y0 - uy * 0.7 - ux, z], [X1 + ux * 0.7 + uy, Y1 + uy * 0.7 - ux, z], [X1 + ux * 0.7 - uy, Y1 + uy * 0.7 + ux, z], [X0 - ux * 0.7 - uy, Y0 - uy * 0.7 + ux, z]); }
    x += (breed(l) + spatie) * h;
  }
}
