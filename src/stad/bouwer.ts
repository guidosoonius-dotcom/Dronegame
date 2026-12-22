// Een kleine bouwkit voor modellen van blokken, buizen en vlakken. Zonder browser, dus ook te testen.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from 'three';

export const MAT = { mat: 0, lamp: 1, glans: 2, lei: 3, steen: 4, ruit: 5, baksteen: 6, doek: 7, beenL: 30, beenR: 31 } as const;
export type Kleur = readonly [number, number, number];
type P = [number, number, number];

const a = new Vector3(), b = new Vector3(), n = new Vector3();

export class Bouwer {
  private pos: number[] = []; private nor: number[] = []; private kl: number[] = []; private pnd: number[] = [];
  private m = new Matrix4();
  kleur: Kleur = [255, 255, 255];
  mat = 0;
  nr = -1; // bij welk pand dit hoort, voor de spiegeling in het water

  get driehoeken() { return this.pos.length / 9; }
  get punten(): readonly number[] { return this.pos; }
  get nummers(): readonly number[] { return this.pnd; }

  verf(k: Kleur, mat: number = 0) { this.kleur = k; this.mat = mat; return this; }
  /** Plaatst wat hierna komt: verschoven naar x, y, z en gedraaid om de verticale as. */
  zet(x = 0, y = 0, z = 0, draai = 0) { this.m.makeRotationY(draai).setPosition(x, y, z); return this; }
  matrix(m: Matrix4) { this.m.copy(m); return this; }

  drie(p: P, q: P, r: P, normaal?: P[]) {
    const V = [p, q, r].map(v => a.set(...v).applyMatrix4(this.m).toArray());
    if (!normaal) { a.set(V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]); b.set(V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]); n.crossVectors(a, b); if (n.lengthSq() < 1e-12) return this; n.normalize(); }
    for (let i = 0; i < 3; i++) {
      if (normaal) n.set(...normaal[i]).transformDirection(this.m);
      this.pos.push(...V[i]); this.nor.push(n.x, n.y, n.z); this.kl.push(...this.kleur, this.mat); this.pnd.push(this.nr, 0);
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
