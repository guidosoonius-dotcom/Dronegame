// Zit je in de Sint-Janskerk en is er geen open deur in beeld, dan blijft de hele stad weg. Alles op deze laag blijft wel: de kerk zelf, de mensen, je toestel, de lichtjes en de lijn. Laag 0 is alles.
import type { Podium } from './levend';

export const LAAG = 2;
/** Hetzelfde podium voor wie zowel buiten als binnen kan staan: hun shaders kennen dan ook het licht van binnen, en ze blijven als de stad verdwijnt. */
export const overal = (p: Podium): Podium => ({ gl: p.gl, cam: p.cam, wereld: p.wereld, u: p.u, spiegelt: p.spiegelt, straal: p.straal, mat: (s, e = {}) => p.mat(s, { ...e, defines: { ...e.defines, BINNEN: 1 } }), zet: (o, orde) => { const x = p.zet(o, orde); x.layers.enable(LAAG); return x; } });
