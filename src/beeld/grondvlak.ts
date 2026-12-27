// Het grote vlakke stuk waar de stad op staat, en het water eronder. Ligt een deel van de stad lager dan de straat (stad/laagte.ts), dan zit daar een gat in; de grond die erin hoort, bouwt de stad zelf.
import { BufferAttribute, BufferGeometry, PlaneGeometry, ShapeUtils, Vector2 } from 'three';
import { KAART } from '../kaart';
import { laagte } from '../stad/laagte';

const N = 24;
/** Een vierkant van `maat` meter om het midden van de kaart, in 24 bij 24 vakken. */
export function grondvlak(maat: number): BufferGeometry {
  if (!laagte) return new PlaneGeometry(maat, maat, N, N).rotateX(-Math.PI / 2); const s = maat / N, h = maat / 2, mx = KAART.x + KAART.maat / 2, my = KAART.y + KAART.maat / 2;
  const gat = laagte.rand.map(([x, y]) => new Vector2(x - mx, my - y)), vak = (as: 'x' | 'y', f: typeof Math.min, erbij: number) => Math.floor((f(...gat.map(p => p[as])) + h) / s) + erbij, [i0, i1, j0, j1] = [vak('x', Math.min, 0), vak('x', Math.max, 1), vak('y', Math.min, 0), vak('y', Math.max, 1)];
  const punten: number[] = Array.from({ length: (N + 1) ** 2 }, (_, k) => [(k % (N + 1)) * s - h, 0, Math.floor(k / (N + 1)) * s - h]).flat(), nr = (i: number, j: number) => j * (N + 1) + i, ix: number[] = []; // van west naar oost, en van noord naar zuid
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (i < i0 || i >= i1 || j < j0 || j >= j1) ix.push(nr(i, j), nr(i, j + 1), nr(i + 1, j + 1), nr(i, j), nr(i + 1, j + 1), nr(i + 1, j));
  // de vakken rond het gat worden één blok, met al hun hoekpunten op de rand: zo sluit het zonder naad op de buren aan
  const om: number[] = []; for (let i = i0; i < i1; i++) om.push(nr(i, j0)); for (let j = j0; j < j1; j++) om.push(nr(i1, j)); for (let i = i1; i > i0; i--) om.push(nr(i, j1)); for (let j = j1; j > j0; j--) om.push(nr(i0, j));
  const alle = [...om, ...gat.map((p, k) => { punten.push(p.x, 0, p.y); return (N + 1) ** 2 + k; })], P = (k: number) => [punten[k * 3], punten[k * 3 + 2]];
  for (const d of ShapeUtils.triangulateShape(om.map(k => new Vector2(...P(k))), [gat])) { const [a, b, c] = d.map(k => alle[k]), [A, B, C] = [P(a), P(b), P(c)], boven = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0; ix.push(a, ...(boven ? [b, c] : [c, b])); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(punten), 3)); g.setIndex(new BufferAttribute(new Uint16Array(ix), 1)); return g;
}
