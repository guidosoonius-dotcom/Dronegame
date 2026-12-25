// De parkeergarage onder Langerhuize, naar foto's van binnen: ronde betonnen kolommen, lichte balken, rijen buislampen, een baan van donker asfalt, vakken van licht beton, groene laadpalen en een wand van spijlen waar het daglicht door valt.
// Zonder browser. src/amstelveen/beeld/binnen.ts tekent hem.
import { Matrix4, ShapeUtils, Vector2 } from 'three';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { tekst, tekstBreed } from '../../stad/letters';
import { binnen, TERRASRAND } from './kpmg';
import { BIN, GARAGE as G, INGANG } from './ruimte';
import type { P2 } from './schil';
import { maakWagen, type Wagen } from './verkeer';

type P3 = [number, number, number];
export const op = ([x, y]: P2, h: number): P3 => [x, h, -y];
/** Een vloer, of met `onder` een plafond: een vlak binnen een omtrek, eventueel met gaten. */
export function plat(k: Bouwer, p: readonly P2[], h: number | ((x: number, y: number) => number), onder = false, gaten: readonly (readonly P2[])[] = []) {
  const alle = [...p, ...gaten.flat()], v = (q: readonly P2[]) => q.map(([x, y]) => new Vector2(x, y)), H = typeof h === 'number' ? () => h : h;
  for (const t of ShapeUtils.triangulateShape(v(p), gaten.map(v))) { const [a, b, c] = t.map(i => alle[i]), s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); k.vlak(...(s > 0 !== onder ? [a, b, c] : [a, c, b]).map(q => op(q, H(q[0], q[1])))); }
  return k;
}
/** Een muur langs een lijn, die naar links van de looprichting kijkt. */
export function scherm(k: Bouwer, p: readonly P2[], h0: number, h1: number) { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]]; k.vlak(op(b, h0), op(a, h0), op(a, h1), op(b, h1)); } return k; }

/** De grens tussen het lage plafond onder het voorplein en het hoge onder de daktuin. */
const RAND: P2[] = (() => { const p = TERRASRAND.stuk(TERRASRAND.bij(G.west, 31.4), TERRASRAND.bij(G.oostVoor, 10), -0.3); return [[G.west, p[0][1]], ...p.slice(1, -1), [G.oostVoor, p[p.length - 1][1]]]; })();
const randBij = (x: number) => { for (let i = 1; i < RAND.length; i++) if (x <= RAND[i][0]) { const [a, b] = [RAND[i - 1], RAND[i]]; return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); } return -99; };
const VOORMUUR: P2[] = [[-66.5, 3.2], INGANG.van, ...INGANG.knik, INGANG.tot, [G.oostVoor, -11.73]];
const VOOR: P2[] = [...VOORMUUR, ...[...RAND].reverse(), [G.west, 20]], HOOFD: P2[] = [...RAND, [G.oostVoor, G.zuidOost], [G.atrium, G.zuidOost], [G.atrium, G.voorAtrium], [G.oost, G.voorAtrium], [G.oost, G.noord], [G.west, G.noord]];
/** De omtrek van de hele garage, tegen de klok in. */
export const OMTREK: P2[] = [...VOORMUUR, [G.oostVoor, G.zuidOost], [G.atrium, G.zuidOost], [G.atrium, G.voorAtrium], [G.oost, G.voorAtrium], [G.oost, G.noord], [G.west, G.noord], [G.west, 20]];
/** Of een rechthoek helemaal binnen de garage ligt. */
const past = (x: number, y: number, dx: number, dy: number) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([a, b]) => binnen(OMTREK, x + a * dx, y + b * dy));
const voorin = (x: number, y: number) => y < randBij(x);
const kans = (n: number, k: number) => { const v = Math.sin(n * 91.7 + k * 217.3) * 43758.5453; return v - Math.floor(v); };

