// De extra bouwstijlen van Delft voor stadspanden die blijven staan: zie src/delft/beeld/shaders/gebouw.ts.
import { VERF as gewoon } from '../../stad/icoon';
export type { Icoon } from '../../stad/icoon';

/** 19 is het cortenstaal van het studentenhuis; 20 tot en met 24 zijn de soorten uit tools/delft/bak.py: glas, baksteen in blokken, beton, universiteit en hal. */
export const VERF = { ...gewoon, corten: 19, glas: 20, blok: 21, beton: 22, school: 23, hal: 24 } as const;
