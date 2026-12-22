// Kleine dingen die vaststaan: banken, boten, lelies, fietsen, katten, borden bij winkels, en wat er over straat hangt.
// Ze zitten in de vaste geometrie van de stad en kosten dus geen extra tekenopdracht; hun schaduwen samen kosten er één.
import type { Groep, Plek } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { kans, type Gevel } from './gevels';
import type { Kist } from './modellen';

/** `h` is de hoogte; wat `a` en `b` betekenen staat bij elke soort in tools/stad/dingen.py. */
export interface Ding { soort: number; x: number; y: number; h: number; hoek: number; a: number; b: number }
export const DING = { duif: 0, meeuw: 1, eend: 2, bank: 3, boei: 4, roeiboot: 5, lelies: 6, fiets: 7, kat: 8, was: 9, vlaggen: 10, licht: 11 } as const;
export const leesDingen = (r: Int16Array): Ding[] => Array.from({ length: r.length / 7 }, (_, i) => { const [soort, x, y, h, hoek, a, b] = Array.from(r.subarray(i * 7, i * 7 + 7)); return { soort, x: x / 40, y: y / 40, h: h / 40, hoek: hoek / 400, a: a / 40, b: b / 40 }; });

/** Op deze hoogte hangt de was, en hier de vlaggetjes; de shader laat ze vanaf daar wapperen. */
export const HANGT = { was: 4.7, vlag: 6.9 };

const BOOT: Kleur[] = [[56, 104, 142], [58, 112, 84], [176, 66, 54], [214, 158, 62]], FIETS: Kleur[] = [[44, 92, 104], [152, 44, 46], [214, 170, 84], [58, 62, 70], [104, 134, 106]], VACHT: Kleur[] = [[206, 134, 74], [92, 84, 80], [58, 52, 50], [214, 196, 170]], VLAG: Kleur[] = [[196, 48, 46], [246, 240, 226], [236, 182, 62]], TOUW: Kleur = [206, 198, 180];

