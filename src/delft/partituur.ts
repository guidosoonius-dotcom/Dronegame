// De soundtrack van Delft, gemaakt met Suno.
import type { Stijl } from '../beeld/sfeer';
import type { Nummer } from '../partituur';

export type { Nummer };
export const PARTITUUR: Partial<Record<Stijl, Nummer>> = {};
