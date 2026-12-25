// De pandjes aan de Markt van Delft komen uit de kaart, met de gevels van src/stad/gevels.ts.
import type { Icoon } from './icoon';
export * from '../../stad/marktpanden';

export const LICHTSNOER: Record<number, number> = {};
export const snoerUit = (_nr: number) => 0.17;
export const MARKTPANDEN: Icoon[] = [];
