// Het duwschip met zand dat voor de hefbrug wacht. Verzonnen ontwerp en verzonnen naam; de boeg wijst naar +x, het water ligt op hoogte nul.
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { tekst } from '../../stad/letters';

const ROMP: Kleur = [36, 62, 66], ONDER: Kleur = [120, 48, 36], DEK: Kleur = [112, 116, 112], WIT: Kleur = [234, 234, 228], ZAND: Kleur = [198, 170, 122], RAND: Kleur = [214, 208, 190], GLAS: Kleur = [80, 96, 104], ROOD: Kleur = [178, 44, 38];
export function bouwSchip(k: Bouwer) {
  const L = 29, B = 4.1, omtrek = (m: number): [number, number][] => { const uit: [number, number][] = [[-L, -B * 0.72 * m], [-L + 2.2, -B * m]]; for (let i = 0; i <= 5; i++) { const t = i / 5; uit.push([L - 8 + 8 * Math.sin(t * Math.PI / 2) * (m < 1 ? 0.96 : 1), -B * m * Math.cos(t * Math.PI / 2) ** 0.75]); } return [...uit, ...uit.slice(0, -1).reverse().map(([x, z]): [number, number] => [x, -z])]; };
  const buiten = omtrek(1), binnen = omtrek(0.93), top = (x: number) => 1.15 + 0.95 * Math.max(0, (x - L + 9) / 9) ** 2 + 0.25 * Math.max(0, (-x - L + 5) / 5);
  const n = buiten.length; for (let i = 0; i < n; i++) { const [a, b] = [buiten[i], buiten[(i + 1) % n]], [c, d] = [binnen[i], binnen[(i + 1) % n]]; const q = (p0: P, p1: P, p2: P, p3: P) => k.vlak(p1, p0, p3, p2);
    k.verf(ONDER, MAT.mat); q([a[0], -0.7, a[1]], [b[0], -0.7, b[1]], [b[0], 0.22, b[1]], [a[0], 0.22, a[1]]); k.verf(ROMP, MAT.glans); q([a[0], 0.22, a[1]], [b[0], 0.22, b[1]], [b[0], top(b[0]), b[1]], [a[0], top(a[0]), a[1]]); k.verf(WIT); q([a[0], top(a[0]) - 0.16, a[1] * 1.004], [b[0], top(b[0]) - 0.16, b[1] * 1.004], [b[0], top(b[0]) + 0.02, b[1] * 1.004], [a[0], top(a[0]) + 0.02, a[1] * 1.004]);
    k.verf(DEK); k.vlak([b[0], top(b[0]), b[1]], [a[0], top(a[0]), a[1]], [c[0], top(c[0]) - 0.02, c[1]], [d[0], top(d[0]) - 0.02, d[1]]); }
  k.verf(DEK); for (let i = 1; i < n / 2 - 1; i++) { const a = binnen[i], b = binnen[i + 1]; k.vlak([a[0], top(a[0]) - 0.02, -a[1]], [b[0], top(b[0]) - 0.02, -b[1]], [b[0], top(b[0]) - 0.02, b[1]], [a[0], top(a[0]) - 0.02, a[1]]); }
  // het ruim met zes hopen zand
  const x0 = -18.5, x1 = 19.5, z = 3.15; k.verf(RAND).blok(x0 - 0.2, 1.1, -z - 0.16, x1 + 0.2, 2.02, -z, 'o').blok(x0 - 0.2, 1.1, z, x1 + 0.2, 2.02, z + 0.16, 'o').blok(x0 - 0.2, 1.1, -z, x0, 2.02, z, 'o').blok(x1, 1.1, -z, x1 + 0.2, 2.02, z, 'o');
  const nx = 24, nz = 6, hoog = (i: number, j: number) => { const u = i / nx, v = (j / nz) * 2 - 1, rand = Math.min(1, Math.min(i, nx - i) / 1.2) * (1 - Math.abs(v) ** 2.4); return 1.55 + rand * (0.95 + 0.5 * Math.sin(u * Math.PI * 12 + 0.6) + 0.12 * Math.sin(i * 2.3 + j * 1.7)); }, p = (i: number, j: number): P => [x0 + ((x1 - x0) * i) / nx, hoog(i, j), -z + (2 * z * j) / nz];
  k.verf(ZAND, MAT.steen); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.drie(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)).drie(p(i, j + 1), p(i + 1, j), p(i, j));
  // achterop de roef en de stuurhut
  k.verf(WIT).blok(-27.4, 1.1, -3, -20.6, 3.3, 3, 'o').verf([206, 206, 200]).blok(-27.7, 3.3, -3.3, -20.3, 3.44, 3.3).verf(WIT).blok(-25.6, 3.44, -2.2, -21.8, 4.2, 2.2, 'o').verf(GLAS, MAT.ruit).blok(-25.55, 4.2, -2.15, -21.85, 5.35, 2.15, 'bo').verf(WIT); for (const [a, b] of [[-25.6, -2.2], [-25.6, 2.2], [-21.8, -2.2], [-21.8, 2.2], [-23.7, -2.2], [-23.7, 2.2], [-21.8, 0], [-25.6, 0]]) k.staaf([a, 4.2, b], [a, 5.35, b], 0.07);
  k.verf(ROOD).blok(-26, 5.35, -2.5, -21.4, 5.55, 2.5).verf(GLAS, MAT.ruit); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = -26.7 + i * 1.55, zz = s * 3.012, q: P[] = [[x, 2.1, zz], [x + 1, 2.1, zz], [x + 1, 2.9, zz], [x, 2.9, zz]]; k.vlak(...(s > 0 ? q : q.reverse())); }
  k.verf([60, 62, 64]).staaf([-23.7, 5.55, 0], [-23.7, 8, 0], 0.05, 5).staaf([-23.7, 7, -0.8], [-23.7, 7, 0.8], 0.03, 4).verf(WIT).blok(-24.3, 5.9, -0.1, -23.1, 6.05, 0.1).verf([60, 62, 64]).ring(26.4, 0, 0.32, 0.26, 2.0, 2.7, 8).staaf([24.8, 1.9, 0], [24.8, 4.4, 0], 0.05, 5);
  for (const s of [-1, 1]) { k.verf(WIT, MAT.mat); for (let i = 0; i < 16; i++) k.staaf([-17 + i * 2.3, 1.15, s * 3.98], [-17 + i * 2.3, 2, s * 3.98], 0.025, 3); k.staaf([-17, 2, s * 3.98], [17.6, 2, s * 3.98], 0.025, 3); for (const x of [-24.6, -8, 8, 21]) k.verf([30, 32, 34]).ring(x, s * 4.24, 0.3, 0.3, 0.5, 1.0, 8); }
  k.verf(WIT); for (const s of [1, -1]) { k.zet(21.5, 0, s * 3.72, s > 0 ? 0.13 : Math.PI - 0.13); tekst(k, 'GOUDEN KORREL', -1.4, 1.02, 0.28, 0.34, 0.3, 0.05); } k.zet();
}
