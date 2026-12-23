// Vijftien gevels aan de Markt, pand voor pand naar foto's: de rij van "Anno 1900" tot "Anno 1540" aan de westkant en de rij voor de Sint-Jan aan de zuidoostkant.
// Breedte, goot en nok komen uit 3DBAG, de indeling uit de foto's. De namen op de puien zijn verzonnen.
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { dubbel, GOUD, IJZER, om, opGevel, plak, WIT, type P, type Punt } from './gevelhulp';
import type { Icoon } from './iconen';
import { boogLijn, wand, type Gat } from './landmarks';
import { tekst } from './letters';

const BAK = MAT.baksteen, ZWART: Kleur = [40, 42, 46], GLAS: Kleur = [44, 50, 58], STEEN: Kleur = [150, 148, 140], NAT: Kleur = [188, 180, 162], ROODWIT: Kleur = [192, 34, 40];
const KAAS = 5, BROOD = 6, BOEKEN = 7, CAFE = 8, BLOEMEN = 9, KLEDING = 10; // welke etalage, zie PLAAT in src/beeld/platen.ts
type Muur = [Kleur, number];

/** Hoogte van de bovenkant van een gat op plek x. */
const kop = (g: Gat, x: number) => { const s = Math.min(1, Math.abs((x - g.x) * 2) / g.b), b = g.boog ?? 0; return g.rond ? g.top - b + b * Math.sqrt(1 - s * s) : g.top - b * s ** 1.8; };
/** Houten kozijn met roeden in een gat. `rij` zijn de dwarsroeden als deel van de hoogte; een minteken maakt er een dikke wisseldorpel van. */
function kozijn(k: Bouwer, g: Gat, z: number, hout: Kleur, kol: number, rij: number[], p = 0.07) {
  const l = g.x - g.b / 2, r = g.x + g.b / 2, v = g.top - (g.boog ?? 0), Z = z + 0.06, n = g.boog ? 8 : 1, A = boogLijn(g, n), B = boogLijn(g, n, -p); k.verf(hout).blok(l, g.onder, z, l + p, v, Z, 'aob').blok(r - p, g.onder, z, r, v, Z, 'aob').blok(l, g.onder, z, r, g.onder + p, Z, 'aolr');
  for (let i = 0; i < n; i++) k.vlak([B[i][0], B[i][1] - (n === 1 ? p : 0), Z], [B[i + 1][0], B[i + 1][1] - (n === 1 ? p : 0), Z], [A[i + 1][0], A[i + 1][1], Z], [A[i][0], A[i][1], Z]);
  for (let i = 1; i < kol; i++) { const x = l + (g.b * i) / kol, d = kol % 2 === 0 && i === kol / 2 ? 0.03 : 0.016; k.vlak([x - d, g.onder, Z - 0.02], [x + d, g.onder, Z - 0.02], [x + d, kop(g, x), Z - 0.02], [x - d, kop(g, x), Z - 0.02]); }
  for (const f of rij) { const y = g.onder + (v - g.onder) * Math.abs(f); if (f < 0) k.blok(l, y - 0.045, z, r, y + 0.045, Z + 0.02, 'alr'); else k.vlak([l, y - 0.016, Z - 0.02], [r, y - 0.016, Z - 0.02], [r, y + 0.016, Z - 0.02], [l, y + 0.016, Z - 0.02]); }
}
/** Glas met een kamer erachter: kleur is hier het begin van het plaatje, hoeveel licht er brandt, en niets. Een deel van de ramen heeft gordijnen. */
function kamer(k: Bouwer, g: Gat, z: number) {
  const t = Math.abs(Math.sin(g.x * 91.7 + g.onder * 47.3 + k.nr * 13.1)), l = g.x - g.b / 2, r = g.x + g.b / 2, n = g.boog ? 6 : 1, A = boogLijn(g, n);
  k.verf([(t * 7919) % 255, t < 0.45 ? 255 : 22, 0], MAT.raam); for (let i = 0; i < n; i++) k.vlak([A[i][0], g.onder, z], [A[i + 1][0], g.onder, z], [A[i + 1][0], A[i + 1][1], z], [A[i][0], A[i][1], z]);
  if (t > 0.3 && t < 0.72) { const b = g.b * (0.16 + 0.1 * t), y = g.top - (g.boog ?? 0); k.verf([196, 190, 178], MAT.doek).vlak([l, g.onder, z + 0.004], [l + b * 0.7, g.onder, z + 0.004], [l + b, y, z + 0.004], [l, y, z + 0.004]).vlak([r - b * 0.7, g.onder, z + 0.004], [r, g.onder, z + 0.004], [r, y, z + 0.004], [r - b, y, z + 0.004]); }
}
interface Rij { x: number[]; b: number; y: number; h: number; boog?: number; rond?: boolean; kol?: number; rij?: number[]; hout?: Kleur; rand?: Kleur; dik?: number; sluit?: boolean; schelp?: Kleur; strek?: Kleur }
const gaten = (r: Rij): Gat[] => r.x.map(x => ({ x, b: r.b, onder: r.y, top: r.y + r.h, boog: r.boog, rond: r.rond, kruis: false }));
/** Muur met rijen ramen: gaten, kozijnen, omlijsting, sluitsteen of schelp, en een strek van stenen erboven. */
function verdiepingen(k: Bouwer, w: number, y0: number, y1: number, muur: Muur, rijen: Rij[], diep = 0.2) {
  wand(k, 0, w, y0, y1, rijen.flatMap(gaten).map(g => ({ ...g, leeg: true })), muur, diep);
  for (const r of rijen) for (const g of gaten(r)) {
    kamer(k, g, -diep + 0.005);
    kozijn(k, g, -diep + 0.01, r.hout ?? WIT, r.kol ?? 2, r.rij ?? [-0.66]); if (r.rand) { k.verf(r.rand); om(k, g, r.dik ?? 0.13, 0.07, true, r.sluit); k.blok(g.x - g.b / 2 - 0.22, g.onder - 0.15, 0, g.x + g.b / 2 + 0.22, g.onder, 0.16, 'a'); }
    if (r.strek) { const n = Math.round(g.b / 0.13), B = boogLijn(g, 1), y = g.top + (r.rand ? (r.dik ?? 0.13) : 0) + 0.02; for (let i = 0; i < n; i++) { const a = B[0][0] - 0.1 + ((g.b + 0.2) * i) / n, e = B[0][0] - 0.1 + ((g.b + 0.2) * (i + 0.82)) / n, s = (v: number) => v + (v - g.x) * 0.12; k.verf([r.strek[0] * (i % 2 ? 1 : 0.9), r.strek[1] * (i % 2 ? 1 : 0.9), r.strek[2] * (i % 2 ? 1 : 0.9)]).vlak([a, y, 0.012], [e, y, 0.012], [s(e), y + 0.24, 0.012], [s(a), y + 0.24, 0.012]); } }
    if (r.schelp) { const y = g.top + (r.dik ?? 0.13), z = 0.14; k.verf(r.schelp, r.schelp === GOUD ? MAT.glans : MAT.mat); for (let i = 0; i < 5; i++) { const a = ((i - 2) * 26 * Math.PI) / 180, q = (u: number, d: number): P => [g.x + Math.sin(a + u) * d, y + Math.cos(a + u) * d, z]; k.vlak(q(0, 0.02), q(0.19, 0.17), q(0, 0.23), q(-0.19, 0.17)); } k.rondel(g.x, y, z + 0.01, 0.055, 7).vlak([g.x - 0.34, y - 0.04, z - 0.04], [g.x + 0.34, y - 0.04, z - 0.04], [g.x + 0.12, y + 0.1, z - 0.04], [g.x - 0.12, y + 0.1, z - 0.04]); }
  }
}
/** Kroonlijst met een fries en gesneden consoles. y is de bovenkant, h de hoogte van het geheel. */
function kroon(k: Bouwer, w: number, y: number, h: number, kleur: Kleur, consoles: number[] = [], gesneden: Kleur = kleur, uit = 0.42) {
  k.verf(kleur).blok(-0.02, y - h, -0.2, w + 0.02, y - 0.28, 0.07, 'a').blok(-0.05, y - h, 0, w + 0.05, y - h + 0.09, 0.13, 'a').blok(-0.1, y - 0.28, -0.3, w + 0.1, y - 0.14, uit * 0.7, 'a').blok(-0.16, y - 0.14, -0.4, w + 0.16, y, uit, 'a').verf(gesneden, gesneden === GOUD ? MAT.glans : MAT.mat);
  for (const x of consoles) k.blok(x - 0.12, y - 0.5, 0.05, x + 0.12, y - 0.28, uit * 0.8, 'ab').blok(x - 0.1, y - h + 0.14, 0.05, x + 0.1, y - 0.5, 0.19, 'ab').ring(x - 0.0, uit * 0.62, 0.1, 0.05, y - 0.62, y - 0.5, 6).ring(x, 0.17, 0.09, 0.03, y - h + 0.1, y - h + 0.26, 6);
}
interface Pui { h: number; vak: number[]; deur?: number; kleur: Kleur; stijl?: Kleur; naam?: string; letters?: Kleur; licht?: number; ruitjes?: number; fries?: number; plint?: Kleur }
/** Winkelpui: fries met naam, stijlen, bovenlichten, borstwering en een deur. `vak` zijn de breedtes van de vakken als verhouding. */
function pui(k: Bouwer, w: number, o: Pui, waar: number) {
  const f = o.fries ?? 0.55, H = o.h - f, z = -0.26, som = o.vak.reduce((a, b) => a + b, 0), l = o.licht ?? 0.55, st = o.stijl ?? o.kleur; let x = 0;
  k.verf([0, 0, waar], MAT.etalage).vlak([0, 0, z], [w, 0, z], [w, H, z], [0, H, z]).verf(o.kleur).blok(0, H, z, w, o.h, 0.1, 'ab').blok(-0.03, o.h - 0.1, -0.05, w + 0.03, o.h, 0.22, 'a').blok(-0.02, H, 0.1, w + 0.02, H + 0.07, 0.15, 'a');
  o.vak.forEach((v, i) => {
    const b = (v / som) * w, a = x, e = x + b; x = e; k.verf(st).blok(a + (i ? -0.06 : 0), 0, z, a + (i ? 0.06 : 0.13), H, 0.03, 'aob'); if (i === o.vak.length - 1) k.blok(e - 0.13, 0, z, e, H, 0.03, 'aob');
    k.blok(a, H - l - 0.05, z, e, H - l + 0.03, z + 0.12, 'alr'); const n = Math.round(b * (o.ruitjes ?? 0)); for (let j = 1; j < n; j++) { const u = a + (b * j) / n; k.vlak([u - 0.018, H - l, z + 0.05], [u + 0.018, H - l, z + 0.05], [u + 0.018, H, z + 0.05], [u - 0.018, H, z + 0.05]); }
    if (i === o.deur) { const m = (a + e) / 2, d = Math.min(0.62, b / 2 - 0.08); k.verf(st).blok(m - d, 0.05, z, m + d, 0.85, z + 0.09, 'ao').blok(m - d, 0.85, z, m - d + 0.12, H - l, z + 0.09, 'ao').blok(m + d - 0.12, 0.85, z, m + d, H - l, z + 0.09, 'ao').verf(GOUD, MAT.glans).blok(m + d - 0.1, 1.02, z + 0.09, m + d - 0.05, 1.3, z + 0.14, 'a'); }
    else k.verf(o.plint ?? o.kleur).blok(a, 0, z, e, 0.52, -0.02, 'ao').verf(st).blok(a, 0.52, z, e, 0.58, 0.03, 'a');
  });
  if (o.naam) { k.verf(o.letters ?? GOUD, o.letters ? MAT.mat : MAT.glans); tekst(k, o.naam, w / 2, H + f * 0.3, 0.115, Math.min(0.3, f * 0.48, (w * 0.8) / (o.naam.length * 0.86)), 0.34); }
}
/** Scherm van één kleur boven een pui, met dichte zijkanten. */
function scherm(k: Bouwer, x0: number, x1: number, y: number, diep: number, val: number, kleur: Kleur) { const v = 0.24, D = [kleur[0] * 0.86, kleur[1] * 0.86, kleur[2] * 0.86] as Kleur; k.verf(kleur, MAT.doek).vlak([x0, y - val, diep], [x1, y - val, diep], [x1, y, 0.12], [x0, y, 0.12]).verf(D, MAT.doek).vlak([x0, y - val - v, diep], [x1, y - val - v, diep], [x1, y - val, diep], [x0, y - val, diep]).drie([x0, y - val, 0.12], [x0, y - val, diep], [x0, y, 0.12]).drie([x1, y - val, diep], [x1, y - val, 0.12], [x1, y, 0.12]); }
const obelisk = (k: Bouwer, x: number, y: number, m: number) => k.verf([112, 114, 110], MAT.steen).blok(x - 0.17 * m, y, -0.3 * m, x + 0.17 * m, y + 0.22 * m, 0.06 * m, 'o').romp([[y + 0.22 * m, 0.08 * m, 0.08 * m, -0.12 * m, x], [y + 0.36 * m, 0.16 * m, 0.16 * m, -0.12 * m, x], [y + 0.5 * m, 0.15 * m, 0.15 * m, -0.12 * m, x], [y + 1.05 * m, 0.02, 0.02, -0.12 * m, x]], 6);
const banden = (k: Bouwer, w: number, ys: number[], h: number, kleur: Kleur, gat: Gat[], rand = 0.1) => { k.verf(kleur, MAT.steen); for (const y of ys) { let x = 0; for (const g of [...gat.filter(g => y + h > g.onder && y < g.top + rand)].sort((a, b) => a.x - b.x)) { k.vlak([x, y, 0.014], [g.x - g.b / 2 - rand, y, 0.014], [g.x - g.b / 2 - rand, y + h, 0.014], [x, y + h, 0.014]); x = g.x + g.b / 2 + rand; } k.vlak([x, y, 0.014], [w, y, 0.014], [w, y + h, 0.014], [x, y + h, 0.014]); } };
const anker = (k: Bouwer, x: number, y: number, h = 0.34) => k.verf(IJZER).blok(x - 0.022, y - h, 0, x + 0.022, y + h, 0.05, 'a').blok(x - 0.09, y - 0.03, 0, x + 0.09, y + 0.03, 0.045, 'a');

