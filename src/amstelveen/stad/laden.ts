import { LinearFilter, NoColorSpace, Texture, type DataArrayTexture } from 'three';
import { laadPlaten } from '../../beeld/platen';
import type { Stijl } from '../../beeld/sfeer';
import { laadBronnen, type Bronnen } from '../../beeld/stof';
import { beeldVan, pakUit } from '../../stad/halen';
import modellenUrl from '../../stad/data/modellen.txt?url';
import type { Stad } from '../../stad/uitpakken';
import bomenUrl from './data/bomen.txt?url';
import dijkUrl from './data/dijk.txt?url';
import grondUrl from './data/grond.webp?url';
import kadeUrl from './data/kade.txt?url';
import parkeerUrl from './data/parkeer.txt?url';
import stadUrl from './data/stad.txt?url';
import strepenUrl from './data/strepen.txt?url';
import volumeUrl from './data/volume.webp?url';
import { metDaktuin } from './inrichting';
import { bouwStad } from './uitpakken';

export interface Geladen { stad: Stad; bomen: Int16Array; volume: Texture; grond: Texture; platen: DataArrayTexture; bronnen: Bronnen }

async function textuur(url: string): Promise<Texture> { const t = new Texture(await beeldVan(url)); t.needsUpdate = true; t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter; return t; }

/** `bouwt` krijgt een seintje vlak voor het zware werk. De huizen worden gebouwd terwijl de beelden nog binnenkomen. */
export async function laadStad(stijl: Stijl, bouwt: () => Promise<void>): Promise<Geladen> {
  const beelden = Promise.all([textuur(volumeUrl), textuur(grondUrl), laadPlaten(), laadBronnen(stijl)]); beelden.catch(() => 0);
  const [stad, dijk, kade, bomen, strepen, parkeer, modellen] = await Promise.all([stadUrl, dijkUrl, kadeUrl, bomenUrl, strepenUrl, parkeerUrl, modellenUrl].map(pakUit));
  await bouwt(); const gebouwd = bouwStad({ stad, dijk, kade: new Int16Array(kade), strepen: new Int16Array(strepen), parkeer: new Int16Array(parkeer), modellen });
  const [volume, grond, platen, bronnen] = await beelden; return { stad: gebouwd, bomen: metDaktuin(new Int16Array(bomen)), volume, grond, platen, bronnen };
}
