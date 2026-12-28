import { MeshBasicMaterial, Vector3, type InstancedBufferGeometry, type Mesh, type ShaderMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { bouwRand } from '../src/beeld/rand';

const stukken = bouwRand(() => new MeshBasicMaterial() as unknown as ShaderMaterial), oog = (x: number, y: number, h: number) => new Vector3(x, h, -y);
/** Alle rijtjes als oost, noord, straal en hoogte. */
const rijen = (m: Mesh[]) => m.flatMap(s => { const g = s.geometry as InstancedBufferGeometry, p = g.getAttribute('aPlek').array, q = g.getAttribute('aMaat')?.array; return q ? Array.from({ length: p.length / 4 }, (_, i) => ({ x: p[i * 4], y: -p[i * 4 + 1], l: p[i * 4 + 2], w: p[i * 4 + 3], d: q[i * 4 + 2], h: q[i * 4] + q[i * 4 + 1] })) : []; });

/** Alle bomen: oost, noord en straal. */
const bomen = (m: Mesh[]) => m.flatMap(s => { const g = s.geometry as InstancedBufferGeometry, p = g.getAttribute('aPlek').array; return g.getAttribute('aMaat') ? [] : Array.from({ length: p.length / 4 }, (_, i) => ({ x: p[i * 4], y: -p[i * 4 + 1], r: p[i * 4 + 2] })); });

describe('de verte', () => {
  it('de Kleiweg kijkt niet uit op een lege vlakte: achter de singel staan huizen en bomen, met alleen de weg ertussen', () => {
    for (const p of [oog(-4.7, 300.5, 4.2), oog(-1.5, 231.8, 2.6), oog(-6, 262, 2.6)]) {
      const zien = stukken.filter(m => m.userData.laag?.(p)), leeg: number[] = []; expect(zien.length).toBe(stukken.length); const blok = rijen(zien);
      const vakken = blok.filter(b => b.h > p.y + 0.5).map(b => { const c = Math.cos(b.w), s = Math.sin(b.w), a = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = (i * b.l) / 2, v = (j * b.d) / 2; return Math.atan2(b.x + c * u - s * v - p.x, b.y - (s * u + c * v) + p.z) * 180 / Math.PI; }); return b.y > 430 ? [Math.min(...a), Math.max(...a)] : [0, 0]; });
      for (const b of bomen(zien)) if (b.y > 430 && b.r * 2.2 > p.y + 0.5) { const a = Math.atan2(b.x - p.x, b.y + p.z) * 180 / Math.PI, w = b.r / Math.hypot(b.x - p.x, b.y + p.z) * 57; vakken.push([a - w, a + w]); }
      for (let a = -10; a <= -2; a += 0.25) if (!vakken.some(([x, y]) => x <= a && a <= y)) leeg.push(a); expect(leeg.length * 0.25, `open bij ${leeg}`).toBeLessThanOrEqual(1.25); // alleen de Vredebest zelf loopt door tot de horizon
    }
  });
  it('laag tussen de huizen elders in de stad blijft de verte weg', () => { for (const p of [oog(42, 12, 3), oog(-200, 200, 3), oog(100, 300, 3)]) expect(stukken.some(m => m.userData.laag?.(p))).toBe(false); });
  it('geen verzonnen rijtjes tussen de echte panden van de stationsbuurt', () => { const eigen = rijen(stukken.slice(-2)), rest = rijen(stukken.slice(0, -2)); expect(eigen.length).toBeGreaterThan(180); expect(rest.some(b => Math.abs(b.x) < 200 && b.y > 440 && b.y < 760)).toBe(false); expect(Math.max(...eigen.map(b => b.h))).toBeLessThan(45); });
});
