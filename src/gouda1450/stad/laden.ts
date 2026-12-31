import { DataArrayTexture, LinearFilter, NoColorSpace, Texture } from 'three';
import type { Stijl } from '../../beeld/sfeer';
import { laadBronnen } from '../../beeld/stof';
import { beeldVan, pakUit } from '../../stad/halen';
import type { Geladen } from '../../stad/laden';
import bomenUrl from './data/bomen.txt?url';
import grondUrl from './data/grond.webp?url';
import huizenUrl from './data/huizen.txt?url';
import kadeUrl from './data/kade.txt?url';
import modellenUrl from './data/modellen.txt?url';
import volumeUrl from './data/volume.webp?url';
import { bouwStad } from './uitpakken';
export type { Geladen };

async function textuur(url: string): Promise<Texture> {
  const t = new Texture(await beeldVan(url)); t.needsUpdate = true; t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter; return t;
}
/** `bouwt` krijgt een seintje vlak voor het zware werk. De plaatjes voor achter het glas zijn hier niet nodig: daarvoor in de plaats komt één leeg beeldpunt. */
export async function laadStad(stijl: Stijl, bouwt: () => Promise<void>): Promise<Geladen> {
  const beelden = Promise.all([textuur(volumeUrl), textuur(grondUrl), laadBronnen(stijl)]); beelden.catch(() => 0);
  const [kade, huizen, bomen, modellen] = await Promise.all([kadeUrl, huizenUrl, bomenUrl, modellenUrl].map(pakUit)), platen = new DataArrayTexture(new Uint8Array(4), 1, 1, 1); platen.needsUpdate = true;
  await bouwt(); const stad = bouwStad({ kade: new Int16Array(kade), huizen: new Int16Array(huizen), modellen });
  const [volume, grond, bronnen] = await beelden; return { stad, bomen: new Int16Array(bomen), volume, grond, platen, bronnen };
}