// ---------------------------------------------------------------- Westkant, van links naar rechts
const G1379: [Punt, Punt] = [[7.9, -27], [7, -18.8]];
function zandsteen(k: Bouwer) { // 1916: gele zandsteen met ronde koppen op de penanten
  const w = opGevel(k, ...G1379), m: Muur = [[206, 178, 130], MAT.steen], X = [0.17, 0.39, 0.61, 0.83].map(f => f * w), r: Rij[] = [{ x: X, b: 1.25, y: 4.6, h: 1.9, kol: 2, rij: [-0.7], hout: [70, 74, 70] }, { x: X, b: 1.25, y: 7.05, h: 1.35, kol: 2, rij: [], hout: [70, 74, 70] }];
  verdiepingen(k, w, 3.9, 9.3, m, r, 0.3); k.verf([216, 190, 144], MAT.steen); for (const x of [0.3, w * 0.28, w * 0.5, w * 0.72, w - 0.3]) k.blok(x - 0.28, 3.9, 0, x + 0.28, 9.2, 0.2, 'a').ring(x, -0.05, 0.3, 0.28, 9.2, 9.75, 9).ring(x, -0.05, 0.28, 0.03, 9.75, 10, 9);
  k.verf([190, 166, 124], MAT.steen).blok(-0.05, 9.2, -0.3, w + 0.05, 9.36, 0.28).blok(-0.05, 3.85, 0, w + 0.05, 4.1, 0.26, 'a'); pui(k, w, { h: 3.9, vak: [2, 1.1, 2, 2], deur: 1, kleur: [84, 86, 88], stijl: [58, 60, 62], naam: 'SPAARBANK', letters: [226, 206, 150], plint: [96, 98, 100] }, BOEKEN);
}
const G1382: [Punt, Punt] = [[7, -18.8], [6.7, -12.5]];
function anno1900(k: Bouwer) { // neorenaissance: rode baksteen, natuurstenen banden, schelpen en obelisken
  const w = opGevel(k, ...G1382), c = w / 2, m: Muur = [[172, 92, 66], BAK], X = [0.2, 0.5, 0.8].map(f => f * w), r: Rij = { x: X, b: 1.2, y: 4.35, h: 2.95, boog: 0.6, rond: true, kol: 2, rij: [0.4, -0.78, 0.6].sort(), hout: WIT, rand: WIT, dik: 0.07 }, S: Kleur = [128, 128, 122];
  verdiepingen(k, w, 4.1, 8.5, m, [r]); const G = gaten(r); banden(k, w, [4.75, 5.55, 6.35, 7.1], 0.24, NAT, G); k.verf([178, 96, 70], BAK); for (const g of G) { k.verf([176, 98, 72], BAK); om(k, { ...g, b: g.b + 0.14, top: g.top + 0.07, boog: 0.67 }, 0.3, 0.03, false); k.verf(NAT, MAT.steen); for (const a of [-60, 60]) { const q = (a * Math.PI) / 180, X0 = g.x + Math.sin(q) * 0.82, Y0 = g.top - 0.6 + Math.cos(q) * 0.82; k.vlak([X0 - 0.15, Y0 - 0.15, 0.036], [X0 + 0.15, Y0 - 0.15, 0.036], [X0 + 0.15, Y0 + 0.15, 0.036], [X0 - 0.15, Y0 + 0.15, 0.036]); } k.blok(g.x - 0.13, g.top + 0.05, 0, g.x + 0.13, g.top + 0.42, 0.12, 'a'); }
  k.verf(S, MAT.steen).blok(-0.05, 3.95, 0, w + 0.05, 4.18, 0.24, 'a').blok(-0.05, 7.78, 0, w + 0.05, 7.94, 0.18, 'a').blok(-0.02, 8.02, 0, w + 0.02, 8.1, 0.1, 'a');
  const trap: [number, number][] = [[w / 2, 8.4], [w / 2, 9.45], [1.96, 9.45], [1.96, 10.3], [1, 10.3], [1, 12.1], [0, 12.1]]; k.verf(...m); plak(k, dubbel(c, trap), -0.36, 0, [c, 8.7]);
  k.verf(S, MAT.steen); for (const s of [-1, 1]) { const d = (a: number, b: number) => [c + Math.min(s * a, s * b), c + Math.max(s * a, s * b)]; let [a, b] = d(1.9, w / 2 + 0.06); k.blok(a, 9.4, -0.4, b, 9.56, 0.16); [a, b] = d(0.95, 2.02); k.blok(a, 10.24, -0.4, b, 10.4, 0.16); [a, b] = d(0.94, 1.94);
    const waaier = (cx: number, cy: number, r0: number, van: number, tot: number, n: number) => { for (let i = 0; i < n; i++) { const p = van + ((tot - van) * i) / n, q = van + ((tot - van) * (i + 1)) / n; k.verf(i % 2 ? S : [146, 146, 138], MAT.steen).drie([cx, cy, 0.06], [cx + Math.cos(p) * r0, cy + Math.sin(p) * r0, 0.02], [cx + Math.cos(q) * r0, cy + Math.sin(q) * r0, 0.02]).vlak([cx + Math.cos(q) * r0, cy + Math.sin(q) * r0, 0.05], [cx + Math.cos(p) * r0, cy + Math.sin(p) * r0, 0.05], [cx + Math.cos(p) * r0, cy + Math.sin(p) * r0, -0.3], [cx + Math.cos(q) * r0, cy + Math.sin(q) * r0, -0.3]); } };
    waaier(c + s * 2.5, 9.56, 0.44, 0, Math.PI, 8); if (s > 0) waaier(c + 1, 10.4, 0.92, 0, Math.PI / 2, 6); else waaier(c - 1, 10.4, 0.92, Math.PI / 2, Math.PI, 6);
    obelisk(k, c + s * (w / 2 - 0.16), 9.56, 0.95); obelisk(k, c + s * 1.86, 10.4, 0.95); obelisk(k, c + s * 0.86, 12.72, 0.9); k.verf(NAT, MAT.steen).blok(c + s * 1.62 - 0.38, 8.56, 0, c + s * 1.62 + 0.38, 9.05, 0.05, 'a').verf([96, 84, 66]); tekst(k, s < 0 ? 'ANNO' : '1900', c + s * 1.62, 8.7, 0.06, 0.2, 0.34); anker(k, c + s * 2.62, 8.75, 0.3); }
  k.verf(S, MAT.steen).blok(c - 1.12, 12.05, -0.42, c + 1.12, 12.3, 0.14).blok(c - 1.06, 12.3, -0.38, c + 1.06, 12.56, 0.06).blok(c - 1.2, 12.56, -0.44, c + 1.2, 12.72, 0.2); plak(k, [[c + 0.72, 12.72], [c, 13.35], [c - 0.72, 12.72]], -0.4, 0.14, [c, 12.9]); obelisk(k, c, 13.3, 1.15);
  // zoldervenster met de rode luikjes, daarboven het wapen van Gouda met zes sterren
  const z: Gat = { x: c, b: 1.12, onder: 7.98, top: 9.72, boog: 0.56, rond: true, kruis: false }, n = 8, L = boogLijn(z, n); k.verf([226, 226, 220]); for (let i = 0; i < n; i++) k.vlak([L[i][0], z.onder, 0.02], [L[i + 1][0], z.onder, 0.02], [L[i + 1][0], L[i + 1][1], 0.02], [L[i][0], L[i][1], 0.02]); kozijn(k, z, 0.02, WIT, 2, [-0.98], 0.06); k.verf(NAT, MAT.steen); om(k, z, 0.17, 0.08, false);
  for (const s of [-1, 1]) { const x0 = c + s * 0.6, x1 = c + s * 0.9, v = (q: Kleur, a: number, b: number, t0: number, t1: number, e: number) => { const A: P = [x0 + (x1 - x0) * a, t0, 0.04 + 0.3 * a + e], B2: P = [x0 + (x1 - x0) * b, t0, 0.04 + 0.3 * b + e], C: P = [B2[0], t1, B2[2]], D: P = [A[0], t1, A[2]]; k.verf(q); if (s > 0) k.vlak(A, B2, C, D); else k.vlak(B2, A, D, C); }; v(ROODWIT, 0, 1, 8, 9.12, 0); v(WIT, 0.25, 0.75, 8.2, 8.92, 0.015); }
  const sy = 10.95; k.verf([206, 196, 170], MAT.steen).blok(c - 0.45, sy - 0.52, 0, c + 0.45, sy + 0.5, 0.05, 'a').verf([206, 84, 44]).blok(c - 0.38, sy - 0.45, 0.05, c + 0.38, sy + 0.43, 0.075, 'a').verf([206, 222, 236]).blok(c - 0.12, sy - 0.45, 0.075, c + 0.12, sy + 0.43, 0.085, 'a').verf(GOUD, MAT.glans); for (const s of [-1, 1]) for (const y of [-0.28, 0, 0.28]) { const a: P[] = Array.from({ length: 10 }, (_, i) => { const h = (i / 10) * Math.PI * 2 + Math.PI / 2, d = i % 2 ? 0.04 : 0.095; return [c + s * 0.25 + Math.cos(h) * d, sy + y + Math.sin(h) * d, 0.09]; }); for (let i = 0; i < 10; i++) k.drie([c + s * 0.25, sy + y, 0.09], a[i], a[(i + 1) % 10]); }
  k.verf([176, 98, 72], BAK); om(k, { x: c, b: 1.3, onder: 11, top: 11.85, boog: 0.62, rond: true }, 0.22, 0.05, false); anker(k, c, 11.62, 0.22); for (const x of [0.35, 0.65]) anker(k, x * w, 7.5, 0.24);
  // begane grond van grijze hardsteen met drie bogen
  const g0: Gat[] = [{ x: 0.86, b: 1, onder: 0.02, top: 3, boog: 0.5, rond: true, kruis: false }, { x: c, b: 2.1, onder: 0.02, top: 3.1, boog: 0.5, kruis: false }, { x: w - 0.86, b: 1, onder: 0.02, top: 3, boog: 0.5, rond: true, kruis: false }]; wand(k, 0, w, 0, 4, g0, [[172, 170, 162], MAT.steen], 0.3); for (const g of g0) { k.verf([0, 0, BROOD], MAT.etalage).vlak([g.x - g.b / 2, 0, -0.29], [g.x + g.b / 2, 0, -0.29], [g.x + g.b / 2, g.top, -0.29], [g.x - g.b / 2, g.top, -0.29]); kozijn(k, g, -0.28, ZWART, g.b > 2 ? 4 : 2, [-0.86, -0.16], 0.09); k.verf([188, 186, 178], MAT.steen); om(k, g, 0.18, 0.05, false, true); } k.verf([150, 148, 142], MAT.steen); for (const y of [0.55, 1.1, 1.65, 2.2]) for (const [a, b] of [[0, 0.34], [1.38, c - 1.08], [c + 1.08, w - 1.38], [w - 0.34, w]]) k.blok(a, y, 0, b, y + 0.03, 0.012, 'a'); k.verf([62, 84, 62]); tekst(k, 'BROODJES', c, 3.5, 0.03, 0.26, 0.4, 0.12);
}
const G1385: [Punt, Punt] = [[6.7, -12.5], [6.8, -7.8]];
function banket(k: Bouwer) { // witte klokgevel met een rechte, crème lijst
  const w = opGevel(k, ...G1385), c = w / 2, m: Muur = [[232, 234, 236], MAT.pleister], C: Kleur = [232, 216, 172], r: Rij[] = [{ x: [0.31 * w, 0.71 * w], b: 1.24, y: 4.25, h: 2.35, kol: 4, rij: [0.2, 0.4, 0.62, 0.81].map((f, i) => (i === 2 ? -f : f)), hout: C, rand: C, dik: 0.09, sluit: true }];
  verdiepingen(k, w, 3.75, 8.3, m, r); const hals: [number, number][] = [[c, 8.2], [c, 8.62], [2.06, 8.8], [1.82, 9.1], [1.66, 9.55], [1.6, 10.1], [0, 10.1]]; k.verf(...m); plak(k, dubbel(c, hals), -0.34, 0.01, [c, 8.4]); k.verf([176, 178, 180], MAT.steen); for (const s of [-1, 1]) for (let i = 1; i < 5; i++) k.staaf([c + s * hals[i][0], hals[i][1], 0], [c + s * hals[i + 1 > 5 ? 5 : i + 1][0], hals[i + 1 > 5 ? 5 : i + 1][1], 0], 0.05, 4);
  const z: Gat = { x: c, b: 1.05, onder: 7.45, top: 9.15, kruis: false }; kamer(k, z, 0.02); kozijn(k, z, 0.02, C, 4, [0.24, 0.48, -0.74]); k.verf(C); om(k, z, 0.09, 0.09, true, true); k.blok(c - 0.72, 7.33, 0, c + 0.72, 7.45, 0.18, 'a');
  k.verf(C).blok(c - 1.68, 10.05, -0.36, c + 1.68, 10.62, 0.1).blok(c - 1.75, 10.05, -0.36, c + 1.75, 10.13, 0.16).blok(c - 1.82, 10.62, -0.4, c + 1.82, 10.8, 0.26).blok(c - 1.94, 10.8, -0.44, c + 1.94, 10.98, 0.4); anker(k, c, 5.3, 0.26);
  pui(k, w, { h: 3.75, vak: [1.1, 2, 1.1], deur: 1, kleur: [120, 78, 58], stijl: C, naam: 'BANKET EN BROOD', letters: [244, 236, 220], plint: C, fries: 0.42 }, BROOD);
}
const G1387: [Punt, Punt] = [[6.8, -7.8], [6.5, -3.4]];
function koffie(k: Bouwer) { // hoge bruine gevel, grijze pannen tussen twee opgemetselde randen
  const w = opGevel(k, ...G1387), m: Muur = [[178, 134, 108], BAK], X = [0.285, 0.735].map(f => f * w), s: Kleur = [186, 128, 100], r: Rij[] = [{ x: X, b: 1.36, y: 4.4, h: 3, kol: 4, rij: [0.2, 0.4, -0.6, 0.8], hout: WIT, rand: WIT, dik: 0.07, strek: s }, { x: X, b: 1.36, y: 8.45, h: 2.15, kol: 4, rij: [0.33, -0.66], hout: WIT, rand: WIT, dik: 0.07, strek: s }];
  verdiepingen(k, w, 3.9, 11.5, m, r); kroon(k, w, 12.3, 0.98, [236, 226, 202], [0.26, w / 2, w - 0.26], [226, 210, 172], 0.48); for (const x of [0.12, w - 0.12]) anker(k, x, 10.2, 0.42);
  for (const x of [-0.02, w - 0.2]) { k.verf([140, 128, 112], BAK); const a: P[] = [[x, 12.2, 0.02], [x, 12.95, 0.02], [x, 14.35, -1.35], [x, 14.35, -1.7], [x, 12.2, -1.7]], e = a.map(([u, v, z]): P => [u + 0.22, v, z]); k.vlak(...a).vlak(...e.slice().reverse()).vlak(a[1], a[0], e[0], e[1]).verf(STEEN, MAT.steen).vlak([x - 0.04, 12.98, 0.06], [x + 0.26, 12.98, 0.06], [x + 0.26, 14.4, -1.35], [x - 0.04, 14.4, -1.35]); }
  const c = w * 0.55, C: Kleur = [236, 230, 212]; k.verf(C); plak(k, dubbel(c, [[0.72, 12.38], [0.56, 12.6], [0.48, 13.35], [0.3, 13.55], [0, 13.62]]), -1.3, -0.12, [c, 12.8]); k.verf(GLAS, MAT.ruit).vlak([c - 0.32, 12.55, -0.1], [c + 0.32, 12.55, -0.1], [c + 0.32, 13.3, -0.1], [c - 0.32, 13.3, -0.1]); kozijn(k, { x: c, b: 0.66, onder: 12.52, top: 13.42, boog: 0.1 }, -0.1, WIT, 2, [0.5], 0.05);
  pui(k, w, { h: 3.9, vak: [2.2, 1.1], deur: 1, kleur: [150, 92, 46], stijl: [170, 104, 50], naam: 'KOFFIE EN THEE', licht: 0.95, ruitjes: 3.4, fries: 0.45, plint: [130, 78, 40] }, CAFE); scherm(k, 0.05, w - 0.05, 3.42, 0.5, 0.2, [240, 232, 214]);
}
const G1390: [Punt, Punt] = [[6.5, -3.4], [6.5, 1.4]];
function anno1540(k: Bouwer) { // grijs geschilderd, met gouden consoles en het jaartal in de lijst
  const w = opGevel(k, ...G1390), X = [0.285, 0.7].map(f => f * w), C: Kleur = [238, 226, 198], T: Kleur = [54, 92, 96], r: Rij[] = [{ x: X, b: 1.24, y: 4.35, h: 2.75, boog: 0.16, kol: 1, rij: [-0.72], hout: T, rand: C, dik: 0.14, schelp: [232, 206, 140] }, { x: X, b: 1.24, y: 7.8, h: 1.3, boog: 0.16, kol: 2, rij: [], hout: C, rand: C, dik: 0.14, schelp: [232, 206, 140] }];
  verdiepingen(k, w, 3.7, 9.8, [[140, 148, 150], MAT.pleister], r); kroon(k, w, 10.55, 0.92, C, [0.26, w * 0.48, w - 0.22], [222, 176, 96], 0.42); k.verf([96, 82, 60]); tekst(k, 'ANNO', w * 0.27, 9.93, 0.08, 0.2, 0.36); tekst(k, '1540', w * 0.71, 9.93, 0.08, 0.2, 0.36);
  k.verf([206, 208, 206], MAT.glans).blok(0.45, 7.36, 0, w - 0.5, 7.48, 0.2, 'a'); pui(k, w, { h: 3.7, vak: [1.6, 1, 1.6], deur: 1, kleur: [140, 148, 150], stijl: [70, 74, 78], naam: 'BOEK EN BLAD', letters: [244, 240, 226] }, BOEKEN); scherm(k, 0.25, w - 0.12, 3.1, 1.25, 0.85, [30, 76, 170]);
}
const G1394: [Punt, Punt] = [[6.6, 1.4], [6.5, 5.7]];
function antiek(k: Bouwer) { // donkere steen, dezelfde ramen als de buren maar dan in het wit
  const w = opGevel(k, ...G1394), X = [0.3, 0.73].map(f => f * w), r: Rij[] = [{ x: X, b: 1.16, y: 4.35, h: 2.75, boog: 0.18, kol: 1, rij: [-0.7], hout: WIT, rand: WIT, dik: 0.13, schelp: WIT }, { x: X, b: 1.16, y: 7.85, h: 1.3, boog: 0.18, kol: 1, rij: [-0.5], hout: WIT, rand: WIT, dik: 0.13, schelp: WIT }];
  verdiepingen(k, w, 3.8, 9.8, [[104, 80, 70], BAK], r); kroon(k, w, 10.5, 0.88, WIT, [0.24, w * 0.5, w - 0.22], [246, 244, 238], 0.42);
  pui(k, w, { h: 3.8, vak: [1.3, 2.2, 0.9], deur: 0, kleur: [238, 232, 216], stijl: [92, 44, 38], naam: 'ANTIEK', letters: [110, 84, 52], plint: [92, 44, 38], fries: 0.7 }, KLEDING); k.verf([236, 230, 216], MAT.steen); for (const x of [0.17, w - 0.17]) k.blok(x - 0.17, 0, -0.1, x + 0.17, 1.4, 0.16, 'ao').romp([[1.4, 0.15, 0.13, 0.03, x], [1.9, 0.11, 0.1, 0.03, x], [2.3, 0.16, 0.13, 0.05, x], [2.48, 0.07, 0.07, 0.05, x], [2.62, 0.1, 0.1, 0.06, x], [2.8, 0.03, 0.03, 0.06, x]], 7).blok(x - 0.19, 2.82, -0.1, x + 0.19, 3.12, 0.24, 'a'); // de twee gedraaide figuren die de lijst dragen
}
const G1397: [Punt, Punt] = [[6.3, 5.7], [6.3, 10.3]];
function gestreept(k: Bouwer) { // bruine steen met witte speklagen en zware consoles
  const w = opGevel(k, ...G1397), X = [0.28, 0.72].map(f => f * w), r: Rij[] = [{ x: X, b: 1.2, y: 4.4, h: 2.5, boog: 0.24, kol: 2, rij: [-0.7], hout: WIT }, { x: X, b: 1.2, y: 7.7, h: 1.75, boog: 0.24, kol: 2, rij: [-0.68], hout: WIT }]; verdiepingen(k, w, 3.8, 10, [[112, 74, 62], BAK], r);
  const G = r.flatMap(gaten); banden(k, w, [4.6, 5.4, 6.2, 7.0, 7.8, 8.6, 9.4], 0.2, [236, 230, 216], G, 0.02); k.verf([240, 236, 224], MAT.steen); for (const g of G) om(k, g, 0.16, 0.05, false, true); kroon(k, w, 10.95, 1, WIT, [0.3, w * 0.36, w * 0.64, w - 0.3], WIT, 0.55); pui(k, w, { h: 3.8, vak: [1.5, 1, 1.5], deur: 1, kleur: [44, 74, 62], stijl: [40, 66, 56], naam: 'KAASHANDEL', ruitjes: 2.4 }, KAAS);
}