export interface Vak { nr: number; x: number; y: number; noord: boolean; bezet: boolean }
/** De plek voor drones: recht tegenover de deur naar het atrium. */
export const DRONEVAK: P2 = [34.5, 56.4];
/** Alle parkeervakken: aan weerskanten van elke rijbaan drie tussen elk paar kolommen. */
export const VAKKEN: Vak[] = (() => {
  const uit: Vak[] = []; for (const baan of G.banen) for (const kant of [1, -1]) for (let g = -14; g < 3; g++) for (const d of [-2.5, 0, 2.5]) {
    const x = G.x0 + 4 + 8 * g + d, y = baan + 5.5 * kant, nr = uit.length + Math.round(x * 3 + y * 7); if (!past(x, y, 1.25, 2.25) || G.dwars.some(([bx, y0, y1]) => Math.abs(x - bx) < 4 && y > y0 && y < y1)) continue;
    uit.push({ nr, x, y, noord: kant > 0, bezet: kans(nr, 1) < 0.74 && Math.hypot(x - DRONEVAK[0], y - DRONEVAK[1]) > 1 });
  } return uit;
})();
/** De auto's die er staan. De meeste met hun neus naar de muur; netjes in het midden parkeren lukt niet iedereen. */
export const garagewagens = (): Wagen[] => VAKKEN.filter(v => v.bezet).map(v => maakWagen(0, v.nr, { x: v.x + 0.24 * (kans(v.nr, 2) - 0.5), z: -v.y + 0.3 * (kans(v.nr, 3) - 0.5), h: 0.03, w: (v.noord === kans(v.nr, 4) < 0.76 ? Math.PI : 0) + 0.05 * (kans(v.nr, 5) - 0.5), droog: true }));
/** Hier hangt een laadpaal aan de muur: alle vakken tegen de achterwand bij het atrium. */
export const LAADVAKKEN = VAKKEN.filter(v => v.x > G.atrium && !v.noord);
/** De kolommen, met hoe hoog ze doorlopen. */
export const KOLOMMEN: [x: number, y: number, hoog: number][] = (() => { const uit: [number, number, number][] = []; for (let i = -13; i < 3; i++) for (const y of [-0.6, 6.6, 15.4, 22.6, 31.4, 38.6, 47.4, 54.6]) { const x = G.x0 + G.stap * i; if (past(x, y, 0.8, 0.8)) uit.push([x, y, voorin(x, y) ? G.hoogVoor : G.balk + 0.02]); } return uit; })();

const BETON: Kleur = [186, 180, 170], LICHT: Kleur = [206, 203, 196], BLAUW: Kleur = [16, 58, 150], WIT: Kleur = [238, 240, 240], GROEN: Kleur = [40, 168, 62];

/** Een plaat met ronde hoeken die naar +z kijkt, met een rand eromheen. */
function tablet(k: Bouwer, x: number, y: number, z: number, b: number, h: number, diep: number, r: number, n = 5) {
  const p: [number, number][] = []; for (const [cx, cy, a0] of [[b / 2 - r, h / 2 - r, 0], [r - b / 2, h / 2 - r, 1], [r - b / 2, r - h / 2, 2], [b / 2 - r, r - h / 2, 3]]) for (let i = 0; i <= n; i++) { const a = ((a0 + i / n) * Math.PI) / 2; p.push([x + cx + Math.cos(a) * r, y + cy + Math.sin(a) * r]); }
  k.vlak(...p.map(([u, v]): P3 => [u, v, z + diep])); for (let i = 0; i < p.length; i++) { const [a, c] = [p[i], p[(i + 1) % p.length]]; k.vlak([a[0], a[1], z], [c[0], c[1], z], [c[0], c[1], z + diep], [a[0], a[1], z + diep]); }
}
/** Een pijl: `kant` 0 omhoog, 1 rechts, 2 omlaag, 3 links. */
function pijl(k: Bouwer, x: number, y: number, z: number, m: number, kant: number) { const c = Math.cos(-kant * Math.PI / 2), s = Math.sin(-kant * Math.PI / 2), q = (u: number, v: number): P3 => [x + (c * u - s * v) * m, y + (s * u + c * v) * m, z]; k.vlak(q(-0.09, -0.5), q(0.09, -0.5), q(0.09, 0.16), q(-0.09, 0.16)); k.drie(q(-0.34, 0.1), q(0.34, 0.1), q(0, 0.5)); }
/** Een blauw bord dat aan het plafond hangt. `kijkt`: de kant waar het naartoe wijst, 0 is zuid en dan tegen de klok in. */
function bord(k: Bouwer, x: number, y: number, kijkt: number, laag: number, plafond: number, woord: string, kant: number) {
  const h = 0.5, b = tekstBreed(woord, 0.24) + 1.05; k.zet(x, laag, -y, kijkt).verf(BLAUW, BIN.bord).blok(-b / 2, 0, -0.03, b / 2, h, 0.03).verf(WIT, BIN.bord); for (const [u, v, w, z] of [[-b / 2 + 0.03, 0.03, b / 2 - 0.03, 0.05], [-b / 2 + 0.03, h - 0.05, b / 2 - 0.03, h - 0.03]]) k.vlak([u, v, 0.034], [w, v, 0.034], [w, z, 0.034], [u, z, 0.034]);
  const links = kant === 3; tekst(k, woord, links ? 0.3 : -0.3, 0.13, 0.034, 0.24, 0.32, 0.12); pijl(k, (b / 2 - 0.36) * (links ? -1 : 1), 0.25, 0.034, 0.36, kant); k.verf([120, 124, 128], BIN.lak); for (const u of [-b * 0.36, b * 0.36]) k.blok(u - 0.012, h, -0.012, u + 0.012, plafond - laag, 0.012, 'bo'); k.zet();
}

