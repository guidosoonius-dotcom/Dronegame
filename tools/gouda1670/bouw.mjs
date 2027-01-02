// Ook 1670 heeft een eigen deur in hetzelfde huis: na Gouda van nu en dat van 1450 wordt het nog een keer gebouwd, in dist/1670. De andere steden slaan dit over.
import { build } from 'vite';
if (!process.env.VITE_STAD || process.env.VITE_STAD === 'gouda') { process.env.VITE_STAD = 'gouda1670'; await build({ base: '/1670/', publicDir: false, build: { outDir: 'dist/1670', emptyOutDir: true } }); }
