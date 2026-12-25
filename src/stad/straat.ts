// Kleine dingen die vaststaan: banken, boten, lelies, fietsen, katten, borden bij winkels, en wat er over straat hangt.
// Ze zitten in de vaste geometrie van de stad en kosten dus geen extra tekenopdracht; hun schaduwen samen kosten er één.
import type { Groep, Plek } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { kans, type Gevel } from './gevels';
import type { Kist } from './modellen';
import { BUURT } from './plattegrond';

/** `h` is de hoogte; wat `a` en `b` betekenen staat bij elke soort in tools/stad/dingen.py. */
export interface Ding { soort: number; x: number; y: number; h: number; hoek: number; a: number; b: number }
export const DING = { duif: 0, meeuw: 1, eend: 2, bank: 3, boei: 4, roeiboot: 5, lelies: 6, fiets: 7, kat: 8, was: 9, vlaggen: 10, licht: 11 } as const;
export const leesDingen = (r: Int16Array): Ding[] => Array.from({ length: r.length / 7 }, (_, i) => { const [soort, x, y, h, hoek, a, b] = Array.from(r.subarray(i * 7, i * 7 + 7)); return { soort, x: x / 40, y: y / 40, h: h / 40, hoek: hoek / 400, a: a / 40, b: b / 40 }; });

/** Op deze hoogte hangt de was, en hier de vlaggetjes; de shader laat ze vanaf daar wapperen. */
export const HANGT = { was: 4.7, vlag: 6.9 };

const VACHT: Kleur[] = [[206, 134, 74], [92, 84, 80], [58, 52, 50], [214, 196, 170]], VLAG: Kleur[] = [[196, 48, 46], [246, 240, 226], [236, 182, 62]], TOUW: Kleur = [206, 198, 180];

/** Een plukje waterlelies: ronde bladeren met een inkeping, een paar al geel van de herfst, en twee bloemen. */
export function lelies(b: Bouwer, nr: number) {
  const GROEN: Kleur[] = [[84, 116, 56], [102, 126, 60], [122, 130, 64], [150, 128, 58], [92, 108, 52]], n = 13; for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + nr, d = i ? 0.2 + 0.15 * Math.sqrt(i) : 0, R = 0.12 + 0.085 * kans(nr * 9 + i, 61), x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.004 + 0.0025 * i, q = kans(nr * 9 + i, 62) * 6.28, P = (j: number): [number, number, number] => { const t = q + 0.17 + (j / n) * (2 * Math.PI - 0.34), r = R * (1 + 0.03 * Math.sin(j * 2.3 + i)); return [x + Math.cos(t) * r, y + 0.007, z + Math.sin(t) * r]; };
    b.verf(GROEN[Math.floor(kans(nr * 9 + i, 63) * 5)]); for (let j = 0; j < n; j++) b.drie([x, y, z], P(j + 1), P(j)); if (i !== 2 && i !== 6) continue;
    for (const [k, r, h] of [[8, 0.085, 0.03], [6, 0.055, 0.06]]) for (let j = 0; j < k; j++) { const t = ((j + (k === 6 ? 0.5 : 0)) / k) * 2 * Math.PI + nr, Q = (u: number, s: number, o: number): [number, number, number] => [x + Math.cos(t + u) * s, y + 0.01 + o, z + Math.sin(t + u) * s]; b.verf((nr + i) % 3 ? [250, 244, 240] : [240, 186, 200]).drie(Q(0, 0.012, 0), Q(0.42, r * 0.6, h * 0.6), Q(0, r, h)).drie(Q(0, 0.012, 0), Q(0, r, h), Q(-0.42, r * 0.6, h * 0.6)); } b.verf([240, 192, 66]).ring(x, z, 0.016, 0.02, y + 0.01, y + 0.045, 6).schijf(x, y + 0.045, z, 0.02, 6);
  }
}
/** Een reddingsboei op een paal: een ronde ring in rood en wit, met een touw eromheen. */
export function boei(b: Bouwer) {
  b.verf([238, 238, 232]).blok(-0.045, 0, -0.1, 0.045, 1.5, -0.03, 'o').verf([188, 48, 44]).blok(-0.05, 1.5, -0.105, 0.05, 1.54, -0.025, 'o').verf([112, 112, 112], MAT.steen).blok(-0.2, 0, -0.26, 0.2, 0.06, 0.13, 'o').verf([60, 62, 66], MAT.glans).staaf([0, 1.28, -0.04], [0, 1.28, 0.1], 0.018, 6);
  const n = 28, m = 9, R = 0.29, r = 0.062, Y = 0.98, P = (i: number, j: number): [number, number, number] => { const a = (i / n) * 2 * Math.PI, t = (j / m) * 2 * Math.PI, q = R + Math.cos(t) * r; return [Math.cos(a) * q, Y + Math.sin(a) * q, 0.035 + Math.sin(t) * r * 0.85]; }, N = (i: number, j: number): [number, number, number] => { const a = (i / n) * 2 * Math.PI, t = (j / m) * 2 * Math.PI; return [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), Math.sin(t)]; };
  for (let i = 0; i < n; i++) { b.verf((i + 2) % 7 < 3 ? [206, 50, 42] : [246, 244, 238]); for (let j = 0; j < m; j++) b.drie(P(i, j), P(i + 1, j), P(i + 1, j + 1), [N(i, j), N(i + 1, j), N(i + 1, j + 1)]).drie(P(i, j), P(i + 1, j + 1), P(i, j + 1), [N(i, j), N(i + 1, j + 1), N(i, j + 1)]); }
  b.verf(TOUW); for (let i = 0; i < 20; i++) { const T = (k: number): [number, number, number] => { const a = (k / 20) * 2 * Math.PI, q = R + r + 0.012 + 0.035 * Math.abs(Math.sin(a * 2)); return [Math.cos(a) * q, Y + Math.sin(a) * q, 0.035]; }; b.staaf(T(i), T(i + 1), 0.008, 3); }
}

