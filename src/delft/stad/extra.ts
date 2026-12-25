// Wie er op de Markt van Delft voor het oog bij komt: kooplui die een plank dragen, iemand in klederdracht die met de Nieuwe Kerk op de foto gaat, en in de winter kringetjes rond het vuur en de kerstman bij zijn slee.
// De plekken liggen op de Markt zelf: `a` van het Stadhuis naar de kerk, `b` van noord naar zuid (src/delft/stad/markt.ts). Het spel rekent niet met ze.
import type { Stijl } from '../../stad/aankleding';
import type { Extra } from '../../stad/extra';
import { BIJ, KLIP as K } from '../../stad/mens';
import { WIE as W } from '../../stad/wie';
import { opMarkt } from '../../stad/markt';
import { MARKT } from './plattegrond';
import { VERSTOPT as V, type Plaats } from './verstopt';
export type { Extra } from '../../stad/extra';

const M = MARKT.hoek, KERK = M, STADHUIS = M + Math.PI, ZUID = M - Math.PI / 2, NOORD = M + Math.PI / 2;
const op = (stijl: Stijl, wie: number, klip: number, a: number, b: number, naar: number, meer: Partial<Extra> = {}): Extra => ({ a, b, naar, wie, klip, stijl, ...meer });
/** Een kringetje rond een vuurkorf, met iets warms. */
const bijVuur = (a: number, b: number, wie: number[], van: number): Extra[] => wie.map((w, i) => { const h = van + i * 1.15; return op('pijpaarde', w, i % 3 === 1 ? K.praat : K.slok, a + Math.cos(h) * 1.2, b + Math.sin(h) * 1.2, STADHUIS - h, i % 3 === 1 ? {} : { bij: BIJ.beker }); });

/** Bij een verstopt grapje: `x` naar links en `z` naar voren vanaf de plek, `kijkt` gedraaid ten opzichte van de voorkant. In de winter staat daar iemand anders, of dezelfde in een jas. */
const erbij = (p: Plaats, x: number, z: number, kijkt: number, goud: [wie: number, klip: number, bij?: number], winter: [wie: number, klip: number, bij?: number] = goud, h = p.h): Extra[] => ([['goud', goud], ['pijpaarde', winter]] as const).map(([stijl, [wie, klip, bij]]) => ({ a: p.x + Math.cos(p.w) * x + Math.sin(p.w) * z, b: p.y + Math.sin(p.w) * x - Math.cos(p.w) * z, naar: p.w + kijkt - Math.PI / 2, wie, klip, bij, stijl, kaart: true, h }));
/** Wie er komt hospiteren, van voor naar achter: wie en wat diegene doet, in het gouden uur en in de winter. */
const RIJ: [[number, number, number?], [number, number, number?]][] = [[[W.rugzak, K.praat], [W.muts, K.praat]], [[W.trui, K.kijk], [W.parka, K.kijk]], [[W.hijab, K.app, BIJ.telefoon], [W.hijab, K.app, BIJ.telefoon]], [[W.vest, K.wacht], [W.puffer, K.wacht]], [[W.puffer, K.app, BIJ.telefoon], [W.jas, K.slok, BIJ.beker]], [[W.jas, K.klets], [W.wol, K.klets]], [[W.blazer, K.praat], [W.muts, K.praat]], [[W.rugzak, K.app, BIJ.telefoon], [W.parka, K.app, BIJ.telefoon]], [[W.grijs, K.wacht], [W.grijs, K.wacht]], [[W.trui, K.bel, BIJ.telefoon], [W.puffer, K.bel, BIJ.telefoon]], [[W.hijab, K.kijk], [W.hijab, K.kijk]], [[W.vest, K.app, BIJ.telefoon], [W.jas, K.app, BIJ.telefoon]]];

