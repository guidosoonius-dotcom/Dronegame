// Wat er op dit moment van de vlucht gaande is. Het verhaal (src/gouda1450/spel/verloop.ts) schrijft het, en alles wat beweegt leest het: het valhek, de kraan, het schip, de steen en de mensen.
// Elke stand hangt alleen af van deze getallen. Daardoor klopt alles ook als je terugspoelt of de herhaling bekijkt.

/** Seconden sinds iets begon; kleiner dan nul als het nog moet komen. */
export const TONEEL = { aan: false, tijd: 0, poort: -1, kade: -1, haven: -1, wijk: -1, erf: -1, markt: -1, open: -1, twaalf: -1, dicht: -1 };
export type Bedrijf = Exclude<keyof typeof TONEEL, 'aan' | 'tijd'>;
export const BEDRIJVEN: Bedrijf[] = ['poort', 'kade', 'haven', 'wijk', 'erf', 'markt', 'open', 'twaalf', 'dicht'];

export const klem = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Loopt zacht van 0 naar 1 tussen a en b. */
export const zacht = (a: number, b: number, v: number) => { const t = klem((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Waar de poort naar nu hangt: midden voor het stadhuis, met je neus naar de voorgevel. `x` oost, `y` noord. */
export const TIJDPOORT = { x: 29, y: -6, h: 8.2, naar: [0.42, 0.907] as const, straal: 3.7 };
/** De klok slaat twaalf keer, één slag per seconde. */
export const SLAGEN = 12;
/** Hoe ver de tijdpoort open staat. Bij elke slag krimpt hij met een schok, tot er bij de twaalfde nog ruim de helft over is. */
export const krimp = () => { const t = TONEEL.twaalf; return t < 0 ? 1 : 1 - (0.4 * (Math.min(SLAGEN - 1, Math.floor(t)) + zacht(0, 0.3, t % 1))) / SLAGEN; };
export const poortOpen = () => (TONEEL.aan && TONEEL.open >= 0 ? zacht(0, 1.6, TONEEL.open) * krimp() * (TONEEL.dicht >= 0 ? 1 - zacht(0, 1.1, TONEEL.dicht) : 1) : 0);

// ---- de mastkraan op het Veerstal: de giek draait met een scheepsmast over je heen
export const MASTKRAAN = { x: 239, y: -505, reik: 13.2, hoog: 13.9 };
/** De richting van de giek (0 is oost, tegen de klok in) en hoe ver de last naijlt. */
export function giek(): { hoek: number; slinger: number; last: number } {
  const t = TONEEL.kade, a = -2.15, b = 0.1; if (!TONEEL.aan) return { hoek: -0.95, slinger: 0, last: 7.4 };
  const k = zacht(0.4, 6.4, t), v = t < 0 ? 0 : Math.sin(Math.PI * klem((t - 0.4) / 6)) * -0.3 + (t > 6.4 ? 0.16 * Math.sin((t - 6.4) * 1.5) * Math.exp(-(t - 6.4) * 0.22) : 0);
  return { hoek: a + (b - a) * k, slinger: v, last: 5.4 + 2.3 * zacht(-0.5, 2.2, t) };
}

// ---- het schip in de Haven, dat met vol zeil recht op je af komt en net op tijd uitwijkt
export const TEGENLIGGER = { van: 602, tot: 495, vaart: 4.6, lang: 10, opzij: 1.6 };
/** Waar het schip is, in meters langs de route. */
export const schipOp = (t: number) => { const q = TEGENLIGGER, u = Math.max(0, t - 0.2), weg = q.vaart * (u < 2 ? (u * u) / 4 : u - 1), eind = q.van - q.tot; return q.van - (weg < eind - 8 ? weg : eind - 8 + 8 * (1 - Math.exp(-(weg - eind + 8) / 8))); };

// ---- de witte steen aan de hijsbalk van het stadhuis
export const steenHoog = () => (!TONEEL.aan ? 4.75 : 0.35 + 9.6 * zacht(0.3, 9.5, TONEEL.markt));
