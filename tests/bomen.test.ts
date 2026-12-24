import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import { Bomen, deelOp } from '../src/beeld/bomen';

const rij = Array.from({ length: 60 }, (_, i) => [i * 10, 0, 4]).flat(), bomen = new Bomen(Int16Array.from(rij, v => v * 40));
const punten = (l: number, n: string) => bomen.lagen[l].attributes[n].array as Float32Array, deel = (l: number) => punten(l, 'aDeel'), aantal = (l: number) => deel(l).length / 4;
/** De hoekpunten van één soort: 2 blad, 3 kale tak, 4 lampje. */
const van = (l: number, soort: number) => { const p: number[] = []; for (let i = 0; i < aantal(l); i++) if (deel(l)[i * 4 + 3] === soort) p.push(i); return p; };
const gelijk = (l: number, a: number[], b: number[]) => { let anders = 0; for (const n of ['position', 'aHoek', 'normal', 'aDeel']) { const m = bomen.lagen[l].attributes[n].itemSize, ver = punten(l, n), dicht = punten(0, n); a.forEach((p, i) => { for (let k = 0; k < m; k++) if (ver[p * m + k] !== dicht[b[i] * m + k]) anders++; }); } return anders; };

it('een boom verspringt niet als hij van laag wisselt: wat er verder weg nog staat, stond er dichtbij ook al', () => {
  for (const l of [1, 2, 3]) for (const soort of [2, 3]) { const ver = van(l, soort), dicht = van(0, soort); expect(ver.length).toBeGreaterThan(0); expect(ver.length).toBeLessThan(dicht.length); expect(gelijk(l, ver, dicht)).toBe(0); }
  const lampen = van(1, 4); expect(lampen.length).toBeGreaterThan(60 * 4); expect(lampen.length).toBe(van(0, 4).length); expect(gelijk(1, lampen, van(0, 4))).toBe(0); // de lampjes voor de kerst hangen in elke laag op dezelfde plek
});
it('en wat er wegvalt was op die afstand al tot niets gekrompen', () => {
  [46, 122, 164].forEach((grens, i) => { for (const soort of [2, 3]) for (const p of van(0, soort).slice(van(i + 1, soort).length)) expect(deel(0)[p * 4 + 2] % 1).toBeGreaterThanOrEqual(deelOp(grens - 4)); }); // zie `maat` in shaders/groen.ts: een lot boven `deel` is weg
});
it('elke boom staat in precies één laag, ook na een klein stukje vliegen', () => {
  for (const x of [0, 2, 47, 121, 300]) { bomen.volg(new Vector3(x, 5, 0)); const n = bomen.lagen.reduce((s, g) => s + g.instanceCount, 0), binnen = Array.from({ length: 60 }, (_, i) => Math.abs(i * 10 - x)).filter(d => d < 460).length; expect(n).toBe(binnen); }
});
it('wat naast het beeld staat wordt niet getekend, maar werpt dichtbij nog wel schaduw', () => {
  const tel = () => bomen.lagen.map(g => g.instanceCount), kijkOost = { x: 300, z: 0, vx: 1, vz: 0, breed: 1, marge: 10 }; bomen.volg(new Vector3(300, 5, 0)); const alles = tel(); bomen.volg(new Vector3(300, 5, 0), kijkOost); const beeld = tel();
  for (let l = 0; l < 4; l++) for (let i = 0; i < beeld[l]; i++) expect(bomen.lagen[l].attributes.aBoom.array[i * 4]).toBeGreaterThanOrEqual(300 - 9 - 4);
  expect(beeld.reduce((a, b) => a + b)).toBeLessThan(alles.reduce((a, b) => a + b)); bomen.dun(0.4, 'alles'); expect(tel().slice(0, 2)).toEqual(alles.slice(0, 2)); bomen.dun(1); expect(tel()).toEqual(beeld);
});
