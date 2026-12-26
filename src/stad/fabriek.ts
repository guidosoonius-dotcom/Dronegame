// De Chocoladefabriek van buiten: de voorgevel naar de foto's (de maten in meters vanaf de noordhoek), de andere gevels in dezelfde trant, het dak naar de luchtfoto, en het dakterras met de witte balken.
// De fabriek is van 1972 en sinds 2014 een bibliotheek. Het glas zelf zit in src/stad/biebwerk.ts: daar kijk je echt doorheen.
import { BLOK, DEUREN, HEK, huis, kaart, KERN, PERGOLA, POORT, RUIT, spant, STROOK, TERRAS, vakraam } from './bieb';
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { opGevel, type P } from './gevelhulp';
import { tekst } from './letters';

export const STEEN: Kleur = [124, 102, 84], KOZIJN: Kleur = [46, 54, 64], BETON: Kleur = [206, 202, 192], ZINK: Kleur = [150, 154, 156], GRIND: Kleur = [134, 130, 122], RIBBEN: Kleur = [54, 60, 68];
/** Tot hier is de dagkant van baksteen; verder naar binnen is hij wit (src/stad/biebwerk.ts). */
export const KOZ = -0.18;
/** Een raam in een gevel: van en tot langs de gevel, hoogtes, waar de stijlen en de dwarsregel zitten, en of er geen glas in zit. */
export interface Raam { x0: number; x1: number; y0: number; y1: number; stijl?: number[]; dwars?: number[]; half?: number[]; open?: boolean }
interface Gevel { a: [number, number]; b: [number, number]; y0: number; y1: number; ramen: Raam[]; steen?: Kleur }