/** Verdeelt wat over straat hangt in vakken van BUURT meter. */
export const perBuurt = (l: Ding[]): Ding[][] => { const m = new Map<string, Ding[]>(); for (const d of l) { const s = `${Math.floor(d.x / BUURT)},${Math.floor(d.y / BUURT)}`; m.set(s, [...(m.get(s) ?? []), d]); } return [...m.values()]; };

export function bouwStraat(k: Kist, dingen: Ding[], plekken: Plek[], gevels: Gevel[], winkels: Set<number>, los: Bouwer): Groep[] {
  const buurten = perBuurt(dingen.filter(d => d.soort === DING.vlaggen)).map(l => ({ l, V: l[0], vlag: new Bouwer() })), drijft = new Bouwer(), schim = new Bouwer(), kwart = Math.PI / 2, schaduw = (d: { x: number; y: number }, hoek: number, ...delen: [number, number, number, number, number, number][]) => { for (const m of delen) schim.zet(d.x, 0, -d.y, hoek).blok(...m, 'o'); };
  const zet = (naam: string, d: Ding, draai = 0, y = d.h, maat = 1, tint?: Kleur) => k.giet(naam, los, { x: d.x, y, z: -d.y, hoek: d.hoek + draai, maat, tint });
  dingen.forEach((d, i) => {
    const r = (n: number) => kans(i, n), kies = (l: Kleur[]) => l[Math.floor(r(3) * l.length)];
    if (d.soort === DING.bank) { zet('bank', d); schaduw(d, d.hoek, [-0.88, 0.4, -0.3, 0.88, 0.47, 0.25], [-0.88, 0.45, -0.32, 0.88, 0.85, -0.26], [-0.9, 0, -0.3, -0.82, 0.45, 0.25], [0.82, 0, -0.3, 0.9, 0.45, 0.25]); }
    if (d.soort === DING.boei) { boei(los.zet(d.x, 0, -d.y, d.hoek)); schaduw(d, d.hoek, [-0.07, 0, -0.07, 0.07, 1.45, 0.07], [-0.4, 0.55, -0.05, 0.4, 1.35, 0.08]); }
    if (d.soort === DING.lelies) lelies(drijft.zet(d.x, -1.085, -d.y, d.hoek), i);
    if (d.soort === DING.kat) { zet('kat', d, kwart, 0, 1, kies(VACHT)); schaduw(d, d.hoek + kwart, [-0.06, 0.12, -0.2, 0.06, 0.26, 0.16], [-0.05, 0.2, 0.12, 0.05, 0.34, 0.25], [-0.05, 0, -0.18, 0.05, 0.14, -0.12], [-0.05, 0, 0.08, 0.05, 0.14, 0.14]); }
    if (d.soort === DING.was) {
      const half = d.a / 2 + 0.12, h = HANGT.was, zak = (x: number) => h - 0.16 * (1 - (x / half) ** 2); los.zet(d.x, 0, -d.y, d.hoek).verf(TOUW); for (const z of [-0.17, 0.17]) for (let j = 0; j < 6; j++) { const x0 = -half + (j / 3) * half, x1 = x0 + half / 3; los.staaf([x0, zak(x0), z], [x1, zak(x1), z], 0.012, 3); }
      for (let x = Math.min(0, 1.9 - half + 0.1); x < half; x += 3.7) k.giet('was', los, { x: d.x + Math.cos(d.hoek) * x, y: h - 2.62, z: -d.y - Math.sin(d.hoek) * x, hoek: d.hoek }, p => Math.abs(p[0] + x) < half - 0.3);
      schaduw(d, d.hoek, [-half + 0.4, h - 0.85, -0.18, half - 0.4, h - 0.15, -0.16]);
    }
    if (d.soort === DING.vlaggen) {
      const { V, vlag } = buurten.find(b => b.l.includes(d))!, half = d.a / 2 + 0.12, n = Math.round(half / 0.21), h = (j: number) => HANGT.vlag - 0.55 * (1 - ((j - n / 2) / (n / 2)) ** 2), x = (j: number) => -half + (j / n) * 2 * half; vlag.zet(d.x - V.x, 0, V.y - d.y, d.hoek); // in pijpaarde hangen hier lichtsnoeren
      for (let j = 0; j < n; j++) { vlag.verf(TOUW).staaf([x(j), h(j), 0], [x(j + 1), h(j + 1), 0], 0.01, 3); if (j && j < n - 1) vlag.verf(VLAG[(j + i) % 3], MAT.vlag).drie([x(j) + 0.03, h(j), 0], [(x(j) + x(j + 1)) / 2, h(j) - 0.44, 0.03], [x(j + 1) - 0.03, h(j + 1), 0]); }
    }
  });
  const vol = plekken.filter(p => p.soort === 1 || p.soort === 2 || p.soort === 4), staat = new Set<number>();
  for (const g of gevels) { // een stoepbord bij een deel van de winkels
    if (!g.straat || !winkels.has(g.nr) || staat.has(g.nr) || kans(g.nr, 91) > 0.42) continue; staat.add(g.nr);
    const u = 0.7 + (g.w - 1.4) * kans(g.nr, 92), uit = 1.05 + 0.4 * kans(g.nr, 93), x = g.x + g.tx * u + g.ty * uit, y = g.y + g.ty * u - g.tx * uit; if (vol.some(p => Math.hypot(p.x - x, p.y - y) < (p.soort === 4 ? 2.2 : 1.3))) continue;
    const hoek = Math.atan2(-g.tx, g.ty) + kwart + (kans(g.nr, 94) < 0.5 ? 1 : -1) * (0.9 + 0.5 * kans(g.nr, 95)); k.giet('bord', los, { x, z: -y, hoek, maat: 0.95 }); schaduw({ x, y }, hoek, [-0.3, 0.05, -0.12, 0.3, 0.95, -0.02], [-0.3, 0.05, 0.02, 0.3, 0.95, 0.12]);
  }
  los.zet(); const tint = new Float32Array([1, 1, 1, 1]); return [{ vorm: schim.bouw(), plek: new Float32Array(4), tint, enkelSchim: true, straal: 1e4 }, { vorm: drijft.bouw(), plek: new Float32Array(4), tint, schim: null, stijl: 'goud', straal: 1e4 }, ...buurten.map(({ l, V, vlag }): Groep => ({ vorm: vlag.bouw(), plek: new Float32Array([V.x, 0, -V.y, 0]), tint, schim: null, stijl: 'goud', straal: Math.max(40, ...l.map(d => Math.hypot(d.x - V.x, d.y - V.y) + 8)), ver: 150 }))];
}