export const EXTRA: Extra[] = [
  // bij de verstopte grapjes: het dakterras, de rij voor een kamer, de schilder, en wie de sleutels beneden liet liggen
  ...erbij(V.dakterras, 0.55, -1.2, 0, [W.trui, K.zit], [W.muts, K.zit], V.dakterras.h + 0.05), ...erbij(V.dakterras, -0.6, -1.2, 0.2, [W.rugzak, K.zit], [W.parka, K.zit], V.dakterras.h + 0.05), ...erbij(V.dakterras, -1.3, 2.1, 2.2, [W.hijab, K.dans], [W.hijab, K.dans]), ...erbij(V.dakterras, 0.2, 2.6, 2.9, [W.vest, K.dans], [W.wol, K.dans]), ...erbij(V.dakterras, 1.5, 2.2, -2.2, [W.puffer, K.juich], [W.puffer, K.juich]), ...erbij(V.dakterras, 3.4, -1.5, Math.PI, [W.jas, K.drink, BIJ.beker], [W.jas, K.slok, BIJ.beker]),
  ...RIJ.flatMap(([g, w], i) => erbij(V.hospiteren, 0.12 * Math.sin(i * 2.3), 0, 0, g, w).map(e => ({ ...e, a: e.a - 0.829 * 0.92 * i, b: e.b - 0.559 * 0.92 * i, naar: 0.593 + (i % 4 === 1 ? 2.6 : 0.25 * Math.sin(i * 1.7)) }))),
  ...erbij(V.schilder, -1.5, 0.75, 2.2, [W.hijab, K.schilder, BIJ.penseel]), ...erbij(V.boven, 0, 0, 0, [W.rugzak, K.bel, BIJ.telefoon], [W.muts, K.bel, BIJ.telefoon]),
  // de weekmarkt: kooplui in de gangpaden, twee die het eens worden, en wie er langs de kramen schuifelt
  op('goud', W.kaasboer, K.draag, -28, -11.6, KERK, { bij: BIJ.plank, lang: 4.8, vaart: 0.55 }), op('goud', W.kaasboer, K.draag, 23, 12.0, STADHUIS, { bij: BIJ.plank, lang: 4.8, vaart: 0.5 }),
  op('goud', W.vest, K.klets, 9.6, 2.0, KERK), op('goud', W.jas, K.praat, 10.5, 2.0, STADHUIS), op('goud', W.oma, K.rol, 1.4, 11.2, KERK, { bij: BIJ.rollator, lang: 6.6, vaart: 0.42 }),
  op('goud', W.dracht, K.zwaai, 35.6, -1.9, STADHUIS), op('goud', W.blazer, K.foto, 32.8, -1.7, KERK, { bij: BIJ.toestel }), op('goud', W.hijab, K.kijk, 32.4, -2.9, KERK - 0.2), // op de foto met de Nieuwe Kerk erachter
  op('goud', W.jongen, K.juich, -34.9, 4.3, STADHUIS - 0.5), op('goud', W.meisje, K.ballon, -29.6, 11.6, KERK, { bij: BIJ.ballon, lang: 6, vaart: 0.8 }), op('goud', W.trui, K.drink, -32.0, 12.7, STADHUIS + 0.4, { bij: BIJ.beker }),
  // de kerstmarkt: rond elk vuur een kringetje
  ...bijVuur(-25.9, -1.5, [W.grijs, W.muts], 1.0), ...bijVuur(-12.4, 1.4, [W.parka, W.jas], 1.05), ...bijVuur(-12.4, 1.4, [W.hijab], 4.7), ...bijVuur(0, 2.3, [W.wol, W.puffer], 1.15), ...bijVuur(-33.6, 5.4, [W.muts, W.vest, W.trui, W.parka], 0.3),
  // de kerstman bij zijn slee onder de boom, met kinderen die hem gezien hebben
  op('pijpaarde', W.kerstman, K.zwaai, -12.7, 8.3, NOORD + 0.15), op('pijpaarde', W.meisje, K.juich, -13.5, 6.7, ZUID + 0.4), op('pijpaarde', W.jongen, K.kijk, -12.3, 6.5, ZUID), op('pijpaarde', W.wol, K.kijk, -11.2, 5.9, ZUID - 0.5),
];
export const plekVan = (e: Extra): [number, number] => (e.kaart ? [e.a, e.b] : opMarkt(e.a, e.b));