const vak = (i: number) => { const [v0, v1] = vakraam(i); return { x0: BLOK.v1 - v1, x1: BLOK.v1 - v0 }; };
/** De ramen op de verdiepingen: links twee kleine ruitjes onder een grote, rechts een brede ruit; het derde vak heeft drie gelijke. */
const boven = (i: number, l: 1 | 2): Raam => { const [y0, y1] = RUIT[l], v = vak(i), d = y0 + (y1 - y0) * (l === 1 ? 0.56 : 0.65), w = v.x1 - v.x0; return { ...v, y0, y1, dwars: [d], ...(i === 2 ? { stijl: [w / 3, (w * 2) / 3] } : { stijl: [w * 0.5], half: [w * 0.27] }) }; };
const VOOR: Raam[] = [
  ...[0, 1, 2].flatMap(i => [boven(i, 1), boven(i, 2)]), { x0: 1.57, x1: BLOK.v1 - POORT.v1, y0: 0.08, y1: 3.7, stijl: [1.86], dwars: [2.75] }, { x0: BLOK.v1 - POORT.v1, x1: BLOK.v1 - POORT.v0, y0: 0, y1: POORT.hoog, open: true }, { x0: BLOK.v1 - POORT.v0, x1: 13, y0: 0.08, y1: 3.7, stijl: [1.9], dwars: [2.75] },
  { x0: 14.6, x1: 19.05, y0: 0.08, y1: 11.9, stijl: [1.48, 2.96], dwars: [1.6, 3.1, 4.6, 6.1, 7.6, 9.1, 10.5] },
  ...[5, 6, 7, 9].flatMap((i): Raam[] => [boven(i, 1), boven(i, 2), { ...vak(i), y0: 0.1, y1: 3.5, stijl: [1.05, 3.1], dwars: [2.6] }]), { ...vak(8), y0: 4.5, y1: RUIT[1][1], stijl: [1.05, 2.1, 3.1], dwars: [6.7] }, { ...vak(8), y0: 8.95, y1: RUIT[2][1], stijl: [1.05, 2.1, 3.1], dwars: [11.1] }, { ...vak(8), y0: 0.1, y1: 3.5, stijl: [1.05, 3.1], dwars: [2.6] },
];
const reeks = (n: number, van: number, stap: number, b: number, y0: number, y1: number, dwars: number): Raam[] => Array.from({ length: n }, (_, i): Raam => ({ x0: van + i * stap, x1: van + i * stap + b, y0, y1, stijl: [b / 2], dwars: [dwars] }));
const { u1: UO, v1: VN, west: UW } = STROOK;
/** Elke gevel loopt van a naar b met de buitenkant rechts. */
export const GEVELS: Gevel[] = [
  { a: [0, BLOK.v1], b: [0, BLOK.v0], y0: 0, y1: BLOK.rand, ramen: VOOR },
  { a: [UW, VN], b: [UW, BLOK.v1], y0: 0, y1: STROOK.rand, ramen: [{ x0: 1.13, x1: 5.13, y0: 5.38, y1: 7.33, stijl: [2.06], dwars: [6.7], half: [1.05] }, { x0: 0.72, x1: 6.1, y0: 0.1, y1: 3.6, stijl: [2.75], dwars: [2.35] }] },
  { a: [UO, VN], b: [UW, VN], y0: 0, y1: STROOK.rand, ramen: [...reeks(2, 5.1, 7.4, 3.9, 5.4, 8.0, 7.1), { x0: 17.5, x1: 21.2, y0: 5.4, y1: 8.0, stijl: [1.85], dwars: [7.1] }] },
  { a: [UO, 0], b: [UO, VN], y0: 0, y1: STROOK.rand, ramen: [...reeks(12, 5.05, 4.7, 4.1, 5.4, 8.13, 6.95), ...reeks(12, 5.05, 4.7, 4.1, 0.9, 3.5, 2.6)] },
  { a: [-4.92, 0], b: [UO, 0], y0: 0, y1: STROOK.rand, ramen: [...reeks(5, 6.2, 4.4, 3.6, 5.4, 8.0, 7.0), ...reeks(3, 11.6, 4.1, 3.6, 0.1, 2.5, 2.1)] },
  { a: [-4.92, 10], b: [-4.92, 0], y0: 0, y1: STROOK.rand, ramen: [], steen: [182, 170, 150] },
  { a: [0, 10], b: [-4.92, 10], y0: 0, y1: STROOK.rand, ramen: [{ x0: 0.3, x1: 4.5, y0: 5.5, y1: 7.6, stijl: [1.05, 2.1, 3.15], dwars: [7] }, { x0: 0.25, x1: 4.6, y0: 0.1, y1: 3.4, stijl: [1.45, 2.9], dwars: [2.5] }] },
  { a: [BLOK.u1, BLOK.v0], b: [BLOK.u1, BLOK.v1], y0: STROOK.dak, y1: BLOK.rand, ramen: reeks(11, 0.55, 4.7, 4.1, 9.79, 12.04, 11.2) },
  { a: [0, BLOK.v0], b: [BLOK.u1, BLOK.v0], y0: STROOK.dak, y1: BLOK.rand, ramen: [] },
  { a: [BLOK.u1, BLOK.v1], b: [0, BLOK.v1], y0: STROOK.dak, y1: BLOK.rand, ramen: [{ x0: BLOK.u1 - DEUREN.u1, x1: BLOK.u1 - DEUREN.u0, y0: STROOK.dak, y1: DEUREN.hoog, open: true }, { x0: 2.2, x1: 6.3, y0: 9.79, y1: 12.04, stijl: [2.05], dwars: [11.2] }] },
];
/** Alle ruiten als [u, v] van en tot, met de hoogtes; het glas ligt een eindje naar binnen. `echt`: daarachter ligt de bibliotheek, anders een kamer die er niet is. */
export const RUITEN = GEVELS.flatMap(g => { const l = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]), t = [(g.b[0] - g.a[0]) / l, (g.b[1] - g.a[1]) / l], op = (x: number): [number, number] => [g.a[0] + t[0] * x - t[1] * 0.16, g.a[1] + t[1] * x + t[0] * 0.16]; return g.ramen.filter(r => !r.open).map(r => { const a = op(r.x0), b = op(r.x1), v = (a[1] + b[1]) / 2, u = (a[0] + b[0]) / 2; return { a, b, y0: r.y0, y1: r.y1, echt: u > -0.4 && (r.y1 > 10 && r.y0 > 8 ? v > 26.4 : r.y0 > 4 || v > KERN.v0) }; }); });

