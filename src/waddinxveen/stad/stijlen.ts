// De huizen van Waddinxveen: dorpshuizen van rond 1900, en vooral veel rijtjes van na de oorlog. In een oude straat verschilt elk huis van de buren; in een nieuwe wijk is een hele rij juist hetzelfde.
import { kiesStijlen as gewoon, maakStijl, MUUR, STIJLEN, type Bouwstijl, type Stijlkeuze } from '../../stad/stijlen';
import type { Gevel, Pand } from '../../stad/gevels';
import type { Kleur } from '../../stad/bouwer';
import daken from './data/daken.json';
export * from '../../stad/stijlen';

const STEEN: Kleur[] = [ // tot 11 kale baksteen, tot 16 geverfde steen, daarna pleister: dezelfde vakken als in Gouda
  [156, 88, 64], [142, 92, 72], [122, 80, 66], [102, 74, 64], [170, 108, 82], [176, 126, 98], [196, 166, 122], [184, 154, 118], [150, 126, 108], [118, 76, 68], [166, 96, 66],
  [236, 233, 225], [150, 154, 150], [86, 88, 90], [208, 206, 198], [224, 214, 190],
  [236, 233, 225], [226, 214, 188], [208, 192, 158], [186, 190, 176], [190, 194, 192], [214, 196, 180], [210, 208, 200], [174, 174, 170], [196, 176, 148], [124, 130, 126], [220, 210, 178], [180, 126, 100],
];
STEEN.forEach((k, i) => { MUUR[i] = k; }); // de lijst zelf, want kiesStijlen en gevels.ts lezen dezelfde
export const muurGlsl = `const vec3 MUUR[${MUUR.length}]=vec3[${MUUR.length}](${MUUR.map(k => `vec3(${k.map(v => ((v / 255) ** 2.2).toFixed(4)).join()})`).join()});\n`;
const ANDERS: Record<string, Partial<Bouwstijl>> = {
  renaissance: { muur: [0, 1, 2], luik: [3, 0], band: [0], top: ['tuit'] }, ijsselsteen: { muur: [1, 8, 2], luik: [3, 0], top: ['tuit'] }, hals: { muur: [1, 2], top: ['tuit'] }, klok: { muur: [1, 11], top: ['tuit'] }, patricier: { muur: [2, 1], top: ['tuit'] },
  buitenluik: { muur: [11, 1, 2, 15] }, empire: { muur: [16, 1, 2, 16] }, donker: { muur: [2, 3, 9], top: ['tuit', 'recht'] }, eclectisch: { muur: [16, 1, 22, 2], band: [2, 0] }, neorenaissance: { muur: [0, 10, 2, 1], top: ['tuit', 'recht'], band: [1, 0, 2] }, ambacht: { muur: [1, 2, 0, 10, 11] }, jugendstil: { muur: [6, 10, 11, 0] },
  dertig: { muur: [2, 1, 0, 3], dak: [0, 1, 0], ruit: [5, 5, 4], kozijn: [0, 1, 0] }, wederopbouw: { muur: [5, 1, 0, 7, 2], dak: [0, 1, 2], ruit: [4], kozijn: [0], rand: [7] }, 'nieuw oud': { muur: [6, 1, 0, 2, 7, 5], dak: [1, 0, 2, 1], vak: [5, 6, 4], boog: [0], ruit: [4], kozijn: [0, 0, 3], rand: [7], band: [0], top: ['recht'], lijst: ['goot', 'plat'] },
};
for (const s of STIJLEN) Object.assign(s, ANDERS[s.naam] ?? {});

const kans = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Vanaf 1945 kiest niet het huis maar de rij: wie uit hetzelfde jaar komt en in dezelfde buurt staat, krijgt dezelfde stijl. */
export function kiesStijlen(gevels: Gevel[], panden: Pand[]): Stijlkeuze[] {
  const uit = gewoon(gevels, panden), waar = new Map<number, [number, number]>(); for (const g of gevels) if (!waar.has(g.nr)) waar.set(g.nr, [g.x, g.y]);
  const metDak = (s: Stijlkeuze, nr: number): Stijlkeuze => { const c = -s.code - 1; return { ...s, code: -(c - ((c >> 5) & 3) * 32 + Number(daken[nr] ?? 1) * 32 + 1) }; }; // de kleur van het dak komt van de luchtfoto
  return uit.map((s, nr) => { const { jaar } = panden[nr]; if (jaar < 1945) return metDak(s, nr); const [x, y] = waar.get(nr) ?? [0, 0], zaad = jaar * 7 + Math.floor((x + 800) / 170) * 31 + Math.floor((y + 800) / 170) * 57, past = STIJLEN.filter(t => jaar >= t.van && jaar <= t.tot && t.van >= 1940); return metDak(maakStijl(past[Math.floor(kans(zaad, 1) * past.length)], n => kans(zaad, n + 3)), nr); });
}
