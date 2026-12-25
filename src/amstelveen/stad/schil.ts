// Muren, daken en vloeren in de vorm die de gebouwshader leest. Alles in meters oost, noord en hoog. Zonder browser.
import { BufferAttribute, BufferGeometry, ShapeUtils, Sphere, Vector2, Vector3 } from 'three';

export type P2 = readonly [oost: number, noord: number];
/** Een hoekpunt; `langs` is de plek langs de gevel, waar de ramen op uitkomen. */
export type P4 = readonly [oost: number, noord: number, hoog: number, langs?: number];
type N3 = readonly [number, number, number];

/** Wat de shader van een vlak maakt. Onder de 10 gewone gebouwen uit de kaart, vanaf 20 Langerhuize. */
export const SOORT = {
  rij: 0, flat: 1, kantoor: 2, glas: 3, zorg: 4, hal: 5, schuur: 6, toren: 7, oever: 9, streep: 10,
  steen: 20, vlies: 21, trap: 22, natuur: 23, planken: 24, metaal: 25, gras: 26, perk: 27, tegels: 28, asfalt: 29, zink: 30, grind: 31, ruit: 32, begane: 33, beton: 34, doos: 35, luifel: 36, donker: 37, paneel: 38,
} as const;

/** Een vloeiende lijn door een paar punten, met de maat erlangs. Rechts van de looprichting is buiten. */
export class Kromme {
  readonly p: P2[] = []; readonly u: number[] = [0]; readonly lang: number;
  constructor(punten: readonly P2[], recht = false) {
    const P = punten, n = P.length; if (recht) this.p.push(...P); else for (let i = 0; i < n - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], l = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.round(l / 1.6)), la = Math.hypot(b[0] - a[0], b[1] - a[1]) || l, ld = Math.hypot(d[0] - c[0], d[1] - c[1]) || l;
      const raak = (x: 0 | 1) => { const v0 = i ? ((c[x] - b[x]) / l) * la + ((b[x] - a[x]) / la) * l : (c[x] - b[x]) / l * la * 2, v1 = i < n - 2 ? ((d[x] - c[x]) / ld) * l + ((c[x] - b[x]) / l) * ld : ((c[x] - b[x]) / l) * ld * 2; return [(v0 / (la + l)) * (i ? 1 : (la + l) / (2 * la)), (v1 / (l + ld)) * (i < n - 2 ? 1 : (l + ld) / (2 * ld))]; }, [tx, ux] = raak(0), [ty, uy] = raak(1);
      for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; this.p.push([h[0] * b[0] + h[1] * l * tx + h[2] * c[0] + h[3] * l * ux, h[0] * b[1] + h[1] * l * ty + h[2] * c[1] + h[3] * l * uy]); }
      if (i === n - 2) this.p.push(P[n - 1]);
    }
    for (let i = 1; i < this.p.length; i++) this.u.push(this.u[i - 1] + Math.hypot(this.p[i][0] - this.p[i - 1][0], this.p[i][1] - this.p[i - 1][1]));
    this.lang = this.u[this.u.length - 1];
  }
  /** Plek en buitenkant op `u` meter. */
  op(u: number): { x: number; y: number; nx: number; ny: number } {
    let i = 1; while (i < this.u.length - 1 && this.u[i] < u) i++; const a = this.p[i - 1], b = this.p[i], l = this.u[i] - this.u[i - 1] || 1, t = (u - this.u[i - 1]) / l;
    const rand = (j: number): [number, number] => { const q = this.p[Math.max(0, j - 1)], r = this.p[Math.min(this.p.length - 1, j + 1)], m = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[1] - q[1]) / m, -(r[0] - q[0]) / m]; }, [n0, n1] = [rand(i - 1), rand(i)], k = Math.min(1, Math.max(0, t)), nx = n0[0] + (n1[0] - n0[0]) * k, ny = n0[1] + (n1[1] - n0[1]) * k, m = Math.hypot(nx, ny) || 1;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, nx: nx / m, ny: ny / m };
  }
  /** Hoeveel meter langs de lijn je bent bij het punt (x, y). */
  bij(x: number, y: number): number {
    let best = 1e9, uit = 0; for (let i = 1; i < this.p.length; i++) { const [ax, ay] = this.p[i - 1], [bx, by] = this.p[i], l = this.u[i] - this.u[i - 1] || 1, t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (l * l))), d = Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y); if (d < best) { best = d; uit = this.u[i - 1] + t * l; } } return uit;
  }
  /** De punten tussen `a` en `b` meter; achterstevoren als `a` groter is. `uit` meter naar buiten geschoven. */
  stuk(a = 0, b = this.lang, uit = 0): P2[] {
    const [l, h] = a < b ? [a, b] : [b, a], u = [l, ...this.u.filter(x => x > l + 0.3 && x < h - 0.3), h].map((x): P2 => { const o = this.op(x); return [o.x + o.nx * uit, o.y + o.ny * uit]; }); return a < b ? u : u.reverse();
  }
}

export class Schil {
  private readonly pos: number[] = []; private readonly nor: number[] = []; private readonly muur: number[] = []; private readonly pand: number[] = []; private readonly idx: number[] = [];
  /** Het nummer van het gebouw, voor de spiegeling en voor alles wat per pand verschilt. */
  nr = 0;
  get driehoeken() { return this.idx.length / 3; }

