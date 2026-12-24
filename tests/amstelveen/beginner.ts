// Dezelfde nagebootste vliegers als in Gouda, nu om Langerhuize.
import { BANEN } from '../../src/amstelveen/route';
import { maakVlieger } from '../vlieger';
import { amstelveen } from './hulp';

export { AARD } from '../vlieger';
export const vlieg = maakVlieger(amstelveen, BANEN);
