// Alle bestanden die 1670 ophaalt voor je het menu ziet: de eigen kaart, de stoffen en dieren die het met 1450 deelt, en de luchten en takken van het Gouda van nu.
import { HOOGTE, LIJST, SCHEMER, STIJLEN } from '../beeld/stoffen';
import modellen from '../../gouda1450/stad/data/modellen.txt?url';

const EIGEN = import.meta.glob<string>('./data/*.{txt,webp}', { query: '?url', import: 'default', eager: true });
export const ALLES: Record<string, string> = { ...EIGEN, ...Object.fromEntries([...LIJST.map(l => l[0]), HOOGTE, SCHEMER, STIJLEN.goud.lucht, STIJLEN.goud.tak, modellen].map(url => [url, url])) };

/** Zoveel is het bij elkaar voor je het menu ziet, voor de voortgang. tests/gouda1670/laadscherm.test.ts kijkt of het nog klopt. */
export const SAMEN = { goud: 3952208, pijpaarde: 3952208 };
