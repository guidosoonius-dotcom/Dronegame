import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

/** Leest een ingepakt bestand uit de map met gegevens van een tijdperk. */
export function lees(naam: string, map = 'gouda1450/stad/data'): ArrayBuffer {
  const b = inflateRawSync(Buffer.from(readFileSync(new URL(`../../src/${map}/${naam}`, import.meta.url), 'utf8'), 'base64'));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
}
