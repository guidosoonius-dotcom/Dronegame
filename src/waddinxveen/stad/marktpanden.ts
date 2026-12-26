// De winkels van Waddinxveen komen uit de kaart; er zijn geen pandjes aan een Markt die apart gebouwd worden.
import type { Icoon } from './icoon';
export * from '../../stad/marktpanden';

export const LICHTSNOER: Record<number, number> = {};
export const snoerUit = (_nr: number) => 0.17;
export const MARKTPANDEN: Icoon[] = [];
