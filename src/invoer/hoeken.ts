// Van sensorhoeken naar sturen. Zuivere wiskunde, zonder browser, zodat elke houding te testen is.
import { tuning, type Gevoeligheid } from '../tuning';

export type Richting = readonly [number, number, number];
export type Stand = 0 | 90 | 180 | 270;

const G = Math.PI / 180;
const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const rond = (hoek: number) => Math.atan2(Math.sin(hoek), Math.cos(hoek));

/**
 * De richting "omhoog", gezien vanuit het toestel (x rechts, y naar de bovenkant, z uit het scherm).
 * Liggend springen beta en gamma, want gamma loopt maar tot 90 graden. Deze richting springt nooit.
 */
export function omhoog(beta: number, gamma: number): Richting {
  const b = beta * G, g = gamma * G;
  return [-Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g)];
}

/** Welke kant van het toestel het dichtst bij boven ligt. Null als het toestel bijna plat ligt. */
export function standUitZwaartekracht(u: Richting): Stand | null {
  if (Math.hypot(u[0], u[1]) < 0.35) return null;
  return ((Math.round(Math.atan2(u[0], u[1]) / (90 * G)) * 90 + 360) % 360) as Stand;
}

interface Meting { rechts: number; neiging: number; vlak: number }

/** `stand` is de hoek van het beeld: 90 betekent dat de rechterkant van het toestel boven zit. */
function meet(u: Richting, stand: Stand): Meting {
  const a = stand * G, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a));
  const rechts = u[0] * c - u[1] * s, boven = u[0] * s + u[1] * c;
  return { rechts, neiging: Math.atan2(u[2], boven), vlak: Math.hypot(rechts, boven) };
}

export interface Nulstand { neiging: number; rechts: number; schaal: number }

/** Een kleine scheefstand telt niet mee: dan blijft de horizon in beeld gelijk aan die in de kamer. */
export function maakNulstand(u: Richting, stand: Stand): Nulstand {
  const m = meet(u, stand), scheef = Math.abs(Math.asin(klem(m.rechts, -1, 1))) > 25 * G;
  return { neiging: m.neiging, rechts: scheef ? m.rechts : 0, schaal: 1 / klem(m.vlak, 0.6, 1) };
}

/** Helling (rechtsom positief) en neiging (achterover positief) in graden vanaf de nulstand. */
export function uitslag(u: Richting, stand: Stand, nul: Nulstand): { helling: number; neiging: number } {
  const m = meet(u, stand);
  return {
    helling: -Math.asin(klem((m.rechts - nul.rechts) * nul.schaal, -1, 1)) / G,
    neiging: -rond(m.neiging - nul.neiging) / G,
  };
}

const kromme = (x: number, zone: number, bereik: number) => Math.sign(x) * klem((Math.abs(x) - zone) / (bereik - zone), 0, 1);

/** Rond het midden rustiger, bij volle uitslag gelijk. Zo stuurt een beginner minder snel te veel bij. */
const zacht = (x: number, macht: number) => Math.sign(x) * Math.abs(x) ** macht;

export function naarActies(h: { helling: number; neiging: number }, gevoel: Gevoeligheid, omgekeerd: boolean) {
  const k = tuning.kantel, f = k.gevoeligheid[gevoel];
  return {
    bocht: zacht(kromme(h.helling, k.dodeZoneBocht, k.bocht * f), k.macht),
    hoogte: kromme(h.neiging, k.dodeZoneHoogte, k.hoogte * f) * (omgekeerd ? -1 : 1),
    rol: klem(h.helling, -45, 45) * G,
  };
}
