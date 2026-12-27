// De lage kant van het Gouweplein. De winkelstraten en pleinen liggen op een dek; ten zuiden ervan ligt alles drieënhalve meter lager: de parkeerplaats, de Oude Dreef en het fietspad. Zo staat het in de hoogtekaart van Nederland (AHN).
// Zuivere rekenkunde, los van three.js: waar het laag is, hoe laag, en waar de muren staan. Meters oost en noord op de kaart; de straat is hoogte nul.
import type { Laagte } from '../../stad/laagte';

export type XY = [x: number, y: number];
/** Zoveel meter ligt de parkeerplaats lager dan het plein. */
export const DIEP = 3.5;
/** De hal met de roltrappen: binnenwerkse maten, en waar de vloer van het plein ophoudt. */
export const HAL = { x0: -372.6, x1: -363.4, noord: -215.2, zuid: -256.4, vide: -242 } as const;

/** Waar de grond recht omlaag gaat: van west naar oost langs de garage onder het dek, de brede trap, de keermuren, om de vide van de hal heen, en langs het zuidplein. */
export const MUUR: XY[] = [[-457.45, -258], [-451.6, -258], [-413.4, -258], [-408.6, -257.5], [-396, -256], [-388.5, -256], [-393.6, -247.2], [-393.4, -245], [-392.3, -242.2], [-391.3, -238.6], [-390.4, -235], [-389.8, -233.7], [HAL.x0, -233.6], [HAL.x0, HAL.vide], [HAL.x1, HAL.vide], [HAL.x1, -216.9], [-350, -216.2], [-338, -215.7], [-326, -215.2], [-317, -215], [-302.6, -215.2], [-296, -215.2]];
/** Aan de andere kanten loopt de grond glooiend af: hier begint de helling (hoogte nul), van oost via zuid naar west. */
export const BOVEN: XY[] = [[-296, -215.2], [-297.2, -226], [-301, -237], [-301.6, -262], [-299, -274], [-299.5, -284], [-304, -295], [-311, -303], [-314, -310], [-314.5, -321], [-330, -324.8], [-345, -325], [-352, -326], [-366, -326], [-374.5, -321.4], [-412.5, -316.4], [-416, -327], [-429, -328], [-430.5, -314.5], [-450, -311.4], [-462, -309.5], [-466.5, -305], [-467.5, -298], [-467.5, -272], [-464, -262], [-457.45, -258]];
/** En hier is hij beneden. */
const BENEDEN: XY[] = [[-302.6, -215.2], [-303.6, -226], [-308.4, -238], [-309.6, -254], [-309, -262], [-309, -278], [-309, -290], [-322, -291.5], [-338, -291.5], [-346, -297], [-351, -304], [-352.5, -311], [-353, -317], [-365, -316], [-378, -314], [-400, -311.6], [-413, -310], [-424, -309.4], [-434, -306.6], [-441, -304.6], [-442, -298], [-442, -286], [-446, -276], [-450.6, -268], [-451.6, -258]];
/** De hele kuil, en het vlakke deel ervan. */
export const RAND: XY[] = [...BOVEN, ...MUUR.slice(1, -1)]; const VLAK: XY[] = [...BENEDEN, ...MUUR.slice(2, -2)];

const binnen = (v: XY[], x: number, y: number) => { let in_ = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) { const [a, b] = v[i], [c, d] = v[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) in_ = !in_; } return in_; };
const totLijn = (l: XY[], x: number, y: number) => { let m = 1e9; for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], c = l[i + 1][0] - a, d = l[i + 1][1] - b, t = Math.min(1, Math.max(0, ((x - a) * c + (y - b) * d) / (c * c + d * d))); m = Math.min(m, (x - a - c * t) ** 2 + (y - b - d * t) ** 2); } return Math.sqrt(m); };
const zacht = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };

/** De brede trap en de schuine helling van grijze steen ernaast. De treden lopen iets scheef op de kaart: ruim een meter diep en 19 centimeter hoog. */
export const TRAP = { treden: 18, op: DIEP / 18, diep: 1.03, scheef: 0.125, boven: (x: number) => -257.4 - 0.125 * (x + 408), west: (y: number) => -408.6 + 0.15 * (y + 258), oost: (y: number) => -396.6 + 0.0847 * (y + 258) } as const;
const opTrap = (x: number, y: number) => x > TRAP.west(y) && x < -387 && y < -255.9 && y > -277.8;
/** De trap als vlakke helling door het midden van elke trede, voor wie loopt of vliegt, en als treden, voor wat er stilstaat. */
export const trapHoogte = (x: number, y: number) => Math.max(-DIEP, Math.min(0, -TRAP.op * ((TRAP.boven(x) - y) / TRAP.diep + 0.5)));
export const trede = (x: number, y: number) => Math.max(-DIEP, Math.min(0, -TRAP.op * (Math.floor((TRAP.boven(x) - y) / TRAP.diep) + 1)));
export const bankHoogte = (x: number, y: number) => Math.max(-DIEP, Math.min(0, -0.6 - 0.46 * (x + 396) + 0.235 * (y + 260)));
/** De voorkant van trede `j` (nul is de bovenste stootrand): waar hij in het westen begint, en waar hij in het oosten op hoogte `h` de grijze helling raakt. */
export const trapWest = (j: number): XY => { const v = (0.675 - TRAP.diep * j) / 1.01875; return [-408.6 + 0.15 * v, v - 258]; };
export const trapOost = (j: number, h: number): XY => { const u = (-0.3415 - 0.235 * TRAP.diep * j - h) / 0.489375; return [u - 396, 1.1 - 0.125 * u - TRAP.diep * j - 260]; };
/** De treden zelf, met hun hoogte: de hoeken in het noordwesten, zuidwesten, zuidoosten en noordoosten. En het stukje plein dat er nog voor ligt. */
export const TREDEN = Array.from({ length: TRAP.treden - 1 }, (_, j): { h: number; rand: XY[] } => { const h = -TRAP.op * (j + 1); return { h, rand: [trapWest(j), trapWest(j + 1), trapOost(j + 1, h), trapOost(j, h)] }; });
export const STOEP: XY[] = [[-407.88, -257.41], trapOost(0, 0), [-395.26, -256], [-396, -255.7], [-408.2, -257.15]];

