// Dezelfde nagebootste vliegers als in de stad van nu, in mei 1670.
import { BANEN } from '../../src/gouda1670/route';
import { maakVlieger } from '../vlieger';
import { toen } from './hulp';

export { AARD } from '../vlieger';
export const vlieg = maakVlieger(toen, BANEN);
