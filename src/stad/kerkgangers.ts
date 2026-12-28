// Wie er in de Sint-Janskerk is: bezoekers met een audiogids, een gids met haar groepje bij een van de grote glazen, een koor dat oefent onder de viering, de koster met zijn bezem en de organist op zijn galerij. Alleen voor het oog, net als in extra.ts.
import type { Extra } from './extra';
import { BIJ, KLIP } from './mens';
import { DRAAI, kaart, PREEK } from './sintjan';
import { WIE } from './wie';

const W = WIE, K = KLIP, kwart = Math.PI / 2, KOOR = kwart, ZUID = 0, TOREN = -kwart, NOORD = Math.PI, BLAD = { bij: BIJ.krant }, GIDS = { bij: BIJ.telefoon }, FOTO = { bij: BIJ.toestel };
/** Dezelfde plek in beide seizoenen, met iemand in najaarskleren en iemand in winterkleren; `w` is waar je heen kijkt, in de maten van de kerk (src/stad/sintjan.ts). */
const op = (herfst: number, winter: number, klip: number, u: number, v: number, w: number, meer: Partial<Extra> = {}): Extra[] => { const [a, b] = kaart(u, v), e = { a, b, naar: DRAAI + w - kwart, klip, kaart: true, h: 0, zaal: true, ...meer }; return [{ ...e, wie: herfst, stijl: 'goud' }, { ...e, wie: winter, stijl: 'pijpaarde' }]; };
/** Op een stoel in het schip: rij `j` en plaats `i`, links (-1) of rechts (1) van het pad; zie stoelen() in sintjaninboedel.ts. */
const stoel = (herfst: number, winter: number, klip: number, j: number, kant: number, i: number, meer?: Partial<Extra>) => op(herfst, winter, klip, 29.4 + j * 0.95, kant * (1.72 + i * 0.56), KOOR, meer);
/** Op een bank in het koor. */
const koorbank = (herfst: number, winter: number, klip: number, i: number, v: number, meer?: Partial<Extra>) => op(herfst, winter, klip, 84.3 + i * 1.05 + 0.3, v, KOOR, { h: 0.08, ...meer });

