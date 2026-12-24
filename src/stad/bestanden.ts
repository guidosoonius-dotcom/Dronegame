// Alle bestanden die het spel ophaalt. Elke stad heeft zijn eigen lijst.
export const ALLES = import.meta.glob<string>(['./data/*.{txt,webp}', '../beeld/data/*.webp'], { query: '?url', import: 'default', eager: true });

/** Zoveel is het bij elkaar voor je het menu ziet, voor de voortgang. tests/laadscherm.test.ts kijkt of het nog klopt. */
export const SAMEN = { goud: 5104310, pijpaarde: 5111114 };
