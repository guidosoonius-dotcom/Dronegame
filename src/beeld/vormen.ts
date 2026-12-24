// Pakt de modellen uit die tools/amstelveen/inpakken.py heeft ingepakt: per getal alleen hoeveel de voorspelling ernaast zat.
import * as THREE from 'three';
/** `norm`: waar een punt naartoe wijst, vier bytes per punt. `bot`: twee botten en hoe zwaar het eerste telt. */
export interface Vorm { n: number; ix: Uint16Array; plek: Float32Array; norm: Int8Array; uv: Uint16Array; bot: Uint8Array | null }
const FIJN = 4095;

export class Pakket<K> {
  readonly kop: K; private readonly a: Uint8Array; private o: number;
  constructor(b: ArrayBuffer) { const n = new DataView(b).getUint32(0, true); this.a = new Uint8Array(b); this.kop = JSON.parse(new TextDecoder().decode(this.a.subarray(4, 4 + n))) as K; this.o = 4 + n; }
  /** Bytes, elk als verschil met het vorige. */
  private een(n: number, uit: Uint8Array, van: number, stap: number) { let v = 0; for (let i = 0; i < n; i++) uit[van + i * stap] = v = (v + this.a[this.o + i]) & 255; this.o += n; }
  /** `maat` bytes per punt, op blokjes van vier: dat leest de grafische chip het snelst. */
  bytes(n: number, maat: number): Uint8Array { const uit = new Uint8Array(n * 4); for (let j = 0; j < maat; j++) this.een(n, uit, j, 4); return uit; }
  private paar(n: number, i: number) { return this.a[this.o + i] | (this.a[this.o + n + i] << 8); }
  /** Hele getallen, elk als verschil met het vorige. */
  twee(n: number): Int32Array { const uit = new Int32Array(n); let v = 0; for (let i = 0; i < n; i++) { const z = this.paar(n, i); v += z & 1 ? -((z + 1) >> 1) : z >> 1; uit[i] = v; } this.o += 2 * n; return uit; }
  /** Hoekpunten, geteld vanaf het hoogste nummer tot nu toe; en per punt waar je hem verwacht: a + b - c, het midden van a en b, of nergens. */
  private hoeken(n: number, k: number): [Uint16Array, Int32Array] {
    const ix = new Uint16Array(k), voor = new Int32Array(n * 4), rand = new Map<number, number>(), sleutel = (p: number, q: number) => (p < q ? p * 65536 + q : q * 65536 + p); let top = 0; for (let i = 0; i < k; i++) { const d = this.paar(k, i); ix[i] = top - d; if (!d) top++; } this.o += 2 * k; top = 0;
    for (let i = 0; i < k; i += 3) { for (let j = 0; j < 3; j++) { if (ix[i + j] !== top) continue; const p = ix[i + ((j + 1) % 3)], q = ix[i + ((j + 2) % 3)], pw = p < top, qw = q < top; if (pw && qw) { const c = rand.get(sleutel(p, q)); voor.set(c === undefined ? [p, q, 0, 1] : [p, q, c, 0], top * 4); } else { const v = pw ? p : qw ? q : Math.max(top - 1, 0); voor.set([v, v, v, top ? 0 : 2], top * 4); } top++; }
      for (let j = 0; j < 3; j++) rand.set(sleutel(ix[i + ((j + 1) % 3)], ix[i + ((j + 2) % 3)]), ix[i + j]); } return [ix, voor];
  }
  private rest(n: number, voor: Int32Array): Int32Array { const q = new Int32Array(n); for (let i = 0; i < n; i++) { const z = this.paar(n, i), a = q[voor[i * 4]], b = q[voor[i * 4 + 1]], m = voor[i * 4 + 3]; q[i] = (m === 0 ? a + b - q[voor[i * 4 + 2]] : m === 1 ? (a + b) >> 1 : 0) + (z & 1 ? -((z + 1) >> 1) : z >> 1); } this.o += 2 * n; return q; }

