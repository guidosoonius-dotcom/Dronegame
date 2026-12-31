// Alle bestanden die 1450 ophaalt voor je het menu ziet: de eigen kaart en stoffen, en de luchten en takken die het met het Gouda van nu deelt.
import { HOOGTE, LIJST, SCHEMER, STIJLEN } from '../beeld/stoffen';

const EIGEN = import.meta.glob<string>('./data/*.{txt,webp}', { query: '?url', import: 'default', eager: true });
export const ALLES: Record<string, string> = { ...EIGEN, ...Object.fromEntries([...LIJST.map(l => l[0]), HOOGTE, SCHEMER, STIJLEN.goud.lucht, STIJLEN.goud.tak].map(url => [url, url])) };

/** Zoveel is het bij elkaar voor je het menu ziet, voor de voortgang. tests/gouda1450/laadscherm.test.ts kijkt of het nog klopt. */
export const SAMEN = { goud: 3952208, pijpaarde: 3952208 };
