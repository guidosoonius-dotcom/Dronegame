// Wat er bij een kruispunt op de weg en langs de kant staat: stopstrepen, pijlen, oversteken, en de masten met de lichten.
import type { Bouwer, Kleur } from '../../stad/bouwer';
import { MAT } from '../../stad/bouwer';
import { NAAST, OVERSTEKEN, richting, STOPPEN, type P2 } from './kruisen';
import { SOORT, type Schil } from './schil';

/** Een lamp van een verkeerslicht: waar hij hangt, waar hij naartoe schijnt, en bij welk kruispunt en welke fase hij hoort. `plek` telt van boven naar beneden; bij een voetgangerslicht zijn er maar twee. */
export interface Lens { x: number; y: number; h: number; kijkt: number; kruis: number; fase: number; plek: 0 | 1 | 2; maat: number; loopt: boolean }
export const LENZEN: Lens[] = [];
/** De letters op een busbaan, als strepen in een vak van 1 bij 1. */
const LETTERS = [[[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0.52, 0.8, 0.52], [0, 0, 0.8, 0], [0.9, 0.08, 0.9, 0.44], [0.9, 0.6, 0.9, 0.92]], [[0, 0.06, 0, 1], [1, 0.06, 1, 1], [0.06, 0, 0.94, 0]], [[0.06, 0, 0.92, 0], [1, 0.07, 1, 0.45], [0.08, 0.52, 0.92, 0.52], [0, 0.59, 0, 0.93], [0.08, 1, 0.94, 1]]];
const H = 0.034, OP: [number, number, number][] = Array(4).fill([0, 0, 1]);

export function kruisStrepen(s: Schil) {
  const vlak = (p: P2[]) => { let o = 0; p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; o += x * b - a * y; }); s.vlak((o < 0 ? [...p].reverse() : p).map(([x, y]) => [x, y, H]), SOORT.streep, [0, 0, 0], OP.slice(0, p.length)); }; // altijd met de goede kant boven
  const strook = ([x0, y0]: P2, [x1, y1]: P2, b: number) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * b, ny = ((x1 - x0) / l) * b; vlak([[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]]); };
  for (const [nr, q] of STOPPEN.entries()) {
    const [rx, ry] = richting(q), [ax, ay] = q.a, [bx, by] = q.b, l = Math.hypot(bx - ax, by - ay), lx = (bx - ax) / l, ly = (by - ay) / l, P = (z: number, v: number): P2 => [ax + lx * z + rx * v, ay + ly * z + ry * v]; strook(P(0.3, -0.22), P(l - 0.3, -0.22), 0.2);
    const woorden: P2[] = !q.bus ? [] : nr === 1 ? [[-5, 0.9]] : [[-9.5, 0], [-29, 0]]; // hoever voor de streep er BUS staat, en hoever opzij: een van de twee busbanen buigt daar net
    for (const [v, opzij] of woorden) LETTERS.forEach((letter, k) => { for (const [x0, y0, x1, y1] of letter) { const m = l / 2 + 1.25 + opzij - k * 0.98, p = P(m - x0 * 0.56, v + y0 * 3.2), r = P(m - x1 * 0.56, v + y1 * 3.2); strook(p, r, Math.abs(y1 - y0) > 0.01 ? 0.065 : 0.16); } }); // wat dwars op de rijrichting staat is dikker, want je ziet het schuin
    const n = Math.max(1, Math.round(l / 3.3)), b = l / n; for (let i = 0; i < n; i++) for (const v of q.bus ? [-17] : [-7, -21]) { if (NAAST.has(`${nr}:${v}:${i}`)) continue; // pijlen: links van de weg naar links, rechts ook rechtsaf
      const m = (i + 0.5) * b, links = n > 1 && i === n - 1, rechts = n > 2 && i === 0, d = (z: number, w: number) => P(m + z, v + w); strook(d(0, -2.6), d(0, links ? 0.3 : 1), 0.08); if (!links) vlak([d(-0.36, 1), d(0.36, 1), d(0, 2.3)]);
      if (links || rechts) { const k = links ? 1 : -1, z = links ? 0.3 : -0.9; strook(d(0, z), d(k * 0.55, z + 0.45), 0.08); vlak([d(k * 0.38, z + 0.8), d(k * 0.85, z - 0.02), d(k * 1.12, z + 0.95)]); } } }
  for (const o of OVERSTEKEN) for (const [a, b] of o.delen) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, n = Math.floor(l), Q = (u: number, z: number): P2 => [a[0] + tx * u - ty * z, a[1] + ty * u + tx * z], blok = (u: number, z: number, b: number, w: number) => vlak([Q(u - b, z - w), Q(u + b, z - w), Q(u + b, z + w), Q(u - b, z + w)]);
    for (let i = 0; i < n; i++) { const u = ((i + 0.5) * l) / n; if (o.fiets) { blok(u, 1.75, 0.25, 0.25); blok(u, -1.75, 0.25, 0.25); blok(u, 2.6, 0.25, 0.06); blok(u, 4.9, 0.25, 0.06); } else for (const z of [-1.6, 1.6]) blok(u, z, 0.25, 0.09); } }
}

