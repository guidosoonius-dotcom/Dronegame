// Wie er op de fiets zit: forenzen, ouders met een bakfiets, en scholieren die met z'n tweeën naast elkaar rijden, in groepjes tot acht. Waar ze zijn bepaalt het verkeer (verkeer.ts); hier staat alleen wie bij wie hoort.
import type { Rol } from '../../stad/aankleding';
import type { Vorm } from '../../stad/mensen';
import { kans } from '../../stad/rijden';
import { FIETSBANEN } from './kruisen';

/** Eén mens in een stel: zoveel meter voor en links van de eerste. */
export interface Fietser { voor: number; zij: number; y: number; v: Vorm; doet?: Rol['doet']; kind?: boolean; zit?: boolean }
/** Wie samen fietst. `s`: waar ze beginnen op hun rondje, `lang`: van het voorste voorwiel tot het laatste achterwiel, `breed`: rijden ze naast elkaar? */
export interface Stel { lijn: number; s: number; lang: number; breed: boolean; leden: Fietser[] }
const VOLWASSEN: Vorm[] = ['jack', 'trui', 'rok', 'jas', 'winter', 'pet', 'jack', 'colbert'], SCHOLIER: Vorm[] = ['jack', 'trui', 'jack', 'winter', 'trui', 'rok'];
/** Zoveel stellen rijden er op elk rondje. */
const AANTAL = [46, 54];
export const STELLEN: Stel[] = FIETSBANEN.flatMap((b, lijn) => Array.from({ length: AANTAL[lijn] }, (_, i) => {
  const n = 1000 * lijn + i, r = kans(n, 31), s = ((i + 0.34 * kans(n, 32)) * b.lang) / AANTAL[lijn], een = (voor: number, zij: number, k: number, L: Vorm[]): Fietser => ({ voor, zij, y: 0, v: L[Math.floor(kans(n + k * 17, 33) * L.length)] });
  if (r < 0.56) return { lijn, s, lang: 1.8, breed: false, leden: [een(0, 0, 0, VOLWASSEN)] };
  if (r < 0.66) return { lijn, s, lang: 2.5, breed: false, leden: [{ ...een(0, 0, 0, VOLWASSEN), doet: 'bakfiets' }, ...[0.62, 1.02].slice(0, kans(n, 34) < 0.6 ? 2 : 1).map((voor): Fietser => ({ voor, zij: 0, y: 0.4, v: 'kind', doet: 'bak', kind: true, zit: true }))] };
  if (r < 0.74) return { lijn, s, lang: 1.8, breed: false, leden: [een(0, 0, 0, VOLWASSEN), { voor: -0.62, zij: 0, y: 0.5, v: 'kind', doet: 'zitje', kind: true, zit: true }] };
  const rijen = r < 0.84 ? 1 : 2 + Math.floor(kans(n, 35) * 3); // hoe laat is het? De school is uit
  return { lijn, s, lang: 1.8 + (rijen - 1) * 2.35, breed: true, leden: Array.from({ length: rijen * 2 - (rijen > 2 && kans(n, 36) < 0.5 ? 1 : 0) }, (_, k) => een(-Math.floor(k / 2) * 2.35 - 0.3 * kans(n + k, 37), (k % 2) * 0.72, k, rijen > 1 ? SCHOLIER : VOLWASSEN)) };
}));
