import { describe, expect, it } from 'vitest';
import { BANEN, KORT } from '../src/route';
import { vorm } from '../src/scherm/tegels';

describe('de tegels waarmee je een route kiest', () => {
  it.each(BANEN.map(b => [b.id, b] as const))('%s: de vorm past op de tegel en vult hem in de breedte of in de hoogte', (_, b) => {
    const p = vorm(b), x = p.map(q => q[0]), y = p.map(q => q[1]), [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
    expect(x0).toBeGreaterThan(2.9); expect(x1).toBeLessThan(41.1); expect(y0).toBeGreaterThan(2.9); expect(y1).toBeLessThan(27.1); expect(Math.max((x1 - x0) / 38, (y1 - y0) / 24)).toBeCloseTo(1, 5);
  });
  it('het bolletje staat op de start, en het noorden is boven', () => {
    for (const b of BANEN) { const p = vorm(b), l = b.lijn.getSpacedPoints(80), noord = l.reduce((a, q, i) => (q.z < l[a].z ? i : a), 0); expect(p.reduce((a, q, i) => (q[1] < p[a][1] ? i : a), 0)).toBe(noord); expect(l[0].distanceTo(b.start.pos)).toBeLessThan(1); }
  });
  it('elke route heeft een eigen vorm en een korte naam', () => {
    expect(new Set(BANEN.map(b => vorm(b).map(q => q.map(Math.round).join()).join(' '))).size).toBe(BANEN.length); for (const b of BANEN) { expect(KORT[b.id].length).toBeGreaterThan(2); expect(KORT[b.id].length).toBeLessThan(11); }
  });
});