const ZWART: Kleur = [20, 20, 22], WIT: Kleur = [232, 232, 226], GRIJS: Kleur = [128, 132, 134];
/** Drie lampen onder elkaar in een zwarte kast, met een kapje boven elke lamp en een achterschild met een witte rand. Kijkt naar +z. */
function kop(b: Bouwer, x: number, h: number, r: number, schild: boolean, lampen = 3) {
  const st = r * 3, half = r * 1.55, H0 = h - (lampen * st) / 2, H1 = h + (lampen * st) / 2; b.verf(ZWART, MAT.mat).blok(x - half, H0, -0.13, x + half, H1, 0.05);
  if (schild) { b.verf(WIT, MAT.glans).vlak([x - half - 0.19, H0 - 0.19, -0.03], [x + half + 0.19, H0 - 0.19, -0.03], [x + half + 0.19, H1 + 0.19, -0.03], [x - half - 0.19, H1 + 0.19, -0.03]).verf(ZWART, MAT.mat).vlak([x - half - 0.13, H0 - 0.13, -0.02], [x + half + 0.13, H0 - 0.13, -0.02], [x + half + 0.13, H1 + 0.13, -0.02], [x - half - 0.13, H1 + 0.13, -0.02]).vlak([x + half + 0.19, H0 - 0.19, -0.04], [x - half - 0.19, H0 - 0.19, -0.04], [x - half - 0.19, H1 + 0.19, -0.04], [x + half + 0.19, H1 + 0.19, -0.04]); }
  for (let i = 0; i < lampen; i++) { const y = H1 - (i + 0.5) * st, k: Kleur = lampen === 2 ? (i ? [10, 34, 20] : [40, 10, 8]) : ([[44, 10, 8], [44, 30, 8], [8, 38, 22]] as Kleur[])[i]; b.verf(k, MAT.glans).rondel(x, y, 0.056, r, 12); b.verf(ZWART, MAT.mat); for (let j = 0; j < 6; j++) { const [p, q] = [j, j + 1].map(v => -0.35 + (v / 6) * (Math.PI + 0.7)), R = r * 1.12, d = 0.05 + r * 1.7, A = (a: number, z: number, m = 1): [number, number, number] => [x + Math.cos(a) * R * m, y + Math.sin(a) * R * m, z]; b.vlak(A(p, 0.05), A(p, d), A(q, d), A(q, 0.05)); b.vlak(A(q, 0.05, 0.97), A(q, d, 0.97), A(p, d, 0.97), A(p, 0.05, 0.97)); } }
}

/** Alle masten. De lampen zelf zijn donker; wat er brandt tekent src/amstelveen/beeld/levend.ts eroverheen. */
export function verkeerslichten(b: Bouwer) {
  LENZEN.length = 0; const paal = (h: number, r = 0.075) => { b.verf(GRIJS, MAT.glans).ring(0, 0, r * 1.9, r * 1.9, 0, 0.05, 8); const n = Math.round(h / 0.5); for (let i = 0; i < n; i++) b.verf(i % 2 ? WIT : ZWART, MAT.glans).ring(0, 0, r, r, (i * h) / n, ((i + 1) * h) / n, 8, 0, true); };
  const lens = (X: number, Y: number, w: number, x: number, h: number, q: { kruis: number; fase: number }, r: number, lampen = 3) => { for (let i = 0; i < lampen; i++) { const y = h + ((lampen * r * 3) / 2) - (i + 0.5) * r * 3, z = 0.075; LENZEN.push({ x: X + Math.cos(w) * x + Math.sin(w) * z, y: Y + Math.sin(w) * x - Math.cos(w) * z, h: y, kijkt: w - Math.PI / 2, kruis: q.kruis, fase: q.fase, plek: (lampen === 2 ? i * 2 : i) as 0 | 1 | 2, maat: r, loopt: lampen === 2 }); } };
  for (const q of STOPPEN) {
    const [rx, ry] = richting(q), l = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), w = Math.atan2(-ry, -rx) + Math.PI / 2, zet = (x: number, y: number) => b.zet(x, 0, -y, w), X = q.a[0] + ry * 0.75 + rx * 1.1, Y = q.a[1] - rx * 0.75 + ry * 1.1; // rechts van de weg, net voorbij de streep
    zet(X, Y); const hoog = q.mast ? 5.6 : 3.4; paal(hoog); kop(b, 0, q.mast ? 2.75 : 2.9, 0.105, !q.mast); lens(X, Y, w, 0, q.mast ? 2.75 : 2.9, q, 0.105); b.verf([40, 42, 44], MAT.mat).blok(-0.09, 1.0, 0.07, 0.09, 1.3, 0.16);
    if (q.mast) { b.verf(GRIJS, MAT.glans).staaf([0, 5.5, 0], [-q.mast, 5.95, 0], 0.06, 6).staaf([0, 4.6, 0], [-1.5, 5.6, 0], 0.035, 5); const n = Math.max(1, Math.round(q.mast / 3.6)); for (let i = 0; i < n; i++) { const x = -q.mast + 0.25 + (i * q.mast * 0.55), h = 5.5 - ((x + q.mast) / q.mast) * 0.4; kop(b, x, h, 0.145, true); lens(X, Y, w, x, h, q, 0.145); } }
    if (l > 7) { const x = q.b[0] - ry * 0.45 + rx * 1.1, y = q.b[1] + rx * 0.45 + ry * 1.1; zet(x, y); paal(3.4, 0.06); kop(b, 0, 2.9, 0.105, true); lens(x, y, w, 0, 2.9, q, 0.105); } }
  for (const o of OVERSTEKEN) for (const kant of [0, 1]) { const [a, c] = o.delen[kant ? o.delen.length - 1 : 0], [p, q] = kant ? [c, a] : [a, c], l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l, x = p[0] - dx * 0.7 + dy * 2.1, y = p[1] - dy * 0.7 - dx * 2.1, w = Math.atan2(dy, dx) + Math.PI / 2; // wie aan de overkant staat kijkt ertegenaan
    b.zet(x, 0, -y, w); paal(2.6, 0.055); kop(b, 0, 2.25, 0.1, false, 2); lens(x, y, w, 0, 2.25, o, 0.1, 2); b.verf([238, 190, 20], MAT.glans).blok(-0.07, 0.95, 0.05, 0.07, 1.17, 0.15); }
  b.zet();
}
