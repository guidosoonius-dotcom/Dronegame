import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { maakOmgeving } from '../../src/sim/botsing';
import { bouwStad } from '../../src/amstelveen/stad/uitpakken';
export { toeval } from '../toeval';

export function lees(naam: string, map = 'amstelveen/stad/data'): ArrayBuffer {
  const b = inflateRawSync(Buffer.from(readFileSync(new URL(`../../src/${map}/${naam}`, import.meta.url), 'utf8'), 'base64'));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
}
export const stad = bouwStad({ stad: lees('stad.txt'), dijk: lees('dijk.txt'), kade: new Int16Array(lees('kade.txt')), strepen: new Int16Array(lees('strepen.txt')), parkeer: new Int16Array(lees('parkeer.txt')), modellen: lees('modellen.txt', 'stad/data') });
export const amstelveen = maakOmgeving(stad.bots, stad.botsStijl, () => 'goud');
