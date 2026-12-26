// De trein door Waddinxveen: zelf bedacht, gebroken wit en petrolgroen met een oranje streep. Drie bakken van ruim eenentwintig meter: een kop, een middenbak met de stroomafnemer en een staart.
import { BufferGeometry } from 'three';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { tekst } from '../../stad/letters';
import { naar, RUIT } from './steen';
import { TREIN } from './trein';

type P = [number, number, number];
const WIT: Kleur = [232, 230, 220], PETROL: Kleur = [16, 92, 96], ORANJE: Kleur = [232, 112, 28], ZWART: Kleur = [24, 26, 30], DAK: Kleur = [150, 156, 158], BINNEN: Kleur = [255, 224, 176], MENS: Kleur[] = [[70, 74, 92], [96, 62, 54], [56, 78, 70], [104, 92, 74], [44, 48, 58]];
const EIND = TREIN.deel / 2;
/** De halve doorsnede, van onder naar boven: hoogte boven de rails en halve breedte. */
const SNEDE: [number, number][] = [[0.42, 1.24], [0.58, 1.38], [1.1, 1.44], [2.1, 1.44], [2.95, 1.39], [3.4, 1.2], [3.72, 0.84], [3.86, 0.42], [3.88, 0]];
const half = (y: number) => { let i = 0; while (i < SNEDE.length - 2 && SNEDE[i + 1][0] < y) i++; const [a, b] = [SNEDE[i], SNEDE[i + 1]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); };
/** Hoofd en schouders van wie er meerijdt. */
const REIZIGER: [number, number][] = (() => { const r: [number, number][] = [[0.235, -0.46], [0.245, -0.2], [0.215, -0.09], [0.13, -0.035], [0.062, -0.012], [0.058, 0.035], [0.088, 0.075], [0.108, 0.14], [0.104, 0.205], [0.074, 0.262], [0.028, 0.288]]; return [...r, ...[...r].reverse().map(([x, y]): [number, number] => [-x, y])]; })();
const kans = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/** De deuren zitten op deze plekken in elke bak, van het midden af gemeten. */
export const DEUREN = [-5.4, 4.6] as const;
const RAAM = [1.62, 2.72] as const;

