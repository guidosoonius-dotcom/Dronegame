// De tram van Delft: zelf bedacht, wit met Delfts blauwe tegels. Vier bakken van 8,7 meter met een harmonica ertussen; de rails liggen ook hier.
import { BufferGeometry } from 'three';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { tekst } from '../../stad/letters';
import { dek } from './brug';
import { BANEN, TRAM } from './kruisen';
import { naar, RUIT } from './steen';

type P = [number, number, number];
const WIT: Kleur = [240, 242, 238], BLAUW: Kleur = [30, 66, 142], LICHT: Kleur = [116, 152, 204], ZWART: Kleur = [26, 28, 32], DAK: Kleur = [206, 210, 212], BINNEN: Kleur = [255, 220, 164], MENS: Kleur[] = [[70, 74, 92], [96, 62, 54], [56, 78, 70], [104, 92, 74]];
const EIND = TRAM.deel / 2;
/** De halve doorsnede, van onder naar boven: hoogte en halve breedte. */
const SNEDE: [number, number][] = [[0.24, 1.16], [0.36, 1.25], [0.98, 1.3], [2.44, 1.26], [2.8, 1.16], [3.02, 0.94], [3.13, 0.52], [3.15, 0]];
const half = (y: number) => { let i = 0; while (i < SNEDE.length - 2 && SNEDE[i + 1][0] < y) i++; const [a, b] = [SNEDE[i], SNEDE[i + 1]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); };
/** Hoofd en schouders van wie er meerijdt, om de klok, met de hals op nul: links en rechts zijn gelijk. */
const REIZIGER: [number, number][] = (() => { const r: [number, number][] = [[0.235, -0.46], [0.245, -0.2], [0.215, -0.09], [0.13, -0.035], [0.062, -0.012], [0.058, 0.035], [0.088, 0.075], [0.108, 0.14], [0.104, 0.205], [0.074, 0.262], [0.028, 0.288]]; return [...r, ...[...r].reverse().map(([x, y]): [number, number] => [-x, y])]; })();
const kans = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Een tegel van een Delfts blauw tableau: een figuur in het midden en in elke hoek een ossenkopje. `p` geeft de plek op de zijkant voor een punt op de tegel, van -0,5 tot 0,5. */
function tegel(b: Bouwer, p: (u: number, v: number) => P, oog: P, soort: number) {
  const v = (k: Kleur, ...l: [number, number][]) => { b.verf(k, MAT.glans); if (l.length === 3) { const [x, y, z] = l.map(q => p(...q)); naar(b, oog, x, y, z); } else naar(b, oog, ...l.map(q => p(...q))); };
  for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v(BLAUW, [s * 0.47, t * 0.47], [s * 0.3, t * 0.44], [s * 0.34, t * 0.34], [s * 0.44, t * 0.3]); v(LICHT, [s * 0.33, t * 0.33], [s * 0.25, t * 0.3], [s * 0.3, t * 0.25]); }
  if (soort === 0) for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI, P2 = (r: number, h: number): [number, number] => [Math.cos(a + h) * r, Math.sin(a + h) * r]; v(i % 2 ? LICHT : BLAUW, P2(0.05, 0), P2(0.19, -0.3), P2(0.3, 0), P2(0.19, 0.3)); } // een bloem
  else if (soort === 1) { v(BLAUW, [-0.26, -0.1], [0.24, -0.1], [0.17, -0.22], [-0.18, -0.22]); v(BLAUW, [-0.015, -0.1], [0.015, -0.1], [0.015, 0.3], [-0.015, 0.3]); v(LICHT, [0.03, -0.06], [0.24, -0.04], [0.03, 0.27]); v(BLAUW, [-0.03, -0.06], [-0.17, -0.04], [-0.03, 0.2]); for (const x of [-0.24, 0, 0.24]) v(LICHT, [x - 0.09, -0.29], [x, -0.25], [x + 0.09, -0.29], [x, -0.27]); } // een schip
  else if (soort === 2) { v(BLAUW, [-0.12, -0.3], [0.12, -0.3], [0.075, 0.08], [-0.075, 0.08]); v(BLAUW, [-0.085, 0.08], [0.085, 0.08], [0, 0.17]); for (let i = 0; i < 4; i++) { const a = 0.55 + (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), q = (r: number, w: number): [number, number] => [c * r - s * w, 0.1 + s * r + c * w]; v(LICHT, q(0.03, 0), q(0.31, 0), q(0.31, 0.075), q(0.07, 0.075)); } } // een molen
  else if (soort === 3) { v(BLAUW, [-0.17, 0.0], [-0.02, -0.12], [0.14, -0.06], [0.1, 0.07], [-0.06, 0.09]); v(BLAUW, [0.1, 0.07], [0.14, -0.06], [0.23, 0.08]); v(BLAUW, [0.21, 0.09], [0.21, 0.05], [0.3, 0.06]); v(LICHT, [-0.1, 0.05], [0.05, 0.04], [-0.14, 0.27]); v(LICHT, [-0.16, 0.02], [-0.15, -0.05], [-0.33, -0.05], [-0.32, 0.03]); } // een vogel
  else if (soort === 4) { v(LICHT, [-0.014, -0.3], [0.014, -0.3], [0.014, 0], [-0.014, 0]); for (const s of [-1, 1]) { v(LICHT, [0, -0.28], [s * 0.2, -0.12], [s * 0.15, 0.04], [s * 0.05, -0.16]); v(BLAUW, [0, 0], [s * 0.13, 0.06], [s * 0.12, 0.28], [s * 0.05, 0.16], [0, 0.29]); } } // een tulp
  else { v(BLAUW, [-0.09, -0.06], [0.09, -0.06], [0.1, 0.05], [0, 0.1], [-0.1, 0.05]); for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v(BLAUW, [s * 0.05, t * 0.04 + 0.02], [s * 0.08, t * 0.01 + 0.02], [s * 0.24, t * 0.17 + 0.02], [s * 0.21, t * 0.2 + 0.02]); v(LICHT, ...Array.from({ length: 6 }, (_, i): [number, number] => { const a = (i / 6) * 2 * Math.PI; return [s * 0.23 + Math.cos(a) * 0.095, t * 0.19 + 0.02 + Math.sin(a) * 0.045]; })); } } // en op één tegel een drone
}
/** Op deze tegel zit de drone: bak, kant en hoeveelste. */
export const GRAPJE = { z: 0.29, h: 0.66 };

