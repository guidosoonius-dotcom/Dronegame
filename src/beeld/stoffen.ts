// Welke bouwstoffen, luchten en takken een stad gebruikt. src/beeld/stof.ts legt ze op de grafische chip.
import blad from './data/stof_blad.webp?url';
import baksteen from './data/stof_baksteen.webp?url';
import dakpan from './data/stof_dakpan.webp?url';
import gras from './data/stof_gras.webp?url';
import handvorm from './data/stof_handvorm.webp?url';
import hoogte from './data/hoogte.webp?url';
import klinker from './data/stof_klinker.webp?url';
import lei from './data/stof_lei.webp?url';
import luchtGoud from './data/lucht_goud.webp?url';
import luchtSchemer from './data/lucht_schemer.webp?url';
import luchtWinter from './data/lucht_winter.webp?url';
import pleister from './data/stof_pleister.webp?url';
import schors from './data/stof_schors.webp?url';
import sneeuw from './data/stof_sneeuw.webp?url';
import takBlad from './data/tak_blad.webp?url';
import takKaal from './data/tak_kaal.webp?url';
import zandsteen from './data/stof_zandsteen.webp?url';
import type { Stijl } from './sfeer';

/** Per stof het beeld, hoe breed en hoog het in meters is, en hoe diep het reliëf. De volgorde hoort bij VOLGORDE in tools/stad/stof.py en bij de nummers in de shaders: baksteen, handvorm, pleister, zandsteen, lei, dakpan, klinker, gras, schors, sneeuw, blad. */
export const LIJST: [url: string, breed: number, hoog: number, diep: number][] = [
  [baksteen, 2.5, 2.5, 0.013], [handvorm, 1.1, 1.12, 0.012], [pleister, 3.2, 3.2, 0.004], [zandsteen, 3.5, 3.3, 0.02], [lei, 1.7, 2, 0.022], [dakpan, 1.1, 1.16, 0.07],
  [klinker, 0.84, 0.84, 0.010], [gras, 2.1, 2.1, 0.03], [schors, 0.9, 0.9, 0.035], [sneeuw, 2.9, 2.9, 0.07], [blad, 1.7, 1.7, 0.012],
];
export const HOOGTE = hoogte, SCHEMER = luchtSchemer;
/** Wat bij één stijl hoort: een lucht, een vel met takken, en 's winters ook de sneeuw. Een stad zonder winter heeft alleen het gouden uur. */
export const STIJLEN: { goud: { lucht: string; tak: string }; pijpaarde?: { lucht: string; tak: string; sneeuw: string } } = { goud: { lucht: luchtGoud, tak: takBlad }, pijpaarde: { lucht: luchtWinter, tak: takKaal, sneeuw } };
export const heeft = (s: Stijl) => !!STIJLEN[s];
