// Het eerste wat de browser draait: het laadscherm, zonder te wachten op het spel. Het spel zelf en de stad komen daarna tegelijk binnen.
import '@fontsource/federo';
import '@fontsource-variable/hanken-grotesk';
import './stijl.css';
import { voorfilm } from './scherm/voorfilm';
import { beginMetHalen } from './stad/halen';

voorfilm.begin();
void voorfilm.klaarOmTeLaden.then(() => { if (typeof DecompressionStream !== 'undefined') beginMetHalen(deel => voorfilm.naar(0.07 + 0.45 * deel, 1.1)); });
import('./main').catch(e => { console.error(e); voorfilm.mis('Gouda laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.'); });
