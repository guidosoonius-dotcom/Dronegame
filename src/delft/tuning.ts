// De toren van de Nieuwe Kerk is ruim honderd meter hoog, en de stad loopt van de oude TU-wijk tot de Markt.
import { tuning as gewoon } from '../tuning';
export type { Gevoeligheid } from '../tuning';

export const tuning = { ...gewoon, vlucht: { ...gewoon.vlucht, plafond: 92, bereik: 470 } } as const;
