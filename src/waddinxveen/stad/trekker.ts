// De trekker die over de Brugweg tuft, met een ronde hooibaal achterop. Verzonnen ontwerp. De neus wijst naar +z, de wielen staan los zodat ze kunnen draaien.
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';

const LAK: Kleur = [40, 106, 108], DONKER: Kleur = [30, 32, 34], ROOM: Kleur = [230, 218, 184], RUBBER: Kleur = [34, 34, 36], HOOI: Kleur = [206, 172, 96], STAAL: Kleur = [120, 124, 126];
/** De assen: hoe ver naar voren, hoe groot het wiel, hoe breed, en hoe ver uit het midden. */
export const ASSEN = [{ z: -0.62, r: 0.84, b: 0.44, x: 0.86 }, { z: 1.62, r: 0.52, b: 0.3, x: 0.76 }] as const;
/** Waar de bestuurder zit, en hoe lang en breed de trekker is, voor zijn schaduw. */
export const ZIT = { voor: -0.42, y: 0.98 }, DOOS = { half: [1.02, 2.4], hoog: [1.5, 2.72], kap: [-0.45, 0.74, 0.86] } as const;

/** Een as met twee wielen, om het midden gebouwd. */
export function trekkerwielen(i: 0 | 1) {
  const k = new Bouwer(), { r, b, x } = ASSEN[i], n = 18, nop = i ? 14 : 16, punt = (a: number, s: number, u: number): P => [u, Math.sin(a) * s, Math.cos(a) * s];
  for (const kant of [-1, 1]) {
    const bi = kant * (x - b / 2), bu = kant * (x + b / 2), v = (p: P, q: P, s: P, t: P) => (kant > 0 ? k.vlak(p, q, s, t) : k.vlak(t, s, q, p));
    for (let j = 0; j < n; j++) { const a = (j / n) * 2 * Math.PI, c = ((j + 1) / n) * 2 * Math.PI, R = r * 0.95; k.verf(RUBBER); v(punt(c, R, bi), punt(a, R, bi), punt(a, R, bu), punt(c, R, bu)); v(punt(a, r * 0.62, bu), punt(c, r * 0.62, bu), punt(c, R, bu), punt(a, R, bu)); v(punt(a, R, bi), punt(c, R, bi), punt(c, r * 0.5, bi), punt(a, r * 0.5, bi)); k.verf(ROOM, MAT.glans); const diep = bu - kant * 0.1; v(punt(a, r * 0.14, diep), punt(c, r * 0.14, diep), punt(c, r * 0.62, bu), punt(a, r * 0.62, bu)); k.verf(LAK, MAT.glans).drie(punt(kant > 0 ? a : c, r * 0.14, diep + kant * 0.05), punt(kant > 0 ? c : a, r * 0.14, diep + kant * 0.05), [diep + kant * 0.07, 0, 0]); }
    k.verf(RUBBER); for (let j = 0; j < nop; j++) for (const s of [-1, 1]) { const a = ((j + (s > 0 ? 0.5 : 0)) / nop) * 2 * Math.PI, m = kant * x, e = m + s * b * 0.5, d = 0.075, h = 0.2; k.vlak(punt(a - d, r, m), punt(a + d, r, m), punt(a + d + h, r, e), punt(a - d + h, r, e)).vlak(punt(a - d, r * 0.93, m), punt(a - d, r, m), punt(a - d + h, r, e), punt(a - d + h, r * 0.93, e)).vlak(punt(a + d, r, m), punt(a + d, r * 0.93, m), punt(a + d + h, r * 0.93, e), punt(a + d + h, r, e)); } // de noppen, in een visgraat
    k.verf(DONKER); for (let j = 0; j < 6; j++) { const a = (j / 6) * 2 * Math.PI, op = (h: number, s: number): P => punt(a + h, r * s, bu - kant * (0.1 * ((0.62 - s) / 0.48) - 0.006)); v(op(-0.17, 0.3), op(0.17, 0.3), op(0.12, 0.47), op(-0.12, 0.47)); } // gaten in de velg, zodat je ziet dat hij draait
  }
  return k.bouw();
}

