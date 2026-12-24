// De vier kruispunten met verkeerslichten. De stopstrepen, masten en oversteken staan waar ze op de kaart tussen de middenbermen passen.
// Zuivere rekenkunde, los van three.js.
export type P2 = readonly [number, number];
/** Een stopstreep, van rechts naar links gezien door wie eraan komt. `fase`: bij welk groen deze kant hoort. `mast`: hoe ver de arm over de weg steekt; 0 is een lage paal. `bus`: alleen voor lijnbussen, en dat staat er ook. */
export interface Stop { kruis: number; fase: number; a: P2; b: P2; mast: number; bus?: boolean }
/** Een oversteek: per rijbaan een stuk, van stoep tot stoep. `fase`: wanneer het licht voor voetgangers en fietsers groen is. Met `fiets` ligt er een rood fietspad overheen. */
export interface Oversteek { kruis: number; fase: number; delen: readonly (readonly [P2, P2])[]; fiets: boolean }

/** Per kruispunt hoe lang elke fase groen is, in seconden, en waar in de ronde hij begint. Na elke fase drie tellen oranje en drie tellen alles rood. */
export const RONDES: { groen: number[]; begin: number }[] = [{ groen: [15, 10, 8, 8], begin: 6 }, { groen: [18, 10], begin: 20 }, { groen: [17, 9], begin: 3 }, { groen: [16, 10], begin: 24 }];
export const ORANJE = 3, ROOD = 3;

// kruis 0: fase 0 noord en zuid, met wie de oostkant oversteekt; 1 west; 2 de bus; 3 oost, met wie de noord- of zuidkant oversteekt
export const STOPPEN: Stop[] = [
  { kruis: 0, fase: 0, a: [112.6, -69.9], b: [129.2, -73.1], mast: 8 }, { kruis: 0, fase: 2, a: [105.6, -68.2], b: [109.4, -69.1], mast: 0, bus: true }, { kruis: 0, fase: 0, a: [118.8, -134], b: [109.1, -130.1], mast: 5.5 },
  { kruis: 0, fase: 1, a: [87.8, -105.3], b: [92.5, -93.1], mast: 7 }, { kruis: 0, fase: 1, a: [88.3, -116.7], b: [91.1, -109.3], mast: 0 }, { kruis: 0, fase: 3, a: [153.1, -100.6], b: [150.7, -105.9], mast: 4.5 },
  { kruis: 1, fase: 0, a: [-281.1, 14.1], b: [-278.1, 25.8], mast: 7 }, { kruis: 1, fase: 0, a: [-216.7, 30.9], b: [-219.4, 13.9], mast: 8 }, { kruis: 1, fase: 1, a: [-249.3, -10.4], b: [-257.2, -8.1], mast: 0 }, { kruis: 1, fase: 1, a: [-245.3, 43.8], b: [-239.2, 42.2], mast: 0 },
  { kruis: 2, fase: 0, a: [195.9, 53], b: [178.4, 57.3], mast: 8 }, { kruis: 2, fase: 0, a: [203.1, 51.4], b: [198.1, 52.6], mast: 0 }, { kruis: 2, fase: 0, a: [170.5, 88.1], b: [185.8, 84.3], mast: 0 }, { kruis: 2, fase: 0, a: [157.8, 86.4], b: [162.2, 84.9], mast: 0, bus: true }, { kruis: 2, fase: 1, a: [149, 67.7], b: [151.2, 75.3], mast: 4.5 }, { kruis: 2, fase: 1, a: [217.6, 63.5], b: [216.1, 58.1], mast: 4 },
  { kruis: 3, fase: 0, a: [296.3, 310.9], b: [279.4, 318.1], mast: 8 }, { kruis: 3, fase: 0, a: [277.6, 359.1], b: [294.2, 354.6], mast: 8 }, { kruis: 3, fase: 1, a: [263.3, 347.1], b: [265.9, 354.4], mast: 0 }, { kruis: 3, fase: 1, a: [325.8, 346.4], b: [321.7, 334.2], mast: 5.5 },
];
/** Verder terug loopt de weg soms smaller of met een bocht: wat hier staat (streep, meter, strook) zou op het gras of de stoep liggen en komt er dus niet. Nagemeten op de kaart. */
export const NAAST = new Set(['0:-7:0', '0:-7:4', '0:-21:0', '1:-17:0', '6:-21:0', '9:-21:0', '9:-21:1', '10:-7:0', '10:-21:0', '10:-21:1', '11:-7:0', '11:-21:0', '11:-21:1', '12:-7:4', '12:-21:0', '16:-7:0', '16:-21:0', '17:-7:0', '17:-21:0', '19:-7:0', '19:-21:0']);
export const OVERSTEKEN: Oversteek[] = [
  { kruis: 0, fase: 3, delen: [[[104.6, -71.9], [109.7, -72.9]], [[111.5, -73.2], [125.2, -76]], [[129.6, -76.9], [140.3, -79.2]], [[142.5, -79.7], [146.2, -80.5]]], fiets: false },
  { kruis: 0, fase: 0, delen: [[[147.1, -98.1], [144.2, -104.3]], [[143.2, -106.4], [141.8, -109.3]], [[140.8, -111.5], [139.3, -114.8]], [[138, -117.5], [135, -123.9]]], fiets: true }, { kruis: 0, fase: 3, delen: [[[98.2, -124.7], [105.2, -126.4]], [[109.6, -127.7], [120.4, -131.6]]], fiets: true },
  { kruis: 1, fase: 1, delen: [[[-267.4, 37.7], [-272.9, 27.5]], [[-273.7, 25.4], [-277, 11.9]]], fiets: true }, { kruis: 1, fase: 0, delen: [[[-266.3, 2.2], [-256.9, -0.3]], [[-254.9, -0.9], [-244.5, -3.7]]], fiets: true },
  { kruis: 3, fase: 0, delen: [[[320.4, 348.3], [315.2, 334.2]], [[312.5, 327.1], [308.7, 316.7]]], fiets: true },
];

const duur = (k: number) => RONDES[k].groen.reduce((s, g) => s + g + ORANJE + ROOD, 0);
/** Welk licht brandt er: 0 rood, 1 oranje, 2 groen. `rest`: hoe lang nog tot het verandert. */
export function licht(kruis: number, fase: number, tijd: number): { kleur: 0 | 1 | 2; rest: number } {
  const r = RONDES[kruis], d = duur(kruis); let t = (((tijd + r.begin) % d) + d) % d, voor = 0; for (let i = 0; i < fase; i++) voor += r.groen[i] + ORANJE + ROOD; t -= voor; const g = r.groen[fase];
  if (t >= 0 && t < g) return { kleur: 2, rest: g - t }; if (t >= g && t < g + ORANJE) return { kleur: 1, rest: g + ORANJE - t }; return { kleur: 0, rest: t < 0 ? -t : d - t };
}
/** De rijrichting bij een stopstreep: naar rechts gedraaid vanaf de streep. */
export const richting = ({ a, b }: Stop): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
