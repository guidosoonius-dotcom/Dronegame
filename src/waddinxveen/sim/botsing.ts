// Dezelfde botsingen als in Gouda, met erbij wat in Waddinxveen beweegt: het brugdek, de contragewichten, het schip en de treinen. En de grond ligt er niet overal even hoog.
import { Vector3 } from 'three';
import { maakOmgeving as gewoon } from '../../sim/botsing';
import type { Omgeving } from '../../sim/vlucht';
import { dozen, type Doos } from '../stad/hef';
import { hoogteBij } from '../stad/laagte';
import { treinDozen } from '../stad/trein';

const klem = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), weg = new Vector3();
/** Afstand tot een blok; `uit` krijgt de richting van het blok naar het punt. Binnen in het blok is de afstand nul. */
export function totDoos(d: Doos, p: Vector3, uit: Vector3, ver: number): number {
  const dx = p.x - d.x, dz = p.z - d.z, u = dx * d.c - dz * d.s, z = dx * d.s + dz * d.c, h = p.y - d.y, a = u - klem(u, d.lo[0], d.hi[0]); if (a > ver || a < -ver) return ver;
  const b = h - klem(h, d.lo[1], d.hi[1]), c = z - klem(z, d.lo[2], d.hi[2]), l = Math.hypot(a, b, c); if (l >= ver) return ver; if (l < 1e-5) { uit.set(0, h > (d.lo[1] + d.hi[1]) / 2 ? 1 : -1, 0); return 0; } uit.set((a * d.c + c * d.s) / l, b / l, (-a * d.s + c * d.c) / l); return l;
}
/** Hoe ver je vanuit p in deze richting kunt kijken voordat dit blok ervoor zit. */
export function langsDoos(d: Doos, p: Vector3, r: Vector3, max: number): number {
  const dx = p.x - d.x, dz = p.z - d.z, o = [dx * d.c - dz * d.s, p.y - d.y, dx * d.s + dz * d.c], v = [r.x * d.c - r.z * d.s, r.y, r.x * d.s + r.z * d.c]; let in_ = 0, uit = max;
  for (let i = 0; i < 3; i++) { if (Math.abs(v[i]) < 1e-9) { if (o[i] < d.lo[i] || o[i] > d.hi[i]) return max; continue; } const a = (d.lo[i] - o[i]) / v[i], b = (d.hi[i] - o[i]) / v[i]; in_ = Math.max(in_, Math.min(a, b)); uit = Math.min(uit, Math.max(a, b)); if (in_ > uit) return max; } return in_;
}
export const maakOmgeving: typeof gewoon = (bots, los, welk) => {
  const vast: Omgeving = gewoon(bots, los, welk);
  return { ...vast, grond: p => hoogteBij(p.x, -p.z, p.y),
    afstand(p, uit) { let r = vast.afstand(p, uit); if (Math.abs(p.x - 200) < 130) for (const d of dozen()) { const l = totDoos(d, p, weg, r); if (l < r) { r = l; uit.copy(weg); } } for (const d of treinDozen(p.x, -p.z)) { const l = totDoos(d, p, weg, r); if (l < r) { r = l; uit.copy(weg); } } return r; },
    kijk(p, richting, max) { let r = vast.kijk(p, richting, max); for (const d of dozen()) r = Math.min(r, langsDoos(d, p, richting, r)); for (const d of treinDozen(p.x, -p.z)) r = Math.min(r, langsDoos(d, p, richting, r)); return r; },
  };
};
