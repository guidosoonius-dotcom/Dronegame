// De huizen van Delft: dezelfde bouwstijlen als in Gouda, met meer bruinrode baksteen en witte lijsten, minder kleurig pleister en zonder de rood-witte luiken van Gouda.
import { MUUR, STIJLEN, type Bouwstijl } from '../../stad/stijlen';
import type { Kleur } from '../../stad/bouwer';
export * from '../../stad/stijlen';

const STEEN: Kleur[] = [ // tot 11 kale baksteen, tot 16 geverfde steen, daarna pleister: dezelfde vakken als in Gouda
  [146, 86, 66], [128, 88, 70], [112, 80, 66], [94, 72, 64], [158, 104, 82], [168, 120, 94], [176, 146, 108], [170, 144, 116], [146, 122, 106], [112, 76, 68], [156, 94, 66],
  [232, 228, 218], [150, 154, 150], [86, 88, 90], [206, 204, 196], [222, 212, 188],
  [232, 228, 218], [220, 208, 182], [204, 188, 154], [186, 190, 176], [190, 194, 192], [212, 194, 178], [208, 206, 198], [174, 174, 170], [194, 174, 146], [124, 130, 126], [216, 206, 174], [178, 128, 102],
];
STEEN.forEach((k, i) => { MUUR[i] = k; }); // de lijst zelf, want kiesStijlen en gevels.ts lezen dezelfde
export const muurGlsl = `const vec3 MUUR[${MUUR.length}]=vec3[${MUUR.length}](${MUUR.map(k => `vec3(${k.map(v => ((v / 255) ** 2.2).toFixed(4)).join()})`).join()});\n`;
const ANDERS: Record<string, Partial<Bouwstijl>> = {
  renaissance: { muur: [0, 1, 10, 2], luik: [3, 0, 3], band: [1, 0, 0] }, ijsselsteen: { muur: [1, 8, 2, 4], luik: [3, 0, 1] }, hals: { muur: [1, 2, 9, 0, 3] }, klok: { muur: [1, 2, 11, 0, 3, 11] }, patricier: { muur: [2, 1, 9, 3, 0] },
  buitenluik: { muur: [11, 1, 2, 15, 0] }, empire: { muur: [16, 1, 22, 2, 17, 0] }, donker: { muur: [13, 3, 2, 9] }, eclectisch: { muur: [1, 16, 0, 22, 2, 17], band: [3, 2, 2] }, neorenaissance: { muur: [0, 10, 9, 1] }, jugendstil: { muur: [6, 7, 10, 11] }, wederopbouw: { muur: [8, 5, 1, 2, 7] }, 'nieuw oud': { muur: [1, 4, 0, 2, 14, 7] },
};
for (const s of STIJLEN) Object.assign(s, ANDERS[s.naam] ?? {});
