import { LinearFilter, NoColorSpace, TextureLoader, type DataArrayTexture, type Texture } from 'three';
import { laadPlaten } from '../beeld/platen';
import { laadBronnen, type Bronnen } from '../beeld/stof';
import { vrijZicht } from './iconen';
import bomenUrl from './data/bomen.txt?url';
import dingenUrl from './data/dingen.txt?url';
import grondUrl from './data/grond.webp?url';
import kadeUrl from './data/kade.txt?url';
import gevelsUrl from './data/gevels.txt?url';
import leuningUrl from './data/leuning.txt?url';
import modellenUrl from './data/modellen.txt?url';
import nokkenUrl from './data/nokken.txt?url';
import plekkenUrl from './data/plekken.txt?url';
import stadUrl from './data/stad.txt?url';
import volumeUrl from './data/volume.webp?url';
import { bouwStad, type Stad } from './uitpakken';

export interface Geladen { stad: Stad; bomen: Int16Array; volume: Texture; grond: Texture; platen: DataArrayTexture; bronnen: Bronnen }

const TEKENS = 1144240; // samen de grootte van de tekstbestanden, voor de voortgangsbalk

async function haal(url: string, tel: (n: number) => void): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`${url}: ${r.status}`);
  const delen: Uint8Array<ArrayBuffer>[] = [], lezer = r.body.getReader();
  for (;;) { const { done, value } = await lezer.read(); if (done) break; delen.push(value); tel(value.length); }
  const rauw = Uint8Array.from(atob(await new Blob(delen).text()), c => c.charCodeAt(0));
  return new Response(new Blob([rauw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}

async function textuur(url: string): Promise<Texture> {
  const t = await new TextureLoader().loadAsync(url);
  t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter;
  return t;
}

export async function laadStad(voortgang: (deel: number) => void): Promise<Geladen> {
  let n = 0; const tel = (b: number) => voortgang(Math.min(1, (n += b) / TEKENS));
  const [stad, kade, bomen, gevels, nokken, plekken, leuning, dingen, modellen, volume, grond, platen, bronnen] = await Promise.all([haal(stadUrl, tel), haal(kadeUrl, tel), haal(bomenUrl, tel), haal(gevelsUrl, tel), haal(nokkenUrl, tel), haal(plekkenUrl, tel), haal(leuningUrl, tel), haal(dingenUrl, tel), haal(modellenUrl, tel), textuur(volumeUrl), textuur(grondUrl), laadPlaten(), laadBronnen()]);
  return { stad: bouwStad(stad, kade, { gevels: new Int16Array(gevels), nokken: new Int16Array(nokken), plekken: new Int16Array(plekken), leuning: new Int16Array(leuning), dingen: new Int16Array(dingen), modellen }), bomen: vrijZicht(new Int16Array(bomen)), volume, grond, platen, bronnen };
}
