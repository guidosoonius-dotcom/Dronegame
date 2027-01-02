import { maakOmgeving } from '../../src/sim/botsing';
import { bouwStad } from '../../src/gouda1670/stad/uitpakken';
import { lees as leesUit } from '../gouda1450/lees';

export const lees = (naam: string, map = 'gouda1670/stad/data') => leesUit(naam, map);
export const stad = bouwStad({ kade: new Int16Array(lees('kade.txt')), huizen: new Int16Array(lees('huizen.txt')), modellen: lees('modellen.txt', 'gouda1450/stad/data') });
export const toen = maakOmgeving(stad.bots, stad.botsStijl, () => 'goud');
