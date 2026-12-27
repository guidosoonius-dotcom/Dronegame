// De aankleding van Waddinxveen: die van Gouda, met eigen lantaarns en straatmeubilair, dieren in de wei en jachten langs de kade, en de plekken van de geparkeerde auto's.
import { bouwAankleding as gewoon, botsPlek as gewonePlek, LEEG, loop as gewoneLoop, type Groep, type Plek } from '../../stad/aankleding';
import { Bouwer } from '../../stad/bouwer';
import type { Fiets } from '../../stad/fiets';
import { groep, type Wie } from '../../stad/leven';
import { staHoogte } from './hoogte';
import { hoogte, trede } from './laagte';
import { opRondje, RIJDER } from './roltrap';
import { HOOG, meubilair, SPUL } from './spullen';
export * from '../../stad/aankleding';

export function bouwAankleding(plekken: Plek[], erbij: Wie[] = [], fietsen: Fiets[] = []): Groep[] {
  const auto = groep(LEEG, plekken.filter(p => p.soort === SPUL.auto).map(p => ({ x: p.x, y: p.y, w: p.hoek + Math.PI / 2 })), { auto: true });
  const l = gewoon(plekken.filter(p => p.soort < 5), erbij, fietsen);
  for (const g of l) if (g.volk) { // op het perron en op het dek van het Gouweplein staan mensen hoger; wie loopt blijft op straat
    const rijdt = new Set(g.rit?.map(r => r.i)); for (let i = 0; i < g.plek.length / 4; i++) if (!rijdt.has(i)) g.plek[i * 4 + 1] += staHoogte(g.plek[i * 4], -g.plek[i * 4 + 2]);
    g.rit = g.rit?.map(r => ({ ...r, y: r.y + staHoogte(r.lijn.p[0], -r.lijn.p[1]) }));
  }
  return [...l, ...meubilair(plekken), auto];
}
const daalt = new WeakMap<Groep, number[]>();
/** Wie de trap bij het Gouweplein op of af loopt, volgt de grond. Wie met de roltrappen gaat loopt een eigen rondje. */
export function loop(g: Groep, tijd: number) {
  const rijdt = g.loopt![4] - RIJDER; if (rijdt >= 0) { const r = opRondje(rijdt + tijd, tijd), nu = [r.x, r.h, r.z, r.w]; g.plek.set(nu); g.beeld?.set(nu); g.weg?.set([r.weg, r.stil]); return; }
  gewoneLoop(g, tijd); let wie = daalt.get(g); if (!wie) { const l = g.loopt!; wie = []; for (let j = 0; j < l.length; j += 7) if (l[j + 4] >= 3 && Array.from({ length: Math.ceil(l[j + 4]) + 1 }, (_, d) => hoogte(l[j] + l[j + 2] * Math.min(d, l[j + 4]), -l[j + 1] - l[j + 3] * Math.min(d, l[j + 4]))).some(h => h)) wie.push(j / 7); daalt.set(g, wie); }
  for (const i of wie) for (const q of [g.plek, g.beeld]) if (q) q[i * 4 + 1] = hoogte(q[i * 4], -q[i * 4 + 2]);
}
/** Tegen palen bots je; over prullenbakken, klikobakken en koeien vlieg je heen. */
export function botsPlek(b: Bouwer, p: Plek) {
  const laag = hoogte(p.x, p.y, trede); if (!laag) return opStraat(b, p); const los = new Bouwer(); opStraat(los, p); b.zet();
  for (let i = 0, v = los.punten; i < v.length; i += 9) { const op = (j: number): [number, number, number] => [v[i + j], v[i + j + 1] + laag, v[i + j + 2]]; b.drie(op(0), op(3), op(6)); }
}
function opStraat(b: Bouwer, p: Plek) {
  if (p.soort < 5) return gewonePlek(b, p); const h = HOOG[p.soort]; if (h) b.zet(p.x, 0, -p.y).ring(0, 0, h[0], h[0], 0, h[1], 4);
  if (p.soort === SPUL.hoog) b.zet(p.x, 0, -p.y, p.hoek).blok(0, 8.9, -0.15, 2.15, 9.2, 0.15); if (p.soort === SPUL.boog) b.zet(p.x, 0, -p.y, p.hoek).blok(0.2, 6, -0.14, 2.1, 6.3, 0.14); if (p.soort === SPUL.abri) b.zet(p.x, 0, -p.y, p.hoek).blok(-2, 0, -0.86, 2, 2.5, 0.9); if (p.soort === SPUL.trampoline) b.zet(p.x, 0, -p.y).ring(0, 0, 1.78, 1.78, 0.7, 0.86, 8); if (p.soort === SPUL.kas) b.zet(p.x, 0, -p.y, p.hoek).blok(-1, 0, -1.35, 1, 1.9, 1.35);
}
