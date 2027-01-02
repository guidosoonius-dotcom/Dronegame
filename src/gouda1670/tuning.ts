// De vlucht door 1670 is met ruim 1.800 meter de langste van alle, met een lage sluis en een smalle Waag erin. Daarom meer tijd, en lichtjes die netter op de lijn hangen. Verder vliegt alles zoals altijd.
import { tuning as gewoon } from '../tuning';
export type { Gevoeligheid } from '../tuning';

/** Zoveel tellen heb je van laag water tot het vloed is. */
export const ACCU = 160;
export const tuning = { ...gewoon, vlucht: { ...gewoon.vlucht, plafond: 52, bereik: 740 }, take: { ...gewoon.take, duur: ACCU }, lichtjes: { ...gewoon.lichtjes, opzij: 0.5, omhoog: 0.3 } } as const;
