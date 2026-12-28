// Wie er in Gouda voor het oog bij komt op de Markt: kaasdragers, een kringetje bij het vuur, de kerstman bij zijn slee. En de lezers in de Chocoladefabriek (lezers.ts) en wie er in de Sint-Jan is (kerkgangers.ts). Het spel rekent niet met ze (src/stad/volk.ts zet ze neer).
import type { Stijl } from './aankleding';
import { KERKGANGERS } from './kerkgangers';
import { LEZERS } from './lezers';
import { opMarkt } from './markt';
import type { Plaats } from './grapvormen';
import { BIJ, KLIP } from './mens';
import { naast, VERSTOPT as V } from './verstopt';
import { WIE } from './wie';

const W = WIE, K = KLIP, kwart = Math.PI / 2;
/** Iemand die er alleen voor het oog bij is: op de strook van de Markt (a, b), of op de kaart (oost, noord). `naar`: waar hij heen kijkt of loopt, `lang`: hoeveel meter hij heen en weer loopt, `h`: hoe hoog hij staat, `hop`: hoe hoog hij daar op en neer springt, `zaal`: binnen in de kerk; alleen te zien als je daar binnenkijkt. */
export interface Extra { a: number; b: number; naar: number; wie: number; klip: number; bij?: number; lang?: number; vaart?: number; stijl: Stijl; kaart?: boolean; h?: number; hop?: number; zaal?: boolean }
const M = 1.279, HEEN = M, TERUG = M + Math.PI, STADHUIS = M - kwart, WEST = M + kwart; // richtingen op de strook: langs, terug, naar het Stadhuis en ervan af
const op = (stijl: Stijl, wie: number, klip: number, a: number, b: number, naar: number, meer: Partial<Extra> = {}): Extra => ({ a, b, naar, wie, klip, stijl, ...meer });
/** Een kringetje rond een vuurkorf, met iets warms. */
const bijVuur = (a: number, b: number, wie: number[], van: number): Extra[] => wie.map((w, i) => { const h = van + i * 1.15; return op('pijpaarde', w, i % 3 === 1 ? K.praat : K.slok, a + Math.cos(h) * 1.15, b + Math.sin(h) * 1.15, M + Math.PI - h, i % 3 === 1 ? {} : { bij: BIJ.beker }); });
/** Iemand bij een verstopt grapje (verstopt.ts), in najaars- en in winterkleren: `x` naar rechts en `z` naar voren gezien, met zijn neus naar (kx, kz). */
const bijGrap = (p: Plaats, herfst: number, winter: number, klip: number, x: number, z: number, kx: number, kz: number, meer: Partial<Extra> = {}): Extra[] => { const [a, b] = naast(p, x, z), e = { a, b, naar: p.w + Math.atan2(kx - x, kz - z) - kwart, klip, kaart: true, ...meer }; return [{ ...e, wie: herfst, stijl: 'goud' }, { ...e, wie: winter, stijl: 'pijpaarde' }]; };
/** De kaasmarkt en de kerstmarkt krijgen er mensen bij die daar horen. Zij staan nergens waar je laag vliegt (tests/volk.test.ts). */
export const EXTRA: Extra[] = [
  // kaasdragers aan weerszijden van de rijen kaas, twee boeren die het eens worden, en een vrouw in klederdracht die op de foto gaat
  op('goud', W.kaasboer, K.draag, 9.7, -3, STADHUIS, { bij: BIJ.plank, lang: 4.8, vaart: 0.55 }), op('goud', W.kaasboer, K.draag, -1.7, 1.8, WEST, { bij: BIJ.plank, lang: 4.8, vaart: 0.5 }),
  op('goud', W.kaasboer, K.klets, 6.35, 2.05, HEEN), op('goud', W.kaasboer, K.praat, 7.2, 2.05, TERUG), op('goud', W.dracht, K.kijk, 3.9, 2.05, WEST + 0.2), op('goud', W.blazer, K.foto, 4.0, -2.9, STADHUIS, { bij: BIJ.toestel }),
  op('goud', W.jongen, K.juich, 2.5, -6.7, TERUG - 0.7), op('goud', W.meisje, K.ballon, 3.4, -7.4, HEEN, { bij: BIJ.ballon, lang: 6, vaart: 0.8 }),
  op('goud', W.oma, K.rol, -15.4, 2.7, HEEN, { bij: BIJ.rollator, lang: 6.6, vaart: 0.42 }),
  ...bijVuur(-11.6, 1.6, [W.grijs, W.muts], 1.3), ...bijVuur(7.8, 1.6, [W.parka, W.jas, W.hijab], 0.2), ...bijVuur(-12.9, -5.6, [W.wol, W.puffer], 3.4),
  // de kerstman bij zijn slee onder de boom, met kinderen die hem gezien hebben
  op('pijpaarde', W.kerstman, K.zwaai, 24.4, -15.6, 2.5, { kaart: true }), op('pijpaarde', W.meisje, K.juich, 23.2, -14.5, -0.75, { kaart: true }), op('pijpaarde', W.jongen, K.kijk, 23.0, -15.7, 0.1, { kaart: true }), op('pijpaarde', W.wol, K.kijk, 21.9, -14.6, -0.4, { kaart: true }),
  // de turfverkoper met zijn krant, de glazenwasser van de Sint-Jan, een toerist bij de wegwijzer, en een boer die de weegschaal niet vertrouwt
  ...bijGrap(V.turf, W.grijs, W.wol, K.lees, 1.95, 0.3, 1.95, 9, { bij: BIJ.krant }), ...bijGrap(V.gondel, W.vest, W.vest, K.zeem, -0.55, 0, -0.55, -9, { h: V.gondel.h + 0.09 }),
  ...bijGrap(V.wijzer, W.rugzak, W.parka, K.foto, 1.6, -1.7, 0, 0, { bij: BIJ.toestel }), ...bijGrap(V.schaal, W.kaasboer, W.jas, K.kijk, -3.4, 0.9, 0, 0, { bij: BIJ.niets }),
  ...LEZERS, ...KERKGANGERS,
];
export const plekVan = (e: Extra): [number, number] => (e.kaart ? [e.a, e.b] : opMarkt(e.a, e.b));
