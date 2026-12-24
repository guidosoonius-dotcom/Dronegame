// Fietsen. Dezelfde fiets rijdt rond (src/beeld/volk.ts), staat in de rekken en leunt in de straten.
import { BufferAttribute, BufferGeometry } from 'three';
import type { Groep } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { TRAP } from './mens';

type V = [number, number, number];
/** Een stadsfiets: voorwiel naar +z. In de verte zonder spaken en kleine dingen. `bak`: een bakfiets, met een kist voorop en een klein voorwiel. */
export function fietsvorm(dicht: boolean, bak = false) {
  const WIT: Kleur = [255, 255, 255], ZWART: Kleur = [24, 24, 26], CHROOM: Kleur = [186, 190, 194], delen: Bouwer[] = [0, 1, 2, 3].map(() => new Bouwer()), [f, a, v, t] = delen, m = dicht ? 18 : 10, VR = bak ? 0.25 : 0.34, VZ = bak ? 1.52 : 0.54;
  for (const [b, z, R] of [[a, -0.54, 0.34], [v, VZ, VR]] as const) { const e = R - 0.34, P = (h: number, r: number, x: number): V => [x, R + Math.sin(h) * r, z + Math.cos(h) * r];
    for (let i = 0; i < m; i++) { const p = (i / m) * 2 * Math.PI, q = ((i + 1) / m) * 2 * Math.PI, ring = (r0: number, x0: number, r1: number, x1: number) => b.vlak(P(p, r0 + e, x0), P(p, r1 + e, x1), P(q, r1 + e, x1), P(q, r0 + e, x0)); b.verf(ZWART); ring(0.318, 0.018, 0.34, 0); ring(0.34, 0, 0.318, -0.018); if (dicht) { b.verf(CHROOM, MAT.glans); ring(0.3, 0.012, 0.318, 0.018); ring(0.318, -0.018, 0.3, -0.012); ring(0.3, -0.012, 0.3, 0.012); } else { b.verf([90, 92, 96]); ring(0.3, 0, 0.318, 0.016); } }
    const n = dicht ? 14 : 0; b.verf(CHROOM, MAT.glans); for (let i = 0; i < n; i++) { const h = (i / n) * 2 * Math.PI, d = 0.0022, r = 0.3 + e; b.vlak(P(h - 0.12, 0.02, i % 2 ? 0.03 : -0.03), P(h - d / 0.3, r, 0), P(h + d / 0.3, r, 0), P(h - 0.02, 0.02, i % 2 ? 0.03 : -0.03)); } if (dicht) b.staaf([-0.045, R, z], [0.045, R, z], 0.018, 6); }
  const z = dicht ? 6 : 3; f.verf(WIT, MAT.glans).staaf([0, 0.3, -0.12], [0, 0.86, -0.2], 0.017, z);
  if (bak) f.staaf([0, 0.29, -0.12], [0, 0.27, 1.34], 0.022, z).staaf([0, 0.56, -0.15], [0, 0.62, 0.36], 0.02, z).staaf([0, 0.3, 0.42], [0, 0.98, 0.33], 0.018, z).staaf([0, 0.27, 1.34], [0, 0.56, 1.5], 0.02, z); else f.staaf([0, 0.33, -0.1], [0, 0.5, 0.24], 0.02, z).staaf([0, 0.5, 0.24], [0, 0.8, 0.37], 0.02, z).staaf([0, 0.68, 0.42], [0, 0.98, 0.33], 0.018, z);
  for (const s of dicht ? [-1, 1] : [0]) { f.staaf([s * 0.05, 0.34, -0.54], [s * 0.02, 0.3, -0.12], 0.009, 4).staaf([s * 0.05, 0.34, -0.54], [s * 0.02, 0.72, -0.18], 0.008, 4); if (bak) f.staaf([s * 0.05, 0.25, 1.52], [s * 0.03, 0.54, 1.5], 0.011, 4); else f.staaf([s * 0.05, 0.34, 0.54], [s * 0.03, 0.68, 0.42], 0.011, 4); }
  f.verf(ZWART); const boog = (zz: number, h0: number, h1: number, R = 0.34) => { const n = dicht ? 7 : 3; for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map(j => h0 + ((h1 - h0) * j) / n), P = (h: number, x: number): V => [x, R + Math.sin(h) * (R + 0.028), zz + Math.cos(h) * (R + 0.028)]; f.vlak(P(p, -0.026), P(p, 0.026), P(q, 0.026), P(q, -0.026)).vlak(P(q, -0.026), P(q, 0.026), P(p, 0.026), P(p, -0.026)); } }; boog(-0.54, 0.55, 3.0); boog(VZ, 0.9, 2.45, VR); // spatborden
  f.staaf([0, 0.98, 0.33], [0, 1.06, 0.31], 0.013, 4).verf(CHROOM, MAT.glans); for (const s of [-1, 1]) f.staaf([0, 1.06, 0.33], [s * 0.2, 1.09, 0.36], 0.011, dicht ? 5 : 3).staaf([s * 0.2, 1.09, 0.36], [s * 0.27, 1.05, 0.2], 0.012, dicht ? 5 : 3);
  f.verf([52, 34, 24]).blok(-0.075, 0.9, -0.34, 0.075, 0.965, -0.2).blok(-0.03, 0.905, -0.2, 0.03, 0.955, -0.07); if (dicht) { for (const s of [-1, 1]) f.staaf([s * 0.255, 1.062, 0.24], [s * 0.272, 1.045, 0.13], 0.018, 6); f.verf(ZWART, MAT.glans).vlak([0.045, 0.24, -0.2], [0.045, 0.24, -0.02], [0.045, 0.39, -0.02], [0.045, 0.42, -0.5], [0.045, 0.27, -0.56]).staaf([-0.06, 0.74, -0.76], [-0.06, 0.74, -0.3], 0.007, 3).staaf([0.06, 0.74, -0.76], [0.06, 0.74, -0.3], 0.007, 3).staaf([-0.06, 0.74, -0.74], [0.06, 0.74, -0.74], 0.007, 3).staaf([0.055, 0.74, -0.72], [0.05, 0.34, -0.55], 0.006, 3).staaf([-0.055, 0.74, -0.72], [-0.05, 0.34, -0.55], 0.006, 3); }
  if (bak) { // de kist: planken aan twee kanten, een donkere rand en een bankje erin
    const HOUT: Kleur[] = [[172, 124, 78], [158, 110, 68]], BIN: Kleur = [126, 90, 58], w = (u: number) => 0.335 - 0.07 * u, zo = (u: number) => 0.4 + 0.98 * u, onder = (u: number) => 0.31 + 0.05 * u, boven = (u: number) => 0.78 + 0.1 * (2 * u - 1) ** 2, n = dicht ? 5 : 1, r = dicht ? 3 : 1, schuin = (u: number, q: number) => zo(u) + q * (u - 0.35) * 0.09, P = (s: number, u: number, q: number, d = 0): V => [s * (w(u) + 0.02 * q - d), onder(u) + (boven(u) - onder(u)) * q, schuin(u, q)], K = (x: number, u: number, q: number, d = 0): V => [x * (w(u) + 0.02 * q), onder(u) + (boven(u) - onder(u)) * q, schuin(u, q) + d];
    for (let j = 0; j < r; j++) { const q0 = j / r, q1 = (j + 1) / r; f.verf(HOUT[j % 2]); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u0 = i / n, u1 = (i + 1) / n, l: V[] = [P(s, u0, q0), P(s, u1, q0), P(s, u1, q1), P(s, u0, q1)]; f.vlak(...(s > 0 ? l.reverse() : l)); } f.vlak(K(-1, 1, q0), K(1, 1, q0), K(1, 1, q1), K(-1, 1, q1)).vlak(K(1, 0, q0), K(-1, 0, q0), K(-1, 0, q1), K(1, 0, q1)); }
    f.verf(BIN); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u0 = i / n, u1 = (i + 1) / n, l: V[] = [P(s, u0, 0.1, 0.02), P(s, u1, 0.1, 0.02), P(s, u1, 1, 0.02), P(s, u0, 1, 0.02)]; f.vlak(...(s < 0 ? l.reverse() : l)); } f.vlak(K(1, 1, 0.1, -0.02), K(-1, 1, 0.1, -0.02), K(-1, 1, 1, -0.02), K(1, 1, 1, -0.02)).vlak(K(-1, 0, 0.1, 0.02), K(1, 0, 0.1, 0.02), K(1, 0, 1, 0.02), K(-1, 0, 1, 0.02)).vlak(K(-0.97, 0, 0.12), K(0.97, 0, 0.12), K(0.97, 1, 0.12), K(-0.97, 1, 0.12)).vlak(K(0.97, 0, 0), K(-0.97, 0, 0), K(-0.97, 1, 0), K(0.97, 1, 0));
    if (dicht) { f.verf([44, 40, 38]); for (let i = 0; i < n; i++) for (const s of [-1, 1]) f.staaf(P(s, i / n, 1, 0.01), P(s, (i + 1) / n, 1, 0.01), 0.013, 4); for (const u of [0, 1]) f.staaf(P(-1, u, 1, 0.01), P(1, u, 1, 0.01), 0.013, 4); f.verf(HOUT[1]).blok(-0.3, 0.53, 0.44, 0.3, 0.555, 0.64).verf(CHROOM, MAT.glans).staaf([0.07, 0.4, 0.4], [0.07, 0.3, 1.46], 0.007, 3).staaf([-0.13, 0.03, 0.1], [-0.05, 0.28, 0.06], 0.01, 4).staaf([0.13, 0.03, 0.1], [0.05, 0.28, 0.06], 0.01, 4); }
    f.verf([255, 244, 214], MAT.lamp).blok(-0.03, 0.66, 1.475, 0.03, 0.72, 1.5);
  } else f.verf(ZWART).blok(-0.024, 0.79, 0.37, 0.024, 0.85, 0.43).verf([255, 244, 214], MAT.lamp).blok(-0.024, 0.795, 0.43, 0.024, 0.845, 0.445);
  f.verf([220, 30, 26], MAT.lamp).blok(-0.03, 0.62, -0.94, 0.03, 0.66, -0.915);
  t.verf(CHROOM, MAT.glans); for (const s of [-1, 1]) t.staaf([s * 0.055, 0.3, -0.12], [s * 0.065, 0.3 + s * 0.165, -0.12], 0.011, 4).verf(ZWART).blok(s > 0 ? 0.065 : -0.165, 0.3 + s * 0.165 - 0.011, -0.165, s > 0 ? 0.165 : -0.065, 0.3 + s * 0.165 + 0.011, -0.075).verf(CHROOM, MAT.glans);
  const g = delen.map(b => b.bouw()), uit = new BufferGeometry(), tel = g.map(x => x.attributes.position.count), som = tel.reduce((x, y) => x + y), draait = [[0, 0, 0], [0.34, -0.54, 1 / 0.34], [VR, VZ, 1 / VR], [0.3, -0.12, (2 * Math.PI) / TRAP]]; for (const [naam, Soort, maat, vol] of [['position', Float32Array, 3, false], ['normal', Int8Array, 4, true], ['aKleur', Uint8Array, 4, true]] as const) { const r = new Soort(som * maat); let o = 0; for (const x of g) { r.set(x.attributes[naam].array as never, o); o += x.attributes[naam].array.length; } uit.setAttribute(naam, new BufferAttribute(r, maat, vol)); }
  uit.setAttribute('aDeel', new BufferAttribute(Float32Array.from(tel.flatMap((n, i) => Array.from({ length: n * 3 }, (_, j) => draait[i][j % 3]))), 3)); uit.setIndex(new BufferAttribute(Uint16Array.from({ length: som }, (_, i) => i), 1)); return uit;
}

