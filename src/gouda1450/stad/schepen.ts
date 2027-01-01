// Schepen van rond 1450: overnaads, bruin geteerd, met een hoge boeg, één mast, een vierkant zeil en een roer achteraan. Geen zwaarden, geen gladde romp en geen naam erop.
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, EIK, H, HOUT, nrVan, tint, VERS, ZIE, type Timmer, type Werk } from './hout';
import { kist, zak } from './spullen';

type P = [number, number, number];
const ROMP: Kleur[] = [[132, 92, 62], [112, 80, 56], [146, 104, 70], [96, 72, 54]];
export interface Schip { x: number; y: number; hoek: number; lang: number; mast?: boolean; zeil?: 'op' | 'half'; lading?: 'ton' | 'zak' | 'turf' | 'steen' | 'leeg'; /** zoveel meter omhoog: op de helling */ op?: number }
export const WATER = -1.1;
/** Wat er in de Haven en op de IJssel ligt. Aan de westkant van de Haven mochten er twee naast elkaar liggen, aan de overkant één; het midden moest vrij blijven. */
export const VLOOT: Schip[] = [
  { x: 203, y: -537.5, hoek: 0.42, lang: 15, lading: 'ton' }, { x: 176, y: -548.5, hoek: 0.36, lang: 12, lading: 'zak' }, { x: 231, y: -524, hoek: 0.52, lang: 12, mast: false, lading: 'steen' }, { x: 292, y: -546, hoek: 2.45, lang: 17, zeil: 'op', lading: 'ton' }, { x: 60, y: -590, hoek: 0.15, lang: 16, zeil: 'half', lading: 'turf' }, { x: 364, y: -506, hoek: 0.12, lang: 17, lading: 'steen' }, { x: 384, y: -512, hoek: 0.25, lang: 15, lading: 'zak' }, { x: -30, y: -640, hoek: 0.4, lang: 15, zeil: 'op', lading: 'leeg' }, { x: 420, y: -560, hoek: 2.9, lang: 16, zeil: 'op', lading: 'zak' },
  { x: 133.5, y: -556.5, hoek: 0.2, lang: 7, mast: false, lading: 'leeg' },
  { x: 168, y: -596, hoek: 0.32, lang: 16, zeil: 'op', lading: 'zak' }, { x: 108, y: -618, hoek: 3.45, lang: 15, zeil: 'half', lading: 'ton' }, { x: 338, y: -572, hoek: 2.85, lang: 17, zeil: 'op', lading: 'turf' }, { x: 246, y: -582, hoek: 0.3, lang: 14, zeil: 'op', lading: 'ton' }, { x: 480, y: -548, hoek: 3, lang: 16, zeil: 'op', lading: 'steen' }, { x: 151, y: -560, hoek: 0.3, lang: 6.5, mast: false, lading: 'zak' }, { x: 214, y: -547, hoek: 0.6, lang: 7, mast: false, lading: 'ton' },
];
const HAVEN: [number, number][] = [[243.7, -460], [231, -440], [218.5, -420], [208, -400], [197, -380], [186, -360], [176, -340], [165, -320], [152.5, -300], [144, -280], [133, -260], [122.5, -240], [109, -220], [92, -200], [77, -185]];
/** Langs de kades: om de zoveel meter een schip aan beide kanten van het midden. */
export function havenvloot(): Schip[] {
  const r = dobbel(1450), uit: Schip[] = [], soort = ['ton', 'zak', 'turf', 'steen', 'ton'] as const;
  for (let i = 1; i < HAVEN.length; i++) {
    const [ax, ay] = HAVEN[i - 1], [bx, by] = HAVEN[i], l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l, hoek = Math.atan2(uy, ux), brug = [[221, -420], [153.5, -301], [58, -166]] as const;
    for (const s of [1, -1]) { const L = 8.5 + r() * 4.5, m = l / 2 + (r() - 0.5) * 5, af = 7.3 - L * 0.155; const x = ax + ux * m - uy * s * af, y = ay + uy * m + ux * s * af; if (l < 15 || brug.some(b => Math.hypot(x - b[0], y - b[1]) < 14) || r() < 0.14) continue; uit.push({ x, y, hoek: hoek + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.05, lang: L, mast: r() < 0.8, lading: soort[Math.floor(r() * 5)] }); }
  }
  return uit;
}

