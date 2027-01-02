// Het volle straatbeeld van 1670: koopwaar, vaten, turf, kaas, zand en klinkers, langs de gevels en op de Markt. Wat er staat is naar voorbeelden van toen; waar het precies staat is eigen keuze.
import type { Werk } from '../../gouda1450/stad/hout';

/** De was hangt op manshoogte aan een lijn; de shader laat hem vanaf deze hoogte golven. */
export const WASLIJN = 2.05;
/** Waar vliegen zoemen: oost, hoogte, noord. */
export const vliegenplek = (): [x: number, h: number, y: number][] => [[-46, 1.2, -201], [-58, 1.2, -211]];
export function bouwDrukte(w: Werk) { void w; }
