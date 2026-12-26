// Alle bestanden die Waddinxveen ophaalt: de eigen kaart, en de stoffen, luchten en modellen die het met Gouda deelt.
const EIGEN = import.meta.glob<string>('./data/*.{txt,webp}', { query: '?url', import: 'default', eager: true }), SAMEN_MET_GOUDA = import.meta.glob<string>(['../../beeld/data/*.webp', '../../stad/data/modellen.txt'], { query: '?url', import: 'default', eager: true });
export const ALLES = { ...EIGEN, ...SAMEN_MET_GOUDA };

/** Zoveel is het bij elkaar voor je het menu ziet, voor de voortgang. tests/waddinxveen/laadscherm.test.ts kijkt of het nog klopt. */
export const SAMEN = { goud: 6000000, pijpaarde: 6000000 };
