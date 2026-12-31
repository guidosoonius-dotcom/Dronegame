import { createHash } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { MOEDERTAAL as nederlands } from './src/moedertaal';
import { MOEDERTAAL as amstelveens } from './src/amstelveen/moedertaal';
import * as amstelveen from './src/amstelveen/pagina';
import * as delft from './src/delft/pagina';
import * as waddinxveen from './src/waddinxveen/pagina';
import * as gouda1450 from './src/gouda1450/pagina';
import { engels } from './src/pagina';

/** De steden naast Gouda: hun map in src, wat er op de pagina anders staat en in welke taal ze beginnen. */
const STEDEN = { amstelveen: { ...amstelveen, taal: amstelveens }, delft: { ...delft, taal: nederlands }, waddinxveen: { ...waddinxveen, taal: nederlands }, gouda1450: { ...gouda1450, taal: nederlands } };
type Stad = keyof typeof STEDEN;
const SRC = fileURLToPath(new URL('./src', import.meta.url)).replaceAll('\\', '/');

/** Eén spel, meer steden. Gouda staat in src; bouw je met VITE_STAD=amstelveen, delft of waddinxveen, dan gaan de bestanden uit die map in src voor. Een import van `./route` wordt dan `src/delft/route.ts`, als dat bestaat.
 *  Zo'n eigen bestand mag het gewone bestand met dezelfde naam wel zelf ophalen, om het aan te vullen; ook als een andere stad dat bestand weer leent. Alleen wat met een punt begint wordt omgewisseld: een vol pad vroeg iemand bewust op. */
export function stadkeuze(stad: Stad): Plugin {
  const EIGEN = `${SRC}/${stad}`, wat = createHash('sha1').update(readdirSync(EIGEN, { recursive: true }).sort().join()).digest('hex').slice(0, 8);
  return {
    name: `stadkeuze-${stad}-${wat}`, enforce: 'pre', // vitest bewaart omgezette bestanden onder de namen van de plugins: elke stad een eigen naam, en een nieuwe zodra er een eigen bestand bij komt
    async resolveId(id, van, o) {
      if (!van || !id.startsWith('.')) return null; const r = await this.resolve(id, van, { ...o, skipSelf: true }); if (!r || r.external) return r;
      const [pad, ...vraag] = r.id.split('?'), los = pad.slice(SRC.length), wie = van.split('?')[0], steden = Object.keys(STEDEN).map(s => `${SRC}/${s}`); if (!pad.startsWith(`${SRC}/`) || steden.some(s => pad.startsWith(`${s}/`) || wie === s + los)) return r;
      const eigen = EIGEN + los; return existsSync(eigen) ? { ...r, id: [eigen, ...vraag].join('?') } : r;
    },
    transformIndexHtml: { order: 'pre', handler: html => pagina(html, stad) },
  };
}
export function pagina(html: string, stad: Stad): string {
  if (stad !== 'gouda1450') html = html.replace(/\n *<a [^>]*id="tijdknop".*<\/a>/, ''); // de tijdreis vertrekt vanuit Gouda
  const { PAGINA, PAREN, taal } = STEDEN[stad], eigen = PAGINA.reduce((h, [oud, nieuw]) => { if (h.split(oud).length !== 2) throw new Error(`index.html: "${oud}" staat er niet precies één keer`); return h.replace(oud, () => nieuw); }, html);
  return taal === 'en' ? engels(eigen, PAREN) : eigen;
}

const test = (naam: string, map: string, plugins: Plugin[]) => ({ plugins, test: { name: naam, include: [`${map}/*.test.ts`], testTimeout: 20_000 } });
const gekozen = process.env.VITE_STAD; if (gekozen && gekozen !== 'gouda' && !(gekozen in STEDEN)) throw new Error(`VITE_STAD=${gekozen}: die stad is er niet`);
export default defineConfig({
  plugins: gekozen && gekozen in STEDEN && !process.env.VITEST ? [stadkeuze(gekozen as Stad)] : [],
  build: { target: 'safari16.4', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { projects: [test('gouda', 'tests', []), test('amstelveen', 'tests/amstelveen', [stadkeuze('amstelveen')]), test('delft', 'tests/delft', [stadkeuze('delft')]), test('waddinxveen', 'tests/waddinxveen', [stadkeuze('waddinxveen')]), test('gouda1450', 'tests/gouda1450', [stadkeuze('gouda1450')])] },
});
