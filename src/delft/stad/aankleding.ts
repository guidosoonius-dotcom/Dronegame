// De aankleding van Delft: die van Gouda, met eigen lantaarns en straatmeubilair, en de plekken van de geparkeerde auto's.
import { bouwAankleding as gewoon, botsPlek as gewonePlek, LEEG, type Groep, type Plek } from '../../stad/aankleding';
import type { Bouwer } from '../../stad/bouwer';
import type { Fiets } from '../../stad/fiets';
import { groep, type Wie } from '../../stad/leven';
import { HOOG, lantaarn, meubilair, SPUL } from './spullen';
import { sneeuwpop } from './verstopt';
export * from '../../stad/aankleding';

export function bouwAankleding(plekken: Plek[], erbij: Wie[] = [], fietsen: Fiets[] = []): Groep[] {
  const auto = groep(LEEG, plekken.filter(p => p.soort === SPUL.auto).map(p => ({ x: p.x, y: p.y, w: p.hoek + Math.PI / 2 })), { auto: true });
  return [...gewoon(plekken.filter(p => p.soort < 5), erbij, fietsen).map(g => (g.lamp ? { ...g, vorm: lantaarn(), ver: 230, zacht: 20 } : g)), ...meubilair(plekken), auto, sneeuwpop()];
}
/** Tegen palen bots je; over prullenbakken en paaltjes vlieg je heen. */
export function botsPlek(b: Bouwer, p: Plek) {
  if (p.soort < 5) return gewonePlek(b, p); const h = HOOG[p.soort]; if (h) b.zet(p.x, 0, -p.y).ring(0, 0, h[0], h[0], 0, h[1], 4);
  if (p.soort === 5) b.zet(p.x, 0, -p.y, p.hoek).blok(0, 7.9, -0.15, 1.85, 8.2, 0.15); if (p.soort === SPUL.boven) b.zet(p.x, 0, -p.y, p.hoek).blok(-0.06, 5.5, 0, 0.06, 6.05, 3.4); if (p.soort === SPUL.abri) b.zet(p.x, 0, -p.y, p.hoek).blok(-2, 0, -0.86, 2, 2.5, 0.9);
}
