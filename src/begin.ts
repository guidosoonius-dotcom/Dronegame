// Het eerste wat de browser draait: het laadscherm, zonder te wachten op het spel. Het spel zelf en de stad komen daarna tegelijk binnen.
import '@fontsource/federo';
import '@fontsource-variable/hanken-grotesk';
import './stijl.css';
import { PAREN, zetPagina } from './pagina';
import { PLAATS } from './plaats';
import { koppelTaal } from './scherm/taalkeuze';
import { voorfilm } from './scherm/voorfilm';
import { beginMetHalen } from './stad/halen';
import { TAAL } from './taal';

zetPagina(TAAL, PAREN); koppelTaal();
voorfilm.begin();
void voorfilm.klaarOmTeLaden.then(() => { if (typeof DecompressionStream !== 'undefined') beginMetHalen(voorfilm.stijl, deel => voorfilm.naar(0.07 + 0.45 * deel, 1.1)); });
import('./main').catch(e => { console.error(e); voorfilm.mis(PLAATS.mis); });
