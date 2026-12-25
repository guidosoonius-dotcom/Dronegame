// Het eigen gezicht van de maker, achter slot in een openbare repo. Gewoon in de repo staat een gemaakt gezicht; het echte zit versleuteld (AES-256-GCM) in gezicht.slot.
// node tools/amstelveen/gezicht.mjs dicht MAP   maakt gezicht.slot uit mensen.txt, mensen.webp, goud.webp en pijpaarde.webp in MAP
// node tools/amstelveen/gezicht.mjs klopt       hoort het slot nog bij het gewone pak met mensen? Maak je dat pak opnieuw, dan moet het slot mee
// node tools/amstelveen/gezicht.mjs open        legt die vier vlak voor het bouwen over de gewone heen. Alleen bij Vercel, en alleen met de sleutel; anders houdt het figuur zijn gemaakte gezicht
// De sleutel staat als GEZICHT_SLEUTEL bij het Vercel-project van Amstelveen. Haal hem daar weg en rol opnieuw uit, en het echte gezicht is van de site.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';

const SLOT = new URL('./gezicht.slot', import.meta.url), HIER = new URL('../../src/amstelveen/', import.meta.url), STAND = 'aes-256-gcm';
const WAAR = { 'mensen.txt': 'beeld/data/mensen.txt', 'mensen.webp': 'beeld/data/mensen.webp', 'goud.webp': 'scherm/maker/goud.webp', 'pijpaarde.webp': 'scherm/maker/pijpaarde.webp' };
const NAMEN = Object.keys(WAAR), sleutel = Buffer.from(process.env.GEZICHT_SLEUTEL ?? '', 'hex'), [, , wat, map] = process.argv;

/** Stempel van wie er in een pak zitten, met welke bewegingen en voorwerpen: 32 bytes. */
const stempel = pak => { const b = inflateRawSync(Buffer.from(pak.toString('latin1'), 'base64')), k = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()); return createHash('sha256').update(JSON.stringify([k.wie.map(w => w.naam), k.klips.map(c => [c.naam, c.n]), (k.los ?? []).map(l => l.naam)])).digest(); };
/** Het slot: stempel, eenmalig getal, waarmerk, en dan de rest. */
const slot = () => { const b = readFileSync(SLOT); return { hoort: b.subarray(0, 32), nonce: b.subarray(32, 44), merk: b.subarray(44, 60), dicht: b.subarray(60) }; };
const klopt = () => slot().hoort.equals(stempel(readFileSync(new URL(WAAR['mensen.txt'], HIER))));

if (wat === 'dicht') {
  if (sleutel.length !== 32) throw new Error('GEZICHT_SLEUTEL hoort 64 hexadecimale tekens te zijn');
  const delen = NAMEN.map(n => readFileSync(join(map, n))), hoort = stempel(delen[0]), nonce = randomBytes(12), c = createCipheriv(STAND, sleutel, nonce).setAAD(hoort);
  const dicht = Buffer.concat([c.update(JSON.stringify(delen.map(d => d.length)) + '\n'), ...delen.map(d => c.update(d)), c.final()]);
  writeFileSync(SLOT, Buffer.concat([hoort, nonce, c.getAuthTag(), dicht])); console.log('gezicht.slot:', 60 + dicht.length, 'bytes', klopt() ? '' : 'LET OP: hoort niet bij het pak in de repo');
} else if (wat === 'klopt') {
  if (!klopt()) { console.error('gezicht.slot hoort bij een ouder pak met mensen'); process.exit(1); }
} else if (wat === 'open' && process.env.VERCEL && process.env.VITE_STAD === 'amstelveen' && sleutel.length) try {
  if (!klopt()) throw new Error('het slot hoort bij een ouder pak met mensen');
  const s = slot(), d = createDecipheriv(STAND, sleutel, s.nonce).setAAD(s.hoort).setAuthTag(s.merk), open = Buffer.concat([d.update(s.dicht), d.final()]), regel = open.indexOf(10); let i = regel + 1;
  JSON.parse(open.subarray(0, regel).toString()).map(n => open.subarray(i, i += n)).forEach((b, k) => writeFileSync(new URL(WAAR[NAMEN[k]], HIER), b)); console.log('Het gezicht van de maker: van het slot.');
} catch (e) { console.warn('Het gezicht van de maker blijft het gemaakte:', e.message); }