/** De zijkanten met ramen, deuren en tegels, tussen `van` en `tot`. `deur`: waar het midden van een deur zit. */
function wanden(b: Bouwer, van: number, tot: number, deur: number[], fijn: boolean, zaad: number) {
  for (const k of [-1, 1]) {
    const q = (z: number, y: number, uit = 0): P => [k * (half(y) + uit), y, z], oog: P = [k * 60, 1.6, 0], vak = (z0: number, y0: number, z1: number, y1: number, uit = 0) => { const h = [y0, ...SNEDE.map(p => p[0]).filter(y => y > y0 + 0.01 && y < y1 - 0.01), y1]; for (let i = 0; i < h.length - 1; i++) naar(b, oog, q(z0, h[i], uit), q(z1, h[i], uit), q(z1, h[i + 1], uit), q(z0, h[i + 1], uit)); };
    const glas = (z0: number, y0: number, z1: number, y1: number, uit = 0) => { b.verf(BINNEN, RUIT); const c = (y: number): Kleur => { const t = 0.34 + 0.66 * Math.min(1, Math.max(0, (y - 0.5) / 1.9)) ** 1.4; return [BINNEN[0] * t, BINNEN[1] * t, BINNEN[2] * t]; }, [A, B, C, D] = [q(z0, y0, uit), q(z1, y0, uit), q(z1, y1, uit), q(z0, y1, uit)], [o, t] = [c(y0), c(y1)]; if (k * (z1 - z0) < 0) b.drie(A, B, C, undefined, [o, o, t]).drie(A, C, D, undefined, [o, t, t]); else b.drie(A, C, B, undefined, [o, t, o]).drie(A, D, C, undefined, [o, t, t]); }; // onderin is het donkerder dan bij de lampen in het plafond
    b.verf(ZWART, MAT.glans); vak(van, 0.24, tot, 0.36); b.verf(WIT, MAT.glans); vak(van, 0.36, tot, 0.98); vak(van, 2.44, tot, 2.8); b.verf(BLAUW, MAT.glans); vak(van, 0.98, tot, 1.04, 0.004);
    glas(van, 1.04, tot, 2.44); b.verf(DAK, MAT.glans); for (let i = 4; i < SNEDE.length - 1; i++) naar(b, [k * 4, 60, 0], q(van, SNEDE[i][0]), q(tot, SNEDE[i][0]), q(tot, SNEDE[i + 1][0]), q(van, SNEDE[i + 1][0]));
    if (!fijn) { b.verf(LICHT, MAT.glans); vak(van + 0.2, 0.44, tot - 0.2, 0.9, 0.006); continue; }
    b.verf(LICHT, MAT.glans); vak(van, 2.5, tot, 2.56, 0.004); b.verf(BLAUW, MAT.glans); vak(van, 2.6, tot, 2.62, 0.004);
    for (const d of deur) { // dubbele deur: glas tot de vloer, in een blauwe rand
      b.verf(BLAUW, MAT.glans); vak(d - 0.74, 0.36, d + 0.74, 2.46, 0.012); for (const s of [-1, 1]) { glas(d + s * 0.35 - 0.31, 0.46, d + s * 0.35 + 0.31, 0.98, 0.02); glas(d + s * 0.35 - 0.31, 0.98, d + s * 0.35 + 0.31, 2.38, 0.02); } b.verf([255, 214, 90], MAT.lamp); vak(d - 0.05, 1.16, d + 0.05, 1.22, 0.026); }
    const vrij = (z: number, r: number) => z - r > van && z + r < tot && deur.every(d => Math.abs(z - d) > 0.76 + r); let nr = 0;
    for (let z = van + 0.33; z < tot; z += 0.585) if (vrij(z, 0.28)) { const m = nr++; tegel(b, (u, v) => q(z - k * u * 0.56, 0.67 + v * 0.56, 0.006), oog, zaad === 1 && k === 1 && Math.abs(z - GRAPJE.z) < 0.3 ? 5 : Math.floor(kans(m + zaad * 7, k + 3) * 5)); }
    for (let z = van + 1.45; z < tot; z += 1.45) if (vrij(z, 0.05)) { b.verf(ZWART, MAT.glans); vak(z - 0.045, 1.04, z + 0.045, 2.44, 0.006); } // stijlen tussen de ramen
    for (let z = van + 0.5, i = 0; z < tot - 0.3; z += 0.72, i++) { if (kans(i + zaad * 13, k + 9) < 0.42) continue; const m = MENS[Math.floor(kans(i, k + zaad) * 4)], y = 1.06 + 0.42 * Number(deur.some(d => Math.abs(d - z) < 0.8)), uit = deur.some(d => Math.abs(d - z) < 0.75) ? 0.026 : 0.007; if (!vrij(z, 0) && kans(i, 5 + k) < 0.5) continue; // wie er zit of staat, als donkere schim achter het raam
      b.verf(m, RUIT); const M = 0.94 + 0.12 * kans(i, k + 21), h = (j: number): P => { const [u, v] = REIZIGER[(j + REIZIGER.length) % REIZIGER.length]; return q(z + u * M, y + 0.46 + v * M, uit); }; for (let j = 0; j < REIZIGER.length; j++) naar(b, oog, q(z, y + 0.46, uit), h(j), h(j + 1)); }
  }
}
/** De harmonica aan het eind van een bak, en de as daar vlakbij. */
function koppeling(b: Bouwer, s: number) {
  const z0 = s * (EIND - 0.34), z1 = s * (EIND + 0.02); b.verf([46, 48, 54], MAT.mat); for (const k of [-1, 1]) for (let i = 0; i < SNEDE.length - 1; i++) { const [y0, x0] = SNEDE[i], [y1, x1] = SNEDE[i + 1]; naar(b, [k * 60, y0 < 2.5 ? 1.5 : 60, z0], [k * x0 * 0.93, y0 * 0.98 + 0.03, z0], [k * x0 * 0.93, y0 * 0.98 + 0.03, z1], [k * x1 * 0.93, y1 * 0.98 + 0.03, z1], [k * x1 * 0.93, y1 * 0.98 + 0.03, z0]); }
}
const wielen = (b: Bouwer, z: number) => { b.verf(ZWART, MAT.mat).blok(-1.0, 0.05, z - 0.9, 1.0, 0.36, z + 0.9, 'b').verf([120, 122, 126], MAT.glans); for (const s of [-1, 1]) for (const d of [-0.6, 0.6]) b.staaf([s * 1.02, 0.29, z + d], [s * 1.08, 0.29, z + d], 0.26, 10); };
const kast = (b: Bouwer, z0: number, z1: number) => b.verf([176, 182, 186], MAT.glans).blok(-0.78, 3.06, z0, 0.78, 3.38, z1, 'o').verf([120, 126, 132], MAT.glans).blok(-0.6, 3.38, z0 + 0.2, 0.6, 3.41, z1 - 0.2, 'o');

