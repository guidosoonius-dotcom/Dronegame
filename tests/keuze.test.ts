import { describe, expect, it } from 'vitest';
import { kiesZichtbaar, type Blik } from '../src/beeld/keuze';

const blik: Blik = { x: 0, z: 0, vx: 0, vz: -1, breed: 1.8, marge: 5 }; // kijkt naar het noorden
const kies = (plekken: [number, number][], ver = 100, zacht = 0) => {
  const van = Float32Array.from(plekken.flatMap(([x, z], i) => [x, 0, z, i])), tint = new Float32Array(van.length).fill(1), p = new Float32Array(van.length), t = new Float32Array(van.length), n = kiesZichtbaar(van, tint, p, t, blik, ver, zacht);
  return { nrs: Array.from({ length: n }, (_, i) => p[i * 4 + 3]), maat: Array.from({ length: n }, (_, i) => t[i * 4 + 3]) };
};

describe('wat getekend wordt', () => {
  it('laat weg wat achter je of te ver weg is', () => expect(kies([[0, -20], [0, 20], [0, -120], [10, -40]]).nrs).toEqual([0, 3]));
  it('laat weg wat ver naast het beeld ligt', () => expect(kies([[30, -20], [90, -20], [-90, -20], [-30, -20]]).nrs).toEqual([0, 3]));
  it('houdt een marge voor schaduwen van vlak achter je', () => expect(kies([[0, 4], [0, 6]]).nrs).toEqual([0]));
  it('krimpt in de laatste meters', () => { const { maat } = kies([[0, -50], [0, -95]], 100, 10); expect(maat[0]).toBe(1); expect(maat[1]).toBeCloseTo(0.5, 5); });
});
