// Dingen die verstopt zitten en die je alleen vindt door goed te kijken. Gouda heeft er geen; Amstelveen wel (src/amstelveen/spel/vondsten.ts).
import type { Stijl } from '../beeld/sfeer';

/** `pos`: x, hoogte en z in de wereld; wie hem beweegt zet hem elk beeld goed. `straal`: van hoever je hem kunt herkennen. `stijl`: alleen dan te zien. `beeld`: een portretje bij het kaartje, per stijl. */
export interface Vondst { id: string; kop: string; tekst: string; pos: [x: number, h: number, z: number]; straal: number; stijl?: Stijl; beeld?: Record<Stijl, string> }
export const VONDSTEN: Vondst[] = [];
/** Waar je moet zoeken; staat in het lijstje zolang je ze niet allemaal hebt. */
export const ZOEK = '';
/** De maker van het spel, die op elke route één keer opduikt. Telt apart. */
export const MAKERS: Vondst[] = [];
/** Wat erbij staat zolang je de maker nog niet overal zag, en als dat wel zo is. */
export const MAKER = { zoek: '', klaar: '' };
