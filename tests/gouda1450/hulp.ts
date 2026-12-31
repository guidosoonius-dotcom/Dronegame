import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { maakOmgeving } from '../../src/sim/botsing';
import { bouwStad } from '../../src/gouda1450/stad/uitpakken';

export function lees(naam: string, map = 'gouda1450/stad/data'): ArrayBuffer {
  const b = inflateRawSync(Buffer.from(readFileSync(new URL(`../../src/${map}/${naam}`, import.meta.url), 'utf8'), 'base64'));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
}
export const stad = bouwStad({ kade: new Int16Array(lees('kade.txt')), huizen: new Int16Array(lees('huizen.txt')), modellen: lees('modellen.txt') });
export const toen = maakOmgeving(stad.bots, stad.botsStijl, () => 'goud');
