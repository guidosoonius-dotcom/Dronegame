// Wat er met een stadspand gebeurt als er een met de hand gebouwd pand voor in de plaats komt: welke muren vervallen, welke kleur de rest krijgt en welke bomen opzij schuiven.
// Welke panden dat zijn, staat per stad in beroemd.ts.
import { ICONEN } from './beroemd';
import type { Bouwer } from './bouwer';
import type { P } from './gevelhulp';
export { druk, ICONEN } from './beroemd';
export { VERF, type Icoon } from './icoon';

const OP_NR = new Map(ICONEN.map(i => [i.nr, i]));
export const isIcoon = (nr: number) => OP_NR.has(nr);

/** Vervalt dit stadsvlak? `p` zijn de hoeken op de kaart, met hoogte. */
export function vervalt(nr: number, isMuur: boolean, p: P[]): boolean {
  const i = OP_NR.get(nr); if (!i) return false; if (i.alles) return true;
  if (isMuur && i.weg?.some(rij => rij.some((a, j) => { const b = rij[j + 1]; if (!b) return false; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return p.every(([x, y]) => { const u = (x - a[0]) * tx + (y - a[1]) * ty, d = (x - a[0]) * ty - (y - a[1]) * tx; return Math.abs(d) < 0.75 && u > -1.1 && u < l + 1.1; }); }))) return true;
  if (i.strook) { const { a, b, z, rand } = i.strook, l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; if (p.every(([x, y]) => { const u = (x - a[0]) * tx + (y - a[1]) * ty, d = (x - a[0]) * ty - (y - a[1]) * tx; return d > z && u > -rand && u < l + rand; })) return true; }
  return !!i.rond && p.every(([x, y, h]) => h > i.rond!.y && Math.hypot(x - i.rond!.p[0], y - i.rond!.p[1]) < i.rond!.r);
}
export const verfVan = (nr: number) => OP_NR.get(nr)?.verf, icoonVan = (nr: number) => OP_NR.get(nr);

/** Bouwt alle iconen; elk houdt zijn pandnummer voor de spiegeling in het water. */
export function bouwIconen(k: Bouwer, los: Bouwer) { const oud = k.nr; for (const i of ICONEN) { k.nr = i.nr; i.bouw?.(k, los); } k.nr = oud; k.zet(); los.zet(); }

/** Bomen staan in de Goudse straten soms pal voor een bekende gevel. Die schuiven langs de straat op tot net naast het pand. */
export function vrijZicht(bomen: Int16Array): Int16Array {
  const uit = bomen.slice(); for (const { voor } of ICONEN) if (voor) {
    const [a, b] = voor, w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w;
    for (let i = 0; i < uit.length; i += 3) { const x = uit[i] / 40 - a[0], y = uit[i + 1] / 40 - a[1], u = x * tx + y * ty, d = x * ty - y * tx; if (d < 0 || d > 12 || u < -0.5 || u > w + 0.5) continue; const s = (u < w / 2 ? -1.4 : w + 1.4) - u; uit[i] += Math.round(s * tx * 40); uit[i + 1] += Math.round(s * ty * 40); }
  }
  return uit;
}