/** Een vlak met rechthoekige gaten op diepte z; `binnen`: gezien van de andere kant. */
export function gatvlak(k: Bouwer, x0: number, x1: number, y0: number, y1: number, ramen: Raam[], z = 0, binnen = false) {
  const X = [...new Set([x0, x1, ...ramen.flatMap(r => [r.x0, r.x1]).filter(x => x > x0 && x < x1)])].sort((a, b) => a - b), vlak = (a: number, b: number, c: number, d: number) => { if (binnen) k.vlak([b, c, z], [a, c, z], [a, d, z], [b, d, z]); else k.vlak([a, c, z], [b, c, z], [b, d, z], [a, d, z]); };
  for (let i = 1; i < X.length; i++) { const [a, b] = [X[i - 1], X[i]]; let y = y0; for (const r of ramen.filter(r => r.x0 < a + 1e-6 && r.x1 > b - 1e-6 && r.y1 > y0 && r.y0 < y1).sort((p, q) => p.y0 - q.y0)) { if (r.y0 > y) vlak(a, b, y, r.y0); y = Math.max(y, r.y1); } if (y < y1) vlak(a, b, y, y1); }
}
/** Een muur met rechthoekige gaten, met de dagkanten erbij. Plaatselijk: x langs de gevel, z naar buiten. */
function muur(k: Bouwer, w: number, y0: number, y1: number, ramen: Raam[], steen: Kleur) {
  k.verf(steen, MAT.baksteen); gatvlak(k, 0, w, y0, y1, ramen);
  for (const r of ramen) dagkant(k, r, 0, KOZ);
}
/** De zijkanten van een gat in een muur, van diepte z0 tot z1. */
export function dagkant(k: Bouwer, { x0, x1, y0: a, y1: b }: Raam, z0: number, z1: number) { k.vlak([x0, a, z0], [x0, b, z0], [x0, b, z1], [x0, a, z1]).vlak([x1, a, z1], [x1, b, z1], [x1, b, z0], [x1, a, z0]).vlak([x0, b, z0], [x1, b, z0], [x1, b, z1], [x0, b, z1]).vlak([x0, a, z1], [x1, a, z1], [x1, a, z0], [x0, a, z0]); }
/** Donkere kozijnen, met stijlen, een dwarsregel, en in de onderste ruit links soms nog een stijl. */
function kozijn(k: Bouwer, r: Raam, z = -0.1, p = 0.07) {
  const { x0, x1, y0, y1 } = r, d = z - 0.1; k.verf(KOZIJN); k.blok(x0, y0, d, x0 + p, y1, z, 'albo').blok(x1 - p, y0, d, x1, y1, z, 'arbo').blok(x0, y1 - p, d, x1, y1, z, 'ablr'); if (!r.open) k.blok(x0, y0, d, x1, y0 + p, z, 'aolr'); else return;
  for (const s of r.stijl ?? []) k.blok(x0 + s - 0.035, y0, d, x0 + s + 0.035, y1, z, 'abo'); for (const y of r.dwars ?? []) k.blok(x0, y - 0.035, d, x1, y + 0.035, z, 'alr'); for (const s of r.half ?? []) k.blok(x0 + s - 0.045, y0, d, x0 + s + 0.045, r.dwars![0], z - 0.01, 'abo');
}
/** Een hek van gegalvaniseerd staal op een dakrand of terras: staanders, spijlen en een ronde leuning. Plaatselijk langs x. */
export function dakhek(k: Bouwer, a: [number, number], b: [number, number], y: number, h: number, kleur: Kleur = ZINK, stap = 0.14) {
  const w = opGevel(k, kaart(...a), kaart(...b)), n = Math.max(1, Math.round(w / 1.6)); k.verf(kleur, MAT.glans); for (let i = 0; i <= n; i++) { const x = (i / n) * w; k.blok(x - 0.025, y, -0.03, x + 0.025, y + h, 0.03, 'bo'); }
  k.staaf([0, y + h, 0], [w, y + h, 0], 0.03, 6).blok(0, y + 0.1, -0.012, w, y + 0.14, 0.012, 'lr'); for (let x = stap / 2; x < w; x += stap) k.vlak([x - 0.009, y + 0.12, 0], [x + 0.009, y + 0.12, 0], [x + 0.009, y + h, 0], [x - 0.009, y + h, 0]);
}