/** Perken en taluds die uit de lage grond omhoog komen: midden, halve maten, draai, hoeveel hoger, en over hoeveel meter ze oplopen. `rond` is een ellips. */
interface Bult { x: number; y: number; a: number; b: number; hoek: number; h: number; over: number; rond: boolean }
const bult = (x: number, y: number, a: number, b: number, h: number, over: number, rond = false, hoek = 0): Bult => ({ x, y, a, b, hoek, h, over, rond });
export const BULTEN: Bult[] = [bult(-344, -214, 18.2, 15.2, 1.2, 3.2), bult(-312.2, -213, 3.6, 14.6, 0.8, 2.4), bult(-386.6, -233, 9.4, 6.8, 1.15, 3), bult(-393.6, -244.6, 9.2, 8, 0.8, 4), bult(-376, -279.9, 15.1, 15.1, 0.9, 6, true), bult(-429.8, -286.2, 11, 5.8, 0.9, 4, true, 0.06), bult(-338.5, -262.5, 11, 5.6, 0.9, 4, true, 0.24), bult(-322.8, -240, 3, 3, 0.35, 1.5, true), bult(-426, -262.6, 13.6, 4.6, 0.95, 2.6)];
const bobbel = (b: Bult, x: number, y: number) => { const dx = x - b.x, dy = y - b.y, c = Math.cos(b.hoek), s = Math.sin(b.hoek), u = Math.abs(dx * c + dy * s), v = Math.abs(dy * c - dx * s), in_ = b.rond ? (1 - Math.hypot(u / b.a, v / b.b)) * Math.min(b.a, b.b) : Math.min(b.a - u, b.b - v); return in_ <= 0 ? 0 : b.h * zacht(in_ / b.over); };

/** Hoe hoog de aarde in de kuil ligt, zonder te kijken of je er wel in staat; onder de trap ligt hij beneden. */
export function bodem(x: number, y: number): number {
  let h = -DIEP; if (!binnen(VLAK, x, y)) { const a = totLijn(BOVEN, x, y); h *= zacht(a / (a + totLijn(BENEDEN, x, y) + 1e-6)); }
  for (const b of BULTEN) h = Math.max(h, bobbel(b, x, y) - DIEP); return h;
}
const vak = RAND.reduce((m, [x, y]) => [Math.min(m[0], x), Math.min(m[1], y), Math.max(m[2], x), Math.max(m[3], y)], [1e9, 1e9, -1e9, -1e9]);
/** Hoe hoog de grond op een plek ligt. Voor alles wat er staat, rijdt, loopt en vliegt. */
export function hoogte(x: number, y: number, trap = trapHoogte): number {
  if (x < vak[0] || y < vak[1] || x > vak[2] || y > vak[3] || !binnen(RAND, x, y)) return 0; return opTrap(x, y) ? Math.max(bodem(x, y), Math.min(trap(x, y), bankHoogte(x, y))) : bodem(x, y);
}
/** Waar je onder het plein kunt komen: de gang onder de verdieping van de hal, en de twee ingangen van de parkeergarage. Van west naar oost, van zuid naar noord. */
export const ONDER = { gang: [HAL.x0, HAL.vide, HAL.x1, HAL.vide + 6], dek: [-450.4, -258, -440.6, -250], plein: [-324, -215.6, -317.4, -207.6] } as const;
/** De grond onder een plek die zelf op hoogte `h` ligt: onder het plein is dat de vloer van de gang of de garage. */
export const hoogteBij = (x: number, y: number, h: number) => (h < -0.4 && Object.values(ONDER).some(([a, b, c, d]) => x > a && x < c && y > b - 0.2 && y < d) ? -DIEP : hoogte(x, y));
/** Hoeveel de aarde in de kuil per meter stijgt, naar het oosten en naar het noorden. Bij een muur telt alleen de kant van de kuil. */
export function schuin(x: number, y: number): [number, number] {
  const e = 0.5, m = bodem(x, y), op = (a: number, b: number) => (binnen(RAND, a, b) ? bodem(a, b) : undefined), s = (p?: number, q?: number) => (p !== undefined && q !== undefined ? (p - q) / (2 * e) : p !== undefined ? (p - m) / e : q !== undefined ? (m - q) / e : 0); return [s(op(x + e, y), op(x - e, y)), s(op(x, y + e), op(x, y - e))];
}
export const laagte: Laagte | undefined = { rand: RAND, hoogte: (x, y) => hoogte(x, y) };
