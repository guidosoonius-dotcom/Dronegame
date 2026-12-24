// Geparkeerde auto's langs het water, op de parkeervakken die er in het echt ook liggen (tools/stad/auto.py). Dezelfde vier modellen als in Amstelveen, lichter gemaakt.
import { LEEG, type Groep, type Spul } from './aankleding';
import type { Kleur } from './bouwer';
import type { Ding } from './straat';

const SOORTEN: Spul[] = ['stadsauto', 'hatchback', 'stationwagen', 'bestelbus'];
/** Gewone autokleuren, de rustige het vaakst. */
const LAK: Kleur[] = [[196, 199, 203], [58, 61, 66], [226, 226, 222], [24, 26, 30], [116, 121, 127], [38, 56, 84], [196, 199, 203], [92, 28, 32], [58, 61, 66], [70, 84, 76], [226, 226, 222], [122, 142, 158], [168, 156, 136]];

/** Een eenvoudige vorm is er niet: tot de modellen binnen zijn staat er niets. Je botst er ook niet tegenaan; ze staan daarom ruim naast elke lage vlieglijn. */
export function bouwAutos(lijst: Ding[]): Groep[] {
  return SOORTEN.map((spul, i): Groep => { const l = lijst.filter(d => Math.round(d.a) === i); return { vorm: LEEG, spul, schim: null, plek: Float32Array.from(l.flatMap(d => [d.x, 0, -d.y, d.hoek + Math.PI / 2])), tint: Float32Array.from(l.flatMap(d => [...LAK[Math.round(d.b) % LAK.length].map(v => v / 255), 1])) }; });
}
