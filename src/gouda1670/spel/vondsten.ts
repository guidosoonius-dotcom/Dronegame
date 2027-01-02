// De verstopte verhalen van 1670. Bijna alles is echt gebeurd: het teken erachter zegt hoe zeker het is, de bronnen staan in het Bronnenboek. Waar ze staan: src/gouda1670/stad/verstopt.ts.
import type { Vondst } from '../../spel/vondsten';
import { zeg } from '../../taal';
export type { Vondst };

export const ZOEK = zeg('Kijk langs de gevels, in de sluis en vlak onder de daken.', 'Look along the façades, in the sluice and just below the roofs.');
export const VONDSTEN: Vondst[] = [];
export const MAKERS: Vondst[] = [], MAKER = { zoek: '', klaar: '' };