// ---------------------------------------------------------------- Zuidoostkant, voor de Sint-Jan, van links naar rechts
const G1050: [Punt, Punt] = [[72.7, -16.8], [63.6, -24.9]];
function bloemen(k: Bouwer) { // 1925: brede baksteengevel met ramen in groepen en een siermetselrand
  const w = opGevel(k, ...G1050), m: Muur = [[156, 102, 80], BAK], X1 = [10.5, 8.6, 6.85, 5.1, 3.35, 1.6].map(x => w - x), X2 = [10.35, 8.05, 6.75, 4.25, 3.0, 1.75].map(x => w - x), r: Rij[] = [{ x: X1, b: 1.2, y: 4.55, h: 2.3, kol: 2, rij: [-0.62, 0.74, 0.86], hout: WIT }, { x: X2, b: 0.98, y: 7.85, h: 1.95, kol: 1, rij: [0.7, 0.85], hout: WIT }]; verdiepingen(k, w, 4.05, 7.3, m, [r[0]], 0.16); verdiepingen(k, w, 7.3, 11.1, m, [r[1]], 0.16);
  k.verf([70, 72, 78], MAT.steen).blok(0, 4.05, 0, w, 4.2, 0.14, 'a').blok(X1[0] - 0.75, 4.42, 0, X1[5] + 0.75, 4.55, 0.12, 'a').blok(X2[3] - 0.65, 7.7, 0, X2[5] + 0.65, 7.85, 0.12, 'a').blok(X2[1] - 0.65, 7.7, 0, X2[2] + 0.65, 7.85, 0.12, 'a').blok(X2[0] - 0.65, 7.7, 0, X2[0] + 0.65, 7.85, 0.12, 'a'); k.verf([132, 80, 62], BAK); for (const g of r.flatMap(gaten)) k.blok(g.x - g.b / 2 - 0.05, g.top, 0, g.x + g.b / 2 + 0.05, g.top + 0.24, 0.03, 'a');
  for (let i = 0; i < 46; i++) { const x = (w * (i + 0.5)) / 46; k.blok(x - 0.05, 10.3, 0, x + 0.05, 10.62, 0.07, 'a'); } k.blok(0, 10.62, 0, w, 10.75, 0.1, 'a').verf([120, 74, 58], BAK).blok(-0.02, 11.1, -0.35, w + 0.02, 11.32, 0.06); for (let i = 0; i < 6; i++) for (const x of [X2[3] - 1.25, X2[5] + 1.15]) k.verf([140, 86, 66], BAK).blok(x - 0.3, 7.95 + i * 0.3, 0, x + 0.3, 8.08 + i * 0.3, 0.05, 'a'); // liggende banden tussen de groepen ramen
  pui(k, w, { h: 4.05, vak: [0.7, 3, 1.1, 3, 0.7, 2.4], deur: 2, kleur: [176, 160, 142], stijl: [232, 226, 214], naam: 'BLOEMEN', letters: [120, 40, 36], licht: 1.05, plint: [160, 146, 130], fries: 0.6 }, BLOEMEN); k.verf([236, 230, 218]); for (const y of [2.6, 2.95]) k.blok(0.8, y, -0.22, w - 0.2, y + 0.05, -0.12, 'a');
}
const G983: [Punt, Punt] = [[63.7, -25], [59.3, -29.2]];
function goudsmid(k: Bouwer) { // twee brede ramen, witte lijst en een grijs pannendak tussen opgemetselde randen
  const w = opGevel(k, ...G983), X = [0.27, 0.71].map(f => f * w), r: Rij[] = [{ x: X, b: 1.72, y: 4.75, h: 2.4, kol: 2, rij: [-0.68], hout: [62, 60, 56], rand: WIT, dik: 0.13 }, { x: X, b: 1.72, y: 8.1, h: 2.15, kol: 2, rij: [-0.66], hout: [62, 60, 56], rand: WIT, dik: 0.13 }]; verdiepingen(k, w, 3.95, 10.8, [[150, 106, 90], BAK], r); kroon(k, w, 11.5, 0.78, WIT, Array.from({ length: 9 }, (_, i) => 0.2 + ((w - 0.4) * i) / 8), WIT, 0.46);
  k.verf([238, 232, 218]); for (const x of X) for (const s of [-0.7, 0.7]) k.blok(x + s - 0.07, 4.38, 0, x + s + 0.07, 4.6, 0.14, 'a'); for (const x of [-0.04, w - 0.24]) { k.verf([150, 106, 88], BAK); const a: P[] = [[x, 11.4, 0.02], [x, 12, 0.02], [x, 14.5, -2.4], [x, 11.4, -2.4]], e = a.map(([u, v, z]): P => [u + 0.28, v, z]); k.vlak(...a).vlak(...e.slice().reverse()).vlak(a[1], a[0], e[0], e[1]).verf([176, 98, 56], BAK).vlak([x - 0.03, 12.04, 0.05], [x + 0.31, 12.04, 0.05], [x + 0.31, 14.6, -2.4], [x - 0.03, 14.6, -2.4]).blok(x - 0.04, 11.5, -0.4, x + 0.32, 12.2, 0.1, 'o'); }
  k.verf([255, 206, 128], MAT.lamp); for (const x of [0.12, w * 0.5, w - 0.12]) k.blok(x - 0.05, 4.15, 0.06, x + 0.05, 4.24, 0.2);
  pui(k, w, { h: 3.95, vak: [1.7, 1.15, 1.7], deur: 1, kleur: [240, 234, 220], stijl: [226, 218, 200], licht: 1.0, fries: 0.4, plint: [70, 70, 72] }, KLEDING); for (const s of [0, 1]) { const x = w * (s ? 0.81 : 0.19); k.verf([22, 74, 54]).blok(x - 0.72, 2.62, -0.2, x + 0.72, 3.42, -0.14, 'a').verf(GOUD, MAT.glans); tekst(k, s ? 'ZILVER' : 'GOUD', x, 2.9, -0.13, 0.24, 0.36); }
}
const G982: [Punt, Punt] = [[59.2, -29.1], [55.5, -32.9]];
function linnen(k: Bouwer) { // drie smalle getoogde ramen per verdieping
  const w = opGevel(k, ...G982), X = [0.2, 0.47, 0.74].map(f => f * w), r: Rij[] = [{ x: X, b: 1.0, y: 4.3, h: 1.95, boog: 0.14, kol: 1, rij: [-0.68], hout: [92, 62, 48], rand: WIT, dik: 0.12 }, { x: X, b: 1.0, y: 6.95, h: 1.65, boog: 0.14, kol: 1, rij: [-0.66], hout: [92, 62, 48], rand: WIT, dik: 0.12 }]; verdiepingen(k, w, 3.75, 9.2, [[146, 100, 82], BAK], r);
  kroon(k, w, 9.85, 0.72, WIT, [], WIT, 0.4); k.verf(WIT).blok(-0.08, 9.85, -0.4, w + 0.08, 10, 0.1); for (const x of [0.2, w - 0.2]) k.blok(x - 0.2, 9.1, 0, x + 0.2, 9.95, 0.16, 'a'); k.verf([196, 190, 178]).rondel(w * 0.47, 9.42, 0.08, 0.16, 12).verf(ZWART).rondel(w * 0.47, 9.42, 0.09, 0.1, 12); anker(k, w * 0.47, 6.62, 0.2);
  pui(k, w, { h: 3.75, vak: [1.4, 1.4, 1], deur: 2, kleur: [240, 236, 226], stijl: [240, 236, 226], naam: 'LINNENGOED', letters: [88, 92, 96], fries: 0.85, licht: 0.5, ruitjes: 2.6 }, KLEDING);
}
const G981: [Punt, Punt] = [[55.5, -32.9], [52.6, -35.7]];
function hoeden(k: Bouwer) { // het kleinste huis van de rij
  const w = opGevel(k, ...G981), X = [0.25, 0.68].map(f => f * w), H: Kleur = [226, 220, 204], r: Rij[] = [{ x: X, b: 1.02, y: 3.95, h: 1.7, boog: 0.12, kol: 2, rij: [], hout: [70, 54, 46], rand: H, dik: 0.09 }, { x: X, b: 1.02, y: 6.25, h: 1.65, boog: 0.12, kol: 1, rij: [-0.5], hout: H, rand: H, dik: 0.09 }]; verdiepingen(k, w, 3.4, 8.3, [[132, 86, 74], BAK], r); kroon(k, w, 8.95, 0.66, WIT, [0.12, w - 0.12], WIT, 0.36);
  pui(k, w, { h: 3.4, vak: [1.5, 1], deur: 1, kleur: [46, 66, 60], stijl: [40, 58, 52], naam: 'HOEDEN', licht: 0.4, ruitjes: 3 }, KLEDING);
}
const G980: [Punt, Punt] = [[52.5, -35.6], [48.6, -39.3]];
function eethuis(k: Bouwer) { // witte klokgevel uit 1750 met een fronton
  const w = opGevel(k, ...G980), c = w * 0.5, m: Muur = [[238, 234, 226], MAT.pleister], G: Kleur = [150, 146, 138], r: Rij[] = [{ x: [0.29 * w, 0.7 * w], b: 1.42, y: 4.05, h: 1.95, kol: 2, rij: [-0.7], hout: [84, 72, 62], rand: [226, 214, 190], dik: 0.08 }]; verdiepingen(k, w, 3.5, 6.9, m, r);
  const hals: [number, number][] = [[w / 2, 6.8], [w / 2, 7.75], [2.3, 7.95], [1.86, 8.5], [1.5, 9.3], [1.22, 10.1], [1.12, 10.95], [0, 10.95]]; k.verf(...m); plak(k, dubbel(c, hals), -0.34, 0.01, [c, 7.1]); k.verf(G, MAT.steen); for (const s of [-1, 1]) for (let i = 1; i < 6; i++) k.staaf([c + s * hals[i][0], hals[i][1], -0.06], [c + s * hals[i + 1][0], hals[i + 1][1], -0.06], 0.075, 4);
  const z: Gat = { x: c, b: 1.12, onder: 7, top: 8.9, kruis: false }; kamer(k, z, 0.02); kozijn(k, z, 0.02, [84, 72, 62], 2, [-0.66]); k.verf([226, 214, 190]); om(k, z, 0.09, 0.09); k.blok(c - 0.74, 6.88, 0, c + 0.74, 7, 0.18, 'a');
  k.verf([232, 226, 214], MAT.steen).blok(c - 1.2, 10.9, -0.4, c + 1.2, 11.05, 0.16).blok(c - 1.32, 11.05, -0.44, c + 1.32, 11.18, 0.28); plak(k, [[c + 1.3, 11.18], [c + 0.5, 11.62], [c, 11.8], [c - 0.5, 11.62], [c - 1.3, 11.18]], -0.42, 0.24, [c, 11.35]); k.verf([176, 120, 88], MAT.steen).romp([[11.76, 0.08, 0.08, -0.08, c], [11.95, 0.14, 0.14, -0.08, c], [12.12, 0.08, 0.08, -0.08, c], [12.2, 0.01, 0.01, -0.08, c]], 7); k.verf([226, 222, 212]).blok(0, 6.5, 0, w, 6.6, 0.07, 'a');
  pui(k, w, { h: 3.5, vak: [1.3, 1, 1.3], deur: 1, kleur: [238, 234, 226], stijl: [78, 84, 84], naam: 'EETHUIS', letters: [70, 74, 74] }, CAFE); scherm(k, 0.2, w - 0.2, 3.0, 1.6, 0.62, [150, 154, 150]);
}
const G979: [Punt, Punt] = [[48.6, -39.3], [44.9, -42.4]];
function wafels(k: Bouwer) { // gele baksteen met witte banden, zes smalle ramen
  const w = opGevel(k, ...G979), X = [0.21, 0.5, 0.79].map(f => f * w), r: Rij[] = [{ x: X, b: 0.98, y: 4.15, h: 1.85, kol: 1, rij: [-0.7], hout: WIT, rand: WIT, dik: 0.09 }, { x: X, b: 0.98, y: 6.95, h: 1.7, kol: 2, rij: [], hout: WIT, rand: WIT, dik: 0.09 }]; verdiepingen(k, w, 3.6, 9.1, [[206, 160, 88], BAK], r);
  banden(k, w, [4.98, 7.72], 0.12, [244, 238, 224], r.flatMap(gaten), 0.1); k.verf(WIT).blok(0, 6.09, 0, w, 6.22, 0.09, 'a').blok(0, 8.74, 0, w, 8.88, 0.09, 'a'); kroon(k, w, 9.85, 0.82, WIT, [0.16, w - 0.16], WIT, 0.44); k.verf([186, 142, 78], BAK).blok(0, 6.45, 0, w, 6.6, 0.05, 'a');
  pui(k, w, { h: 3.6, vak: [1, 1.5, 1.5], deur: 0, kleur: [156, 60, 44], stijl: [240, 232, 214], naam: 'STROOPWAFELS', letters: [248, 236, 206] }, BROOD); scherm(k, w * 0.27, w - 0.1, 2.92, 1.1, 0.5, [214, 158, 66]);
}
const G978: [Punt, Punt] = [[44.9, -42.5], [42, -45.1]];
function wijnkamer(k: Bouwer) { // bruin, met bruine schermen boven de ramen
  const w = opGevel(k, ...G978), X = [0.29, 0.72].map(f => f * w), r: Rij[] = [{ x: X, b: 1.06, y: 4.0, h: 1.8, kol: 2, rij: [], hout: WIT }, { x: X, b: 1.06, y: 6.75, h: 1.4, kol: 1, rij: [-0.55], hout: WIT, rand: WIT, dik: 0.07 }]; verdiepingen(k, w, 3.5, 9.1, [[128, 88, 72], BAK], r); kroon(k, w, 9.8, 0.72, WIT, [], WIT, 0.4);
  for (const x of X) scherm(k, x - 0.72, x + 0.72, 6.05, 0.7, 0.62, [110, 66, 48]); pui(k, w, { h: 3.5, vak: [1, 1.7], deur: 0, kleur: [96, 32, 40], stijl: [84, 28, 36], naam: 'WIJNKAMER', ruitjes: 3 }, CAFE);
}
const G977: [Punt, Punt] = [[42, -45.1], [36.5, -49.8]];
function bierhuis(k: Bouwer) { // 1890: hoog, met grote donkere ramen en een zware witte lijst
  const w = opGevel(k, ...G977), X = [0.17, 0.5, 0.83].map(f => f * w), H: Kleur = [66, 58, 52], r: Rij[] = [{ x: X, b: 1.4, y: 5, h: 2.6, kol: 2, rij: [-0.68], hout: H, strek: [204, 190, 166] }, { x: X, b: 1.4, y: 8.75, h: 2.4, kol: 2, rij: [-0.68], hout: H, strek: [204, 190, 166] }]; verdiepingen(k, w, 4.2, 12.2, [[134, 92, 74], BAK], r);
  k.verf([206, 196, 176], MAT.steen).blok(0, 8.35, 0, w, 8.62, 0.1, 'a').blok(0, 4.55, 0, w, 4.78, 0.1, 'a').blok(0, 11.55, 0, w, 11.65, 0.06, 'a'); kroon(k, w, 13.35, 1.05, [240, 234, 220], Array.from({ length: 6 }, (_, i) => 0.24 + ((w - 0.48) * i) / 5), [240, 234, 220], 0.62); for (const x of [0.335, 0.665]) anker(k, x * w, 7.9, 0.3);
  pui(k, w, { h: 4.2, vak: [1.7, 1.1, 1.7, 1.7], deur: 1, kleur: [38, 58, 74], stijl: [34, 50, 64], naam: 'BIERHUIS', licht: 0.8, ruitjes: 2.6, fries: 0.65 }, CAFE);
}

