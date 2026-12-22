import { LinearFilter, NoColorSpace, TextureLoader, type Texture } from 'three';
import bomenUrl from './data/bomen.txt?url';
import grondUrl from './data/grond.png?url';
import kadeUrl from './data/kade.txt?url';
import lichtUrl from './data/licht.png?url';
import stadUrl from './data/stad.txt?url';
import { bouwStad, type Stad } from './uitpakken';

export interface Geladen { stad: Stad; bomen: Int16Array; licht: Texture; grond: Texture }

const TEKENS = 902292; // samen de grootte van de drie tekstbestanden, voor de voortgangsbalk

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
  const [stad, kade, bomen, licht, grond] = await Promise.all([haal(stadUrl, tel), haal(kadeUrl, tel), haal(bomenUrl, tel), textuur(lichtUrl), textuur(grondUrl)]);
  return { stad: bouwStad(stad, kade), bomen: new Int16Array(bomen), licht, grond };
}
