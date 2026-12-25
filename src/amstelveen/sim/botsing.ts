// Dezelfde botsingen als in Gouda, met één verschil: binnen in Langerhuize vliegt de drone vanzelf rustiger.
import { maakOmgeving as gewoon } from '../../sim/botsing';
import type { Omgeving } from '../../sim/vlucht';
import { INGANG, waar, zuidmuur } from '../stad/ruimte';

const GARAGE = 0.6, ATRIUM = 0.6, VOORAF = 10; // zoveel meter voor de ingang begint het afremmen
/** Hoe hard je op deze plek gaat, als deel van gewoon. */
export function tempo(x: number, y: number, h: number): number {
  const w = waar(x, y, h); if (w) return w === 1 ? GARAGE : ATRIUM; if (h > 4 || x < INGANG.van[0] - 1 || x > INGANG.tot[0] + 1) return 1;
  const ver = zuidmuur(x) - y; return ver > 0 && ver < VOORAF ? GARAGE + (1 - GARAGE) * (ver / VOORAF) : 1;
}
export const maakOmgeving: typeof gewoon = (bots, los, welk) => { const om: Omgeving = gewoon(bots, los, welk); om.tempo = p => tempo(p.x, -p.z, p.y); return om; };