/** Leo Vroman, dichter en geboren Gouwenaar, kijkt met zijn hoofd in zijn handen over de stad uit. Een eigen, eenvoudige tekening in zwart staaldraad: x naar rechts en y omhoog, in meters. */
const PORTRET: [number, number][][] = [
  [[0.64, 2.3], [0.79, 2], [0.8, 1.66], [0.69, 1.32], [0.45, 1.03], [0.12, 0.9], [-0.22, 0.95], [-0.5, 1.15], [-0.66, 1.46], [-0.72, 1.8]], [[-0.74, 1.98], [-0.78, 2.16], [-0.68, 2.2], [-0.72, 2.4], [-0.56, 2.42], [-0.52, 2.62], [-0.36, 2.6], [-0.26, 2.78], [-0.08, 2.72], [0.06, 2.84], [0.2, 2.74], [0.38, 2.78], [0.44, 2.62], [0.6, 2.58], [0.6, 2.42], [0.72, 2.32]], [[-0.44, 2.36], [-0.22, 2.47], [0.02, 2.5], [0.28, 2.45]],
  [[-0.48, 2.06], [-0.3, 2.17], [-0.08, 2.09]], [[0.18, 2.08], [0.38, 2.16], [0.56, 2.05]], [[-0.4, 1.9], [-0.27, 1.98], [-0.12, 1.9], [-0.27, 1.85], [-0.4, 1.9]], [[0.24, 1.9], [0.37, 1.97], [0.51, 1.89], [0.37, 1.84], [0.24, 1.9]], [[-0.29, 1.93], [-0.24, 1.89]], [[0.35, 1.92], [0.4, 1.88]], [[0.05, 1.98], [0.09, 1.76], [0.2, 1.58], [0.1, 1.5], [-0.03, 1.54]],
  [[-0.3, 1.34], [-0.12, 1.22], [0.12, 1.17], [0.32, 1.22], [0.46, 1.36]], [[-0.02, 1.09], [0.12, 1.05], [0.25, 1.09]], [[-0.4, 1.52], [-0.45, 1.38], [-0.37, 1.26]], [[0.56, 1.52], [0.6, 1.38], [0.53, 1.27]],
  [[-1.42, 0], [-1.2, 0.5], [-1.03, 0.98], [-1.05, 1.36], [-0.95, 1.72], [-0.8, 1.9], [-0.73, 1.78], [-0.82, 1.55]], [[-0.98, 0], [-0.84, 0.5], [-0.66, 0.92], [-0.62, 1.16]], [[-0.95, 1.4], [-0.82, 1.55], [-0.72, 1.44], [-0.8, 1.26]], [[-0.9, 1.14], [-0.76, 1.27], [-0.65, 1.2]], [[1.46, 0], [1.26, 0.48], [1.07, 0.95], [1.1, 1.3], [1, 1.64], [0.87, 1.82], [0.8, 1.7], [0.88, 1.48]], [[1.03, 0], [0.88, 0.48], [0.71, 0.9], [0.67, 1.12]], [[1, 1.34], [0.88, 1.48], [0.79, 1.36], [0.86, 1.2]], [[0.95, 1.08], [0.82, 1.2], [0.71, 1.12]],
  [[-0.44, 1.04], [-0.5, 0.66], [-0.2, 0.54], [0.18, 0.52], [0.54, 0.62], [0.52, 1]], ...[-0.36, -0.22, -0.08, 0.06, 0.2, 0.34, 0.46].map((x): [number, number][] => [[x, 0.6 + Math.abs(x - 0.03) * 0.12], [x * 0.94 + 0.01, 0.9 + Math.abs(x - 0.03) * 0.1]]), [[-0.5, 0.66], [-0.72, 0.42], [-0.76, 0]], [[0.54, 0.62], [0.8, 0.4], [0.84, 0]], [[-0.3, 0.54], [-0.36, 0]], [[0.02, 0.52], [0.02, 0]], [[0.36, 0.56], [0.42, 0]], [[-1.5, 0], [1.54, 0]],
];
function portret(k: Bouwer) { const w = opGevel(k, kaart(PERGOLA.u[0], TERRAS.v1), kaart(PERGOLA.u[0], TERRAS.v0)); k.verf([26, 28, 32], MAT.mat); const x0 = w * 0.29, y0 = PERGOLA.top + 0.03; for (const l of PORTRET) for (let i = 1; i < l.length; i++) k.staaf([x0 + l[i - 1][0], y0 + l[i - 1][1], 0], [x0 + l[i][0], y0 + l[i][1], 0], 0.027, 4); }

