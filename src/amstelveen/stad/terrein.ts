// Hoe hoog de grond ligt. Bijna alles is vlak; alleen de A9 ligt op een talud, met een viaduct over de Burgemeester Boersweg.
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import type { P2 } from './schil';

const X0 = -396, Y0 = -388, M = 4, N = 205;
/** Het dek van het viaduct is een licht hellend vlak. */
export const dek = (x: number, y: number) => 7.091 + 0.002857 * x - 0.001768 * y;
/** De hoeken van het viaduct: eerst de zuidrand van west naar oost, dan de noordrand terug. */
export const VIADUCT: P2[] = [[133.6, 103.3], [244.7, 79.2], [262.7, 134.6], [191.5, 150.1], [153.7, 158.4]];
/** Buiten de kaart loopt de snelweg rechtdoor. */
const VERDER = [{ kolom: 0, dx: -0.93, dy: 0.37 }, { kolom: N - 1, dx: 0.975, dy: -0.222 }];
export const VERWEG: { x: number; y: number; dx: number; dy: number }[] = [{ x: -396, y: 289, dx: -0.93, dy: 0.37 }, { x: 420, y: 72.5, dx: 0.975, dy: -0.222 }];

export class Terrein {
  private readonly h: Float32Array; private readonly gat: Uint8Array;
  constructor(buf: ArrayBuffer) { const b = new Uint8Array(buf); this.h = Float32Array.from(b.subarray(0, N * N), v => v / 20); this.gat = b.subarray(N * N); this.aansluiten(); }
  /** Vlak voor het viaduct zakt de hoogtekaart al naar de weg eronder. Daar loopt het talud door tot aan het dek, met aan de zijkanten een schuine berm. */
  private aansluiten() {
    for (const [a, b] of [[VIADUCT[0], VIADUCT[4]], [VIADUCT[2], VIADUCT[1]]]) { const ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { // buiten is links van a naar b
      const x = X0 + i * M, y = Y0 + j * M, u = ((x - a[0]) * ex + (y - a[1]) * ey) / l, s = ((y - a[1]) * ex - (x - a[0]) * ey) / l; if (s < -8 || s > 11 || u < -6 || u > l + 6) continue;
      const berm = Math.max(0, 3.4 - u, u - l + 3.4) * 0.6, k = j * N + i, mee = Math.min(1, (11 - s) / 5); this.h[k] = Math.max(this.h[k], this.h[k] + (dek(x, y) - 0.06 - berm - this.h[k]) * mee); } }
  }
  private punt(i: number, j: number) { return this.h[Math.min(N - 1, Math.max(0, j)) * N + Math.min(N - 1, Math.max(0, i))]; }
  private weg(i: number, j: number) { const k = j * N + i; return (this.gat[k >> 3] >> (7 - (k & 7))) & 1; }
  /** Hoogte van het talud; onder het viaduct telt het dek. */
  op(x: number, y: number): number {
    const v = VERWEG[x < 0 ? 0 : 1]; if (Math.abs(x - (X0 + SIZE / 2)) > SIZE / 2) { const t = (x - v.x) / v.dx; x = v.x; y -= t * v.dy; }
    const u = (x - X0) / M, w = (y - Y0) / M, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j; if (i >= 0 && j >= 0 && i < N && j < N && this.weg(i, j)) return dek(x, y);
    const h = (this.punt(i, j) * (1 - a) + this.punt(i + 1, j) * a) * (1 - b) + (this.punt(i, j + 1) * (1 - a) + this.punt(i + 1, j + 1) * a) * b; return h;
  }
  /** Zoals `op`, maar wie vlak naast het viaduct staat, zoals een vangrail, hoort bij het dek. */
  langsDek(x: number, y: number): number {
    let d = 1e9, in_ = false; for (let i = 0, j = VIADUCT.length - 1; i < VIADUCT.length; j = i++) { const [ax, ay] = VIADUCT[i], [bx, by] = VIADUCT[j], ex = bx - ax, ey = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) in_ = !in_; } return in_ || d < 3.5 ? dek(x, y) : this.op(x, y);
  }
  /** Het talud als oppervlak. De shader van de grond kleurt het: asfalt waar de weg ligt, en anders gras. */
  bouw(): BufferGeometry {
    const pos: number[] = [], idx: number[] = [], nr = new Map<number, number>(), P = (i: number, j: number) => { const k = j * N + i; let v = nr.get(k); if (v === undefined) { nr.set(k, (v = pos.length / 3)); const h = this.punt(i, j); pos.push(X0 + i * M, h < 0.06 ? -0.12 : h, -(Y0 + j * M)); } return v; };
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const h = [this.punt(i, j), this.punt(i + 1, j), this.punt(i + 1, j + 1), this.punt(i, j + 1)]; if (Math.max(...h) < 0.06 || this.weg(i, j)) continue; const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; if (Math.abs(h[0] - h[2]) < Math.abs(h[1] - h[3])) idx.push(a, b, c, a, c, d); else idx.push(a, b, d, b, c, d); }
    for (const { kolom, dx, dy } of VERDER) { const T = [0, 25, 70, 160, 340, 700]; for (let j = 0; j < N - 1; j++) { const h0 = this.punt(kolom, j), h1 = this.punt(kolom, j + 1); if (Math.max(h0, h1) < 0.06) continue; for (let t = 0; t < T.length - 1; t++) { const v = pos.length / 3, x = X0 + kolom * M; for (const [s, k, h] of [[T[t], j, h0], [T[t + 1], j, h0], [T[t + 1], j + 1, h1], [T[t], j + 1, h1]] as const) pos.push(x + dx * s, h < 0.06 ? -0.12 : h, -(Y0 + k * M + dy * s)); if (dx < 0) idx.push(v, v + 2, v + 1, v, v + 3, v + 2); else idx.push(v, v + 1, v + 2, v, v + 2, v + 3); } } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aPand', new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(new BufferAttribute(new Uint32Array(idx), 1)); g.computeVertexNormals(); g.boundingSphere = new Sphere(new Vector3(), 1100); return g;
  }
}
const SIZE = 816;
