// In Gouda is dit een vel met foto's van kamers, etalages en planten. De gebouwen om Langerhuize rekenen hun kamers zelf uit; van dat vel blijft hier alleen het kroos op het water over.
// Ook de lens van een drone kijkt erin, in de lagen van de kamers. Zo'n lens is vier centimeter breed en ziet dus maar één kleur. Dat scheelt samen ruim een halve megabyte.
import * as THREE from 'three';
import { beeldVan } from '../../stad/halen';
import kroosUrl from '../stad/data/kroos.webp?url';

const T = 512, KROOS = 4, KAMERS = [[98, 76, 62], [113, 84, 61], [97, 78, 59], [135, 106, 80]]; // het gemiddelde van de vier kamers; kroos.webp is de vijfde tegel van platen.webp

export async function laadPlaten(): Promise<THREE.DataArrayTexture> {
  const beeld = await beeldVan(kroosUrl), doek = document.createElement('canvas'); doek.width = doek.height = T; const c = doek.getContext('2d', { willReadFrequently: true })!; c.drawImage(beeld, 0, 0, T, T);
  const N = T * T * 4, uit = new Uint8Array(N * (KROOS + 1)).fill(255); KAMERS.forEach((k, l) => { for (let i = 0; i < N; i += 4) uit.set(k, l * N + i); }); uit.set(c.getImageData(0, 0, T, T).data, KROOS * N);
  const t = new THREE.DataArrayTexture(uit, T, T, KROOS + 1);
  t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t;
}