  /** `m`: punten, hoekpunten, de hoek linksonder en de schaal. */
  vorm(m: number[], botten = false): Vorm {
    const [n, k, ...r] = m, s = r[3] / FIJN, [ix, voor] = this.hoeken(n, k), plek = new Float32Array(n * 3), q = [0, 1, 2].map(() => this.rest(n, voor)), uv = new Uint16Array(n * 2), norm = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) plek[i * 3 + j] = r[j] + q[j][i] * s;
    for (let j = 0; j < 2; j++) { const u = this.rest(n, voor); for (let i = 0; i < n; i++) uv[i * 2 + j] = Math.round((u[i] / FIJN) * 65535); }
    if (!botten) { const a = new Uint8Array(n * 2); this.een(n, a, 0, 2); this.een(n, a, 1, 2); for (let i = 0; i < n; i++) { const u = a[i * 2] / 127.5 - 1, v = a[i * 2 + 1] / 127.5 - 1, z = 1 - Math.abs(u) - Math.abs(v), x = z < 0 ? (1 - Math.abs(v)) * (u < 0 ? -1 : 1) : u, y = z < 0 ? (1 - Math.abs(u)) * (v < 0 ? -1 : 1) : v, l = 127 / Math.hypot(x, y, z); norm[i * 4] = x * l; norm[i * 4 + 1] = y * l; norm[i * 4 + 2] = z * l; } return { n, ix, plek, norm, uv, bot: null }; }
    const bot = new Uint8Array(n * 4); for (let j = 0; j < 3; j++) this.een(n, bot, j, 4); // punten op een naad liggen dubbel: samen wijzen ze één kant op
    const zelfde = new Map<number, number>(), wie = new Uint16Array(n), N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = q[0][i] * 16777216 + q[1][i] * 4096 + q[2][i], v = zelfde.get(c); if (v === undefined) zelfde.set(c, i); wie[i] = v ?? i; }
    for (let i = 0; i < k; i += 3) { const [A, B, D] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], a = plek[B] - plek[A], b = plek[B + 1] - plek[A + 1], c = plek[B + 2] - plek[A + 2], d = plek[D] - plek[A], e = plek[D + 1] - plek[A + 1], f = plek[D + 2] - plek[A + 2], x = b * f - c * e, y = c * d - a * f, z = a * e - b * d; for (let j = 0; j < 3; j++) { const o = wie[ix[i + j]] * 3; N[o] += x; N[o + 1] += y; N[o + 2] += z; } }
    for (let i = 0; i < n; i++) { const o = wie[i] * 3, l = 127 / Math.max(Math.hypot(N[o], N[o + 1], N[o + 2]), 1e-12); for (let j = 0; j < 3; j++) norm[i * 4 + j] = N[o + j] * l; } return { n, ix, plek, norm, uv, bot };
  }
}

/** Eén model, met de helft gespiegeld als het symmetrisch is. `licht`: per punt hoe open het daar ligt en van welke kant het licht komt. */
export function lichaam(v: Vorm, half: number, licht?: Uint8Array): THREE.BufferGeometry {
  const n = v.n * (half ? 2 : 1), k = v.ix.length, plek = new Float32Array(n * 3), norm = new Int8Array(n * 4), uv = new Uint16Array(n * 2), ix = new Uint16Array(k * (half ? 2 : 1)); plek.set(v.plek); norm.set(v.norm); uv.set(v.uv); ix.set(v.ix);
  if (half) { plek.set(v.plek, v.n * 3); norm.set(v.norm, v.n * 4); uv.set(v.uv, v.n * 2); for (let i = 0; i < v.n; i++) { plek[(v.n + i) * 3] *= -1; norm[(v.n + i) * 4] *= -1; } for (let i = 0; i < k; i += 3) { ix[k + i] = v.ix[i] + v.n; ix[k + i + 1] = v.ix[i + 2] + v.n; ix[k + i + 2] = v.ix[i + 1] + v.n; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(plek, 3)); g.setAttribute('normal', new THREE.BufferAttribute(norm, 4, true)); g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  if (licht) { const l = new Uint8Array(n * 4); l.set(licht); if (half) { l.set(licht, v.n * 4); for (let i = v.n; i < n; i++) l[i * 4 + 1] = 255 - l[i * 4 + 1]; } g.setAttribute('aLicht', new THREE.BufferAttribute(l, 4, true)); } return g;
}