/** Bouwt de garage. `beeld` is wat je ziet, `hard` waar je tegenaan kunt vliegen. */
export function bouwGarage(): { beeld: Bouwer; hard: Bouwer } {
  const k = new Bouwer(), hard = new Bouwer(), H = G.hoog, L = G.hoogVoor, muur = (p: P2[], h: number, kleur: Kleur = BETON) => { scherm(k.verf(kleur, BIN.beton), p, 0, h); scherm(hard, p, 0, h); };
  plat(k.verf([150, 148, 144], BIN.vloer), OMTREK, 0.03); plat(k.verf([146, 143, 138], BIN.plafond), VOOR, L, true); plat(k, HOOFD, H, true); plat(hard, VOOR, L, true); plat(hard, HOOFD, H, true); scherm(k.verf(LICHT, BIN.balk), RAND, L, H); scherm(hard, RAND, L, H);
  // de muren; langs het noorden een borstwering met spijlen erop, aan de kant van het atrium een donker raam en een brede glazen deur
  const oostRand = RAND[RAND.length - 1][1]; muur([[-37.95, -4.88], [G.oostVoor, -11.48]], L); muur([[G.oostVoor, -11.48], [G.oostVoor, oostRand]], L); muur([[G.oostVoor, oostRand], [G.oostVoor, G.zuidOost]], H); muur([[G.oostVoor, G.zuidOost], [G.atrium, G.zuidOost]], H);
  muur([[G.atrium, G.zuidOost], [G.atrium, 28.4]], H); scherm(k.verf(BETON, BIN.beton), [[G.atrium, 28.4], [G.atrium, 40]], 0, 0.5); scherm(k, [[G.atrium, 28.4], [G.atrium, 40]], 2.7, H); scherm(hard, [[G.atrium, 28.4], [G.atrium, 40]], 0, H); muur([[G.atrium, 40], [G.atrium, G.voorAtrium]], H);
  muur([[G.atrium, G.voorAtrium], [31, G.voorAtrium]], H); scherm(k.verf(LICHT, BIN.balk), [[31, G.voorAtrium], [38, G.voorAtrium]], 2.9, H); scherm(hard, [[31, G.voorAtrium], [38, G.voorAtrium]], 2.9, H); muur([[38, G.voorAtrium], [G.oost, G.voorAtrium]], H); muur([[G.oost, G.voorAtrium], [G.oost, G.noord]], H);
  muur([[G.west, G.noord], [G.west, RAND[0][1]]], H); muur([[G.west, RAND[0][1]], [G.west, 20]], L); muur([[G.west, 20], [-66.3, 3.45], [-60.45, 1.9]], L);
  k.verf(BETON, BIN.beton).blok(G.west, 0, -G.noord - 0.2, G.oost, 1.1, -G.noord + 0.12, 'alro'); scherm(k.verf([206, 208, 204], BIN.spijl), [[G.oost, G.noord + 0.05], [G.west, G.noord + 0.05]], 1.1, H); scherm(hard, [[G.oost, G.noord - 0.1], [G.west, G.noord - 0.1]], 0, H);
  // balken op elke kolomrij
  for (let i = -13; i < 3; i++) { const x = G.x0 + G.stap * i, y0 = x < G.oostVoor ? randBij(x) - 0.05 : x < G.atrium ? G.zuidOost : G.voorAtrium; for (const b of [k.verf(LICHT, BIN.balk), hard]) b.blok(x - 0.25, G.balk, -G.noord, x + 0.25, H, -y0, 'avb'); }
  for (const [x, y, h] of KOLOMMEN) { k.verf([196, 192, 185], BIN.kolom).ring(x, -y, G.kolom, G.kolom, 0, h, 18, 0, true); hard.ring(x, -y, G.kolom, G.kolom, 0, h, 8); }
  // de buislampen: rijen van west naar oost, om de vier meter een
  for (let r = 0; r < 8; r++) for (let i = -28; i < 5; i++) { const x = G.x0 + 2 + 4 * i, y = 51 - 8 * r; if (!past(x, y, 0.9, 0.5) || Math.abs(y - randBij(x)) < 0.6 || voorin(x - 0.8, y) !== voorin(x + 0.8, y)) continue; const laag = voorin(x, y), h = laag ? G.lampVoor : G.lamp, top = laag ? L : H; k.verf([255, 244, 226], BIN.buis).staaf([x - 0.75, h, -y], [x + 0.75, h, -y], 0.045, 8); k.verf([214, 214, 210], BIN.lak); if (laag) k.blok(x - 0.5, h + 0.03, -y - 0.03, x + 0.5, top, -y + 0.03, 'b'); else for (const u of [-0.6, 0.6]) k.blok(x + u - 0.01, h + 0.03, -y - 0.01, x + u + 0.01, top, -y + 0.01, 'bo'); }
  // leidingen en kabelgoten onder het plafond
  const buis = (y: number, h: number, r: number, kleur: Kleur, x0: number, x1: number, stap = 6) => { k.verf(kleur, BIN.lak).staaf([x0, h, -y], [x1, h, -y], r, r > 0.06 ? 12 : 6); for (let x = x0 + 2.2; x < x1; x += stap) { k.staaf([x - 0.05, h, -y], [x + 0.05, h, -y], r * 1.22, r > 0.06 ? 12 : 6); if (r > 0.05) k.blok(x - 0.01, h + r, -y - 0.01, x + 0.01, H, -y + 0.01, 'bo'); } };
  buis(55.4, 2.74, 0.1, [138, 142, 146], G.west, G.oost); buis(55.72, 2.8, 0.027, [222, 178, 32], G.west, G.oost, 4); buis(39.8, 2.76, 0.075, [30, 31, 33], G.west, G.atrium, 5); buis(30.4, 2.76, 0.055, [150, 152, 154], G.oostVoor, G.atrium, 5);
  const goot = (y: number, x0: number, x1: number) => { k.verf([172, 176, 178], BIN.goot).blok(x0, 2.68, -y - 0.17, x1, 2.7, -y + 0.17, 'lr').blok(x0, 2.7, -y - 0.17, x1, 2.76, -y - 0.155, 'lro').blok(x0, 2.7, -y + 0.155, x1, 2.76, -y + 0.17, 'lro'); for (let x = x0 + 1; x < x1; x += 4) for (const u of [-0.15, 0.15]) k.verf([150, 152, 154], BIN.lak).blok(x - 0.01, 2.7, -y + u - 0.01, x + 0.01, H, -y + u + 0.01, 'bo'); }; goot(46.6, G.west, G.oost); goot(40.4, G.west, G.atrium);
  // borden: ze wijzen de weg naar het atrium, en terug naar buiten
  bord(k, -43.2, 38.3, 0, 2.3, H, 'ATRIUM', 1); bord(k, -17.2, 37.1, -Math.PI / 2, 2.3, H, 'ATRIUM', 3); bord(k, -13.5, 53.3, 0, 2.3, H, 'ATRIUM', 1); bord(k, 30.9, 53.1, -Math.PI / 2, 2.3, H, 'ATRIUM', 1); bord(k, 6.5, 53.1, -Math.PI / 2, 2.32, H, 'ATRIUM', 0);
  bord(k, -9.5, 48.9, Math.PI / 2, 2.32, H, 'EXIT', 3); bord(k, -41.8, 37.1, Math.PI / 2, 2.32, H, 'EXIT', 3); bord(k, -48, 27.6, Math.PI, 2.3, H - 0.02, 'EXIT', 0);
  // de laadpalen: felgroene schilden met een wit autootje erop
  for (const v of LAADVAKKEN) { k.zet(v.x, 0, -G.voorAtrium - 0.02, Math.PI).verf(GROEN, BIN.lak); tablet(k, 0, 1.25, 0, 0.44, 1.02, 0.15, 0.2); k.verf(WIT, BIN.bord).blok(-0.1, 1.43, 0.15, 0.1, 1.49, 0.156, 'a').blok(-0.055, 1.49, 0.15, 0.06, 1.54, 0.156, 'a').blok(-0.012, 1.1, 0.15, 0.012, 1.34, 0.156, 'a').blok(-0.04, 1.3, 0.15, 0.04, 1.34, 0.156, 'a'); k.verf([24, 26, 28], BIN.lak).staaf([0.14, 0.95, 0.12], [0.2, 0.42, 0.16], 0.016, 5); k.staaf([0.2, 0.42, 0.16], [-0.05, 0.5, 0.2], 0.016, 5); }
  k.zet(29.9, 2.05, -G.voorAtrium - 0.02, Math.PI).verf([24, 120, 60], BIN.bord); tablet(k, 0, 0, 0, 0.7, 0.5, 0.03, 0.06, 2); k.verf(WIT, BIN.bord); k.drie([0.05, 0.19, 0.034], [-0.12, -0.03, 0.034], [0.01, -0.03, 0.034]).drie([-0.05, -0.19, 0.034], [0.12, 0.03, 0.034], [-0.01, 0.03, 0.034]); k.zet();
  // nooduitgangen en brandblussers
  for (const [x, y, r] of [[38.9, 43.3, Math.PI], [48.9, 51, -Math.PI / 2], [-14.6, 19, -Math.PI / 2], [-75.9, 35, Math.PI / 2]]) { k.zet(x, 2.3, -y, r).verf([0, 132, 72], BIN.bord).blok(-0.28, 0, 0, 0.28, 0.24, 0.06).verf(WIT, BIN.bord); pijl(k, 0.13, 0.12, 0.064, 0.17, 2); k.blok(-0.17, 0.05, 0.06, -0.07, 0.19, 0.064, 'a'); } k.zet();
  KOLOMMEN.forEach(([x, y], i) => { if (i % 7 !== 3) return; k.zet(x, 0, -y).verf([176, 18, 20], BIN.lak).ring(0, 0.34, 0.075, 0.075, 0.75, 1.2, 10, 0, true).ring(0, 0.34, 0.075, 0.03, 1.2, 1.27, 10).verf([22, 22, 24], BIN.lak).ring(0, 0.34, 0.03, 0.03, 1.27, 1.33, 6).verf([176, 18, 20], BIN.bord).blok(-0.11, 1.62, 0.25, 0.11, 1.84, 0.26); }); k.zet();
  // het vak voor drones: een heel klein toestel op een heel groot vak
  const [dx, dy] = DRONEVAK; k.matrix(new Matrix4().makeRotationX(-Math.PI / 2).setPosition(dx, 0.036, -dy)).verf([242, 196, 40], BIN.bord); tekst(k, 'DRONES', 0, -1.7, 0, 0.42); k.verf(WIT, BIN.bord); for (let i = 0; i < 24; i++) { const [a, b] = [i, i + 0.62].map(j => (j / 24) * Math.PI * 2), q = (r: number, t: number): P3 => [Math.cos(t) * r, 0.5 + Math.sin(t) * r, 0]; k.vlak(q(0.86, a), q(0.94, a), q(0.94, b), q(0.86, b)); }
  k.zet(dx, 0.03, -dy - 0.5, 0.5).verf([240, 128, 40], BIN.lak).blok(-0.09, 0.07, -0.13, 0.09, 0.14, 0.13).verf([26, 28, 32], BIN.lak); for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.staaf([u * 0.06, 0.1, v * 0.08], [u * 0.2, 0.12, v * 0.2], 0.014, 4).ring(u * 0.2, v * 0.2, 0.022, 0.022, 0.05, 0.15, 6).ring(u * 0.2, v * 0.2, 0.12, 0.12, 0.15, 0.155, 14).schijf(u * 0.2, 0.155, v * 0.2, 0.12, 14); k.zet();
  // de geparkeerde auto's: een onderstel en een cabine om tegenaan te botsen
  for (const v of VAKKEN) if (v.bezet) hard.blok(v.x - 0.92, 0, -v.y - 2.25, v.x + 0.92, 0.95, -v.y + 2.25, 'o').blok(v.x - 0.8, 0.95, -v.y - 1.3, v.x + 0.8, 1.5, -v.y + 1.3, 'o');
  return { beeld: k, hard };
}

