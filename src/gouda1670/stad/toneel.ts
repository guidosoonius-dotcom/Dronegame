// Wat er op dit moment van de vlucht gaande is. Het verhaal (src/gouda1670/spel/verloop.ts) schrijft het, en alles wat beweegt leest het: het schip, de dragers, het water, de sluisdeuren en de schalen.
// Elke stand hangt alleen af van deze getallen. Daardoor klopt alles ook als je terugspoelt of de herhaling bekijkt.

/** Seconden sinds iets begon; kleiner dan nul als het nog moet komen. */
export const TONEEL = { aan: false, tijd: 0, /** peil van de Haven in meters */ haven: -2, /** hoe ver de deuren van de Donkere Sluis dicht zijn, van 0 tot 1 */ deur: 0, /** hoeveel meter het schip voor je al gevaren heeft */ schip: 0, /** hoe plat zijn mast ligt, van 0 tot 1 */ mast: 0, /** seconden sinds de ooievaar van zijn nest opvloog */ nest: -1 };

export const klem = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Loopt zacht van 0 naar 1 tussen a en b. */
export const zacht = (a: number, b: number, v: number) => { const t = klem((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Het tij. Het water in de stad staat vast op −1,1; de Haven komt van −2 naar −0,2. Zo'n verschil van 1,80 meter is een eigen keuze: het getij van 1670 is niet bekend. */
export const TIJ = { eb: -2, stad: -1.1, vloed: -0.2, /** vanaf hier stroomt het water naar binnen */ keert: 0.36, /** de deuren gaan dicht */ begint: 0.44, dicht: 0.6 } as const;
/** Zet het water en de deuren naar het deel van de tijd dat voorbij is. */
export function zetGetij(deel: number) { const d = klem(deel), T = TIJ; TONEEL.haven = d < T.keert ? T.eb + ((T.stad - T.eb) * d) / T.keert : T.stad + ((T.vloed - T.stad) * (d - T.keert)) / (1 - T.keert); const q = klem((d - T.begint) / (T.dicht - T.begint)); TONEEL.deur = q * q * (1.6 - 0.6 * q); } // ze gaan eerst langzaam, en slaan dan dicht
