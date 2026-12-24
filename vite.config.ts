import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { MOEDERTAAL } from './src/amstelveen/moedertaal';
import { engels, PAGINA, PAREN } from './src/amstelveen/pagina';

const SRC = fileURLToPath(new URL('./src', import.meta.url)).replaceAll('\\', '/'), EIGEN = `${SRC}/amstelveen`;

/** Eén spel, twee steden. Voor Amstelveen neemt elk bestand in src/amstelveen de plaats in van het bestand met dezelfde naam in src; de rest delen ze.
 *  Haalt zo'n bestand zijn eigen naamgenoot op, dan krijgt het de Goudse, om op voort te bouwen.
 *  Alleen paden die met een punt beginnen: een volledig pad is al gekozen (zo vraagt vitest een bewaard bestand opnieuw op). */
export function stadkeuze(): Plugin {
  return {
    name: 'stadkeuze', enforce: 'pre',
    async resolveId(id, van, o) {
      if (!van || !id.startsWith('.')) return null; const r = await this.resolve(id, van, { ...o, skipSelf: true }); if (!r || r.external) return r;
      const [pad, ...vraag] = r.id.split('?'); if (!pad.startsWith(`${SRC}/`) || pad.startsWith(`${EIGEN}/`)) return r;
      const eigen = EIGEN + pad.slice(SRC.length); return existsSync(eigen) && van.split('?')[0] !== eigen ? { ...r, id: [eigen, ...vraag].join('?') } : r;
    },
    transformIndexHtml: { order: 'pre', handler: html => pagina(html) },
  };
}

/** index.html zoals Amstelveen hem krijgt: met de eigen teksten, en in de taal waarin de stad begint. */
export function pagina(html: string): string {
  const eigen = PAGINA.reduce((h, [oud, nieuw]) => { if (h.split(oud).length !== 2) throw new Error(`index.html: "${oud}" staat er niet precies één keer`); return h.replace(oud, () => nieuw); }, html);
  return MOEDERTAAL === 'en' ? engels(eigen, PAREN) : eigen;
}

const test = (naam: string, map: string, plugins: Plugin[]) => ({ plugins, test: { name: naam, include: [`${map}/*.test.ts`], testTimeout: 20_000 } }); // een proefvlucht over alle routes duurt op een drukke machine wel eens langer

export default defineConfig({
  plugins: process.env.VITE_STAD === 'amstelveen' && !process.env.VITEST ? [stadkeuze()] : [],
  build: { target: 'safari16.4', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { projects: [test('gouda', 'tests', []), test('amstelveen', 'tests/amstelveen', [stadkeuze()])] },
});
