// Waar in Waddinxveen staat wat niet uit de kaart komt, en welke woorden er op de winkels staan. Dezelfde lijst als src/stad/plattegrond.ts.
/** De markt staat op het grote plein van het Gouweplein, van west naar oost. */
export const MARKT = { x: -371, y: -72, hoek: 0, a: 27, b: 13 };
/** De boom staat waar de westelijke winkelstraat het plein op komt; BAAN is het ijs, vanaf het midden van MARKT. */
export const KERSTBOOM = { x: -402.3, y: -71.2, maat: 1.15 }, BAAN = { a: -1.7, b: 1.7, lang: 16, breed: 8 };
export const PLEIN = { x: -371, y: -72, straal: 40 };
/** Het vlak met de grote tegels: midden en halve maten. */
export const PLEINVLAK = { x: -371, y: -72, lang: 29, breed: 16 };
/** Wat er over straat hangt wordt per vak van zoveel meter samen getekend. */
export const BUURT = 90;
/** Winkels en cafés in het oude dorp: vooral langs de Noordkade en de Kerkweg-Oost. */
export const winkelkans = (x: number, y: number) => (Math.hypot(x - 165, y - 214) < 40 ? 0.6 : Math.hypot(x - 20, y - 225) < 90 ? 0.28 : 0.03);

export const TJALKEN: { x: number; y: number; w: number }[] = [];
export const ZWANEN: { x: number; y: number; w: number; a: number; b: number }[] = [{ x: 183, y: 120, w: 1.5, a: 5, b: 1.4 }, { x: -276, y: -150, w: 1.5, a: 4.6, b: 0.75 }];
export const BALLONNEN: [x: number, h: number, y: number][] = [[420, 120, 460], [-560, 104, 60]];
export const WITTE_BRUG: { x: number; y: number } | null = null;
export const VERZET: number[][] = [];

/** Verzonnen, dus geen echte winkelnamen. */
export const WAREN = [['KAAS', 'KAASHANDEL', 'BOTER EN KAAS', 'KAASKAMER'], ['BAKKERIJ', 'BROOD', 'STROOPWAFELS', 'BANKET'], ['BOEKEN', 'BOEKHANDEL', 'PAPIER EN INKT', 'SPEELGOED'], ['KOFFIE', 'EETCAFE', 'PROEFLOKAAL', 'THEEHUIS'], ['BLOEMEN', 'PLANTEN', 'BLOEMHUIS', 'ZADEN'], ['MEUBELS', 'STOFFEN', 'FIETSEN', 'WONEN']];
/** Verweerde muurreclames: wat Waddinxveen door de eeuwen maakte. */
export const RECLAME = [['PAPIER'], ['HOUT', 'EN PLATEN'], ['MEUBELEN'], ['SPEELGOED'], ['STROOP', 'WAFELS'], ['TURF'], ['KOFFIE', 'THEE'], ['BOTER', 'EIEREN'], ['BROOD'], ['ZEEP'], ['KALK', 'EN STEEN']];
