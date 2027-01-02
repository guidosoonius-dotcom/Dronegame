// De verstopte verhalen van 1670: waar ze staan, en hoe ze eruitzien. Wat erbij verteld wordt staat in src/gouda1670/spel/vondsten.ts.
import type { Plaats, Roerend } from '../../stad/grapvormen';
import type { Werk } from '../../gouda1450/stad/hout';
export type { Plaats, Roerend };

/** Meters oost en noord, de hoogte waar je naar kijkt, en waarheen de voorkant wijst (0 is oost, tegen de klok in). */
export const VERSTOPT: Record<string, { x: number; y: number; h: number; w: number }> = {};
/** Waar het vijfde varken nu is; src/gouda1450/stad/dieren.ts houdt het bij. */
export const BIG: [number, number, number] = [74, 0.5, -262];
export const ROEREND: Roerend[] = [];
export function bouwVerstopt(w: Werk) { void w; }