/** Een bak in het midden, met twee deuren aan elke kant. */
export function trambak(fijn: boolean, zaad: number): BufferGeometry { const b = new Bouwer(); wanden(b, -EIND + 0.34, EIND - 0.34, [-1.75, 1.95], fijn, zaad); for (const s of [-1, 1]) koppeling(b, s); if (fijn) { wielen(b, 0); kast(b, -1.6, 1.7); } return b.bouw(); }

/** De kop: een ronde neus met een grote voorruit. +z is de rijrichting. `voor`: rijdt voorop, met witte lampen en zijn bestemming; anders hangt hij achteraan met rode. */
export function tramkop(fijn: boolean, voor: boolean, heen: string): BufferGeometry {
  const b = new Bouwer(), Z0 = 2.7; wanden(b, -EIND + 0.34, Z0, [-1.7, 1.55], fijn, voor ? 3 : 4); koppeling(b, -1); if (fijn) { wielen(b, 1.2); kast(b, -2.6, 0.6); }
  const Y = [0.24, 0.36, 0.62, 0.98, 1.12, 1.6, 2.1, 2.44, 2.8, 3.02, 3.13, 3.15], neus = (y: number) => { const l: [number, number][] = [[0.24, 4.34], [0.62, 4.6], [0.98, 4.62], [1.6, 4.48], [2.44, 4.06], [2.8, 3.76], [3.02, 3.4], [3.15, 2.72]]; let i = 0; while (i < l.length - 2 && l[i + 1][0] < y) i++; const [p, q] = [l[i], l[i + 1]]; return p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0]); };
  const n = fijn ? 7 : 4, punt = (y: number, a: number): P => { const c = Math.abs(Math.cos(a)) ** 0.5, s = Math.abs(Math.sin(a)) ** 0.62; return [Math.sign(Math.cos(a)) * half(y) * c, y, Z0 + (neus(y) - Z0) * s]; }, normaal = (y: number, a: number): P => { const e = 0.02, p = punt(Math.max(0.25, y - e), a), q = punt(Math.min(3.14, y + e), a), r = punt(y, a - e), t = punt(y, a + e), u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [t[0] - r[0], t[1] - r[1], t[2] - r[2]], N = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...N) || 1, om = N[0] * punt(y, a)[0] + N[2] + 0.2 * N[1] < 0 ? -1 : 1; return [(N[0] / l) * om, (N[1] / l) * om, (N[2] / l) * om]; };
  for (let i = 0; i < Y.length - 1; i++) for (let j = 0; j < 2 * n; j++) { const [y0, y1] = [Y[i], Y[i + 1]], a = (v: number) => (v / (2 * n)) * Math.PI, m = (j + 0.5) / n - 1, ruit = y0 > 1.1 && y1 < 2.81 && Math.abs(m) < (y0 > 1.5 ? 0.94 : 0.72);
    b.verf(y0 < 0.35 ? ZWART : ruit ? [44, 46, 52] : y0 > 3.0 ? DAK : y0 > 0.97 && y0 < 1.1 ? BLAUW : WIT, ruit ? RUIT : MAT.glans); const [p, q, r, t] = [punt(y0, a(j)), punt(y0, a(j + 1)), punt(y1, a(j + 1)), punt(y1, a(j))], N = [normaal(y0, a(j)), normaal(y0, a(j + 1)), normaal(y1, a(j + 1)), normaal(y1, a(j))]; b.drie(p, r, q, [N[0], N[2], N[1]]).drie(p, t, r, [N[0], N[3], N[2]]); }
  if (!fijn) return b.bouw(); const op = (x: number, y: number, uit: number): P => { const a = Math.acos(Math.sign(x) * Math.min(1, Math.abs(x) / half(y)) ** 2), p = punt(y, a); return [x, y, p[2] + uit]; };
  b.verf(voor ? [255, 250, 236] : [255, 34, 24], MAT.lamp); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x0 = s * (0.62 + i * 0.13), x1 = s * (0.75 + i * 0.13); naar(b, [0, 0.8, 60], op(x0, 0.74, 0.02), op(x1, 0.76, 0.02), op(x1, 0.83, 0.02), op(x0, 0.81, 0.02)); }
  [4, 1, 0, 2, 3].forEach((soort, i) => tegel(b, (u, v) => op((i - 2) * 0.42 + u * 0.4, 0.6 + v * 0.4, 0.012), [0, 0.6, 60], soort));
  b.verf([14, 14, 16]).blok(-0.86, 2.5, 3.62, 0.86, 2.76, 3.98, 'r'); if (voor) { b.verf([255, 176, 56], MAT.lamp); tekst(b, heen, 0, 2.565, 3.99, 0.15, 0.32, 0.02); }
  b.verf(ZWART).staaf([-0.5, 1.16, op(-0.5, 1.16, 0)[2] + 0.02], [0.28, 1.9, op(0.28, 1.9, 0)[2] + 0.03], 0.014, 3); for (const s of [-1, 1]) b.verf(ZWART, MAT.glans).staaf([s * 1.2, 2.3, 3.1], [s * 1.5, 2.2, 3.5], 0.02, 4).blok(s * 1.5 - 0.07, 1.86, 3.44, s * 1.5 + 0.07, 2.24, 3.54); return b.bouw();
}

