import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { maakOmgeving } from '../../src/sim/botsing';
import { bouwStad } from '../../src/stad/uitpakken';
export { toeval } from '../toeval';

export function lees(naam: string, map = 'waddinxveen/stad/data'): ArrayBuffer {
  const b = inflateRawSync(Buffer.from(readFileSync(new URL(`../../src/${map}/${naam}`, import.meta.url), 'utf8'), 'base64'));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
}
export const stad = bouwStad(lees('stad.txt'), lees('kade.txt'), { gevels: new Int16Array(lees('gevels.txt')), nokken: new Int16Array(lees('nokken.txt')), plekken: new Int16Array(lees('plekken.txt')), leuning: new Int16Array(lees('leuning.txt')), dingen: new Int16Array(lees('dingen.txt')), leven: new Int16Array(lees('leven.txt')), modellen: lees('modellen.txt', 'stad/data') });
export const waddinxveen = maakOmgeving(stad.bots, stad.botsStijl, () => 'goud');