/** Wat je van buiten ziet: borden boven de ingang, open hekken, slagbomen en palen. Dit hoort bij het gewone detail van de stad. */
export function garagepoort(b: Bouwer) {
  const [[ax, ay], [bx, by]] = INGANG.knik, l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l, draai = Math.atan2(uy, ux), plek = (t: number, uit: number, h: number, r = 0) => b.zet(ax + ux * t + uy * uit, h, -(ay + uy * t - ux * uit), draai + r); // `uit` meter voor de muur
  const plaat = (t: number, woord: string, kant: number) => { const w = tekstBreed(woord, 0.3) + 1.5; plek(t, 0.03, 2.56).verf(BLAUW, MAT.glans).blok(-w / 2, 0, 0, w / 2, 0.62, 0.05).verf(WIT, MAT.lamp); tekst(b, woord, 0.28, 0.16, 0.055, 0.3, 0.32, 0.12); pijl(b, -w / 2 + 0.4, 0.31, 0.055, 0.42, kant); };
  plaat(2.6, 'GARAGE', 2); plaat(12.4, 'GARAGE', 2); plek(7.5, 0.03, 2.5).verf([176, 24, 28], MAT.glans).ring(0, 0, 0.001, 0.36, 0, 0, 3); b.rondel(0, 0.37, 0.05, 0.37, 24); b.verf(WIT, MAT.glans).rondel(0, 0.37, 0.056, 0.29, 24).verf([20, 20, 22], MAT.lamp); tekst(b, '2,2', 0, 0.27, 0.062, 0.2, 0.3, 0.13);
  const hek = (t0: number, t1: number) => { plek(0, -0.35, 0).verf([206, 208, 206], MAT.glans).blok(t0, 0.08, -0.03, t1, 0.16, 0.03).blok(t0, 2.16, -0.03, t1, 2.24, 0.03); for (let t = t0 + 0.05; t < t1; t += 0.13) b.blok(t - 0.014, 0.16, -0.014, t + 0.014, 2.16, 0.014, 'bo'); }; hek(-2.4, 1.1); hek(l - 0.9, l + 4.0);
  for (const t of [1.6, 4.6, 10.4, 15.4]) plek(t, 1.6, 0).verf([232, 184, 30], MAT.glans).ring(0, 0, 0.07, 0.07, 0, 1.02, 10, 0, true).schijf(0, 1.02, 0, 0.07, 10);
  for (const [t, r] of [[4.6, 0.12], [15.4, -0.12]]) { plek(t, 2.3, 0).verf([226, 228, 228], MAT.glans).blok(-0.14, 0, -0.17, 0.14, 1.08, 0.17); for (let i = 0; i < 9; i++) b.verf(i % 2 ? [196, 28, 32] : [240, 240, 240], MAT.glans).staaf([Math.sin(r) * i * 0.3, 1.0 + i * 0.3, 0.2], [Math.sin(r) * (i + 1) * 0.3, 1.3 + i * 0.3, 0.2], 0.035, 5); }
  for (const [t, uit] of [[0.6, 2.5], [1.5, 3.1], [2.5, 3.4]]) plek(t, uit, 0).verf([30, 30, 32], MAT.mat).blok(-0.17, 0, -0.17, 0.17, 0.03, 0.17).verf([236, 92, 26], MAT.mat).ring(0, 0, 0.13, 0.02, 0.03, 0.56, 10).verf([244, 244, 244], MAT.lamp).ring(0, 0, 0.092, 0.068, 0.2, 0.3, 10);
  b.zet();
}