export function trekkerlijf() {
  const k = new Bouwer(), [A, V] = ASSEN; k.verf(DONKER, MAT.glans).blok(-0.2, 0.55, A.z - 0.5, 0.2, 1, 2.05).staaf([-A.x, A.r, A.z], [A.x, A.r, A.z], 0.14, 7).staaf([-V.x, V.r, V.z], [V.x, V.r, V.z], 0.08, 6);
  // de motorkap: voorin iets smaller en lager
  const kap = (x: number, y: number, z: number): P => [x * (z > 1 ? 0.3 : 0.36), y, z], z0 = 0.42, z1 = 2.2, y0 = 0.86, a = 1.5, b = 1.38, f = 0.09; k.verf(LAK, MAT.glans);
  for (const s of [-1, 1]) { const v = (...p: P[]) => k.vlak(...(s > 0 ? p : p.reverse())); v(kap(s, y0, z1), kap(s, y0, z0), kap(s, a - f, z0), kap(s, b - f, z1)); v(kap(s, b - f, z1), kap(s, a - f, z0), kap(s * 0.76, a, z0), kap(s * 0.76, b, z1)); k.verf(DONKER); for (let i = 0; i < 4; i++) v([s * (0.334 + 0.012 * i) + s * 0.01, 0.98 + i * 0.09, 1.72], [s * (0.352 + 0.004 * i) + s * 0.01, 0.98 + i * 0.09, 0.92], [s * (0.352 + 0.004 * i) + s * 0.01, 1.03 + i * 0.09, 0.92], [s * (0.334 + 0.012 * i) + s * 0.01, 1.03 + i * 0.09, 1.72]); k.verf(LAK, MAT.glans); }
  k.vlak(kap(-0.76, a, z0), kap(-0.76, b, z1), kap(0.76, b, z1), kap(0.76, a, z0)); k.verf(LAK, MAT.glans).vlak([-0.3, y0, z1], [0.3, y0, z1], [0.3, b - f, z1], [0.228, b, z1], [-0.228, b, z1], [-0.3, b - f, z1]).verf(DONKER); for (let i = 0; i < 5; i++) k.blok(-0.2, 0.92 + i * 0.075, z1, 0.2, 0.96 + i * 0.075, z1 + 0.02, 'a'); k.verf([255, 244, 214], MAT.lamp).rondel(-0.17, 1.33, z1 + 0.03, 0.055, 8).rondel(0.17, 1.33, z1 + 0.03, 0.055, 8);
  k.verf(STAAL, MAT.glans).staaf([0.42, 1.2, 1.15], [0.42, 2.5, 1.15], 0.045, 7).staaf([0.42, 2.48, 1.15], [0.42, 2.62, 1.07], 0.045, 7).verf(DONKER).staaf([0.42, 1.35, 1.15], [0.42, 1.85, 1.15], 0.075, 7).verf(DONKER).blok(-0.34, 0.4, z1 - 0.1, 0.34, 0.74, z1 + 0.12);
  // de vloer, de spatborden, de stoel en het stuur
  k.verf(DONKER, MAT.glans).blok(-0.62, 0.72, -1, 0.62, 0.8, 0.5).verf(LAK, MAT.glans); for (const s of [-1, 1]) for (let j = 0; j < 7; j++) { const p = (i: number, x: number): P => { const h = 0.35 + (i / 7) * 2.35, R = A.r + 0.1; return [s * x, A.r + Math.sin(h) * R, A.z + Math.cos(h) * R]; }, v = (...q: P[]) => k.vlak(...(s > 0 ? q : q.reverse())); v(p(j, 0.6), p(j, 1.08), p(j + 1, 1.08), p(j + 1, 0.6)); v(p(j, 0.6), p(j + 1, 0.6), [s * 0.6, 0.78, p(j + 1, 0)[2]], [s * 0.6, 0.78, p(j, 0)[2]]); }
  k.verf(DONKER).blok(-0.24, 0.98, -0.7, 0.24, 1.08, -0.22).blok(-0.24, 1.08, -0.76, 0.24, 1.55, -0.68).staaf([0, 0.8, 0.5], [0, 1.42, 0.2], 0.03, 5); for (let j = 0; j < 10; j++) { const p = (i: number): P => { const h = (i / 10) * 2 * Math.PI, y = Math.sin(h) * 0.19; return [Math.cos(h) * 0.19, 1.43 + y * 0.45, 0.2 + y * 0.89]; }; k.staaf(p(j), p(j + 1), 0.016, 4); }
  // het dak op vier stijlen, met een zwaailamp
  k.verf(DONKER, MAT.glans); for (const s of [-1, 1]) k.staaf([s * 0.62, 0.8, 0.42], [s * 0.6, 2.56, 0.18], 0.035, 5).staaf([s * 0.62, 1.55, -1.05], [s * 0.6, 2.56, -1.05], 0.035, 5); k.verf(ROOM, MAT.glans).blok(-0.72, 2.54, -1.22, 0.72, 2.64, 0.36).blok(-0.62, 2.64, -1.1, 0.62, 2.7, 0.24, 'o').verf([240, 140, 30], MAT.glans).ring(-0.48, -0.95, 0.06, 0.05, 2.7, 2.84, 8);
  // de ronde baal op de vork, en de driehoek voor wie langzaam rijdt
  { const n = 16, R = 0.62, y = 1.08, z = -1.78, L = 0.62, p = (i: number, x: number, r = R): P => { const h = (i / n) * 2 * Math.PI; return [x, y + Math.sin(h) * r, z + Math.cos(h) * r]; }; for (let i = 0; i < n; i++) { k.verf(i % 2 ? HOOI : [186, 150, 80]).vlak(p(i + 1, -L), p(i, -L), p(i, L), p(i + 1, L)); for (const s of [-1, 1]) for (const [u, w, t] of [[1, 0.66, 0], [0.66, 0.33, 1], [0.33, 0, 0]] as const) { k.verf(t ? [178, 142, 74] : HOOI); const q: P[] = [p(i, s * L, R * u), p(i + 1, s * L, R * u), p(i + 1, s * L, R * w), p(i, s * L, R * w)]; k.vlak(...(s < 0 ? q : q.reverse())); } } k.verf([230, 230, 224]); for (const x of [-0.36, 0, 0.36]) for (let i = 0; i < n; i++) k.vlak(p(i + 1, x - 0.02, R + 0.008), p(i, x - 0.02, R + 0.008), p(i, x + 0.02, R + 0.008), p(i + 1, x + 0.02, R + 0.008)); }
  k.verf(DONKER, MAT.glans); for (const s of [-1, 1]) k.staaf([s * 0.4, 0.5, -0.9], [s * 0.4, 0.44, -2.1], 0.04, 4); { const z = -1.24; k.verf([206, 44, 34], MAT.glans).vlak([0.24, 2.12, z], [-0.24, 2.12, z], [0, 2.52, z]).verf([246, 150, 40], MAT.glans).vlak([0.14, 2.18, z - 0.006], [-0.14, 2.18, z - 0.006], [0, 2.42, z - 0.006]); }
  return k.bouw();
}
