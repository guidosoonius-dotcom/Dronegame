// Waar de lantaarns staan, als kaart: bij elk stukje straat de plek van de dichtstbijzijnde. Zo wordt elk vlak door de goede lamp beschenen, met één keer kijken.
import * as THREE from 'three';
import { KAART } from './shaders/gedeeld';

const MAAT = 512, STAP = KAART.maat / MAAT, LEEG = 9999;
/** Zo ver reikt een lantaarn, in meters. Hoort bij lantaarn() in shaders/gedeeld.ts. */
export const REIKT = 15;

/** `plek` heeft vier getallen per lantaarn: x, hoogte, z en draai. */
export function lampenkaart(plek: ArrayLike<number>): THREE.DataTexture {
  const d = new Float32Array(MAAT * MAAT * 2).fill(LEEG), ver = new Float32Array(MAAT * MAAT).fill(REIKT * REIKT), r = Math.ceil(REIKT / STAP);
  for (let i = 0; i < plek.length; i += 4) { const x = plek[i], z = plek[i + 2], u = (x - KAART.x) / STAP - 0.5, v = (-z - KAART.y) / STAP - 0.5;
    for (let b = Math.max(0, Math.floor(v) - r); b <= Math.min(MAAT - 1, v + r); b++) for (let a = Math.max(0, Math.floor(u) - r); a <= Math.min(MAAT - 1, u + r); a++) { const k = b * MAAT + a, q = ((a - u) ** 2 + (b - v) ** 2) * STAP * STAP; if (q < ver[k]) { ver[k] = q; d[k * 2] = x; d[k * 2 + 1] = z; } } }
  const t = new THREE.DataTexture(d, MAAT, MAAT, THREE.RGFormat, THREE.FloatType); t.needsUpdate = true; return t; // niet mengen: halverwege twee lantaarns staat niets
}
