// De haltes op de rode lijn: elke route heeft er een, met zijn korte naam. Staan er zes naast elkaar, dan schuiven de letters van een lange naam iets naar elkaar toe.
import { BANEN, KORT, type BaanId } from '../route';

export const halte = (id: BaanId) => (BANEN.length > 5 && KORT[id].length > 8 ? 'lang' : '');
