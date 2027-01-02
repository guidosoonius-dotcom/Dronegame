import { maakOmgeving } from '../../src/sim/botsing';
import { bouwStad } from '../../src/gouda1450/stad/uitpakken';
import { lees } from './lees';

export { lees };
export const stad = bouwStad({ kade: new Int16Array(lees('kade.txt')), huizen: new Int16Array(lees('huizen.txt')), modellen: lees('modellen.txt') });
export const toen = maakOmgeving(stad.bots, stad.botsStijl, () => 'goud');
