// Waar in Gouda van nu de kerstboom, de zwanen en de ballonnen staan; in 1450 is er niets van. Dezelfde lijst als src/stad/plattegrond.ts.
export const MARKT = { x: 5000, y: 5000, hoek: 0, a: 1, b: 1 };
export const KERSTBOOM = { x: 5000, y: 5000, maat: 1 }, BAAN = { a: 0, b: 0, lang: 1, breed: 1 };
export const PLEIN = { x: 44, y: 18, straal: 60 };
export const BUURT = 90;
export const winkelkans = () => 0;
export const TJALKEN: { x: number; y: number; w: number }[] = [];
export const ZWANEN: { x: number; y: number; w: number; a: number; b: number }[] = [];
export const BALLONNEN: [x: number, h: number, y: number][] = [[9000, -400, 9000], [9000, -400, 9000]];
export const WITTE_BRUG: { x: number; y: number } | null = null;
export const VERZET: number[][] = [];
export const WAREN: string[][] = [], RECLAME: string[][] = [];
