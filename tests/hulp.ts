import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { bouwStad } from '../src/stad/uitpakken';
import { maakOmgeving } from '../src/sim/botsing';

export function lees(naam: string): ArrayBuffer {
  const b = inflateRawSync(Buffer.from(readFileSync(new URL(`../src/stad/data/${naam}`, import.meta.url), 'utf8'), 'base64'));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
}
export const stad = bouwStad(lees('stad.txt'), lees('kade.txt'), { gevels: new Int16Array(lees('gevels.txt')), nokken: new Int16Array(lees('nokken.txt')), plekken: new Int16Array(lees('plekken.txt')), leuning: new Int16Array(lees('leuning.txt')), dingen: new Int16Array(lees('dingen.txt')), leven: new Int16Array(lees('leven.txt')), modellen: lees('modellen.txt') });
export const gouda = maakOmgeving(stad.bots, stad.botsStijl, () => 'goud');

/** Vaste reeks "toeval", zodat een test altijd hetzelfde doet. */
export function toeval(zaad: number) {
  let a = zaad >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
