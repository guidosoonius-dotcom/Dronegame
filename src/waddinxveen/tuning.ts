// De torens van de hefbrug steken bijna vijftig meter boven de Gouwe uit, en het dorp is ruim anderhalve kilometer breed.
import { tuning as gewoon } from '../tuning';
export type { Gevoeligheid } from '../tuning';

export const tuning = { ...gewoon, vlucht: { ...gewoon.vlucht, plafond: 70, bereik: 880 } } as const;
