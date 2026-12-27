// Wie er in Waddinxveen voor het oog bij komt: op de weekmarkt een koopman met een plank vol kaas en wie er langs de kramen schuifelt, in de winter de curlers en kringetjes rond het vuur, en wie er bij de verstopte grapjes hoort.
// De plekken zijn meters oost en noord op de kaart. Het spel rekent niet met ze.
import type { Stijl } from '../../stad/aankleding';
import type { Extra } from '../../stad/extra';
import { BIJ, KLIP as K } from '../../stad/mens';
import { WIE as W } from '../../stad/wie';
import { BAAN, MARKT } from './plattegrond';
import { GEMAAL } from './polder';
import { opRondje, RIJDER, RONDJE } from './roltrap';
import { VERSTOPT as V } from './verstopt';
import { TAFEL } from './wokkels';
export type { Extra } from '../../stad/extra';

const OOST = 0, NOORD = Math.PI / 2, WEST = Math.PI, ZUID = -Math.PI / 2, IJS = 0.05;
const op = (stijl: Stijl, wie: number, klip: number, x: number, y: number, naar: number, meer: Partial<Extra> = {}): Extra => ({ a: x, b: y, naar, wie, klip, stijl, ...meer });
/** Hetzelfde in beide jaargetijden, met in de winter iemand in een jas. */
const altijd = (goud: number, winter: number, klip: number, x: number, y: number, naar: number, meer: Partial<Extra> = {}): Extra[] => [op('goud', goud, klip, x, y, naar, meer), op('pijpaarde', winter, klip, x, y, naar, meer)];
/** Op de curlingbanen: meters oost en noord vanaf het midden van het ijs. */
const opIjs = (wie: number, klip: number, u: number, v: number, naar: number, meer: Partial<Extra> = {}): Extra => op('pijpaarde', wie, klip, MARKT.x + BAAN.a + u, MARKT.y - BAAN.b + v, naar, { h: IJS, ...meer });
/** Een kringetje rond een vuurkorf, met iets warms. */
const bijVuur = (x: number, y: number, wie: number[], van: number): Extra[] => wie.map((w, i) => { const h = van + i * 1.15; return op('pijpaarde', w, i % 3 === 1 ? K.praat : K.slok, x + Math.cos(h) * 1.2, y + Math.sin(h) * 1.2, h + Math.PI, i % 3 === 1 ? {} : { bij: BIJ.beker }); });
/** Wie er op de roltrappen van het Gouweplein staan, met een vaste afstand ertussen: herfst- en winterkleren, en hoe ze lopen. */
const opRoltrap = ([[W.jas, W.parka, K.wandel], [W.trui, W.puffer, K.loop], [W.grijs, W.grijs, K.wandel], [W.hijab, W.hijab, K.loop], [W.rugzak, W.muts, K.loop], [W.blazer, W.wol, K.wandel], [W.meisje, W.meisje, K.loop], [W.vest, W.jas, K.wandel], [W.jas, W.wol, K.loop], [W.puffer, W.puffer, K.wandel], [W.trui, W.muts, K.wandel]] as const).flatMap(([goud, winter, klip], i, l) => { const t = ((i + 0.31 * (i % 3)) / l.length) * RONDJE, r = opRondje(t, 0); return altijd(goud, winter, klip, r.x, -r.z, NOORD, { h: r.h, lang: RIJDER + t }); });
const bijWaaier = (u: number, v: number): [number, number] => [...GEMAAL.punt(-7.8 + u, 2.4 + v)], stil = { bij: BIJ.niets };

