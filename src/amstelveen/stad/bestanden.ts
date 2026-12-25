// Alle bestanden die Amstelveen ophaalt: de eigen kaart, en de stoffen, luchten en modellen die het met Gouda deelt. Wat hier nergens te zien is, blijft weg (beeld/platen.ts en beeld/gevelstof.ts).
const EIGEN = import.meta.glob<string>('./data/*.{txt,webp}', { query: '?url', import: 'default', eager: true }), SAMEN_MET_GOUDA = import.meta.glob<string>(['../../beeld/data/*.webp', '!../../beeld/data/{platen,stof_handvorm,stof_lei}.webp', '../../stad/data/modellen.txt'], { query: '?url', import: 'default', eager: true });
export const ALLES = { ...EIGEN, ...SAMEN_MET_GOUDA };

/** Zoveel is het bij elkaar voor je het menu ziet, voor de voortgang. tests/amstelveen/laadscherm.test.ts kijkt of het nog klopt. */
export const SAMEN = { goud: 3411148, pijpaarde: 3417952 };