/** Een fiets als schaduw, met de voorkant naar +z: platte ringen en een paar strepen. */
function fietsschim() {
  const b = new Bouwer(), P = (x: number, y: number): [number, number, number] => [x, y, 0], n = 10; for (const x of [-0.53, 0.53]) for (let i = 0; i < n; i++) { const p = (i / n) * 6.2832, q = ((i + 1) / n) * 6.2832; b.vlak(P(x + Math.cos(p) * 0.31, 0.35 + Math.sin(p) * 0.31), P(x + Math.cos(p) * 0.355, 0.35 + Math.sin(p) * 0.355), P(x + Math.cos(q) * 0.355, 0.35 + Math.sin(q) * 0.355), P(x + Math.cos(q) * 0.31, 0.35 + Math.sin(q) * 0.31)); }
  for (const [x0, y0, x1, y1] of [[-0.53, 0.35, -0.12, 0.3], [-0.12, 0.3, -0.2, 0.9], [-0.12, 0.3, 0.36, 0.78], [-0.2, 0.78, 0.36, 0.82], [0.53, 0.35, 0.33, 1.02], [-0.82, 0.7, -0.42, 0.7], [-0.34, 0.92, -0.08, 0.92]]) { const l = Math.hypot(x1 - x0, y1 - y0), u = ((y0 - y1) / l) * 0.022, v = ((x1 - x0) / l) * 0.022; b.vlak(P(x0 - u, y0 - v), P(x1 - u, y1 - v), P(x1 + u, y1 + v), P(x0 + u, y0 + v)); } b.blok(0.28, 1.0, -0.27, 0.32, 1.04, 0.27);
  return b.bouw().rotateY(-Math.PI / 2);
}