/** Het bord boven de ingang: elke letter in zijn eigen vakje. */
function bord(k: Bouwer) {
  const [y0, h, n] = [3.78, 0.68, 9], x0 = 5.55, b = 3.6 / n; opGevel(k, kaart(0, BLOK.v1), kaart(0, BLOK.v0)); k.verf([238, 238, 234]).blok(x0, y0, 0.02, x0 + n * b, y0 + h * 2, 0.09, 'a'); k.verf([150, 154, 158]); for (let i = 0; i <= n; i++) k.blok(x0 + i * b - 0.008, y0, 0.09, x0 + i * b + 0.008, y0 + 2 * h, 0.095, 'ao'); for (let r = 0; r <= 2; r++) k.blok(x0, y0 + r * h - 0.008, 0.09, x0 + n * b, y0 + r * h + 0.008, 0.095, 'a');
  k.verf([52, 60, 72]); [...'CHOCOLADE'].forEach((c, i) => tekst(k, c, x0 + (i + 0.5) * b, y0 + h * 1.24, 0.096, Math.min(0.36, 0.36), 0, 0.055)); [...'.FABRIEK.'].forEach((c, i) => { const cx = x0 + (i + 0.5) * b; if (c === '.') k.blok(cx - 0.045, y0 + h * 0.42, 0.09, cx + 0.045, y0 + h * 0.55, 0.1, 'a'); else tekst(k, c, cx, y0 + h * 0.24, 0.096, 0.36, 0, 0.055); });
}

/** Plat dak met een opstaande rand en een witte of zinken afdekking. */
function plat(k: Bouwer, u0: number, u1: number, v0: number, v1: number, y: number, rand: number, kant = 'nozw', deksel: Kleur = BETON) {
  huis(k); k.verf(GRIND, MAT.steen).vlak([u0, y, -v0], [u1, y, -v0], [u1, y, -v1], [u0, y, -v1]); const d = 0.32;
  for (const [c, a0, a1, b0, b1] of [['z', u0, u1, v0, v0 + d], ['n', u0, u1, v1 - d, v1], ['w', u0, u0 + d, v0, v1], ['o', u1 - d, u1, v0, v1]] as const) if (kant.includes(c)) k.verf(deksel).blok(a0 - 0.05, rand, -b1 - 0.05, a1 + 0.05, rand + 0.07, -b0 + 0.05, 'o').verf(STEEN, MAT.baksteen).blok(a0, y, -b1, a1, rand, -b0, 'bo');
}

