// Kiest per beeld welke mensen, fietsen en lantaarns getekend worden: alleen wat dichtbij genoeg is en in beeld kan komen.
// Zuivere rekenkunde, los van three.js.
export interface Blik { x: number; z: number; vx: number; vz: number; breed: number; marge: number } // plek, kijkrichting over de grond, halve beeldbreedte per meter diepte, en ruimte voor lange schaduwen

/** Schuift de gekozen exemplaren naar voren in `plek` en `tint` en geeft terug hoeveel het er zijn. Met `zacht` krimpt een exemplaar in die laatste meters weg. `straal` is hoe ver iets om zijn plek heen reikt, `vanaf` slaat over wat dichterbij staat. */
export function kiesZichtbaar(vanPlek: Float32Array, vanTint: Float32Array, plek: Float32Array, tint: Float32Array, b: Blik, ver: number, zacht = 0, straal = 0, vanaf = 0): number {
  const marge = b.marge + straal; ver += straal;
  let n = 0;
  for (let i = 0; i < vanPlek.length; i += 4) {
    const dx = vanPlek[i] - b.x, dz = vanPlek[i + 2] - b.z, a2 = dx * dx + dz * dz; if (a2 > ver * ver || a2 < vanaf * vanaf) continue;
    const diep = dx * b.vx + dz * b.vz; if (diep < -marge || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + marge) continue;
    for (let j = 0; j < 4; j++) { plek[n * 4 + j] = vanPlek[i + j]; tint[n * 4 + j] = vanTint[i + j]; }
    if (zacht) tint[n * 4 + 3] *= Math.min(1, (ver - Math.sqrt(a2)) / zacht);
    n++;
  }
  return n;
}