/** De rails in de straat, tot waar de brug begint; op de brug liggen ze in het dek. Met de rijdraad erboven. */
export function tramrails(b: Bouwer) {
  const l = BANEN[2], stap = 5, was = b.zweeft, draad = (x: number, z: number) => { const h = dek(x, -z); return h === null ? 5.5 : 5.7 + h; }; b.zweeft = true; b.zet();
  for (let i = 0; i < l.n; i += stap) { const j = (i + stap) % l.n, k = (v: number) => (v + l.n) % l.n, [x0, z0, x1, z1] = [l.x[i], l.z[i], l.x[j], l.z[j]]; if (Math.max(Math.abs(x0), Math.abs(z0), Math.abs(x1), Math.abs(z1)) > 456) continue;
    const n = (q: number) => { const dx = l.x[k(q + 1)] - l.x[k(q - 1)], dz = l.z[k(q + 1)] - l.z[k(q - 1)], r = Math.hypot(dx, dz); return [-dz / r, dx / r]; }, [a0, b0] = n(i), [a1, b1] = n(j), op = dek(x0, -z0) !== null, op1 = dek(x1, -z1) !== null; if (op && op1) continue;
    b.verf([176, 172, 164], MAT.glans); for (const s of [-1, 1]) { const u = s * 0.72, w = 0.036, y = 0.022; b.vlak([x0 + a0 * (u - w), y, z0 + b0 * (u - w)], [x1 + a1 * (u - w), y, z1 + b1 * (u - w)], [x1 + a1 * (u + w), y, z1 + b1 * (u + w)], [x0 + a0 * (u + w), y, z0 + b0 * (u + w)]); }
    b.verf([40, 40, 42]).staaf([x0, draad(x0, z0), z0], [x1, draad(x1, z1), z1], 0.016, 3); }
  b.zweeft = was;
}
