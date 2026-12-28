// Waar alles staat wat niet uit de kaart komt: de weekmarkt, de kerstboom, de tjalken en de ballonnen, en welke woorden er op de winkels staan. Zuivere gegevens; elke stad heeft zijn eigen lijst.
/** De strook van de weekmarkt, in de winter die van de ijsbaan: het midden (oost, noord), de richting, en de halve lengte en breedte. */
export const MARKT = { x: 30.3, y: 21, hoek: 1.279, a: 18, b: 7.7 };
export const KERSTBOOM = { x: 31, y: -19, maat: 1.6 }, BAAN = { a: 4, b: -3.6, lang: 24, breed: 8 };
/** Aan het plein: hier hangen manden met bloemen aan de lantaarns. */
export const PLEIN = { x: 38, y: 10, straal: 76 };
/** Wat er over straat hangt wordt per vak van zoveel meter samen getekend; in Gouda hangt alles bij elkaar. */
export const BUURT = Infinity;
/** Hoe groot de kans is op een winkel onder een pand op deze plek. Winkels zitten vooral aan de Markt en de Lange Tiendeweg. */
export const winkelkans = (x: number, y: number) => (Math.hypot(x - PLEIN.x, y - PLEIN.y) < 78 ? 0.8 : x > 135 && x < 215 && y > -60 && y < 12 ? 0.72 : 0.12);

/** Waar een tjalk ligt: het midden, en waar de boeg heen wijst. Links ervan is de wal. */
export const TJALKEN: { x: number; y: number; w: number }[] = [{ x: 120.2, y: -224.8, w: -0.931 }, { x: -155.9, y: -209.3, w: 2.555 }];
/** Waar twee zwanen samen hun rondje zwemmen: midden, richting, en hoe lang en breed het rondje is. */
export const ZWANEN: { x: number; y: number; w: number; a: number; b: number }[] = [{ x: 169.2, y: 44.9, w: -0.998, a: 4.6, b: 0.75 }, { x: 147.3, y: -273.8, w: -1.107, a: 4.6, b: 0.75 }, { x: -130.8, y: -211.3, w: -0.546, a: 4.6, b: 0.75 }, { x: -54.3, y: 114.2, w: 0.647, a: 4.6, b: 0.8 }, { x: 80.7, y: -112.1, w: -0.189, a: 3.2, b: 0.55 }];
/** Twee luchtballonnen in de verte: oost, hoogte en noord. */
export const BALLONNEN: [x: number, h: number, y: number][] = [[-120, 92, 270], [330, 78, -170]];
/** De brug met een witte houten leuning. */
export const WITTE_BRUG: { x: number; y: number } | null = { x: 114.5, y: 120 };
/** Plekken uit de kaart die een stukje verschoven zijn: de oude plek, de nieuwe plek en eventueel hoeveel meter iemand daar loopt. */
export const VERZET: number[][] = [[127.75, 26.575, 128.65, 25.45], [151.25, 44.9, 152.3, 43.75], [36.1, 13.425, 35.345, 16.231], [34.9, 10.25, 32.594, 3.14, 26], [40.875, 29.375, 40.875, 29.375, 9], [47.65, -92.95, 45.35, -91.2]];

/** Wat er op de winkels staat: kaas, brood, boeken, een café, bloemen of kleding. Verzonnen, dus geen echte winkelnamen. */
export const WAREN = [['KAAS', 'KAASHANDEL', 'BOTER EN KAAS', 'KAASKAMER'], ['BAKKERIJ', 'BROOD', 'STROOPWAFELS', 'BANKET'], ['BOEKEN', 'BOEKHANDEL', 'PAPIER EN INKT', 'OUDE PRENTEN'], ['KOFFIE', 'EETCAFE', 'PROEFLOKAAL', 'THEEHUIS'], ['BLOEMEN', 'PLANTEN', 'BLOEMHUIS', 'ZADEN'], ['MODE', 'STOFFEN', 'KLEERMAKER', 'WOL EN GAREN']];
/** Verweerde muurreclames: wat Gouda door de eeuwen maakte. */
export const RECLAME = [['GOUDSCHE', 'KAAS'], ['STEARINE', 'KAARSEN'], ['PIJPEN'], ['SIROOP', 'WAFELS'], ['PLATEEL'], ['GOUWE', 'BIER'], ['GAREN', 'EN TOUW'], ['KOFFIE', 'THEE'], ['TURF'], ['BOTER', 'EIEREN'], ['TABAK'], ['ZEEP'], ['SCHEEPS', 'TOUW'], ['AZIJN'], ['BROOD']];
