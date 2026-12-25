// Buiten de kaart loopt de A9 rechtdoor. Daar staan geen huizen op.
import { bouwRand as gewoon } from '../../beeld/rand';
import { VERWEG } from '../stad/terrein';

const langsDeWeg = (x: number, z: number, lang: number) => VERWEG.every(v => { const rx = x - v.x, ry = -z - v.y, t = rx * v.dx + ry * v.dy; return t < -60 || Math.abs(rx * v.dy - ry * v.dx) > 52 + lang * 0.5; });
export const bouwRand = (mat: Parameters<typeof gewoon>[0]) => gewoon(mat, langsDeWeg, []);