/** De zijkanten tussen `van` en `tot`: de band met ramen, de groene onderkant met de oranje streep, en de deuren. `open`: de deuren staan open. */
function wanden(b: Bouwer, van: number, tot: number, deur: readonly number[], fijn: boolean, zaad: number, open: boolean) {
  for (const k of [-1, 1]) {
    const q = (z: number, y: number, uit = 0): P => [k * (half(y) + uit), y, z], oog: P = [k * 60, 1.9, 0], vak = (z0: number, y0: number, z1: number, y1: number, uit = 0) => { const h = [y0, ...SNEDE.map(p => p[0]).filter(y => y > y0 + 0.01 && y < y1 - 0.01), y1]; for (let i = 0; i < h.length - 1; i++) naar(b, oog, q(z0, h[i], uit), q(z1, h[i], uit), q(z1, h[i + 1], uit), q(z0, h[i + 1], uit)); };
    const glas = (z0: number, y0: number, z1: number, y1: number, uit = 0) => { b.verf(BINNEN, RUIT); const c = (y: number): Kleur => { const t = 0.34 + 0.66 * Math.min(1, Math.max(0, (y - 0.9) / 1.8)) ** 1.4; return [BINNEN[0] * t, BINNEN[1] * t, BINNEN[2] * t]; }, [A, B, C, D] = [q(z0, y0, uit), q(z1, y0, uit), q(z1, y1, uit), q(z0, y1, uit)], [o, t] = [c(y0), c(y1)]; if (k * (z1 - z0) < 0) b.drie(A, B, C, undefined, [o, o, t]).drie(A, C, D, undefined, [o, t, t]); else b.drie(A, C, B, undefined, [o, t, o]).drie(A, D, C, undefined, [o, t, t]); };
    b.verf(ZWART, MAT.glans); vak(van, 0.42, tot, 0.58); b.verf(PETROL, MAT.glans); vak(van, 0.58, tot, 1.34); b.verf(ORANJE, MAT.glans); vak(van, 1.34, tot, 1.44); b.verf(WIT, MAT.glans); vak(van, 1.44, tot, RAAM[0]); vak(van, RAAM[1], tot, 3.4); glas(van, RAAM[0], tot, RAAM[1]);
    b.verf(DAK, MAT.mat); for (let i = 5; i < SNEDE.length - 1; i++) naar(b, [k * 4, 60, 0], q(van, SNEDE[i][0]), q(tot, SNEDE[i][0]), q(tot, SNEDE[i + 1][0]), q(van, SNEDE[i + 1][0])); if (!fijn) { b.verf(ORANJE, MAT.glans); for (const d of deur) vak(d - 0.7, 0.62, d + 0.7, 2.86, 0.012); continue; }
    b.verf(PETROL, MAT.glans); vak(van, 3.12, tot, 3.2, 0.004);
    for (const d of deur) { // dubbele deuren in oranje, zodat je ze van ver ziet; open staan ze ernaast en zie je het licht van binnen
      b.verf([60, 64, 68], MAT.glans); vak(d - 0.78, 0.56, d + 0.78, 2.92, 0.008); const s0 = open ? 0.98 : 0.34; if (open) { b.verf([255, 226, 180], MAT.lamp); vak(d - 0.66, 2.7, d + 0.66, 2.78, 0.014); glas(d - 0.68, 0.72, d + 0.68, 2.7, 0.012); }
      for (const s of [-1, 1]) { const m = d + s * s0, uit = open ? 0.06 : 0.016; b.verf(ORANJE, MAT.glans); vak(m - 0.33, 0.66, m + 0.33, 2.84, uit); glas(m - 0.22, 1.12, m + 0.22, 2.66, uit + 0.006); } b.verf([255, 214, 90], MAT.lamp); vak(d - 0.09, 2.94, d + 0.09, 3.0, 0.014); }
    const vrij = (z: number, r: number) => z - r > van && z + r < tot && deur.every(d => Math.abs(z - d) > 0.8 + r);
    b.verf(ZWART, MAT.glans); for (let z = van + 0.12; z < tot; z += 1.86) if (vrij(z, 0.07)) vak(z - 0.06, RAAM[0], z + 0.06, RAAM[1], 0.006);
    for (let z = van + 0.7, i = 0; z < tot - 0.4; z += 0.93, i++) { if (kans(i + zaad * 13, k + 9) < 0.4 || !vrij(z, 0.2)) continue; const m = MENS[Math.floor(kans(i, k + zaad) * 5)], y = 1.62; b.verf(m, RUIT); const M = 0.94 + 0.12 * kans(i, k + 21), h = (j: number): P => { const [u, v] = REIZIGER[(j + REIZIGER.length) % REIZIGER.length]; return q(z + u * M, y + 0.46 + v * M, 0.007); }; for (let j = 0; j < REIZIGER.length; j++) naar(b, oog, q(z, y + 0.46, 0.007), h(j), h(j + 1)); }
  }
}
/** De harmonica tussen twee bakken. */
function koppeling(b: Bouwer, s: number) { const z0 = s * (EIND - 0.42), z1 = s * (EIND + 0.03); b.verf([44, 46, 52], MAT.mat); for (const k of [-1, 1]) for (let i = 0; i < SNEDE.length - 1; i++) { const [y0, x0] = SNEDE[i], [y1, x1] = SNEDE[i + 1]; naar(b, [k * 60, y0 < 2.9 ? 1.8 : 60, z0], [k * x0 * 0.9, y0 * 0.97 + 0.06, z0], [k * x0 * 0.9, y0 * 0.97 + 0.06, z1], [k * x1 * 0.9, y1 * 0.97 + 0.06, z1], [k * x1 * 0.9, y1 * 0.97 + 0.06, z0]); } }
/** Een draaistel met vier wielen. */
const draaistel = (b: Bouwer, z: number, fijn: boolean) => { b.verf([40, 42, 46], MAT.mat).blok(-1.12, 0.2, z - 1.55, 1.12, 0.66, z + 1.55, 'b'); if (fijn) for (const s of [-1, 1]) for (const d of [-1.15, 1.15]) b.verf([112, 108, 102], MAT.glans).staaf([s * 0.98, 0.42, z + d], [s * 1.14, 0.42, z + d], 0.42, 12); };
const kast = (b: Bouwer, z0: number, z1: number) => b.verf([176, 180, 180], MAT.glans).blok(-0.82, 3.7, z0, 0.82, 4.12, z1, 'o').verf([120, 126, 130], MAT.glans).blok(-0.6, 4.12, z0 + 0.25, 0.6, 4.15, z1 - 0.25, 'o');
/** De stroomafnemer: een halve schaar tegen de rijdraad, die op 5,45 meter hangt. */
function stroom(b: Bouwer, z: number) { b.verf([70, 72, 78], MAT.glans).blok(-0.6, 3.9, z - 0.7, 0.6, 4.02, z + 0.7, 'o'); for (const s of [-1, 1]) { b.staaf([s * 0.42, 4.0, z - 0.6], [s * 0.3, 4.75, z + 0.75], 0.035, 4).staaf([s * 0.3, 4.75, z + 0.75], [s * 0.18, 5.38, z - 0.35], 0.028, 4); } b.verf([44, 44, 46]).staaf([-0.82, 5.42, z - 0.35], [0.82, 5.42, z - 0.35], 0.035, 4).staaf([-0.82, 5.42, z - 0.1], [0.82, 5.42, z - 0.1], 0.03, 4); }

/** De bak in het midden. */
export function treinbak(fijn: boolean, open = false): BufferGeometry { const b = new Bouwer(); wanden(b, -EIND + 0.42, EIND - 0.42, DEUREN, fijn, 1, open); for (const s of [-1, 1]) { koppeling(b, s); draaistel(b, s * 7.4, fijn); } kast(b, -4.2, -0.6); kast(b, 6.2, 8.8); stroom(b, 2.6); return b.bouw(); }