/** Waar de spaken, de ketting en de bagagedrager nog te zien zijn. */
const DICHTBIJ = 22;
/** De kleuren van losse fietsen in de straten. */
export const LAK: Kleur[] = [[30, 32, 36], [120, 34, 38], [36, 74, 108], [54, 94, 74], [206, 200, 184], [214, 158, 52], [92, 60, 96], [44, 92, 104], [40, 42, 46]];
/** Een fiets die stilstaat; `w` is waar de voorkant heen wijst (0 = naar het zuiden). */
export interface Fiets { x: number; y: number; w: number; kleur: Kleur }
/** Wie stilstaat heeft geen licht aan, en het staal van zijn velgen is dof. */
function stil(g: BufferGeometry) {
  const k = g.attributes.aKleur.array as Uint8Array; for (let i = 0; i < k.length; i += 4) { if (k[i + 3] === MAT.lamp) { k[i + 3] = MAT.glans; k.set(k[i + 1] < 100 ? [128, 18, 16] : [176, 176, 168], i); } else if (k[i] === 186 && k[i + 1] === 190) k.set([104, 108, 114], i); }
  g.deleteAttribute('aDeel'); g.setIndex(null); return g;
}
export function geparkeerd(lijst: Fiets[]): Groep[] {
  const plek = Float32Array.from(lijst.flatMap(f => [f.x, 0, -f.y, f.w])), tint = Float32Array.from(lijst.flatMap(f => [...f.kleur.map(v => v / 255), 1])), schim = fietsschim(); return [true, false].map((dicht): Groep => ({ vorm: stil(fietsvorm(dicht)), plek, tint, schim, ...(dicht ? { ver: DICHTBIJ } : { ver: 105, vanaf: DICHTBIJ, zacht: 20 }) }));
}
