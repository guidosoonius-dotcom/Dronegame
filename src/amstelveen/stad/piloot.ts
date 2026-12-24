// De piloot met zijn bril en zender: bij elke start staat er een.
import { BANEN } from '../route';
import type { Groep } from '../../stad/aankleding';
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { mens, POSE } from './mensen';

const WIT: Kleur = [255, 255, 255];
export function bouwPiloot(): Groep[] {
  const HUIDTOON: Kleur = [3, 204, 255], arm = (b: Bouwer) => { for (const s of [-1, 1]) { b.verf(WIT, MAT.lijf).staaf([s * 0.19, 1.38, 0], [s * 0.25, 1.12, 0.06], 0.056, 6).staaf([s * 0.25, 1.13, 0.05], [s * 0.12, 1.1, 0.27], 0.046, 6).verf(HUIDTOON, MAT.lijf).staaf([s * 0.13, 1.1, 0.25], [s * 0.1, 1.1, 0.32], 0.036, 6); } };
  const piloot = mens('jack', { armen: false, extra: b => { arm(b); b.verf([24, 24, 28], MAT.glans).blok(-0.092, 1.612, 0.06, 0.092, 1.692, 0.17).verf([255, 170, 60], MAT.lamp).blok(-0.066, 1.632, 0.17, 0.066, 1.668, 0.174).verf([40, 42, 48]).blok(-0.13, 1.07, 0.27, 0.13, 1.13, 0.4).staaf([-0.09, 1.13, 0.36], [-0.12, 1.27, 0.4], 0.007).staaf([0.09, 1.13, 0.36], [0.12, 1.27, 0.4], 0.007); } });
  return [{ vorm: piloot, plek: Float32Array.from(BANEN.flatMap(({ piloot: p }) => [p.x, 0, -p.y, p.kijkt + Math.PI / 2])), tint: Float32Array.from(BANEN.flatMap(() => [0.94, 0.5, 0.16, 1.02 + POSE.staat])), schim: mens('jack', { fijn: 'grof' }) }];
}
