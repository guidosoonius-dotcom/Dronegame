// De bouwstoffen van 1450. Riet, leem, platte tegels, aarde en planken zijn nieuw (tools/gouda1450/stof.py); de rest deelt het met het Gouda van nu. Er is één dag, dus geen winter.
import handvorm from '../../beeld/data/stof_handvorm.webp?url';
import zandsteen from '../../beeld/data/stof_zandsteen.webp?url';
import lei from '../../beeld/data/stof_lei.webp?url';
import gras from '../../beeld/data/stof_gras.webp?url';
import schors from '../../beeld/data/stof_schors.webp?url';
import blad from '../../beeld/data/stof_blad.webp?url';
import luchtGoud from '../../beeld/data/lucht_goud.webp?url';
import luchtSchemer from '../../beeld/data/lucht_schemer.webp?url';
import takBlad from '../../beeld/data/tak_blad.webp?url';
import riet from './data/stof_riet.webp?url';
import leem from './data/stof_leem.webp?url';
import tegel from './data/stof_tegel.webp?url';
import aarde from './data/stof_aarde.webp?url';
import planken from './data/stof_planken.webp?url';
import hoogte from './data/hoogte.webp?url';
import type * as gewoon from '../../beeld/stoffen';

/** Riet, handvormsteen, leem, zandsteen, lei, platte tegel, aarde, gras, schors, planken, blad: dezelfde volgorde als in tools/gouda1450/stof.py. */
export const LIJST: typeof gewoon.LIJST = [
  [riet, 1.8, 1.8, 0.05], [handvorm, 1.1, 1.12, 0.012], [leem, 3, 3, 0.012], [zandsteen, 3.5, 3.3, 0.02], [lei, 1.7, 2, 0.022], [tegel, 1.8, 1.8, 0.03],
  [aarde, 2.3, 2.3, 0.05], [gras, 2.1, 2.1, 0.03], [schors, 0.9, 0.9, 0.035], [planken, 2.2, 2.2, 0.014], [blad, 1.7, 1.7, 0.012],
];
export const HOOGTE = hoogte, SCHEMER = luchtSchemer;
export const STIJLEN: typeof gewoon.STIJLEN = { goud: { lucht: luchtGoud, tak: takBlad } };
export const heeft = (s: 'goud' | 'pijpaarde') => s === 'goud';
