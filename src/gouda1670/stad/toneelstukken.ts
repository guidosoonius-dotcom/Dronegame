// De grote bewegende stukken van 1670: het schip met de mast die plat moet, de deuren van de Donkere Sluis, de schalen van de Waag.
import { Matrix4 } from 'three';
import type { Roerend } from '../../stad/grapvormen';
import { Timmer } from '../../gouda1450/stad/hout';
import { WIEKEN } from './molens';
import { OVEN } from './raam';
import { DEUR, SLUIS, sluisdeur, SP } from './sluis';
import { TONEEL } from './toneel';
import { BALANS, SCHALEN, WAAG, weegschaal, WP } from './waag';

const op = (x: number, y: number, h: number, hoek: number) => new Matrix4().makeRotationY(hoek).setPosition(x, h, -y), bouw = (f: (t: Timmer) => void) => () => { const t = new Timmer(); f(t); return t.bouw(); };

// ---- de zes schalen van de Waag: ze hangen nooit helemaal stil
const AS = Math.atan2(-WAAG.ux, WAAG.uy);
const schaal = ([u, v, dwars]: (typeof SCHALEN)[number], i: number): Roerend => { const [x, y] = WP(u, v), plek = op(x, y, BALANS.h, AS + (dwars ? (i ? Math.PI : 0) : Math.PI / 2 * (u > 0 ? 1 : -1))), m = new Matrix4(), q = new Matrix4(); return { ver: 90, straal: 2, bij: { x, y, h: 0, w: 0 }, vorm: bouw(t => weegschaal(t, (['kaas', 'kaas', 'vlas', 'zak', 'kaas', 'vlas'] as const)[i], 40 + i)), stand: t => m.copy(plek).multiply(q.makeRotationZ(0.006 * Math.sin(t * 1.3 + i * 2.1))) }; };

// ---- de twee deuren van de Donkere Sluis: open liggen ze in hun nis, dicht staan ze met de punt naar de Haven, want daar komt de vloed vandaan
const sluisdeuren: Roerend[] = ([1, -1] as const).map(kant => { const [x, y] = SP(SLUIS.spil, kant * DEUR.opzij), m = new Matrix4(), q = new Matrix4(), plek = op(x, y, 0, SLUIS.hoek); return { ver: 120, straal: 4, bij: { x, y, h: 0, w: 0 }, nat: true, vorm: bouw(t => sluisdeur(t, kant)), stand: () => m.copy(plek).multiply(q.makeRotationY(kant * DEUR.hoek * TONEEL.deur)) }; });

export const STUKKEN: Roerend[] = [...SCHALEN.map(schaal), ...WIEKEN, ...sluisdeuren];
/** Vuren die echt branden: oost, hoogte, noord en hoe groot. */
export const VUUR: [x: number, h: number, y: number, maat: number][] = [[OVEN.x + OVEN.ux * (OVEN.mond + 0.1), 0.75, OVEN.y + OVEN.uy * (OVEN.mond + 0.1), 1]];
export function bouwVuren(t: Timmer) { void t; }
