// Een markt is er niet. Op het gras voor het plein staat in de winter wel een kerstboom, naast alle routes.
type Plaats = [a: number, b: number, kijkt: number];
export const KERSTBOOM = { x: -28, y: -20, h: 0.05, maat: 1.6 };
export const WINTERLICHT: [oost: number, noord: number][] = [];
export const KLANTEN: { goud: Plaats; pijpaarde: Plaats }[] = [];
export const opMarkt = (a: number, b: number): [number, number] => [a, b];
export const inMarkt = (_x: number, _y: number, _rand = 0) => false;
export const vuurBij = (_x: number, _y: number, _ver: number): [number, number] | undefined => undefined;
