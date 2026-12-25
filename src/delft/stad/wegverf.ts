// Wat er op straat geschilderd staat: de stopstrepen bij de verkeerslichten, haaientanden waar je voorrang geeft, en de blokken van de oversteek aan de voet van de brug.
import type { Bouwer, Kleur } from '../../stad/bouwer';
import { op } from '../../stad/rijden';
import { dek } from './brug';
import { BANEN, dichtst, KRUISEN } from './kruisen';
import { WEG } from './steen';

const VERF: Kleur = [226, 226, 220];
/** De oversteek voor wie loopt of fietst, van stoep naar stoep over beide rijbanen. */
const OVERSTEEK: [number, number][] = [[49, -127], [54.5, -136.6], [61.6, -146]];

export function wegverf(b: Bouwer) {
  const was = b.zweeft; b.zweeft = true; b.zet().verf(VERF, WEG); const vlak = (x: number, y: number, rx: number, ry: number, ...l: [langs: number, rechts: number][]) => b.vlak(...l.map(([a, r]): [number, number, number] => { const X = x + rx * a + ry * r, Y = y + ry * a - rx * r; return [X, (dek(X, Y) ?? 0) + 0.024, -Y]; })); // langs de rijrichting en naar rechts
  for (const { stop, voorrang } of KRUISEN) for (const [l, X, Y] of stop) {
    const c = BANEN[l], s = dichtst(c, X, Y), x0 = op(c, c.x, s - 1), z0 = op(c, c.z, s - 1), x1 = op(c, c.x, s + 1), z1 = op(c, c.z, s + 1), n = Math.hypot(x1 - x0, z1 - z0), rx = (x1 - x0) / n, ry = -(z1 - z0) / n; if (Math.max(Math.abs(X), Math.abs(Y)) > 446) continue;
    if (voorrang) for (let i = 0; i < 5; i++) { const r = -1.3 + i * 0.6; vlak(X, Y, rx, ry, [0.9, r], [0.9, r + 0.42], [0.3, r + 0.21]); } else vlak(X, Y, rx, ry, [0.1, -1.5], [0.1, 1.5], [0.42, 1.5], [0.42, -1.5]);
  }
  for (let i = 0; i < OVERSTEEK.length - 1; i++) { const [[x, y], [u, v]] = [OVERSTEEK[i], OVERSTEEK[i + 1]], L = Math.hypot(u - x, v - y), rx = (u - x) / L, ry = (v - y) / L; for (const r of [-2, 1.7]) for (let a = 0.2; a < L - 0.4; a += 0.95) vlak(x, y, rx, ry, [a, r], [a, r + 0.3], [a + 0.5, r + 0.3], [a + 0.5, r]); }
  b.zweeft = was;
}