export function bouwSchip(w: Werk, s: Schip, zaad: number) {
  const { vast: t, vorm } = w, r = dobbel(zaad * 31 + 5), L = s.lang, B = L * 0.155, k = tint(ROMP[Math.floor(r() * 4)], 0.92 + 0.2 * r()), n = L > 9 ? 12 : 8, hoog = L / 14;
  const br = (u: number) => B * (1 - Math.abs(u) ** 2.7) ** 0.58 + 0.05, top = (u: number) => -0.22 + (u > 0 ? 1.55 : 1.05) * Math.abs(u) ** 2.6 * hoog, bo = (u: number) => -1.95 + 1.0 * Math.abs(u) ** 5;
  const F = [[0, 0.42], [0.3, 0.84], [0.62, 1], [1, 0.97]], punt = (u: number, j: number, z: number, naad = 0): P => { const [f, b] = F[j], y = bo(u) + (top(u) - bo(u)) * f; return [u * (L / 2) * (0.88 + 0.12 * f), y, z * (br(u) * b + naad)]; };
  t.langs(s.x, s.y, s.op ?? 0, s.hoek); vorm.langs(s.x, s.y, s.op ?? 0, s.hoek); vorm.nr = nrVan(ZIE.donker);
  for (let i = 0; i < n; i++) {
    const u0 = (i / n) * 2 - 1, u1 = ((i + 1) / n) * 2 - 1;
    for (const z of [1, -1]) {
      for (let j = 0; j < 3; j++) { t.verf(j === 0 ? tint(k, 0.5) : tint(k, j === 1 ? 0.86 : 1), j === 0 ? H.nat : H.lig); const a = punt(u0, j, z, 0.035), b = punt(u1, j, z, 0.035), c = punt(u1, j + 1, z), d = punt(u0, j + 1, z); if (z > 0) t.vlak(a, b, c, d); else t.vlak(b, a, d, c); }
      const A = punt(u0, 3, z), C = punt(u1, 3, z), bin = (p: P, d: number, y: number): P => [p[0], y, z * Math.max(0.02, Math.abs(p[2]) - d)]; t.verf(tint(k, 0.72), H.lig); const e = bin(A, 0.12, A[1]), f = bin(C, 0.12, C[1]), g = bin(C, 0.2, -1.2), h = bin(A, 0.2, -1.2);
      if (z > 0) t.vlak(f, e, h, g); else t.vlak(e, f, g, h); t.verf(tint(EIK, 1.1), H.ligger); const o = (p: P, dy: number, d: number): P => [p[0], p[1] + dy, z * (Math.abs(p[2]) + d)]; if (z > 0) t.vlak(o(A, 0.07, 0.05), o(C, 0.07, 0.05), o(f, 0.07, -0.02), o(e, 0.07, -0.02)).vlak(o(A, -0.1, 0.05), o(C, -0.1, 0.05), o(C, 0.07, 0.05), o(A, 0.07, 0.05)); else t.vlak(o(e, 0.07, -0.02), o(f, 0.07, -0.02), o(C, 0.07, 0.05), o(A, 0.07, 0.05)).vlak(o(C, -0.1, 0.05), o(A, -0.1, 0.05), o(A, 0.07, 0.05), o(C, 0.07, 0.05));
    }
    const a = punt(u0, 3, 1), b = punt(u1, 3, 1), za = Math.max(0.02, a[2] - 0.18), zb = Math.max(0.02, b[2] - 0.18); t.verf(tint(k, 0.95), H.plank).vlak([a[0], -1.2, za], [b[0], -1.2, zb], [b[0], -1.2, -zb], [a[0], -1.2, -za]);
  }
  vorm.blok(-L * 0.36, -1.7, -B * 0.95, L * 0.36, 0, B * 0.95, 'o').blok(L * 0.36, -1.2, -B * 0.5, L * 0.49, top(0.9), B * 0.5, 'o').blok(-L * 0.49, -1.2, -B * 0.5, -L * 0.36, top(-0.85), B * 0.5, 'o');
  t.verf(tint(EIK, 0.95), H.balk).balk([L * 0.44, -1.6, 0], [L * 0.51, top(1) + 0.5, 0], 0.2, 0.18).balk([-L * 0.44, -1.6, 0], [-L * 0.495, top(-1) + 0.2, 0], 0.18, 0.18); // stevens
  t.verf(tint(k, 0.8), H.plank).vlak([-L * 0.5, -1.9, 0.04], [-L * 0.45, -1.9, 0.04], [-L * 0.5, top(-1) + 0.1, 0.04], [-L * 0.55, top(-1) + 0.1, 0.04]).vlak([-L * 0.45, -1.9, -0.04], [-L * 0.5, -1.9, -0.04], [-L * 0.55, top(-1) + 0.1, -0.04], [-L * 0.5, top(-1) + 0.1, -0.04]).verf(EIK, H.ligger).balk([-L * 0.53, top(-1) + 0.16, 0], [-L * 0.36, top(-1) + 0.3, 0.1], 0.09); // roer en helmstok
  t.verf(tint(EIK, 1.05), H.ligger); for (const u of [-0.62, -0.2, 0.28, 0.66]) { const b = br(u) - 0.1; t.even(u * L * 0.49, top(u) - 0.24, 0, Math.PI / 2, () => t.blok(-b, 0, -0.16, b, 0.08, 0.16)); }
  // lading
  const vak = (f: (x: number, z: number, i: number) => void, m: number) => { for (let i = 0; i < m; i++) f((r() - 0.5) * L * 0.5, (r() - 0.5) * B * 1.0, i); }, vol = Math.round(L * 0.5);
  if (s.lading === 'ton') { t.verf(HOUT[1], H.balk); vak((x, z, i) => t.ton(x, i % 4 === 3 ? -0.4 : -1.2, z, 0.34, 0.86, r() < 0.25, 8), vol); } else if (s.lading === 'zak') vak((x, z, i) => zak(t, x, -1.2 + (i % 3) * 0.28, z, r), vol + 3); else if (s.lading === 'steen') vak((x, z) => kist(t, x, -1.2, z, 0.5 + 0.3 * r(), 0.45 + 0.3 * r(), 0.45, r() * 3, [214, 204, 178], MAT.steen), vol); else if (s.lading === 'turf') { t.verf([72, 54, 42], H.leem); t.romp([[-1.2, L * 0.26, B * 0.72], [-0.6, L * 0.24, B * 0.66], [-0.2, L * 0.15, B * 0.36], [-0.08, 0.1, 0.1]], 10); }
  if (s.mast === false) { t.verf(VERS, H.balk).balk([-L * 0.3, -0.05, B * 0.5], [L * 0.26, 0.05, B * 0.55], 0.07); return; }
  // mast, want en zeil
  const mx = L * 0.08, h = L * 0.82, touw: Kleur = [96, 82, 62]; t.verf([160, 122, 80], H.balk).ring(mx, 0, 0.17, 0.09, -1.2, h, 7, 0.5, true); vorm.blok(mx - 0.14, -1.2, -0.14, mx + 0.14, h, 0.14, 'o'); t.verf(touw, 0); for (const z of [1, -1]) for (const d of [-0.9, -1.8]) t.staaf([mx + d, top(0), z * (br(0) - 0.05)], [mx, h * 0.93, 0], 0.022, 3); t.staaf([L * 0.49, top(1) + 0.2, 0], [mx, h * 0.95, 0], 0.026, 3).staaf([-L * 0.46, top(-1), 0], [mx, h * 0.95, 0], 0.022, 3); t.verf([150, 56, 44], MAT.vlag).vlak([mx, h + 0.05, 0.01], [mx - 1.3, h - 0.1, 0.01], [mx - 1.3, h + 0.04, 0.01], [mx, h + 0.35, 0.01]).vlak([mx, h + 0.35, -0.01], [mx - 1.3, h + 0.04, -0.01], [mx - 1.3, h - 0.1, -0.01], [mx, h + 0.05, -0.01]);
  zeiltuig(t, s, mx, h, L, B, r);
}
function zeiltuig(t: Timmer, s: Schip, mx: number, h: number, L: number, B: number, r: () => number) {
  const b = L * 0.25, ra = s.zeil === 'op' ? h * 0.86 : s.zeil === 'half' ? h * 0.66 : h * (0.3 + 0.35 * r()), scheef = s.zeil ? 0.25 : 1.35 + 0.2 * (r() - 0.5), doek: Kleur = [224, 208, 176];
  t.even(mx + 0.22, ra, 0, scheef, () => {
    t.verf([150, 116, 78], H.balk).even(0, 0, 0, Math.PI / 2, () => t.balk([-b, 0, 0], [b, 0, 0], 0.13)); if (!s.zeil) { t.verf(doek, MAT.doek); const n = 8; for (let i = 0; i < n; i++) { const a = -b * 0.92 + (i / n) * b * 1.84, c = a + (b * 1.84) / n, q = 0.16 + 0.05 * Math.sin(i * 2.3), p = 0.16 + 0.05 * Math.sin((i + 1) * 2.3); for (let j = 0; j < 5; j++) { const e = (j / 5) * 6.283, f = ((j + 1) / 5) * 6.283, v = (z: number, k: number, d: number): P => [Math.cos(k) * d, -0.17 + Math.sin(k) * d, z]; t.vlak(v(a, e, q), v(a, f, q), v(c, f, p), v(c, e, p)); } } return; }
    const zh = s.zeil === 'op' ? ra + 0.1 : ra * 0.62, n = s.lang < 12 ? 6 : 8, m = 7, bol = (u: number, v: number, los = 0): P => [Math.sin(Math.PI * (0.12 + 0.84 * v)) * b * 0.42 * (1 - (2 * u - 1) ** 2 * 0.55) + 0.05 * Math.sin(u * 19) * v + los, -v * zh, (2 * u - 1) * b * (0.95 + 0.08 * v)];
    // geweven banen naast elkaar, op de naden gestikt, verweerd en hier en daar een lap erop
    for (let i = 0; i < n; i++) { const baan = 0.84 + 0.18 * r(), lap = r() < 0.5 ? 1 + Math.floor(r() * (m - 2)) : -1; for (let j = 0; j < m; j++) { const P1 = bol(i / n, j / m), P2 = bol((i + 1) / n, j / m), P3 = bol((i + 1) / n, (j + 1) / m), P4 = bol(i / n, (j + 1) / m); t.verf(tint(j === lap ? [206, 178, 128] : [208, 184, 142], baan * (1.02 - 0.16 * (j / m) ** 2)), MAT.doek).vlak(P4, P3, P2, P1).vlak(P1, P2, P3, P4); } }
    t.verf([128, 102, 68], 0); const touw = (a: P, c: P, d: number) => t.staaf(a, c, d, 3); for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) touw(bol(i / n, j / m), bol(i / n, (j + 1) / m), i % n ? 0.014 : 0.03);
    for (const v of [0.3, 0.46]) for (let i = 0; i < n; i++) { touw(bol(i / n, v), bol((i + 1) / n, v), 0.018); const u = (i + 0.5) / n, a = bol(u, v, 0.03), c = bol(u, v + 0.055, 0.05), a2 = bol(u, v, -0.03), c2 = bol(u, v + 0.055, -0.05); touw(a, c, 0.014); touw(a2, c2, 0.014); } // twee rijen reefbanden
    t.verf([110, 92, 66], 0); for (const u of [0, 1]) { const p = bol(u, 1); t.staaf(p, [-L * 0.4, -ra - 0.1, Math.sign(p[2]) * B * 0.7], 0.02, 3); }
  });
}
