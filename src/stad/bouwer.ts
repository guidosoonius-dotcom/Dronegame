// Een kleine bouwkit voor modellen van blokken, buizen en vlakken. Zonder browser, dus ook te testen.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from 'three';

export const MAT = { mat: 0, lamp: 1, glans: 2, lei: 3, steen: 4, ruit: 5, baksteen: 6, doek: 7, plant: 8, glas: 9, lood: 10, pleister: 11, etalage: 12, raam: 13, dier: 14, beenL: 30, beenR: 31, armL: 32, armR: 33, lijf: 34, pootA: 35, pootB: 36, vleugel: 37, was: 38, vlag: 39, ijs: 40, den: 41, tak: 42, lampje: 43, bal: 44, vuur: 45 } as const;
export type Kleur = readonly [number, number, number];
type P = [number, number, number];
/** Doorsnede van een rond lichaam: hoogte, halve breedte, halve diepte, en hoe ver naar voren en opzij. */
export type Schijf = [y: number, rx: number, rz: number, dz?: number, dx?: number];

/** Wat `net` per punt mag veranderen: dikte, plek en kleur. */
export interface Bult { r?: number; dx?: number; dy?: number; dz?: number; k?: Kleur }

const a = new Vector3(), b = new Vector3(), n = new Vector3();

export class Bouwer {
  private pos: number[] = []; private nor: number[] = []; private kl: number[] = []; private pnd: number[] = [];
  protected m = new Matrix4();
  kleur: Kleur = [255, 255, 255];
  mat = 0;
  nr = -1; // bij welk pand dit hoort, voor de spiegeling in het water
  zweeft = false; // hangt over iets heen: telt niet mee voor de schaduw, want die wordt van bovenaf gemeten
  private los: boolean[] = [];

  get driehoeken() { return this.pos.length / 9; }
  get punten(): readonly number[] { return this.pos; }
  get nummers(): readonly number[] { return this.pnd; }
  /** Punten en pandnummers van alles wat schaduw geeft. */
  schim(): [Float32Array, Float32Array] { const vol = this.los.flatMap((z, i) => (z ? [] : [i])); return [Float32Array.from({ length: vol.length * 9 }, (_, i) => this.pos[vol[Math.floor(i / 9)] * 9 + (i % 9)]), Float32Array.from({ length: vol.length * 6 }, (_, i) => this.pnd[vol[Math.floor(i / 6)] * 6 + (i % 6)])]; }

  verf(k: Kleur, mat: number = 0) { this.kleur = k; this.mat = mat; return this; }
  /** Plaatst wat hierna komt: verschoven naar x, y, z en gedraaid om de verticale as. */
  zet(x = 0, y = 0, z = 0, draai = 0) { this.m.makeRotationY(draai).setPosition(x, y, z); return this; }
  matrix(m: Matrix4) { this.m.copy(m); return this; }

