// Dezelfde nagebootste vliegers als in Gouda, nu door Waddinxveen.
import { BANEN } from '../../src/waddinxveen/route';
import { maakVlieger } from '../vlieger';
import { waddinxveen } from './hulp';

export { AARD } from '../vlieger';
export const vlieg = maakVlieger(waddinxveen, BANEN);