/** De kop: een schuine neus met een grote donkere voorruit. +z is de rijrichting. `voor`: rijdt voorop, met witte lampen en de bestemming; anders hangt hij achteraan met rode. */
export function treinkop(fijn: boolean, voor: boolean, heen: string, open = false): BufferGeometry {
  const b = new Bouwer(), Z0 = 7.7; wanden(b, -EIND + 0.42, Z0, DEUREN, fijn, voor ? 3 : 5, open); koppeling(b, -1); draaistel(b, -7.4, fijn); draaistel(b, 6.6, fijn); kast(b, -8.6, -6.4); kast(b, -1.6, 2.4);
  const Y = [0.42, 0.58, 0.9, 1.34, 1.44, 1.62, 2.1, 2.6, 2.95, 3.4, 3.72, 3.86, 3.88], neus = (y: number) => { const l: [number, number][] = [[0.42, 10.1], [0.9, 10.66], [1.44, 10.6], [2.1, 10.16], [2.95, 9.4], [3.4, 8.86], [3.72, 8.3], [3.88, 7.72]]; let i = 0; while (i < l.length - 2 && l[i + 1][0] < y) i++; const [p, q] = [l[i], l[i + 1]]; return p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0]); };
  const n = fijn ? 8 : 4, punt = (y: number, a: number): P => { const c = Math.abs(Math.cos(a)) ** 0.46, s = Math.abs(Math.sin(a)) ** 0.66; return [Math.sign(Math.cos(a)) * half(y) * c, y, Z0 + (neus(y) - Z0) * s]; }, normaal = (y: number, a: number): P => { const e = 0.02, p = punt(Math.max(0.43, y - e), a), q = punt(Math.min(3.87, y + e), a), r = punt(y, a - e), t = punt(y, a + e), u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [t[0] - r[0], t[1] - r[1], t[2] - r[2]], N = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...N) || 1, om = N[0] * punt(y, a)[0] + N[2] + 0.2 * N[1] < 0 ? -1 : 1; return [(N[0] / l) * om, (N[1] / l) * om, (N[2] / l) * om]; };
  for (let i = 0; i < Y.length - 1; i++) for (let j = 0; j < 2 * n; j++) { const [y0, y1] = [Y[i], Y[i + 1]], a = (v: number) => (v / (2 * n)) * Math.PI, m = (j + 0.5) / n - 1, ruit = y0 > 1.6 && y1 < 3.41 && Math.abs(m) < 0.8;
    b.verf(y0 < 0.5 ? ZWART : ruit ? [42, 44, 50] : y0 > 3.35 ? DAK : y0 < 1.3 ? PETROL : y0 < 1.4 ? ORANJE : Math.abs(m) < 0.8 ? ZWART : WIT, ruit ? RUIT : y0 > 3.35 ? MAT.mat : MAT.glans); const [p, q, r, t] = [punt(y0, a(j)), punt(y0, a(j + 1)), punt(y1, a(j + 1)), punt(y1, a(j))], N = [normaal(y0, a(j)), normaal(y0, a(j + 1)), normaal(y1, a(j + 1)), normaal(y1, a(j))]; b.drie(p, r, q, [N[0], N[2], N[1]]).drie(p, t, r, [N[0], N[3], N[2]]); }
  if (!fijn) return b.bouw(); const op = (x: number, y: number, uit: number): P => { const a = Math.acos(Math.sign(x) * Math.min(1, Math.abs(x) / half(y)) ** (1 / 0.46)), p = punt(y, a); return [x, y, p[2] + uit]; };
  b.verf(voor ? [255, 250, 236] : [255, 34, 24], MAT.lamp); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x0 = s * (0.7 + i * 0.13), x1 = s * (0.82 + i * 0.13); naar(b, [0, 1.1, 60], op(x0, 1.05, 0.02), op(x1, 1.07, 0.02), op(x1, 1.17, 0.02), op(x0, 1.15, 0.02)); }
  b.verf([14, 14, 16]).blok(-0.95, 2.98, 9.0, 0.95, 3.28, 9.36, 'r'); if (voor) { b.verf([255, 176, 56], MAT.lamp); tekst(b, heen, 0, 3.05, 9.37, 0.17, 0.32, 0.024); } else { b.verf([255, 176, 56], MAT.lamp); tekst(b, heen, 0, 3.05, 9.37, 0.17, 0.32, 0.024); }
  b.verf(ZWART).staaf([-0.55, 1.68, op(-0.55, 1.68, 0)[2] + 0.02], [0.3, 2.5, op(0.3, 2.5, 0)[2] + 0.03], 0.016, 3).blok(-0.22, 0.5, 10.1, 0.22, 0.86, 10.72); for (const s of [-1, 1]) b.verf(ZWART, MAT.glans).staaf([s * 1.36, 2.62, 8.4], [s * 1.62, 2.56, 8.7], 0.022, 4).blok(s * 1.62 - 0.07, 2.2, 8.62, s * 1.62 + 0.07, 2.6, 8.72); return b.bouw();
}
