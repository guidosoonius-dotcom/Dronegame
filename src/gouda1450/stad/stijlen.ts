// Hoe de muren van 1450 er in het water en in een plas uitzien. De nummers staan in ZIE (hout.ts).
import type { Kleur } from '../../stad/bouwer';
export const MUUR: Kleur[] = [[128, 104, 80], [84, 68, 56], [168, 96, 70], [196, 176, 140], [226, 218, 200], [176, 98, 70], [150, 130, 94], [104, 110, 122], [198, 164, 116]];
export const muurGlsl = `const vec3 MUUR[32]=vec3[32](${Array.from({ length: 32 }, (_, i) => `vec3(${MUUR[i % MUUR.length].map(v => ((v / 255) ** 2.2).toFixed(4)).join()})`).join()});\n`;