export const KERKGANGERS: Extra[] = [
  // binnen bij het portaal: de balie met audiogidsen, en wie er net een kreeg
  op(W.vest, W.vest, K.kijk, 4.1, 13.36, NOORD), op(W.oma, W.hijab, K.wacht, 4.5, 11.72, ZUID), op(W.rugzak, W.parka, K.bel, 6.9, 12.4, KOOR, GIDS), op(W.grijs, W.wol, K.zit, 14.3, 13.58, NOORD), op(W.jas, W.oma, K.lees, 15.3, 13.58, NOORD, BLAD),
  // de brede zuidbeuk: een gids met haar groepje bij glas 25, een kind met een verrekijker, iemand die het glas naschildert, en de banken langs de muur
  op(W.blazer, W.wol, K.klets, 42.7, 21.2, NOORD), op(W.grijs, W.parka, K.kijk, 40.3, 18.2, ZUID + 0.35), op(W.oma, W.hijab, K.wacht, 41.3, 17.5, ZUID + 0.2), op(W.jas, W.puffer, K.kijk, 42.3, 17.1, ZUID), op(W.rugzak, W.rugzak, K.foto, 43.5, 17.4, ZUID - 0.1, FOTO), op(W.meisje, W.jongen, K.juich, 42.9, 18.5, ZUID), op(W.hijab, W.jas, K.kijk, 44.6, 18, ZUID - 0.3), op(W.puffer, W.muts, K.wacht, 45.4, 18.9, ZUID - 0.5),
  op(W.jongen, W.meisje, K.kijk, 52.6, 16.95, ZUID), op(W.trui, W.trui, K.wacht, 53.7, 16.9, ZUID + 0.4), op(W.hijab, W.hijab, K.schilder, 62.1, 17.3, ZUID, { bij: BIJ.penseel }),
  op(W.vest, W.wol, K.lees, 34.1, 22.58, NOORD, BLAD), op(W.trui, W.vest, K.zit, 34.9, 22.58, NOORD), op(W.jas, W.blazer, K.zit, 61, 22.58, NOORD), op(W.meisje, W.meisje, K.zitzwaai, 61.8, 22.58, NOORD),
  // het dwarspand: twee die napraten onder het ene grote glas, en drie die omhoog kijken naar het andere
  op(W.blazer, W.jas, K.praat, 72.3, 20.2, KOOR), op(W.puffer, W.oma, K.klets, 73.4, 20.2, TOREN), op(W.puffer, W.puffer, K.foto, 74.1, -15.4, NOORD, FOTO), op(W.jongen, W.jongen, K.juich, 73.1, -16.4, NOORD), op(W.parka, W.muts, K.bel, 75.7, -17.1, NOORD, GIDS),
  // de kooromgang en het koor
  op(W.grijs, W.hijab, K.slenter, 84.6, -12.7, KOOR, { lang: 12, vaart: 0.6 }), op(W.trui, W.trui, K.kijk, 101, -12.3, NOORD + 0.2), op(W.meisje, W.jongen, K.kijk, 102, -12.1, NOORD + 0.2), op(W.jas, W.wol, K.bel, 112.4, 1.2, KOOR, GIDS), op(W.rugzak, W.blazer, K.kijk, 103.4, 12.6, ZUID - 0.3),
  koorbank(W.oma, W.oma, K.zit, 2, -1.9), koorbank(W.grijs, W.grijs, K.zit, 2, -2.6), koorbank(W.vest, W.wol, K.lees, 4, -3.4, BLAD), koorbank(W.hijab, W.parka, K.zit, 1, 3.1),
  // het koor dat oefent, met zijn dirigent
  op(W.trui, W.trui, K.zwaai, 74, 1.95, ZUID), ...([[W.blazer, W.wol], [W.jas, W.parka], [W.oma, W.jas], [W.grijs, W.oma], [W.vest, W.blazer]] as const).map(([a, b], i) => op(a, b, K.lees, 72 + i * 1.02, 3.35 + 0.12 * (i - 2) ** 2 * -0.5, NOORD + (2 - i) * 0.12, BLAD)), ...([[W.wol, W.grijs], [W.jas, W.vest], [W.parka, W.wol], [W.blazer, W.jas]] as const).map(([a, b], i) => op(a, b, K.lees, 72.5 + i * 1.02, 4.25, NOORD + (1.5 - i) * 0.1, BLAD)),
  // het schip: op de stoelen, een wandelaar in het middenpad, iemand op de preekstoel, en de koster die nog even veegt
  stoel(W.grijs, W.grijs, K.zit, 17, -1, 0), stoel(W.oma, W.wol, K.zit, 17, -1, 1), stoel(W.hijab, W.jas, K.zit, 25, -1, 2), stoel(W.rugzak, W.puffer, K.zit, 28, -1, 0), stoel(W.meisje, W.jongen, K.zitzwaai, 33, -1, 0), stoel(W.trui, W.vest, K.zit, 33, -1, 1), stoel(W.blazer, W.parka, K.lees, 30, 1, 1, BLAD), stoel(W.puffer, W.oma, K.zit, 7, 1, 0), stoel(W.jas, W.hijab, K.zit, 7, 1, 1),
  op(W.parka, W.muts, K.slenter, 33, -0.2, KOOR, { lang: 21, vaart: 0.65 }), op(W.blazer, W.grijs, K.praat, PREEK.u, PREEK.v, NOORD, { h: PREEK.vloer - 0.05 }), op(W.puffer, W.parka, K.veeg, 19.6, -3.1, KOOR + 0.5, { bij: BIJ.bezem }), op(W.oma, W.oma, K.rol, 40.5, -18.4, KOOR, { bij: BIJ.rollator, lang: 8, vaart: 0.42 }), op(W.rugzak, W.jas, K.kijk, 53, -19.6, NOORD),
  // en boven: de organist zwaait je uit, en op de galerij in de hoek staat iemand te kijken
  op(W.grijs, W.vest, K.zwaai, 7.9, 3.5, KOOR, { h: 5.86 }), op(W.trui, W.blazer, K.kijk, 7.4, -7.5, NOORD, { h: 5.05 }),
].flat();
