// De route begint in de voorstad buiten de Dijkspoort, ruim 550 meter van het nulpunt op de Markt. De slinger zwaait hier maar weinig: de sluis en de straat naar de Markt zijn smal.
import { tuning as gewoon } from '../tuning';
export type { Gevoeligheid } from '../tuning';

export const tuning = { ...gewoon, vlucht: { ...gewoon.vlucht, plafond: 52, bereik: 690 }, take: { ...gewoon.take, duur: 100 }, lichtjes: { ...gewoon.lichtjes, opzij: 1, omhoog: 0.45 } } as const;
