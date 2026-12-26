// De extra bouwstijlen van Waddinxveen: zie src/waddinxveen/beeld/shaders/gebouw.ts.
import { VERF as gewoon } from '../../stad/icoon';
export type { Icoon } from '../../stad/icoon';

/** 19 tot en met 26 zijn de soorten uit tools/waddinxveen/bak.py: galerijflat, appartementen van nu, bedrijfshal, school, kas, en de rode, bruine en witte blokken van het Gouweplein. */
export const VERF = { ...gewoon, flat: 19, blok: 20, hal: 21, school: 22, kas: 23, rood: 24, bruin: 25, wit: 26 } as const;
