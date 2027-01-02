// Wat er op dit moment van de vlucht gaande is. Het verhaal (src/gouda1670/spel/verloop.ts) schrijft het, en alles wat beweegt leest het: het schip, het water, de sluisdeuren, de kraan, de schalen, de ooievaar en de tijdpoort.
// Elke stand hangt alleen af van deze getallen. Daardoor klopt alles ook als je terugspoelt of de herhaling bekijkt.

export const TONEEL = {
  aan: false, tijd: 0,
  /** peil van de Haven in meters */ haven: -2,
  /** hoe ver de deuren van de Donkere Sluis dicht zijn, van 0 tot 1 */ deur: 0,
  /** hoeveel meter het schip voor je al gevaren heeft */ schip: 0,
  /** hoe plat zijn mast ligt, van 0 tot 1 */ mast: 0,
  /** hoe ver elk van de zes schalen in de Waag uit het lood hangt, in radialen */ zwaai: [0, 0, 0, 0, 0, 0],
  // en seconden sinds iets begon; kleiner dan nul als het nog moet komen
  /** de stadskraan hijst */ hijs: -1,
  /** de ooievaar vliegt op */ nest: -1,
  /** het beeld voor de tijdpoort mag worden opgehaald */ poort: -1,
  /** de tijdpoort gaat open */ open: -1,
  /** de laatste tellen; zo genoemd omdat de tijdpoort van 1450 er ook naar kijkt */ twaalf: -1,
  /** het is vloed, de tijdpoort gaat dicht */ dicht: -1,
};

export const klem = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Loopt zacht van 0 naar 1 tussen a en b. */
export const zacht = (a: number, b: number, v: number) => { const t = klem((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Het tij. Het water in de stad staat vast op −1,1; de Haven komt van −2 naar −0,2. Zo'n verschil van 1,80 meter is een eigen keuze: het getij van 1670 is niet bekend. */
export const TIJ = { eb: -2, stad: -1.1, vloed: -0.2, /** vanaf dit deel van de tijd stroomt het water naar binnen */ keert: 0.36, /** en dan gaat de sluis hoe dan ook dicht */ sluit: 0.55 } as const;
/** Een voet was in Gouda ruim 31 centimeter. */
export const VOET = 0.314;
/** De deuren van de Donkere Sluis: zoveel tellen duurt het sluiten, en vanaf dit deel kom je er niet meer in. */
export const SLUITEN = { duur: 13, over: 0.7 } as const;
/** Hoe ver de deuren dicht zijn, zoveel tellen nadat de sluiswachter begon. Aan het eind slaan ze dicht. */
export const sluit = (t: number) => { const q = klem(t / SLUITEN.duur); return q * (0.75 + 0.25 * q * q) * zacht(0, 1, t); };
/** Zet het water naar het deel van de tijd dat voorbij is, en de deuren naar hoelang de sluiswachter bezig is. */
export function zetGetij(deel: number, bezig = (deel - TIJ.sluit) * 160) { const d = klem(deel), T = TIJ; TONEEL.haven = d < T.keert ? T.eb + ((T.stad - T.eb) * d) / T.keert : T.stad + ((T.vloed - T.stad) * (d - T.keert)) / (1 - T.keert); TONEEL.deur = sluit(bezig); }

/** Waar de poort naar nu hangt: boven de Markt, midden tussen het stadhuis en de Waag, met je neus naar de Waag. `x` oost, `y` noord; `diep` is hoe ver de voorgevel van de Waag erachter staat. */
export const TIJDPOORT = { x: 60.33, y: 67.29, h: 12.6, naar: [0.3106, 0.9505] as const, straal: 4, diep: 21 };
/** De laatste tellen voor het vloed is, één slag per seconde. */
export const SLAGEN = 10;
/** Hoe ver de tijdpoort open staat. Bij elke slag krimpt hij met een schok, tot er bij de laatste nog ruim de helft over is. */
export const krimp = () => { const t = TONEEL.twaalf; return t < 0 ? 1 : 1 - (0.4 * (Math.min(SLAGEN - 1, Math.floor(t)) + zacht(0, 0.3, t % 1))) / SLAGEN; };
export const poortOpen = () => (TONEEL.aan && TONEEL.open >= 0 ? zacht(0, 1.6, TONEEL.open) * krimp() * (TONEEL.dicht >= 0 ? 1 - zacht(0, 1.1, TONEEL.dicht) : 1) : 0);

/** Het blok steen dat de stadskraan uit het schip haalt: hoe hoog het hangt, en hoe ver het slingert. */
export const LAST = { laag: -0.1, hoog: 7.1 } as const;
export const hijst = (tijd: number): { h: number; slinger: number } => { const t = TONEEL.aan ? TONEEL.hijs : 6; return { h: LAST.laag + (LAST.hoog - LAST.laag) * zacht(0, 11, t), slinger: 0.035 * Math.sin(tijd * 0.9) * zacht(0, 5, t) }; };
