// Een markt is er niet. Op het voorplein staat in de winter wel een kerstboom.
type Plaats = [a: number, b: number, kijkt: number];
export const KERSTBOOM = { x: -40, y: 5.5, h: 3.1, maat: 1.6 };
export const WINTERLICHT: [oost: number, noord: number][] = [];
export const KLANTEN: { goud: Plaats; pijpaarde: Plaats }[] = [];
export const opMarkt = (a: number, b: number): [number, number] => [a, b];
export const inMarkt = (_x: number, _y: number, _rand = 0) => false;
