// Bouwt de stad van 1670 zoals het spel dat doet en schrijft het grove blokkenwerk weg, zodat het licht erop gebakken kan worden. Gebruik: node tools/gouda1670/hoogte.mjs WERKMAP
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { createServer } from 'vite';
process.env.VITE_STAD = 'gouda1670'; const uit = process.argv[2], lees = f => { const b = inflateRawSync(Buffer.from(readFileSync(f, 'utf8'), 'base64')); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const s = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
const { bouwStad } = await s.ssrLoadModule('/src/gouda1670/stad/uitpakken.ts'), D = 'src/gouda1670/stad/data/';
const stad = bouwStad({ kade: new Int16Array(lees(`${D}kade.txt`)), huizen: new Int16Array(lees(`${D}huizen.txt`)), modellen: lees("src/gouda1450/stad/data/modellen.txt") });
const p = stad.bots.attributes.position.array; mkdirSync(uit, { recursive: true }); writeFileSync(`${uit}/stad.f32`, Buffer.from(p.buffer, p.byteOffset, p.byteLength)); console.log('driehoeken', p.length / 9, 'detail', stad.driehoeken); await s.close(); process.exit(0);
