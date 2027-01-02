// De vormen van de huizen van nu die je in de sprong ziet, zoals tools/gouda1450/nu.mjs ze inpakt: hoeveel punten, hoeveel driehoeken, dan de punten in centimeters vanaf het midden, dan drie nummers per driehoek.
export function nuVormen(ruw: ArrayBuffer, midden: { readonly x: number; readonly y: number }): { pos: Float32Array<ArrayBuffer>; ix: Uint16Array<ArrayBuffer> } {
  const [n, m] = new Uint16Array(ruw, 0, 2), k = new Int16Array(ruw, 4, n * 3), pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i += 3) { pos[i] = k[i] / 100 + midden.x; pos[i + 1] = k[i + 1] / 100; pos[i + 2] = k[i + 2] / 100 - midden.y; }
  return { pos, ix: new Uint16Array(ruw, 4 + n * 6, m * 3) };
}