export function fabriek(k: Bouwer, los: Bouwer) {
  for (const r of RUITEN) if (!r.echt) { const w = opGevel(los, kaart(...r.a), kaart(...r.b)); los.verf([60, 72, 82], MAT.glas).vlak([0, r.y0, 0], [w, r.y0, 0], [w, r.y1, 0], [0, r.y1, 0]); }
  for (const g of GEVELS) { const w = opGevel(k, kaart(...g.a), kaart(...g.b)); muur(k, w, g.y0, g.y1, g.ramen, g.steen ?? STEEN); for (const r of g.ramen) kozijn(k, r); }
  // voorgevel: witte banden boven de ramen, ribbenplaat boven de ingang, regenpijpen, en de gesloten kern die iets naar voren staat
  const w = opGevel(k, kaart(0, BLOK.v1), kaart(0, BLOK.v0)), kern0 = BLOK.v1 - spant(3) + 4.62, kern1 = BLOK.v1 - spant(5) - 0.24; k.verf(BETON); for (const [a, b] of [[0, 14.5], [kern1, w - 5]]) for (const y of [8.18, 12.1]) k.blok(a, y, -0.02, b, y + 0.17, 0.07, 'alr');
  k.verf(RIBBEN).blok(1.57, 3.72, -0.2, 13, 5.38, 0.02, 'ablr'); for (let x = 1.64; x < 13; x += 0.17) k.blok(x, 3.74, 0.02, x + 0.05, 5.36, 0.05, 'abo'); k.verf(KOZIJN).blok(1.5, 3.66, -0.14, 13.07, 3.78, 0.06, 'a'); k.verf(STEEN, MAT.baksteen).blok(kern0, 0, 0, kern1, BLOK.rand, 0.14, 'ao');
  k.verf([138, 142, 146], MAT.glans); for (const x of [5.0, 9.72, 14.45, 28.4, 33.15, 37.8]) { k.ring(x, 0.12, 0.05, 0.05, 0, 12.6, 8, 0.5, true); for (let y = 1.5; y < 12; y += 2.4) k.blok(x - 0.075, y, 0.02, x + 0.075, y + 0.06, 0.18); }
  bord(k); k.verf([176, 34, 40], MAT.doek); huis(los); los.verf([168, 34, 40], MAT.doek).vlak([-8.4, 0.03, -48.9], [0.4, 0.03, -48.9], [0.4, 0.03, -50.62], [-8.4, 0.03, -50.62]); // de rode loper naar de deur
  // de schuifdeuren staan open tegen de ruiten ernaast, met een donkere kap erboven
  opGevel(k, kaart(0, BLOK.v1), kaart(0, BLOK.v0)); const d0 = BLOK.v1 - POORT.v1, d1 = BLOK.v1 - POORT.v0; k.verf(KOZIJN).blok(d0 - 0.9, 3.6, -0.02, d1 + 0.9, 3.74, 0.5); for (const [a, b] of [[d0 - 1.75, d0 - 0.02], [d1 + 0.02, d1 + 1.75]]) for (const x of [a, b - 0.06]) k.blok(x, 0.02, 0.05, x + 0.06, 3.6, 0.1, 'bo').blok(a, 1.1, 0.05, b, 1.18, 0.1);
  // balkon en frans balkon in het achtste vak
  const b0 = vak(8).x0, b1 = vak(8).x1; k.verf([92, 96, 98], MAT.steen).blok(b0 - 0.15, 4.2, 0, b1 + 0.15, 4.42, 1.15, 'a').verf(KOZIJN, MAT.glans); for (const [y, z] of [[4.42, 1.08], [8.95, 0.1]]) { k.blok(b0 - 0.1, y + 1, z - 0.03, b1 + 0.1, y + 1.06, z + 0.03); for (let x = b0 - 0.1; x < b1 + 0.1; x += 0.13) k.vlak([x, y, z], [x + 0.022, y, z], [x + 0.022, y + 1, z], [x, y + 1, z]); } for (const x of [b0 - 0.1, b1 + 0.1]) k.blok(x - 0.03, 5.42, 0, x + 0.03, 5.48, 1.08);
  // het lage noordelijke deel: een betonnen raamwerk om de pui, een zware witte latei en een rand onder het terras
  opGevel(k, kaart(UW, VN), kaart(UW, BLOK.v1)); k.verf([222, 218, 208], MAT.steen).blok(0.25, 0, -0.1, 0.72, 3.84, 0.1, 'ao').blok(0, 3.66, -0.06, 6.3, 3.9, 0.12, 'a').blok(0.72, 7.33, -0.05, 5.55, 7.74, 0.08, 'a').blok(-0.06, STROOK.rand - 0.02, -0.3, 6.3, STROOK.rand + 0.08, 0.06, 'o').verf(STEEN, MAT.baksteen).blok(6.1, 0, -0.02, 6.3, 3.7, 0.01, 'ao');
  // het zuiden: een luifel op dunne palen
  huis(k); k.verf([96, 100, 104]).blok(6.2, 2.6, 0.2, 18.7, 2.78, 2.5).verf(KOZIJN, MAT.glans); for (const u of [6.6, 10.6, 14.6, 18.3]) k.ring(u, 2.3, 0.05, 0.05, 0, 2.6, 6);
  // daken
  plat(k, 0, BLOK.u1, BLOK.v0, BLOK.v1, BLOK.dak, BLOK.rand); plat(k, BLOK.u1, UO, 0, VN, STROOK.dak, STROOK.rand, 'nzo'); plat(k, -4.92, BLOK.u1, 0, BLOK.v0, STROOK.dak, STROOK.rand, 'zw'); plat(k, -4.92, 0, BLOK.v0, 10, STROOK.dak, STROOK.rand, 'nw'); dak(k); terras(k, los);
}