  /** Een bol vlak, de hoeken tegen de klok in van buiten gezien. `maat` zijn drie getallen voor de shader. */
  vlak(p: readonly P4[], soort: number, maat: N3 = [0, 0, 0], normaal?: readonly N3[]) {
    const v = this.pos.length / 3; let n: N3 = [0, 1, 0];
    if (!normaal) { let x = 0, y = 0, z = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; x += (q[1] - r[1]) * (q[2] + r[2]); y += (q[2] - r[2]) * (q[0] + r[0]); z += (q[0] - r[0]) * (q[1] + r[1]); } const l = Math.hypot(x, y, z) || 1; n = [x / l, y / l, z / l]; }
    p.forEach((q, i) => { const m = normaal?.[i] ?? n; this.pos.push(q[0], q[2], -q[1]); this.nor.push(m[0] * 127, m[2] * 127, -m[1] * 127, 0); this.muur.push(q[3] ?? 0, ...maat); this.pand.push(this.nr, soort); });
    for (let i = 1; i < p.length - 1; i++) this.idx.push(v, v + i, v + i + 1); return this;
  }
  /** Een muur langs `lijn`, van `h0` tot `h1` hoog. `uit`: zoveel naar buiten geschoven, onder en boven. */
  wand(lijn: Kromme | readonly P2[], h0: number, h1: number, soort: number, { maat = [0, 0, 0], van = 0, tot, uit = [0, 0], glad = true, stap = 3.2 }: { maat?: N3; van?: number; tot?: number; uit?: readonly [number, number]; glad?: boolean; stap?: number } = {}) {
    const k = lijn instanceof Kromme ? lijn : new Kromme(lijn, true), eind = tot ?? k.lang; if (!(lijn instanceof Kromme)) { // rechte stukken met echte hoeken
      for (let i = 1; i < k.p.length; i++) { const [ax, ay] = k.p[i - 1], [bx, by] = k.p[i], l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l, ny = -(bx - ax) / l; this.vlak([[ax + nx * uit[0], ay + ny * uit[0], h0, k.u[i - 1]], [bx + nx * uit[0], by + ny * uit[0], h0, k.u[i]], [bx + nx * uit[1], by + ny * uit[1], h1, k.u[i]], [ax + nx * uit[1], ay + ny * uit[1], h1, k.u[i - 1]]], soort, maat); } return this; }
    const n = Math.max(1, Math.ceil((eind - van) / stap)); for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map(j => { const u = van + ((eind - van) * j) / n; return { u, ...k.op(u) }; }), N = (q: typeof a): N3 => [q.nx, q.ny, 0];
      this.vlak([[a.x + a.nx * uit[0], a.y + a.ny * uit[0], h0, a.u], [b.x + b.nx * uit[0], b.y + b.ny * uit[0], h0, b.u], [b.x + b.nx * uit[1], b.y + b.ny * uit[1], h1, b.u], [a.x + a.nx * uit[1], a.y + a.ny * uit[1], h1, a.u]], soort, maat, glad ? [N(a), N(b), N(b), N(a)] : undefined); }
    return this;
  }
  /** Een plat (of licht hellend) vlak binnen een omtrek, eventueel met gaten erin. */
  plat(p: readonly P2[], h: number | ((x: number, y: number) => number), soort: number, maat: N3 = [0, 0, 0], onder = false, gaten: readonly (readonly P2[])[] = []) {
    const q = p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.05; }), pt = q.map(([x, y]) => new Vector2(x, y)); if (ShapeUtils.isClockWise(pt)) { pt.reverse(); q.reverse(); }
    const alle = [...q, ...gaten.flat()], H = typeof h === 'number' ? () => h : h; for (const [a, b, c] of ShapeUtils.triangulateShape(pt, gaten.map(g => g.map(([x, y]) => new Vector2(x, y))))) { const t = [a, b, c].map((i): P4 => [alle[i][0], alle[i][1], H(alle[i][0], alle[i][1])]), s = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]); if (s > 0 !== onder) this.vlak(t, soort, maat); else this.vlak([t[0], t[2], t[1]], soort, maat); }
    return this;
  }
  /** Een plaat of blok met een omtrek: bovenkant, zijkanten en als hij zweeft ook de onderkant. */
  blok(p: readonly P2[], h0: number, h1: number, zij: number, boven: number, { onder = false, maat = [0, 0, 0] as N3 } = {}) {
    const pt = p.map(([x, y]) => new Vector2(x, y)), q = ShapeUtils.isClockWise(pt) ? [...p].reverse() : [...p]; this.wand([...q, q[0]], h0, h1, zij, { maat }); this.plat(q, h1, boven, maat); if (onder) this.plat(q, h0, zij, maat, true); return this;
  }

  /** De punten van een reeks driehoeken, los achter elkaar: om tegen te botsen. */
  punten(van = 0, tot = this.driehoeken): Float32Array { return Float32Array.from({ length: (tot - van) * 9 }, (_, i) => this.pos[this.idx[van * 3 + Math.floor(i / 3)] * 3 + (i % 3)]); }

  bouw(): BufferGeometry {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new BufferAttribute(Int8Array.from(this.nor, Math.round), 4, true));
    g.setAttribute('aMuur', new BufferAttribute(new Float32Array(this.muur), 4)); g.setAttribute('aPand', new BufferAttribute(new Float32Array(this.pand), 2)); g.setIndex(new BufferAttribute(new Uint32Array(this.idx), 1)); g.boundingSphere = new Sphere(new Vector3(), 620); return g;
  }
}
