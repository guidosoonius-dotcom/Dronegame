// Alles wat geen gewoon huis is. `bezet` houdt de plek ervan vrij als de huizen worden neergezet.
import { bouwVerstopt } from './verstopt';
import { bouwDrukte } from './drukte';
import { bouwErven } from './erven';
import { bouwKerk } from './grotekerk';
import { bouwHaven } from './haven';
import type { Werk } from './hout';
import { bouwKasteel } from './kasteel';
import { bouwMarkt } from './marktveld';
import { bouwMuren } from './muren';
import { bouwVuren } from './toneelstukken';

/** Plekken waar iets groots staat: midden en straal. */
const PLEK: [number, number, number][] = [[118, -500, 11], [215, -497, 6], [296, -464, 30], [262, -470, 16], [227, -500, 9], [80.5, -170.5, 9], [150, -309, 12], [40.5, -150, 10], [95, -176, 13], [110, -168, 13], [17.5, -20, 10], [17, -7, 9], [73.5, 78, 8], [40, 18, 30], ...[0, 14, 28, 42, 56, 70].map((u): [number, number, number] => [49 + u, -85 + u * 0.045, 18])];
export const bezet = (x: number, y: number) => PLEK.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);
export function bouwWerken(w: Werk, plan?: Parameters<typeof bouwDrukte>[1]) { bouwKasteel(w); bouwMuren(w); bouwHaven(w); bouwMarkt(w); bouwKerk(w); bouwVerstopt(w); bouwVuren(w); bouwErven(w); bouwDrukte(w, plan); }
