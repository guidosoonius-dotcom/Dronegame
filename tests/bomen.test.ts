import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import { Bomen } from '../src/beeld/bomen';

const rij = Array.from({ length: 60 }, (_, i) => [i * 10, 0, 4]).flat(), bomen = new Bomen(Int16Array.from(rij, v => v * 40));
const punten = (l: number, n: string) => bomen.lagen[l].attributes[n].array as Float32Array;

it('een boom verspringt niet als hij van laag wisselt: halverwege is het begin van dichtbij', () => {
  for (const n of ['position', 'normal', 'aDeel']) { const half = punten(1, n), vol = punten(0, n); expect(half.length).toBeLessThan(vol.length); const m = half.length / (bomen.lagen[1].userData.alles as number), blad = (bomen.lagen[1].userData.blad as number) * m; let anders = 0;
    half.forEach((v, i) => { if (v !== vol[i < blad ? i : vol.length - half.length + i]) anders++; }); expect(anders).toBe(0); expect(half.length - blad).toBeGreaterThan(60 * 6 * m); } // eerst het blad, achteraan de lampjes voor de kerst
});
it('elke boom staat in precies één laag, ook na een klein stukje vliegen', () => {
  for (const x of [0, 2, 47, 121, 300]) { bomen.volg(new Vector3(x, 5, 0)); const n = bomen.lagen.reduce((s, g) => s + g.instanceCount, 0), binnen = Array.from({ length: 60 }, (_, i) => Math.abs(i * 10 - (x === 2 ? 0 : x))).filter(d => d < 460).length; expect(n).toBe(binnen); }
});
