// Wie er in de bibliotheek van de Chocoladefabriek is: in het café, op de grote trap, in de oorfauteuils, achter de balies en op het dakterras. Alleen voor het oog, net als in extra.ts.
import { HOEK, kaart, TERRAS, TRIBUNE, VLOER, VLONDERS } from './bieb';
import type { Extra } from './extra';
import { BIJ, KLIP } from './mens';
import { WIE } from './wie';

const W = WIE, K = KLIP, kwart = Math.PI / 2, KRANT = { bij: BIJ.krant }, GLAS = { bij: BIJ.glas }, BEKER = { bij: BIJ.beker };
/** Waar je heen kijkt, in het gebouw gezien (zie HOEK in bieb.ts): `ZUID` is naar de grote trap toe, `WEST` naar het plein. */
const ZUID = 0, OOST = kwart, NOORD = Math.PI, WEST = -kwart;
/** Dezelfde plek in beide seizoenen, met iemand in najaarskleren en iemand in winterkleren. */
const op = (herfst: number, winter: number, klip: number, u: number, v: number, w: number, h: number, meer: Partial<Extra> = {}): Extra[] => { const [a, b] = kaart(u, v), e = { a, b, naar: HOEK + w - kwart, klip, kaart: true, h, ...meer }; return [{ ...e, wie: herfst, stijl: 'goud' }, { ...e, wie: winter, stijl: 'pijpaarde' }]; };
/** Op trede `j` van de grote trap, met de voeten op de trede eronder. */
const TREDE = VLOER[1] / TRIBUNE.treden, DIEP = (TRIBUNE.voet - TRIBUNE.top) / TRIBUNE.treden, trap = (herfst: number, winter: number, klip: number, u: number, j: number, meer?: Partial<Extra>) => op(herfst, winter, klip, u, TRIBUNE.voet - j * DIEP - 0.17, NOORD, j * TREDE, meer);
const [ACHTER, VOOR] = VLONDERS.map(q => (q.v0 + q.v1) / 2), E1 = VLOER[1], E2 = VLOER[2], PLANK = E1 + 0.15, KRUK = 0.33;

export const LEZERS: Extra[] = [
  // Kruim: achter en voor de bar, iemand met een dienblad, op de krukken en aan de tafels; en de balie bij de ingang
  op(W.trui, W.vest, K.kijk, 15.9, 57.2, ZUID, 0), op(W.blazer, W.trui, K.wacht, 14.25, 58.4, WEST, 0), op(W.puffer, W.muts, K.wacht, 14.9, 55.05, NOORD, 0), op(W.ober, W.ober, K.blad, 11.62, 58.9, ZUID - 0.25, 0, { bij: BIJ.blad }), op(W.vest, W.wol, K.kijk, 10, 46.02, NOORD, 0),
  op(W.rugzak, W.rugzak, K.zit, 15.42, 50.77, OOST, KRUK), op(W.hijab, W.jas, K.drink, 16.7, 51.16, WEST, KRUK, GLAS), op(W.jas, W.puffer, K.zit, 18.13, 49.97, NOORD, KRUK), op(W.meisje, W.jongen, K.zitzwaai, 19.63, 50.4, WEST - 0.2, KRUK),
  op(W.oma, W.blazer, K.lees, 14.9, 54.07, ZUID, 0, KRANT), op(W.grijs, W.hijab, K.drink, 15.9, 52.63, NOORD, 0, GLAS), op(W.puffer, W.grijs, K.zit, 17.25, 54.07, ZUID, 0), op(W.jas, W.muts, K.drink, 20.6, 52.63, NOORD, 0, GLAS), op(W.parka, W.oma, K.zit, 8.98, 57.5, OOST, 0), op(W.vest, W.wol, K.lees, 10.42, 60.6, WEST, 0, KRANT),
  op(W.grijs, W.parka, K.lees, 3.82, 54.9, WEST, 0, KRANT), op(W.oma, W.hijab, K.zit, 2.38, 53.9, OOST, 0), op(W.blazer, W.vest, K.drink, 3.82, 59.1, WEST, 0, GLAS), op(W.trui, W.trui, K.drink, 2.38, 58.1, OOST, 0, GLAS), op(W.jas, W.jas, K.lees, 5.68, 60.1, OOST, 0, KRANT), op(W.meisje, W.jongen, K.zit, 7.12, 61.1, WEST, 0), op(W.rugzak, W.blazer, K.drink, 5.68, 57.7, OOST, 0, GLAS),
  op(W.hijab, W.oma, K.wacht, 7.3, 46.5, ZUID, 0), op(W.meisje, W.meisje, K.juich, 13.1, 46.6, NOORD, 0),
  // op de grote trap, allemaal met uitzicht op de drone
  trap(W.jongen, W.meisje, K.zit, 19.9, 1), trap(W.jas, W.wol, K.zit, 19.2, 1), trap(W.rugzak, W.puffer, K.zit, 15.5, 2), trap(W.trui, W.rugzak, K.drink, 15.4, 4, GLAS), trap(W.meisje, W.jongen, K.zitzwaai, 19.6, 5), trap(W.blazer, W.grijs, K.lees, 15.6, 7, KRANT), trap(W.puffer, W.muts, K.zit, 19.7, 8),
  // eerste verdieping: de balie met het bordje, de fauteuils, de studietafels, en iemand die tussen de kasten loopt
  op(W.vest, W.vest, K.kijk, 12.3, 16.7, NOORD, E1), op(W.oma, W.oma, K.lees, 10.75, ACHTER + 0.75, OOST + 0.5, PLANK, KRANT), op(W.puffer, W.wol, K.zit, 13, ACHTER - 0.8, WEST + 0.4, PLANK), op(W.grijs, W.parka, K.lees, 13.1, VOOR - 0.3, WEST + 0.2, PLANK, KRANT),
  op(W.blazer, W.jas, K.lees, 19.1, 57.28, NOORD, E1, KRANT), op(W.hijab, W.hijab, K.zit, 18.1, 58.72, ZUID, E1), op(W.trui, W.muts, K.zit, 18.1, 54.08, NOORD, E1), op(W.jas, W.puffer, K.slenter, 7.5, 47.4, NOORD, E1, { lang: 11, vaart: 0.7 }),
  // tweede verdieping: een groepje aan de hoge tafel, iemand aan de werkbank, en lezers bij het raam
  op(W.trui, W.trui, K.praat, 13, 47.2, ZUID, E2), op(W.rugzak, W.grijs, K.klets, 14.2, 44.2, NOORD, E2), op(W.vest, W.parka, K.wacht, 16.6, 46.4, OOST, E2), op(W.grijs, W.wol, K.lees, 2.92, 52.9, WEST, E2, KRANT), op(W.hijab, W.jas, K.zit, 1.48, 51.9, OOST, E2),
  // en op het dakterras, met het hele oude Gouda voor je
  op(W.jas, W.parka, K.slok, 12, 61.4, WEST, TERRAS.vloer, BEKER), op(W.puffer, W.puffer, K.praat, 12.6, 60.2, WEST - 0.4, TERRAS.vloer), op(W.jongen, W.meisje, K.juich, 8.85, 61.3, ZUID, TERRAS.vloer + 0.62, { hop: 0.34 }), // en die springt op het bed
].flat();