/** Wat er op het hoofddak staat, naar de luchtfoto: zonnepanelen in velden, een lange lichte luchtkoker, installaties, witte opbouwen en de daglichtkap boven de trap. */
function dak(k: Bouwer) {
  huis(k); const y = BLOK.dak, doos = (u0: number, u1: number, v0: number, v1: number, h0: number, h1: number) => k.blok(u0, y + h0, -v1, u1, y + h1, -v0, 'o');
  for (const [u0, u1, v0, v1] of [[0.9, 8.2, 43.7, 56.2], [12.3, 17.8, 43.7, 56.2], [6.1, 8.2, 28, 38], [12.3, 17.8, 19, 36.8], [4.2, 8.2, 17, 27], [1, 3.5, 11, 25], [14, 17.8, 10.5, 18]]) { k.verf([26, 32, 48], MAT.glans); doos(u0, u1, v0, v1, 0.16, 0.24); k.verf([112, 120, 132]); for (let u = u0; u < u1 + 0.1; u += (u1 - u0) / Math.max(1, Math.round((u1 - u0) / 1.8))) doos(u - 0.03, u + 0.03, v0, v1, 0.2, 0.255); for (let v = v0; v < v1 + 0.1; v += (v1 - v0) / Math.round((v1 - v0) / 2.4)) doos(u0, u1, v - 0.04, v + 0.04, 0.2, 0.255); }
  k.verf([172, 174, 172]); doos(9.2, 11.2, 11.5, 54.8, 0.25, 1.15); k.verf([176, 182, 186], MAT.glans); doos(7.6, 13, 10.2, 15.4, 0.3, 2.0); doos(6.2, 8.4, 6.2, 9.8, 0.2, 1.5); doos(10.4, 14.8, 6.4, 9.6, 0.2, 1.7); k.verf([196, 194, 186]); doos(0.3, 4.2, 38.5, 42.7, 0, 2.5); doos(0.3, 4.9, 33.2, 38.5, 0, 3.1); doos(0.3, 3.2, 28.6, 33.2, 0, 2.4); doos(0.5, 5.2, 5.9, 9.6, 0, 1.3);
  k.verf(ZINK); doos(11.2, 14.2, 37.9, 42.8, 0, 0.55); k.verf([120, 160, 176], MAT.glans); doos(11.35, 14.05, 38.05, 42.65, 0.55, 0.62); k.verf(ZINK); for (const u of [12.25, 13.15]) doos(u - 0.03, u + 0.03, 38.05, 42.65, 0.62, 0.67); for (const v of [39.2, 40.35, 41.5]) doos(11.35, 14.05, v - 0.03, v + 0.03, 0.62, 0.67);
  const r = BLOK.rand + 0.07; dakhek(k, [0.16, BLOK.v1 - 0.16], [0.16, 43], r, 0.98); dakhek(k, [0.16, 28.4], [0.16, BLOK.v0 + 0.16], r, 0.98); dakhek(k, [BLOK.u1 - 0.16, BLOK.v0 + 0.2], [BLOK.u1 - 0.16, BLOK.v1 - 0.2], r, 0.98, ZINK, 0.5); dakhek(k, [BLOK.u1 - 0.2, BLOK.v1 - 0.16], [0.2, BLOK.v1 - 0.16], r, 0.98);
}

