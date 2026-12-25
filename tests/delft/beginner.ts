// Dezelfde nagebootste vliegers als in Gouda, nu door Delft.
import { BANEN } from '../../src/delft/route';
import { maakVlieger } from '../vlieger';
import { delft } from './hulp';

export { AARD } from '../vlieger';
export const vlieg = maakVlieger(delft, BANEN);