const R = 14, L = 12, B = 15, G11 = 11; // muur- en dakkleur van de rest van het pand, zie VERF in iconen.ts
/** Hoe hoog in de winter het lichtsnoer onder de lijst hangt. */
export const LICHTSNOER: Record<number, number> = { 1379: 9.1, 1382: 7.7, 1385: 9.98, 1387: 11.25, 1390: 9.58, 1394: 9.56, 1397: 9.88, 1050: 10.2, 983: 10.66, 982: 9.06, 981: 8.22, 980: 6.44, 979: 8.98, 978: 9.02, 977: 12.22 };
/** En hoe ver het voor de muur hangt; de Spaarbank heeft blokken natuursteen die verder uitsteken. */
export const snoerUit = (nr: number) => (nr === 1379 ? 0.25 : 0.17);
export const MARKTPANDEN: Icoon[] = ([
  ['Spaarbank', 1379, 1916, G11, G1379, zandsteen], ['Anno 1900', 1382, 1487, R, G1382, anno1900], ['Witte klokgevel', 1385, 1800, R, G1385, banket], ['Bruine lijstgevel', 1387, 1750, B, G1387, koffie], ['Anno 1540', 1390, 1540, R, G1390, anno1540], ['Donkere lijstgevel', 1394, 1875, R, G1394, antiek], ['Gestreepte gevel', 1397, 1890, L, G1397, gestreept],
  ['Brede baksteengevel', 1050, 1925, L, G1050, bloemen], ['Goudsmid', 983, 1815, B, G983, goudsmid], ['Drie smalle ramen', 982, 1890, R, G982, linnen], ['Kleinste huis', 981, 1890, B, G981, hoeden], ['Klokgevel 1750', 980, 1750, B, G980, eethuis], ['Gele gevel', 979, 1800, B, G979, wafels], ['Bruine gevel', 978, 1846, R, G978, wijnkamer], ['Hoge gevel', 977, 1890, B, G977, bierhuis],
] as [string, number, number, number, [Punt, Punt], (k: Bouwer) => void][]).map(([naam, nr, jaar, verf, voor, bouw]) => ({ naam, nr, jaar, verf, weg: [[...voor]], voor, bouw, winkel: true, bij: [(voor[0][0] + voor[1][0]) / 2, (voor[0][1] + voor[1][1]) / 2] as const }));
