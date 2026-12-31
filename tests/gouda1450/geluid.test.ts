import { describe, expect, it } from 'vitest';
import { hoort, stemmen, VOERMAN } from '../../src/gouda1450/geluid';
import { BANEN } from '../../src/gouda1450/route';
import { dobbel } from '../../src/gouda1450/stad/hout';

describe('het geluid van 1450', () => {
  it('hoort bij de plek waar je vliegt', () => {
    const p = BANEN[0].lijn.getSpacedPoints(400), wanneer = (b: Parameters<typeof hoort>[0]) => p.flatMap((q, i) => (hoort(b, q) > 0.08 ? [i / 400] : []));
    for (const b of ['markt', 'bouw', 'klok', 'rad', 'meeuw', 'gans', 'paard', 'water'] as const) expect(wanneer(b).length, b).toBeGreaterThan(4);
    expect(Math.min(...wanneer('meeuw'))).toBeLessThan(0.3); expect(Math.min(...wanneer('markt'))).toBeGreaterThan(0.55); expect(Math.min(...wanneer('klok'))).toBeLessThan(Math.min(...wanneer('markt'))); expect(hoort('water', { x: 40, y: 9, z: 0 })).toBe(0); expect(Math.hypot(VOERMAN[0] - 162, VOERMAN[1] - 513)).toBeLessThan(6);
  });
  it('laat de markt roezemoezen zonder tikken of kraken', () => {
    const q = stemmen(16000, 7, 9, dobbel(3)); let top = 0, kracht = 0, sprong = 0; q.forEach((v, i) => { top = Math.max(top, Math.abs(v)); kracht += v * v; if (i) sprong = Math.max(sprong, Math.abs(v - q[i - 1])); });
    expect(top).toBeGreaterThan(0.5); expect(top).toBeLessThanOrEqual(1); expect(Math.sqrt(kracht / q.length)).toBeGreaterThan(0.08); expect(Math.abs(q[0] - q[q.length - 1])).toBeLessThan(0.3); expect(sprong).toBeLessThan(0.9);
    const stuk = 1600; for (let i = 0; i + stuk < q.length; i += stuk) { let s = 0; for (let j = 0; j < stuk; j++) s += q[i + j] ** 2; expect(Math.sqrt(s / stuk), `na ${i / 16000} s`).toBeGreaterThan(0.02); }
  });
});
