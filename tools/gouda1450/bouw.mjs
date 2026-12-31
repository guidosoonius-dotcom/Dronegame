// 1450 heeft een eigen deur in hetzelfde huis: na het gewone Gouda wordt het nog een keer gebouwd, maar dan van toen, in dist/1450. Zo merkt het spel van nu er niets van. De andere steden slaan dit over.
import { build } from 'vite';
if (!process.env.VITE_STAD || process.env.VITE_STAD === 'gouda') { process.env.VITE_STAD = 'gouda1450'; await build({ base: '/1450/', publicDir: false, build: { outDir: 'dist/1450', emptyOutDir: true } }); }
