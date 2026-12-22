// De opname van een vlucht: dertig punten per seconde. Voor de herhaling, de race op je eigen lijn en de geest.
import { Vector3 } from 'three';

const STAP = 8; // oost, hoog, -noord, neus, helling, klim, tijd, punten
export interface Houding { pos: Vector3; yaw: number; rol: number; klim: number }

export class Opname {
  static readonly hz = 30;
  readonly d: number[] = [];

  get aantal() { return this.d.length / STAP; }
  get duur() { return this.aantal ? this.d[this.d.length - 2] : 0; }

  voeg(h: Houding, tijd: number, punten = 0) {
    if (this.aantal && tijd - this.duur < 1 / Opname.hz - 1e-4) return;
    this.d.push(h.pos.x, h.pos.y, h.pos.z, h.yaw, h.rol, h.klim, tijd, punten);
  }
  /** Knipt alles na `tijd` weg, voor het terugspoelen. */
  kort(tijd: number) { while (this.aantal && this.duur > tijd) this.d.length -= STAP; }
  leeg() { this.d.length = 0; }

  private zoek(tijd: number) { let a = 0, b = this.aantal - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.d[m * STAP + 6] <= tijd) a = m; else b = m; } return a; }

  /** De houding op een tijdstip, vloeiend tussen de punten in. */
  op(tijd: number, uit: Houding): Houding {
    const n = this.aantal; if (!n) return uit;
    const i = this.zoek(tijd), j = Math.min(n - 1, i + 1), D = this.d, a = i * STAP, b = j * STAP, van = D[a + 6], s = b === a ? 0 : Math.min(1, Math.max(0, (tijd - van) / Math.max(1e-4, D[b + 6] - van)));
    const v = Math.max(0, i - 1) * STAP, w = Math.min(n - 1, j + 1) * STAP, cr = (k: number) => { const [p, q, r, u] = [D[v + k], D[a + k], D[b + k], D[w + k]]; return q + 0.5 * s * (r - p + s * (2 * p - 5 * q + 4 * r - u + s * (3 * (q - r) + u - p))); };
    uit.pos.set(cr(0), cr(1), cr(2)); const mix = (k: number) => D[a + k] + (D[b + k] - D[a + k]) * s;
    uit.yaw = mix(3); uit.rol = mix(4); uit.klim = mix(5); return uit;
  }
  punten(tijd: number) { return this.aantal ? this.d[this.zoek(tijd) * STAP + 7] : 0; }

  /** Gevlogen meters over de hele opname. */
  get lengte() { let l = 0; const D = this.d; for (let i = STAP; i < D.length; i += STAP) l += Math.hypot(D[i] - D[i - STAP], D[i + 1] - D[i - STAP + 1], D[i + 2] - D[i - STAP + 2]); return l; }

  /** Klein genoeg voor de opslag van het toestel: vijftien punten per seconde, op de centimeter. */
  bewaar(): number[] { const u: number[] = []; for (let i = 0; i < this.aantal; i++) if (i % 2 === 0 || i === this.aantal - 1) for (let k = 0; k < STAP; k++) u.push(Math.round(this.d[i * STAP + k] * (k === 7 ? 1 : 100)) / (k === 7 ? 1 : 100)); return u; }
  static lees(a: unknown): Opname | null { if (!Array.isArray(a) || a.length < STAP * 8 || a.length % STAP || !a.every(v => typeof v === 'number' && Number.isFinite(v))) return null; const o = new Opname(); for (const v of a) o.d.push(v); return o; }
}
