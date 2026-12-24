// Langerhuize is twee keer zo hoog als de Goudse daken, en er is meer ruimte omheen.
import { tuning as gewoon } from '../tuning';
export type { Gevoeligheid } from '../tuning';

export const tuning = { ...gewoon, vlucht: { ...gewoon.vlucht, plafond: 78, bereik: 372 } } as const;