/** Het dakterras: houten vlonders, een stalen hek met een open poortje, de witte balken met schuine stalen latten, en het portret erop. */
function terras(k: Bouwer, los: Bouwer) {
  const T = TERRAS, p = PERGOLA, d = p.dik / 2; huis(k); k.verf(GRIND, MAT.steen).vlak([UW, T.vloer - 0.02, -T.v0], [BLOK.u1, T.vloer - 0.02, -T.v0], [BLOK.u1, T.vloer - 0.02, -VN], [UW, T.vloer - 0.02, -VN]); huis(los); for (let v = T.v0 + 0.05; v < T.v1 - 0.35; v += 0.3) { const g = 104 + ((v * 97) % 17); los.verf([g + 18, g, g - 20]).vlak([UW + 0.32, T.vloer + 0.02, -v], [T.dicht, T.vloer + 0.02, -v], [T.dicht, T.vloer + 0.02, -v - 0.284], [UW + 0.32, T.vloer + 0.02, -v - 0.284]); }
  huis(k); k.verf(BETON).blok(UW - 0.05, STROOK.rand - 0.1, -VN - 0.05, BLOK.u1, STROOK.rand + 0.05, -VN + 0.3, 'o'); // rand langs het noorden
  dakhek(k, [UW + 0.16, T.v1 - 0.1], [UW + 0.16, HEK.v1], T.vloer + 0.1, 1); dakhek(k, [UW + 0.16, HEK.v0], [UW + 0.16, T.v0], T.vloer + 0.1, 1); dakhek(k, [T.dicht, T.v1 - 0.16], [UW + 0.2, T.v1 - 0.16], T.vloer + 0.1, 1); dakhek(k, [T.dicht, T.v0], [T.dicht, T.v1 - 0.16], T.vloer + 0.1, 1);
  for (const [v, naar] of [[HEK.v1, 0.5], [HEK.v0, -0.12]]) dakhek(k, [UW + 0.2, v], [UW + 0.2 + 1.65 * Math.cos(naar), v + 1.65 * Math.sin(naar)], T.vloer + 0.1, 1); // het poortje staat aan twee kanten open
  huis(k); k.verf([226, 222, 212], MAT.steen); for (const u of p.u) k.blok(u - d, p.onder, -T.v1, u + d, p.top, -T.v0 + 0.05, 'a').blok(u - d, T.vloer - 0.1, -T.v1, u + d, p.onder, -T.v1 + 0.4, 'bo').vlak([u + d, p.onder, -T.v1], [u + d, p.top, -T.v1], [u - d, p.top, -T.v1], [u - d, p.onder, -T.v1]); k.blok(p.u[0], p.onder + 0.04, -T.v1, p.u[2], p.top - 0.02, -T.v1 + 0.3);
  k.verf([44, 50, 62], MAT.glans); for (const [a, b] of [[p.u[0] + d, p.u[1] - d], [p.u[1] + d, p.u[2] - d]]) for (let v = T.v0 + 0.9; v < T.v1 - 0.5; v += 1.45) { const q: P[] = [[a, p.top - 0.06, -v], [b, p.onder + 0.14, -v - 0.25]]; k.vlak([q[0][0], q[0][1], q[0][2] + 0.09], [q[1][0], q[1][1], q[1][2] + 0.09], [q[1][0], q[1][1] + 0.05, q[1][2] - 0.09], [q[0][0], q[0][1] + 0.05, q[0][2] - 0.09]).vlak([q[0][0], q[0][1] - 0.12, q[0][2] + 0.09], [q[1][0], q[1][1] - 0.12, q[1][2] + 0.09], [q[1][0], q[1][1], q[1][2] + 0.09], [q[0][0], q[0][1], q[0][2] + 0.09]); }
  portret(k);
  // de vouwdeuren staan open: smalle glazen deuren, tegen elkaar geschoven aan de oostkant
  huis(k); k.verf(KOZIJN); for (let i = 0; i < 6; i++) { const x = DEUREN.u1 - 0.08 - i * 0.13, z = -T.v0; for (const zz of [z - 0.05, z - 1.0]) k.blok(x - 0.025, T.vloer, zz - 0.04, x + 0.025, DEUREN.hoog - 0.05, zz + 0.04); for (const y of [T.vloer + 0.05, 10.2, DEUREN.hoog - 0.1]) k.blok(x - 0.025, y, z - 1.0, x + 0.025, y + 0.07, z - 0.05); }
}
