// Wat er op de platte daken van de buren staat: zonnepanelen, luchtkasten, lichtkoepels en ontluchtingen. Alles staat binnen de dakrand en evenwijdig aan de gevel.
// Het hoort bij de vaste stad: één tekenopdracht samen met de rest, en je kunt ertegenaan vliegen.
import type { BufferGeometry } from 'three';
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { type P4, type Schil, SOORT } from './schil';

type Drie = [number, number, number, number, number, number];
interface Dak { nr: number; h: number; opp: number; drie: Drie[] }
const lot = (k: number) => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const WIT: Kleur = [206, 208, 206], GRIJS: Kleur = [150, 154, 156], ZWART: Kleur = [46, 50, 54], KOEPEL: Kleur = [214, 226, 232];

/** Alle platte daken van enige maat, in meters oost en noord. */
export function platteDaken(g: BufferGeometry, ver: number, minst = 120): Dak[] {
  const P = g.attributes.position, N = g.attributes.normal, A = g.attributes.aPand, I = g.index!, uit = new Map<string, Dak>();
  for (let i = 0; i < I.count; i += 3) {
    const [a, b, c] = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; if (N.getY(a) < 0.97) continue; const d: Drie = [P.getX(a), -P.getZ(a), P.getX(b), -P.getZ(b), P.getX(c), -P.getZ(c)]; if (Math.hypot(d[0], d[1]) > ver) continue;
    const k = `${A.getX(a)}|${P.getY(a).toFixed(1)}`, o = Math.abs((d[2] - d[0]) * (d[5] - d[1]) - (d[3] - d[1]) * (d[4] - d[0])) / 2, dak = uit.get(k) ?? { nr: A.getX(a), h: P.getY(a), opp: 0, drie: [] }; dak.opp += o; dak.drie.push(d); uit.set(k, dak);
  }
  return [...uit.values()].filter(d => d.opp >= minst);
}

/** De richting van de langste gevels, tussen -45 en 45 graden: de randen die maar bij één driehoek horen. */
function richting(d: Dak): number {
  const rand = new Map<string, [number, number]>(), s = (x: number, y: number) => `${x.toFixed(2)},${y.toFixed(2)}`;
  for (const t of d.drie) for (let i = 0; i < 6; i += 2) { const j = (i + 2) % 6, [p, q] = [s(t[i], t[i + 1]), s(t[j], t[j + 1])], k = p < q ? `${p}|${q}` : `${q}|${p}`; if (rand.has(k)) rand.delete(k); else rand.set(k, [t[j] - t[i], t[j + 1] - t[i + 1]]); }
  let x = 0, y = 0; for (const [dx, dy] of rand.values()) { const a = 4 * Math.atan2(dy, dx), l = Math.hypot(dx, dy) ** 2; x += Math.cos(a) * l; y += Math.sin(a) * l; } return Math.atan2(y, x) / 4;
}

