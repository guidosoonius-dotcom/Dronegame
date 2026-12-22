// De geschilderde texturen: één webp met 4 bij 4 tegels, uitgepakt tot een stapel. Zo kost alles samen één plek in de shader.
import * as THREE from 'three';
import url from './data/platen.webp?url';

const T = 512;
/** Welke laag wat is; tools/stad/platen.py legt ze in deze volgorde. */
export const PLAAT = { baksteen: 0, pleister: 1, steen: 2, lei: 3, kroos: 4, etalage: 5, kamers: 11, glas: 12, plant: 14 } as const;

export async function laadPlaten(): Promise<THREE.DataArrayTexture> {
  const beeld = new Image(); beeld.src = url; await beeld.decode();
  const doek = document.createElement('canvas'); doek.width = doek.height = T; const c = doek.getContext('2d', { willReadFrequently: true })!;
  const tegel = (i: number) => { c.clearRect(0, 0, T, T); c.drawImage(beeld, (i % 4) * T, Math.floor(i / 4) * T, T, T, 0, 0, T, T); return c.getImageData(0, 0, T, T).data; };
  const uit = new Uint8Array(T * T * 4 * 15); for (let i = 0; i < 15; i++) uit.set(tegel(i), i * T * T * 4);
  const dek = tegel(15), af = PLAAT.plant * T * T * 4; for (let i = 0; i < T * T; i++) uit[af + i * 4 + 3] = dek[i * 4]; // de dekking van het blad ligt op een eigen tegel
  const t = new THREE.DataArrayTexture(uit, T, T, 15);
  t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
  return t;
}