export function bouwStraat(k: Kist, dingen: Ding[], plekken: Plek[], gevels: Gevel[], winkels: Set<number>, los: Bouwer): Groep[] {
  const V = dingen.find(d => d.soort === DING.vlaggen)!, vlag = new Bouwer(), schim = new Bouwer(), kwart = Math.PI / 2, schaduw = (d: { x: number; y: number }, hoek: number, ...delen: [number, number, number, number, number, number][]) => { for (const m of delen) schim.zet(d.x, 0, -d.y, hoek).blok(...m, 'o'); };
  const zet = (naam: string, d: Ding, draai = 0, y = d.h, maat = 1, tint?: Kleur) => k.giet(naam, los, { x: d.x, y, z: -d.y, hoek: d.hoek + draai, maat, tint });
  dingen.forEach((d, i) => {
    const r = (n: number) => kans(i, n), kies = (l: Kleur[]) => l[Math.floor(r(3) * l.length)];
    if (d.soort === DING.bank) { zet('bank', d); schaduw(d, d.hoek, [-0.88, 0.4, -0.3, 0.88, 0.47, 0.25], [-0.88, 0.45, -0.32, 0.88, 0.85, -0.26], [-0.9, 0, -0.3, -0.82, 0.45, 0.25], [0.82, 0, -0.3, 0.9, 0.45, 0.25]); }
    if (d.soort === DING.boei) { zet('boei', d, 0, 0, 0.92); schaduw(d, d.hoek, [-0.07, 0, -0.07, 0.07, 1.45, 0.07], [-0.4, 0.55, -0.05, 0.4, 1.35, 0.08]); }
    if (d.soort === DING.roeiboot) zet('roeiboot', d, kwart, -1.02, 1, kies(BOOT));
    if (d.soort === DING.lelies) zet('lelies', d, 0, -1.085, 0.75 + 0.35 * r(4));
    if (d.soort === DING.fiets) { zet('fiets', d, kwart, 0, 1, kies(FIETS)); schaduw(d, d.hoek + kwart, [-0.02, 0.45, -0.4, 0.02, 0.75, 0.4], [-0.02, 0.02, -0.82, 0.02, 0.62, -0.24], [-0.02, 0.02, 0.24, 0.02, 0.62, 0.82], [-0.3, 0.9, 0.3, 0.3, 0.98, 0.36], [-0.16, 0.6, 0.5, 0.16, 0.85, 0.75]); }
    if (d.soort === DING.kat) { zet('kat', d, kwart, 0, 1, kies(VACHT)); schaduw(d, d.hoek + kwart, [-0.06, 0.12, -0.2, 0.06, 0.26, 0.16], [-0.05, 0.2, 0.12, 0.05, 0.34, 0.25], [-0.05, 0, -0.18, 0.05, 0.14, -0.12], [-0.05, 0, 0.08, 0.05, 0.14, 0.14]); }
    if (d.soort === DING.was) {
      const half = d.a / 2 + 0.12, h = HANGT.was, zak = (x: number) => h - 0.16 * (1 - (x / half) ** 2); los.zet(d.x, 0, -d.y, d.hoek).verf(TOUW); for (const z of [-0.17, 0.17]) for (let j = 0; j < 6; j++) { const x0 = -half + (j / 3) * half, x1 = x0 + half / 3; los.staaf([x0, zak(x0), z], [x1, zak(x1), z], 0.012, 3); }
      for (let x = Math.min(0, 1.9 - half + 0.1); x < half; x += 3.7) k.giet('was', los, { x: d.x + Math.cos(d.hoek) * x, y: h - 2.62, z: -d.y - Math.sin(d.hoek) * x, hoek: d.hoek }, p => Math.abs(p[0] + x) < half - 0.3);
      schaduw(d, d.hoek, [-half + 0.4, h - 0.85, -0.18, half - 0.4, h - 0.15, -0.16]);
    }
    if (d.soort === DING.vlaggen) {
      const half = d.a / 2 + 0.12, n = Math.round(half / 0.21), h = (j: number) => HANGT.vlag - 0.55 * (1 - ((j - n / 2) / (n / 2)) ** 2), x = (j: number) => -half + (j / n) * 2 * half; vlag.zet(d.x - V.x, 0, V.y - d.y, d.hoek); // in pijpaarde hangen hier lichtsnoeren
      for (let j = 0; j < n; j++) { vlag.verf(TOUW).staaf([x(j), h(j), 0], [x(j + 1), h(j + 1), 0], 0.01, 3); if (j && j < n - 1) vlag.verf(VLAG[(j + i) % 3], MAT.vlag).drie([x(j) + 0.03, h(j), 0], [(x(j) + x(j + 1)) / 2, h(j) - 0.44, 0.03], [x(j + 1) - 0.03, h(j + 1), 0]); }
    }
  });
  const vol = plekken.filter(p => p.soort === 1 || p.soort === 2 || p.soort === 4), staat = new Set<number>();
  for (const g of gevels) { // een stoepbord bij een deel van de winkels
    if (!g.straat || !winkels.has(g.nr) || staat.has(g.nr) || kans(g.nr, 91) > 0.42) continue; staat.add(g.nr);
    const u = 0.7 + (g.w - 1.4) * kans(g.nr, 92), uit = 1.05 + 0.4 * kans(g.nr, 93), x = g.x + g.tx * u + g.ty * uit, y = g.y + g.ty * u - g.tx * uit; if (vol.some(p => Math.hypot(p.x - x, p.y - y) < (p.soort === 4 ? 2.2 : 1.3))) continue;
    const hoek = Math.atan2(-g.tx, g.ty) + kwart + (kans(g.nr, 94) < 0.5 ? 1 : -1) * (0.9 + 0.5 * kans(g.nr, 95)); k.giet('bord', los, { x, z: -y, hoek, maat: 0.95 }); schaduw({ x, y }, hoek, [-0.3, 0.05, -0.12, 0.3, 0.95, -0.02], [-0.3, 0.05, 0.02, 0.3, 0.95, 0.12]);
  }
  los.zet(); const tint = new Float32Array([1, 1, 1, 1]); return [{ vorm: schim.bouw(), plek: new Float32Array(4), tint, enkelSchim: true, straal: 1e4 }, { vorm: vlag.bouw(), plek: new Float32Array([V.x, 0, -V.y, 0]), tint, schim: null, stijl: 'goud', straal: 40, ver: 150 }];
}
