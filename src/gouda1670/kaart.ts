// De kaart van Gouda in 1670: van de Gouwe buiten de muur tot voorbij het Doelenpoortje, en van de Dijkspoort tot de Kleiwegspoort. Zelfde nulpunt als het Gouda van nu. Hoort bij tools/gouda1670/bak.py.
export { FIJN } from '../kaart';
export const KAART = { x: -640, y: -560, maat: 1020 };
/** De weilanden en de rivier lopen buiten de kaart door, dus het water is groter dan de kaart. */
export const TEGELS = { huis: 90, ver: 150, water: 1900 };