  drie(p: P, q: P, r: P, normaal?: P[], kleuren?: Kleur[]) {
    const V = [p, q, r].map(v => a.set(...v).applyMatrix4(this.m).toArray());
    if (!normaal) { a.set(V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]); b.set(V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]); n.crossVectors(a, b); if (n.lengthSq() < 1e-12) return this; n.normalize(); }
    this.los.push(this.zweeft);
    for (let i = 0; i < 3; i++) {
      if (normaal) n.set(...normaal[i]).transformDirection(this.m);
      this.pos.push(...V[i]); this.nor.push(n.x, n.y, n.z); this.kl.push(...(kleuren ? kleuren[i] : this.kleur), this.mat); this.pnd.push(this.nr, 0);
    }
    return this;
  }
  /** Vlak met de hoeken tegen de klok in, gezien van buiten. */
  vlak(...p: P[]) { for (let i = 1; i < p.length - 1; i++) this.drie(p[0], p[i], p[i + 1]); return this; }
  blok(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, zonder = '') {
    if (!zonder.includes('v')) this.vlak([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (!zonder.includes('a')) this.vlak([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    if (!zonder.includes('r')) this.vlak([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    if (!zonder.includes('l')) this.vlak([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (!zonder.includes('b')) this.vlak([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (!zonder.includes('o')) this.vlak([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  /** Ring, kegel of buis: straal r0 op y0 en r1 op y1. */
  ring(x: number, z: number, r0: number, r1: number, y0: number, y1: number, zijden = 8, draai = 0.5, glad = false) {
    for (let i = 0; i < zijden; i++) {
      const p = ((i + draai) / zijden) * Math.PI * 2, q = ((i + 1 + draai) / zijden) * Math.PI * 2, [c, s, d, t] = [Math.cos(p), Math.sin(p), Math.cos(q), Math.sin(q)];
      const A: P = [x + c * r0, y0, z + s * r0], B: P = [x + d * r0, y0, z + t * r0], D: P = [x + d * r1, y1, z + t * r1], E: P = [x + c * r1, y1, z + s * r1], np: P = [c, 0, s], nq: P = [d, 0, t];
      if (r0 > 1e-3) this.drie(B, A, E, glad ? [nq, np, np] : undefined);
      if (r1 > 1e-3) this.drie(B, E, D, glad ? [nq, np, nq] : undefined);
    }
    return this;
  }
  schijf(x: number, y: number, z: number, r: number, zijden = 8, draai = 0.5) {
    for (let i = 0; i < zijden; i++) { const p = ((i + draai) / zijden) * Math.PI * 2, q = ((i + 1 + draai) / zijden) * Math.PI * 2; this.drie([x, y, z], [x + Math.cos(q) * r, y, z + Math.sin(q) * r], [x + Math.cos(p) * r, y, z + Math.sin(p) * r]); }
    return this;
  }
  /** Glad lichaam langs een rij ovale doorsneden, van onder naar boven. */
  romp(s: Schijf[], zijden = 8) {
    const punt = ([y, rx, rz, dz = 0, dx = 0]: Schijf, c: number, t: number): P => [dx + c * rx, y, dz + t * rz];
    const helling = s.map((_, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)]; return (a[1] + a[2] - b[1] - b[2]) / 2 / Math.max(b[0] - a[0], 1e-3); });
    for (let i = 0; i < s.length - 1; i++) for (let j = 0; j < zijden; j++) {
      const p = ((j + 0.5) / zijden) * Math.PI * 2, q = ((j + 1.5) / zijden) * Math.PI * 2, [c, t, d, u] = [Math.cos(p), Math.sin(p), Math.cos(q), Math.sin(q)], N = (k: number, x: number, z: number): P => { const [, rx, rz] = s[k], m = Math.hypot(x / (rx + 0.01), z / (rz + 0.01)); return [x / (rx + 0.01) / m, helling[k], z / (rz + 0.01) / m]; };
      const [A, B, D, E] = [punt(s[i], c, t), punt(s[i], d, u), punt(s[i + 1], d, u), punt(s[i + 1], c, t)], [nA, nB, nD, nE] = [N(i, c, t), N(i, d, u), N(i + 1, d, u), N(i + 1, c, t)];
      this.drie(B, A, E, [nB, nA, nE]).drie(B, E, D, [nB, nE, nD]);
    }
    return this;
  }
  /** Vrij gevormd lichaam: doorsneden van onder naar boven, met per hoek (0 = voorkant, tegen +x op) een eigen uitstulping en kleur. `hoekig` maakt de doorsnede voller dan een ovaal. */
  net(s: Schijf[], hoeken: number[], f?: (h: number, y: number, i: number) => Bult, { hoekig = 2, open = false } = {}) {
    const m = hoeken.length, e = 2 / hoekig, macht = (v: number) => Math.sign(v) * Math.abs(v) ** e, kl: Kleur[][] = [];
    const g = s.map(([y, rx, rz, dz = 0, dx = 0], i) => { kl.push([]); return hoeken.map((h, j): P => { const q = f?.(h, y, i) ?? {}, r = q.r ?? 0; kl[i][j] = q.k ?? this.kleur; return [dx + macht(Math.sin(h)) * (rx + r) + (q.dx ?? 0), y + (q.dy ?? 0), dz + macht(Math.cos(h)) * (rz + r) + (q.dz ?? 0)]; }); });
    const na = (j: number) => (open ? Math.min(m - 1, j + 1) : (j + 1) % m), voor = (j: number) => (open ? Math.max(0, j - 1) : (j + m - 1) % m);
    const N = g.map((rij, i) => rij.map((_, j): P => { const A = rij[na(j)], B = rij[voor(j)], C = g[Math.min(s.length - 1, i + 1)][j], D = g[Math.max(0, i - 1)][j]; n.crossVectors(a.set(A[0] - B[0], A[1] - B[1], A[2] - B[2]), b.set(C[0] - D[0], C[1] - D[1], C[2] - D[2])); if (n.lengthSq() < 1e-14) n.set(0, i > s.length / 2 ? 1 : -1, 0); return n.normalize().toArray() as P; }));
    for (let i = 0; i < s.length - 1; i++) for (let j = 0; j < (open ? m - 1 : m); j++) { const k = na(j); this.drie(g[i][j], g[i][k], g[i + 1][k], [N[i][j], N[i][k], N[i + 1][k]], [kl[i][j], kl[i][k], kl[i + 1][k]]).drie(g[i][j], g[i + 1][k], g[i + 1][j], [N[i][j], N[i + 1][k], N[i + 1][j]], [kl[i][j], kl[i + 1][k], kl[i + 1][j]]); }
    return this;
  }
  /** Ronde plaat rechtop, die naar +z kijkt. */
  rondel(x: number, y: number, z: number, r: number, zijden = 20) {
    for (let i = 0; i < zijden; i++) { const p = (i / zijden) * Math.PI * 2, q = ((i + 1) / zijden) * Math.PI * 2; this.drie([x, y, z], [x + Math.cos(p) * r, y + Math.sin(p) * r, z], [x + Math.cos(q) * r, y + Math.sin(q) * r, z]); }
    return this;
  }
  /** Uitgeknipt plaatje van een plant: hoeken linksonder, rechtsonder, rechtsboven, linksboven. Rood en groen dragen de plek in de textuur, blauw welke plant. */
  plant(p: [P, P, P, P], welke: 0 | 1 | 2, spiegel = false, omgekeerd = false) {
    const oud = this.kleur, uv = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([u, v]): Kleur => [(spiegel ? 1 - u : u) * 255, (omgekeerd ? 1 - v : v) * 255, welke * 100]), van = this.kl.length; this.mat = MAT.plant; this.vlak(...p);
    [0, 1, 2, 0, 2, 3].forEach((h, i) => { for (let j = 0; j < 3; j++) this.kl[van + i * 4 + j] = uv[h][j]; }); this.kleur = oud; return this;
  }
  /** Staaf tussen twee punten. */
  staaf(p: P, q: P, dik: number, zijden = 4) {
    const d = new Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length(), oud = this.m.clone(), as = new Matrix4();
    d.normalize(); const x = Math.abs(d.y) > 0.99 ? new Vector3(1, 0, 0) : new Vector3(d.z, 0, -d.x).normalize(), z = new Vector3().crossVectors(x, d);
    as.makeBasis(x, d, z).setPosition(...p); this.m.multiply(as); this.ring(0, 0, dik, dik, 0, l, zijden); this.m.copy(oud); return this;
  }

  bouw(): BufferGeometry {
    const g = new BufferGeometry(), N = this.pos.length / 3;
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new BufferAttribute(Int8Array.from({ length: N * 4 }, (_, i) => (i % 4 === 3 ? 0 : Math.round(this.nor[Math.floor(i / 4) * 3 + (i % 4)] * 127))), 4, true));
    g.setAttribute('aKleur', new BufferAttribute(Uint8Array.from(this.kl), 4, true));
    return g;
  }
}
