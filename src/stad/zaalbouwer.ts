// Dezelfde bouwkit (bouwer.ts), maar voor heel grote vormen. Hij schrijft meteen in vaste stukken geheugen, op een halve centimeter nauwkeurig, en levert het op in vakken: dan hoeft alleen getekend te worden wat in beeld kan zijn.
import { Box3, BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import { Bouwer, type Kleur } from './bouwer';

type P = [number, number, number];
/** Zoveel stapjes gaan er in een meter. Wie dit tekent moet er weer door delen. */
export const STAP = 1 / 256;
const V = new Float64Array(9), W = new Float64Array(9);

export class Zaalbouwer extends Bouwer {
  private n = 0; private plek = new Int16Array(720000); private naar = new Int8Array(720000); private tint = new Uint8Array(720000);
  override get driehoeken() { return this.n / 3; }

  override drie(p: P, q: P, r: P, normaal?: P[], kleuren?: Kleur[]) {
    const e = this.m.elements, D = [p, q, r]; for (let i = 0; i < 3; i++) { const [x, y, z] = D[i]; V[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; V[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; V[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
    if (normaal) for (let i = 0; i < 3; i++) { const [x, y, z] = normaal[i], a = e[0] * x + e[4] * y + e[8] * z, b = e[1] * x + e[5] * y + e[9] * z, c = e[2] * x + e[6] * y + e[10] * z, l = Math.sqrt(a * a + b * b + c * c) || 1; W[i * 3] = a / l; W[i * 3 + 1] = b / l; W[i * 3 + 2] = c / l; }
    else { const ax = V[3] - V[0], ay = V[4] - V[1], az = V[5] - V[2], bx = V[6] - V[0], by = V[7] - V[1], bz = V[8] - V[2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.sqrt(x * x + y * y + z * z); if (l < 1e-6) return this; for (let i = 0; i < 9; i += 3) { W[i] = x / l; W[i + 1] = y / l; W[i + 2] = z / l; } }
    if ((this.n + 3) * 4 > this.plek.length) { const meer = <T extends Int16Array | Int8Array | Uint8Array>(a: T, b: T) => { b.set(a); return b; }, m = this.plek.length * 2; this.plek = meer(this.plek, new Int16Array(m)); this.naar = meer(this.naar, new Int8Array(m)); this.tint = meer(this.tint, new Uint8Array(m)); }
    for (let i = 0; i < 3; i++, this.n++) { const o = this.n * 4, k = kleuren ? kleuren[i] : this.kleur; for (let j = 0; j < 3; j++) { this.plek[o + j] = Math.round(V[i * 3 + j] / STAP); this.naar[o + j] = Math.round(W[i * 3 + j] * 127); this.tint[o + j] = k[j]; } this.tint[o + 3] = this.mat; }
    return this;
  }

  /** Alles in vakken van `maat` bij `maat` meter over de grond. De vakken delen hun geheugen. */
  vakken(maat = 16): BufferGeometry[] {
    const m = this.n / 3, P = this.plek, vak = new Int32Array(m), tel = new Map<number, number>();
    for (let i = 0; i < m; i++) { const o = i * 12, x = (P[o] + P[o + 4] + P[o + 8]) / 3 * STAP, z = (P[o + 2] + P[o + 6] + P[o + 10]) / 3 * STAP, k = Math.floor(x / maat) * 1000 + Math.floor(z / maat); vak[i] = k; tel.set(k, (tel.get(k) ?? 0) + 1); }
    const begin = new Map<number, number>(); let som = 0; for (const [k, n] of tel) { begin.set(k, som); som += n; }
    const loop = new Map(begin), p = new Int16Array(m * 12), n = new Int8Array(m * 12), t = new Uint8Array(m * 12), dozen = new Map<number, Box3>(), h = new Vector3(); for (const k of tel.keys()) dozen.set(k, new Box3());
    for (let i = 0; i < m; i++) { const k = vak[i], j = loop.get(k)!, a = i * 12, b = j * 12; loop.set(k, j + 1); for (let q = 0; q < 12; q++) { p[b + q] = P[a + q]; n[b + q] = this.naar[a + q]; t[b + q] = this.tint[a + q]; } const d = dozen.get(k)!; for (let q = 0; q < 12; q += 4) d.expandByPoint(h.set(P[a + q], P[a + q + 1], P[a + q + 2])); }
    const A = new BufferAttribute(p, 4), B = new BufferAttribute(n, 4, true), D = new BufferAttribute(t, 4, true); this.plek = new Int16Array(0); this.naar = new Int8Array(0); this.tint = new Uint8Array(0); this.n = 0;
    return [...tel].map(([k, aantal]) => { const g = new BufferGeometry(); g.setAttribute('position', A); g.setAttribute('normal', B); g.setAttribute('aKleur', D); g.setDrawRange(begin.get(k)! * 3, aantal * 3); g.boundingBox = dozen.get(k)!; g.boundingSphere = g.boundingBox.getBoundingSphere(new Sphere()); return g; });
  }
}
