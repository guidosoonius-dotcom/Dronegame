// De bouwstoffen en de lucht van 1670 (tools/gouda1670/lucht.py). Ten opzichte van 1450 ligt er glad pleister in plaats van leem, zijn de daken van golvende pannen en komen er klinkers bij (reliëf: tools/gouda1670/stof.py). Er is één dag, dus geen winter.
import handvorm from '../../beeld/data/stof_handvorm.webp?url';
import pleister from '../../beeld/data/stof_pleister.webp?url';
import zandsteen from '../../beeld/data/stof_zandsteen.webp?url';
import lei from '../../beeld/data/stof_lei.webp?url';
import dakpan from '../../beeld/data/stof_dakpan.webp?url';
import klinker from '../../beeld/data/stof_klinker.webp?url';
import gras from '../../beeld/data/stof_gras.webp?url';
import schors from '../../beeld/data/stof_schors.webp?url';
import blad from '../../beeld/data/stof_blad.webp?url';
import takBlad from '../../beeld/data/tak_blad.webp?url';
import riet from '../../gouda1450/beeld/data/stof_riet.webp?url';
import aarde from '../../gouda1450/beeld/data/stof_aarde.webp?url';
import planken from '../../gouda1450/beeld/data/stof_planken.webp?url';
import hoogte from './data/hoogte.webp?url';
import luchtDag from './data/lucht_dag.webp?url';
import leeg from './data/leeg.webp?url';
import type * as gewoon from '../../beeld/stoffen';

/** Stro, handvormsteen, pleister, natuursteen, lei, golfpan, aarde, gras, schors, planken, blad, klinkers. De eerste elf staan op dezelfde plek als in 1450, zodat de shaders van toen blijven kloppen. */
export const LIJST: typeof gewoon.LIJST = [
  [riet, 1.8, 1.8, 0.05], [handvorm, 1.1, 1.12, 0.012], [pleister, 3.2, 3.2, 0.006], [zandsteen, 3.5, 3.3, 0.02], [lei, 1.7, 2, 0.022], [dakpan, 1.1, 1.16, 0.07],
  [aarde, 2.3, 2.3, 0.05], [gras, 2.1, 2.1, 0.03], [schors, 0.9, 0.9, 0.035], [planken, 2.2, 2.2, 0.014], [blad, 1.7, 1.7, 0.012], [klinker, 0.84, 0.84, 0.010],
];
export const HOOGTE = hoogte, SCHEMER = leeg; // schemer wordt het niet
export const STIJLEN: typeof gewoon.STIJLEN = { goud: { lucht: luchtDag, tak: takBlad } };
export const heeft = (s: 'goud' | 'pijpaarde') => s === 'goud';
