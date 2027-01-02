import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BANEN } from '../../src/route';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { toen as om } from './hulp';

const baan = BANEN[0], g = rondeLijn(hangLichtjes(om, baan), baan), p = new Vector3(), q = new Vector3(), weg = new Vector3();
/** In de Waag staan de deuren open, en daar is het krap. */
const waag = (x: number, y: number) => Math.hypot(x - 69, y - 93.5) < 10;

describe('de lijn door 1670', () => {
  it('is gesloten en loopt nergens te krap', () => {
    expect(BANEN).toHaveLength(1); expect(g.op(0, p).distanceTo(baan.start.pos)).toBeLessThan(0.01); expect(g.op(g.lengte, p).distanceTo(baan.start.pos)).toBeLessThan(0.01);
    const krap: string[] = []; for (let s = 0; s < g.lengte; s += 0.5) { const d = om.afstand(g.op(s, p), weg), eis = waag(p.x, -p.z) ? 0.85 : 1.3; if (d <= eis) krap.push(`${s} m bij ${p.x.toFixed(1)}, ${(-p.z).toFixed(1)}, ${p.y.toFixed(1)}: ${d.toFixed(2)}`); } expect(krap).toEqual([]);
  });
  it('is overal te vliegen', () => { for (let s = 0; s < g.lengte; s += 4) { g.op(s, p); g.op(s + 4, q); expect(Math.abs(q.y - p.y) / Math.hypot(q.x - p.x, q.z - p.z), `op ${s} m`).toBeLessThan(0.62); } });
  it('noemt alle plekken op volgorde en eindigt bij je piloot', () => { expect(g.haltes.map(h => h.naam)).toEqual(baan.haltes.map(h => h.naam)); expect(baan.haltes.at(-1)!.naam).toBe('Je piloot'); });
});
