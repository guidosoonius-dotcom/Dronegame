// De Sint-Janskerk: de echte vorm komt uit 3DBAG. Hier komt erbij wat een kaart niet weet: dekstenen, kruisen, pinakels, lood en dakkapellen.
import { Matrix4, Vector3 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';

type P = [number, number, number];
/** Een vlak van de kerk in meters (three.js-assen): muur of dak, de richting en de buitenrand. */
export interface Kerkvlak { muur: boolean; n: P; rand: [P, P][] }

const DEK: Kleur = [206, 198, 180], LOOD: Kleur = [150, 164, 178], LEI: Kleur = [92, 106, 122], ROOD: Kleur = [178, 30, 44], WIT: Kleur = [240, 236, 226], DONKER: Kleur = [34, 36, 44];
const plus = (p: P, r: P, m: number): P => [p[0] + r[0] * m, p[1] + r[1] * m, p[2] + r[2] * m];

/** Een balk langs een schuine rand: steekt `voor` uit de muur, is `diep` naar binnen en `dik` hoog. */
function deksteen(k: Bouwer, a: P, b: P, n: P, voor: number, diep: number, dik: number) {
  const op = (p: P): P => [p[0], p[1] + dik, p[2]], A = plus(a, n, voor), B = plus(b, n, voor), C = plus(b, n, -diep), D = plus(a, n, -diep);
  k.vlak(A, B, op(B), op(A)).vlak(op(A), op(B), op(C), op(D)).vlak(C, D, op(D), op(C)).vlak(B, A, D, C);
}

const kruis = (k: Bouwer, x: number, y: number, z: number, hoek: number) => { k.verf(DEK, MAT.steen).zet(x, y, z, hoek).ring(0, 0, 0.3, 0.2, 0, 0.5, 4).ring(0, 0, 0.32, 0.12, 0.5, 0.72, 4).blok(-0.09, 0.7, -0.09, 0.09, 1.95, 0.09).blok(-0.46, 1.22, -0.08, 0.46, 1.42, 0.08); for (const s of [-1, 1]) k.ring(s * 0.48, 0, 0.12, 0.12, 1.2, 1.44, 5); k.zet(); };
const pinakel = (k: Bouwer, x: number, y: number, z: number, r: number, h: number) => { k.verf(DEK, MAT.steen).ring(x, z, r, r * 0.92, y, y + h * 0.42, 4).ring(x, z, r * 1.32, r * 1.32, y + h * 0.42, y + h * 0.48, 4).ring(x, z, r * 0.95, 0.03, y + h * 0.48, y + h, 4).ring(x, z, 0.12, 0.12, y + h * 0.95, y + h * 1.03, 5); };

export function bouwKerk(k: Bouwer, vlakken: Kerkvlak[]) {
  k.zet(); const daken = vlakken.filter(v => !v.muur && v.n[1] > 0.2 && v.n[1] < 0.96);
  for (const v of vlakken) {
    const len = (e: [P, P]) => Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1], e[1][2] - e[0][2]), ys = v.rand.flatMap(([a, b]) => [a[1], b[1]]), laag = Math.min(...ys), hoog = Math.max(...ys), h = Math.hypot(v.n[0], v.n[2]) || 1, n: P = [v.n[0] / h, 0, v.n[2] / h];
    if (v.muur) {
      const u = v.rand.flatMap(([a, b]) => [a, b].map(p => p[0] * -n[2] + p[2] * n[0])), breed = Math.max(...u) - Math.min(...u), top = v.rand.filter(([a, b]) => Math.min(a[1], b[1]) > laag + 2 && Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.4 && Math.abs(b[1] - a[1]) / len([a, b]) > 0.3 && len([a, b]) > 1.6);
      k.verf(DEK, MAT.steen); for (const [a, b] of top) deksteen(k, a, b, n, 0.16, 0.42, 0.24);
      if (top.length >= 2 && breed > 4) { const p = v.rand.flatMap(e => e).reduce((m, q) => (q[1] > m[1] ? q : m)); if (top.some(([a, b]) => Math.abs(Math.max(a[1], b[1]) - p[1]) < 0.3)) kruis(k, p[0] - n[0] * 0.14, p[1] + 0.1, p[2] - n[2] * 0.14, Math.atan2(n[0], n[2])); }
      if (breed > 3.2 && laag < 4 && hoog > 7) { k.verf(DEK, MAT.steen); for (const y of [1.1, 3.0]) { const p = v.rand.flatMap(e => e), lo = p.reduce((m, q) => (q[0] * -n[2] + q[2] * n[0] < m[0] * -n[2] + m[2] * n[0] ? q : m)), hi = p.reduce((m, q) => (q[0] * -n[2] + q[2] * n[0] > m[0] * -n[2] + m[2] * n[0] ? q : m)); deksteen(k, [lo[0], y, lo[2]], [hi[0], y, hi[2]], n, 0.14, 0, 0.16); } } // waterlijsten
      if (breed > 0.7 && breed < 1.9 && laag < 2 && hoog > 6) { // kop van een steunbeer
        const c = v.rand.flatMap(e => e).reduce((m, q) => [m[0] + q[0], 0, m[2] + q[2]] as P, [0, 0, 0] as P), m = v.rand.length * 2, x = c[0] / m, z = c[2] / m, t: P = [-n[2], 0, n[0]];
        k.verf(DEK, MAT.steen); for (const y of [hoog * 0.36, hoog * 0.68]) deksteen(k, plus([x, y, z], t, -breed / 2 - 0.08), plus([x, y, z], t, breed / 2 + 0.08), n, 0.2, 0.02, 0.22); if (hoog > 8) pinakel(k, x - n[0] * 0.55, hoog - 0.1, z - n[2] * 0.55, 0.36, 2.6);
      }
    } else if (hoog > 7) { // loodstrips langs nok, kiel en goot
      k.verf(LOOD, MAT.glans); const nn = new Vector3(...v.n); for (const [a, b] of v.rand) { const l = len([a, b]); if (l < 2.2) continue; const in_ = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); in_.crossVectors(nn, in_); const i: P = [in_.x, in_.y, in_.z], A = plus(a, v.n, 0.045), B = plus(b, v.n, 0.045); k.vlak(A, B, plus(B, i, 0.24), plus(A, i, 0.24)); }
    }
  }
  // kleine dakkapellen met rood-witte luiken op het schip
  const M = new Matrix4(), hoogte = (x: number, z: number) => { let uit: { y: number; n: P } | null = null; for (const d of daken) { const [px, py, pz] = d.rand[0][0], y = py - (d.n[0] * (x - px) + d.n[2] * (z - pz)) / d.n[1]; let in_ = false; for (const [a, b] of d.rand) if (a[2] > z !== b[2] > z && x < ((b[0] - a[0]) * (z - a[2])) / (b[2] - a[2]) + a[0]) in_ = !in_; if (in_ && (!uit || y > uit.y)) uit = { y, n: d.n }; } return uit; };
  const nok = (x: number): number => { let z = 80, best = -1; for (let q = 74; q < 92; q += 0.25) { const h = hoogte(x, q); if (h && h.y > best) { best = h.y; z = q; } } return z; };
  for (const kant of [-1, 1]) for (const [rij, uit, m] of [[[62, 74, 86, 98, 108], 4.6, 1], [[68, 80, 92, 103], 2.9, 0.8]] as [number[], number, number][]) for (const x of rij) {
    const z = nok(x) + kant * uit, d = hoogte(x, z); if (!d || d.n[1] > 0.9 || d.n[1] < 0.4 || d.y > 28) continue; k.matrix(M.makeRotationY(Math.atan2(d.n[0], d.n[2])).setPosition(x, d.y - 0.15, z)); const w = 0.52 * m, t = 1.3 * m, diep = 1.5 * m;
    k.verf(LEI, MAT.lei).blok(-w, 0, -diep, w, t, 0, 'ao').verf(ROOD).blok(-w * 0.72, 0.12, 0, w * 0.72, t - 0.1, 0.05, 'a').verf(WIT).drie([-w * 0.66, 0.16, 0.06], [w * 0.66, 0.16, 0.06], [0, t / 2, 0.06]).drie([w * 0.66, t - 0.14, 0.06], [-w * 0.66, t - 0.14, 0.06], [0, t / 2, 0.06]);
    k.verf(LOOD, MAT.glans); const p = w + 0.14, s: P = [0, t + 1.25 * m, -0.1]; k.drie([-p, t, 0.14], [p, t, 0.14], s).drie([p, t, 0.14], [p, t, -diep], s).drie([-p, t, -diep], [-p, t, 0.14], s).staaf(s, [0, s[1] + 0.5 * m, s[2]], 0.03);
  }
  // dakruiter op de kruising
  const kx = 122.6, kz = 81.8, top = 28.4; k.zet(kx, 0, kz); // in de kaart staat hier al een punt, dus de hoogte ligt vast
  k.verf(LEI, MAT.lei).ring(0, 0, 1.9, 1.55, top - 2, top + 2.6, 8).verf(DEK, MAT.steen).ring(0, 0, 1.75, 1.75, top + 2.6, top + 2.85, 8).schijf(0, top + 2.85, 0, 1.75); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; k.verf(DEK, MAT.steen).ring(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.13, 0.13, top + 2.85, top + 5.6, 5); }
  k.verf(DONKER, MAT.glans).ring(0, 0, 0.5, 0.25, top + 3.9, top + 4.9, 8).verf(DEK, MAT.steen).ring(0, 0, 1.75, 1.75, top + 5.6, top + 5.85, 8).verf(LEI, MAT.lei).ring(0, 0, 1.75, 0.9, top + 5.85, top + 7.2, 8).ring(0, 0, 0.9, 0.05, top + 7.2, top + 13.5, 8).verf([236, 184, 74], MAT.glans).staaf([0, top + 13.3, 0], [0, top + 15, 0], 0.05).ring(0, 0, 0.05, 0.22, top + 13.4, top + 13.65, 8).ring(0, 0, 0.22, 0.05, top + 13.65, top + 13.9, 8); k.zet();
}
