// Kerst bij Langerhuize, alleen in pijpaarde: een grote boom op het gras voor het plein, boompjes bij de ingang en slingers langs de rand van de daktuin.
import type { Groep, Plek } from '../../stad/aankleding';
import { Bouwer } from '../../stad/bouwer';
import { groteBoom, kleineBoom, slingerLangs } from '../../stad/spar';
import { TERRASRAND } from './kpmg';
import { KERSTBOOM } from './markt';

const KERST = { stijl: 'pijpaarde', schim: null } as const;
const op = (l: { x: number; y: number; h?: number; hoek?: number; maat?: number }[]) => ({ plek: Float32Array.from(l.flatMap(p => [p.x, p.h ?? 0, -p.y, p.hoek ?? 0])), tint: Float32Array.from(l.flatMap(p => [1, 1, 1, p.maat ?? 1])) });

export function bouwKerst(): Groep[] {
  const slinger = new Bouwer(); slingerLangs(slinger, s => [-2 + s * 3.999, 0.86 - 0.42 * 4 * ((s * 3) % 1) * (1 - ((s * 3) % 1)) * 0.6, 0.1], 4.4, 0.26, 18, 0.03);
  const stukken = Array.from({ length: Math.floor(TERRASRAND.lang / 4) }, (_, i) => { const o = TERRASRAND.op(2 + i * 4); return { x: o.x + o.nx * 0.12, y: o.y + o.ny * 0.12, h: 5.8, hoek: Math.atan2(o.nx, -o.ny) }; });
  return [
    { vorm: groteBoom().bouw(), ...op([{ x: KERSTBOOM.x, y: KERSTBOOM.y, h: KERSTBOOM.h, hoek: 0.4 }]), ...KERST, straal: 9, ver: 520 },
    { vorm: kleineBoom().bouw(), ...op([[2.6, -7.4], [6.2, -10.8], [9.6, -14.6], [1.2, -3.8], [13.4, -20.4], [16, -25.4], [-3.4, 2.6], [24.6, -31.4]].map(([x, y], i) => ({ x, y, h: 3, hoek: i * 1.7, maat: 1.35 + 0.1 * (i % 3) }))), ...KERST, ver: 90, zacht: 14 },
    { vorm: slinger.bouw(), ...op(stukken), ...KERST, ver: 95, zacht: 14, straal: 2 },
  ];
}
/** Niemand loopt hier door de boom: er gaat geen pad over dat gras. */
export function omDeBoom(_p: Plek) {}
