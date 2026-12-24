import { LinearFilter, NoColorSpace, Texture, type DataArrayTexture } from 'three';
import { laadPlaten } from '../beeld/platen';
import type { Stijl } from '../beeld/sfeer';
import { laadBronnen, type Bronnen } from '../beeld/stof';
import { beeldVan, pakUit } from './halen';
import { vrijZicht } from './iconen';
import { metTuin } from './tuin';
import bomenUrl from './data/bomen.txt?url';
import dingenUrl from './data/dingen.txt?url';
import grondUrl from './data/grond.webp?url';
import kadeUrl from './data/kade.txt?url';
import gevelsUrl from './data/gevels.txt?url';
import leuningUrl from './data/leuning.txt?url';
import levenUrl from './data/leven.txt?url';
import modellenUrl from './data/modellen.txt?url';
import nokkenUrl from './data/nokken.txt?url';
import plekkenUrl from './data/plekken.txt?url';
import stadUrl from './data/stad.txt?url';
import volumeUrl from './data/volume.webp?url';
import { bouwStad, type Stad } from './uitpakken';

export interface Geladen { stad: Stad; bomen: Int16Array; volume: Texture; grond: Texture; platen: DataArrayTexture; bronnen: Bronnen }

async function textuur(url: string): Promise<Texture> {
  const t = new Texture(await beeldVan(url)); t.needsUpdate = true;
  t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter;
  return t;
}

/** `bouwt` krijgt een seintje vlak voor het zware werk. De huizen worden gebouwd terwijl de beelden nog binnenkomen. */
export async function laadStad(stijl: Stijl, bouwt: () => Promise<void>): Promise<Geladen> {
  const beelden = Promise.all([textuur(volumeUrl), textuur(grondUrl), laadPlaten(), laadBronnen(stijl)]); beelden.catch(() => 0);
  const [stad, kade, bomen, gevels, nokken, plekken, leuning, dingen, leven, modellen] = await Promise.all([stadUrl, kadeUrl, bomenUrl, gevelsUrl, nokkenUrl, plekkenUrl, leuningUrl, dingenUrl, levenUrl, modellenUrl].map(pakUit));
  await bouwt(); const gebouwd = bouwStad(stad, kade, { gevels: new Int16Array(gevels), nokken: new Int16Array(nokken), plekken: new Int16Array(plekken), leuning: new Int16Array(leuning), dingen: new Int16Array(dingen), leven: new Int16Array(leven), modellen });
  const [volume, grond, platen, bronnen] = await beelden; return { stad: gebouwd, bomen: metTuin(vrijZicht(new Int16Array(bomen))), volume, grond, platen, bronnen };
}