export const EXTRA: Extra[] = [
  // de weekmarkt
  op('goud', W.kaasboer, K.draag, -381.6, -76.4, OOST, { bij: BIJ.plank, lang: 5, vaart: 0.55 }), op('goud', W.vest, K.klets, -386.3, -83.2, OOST), op('goud', W.jas, K.praat, -385.3, -83.2, WEST), op('goud', W.oma, K.rol, -367.2, -82.4, WEST, { bij: BIJ.rollator, lang: 5.5, vaart: 0.42 }),
  op('goud', W.meisje, K.ballon, -402.8, -80.6, ZUID, { bij: BIJ.ballon, lang: 5, vaart: 0.8 }), op('goud', W.jongen, K.juich, -399.4, -76.9, ZUID - 0.9), op('goud', W.trui, K.tas, -378.4, -82, OOST, { bij: BIJ.tas, lang: 6, vaart: 0.7 }), op('goud', W.hijab, K.slok, -387.4, -85.2, NOORD + 0.6, { bij: BIJ.beker }),
  // curling: vegers op de zuidbaan, en wie er bij de huizen staat te juichen en te overleggen
  opIjs(W.vest, K.veeg, -2.6, -1.8, ZUID + 0.4, { bij: BIJ.bezem }), opIjs(W.parka, K.veeg, 2.6, -1.9, ZUID - 0.5, { bij: BIJ.bezem }), opIjs(W.muts, K.juich, 6.7, -1.4, WEST), opIjs(W.puffer, K.veeg, -1, 1.3, OOST + 0.3, { bij: BIJ.bezem }),
  opIjs(W.jas, K.kijk, -7, 2.6, OOST), opIjs(W.wol, K.praat, -6.8, 1.2, OOST + 0.9), opIjs(W.grijs, K.klets, -6, 1.8, WEST - 0.7), opIjs(W.hijab, K.juich, 6.8, 2.8, WEST),
  ...bijVuur(-380.8, -84.6, [W.grijs, W.muts], 0.95), ...bijVuur(-370.9, -83.9, [W.parka, W.jas, W.puffer], 0.3), ...bijVuur(-399.6, -80.6, [W.wol, W.puffer, W.oma], 2.2),
  // de kerstman bij zijn slee onder de boom, en twee kinderen die hem gezien hebben
  op('pijpaarde', W.kerstman, K.zwaai, -399.6, -76.6, OOST - 0.4), op('pijpaarde', W.meisje, K.juich, -397.7, -76.5, WEST + 0.1), op('pijpaarde', W.jongen, K.kijk, -397.9, -77.7, WEST - 0.4),
  ...opRoltrap,
  // bij de verstopte grapjes: de brugwachter op zijn krukje, oma op de trampoline, Kees met zijn zwembadpas, en wie erbij staat te kijken
  ...altijd(W.grijs, W.grijs, K.vis, V.brugwachter.x, V.brugwachter.y, V.brugwachter.w - NOORD, { ...stil, h: V.brugwachter.h + 0.03 }), ...altijd(W.oma, W.oma, K.juich, V.oma.x, V.oma.y, V.oma.w - NOORD, { ...stil, h: V.oma.h + 0.02, hop: 1.15 }),
  ...altijd(W.meisje, W.meisje, K.ballon, V.vlieger.x - 0.2, V.vlieger.y - 0.17, 0.71, { ...stil }), ...altijd(W.jongen, W.jongen, K.ballon, V.vliegertje.x - 0.14, V.vliegertje.y - 0.2, 0.98, { ...stil }), ...altijd(W.trui, W.parka, K.kijk, -53.6, 211.9, 0.9, { ...stil }),
  ...altijd(W.jongen, W.jongen, K.huppel, 49.9, 221.7, -0.156, { ...stil, lang: 13, vaart: 2.3 }), ...altijd(W.vest, W.parka, K.kijk, ...bijWaaier(1.9, 1.3), GEMAAL.hoek + WEST - 0.6), ...altijd(W.rugzak, W.puffer, K.foto, ...bijWaaier(0.5, 3), GEMAAL.hoek + NOORD, { bij: BIJ.toestel }), ...altijd(W.blazer, W.muts, K.foto, TAFEL.x - 2.1, TAFEL.y + 1.5, -0.6, { bij: BIJ.toestel }),
];
export const plekVan = (e: Extra): [number, number] => [e.a, e.b];
