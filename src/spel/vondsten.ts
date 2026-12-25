// Dingen die verstopt zitten en die je alleen vindt door goed te kijken. Gouda heeft er geen; Amstelveen wel (src/amstelveen/spel/vondsten.ts).
import type { Stijl } from '../beeld/sfeer';

/** `pos`: x, hoogte en z in de wereld; wie hem beweegt zet hem elk beeld goed. `straal`: van hoever je hem kunt herkennen. `stijl`: alleen dan te zien. */
export interface Vondst { id: string; kop: string; tekst: string; pos: [x: number, h: number, z: number]; straal: number; stijl?: Stijl }
export const VONDSTEN: Vondst[] = [];
/** Waar je moet zoeken; staat in het lijstje zolang je ze niet allemaal hebt. */
export const ZOEK = '';