export function dakwerk(b: Bouwer, schil: Schil, g: BufferGeometry, ver = 300) {
  for (const d of platteDaken(g, ver)) {
    const w = richting(d), c = Math.cos(w), s = Math.sin(w), T = d.drie.map(t => [t[0] * c + t[1] * s, t[1] * c - t[0] * s, t[2] * c + t[3] * s, t[3] * c - t[2] * s, t[4] * c + t[5] * s, t[5] * c - t[4] * s]);
    const in_ = (u: number, v: number) => T.some(t => { const k = (i: number, j: number) => (t[j] - t[i]) * (v - t[i + 1]) - (t[j + 1] - t[i + 1]) * (u - t[i]), p = k(0, 2), q = k(2, 4), r = k(4, 0); return (p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0); });
    const past = (u: number, v: number, hu: number, hv: number) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (!in_(u + i * hu, v + j * hv)) return false; return true; };
    const us = T.flatMap(t => [t[0], t[2], t[4]]), vs = T.flatMap(t => [t[1], t[3], t[5]]), [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)], kies = lot(d.nr * 3.1 + d.h * 7.7), zon = kies < 0.5 && d.opp > 250;
    const op = (u: number, v: number) => b.zet(u * c - v * s, d.h, -(u * s + v * c), w);
    for (let i = 0, u = u0 + 4.4; u < u1 - 3; u += 7.6, i++) for (let j = 0, v = v0 + 3.6; v < v1 - 2.6; v += 5.6, j++) {
      const k = lot(d.nr * 1.7 + d.h + i * 13.1 + j * 7.9);
      if (zon && j % 5 !== 4 && k > 0.12 && past(u, v, 4, 3)) { schil.nr = d.nr; panelen(schil, (a, o, h, l) => [(u + a) * c - (v + o) * s, (u + a) * s + (v + o) * c, d.h + h, l]); }
      else if (k < 0.11 && past(u, v, 2.6, 2.2)) { op(u, v); kast(b, k * 9); }
      else if (k > 0.34 && k < 0.46 && past(u, v, 3.4, 1.6)) { op(u, v); koepels(b); }
      else if (k > 0.5 && k < 0.6 && past(u, v, 1.2, 1.2)) { op(u, v); b.verf(GRIJS, MAT.glans).ring(0, 0, 0.11, 0.11, 0, 0.7, 5).ring(0, 0, 0.2, 0.001, 0.7, 0.9, 5).ring(0.7, 0.3, 0.13, 0.08, 0, 0.55, 5); }
    }
  }
  b.zet();
}

/** Drie rijen zonnepanelen, schuin naar het zuiden. De cellen en de spiegeling tekent de shader. */
function panelen(s: Schil, P: (a: number, o: number, h: number, l: number) => P4) {
  const L = 3.35, M = SOORT.metaal; for (const o of [-1.75, 0, 1.75]) {
    s.vlak([P(-L, o - 0.52, 0.13, 0), P(L, o - 0.52, 0.13, L * 2), P(L, o + 0.44, 0.52, L * 2), P(-L, o + 0.44, 0.52, 0)], SOORT.paneel, [P(0, 0, 0.13, 0)[2], 0, 0]).vlak([P(L, o + 0.5, 0, 0), P(-L, o + 0.5, 0, L * 2), P(-L, o + 0.44, 0.52, L * 2), P(L, o + 0.44, 0.52, 0)], M);
    s.vlak([P(-L, o + 0.5, 0, 0), P(-L, o - 0.52, 0.13, 1), P(-L, o + 0.44, 0.52, 0)], M).vlak([P(L, o - 0.52, 0.13, 0), P(L, o + 0.5, 0, 1), P(L, o + 0.44, 0.52, 1)], M);
  }
}
/** Een luchtkast met een ventilator erop en een kanaal dat het dak in gaat. */
function kast(b: Bouwer, k: number) {
  const l = 1.3 + 0.5 * k; b.verf(WIT).blok(-l, 0.18, -0.8, l, 1.42, 0.8, 'o').verf(ZWART).blok(-l + 0.15, 0, -0.6, l - 0.15, 0.18, 0.6, 'bo').vlak([-l * 0.7, 0.42, 0.806], [l * 0.1, 0.42, 0.806], [l * 0.1, 1.2, 0.806], [-l * 0.7, 1.2, 0.806]).ring(l * 0.4, 0, 0.5, 0.5, 1.42, 1.58, 9).schijf(l * 0.4, 1.56, 0, 0.5, 9).verf(GRIJS, MAT.glans).blok(l, 0.4, -0.32, l + 0.9, 0.98, 0.32, 'lo');
}
/** Een rij van drie bolle lichtkoepels. */
function koepels(b: Bouwer) { for (const x of [-2.2, 0, 2.2]) b.verf(WIT).ring(x, 0, 0.92, 0.84, 0, 0.3, 4, 0.5).verf(KOEPEL, MAT.glans).ring(x, 0, 0.84, 0.4, 0.3, 0.52, 4, 0.5).schijf(x, 0.52, 0, 0.4, 4, 0.5); }
