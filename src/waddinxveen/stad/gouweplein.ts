// Het Gouweplein: De Kroon, het blok met de kantelen, het plein zelf, de winkelstraten en de daktuinen.
import { MAT, type Bouwer } from '../../stad/bouwer';
import { dekroon, kantelenblok, plantenbak } from './kroon';
import { dektuin } from './dektuin';
import { erker, wandkleed, type Wand } from './winkelstraat';

/** De drie ronde bakken met een boom op het grote plein. */
export const BAKKEN: [x: number, y: number, r: number][] = [[-355.5, -65.6, 3.05], [-360.4, -71.8, 3.0], [-349.7, -71.7, 3.05]];

type XY = [number, number];
const tussen = (l: XY[], y: number): XY => { for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]]; if (y <= Math.max(a[1], b[1]) + 1e-6 && y >= Math.min(a[1], b[1]) - 1e-6) return [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y]; } return l[0]; };
/** De gebogen wand langs de westelijke winkelstraat, en waar het volgende stuk begint: dezelfde grenzen als in tools/waddinxveen/gouweplein.py. */
const BOOG: XY[] = [[-408.7, -66.8], [-406.6, -80], [-404.6, -100], [-402.9, -120], [-401.5, -150], [-401, -180], [-401.6, -205], [-404.4, -258]], GRENS = [-66.8, -76, -87, -99, -110, -124, -135, -148, -159, -172, -183, -196, -208, -221, -233, -246, -258];
const OOST: XY[] = [[-338.7, -73.6], [-336.7, -100], [-334.2, -130], [-332.2, -150], [-331, -171.4]], OGRENS = [-73.6, -86, -98, -110, -120, -129.5, -148, -160, -171.4];

const LIJST: Wand[] = [
  // het noordfront van het middenblok, aan het grote plein, van oost naar west
  { a: [-344, -88.6], b: [-353.6, -88.6], hoog: 13.7, balkons: 1 }, { a: [-353.6, -88.4], b: [-370.2, -88.4], hoog: 25.3, laag: 8, balkons: 3 }, { a: [-370.2, -90.4], b: [-383.6, -90.4], hoog: 13.4, balkons: 2 }, { a: [-383.6, -89.5], b: [-395.5, -89.5], hoog: 15, laag: 5 },
  // de oostkant van de westelijke winkelstraat, van noord naar zuid
  { a: [-395.5, -89.5], b: [-395.5, -103.2], hoog: 15, laag: 5 }, { a: [-393.6, -106.4], b: [-392.3, -130], hoog: 13.4, balkons: 3 }, { a: [-392.3, -130], b: [-391.2, -147.2], hoog: 13.4, balkons: 2 }, { a: [-390.8, -154.6], b: [-390.4, -170], hoog: 13.4, balkons: 2 }, { a: [-390.4, -170], b: [-390.4, -195.4], hoog: 13.4, balkons: 3 }, { a: [-390.4, -195.4], b: [-390.6, -206.6], hoog: 15, laag: 5 },
  // het zuidfront
  { a: [-390.6, -206.6], b: [-385.4, -206.2], hoog: 15, laag: 5 }, { a: [-385.4, -206.2], b: [-357.6, -203.4], hoog: 13.4, balkons: 4 }, { a: [-357.6, -203.4], b: [-338.5, -202.3], hoog: 19.2, laag: 6, balkons: 3, rand: null },
  // de westkant van de oostelijke winkelstraat, van zuid naar noord
  { a: [-339.3, -186], b: [-340.2, -154.6], hoog: 13.4, balkons: 4 }, { a: [-340.5, -147.2], b: [-343.4, -106.4], hoog: 13.4, balkons: 5 }, { a: [-343.6, -101.8], b: [-344, -88.6], hoog: 13.7 },
  // en de overkant
  { a: [-339, -41.2], b: [-340, -54.6], hoog: 13.6 }, { a: [-341.4, -54.6], b: [-339.4, -73.6], hoog: 20.9, laag: 7, balkons: 2 }, { a: [-331, -171.4], b: [-330, -188], hoog: 13.6, balkons: 1 }, { a: [-330, -188], b: [-299.8, -191.6], hoog: 13.6, balkons: 4 }, { a: [-299.7, -194], b: [-289.5, -194.8], hoog: 13.9, balkons: 1 },
  // de noordkant, langs de brede straat
  { a: [-285, -47.4], b: [-316.6, -43.8], hoog: 13.7, balkons: 4 }, { a: [-325, -42.4], b: [-339, -41.2], hoog: 13.6, balkons: 1 }, { a: [-409.3, -57.4], b: [-409.3, -41], hoog: 20, laag: 6, balkons: 2, rand: null }, { a: [-409.3, -41], b: [-434.5, -41], hoog: 20, laag: 6, balkons: 3, rand: null }, { a: [-436.2, -41], b: [-458.5, -42], hoog: 10.7 },
];

export function gouweplein(k: Bouwer, los: Bouwer) {
  dekroon(k, los); kantelenblok(k, los); for (const [x, y, r] of BAKKEN) plantenbak(k, x, y, r); LIJST.forEach((w, i) => wandkleed(k, los, w, i + 1));
  GRENS.slice(1).forEach((z, i) => { const n = GRENS[i], hoog = 13.6 + (((i * 7) % 5) - 2) * 0.11; wandkleed(k, los, { a: tussen(BOOG, z), b: tussen(BOOG, n), hoog, balkons: i % 3 === 1 ? 1 : 0 }, 60 + i); });
  OGRENS.slice(1).forEach((z, i) => { const n = OGRENS[i], hoog = 10.7 + (((i * 7) % 5) - 2) * 0.11; wandkleed(k, los, { a: tussen(OOST, n), b: tussen(OOST, z), hoog, balkons: i % 2 ? 1 : 0 }, 90 + i); });
  for (const [z, n] of [[-107, -99.8], [-129, -124.8], [-146.6, -140], [-176.4, -172.6], [-194.6, -184.6], [-206.8, -200], [-231.6, -222.4]]) erker(k, los, tussen(BOOG, z), tussen(BOOG, n), 13.3, 3.4);
  // de toren aan het plein heeft langs de dakrand een rij spitse punten
  for (const [y, s] of [[-88.4, 1], [-104.2, -1]]) for (let i = 0; i < 8; i++) { const x = -370 + i * 2.3, z = -y; k.zet().verf([214, 216, 214], MAT.steen); const t: [number, number, number] = [x, 26.7, z + s * 0.1], v = [[x - 0.55, 25.3, z - s * 0.12], [x + 0.55, 25.3, z - s * 0.12], [x + 0.3, 25.3, z + s * 0.55], [x - 0.3, 25.3, z + s * 0.55]] as [number, number, number][]; for (let j = 0; j < 4; j++) k.drie(v[j], v[(j + 1) % 4], t).drie(v[(j + 1) % 4], v[j], t); }
  dektuin(k, los); k.zet(); los.zet();
}
