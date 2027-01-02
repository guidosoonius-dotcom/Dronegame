// De grote bewegende stukken van 1670: het schip met de mast die plat moet, de deuren van de Donkere Sluis, de schalen van de Waag.
import { Matrix4 } from 'three';
import type { Roerend } from '../../stad/grapvormen';
import { Timmer } from '../../gouda1450/stad/hout';
import { WIEKEN } from './molens';
import { NEST, RP } from './raadhuis';
import { OVEN } from './raam';
import { koers, VAREND } from './schepen';
import { DEUR, SLUIS, sluisdeur, SP } from './sluis';
import { TONEEL } from './toneel';
import { ooievaar } from './vee';
import { BALANS, SCHALEN, WAAG, weegschaal, WP } from './waag';

const op = (x: number, y: number, h: number, hoek: number) => new Matrix4().makeRotationY(hoek).setPosition(x, h, -y), bouw = (f: (t: Timmer) => void) => () => { const t = new Timmer(); f(t); return t.bouw(); };

// ---- de zes schalen van de Waag: ze hangen nooit helemaal stil
const AS = Math.atan2(-WAAG.ux, WAAG.uy);
const schaal = ([u, v, dwars]: (typeof SCHALEN)[number], i: number): Roerend => { const [x, y] = WP(u, v), plek = op(x, y, BALANS.h, AS + (dwars ? (i ? Math.PI : 0) : Math.PI / 2 * (u > 0 ? 1 : -1))), m = new Matrix4(), q = new Matrix4(); return { ver: 90, straal: 2, bij: { x, y, h: 0, w: 0 }, vorm: bouw(t => weegschaal(t, (['kaas', 'kaas', 'vlas', 'zak', 'kaas', 'vlas'] as const)[i], 40 + i)), stand: t => m.copy(plek).multiply(q.makeRotationZ(0.006 * Math.sin(t * 1.3 + i * 2.1))) }; };

// ---- de twee deuren van de Donkere Sluis: open liggen ze in hun nis, dicht staan ze met de punt naar de Haven, want daar komt de vloed vandaan
const sluisdeuren: Roerend[] = ([1, -1] as const).map(kant => { const [x, y] = SP(SLUIS.spil, kant * DEUR.opzij), m = new Matrix4(), q = new Matrix4(), plek = op(x, y, 0, SLUIS.hoek); return { ver: 120, straal: 4, bij: { x, y, h: 0, w: 0 }, nat: true, vorm: bouw(t => sluisdeur(t, kant)), stand: () => m.copy(plek).multiply(q.makeRotationY(kant * DEUR.hoek * TONEEL.deur)) }; });

// ---- de ooievaar op de nok van het stadhuis: hij kijkt rond en klappert af en toe, en aan het eind van de vlucht gaat hij op de wieken, voor je uit over de Waag
const [NX, NY] = RP(0, NEST.t), VLUCHT = koers([[NX, NY], [51.5, 42], [56, 56], [63, 74], [70, 96], [72, 122], [64, 150], [40, 172], [6, 176], [-26, 156], [-40, 120], [-32, 82], [-6, 58], [24, 50], [44, 62], [60, 84], [70, 110]]), ver = (t: number) => (t < 2 ? 1.9 * t * t * (1 - t / 12) : 6.33 + 9.6 * (t - 2)), WEG = new Matrix4().makeScale(0, 0, 0);
/** Waar hij is, t seconden na het opvliegen: oost, noord, hoogte, richting en hoe schuin hij in de bocht hangt. */
function zwerft(t: number): [x: number, y: number, h: number, a: number, rol: number] { const s = Math.min(ver(t), VLUCHT.lang - 1), [x, y] = VLUCHT.op(s), a = VLUCHT.naar(s, 5), b = VLUCHT.naar(s + 7, 5), d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return [x, y, NEST.h + 0.9 + 9.5 * (1 - Math.exp(-s / 52)), a, Math.max(-0.5, Math.min(0.5, d * 1.3))]; }
const nestelt: Roerend[] = (['lijf', 'vlucht', 1, -1, 'jongen'] as const).map(deel => {
  const m = new Matrix4(), q = new Matrix4(), vleugel = typeof deel === 'number', bij = { x: NX, y: NY, h: NEST.h, w: 0 };
  return { ver: 170, straal: 60, bij, vorm: () => (vleugel ? ooievaar('vleugel', deel) : ooievaar(deel)), stand: tijd => {
    const t = TONEEL.nest, weg = t >= 0; if (deel === 'jongen') return m.makeTranslation(NX, NEST.h + 0.1, -NY); if (deel === (weg ? 'lijf' : 'vlucht')) return WEG;
    if (!weg) { const a = 2.1 + 0.9 * Math.sin(tijd * 0.13) + 0.25 * Math.sin(tijd * 0.41); m.makeRotationY(a + Math.PI / 2).setPosition(NX, NEST.h + 0.14, -NY); if (!vleugel) return m; return m.multiply(q.makeTranslation(deel * 0.1, 0.74, 0.1)).multiply(q.makeRotationY(deel * 1.42)).multiply(q.makeRotationX(0.1)).multiply(q.makeRotationZ(deel * -0.9)).multiply(q.makeScale(0.82, 1, 0.8)); } // met de vleugels gevouwen langs zijn lijf
    const [x, y, h, a, rol] = zwerft(t), slag = t < 3.2 || t % 7 < 2.6 ? 0.62 * Math.sin(t * 11) : 0.06; m.makeRotationY(a + Math.PI / 2).setPosition(x, h + (slag > 0.1 || slag < -0.1 ? -0.07 * Math.sin(t * 11) : 0), -y); m.multiply(q.makeRotationZ(rol)); return vleugel ? m.multiply(q.makeTranslation(deel * 0.08, 0.05, 0.06)).multiply(q.makeRotationZ(deel * (slag + 0.08))) : m;
  } };
});

export const STUKKEN: Roerend[] = [...SCHALEN.map(schaal), ...WIEKEN, ...sluisdeuren, ...VAREND, ...nestelt];
/** Vuren die echt branden: oost, hoogte, noord en hoe groot. */
export const VUUR: [x: number, h: number, y: number, maat: number][] = [[OVEN.x + OVEN.ux * (OVEN.mond + 0.1), 0.75, OVEN.y + OVEN.uy * (OVEN.mond + 0.1), 1]];
export function bouwVuren(t: Timmer) { void t; }
