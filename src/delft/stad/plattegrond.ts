// Waar in Delft staat wat niet uit de kaart komt, en welke woorden er op de winkels staan. Dezelfde lijst als src/stad/plattegrond.ts.
/** De weekmarkt ligt in de lengte van de Markt, tussen het Stadhuis en de Nieuwe Kerk. */
export const MARKT = { x: -318, y: 241, hoek: 0.52, a: 34, b: 15 };
export const KERSTBOOM = { x: -330, y: 222, maat: 1.6 }, BAAN = { a: 4, b: -3.6, lang: 24, breed: 8 };
export const PLEIN = { x: -318, y: 243, straal: 72 };
/** Wat er over straat hangt wordt per vak van zoveel meter samen getekend. */
export const BUURT = 90;
/** Winkels en cafés: rond de Markt, aan de Beestenmarkt en langs de Brabantse Turfmarkt en de Burgwal. */
export const winkelkans = (x: number, y: number) => (Math.hypot(x - PLEIN.x, y - PLEIN.y) < 84 ? 0.82 : Math.hypot(x + 95, y - 205) < 62 ? 0.62 : x < -150 && x > -290 && y > -60 && y < 215 ? 0.5 : x < -300 && y > 60 ? 0.42 : 0.09);

export const TJALKEN: { x: number; y: number; w: number }[] = [];
export const ZWANEN: { x: number; y: number; w: number; a: number; b: number }[] = [{ x: 352, y: 128, w: 1.2, a: 5, b: 1.4 }, { x: 60, y: 240, w: 0.31, a: 4.6, b: 0.75 }, { x: -300, y: 205, w: 0.55, a: 4.6, b: 0.7 }];
export const BALLONNEN: [x: number, h: number, y: number][] = [[150, 128, 420], [-420, 104, 40]];
export const WITTE_BRUG: { x: number; y: number } | null = null;
export const VERZET: number[][] = [];

/** Verzonnen, dus geen echte winkelnamen. */
export const WAREN = [['KAAS', 'KAASHANDEL', 'BOTER EN KAAS', 'KAASKAMER'], ['BAKKERIJ', 'BROOD', 'GEBAK', 'BANKET'], ['BOEKEN', 'BOEKHANDEL', 'PAPIER EN INKT', 'OUDE PRENTEN'], ['KOFFIE', 'EETCAFE', 'PROEFLOKAAL', 'THEEHUIS'], ['BLOEMEN', 'PLANTEN', 'BLOEMHUIS', 'ZADEN'], ['TEGELS', 'STOFFEN', 'AARDEWERK', 'BLAUW EN WIT']];
/** Verweerde muurreclames: wat Delft door de eeuwen maakte. */
export const RECLAME = [['PLATEEL'], ['DELFTS', 'BLAUW'], ['SPIRITUS'], ['GIST'], ['BIER'], ['TEGELS'], ['KABELS'], ['KOFFIE', 'THEE'], ['TURF'], ['BOTER', 'EIEREN'], ['LAKEN'], ['ZEEP'], ['LENZEN'], ['KALK', 'EN STEEN'], ['BROOD']];

/** Het plaveisel van de Markt, opgemeten uit de kaart: midden, richting (cosinus en sinus) en halve maten. */
export const MARKTVLAK = { x: -316, y: 244, c: 0.8678, s: 0.497, lang: 47, breed: 19 };
/** Banen natuursteen dwars over de Markt: hoe breed, hoe ver uit elkaar, en waar de eerste ligt ten opzichte van het midden. */
export const BANEN_MARKT = { breed: 1.95, stap: 3.89, eerste: -39.23 - 3.89 / 2 };
/** De ronde steen voor in het plein. */
export const ROOS = { x: -324.58, y: 240.17, straal: 2.1, draai: 0.4 };
