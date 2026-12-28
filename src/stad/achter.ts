// Achter de Sint-Jan: de Latijnse School met het Koetshuis aan de Groeneweg, en het Swanenburghshofje ertegenover. Breedte, goot en nok komen uit 3DBAG; de indeling en de opschriften komen van foto's in de beeldbank van de Rijksdienst voor het Cultureel Erfgoed.
// In het hofje wonen mensen: de deuren zijn dicht, er staan geen nummers en er loopt niemand in de tuin.
import { dak, kapel } from './bekend';
import { ei } from './grapfiguren';
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { anker, balk, banden, blokboog, GOUD, IJZER, kozijn, lijst, type Lijn2, type Muur, om, opGevel, plak, type Punt, rol, schijfje, WIT } from './gevelhulp';
import { VERF, type Icoon } from './icoon';
import { boogLijn, wand, type Gat } from './landmarks';
import { tekst } from './letters';
import { kamer } from './marktpanden';

const BAK = MAT.baksteen, ZAND: Kleur = [186, 176, 154], HARD: Kleur = [134, 128, 116], RAND: Kleur = [230, 225, 211], GROEN: Kleur = [32, 48, 41], PAN: Kleur = [70, 66, 65];
const open = (x: number, b: number, onder: number, top: number, boog = 0): Gat => ({ x, b, onder, top, boog, rond: boog > 0, leeg: true, kruis: false });
/** Schuifraam in een brede witte omlijsting, met een kamer erachter. Het glas hoort bij de muur, zodat er niemand naar binnen vliegt. */
function raam(k: Bouwer, los: Bouwer, g: Gat, z: number, kol: number, rij: number[], rand = 0.1) {
  kamer(k, g, z); kozijn(los, g, z + 0.005, WIT, kol, rij, 0.07); if (!rand) return; const l = g.x - g.b / 2 - rand, r = g.x + g.b / 2 + rand; los.verf(RAND); om(los, g, rand, 0.03, true); los.blok(l, g.onder - rand, 0, r, g.onder, 0.06, 'a');
}
/** Dichte deur van brede planken in een gat. */
function planken(k: Bouwer, los: Bouwer, g: Gat, z: number, kleur: Kleur, n: number) {
  const L = boogLijn(g, g.boog ? 8 : 1), l = g.x - g.b / 2; k.verf(kleur); for (let i = 0; i < L.length - 1; i++) k.vlak([L[i][0], g.onder, z], [L[i + 1][0], g.onder, z], [L[i + 1][0], L[i + 1][1], z], [L[i][0], L[i][1], z]);
  los.verf([kleur[0] * 0.55, kleur[1] * 0.55, kleur[2] * 0.55]); for (let i = 1; i < n; i++) { const x = l + (g.b * i) / n, t = g.top - (g.boog ?? 0); los.vlak([x - 0.009, g.onder, z + 0.006], [x + 0.009, g.onder, z + 0.006], [x + 0.009, t, z + 0.006], [x - 0.009, t, z + 0.006]); }
}

// ---------------------------------------------------------------- Latijnse School: het vroegere klooster van de Cellebroeders, vanaf 1666 school. Links het Koetshuis uit 1899.
const SCHOOL: [Punt, Punt] = [[278.52, -100.52], [281.25, -123.74]], KOETS: [Punt, Punt] = [[278.02, -93.92], [278.5, -100.5]], LAAG: [Punt, Punt] = [[281.3, -123.82], [282.92, -130.65]], KOETSNOORD: [Punt, Punt] = [[282.75, -92.55], [278.05, -93.95]];

function koetshuis(k: Bouwer, los: Bouwer) {
  const S: Muur = [[150, 86, 66], BAK], DONKER: Kleur = [112, 64, 50], w = opGevel(k, ...KOETS), c = w / 2, X = [1.8, w - 1.96]; opGevel(los, ...KOETS);
  const deuren = X.map(x => open(x, 1.44, 0.02, 3.28, 0.7)), ramen = X.map(x => open(x, 1.54, 5.22, 7.36)), zolder = open(c, 0.76, 8.62, 10.02, 0.14), trap: Lijn2 = [[c, 9.5], [2.62, 10.28], [1.93, 11.05], [1.25, 11.8]];
  wand(k, 0, w, 0, 4, deuren, S, 0.24); wand(k, 0, w, 4, 8.45, ramen, S, 0.16); wand(k, c - 1.25, c + 1.25, 8.45, 11.8, [zolder], S, 0.16); k.verf(...S).blok(c - 1.25, 8.2, -0.34, c + 1.25, 11.8, -0.01, 'vo');
  trap.forEach(([h, t], i) => { const n = trap[i + 1]?.[0] ?? 0; for (const s of [-1, 1]) { const a = c + s * h, b = c + s * n; if (n) k.verf(...S).blok(Math.min(a, b), 8.45, -0.34, Math.max(a, b), t, 0, 'o'); k.verf(HARD, MAT.steen).blok(Math.min(a + s * 0.06, b), t, -0.4, Math.max(a + s * 0.06, b), t + 0.13, 0.08, ''); } });
  k.verf(...S).blok(c - 0.34, 11.93, -0.3, c + 0.34, 12.5, 0.1, 'o').verf(HARD, MAT.steen).blok(c - 0.44, 12.5, -0.38, c + 0.44, 12.63, 0.18).blok(c - 0.2, 12.63, -0.2, c + 0.2, 12.9, 0.06, 'o').blok(c - 0.29, 12.9, -0.27, c + 0.29, 13.02, 0.12); los.verf(...S).blok(c - 0.3, 10.5, 0, c + 0.3, 11.93, 0.1, 'a').verf(HARD, MAT.steen).blok(c - 0.34, 10.36, 0, c + 0.34, 10.5, 0.14, 'a');
  for (const s of [-1, 1]) rol(los, c + s * 0.36, 12.72, 0.1, HARD, -0.1, 0.1);
  // lichte banden, en bogen met om en om natuursteen
  banden(los, 0, w, [3.94, 5.02, 7.2, 8.34], [...deuren, ...ramen], ZAND); for (const [y, h] of [[9.3, 3.2], [10.1, 2.5]]) banden(los, c - h, c + h, [y], [zolder], ZAND); los.verf(ZAND, MAT.steen);
  for (const g of ramen) { const b: Gat = { ...g, onder: 7.36, top: 8.02, boog: 0.62 }, A = boogLijn(b, 8); los.verf(DONKER, BAK); for (let i = 0; i < 8; i++) los.vlak([A[i][0], 7.36, 0.012], [A[i + 1][0], 7.36, 0.012], [A[i + 1][0], A[i + 1][1], 0.012], [A[i][0], A[i][1], 0.012]); blokboog(los, g.x, g.b + 0.02, 7.4, 0.62, 0.25, 9, i => i % 2 === 0, ZAND, [140, 78, 60], 0.02); raam(k, los, g, -0.15, 4, [-0.62, 0.81], 0); los.verf([84, 60, 50], MAT.steen).blok(g.x - 0.9, 5.08, 0, g.x + 0.9, 5.22, 0.12, 'a'); }
  blokboog(los, c, 0.8, 9.88, 0.16, 0.2, 5, i => i % 2 === 0, ZAND, [140, 78, 60], 0.02); raam(k, los, zolder, -0.15, 2, [-0.6], 0);
  for (const g of deuren) { // koetsdeuren met schuine planken en een waaier van glas erboven
    blokboog(los, g.x, 1.46, 2.58, 0.71, 0.28, 9, i => i % 2 === 0, ZAND, [140, 78, 60], 0.03); planken(k, los, { ...g, top: 2.56, boog: 0 }, -0.23, GROEN, 2); kamer(k, { ...g, onder: 2.56 }, -0.23); los.verf(WIT).blok(g.x - 0.72, 2.52, -0.24, g.x + 0.72, 2.66, -0.12, 'alr'); for (const a of [0.14, 0.32, 0.5, 0.68, 0.86]) los.staaf([g.x, 2.66, -0.2], [g.x + Math.cos(a * Math.PI) * 0.7, 2.62 + Math.sin(a * Math.PI) * 0.62, -0.2], 0.02, 3);
    los.verf([48, 68, 58]); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = 0.2 + i * 0.31; balk(los, g.x + s * 0.08, u, g.x + s * 0.64, u + 0.36, 0.026, -0.23, -0.215); } los.verf(IJZER, MAT.glans).blok(g.x + 0.06, 1.05, -0.23, g.x + 0.1, 1.22, -0.17, 'a');
  }
  for (const [a, b] of [[0, X[0] - 0.8], [X[0] + 0.8, X[1] - 0.8], [X[1] + 0.8, w]]) k.verf([124, 70, 54], BAK).blok(a, 0, 0, b, 0.86, 0.09, 'ao').verf(HARD, MAT.steen).blok(a, 0.86, 0, b, 0.95, 0.12, 'ao').blok(a, 0, 0, b, 0.14, 0.13, 'ao');
  los.verf(ZAND, MAT.steen).blok(c - 0.33, 1.56, 0, c + 0.25, 2.02, 0.05, 'a').verf([84, 78, 68]); tekst(los, '1899', c - 0.04, 1.69, 0.056, 0.2, 0.3, 0.12);
  for (const x of [0.36, c, w - 0.36]) for (const y of [4.28, 7.5]) anker(los, x, y, 0.62); for (const [x, y] of [[c - 1.95, 9.05], [c + 1.95, 9.05], [c, 10.8]]) anker(los, x, y, 0.62, x === c ? 0.15 : 0.05);
  // zwarte pannen op het dak, en een witte goot langs de noordkant
  k.verf(PAN, MAT.lei); dak(k, [282.75, -92.55, 8.5], [278.05, -93.95, 8.29], [278.32, -97.15, 11.25], [283.12, -95.65, 11.37]); dak(k, [283.12, -95.65, 11.37], [278.32, -97.15, 11.25], [278.62, -100.45, 8.12], [281.45, -99.75, 8.04]); const n = opGevel(k, ...KOETSNOORD); k.verf(RAND).blok(0, 7.92, 0, n - 0.05, 8.36, 0.2, 'a');
}

/** Kapiteel met twee kransen bladeren, dat naar boven toe breder wordt. */
function kapiteel(k: Bouwer, x: number, y: number, b: number, h: number, z: number, kleur: Kleur) {
  const D: Kleur = [kleur[0] * 0.7, kleur[1] * 0.68, kleur[2] * 0.64], a = b / 2, e = a + 0.06; k.verf(D, MAT.steen).vlak([x - a, y, z], [x + a, y, z], [x + e, y + h, z + 0.05], [x - e, y + h, z + 0.05]).vlak([x - a, y, 0], [x - a, y, z], [x - e, y + h, z + 0.05], [x - e, y + h, 0]).vlak([x + a, y, z], [x + a, y, 0], [x + e, y + h, 0], [x + e, y + h, z + 0.05]).verf(kleur, MAT.steen);
  for (const [v, n, u] of [[0, 4, 0.03], [0.38, 3, 0.06]]) for (let i = 0; i < n; i++) { const m = x - a + (b * (i + 0.5)) / n, d = b / n / 2, y0 = y + h * v, y1 = y0 + h * 0.42; k.vlak([m - d * 0.5, y0, z + 0.012], [m + d * 0.5, y0, z + 0.012], [m + d, y1 - 0.05, z + u], [m - d, y1 - 0.05, z + u]).drie([m - d, y1 - 0.05, z + u], [m + d, y1 - 0.05, z + u], [m, y1 + 0.03, z + u + 0.05]); }
  for (const s of [-1, 1]) schijfje(k, x + s * (e - 0.05), y + h * 0.84, 0.05, 0, z + 0.09, 8); k.blok(x - e - 0.02, y + h - 0.04, 0, x + e + 0.02, y + h, z + 0.08, 'a');
}
/** De schoolpoort uit 1666: pilasters, een fries met een Latijns gedicht, en een venster met boeken en vruchten onder een driehoekig fronton. */
function schoolpoort(k: Bouwer, los: Bouwer, m: number) {
  const DIEP: Kleur = [116, 108, 94]; k.verf(ZAND, MAT.steen); for (const s of [-1, 1]) k.blok(m + s * 0.83 - 0.21, 0, 0, m + s * 0.83 + 0.21, 0.32, 0.19, 'ao').blok(m + s * 0.83 - 0.18, 0.32, 0, m + s * 0.83 + 0.18, 1.83, 0.14, 'ao');
  for (const s of [-1, 1]) kapiteel(los, m + s * 0.83, 1.8, 0.36, 0.36, 0.14, ZAND);
  k.verf(ZAND, MAT.steen).blok(m - 1.04, 2.16, 0, m + 1.04, 2.22, 0.17, 'a').blok(m - 1.06, 2.22, 0, m + 1.06, 2.28, 0.2, 'a').blok(m - 1.09, 2.28, 0, m + 1.09, 2.34, 0.25, 'a').blok(m - 1.03, 2.34, 0, m + 1.03, 2.6, 0.17, 'a').blok(m - 1.08, 2.6, 0, m + 1.08, 2.66, 0.23, 'a').blok(m - 1.16, 2.66, 0, m + 1.16, 2.74, 0.33, 'a').blok(m - 1.25, 2.74, 0, m + 1.25, 2.86, 0.42, 'a');
  los.verf([64, 58, 50]); tekst(los, 'PRAESIDIUM.ATQUE.DECUS.QUAE.SUNT.ET.GAUDIA.VITAE', m, 2.485, 0.177, 0.062, 0.15, 0.12); tekst(los, 'FORMANT.HIC.ANIMOS.GRAECA.LATINA.RUDES', m, 2.38, 0.177, 0.062, 0.2, 0.12);
  // het venster: twee lichten met vier ruitjes, tussen stijlen van natuursteen
  k.verf(ZAND, MAT.steen).blok(m - 0.86, 2.86, 0, m - 0.7, 3.9, 0.13, 'aob').blok(m + 0.7, 2.86, 0, m + 0.86, 3.9, 0.13, 'aob').blok(m - 0.09, 2.86, 0, m + 0.09, 3.82, 0.13, 'aob').blok(m - 0.7, 3.8, 0, m + 0.7, 3.9, 0.13, 'alrb');
  for (const s of [-1, 1]) { const g = open(m + s * 0.395, 0.61, 2.88, 3.8); kamer(los, g, 0.03); los.verf([54, 66, 58]); for (const [a, b, c, d] of [[-0.305, 2.88, -0.24, 3.8], [0.24, 2.88, 0.305, 3.8], [-0.24, 2.88, 0.24, 2.98], [-0.24, 3.74, 0.24, 3.8], [-0.018, 2.98, 0.018, 3.74], [-0.24, 3.34, 0.24, 3.376]]) los.vlak([g.x + a, b, 0.07], [g.x + c, b, 0.07], [g.x + c, d, 0.07], [g.x + a, d, 0.07]); }
  // slingers van vruchten, bloemen en boeken naast het venster
  const BLAD: Kleur = [164, 151, 124], STEEN: Kleur = [148, 136, 111];
  for (const s of [-1, 1]) {
    const U = (u: number) => m + s * u, om = [[1.06, 2.82], [1.2, 2.86], [1.24, 2.98], [1.19, 3.1], [1.14, 3.2], [1.19, 3.34], [1.15, 3.5], [1.09, 3.62], [1.08, 3.76], [0.99, 3.92], [0.9, 3.88], [0.88, 3.4], [0.88, 3.1], [0.9, 2.88]].map(([u, y]): [number, number] => [U(u), y]);
    los.verf(STEEN, MAT.steen); plak(los, s > 0 ? om : om.reverse(), 0.01, 0.045, [U(1.01), 3.36]); // de slinger is uit één stuk steen gehakt
    los.verf(BLAD, MAT.steen); for (const [u, y, a, b] of [[1.18, 3.08, 0.05, 0.075], [0.92, 3.06, 0.045, 0.08], [1.13, 3.39, 0.06, 0.075], [0.91, 3.44, 0.04, 0.085], [1.09, 3.6, 0.05, 0.07], [0.92, 3.68, 0.035, 0.07], [1.02, 3.85, 0.045, 0.06], [1.13, 2.87, 0.07, 0.045]]) ei(los, U(u), y, 0.045, a, b, 0.022, 7, 4);
    los.verf(ZAND, MAT.steen); for (const [u, y, r] of [[0.94, 2.93, 0.066], [1.19, 2.95, 0.05], [0.93, 3.33, 0.042], [1.14, 3.3, 0.036], [0.92, 3.57, 0.038], [1.06, 3.72, 0.03], [0.93, 3.83, 0.028]]) ei(los, U(u), y, 0.045, r, r, 0.034, 9, 4); // vruchten
    for (const [u, y, r] of [[1.06, 3.0, 0.1], [1.01, 3.49, 0.084], [0.98, 3.74, 0.058]]) { los.verf(ZAND, MAT.steen); for (let i = 0; i < 5; i++) { const h = (i / 5) * Math.PI * 2 + y; ei(los, U(u) + Math.cos(h) * r * 0.56, y + Math.sin(h) * r * 0.56, 0.05, r * 0.46, r * 0.46, 0.022, 8, 4); } los.verf(BLAD, MAT.steen); ei(los, U(u), y, 0.066, r * 0.3, r * 0.3, 0.018, 7, 3); } // bloemen met een hart
    for (const [u, y, h] of [[1.0, 3.17, 0.1], [1.03, 3.245, -0.12]]) { const c = Math.cos(h), e = Math.sin(h), p = (a: number, b: number): [number, number] => [U(u) + a * c - b * e, y + a * e + b * c], K = (a: number, b: number, d: number, z0: number, z1: number) => plak(los, [p(a, -d), p(b, -d), p(b, d), p(a, d)], z0, z1); los.verf(ZAND, MAT.steen); K(-0.13, 0.12, 0.036, 0.03, 0.095); los.verf(BLAD, MAT.steen); K(-0.09, 0.122, 0.02, 0.08, 0.099); } // twee dichte boeken op elkaar
  }
  // het fronton, met het jaar 1666 in de oude schrijfwijze
  k.verf(ZAND, MAT.steen).blok(m - 1, 3.9, 0, m + 1, 3.98, 0.2, 'a').blok(m - 1.1, 3.98, 0, m + 1.1, 4.1, 0.34, 'a').verf([160, 150, 130], MAT.steen).drie([m - 1, 4.1, 0.1], [m + 1, 4.1, 0.1], [m, 4.62, 0.1]).verf(ZAND, MAT.steen); balk(k, m - 1.14, 4.07, m, 4.64, 0.13, 0, 0.36); balk(k, m, 4.64, m + 1.14, 4.07, 0.13, 0, 0.36); los.verf(DIEP, MAT.steen); balk(los, m - 0.98, 4.09, m, 4.58, 0.05, 0.1, 0.24); balk(los, m, 4.58, m + 0.98, 4.09, 0.05, 0.1, 0.24);
  los.verf([64, 58, 50]); tekst(los, 'ANNO', m, 4.3, 0.107, 0.1, 0.3, 0.11); tekst(los, 'CIƆIƆCLXVI', m, 4.15, 0.107, 0.105, 0.22, 0.11);
  // de deur met rijen nagels, op een stenen dorpel
  planken(k, los, open(m, 1.3, 0.14, 2.16), -0.14, [38, 44, 42], 2); k.verf([176, 170, 156], MAT.steen).blok(m - 0.65, 0, -0.16, m + 0.65, 0.14, 0.06, 'ao'); los.verf([92, 92, 88], MAT.glans); for (const y of [0.42, 0.54, 0.96, 1.08, 1.5, 1.62, 1.98]) for (let i = 0; i < 12; i++) { const x = m - 0.58 + (i * 1.16) / 11; los.vlak([x, y - 0.016, -0.125], [x + 0.016, y, -0.125], [x, y + 0.016, -0.125], [x - 0.016, y, -0.125]); } los.verf(GOUD, MAT.glans).blok(m - 0.24, 1.72, -0.14, m - 0.02, 1.77, -0.11, 'a');
}

function school(k: Bouwer, los: Bouwer) {
  koetshuis(k, los); const S: Muur = [[116, 80, 65], BAK], w = opGevel(k, ...SCHOOL), H = 7.95; opGevel(los, ...SCHOOL);
  const poort = open(1.55, 1.16, 0.02, 2.08, 0.36), tralie = open(1.46, 1.24, 3.1, 4.2), deur = open(16.2, 1.3, 0.02, 2.16), klein = open(17.86, 0.76, 1.2, 2.42);
  const laag = [[4.4, 1.46, 0.97], [7, 1.46, 0.97], [10.3, 1.74, 0.55], [13.2, 1.74, 0.55], [19.85, 1.3, 0.55], [21.7, 1.3, 0.55]].map(([x, b, y]) => open(x, b, y, 3.6)), groot = [1.7, 4.3].map(x => open(x, 1.32, 5.05, 7.18)), hoog = [[7, 5.55, 6.3], [10.35, 5.1, 6.05], [13.5, 5.05, 5.95], [17.6, 4.95, 5.9], [19.85, 4.95, 5.95], [22.2, 4.95, 5.95]].map(([x, y, t]) => open(x, 0.7, y, t));
  wand(k, 0, 2.9, 0, 2.8, [poort], S, 0.3); wand(k, 0, 2.9, 2.8, 4.6, [tralie], S, 0.16); wand(k, 0, 2.9, 4.6, H, [groot[0]], S, 0.16); wand(k, 2.9, w, 0, 4.4, [...laag, deur, klein], S, 0.16); wand(k, 2.9, w, 4.4, H, [groot[1], ...hoog], S, 0.16);
  k.verf(...S).vlak([0, H - 0.1, -0.02], [7.4, H - 0.1, -0.02], [7.4, H, -0.02], [0, 8.52, -0.02]);
  for (const g of [...laag, ...groot]) raam(k, los, g, -0.15, 4, g.b > 1.7 ? [-0.68, 0.34] : [0.25, -0.5, 0.75]); for (const g of [...hoog, klein]) raam(k, los, g, -0.15, 2, [0.5], 0.14);
  raam(k, los, tralie, -0.15, 5, [0.33, 0.66]); los.verf(IJZER, MAT.glans); for (const u of [-0.42, -0.21, 0, 0.21, 0.42]) los.blok(1.46 + u - 0.016, 3.1, -0.06, 1.46 + u + 0.016, 4.2, -0.03, 'aob');
  // de laatgotische poort: een korfboog van versleten steen, met een gedenksteen erboven
  planken(k, los, poort, -0.29, [42, 38, 34], 5); los.verf(HARD, MAT.steen); om(los, poort, 0.2, 0.07, true); los.blok(0.67, 0, 0, 0.97, 0.5, 0.12, 'ao').blok(2.13, 0, 0, 2.43, 0.5, 0.12, 'ao').blok(0.71, 1.62, 0, 0.98, 1.84, 0.11, 'a').blok(2.12, 1.62, 0, 2.39, 1.84, 0.11, 'a').blok(1.07, 2.34, 0, 2.03, 2.82, 0.08, 'a').verf([104, 98, 86], MAT.steen).vlak([1.15, 2.42, 0.084], [1.95, 2.42, 0.084], [1.95, 2.74, 0.084], [1.15, 2.74, 0.084]).verf(IJZER, MAT.glans).blok(1.9, 0.98, -0.29, 1.96, 1.14, -0.24, 'a');
  schoolpoort(k, los, 16.2);
  // witte goot over de hele lengte, een regenpijp met trechter, en rechte ankers
  k.verf(RAND).blok(-0.05, 7.58, 0, w + 0.1, 7.7, 0.12, 'a').blok(-0.05, 7.7, -0.1, w + 0.14, 8.02, 0.34, 'a'); los.verf([78, 54, 44]).vlak([0, 7.34, 0.012], [w, 7.34, 0.012], [w, 7.58, 0.012], [0, 7.58, 0.012]).verf(RAND).ring(14.65, 0.1, 0.055, 0.055, 0, 7.3, 6).ring(14.65, 0.13, 0.06, 0.15, 7.3, 7.62, 6);
  los.verf(IJZER, MAT.glans); for (const x of [0.3, 2.95, 5.65, 8.6, 11.8, 15.1, 18.75, 20.8, w - 0.3]) for (const y of [4.02, 6.42]) los.blok(x - 0.022, y, 0, x + 0.022, y + 0.8, 0.05, 'ab');
  for (const x of [6, 17.5]) kapel(k, x, 9, -0.7, 1.15, 1.3, RAND, 1); k.verf(...S).blok(9.5, 11.9, -3.6, 10.3, 14, -2.95, 'o').verf(HARD, MAT.steen).blok(9.44, 14, -3.66, 10.36, 14.12, -2.89).verf([150, 88, 66]).ring(9.75, -3.28, 0.11, 0.1, 14.12, 14.42, 7).ring(10.05, -3.28, 0.11, 0.1, 14.12, 14.42, 7);
  { // de lage vleugel ernaast: gepleisterd, met vier hoge vensters onder een goot op klossen
    const P: Muur = [[206, 200, 186], MAT.pleister], n = opGevel(k, ...LAAG), G = [1.05, 2.68, 4.31, 5.94].map(x => open(x, 1.02, 0.5, 3.3)); opGevel(los, ...LAAG); wand(k, 0, n, 0, 4.5, G, P, 0.15); for (const g of G) raam(k, los, g, -0.14, 4, [0.25, -0.5, 0.75], 0.08); lijst(k, 0, n, 4.62, 0.34, RAND, 0.6, MAT.mat, P[0]); k.verf([150, 146, 136], MAT.steen).blok(0, 0, 0, n, 0.4, 0.05, 'ao');
  }
}

// ---------------------------------------------------------------- Swanenburghshofje, 1692: het voorhuis met de poort, en twee rijen huisjes aan een tuin
const VOOR: [Punt, Punt] = [[274.48, -143.95], [273.7, -135.78]], NOORDRIJ: [Punt, Punt] = [[247.8, -141.4], [269.23, -139.32]], ZUIDRIJ: [Punt, Punt] = [[268.77, -145.98], [251.3, -147.05]], KOP: [Punt, Punt] = [[269.73, -139.28], [270.2, -144.38]];
const HOFSTEEN: Muur = [[146, 100, 82], BAK];
/** Witte houten goot op een brede plank, zoals overal in het hofje. */
const hofgoot = (k: Bouwer, w: number, y: number) => k.verf(RAND).blok(-0.04, y - 0.42, 0, w + 0.04, y - 0.12, 0.05, 'a').blok(-0.06, y - 0.12, -0.08, w + 0.06, y, 0.24, 'a');
/** Een rij van n huisjes: deur met bovenlicht en een schuifraam, om en om gespiegeld. */
function huisjes(k: Bouwer, los: Bouwer, a: [Punt, Punt], n: number, H: number) {
  const w = opGevel(k, ...a), m = w / n; opGevel(los, ...a); const deuren = Array.from({ length: n }, (_, i) => open(i * m + (i % 2 ? m - 0.72 : 0.72), 0.82, 0.06, 2.3)), ramen = deuren.map((d, i) => open(d.x + (i % 2 ? -1.62 : 1.62), 1.12, 0.78, 2.3)); wand(k, 0, w, 0, H, [...deuren, ...ramen], HOFSTEEN, 0.14);
  for (const g of deuren) { planken(k, los, { ...g, top: 1.96 }, -0.13, GROEN, 1); kamer(k, { ...g, onder: 1.96 }, -0.13); los.verf(RAND).blok(g.x - 0.41, 1.92, -0.14, g.x + 0.41, 2, -0.07, 'alr'); om(los, g, 0.08, 0.025, true); los.verf([44, 64, 54]); for (const [u, v] of [[0.16, 0.8], [0.96, 1.8]]) los.blok(g.x - 0.29, u, -0.13, g.x + 0.29, v, -0.112, 'a'); los.verf(GOUD, MAT.glans).blok(g.x + 0.26, 0.98, -0.13, g.x + 0.31, 1.06, -0.08, 'a').verf(HARD, MAT.steen).blok(g.x - 0.5, 0, 0, g.x + 0.5, 0.06, 0.3, 'ao'); }
  for (const g of ramen) raam(k, los, g, -0.13, 3, [0.33, -0.66], 0.08); hofgoot(k, w, H); k.verf([92, 66, 56], BAK).blok(0, 0, 0, w, 0.3, 0.03, 'ao'); los.verf([112, 118, 120], MAT.glans); for (let i = 0; i <= n; i += 2) los.ring(Math.min(w - 0.06, Math.max(0.06, i * m)), 0.07, 0.04, 0.04, 0, H - 0.1, 6);
}
function hofje(k: Bouwer, los: Bouwer) {
  const w = opGevel(k, ...VOOR), deur = open(3.96, 0.88, 0.02, 2.8, 0.44), ramen = [open(1.85, 1.2, 0.5, 2.55), open(6.3, 1.36, 0.45, 2.6)]; opGevel(los, ...VOOR); wand(k, 0, w, 0, 3.2, [deur, ...ramen], HOFSTEEN, 0.15); for (const g of ramen) raam(k, los, g, -0.14, 2, [-0.62], 0.1);
  // de witte poort: een ronde boog met een sluitsteen, de naam op de bovendorpel en een waaier erboven
  planken(k, los, { ...deur, top: 2.18, boog: 0 }, -0.14, [66, 74, 70], 6); kamer(k, { ...deur, onder: 2.18 }, -0.14); los.verf(RAND, MAT.steen); om(los, deur, 0.17, 0.06, true); los.vlak([3.89, 2.74, 0.1], [4.03, 2.74, 0.1], [4.08, 3.02, 0.1], [3.84, 3.02, 0.1]).blok(3.4, 2.14, -0.06, 4.52, 2.29, 0.1, 'a').verf([62, 58, 52]); tekst(los, '16 HET SWANENBURGHSHOF 92', 3.96, 2.185, 0.106, 0.062, 0.16, 0.12);
  los.verf(WIT); for (let i = 1; i < 10; i++) { const h = (i / 10) * Math.PI; los.staaf([3.96 + Math.cos(h) * 0.12, 2.3 + Math.sin(h) * 0.12, -0.12], [3.96 + Math.cos(h) * 0.42, 2.32 + Math.sin(h) * 0.42, -0.12], 0.011, 3); } schijfje(los, 3.96, 2.3, 0.12, -0.14, -0.11, 10); los.verf(HARD, MAT.steen).blok(3.4, 0, 0, 4.52, 0.05, 0.25, 'ao');
  lijst(k, 0, w, 3.36, 0.3, RAND, 0.7, MAT.mat, HOFSTEEN[0]); k.verf([92, 66, 56], BAK).blok(0, 0, 0, 3.35, 0.3, 0.03, 'ao').blok(4.57, 0, 0, w, 0.3, 0.03, 'ao'); los.verf([112, 118, 120], MAT.glans).ring(w - 0.08, 0.08, 0.045, 0.045, 0, 3, 6);
  huisjes(k, los, NOORDRIJ, 6, 2.95);
  { // de achterkant van het voorhuis, met de donkere doorgang naar de straat
    const n = opGevel(k, ...KOP), gang = open(0.95, 1.14, 0.02, 2.32, 0.45), d = open(2.5, 0.84, 0.06, 2.3), r = open(3.95, 1.24, 0.78, 2.3); opGevel(los, ...KOP); wand(k, 0, n, 0, 3, [gang, d, r], HOFSTEEN, 0.14); planken(k, los, gang, -0.9, [38, 34, 32], 1); k.verf([96, 72, 62], BAK).vlak([0.38, 0, -0.14], [0.38, 0, -0.9], [0.38, 1.9, -0.9], [0.38, 1.9, -0.14]).vlak([1.52, 0, -0.9], [1.52, 0, -0.14], [1.52, 1.9, -0.14], [1.52, 1.9, -0.9]);
    planken(k, los, { ...d, top: 1.96 }, -0.13, GROEN, 1); kamer(k, { ...d, onder: 1.96 }, -0.13); los.verf(RAND); om(los, d, 0.08, 0.025, true); raam(k, los, r, -0.13, 3, [0.33, -0.66], 0.08); hofgoot(k, n, 3.05);
  }
}
/** De zuidrij, met de tuin ertussen: twee perken achter een laag houten hekje, langs de paadjes voor de deuren. */
function zuidrij(k: Bouwer, los: Bouwer) {
  huisjes(k, los, ZUIDRIJ, 5, 3); const w = opGevel(los, ...ZUIDRIJ);
  for (const [a, b] of [[0.7, 8.9], [10.7, w - 0.5]]) {
    const z0 = 1.35, z1 = 4.35; los.verf([92, 78, 62]); for (const z of [z0, z1]) { los.blok(a, 0.82, z - 0.05, b, 0.9, z + 0.05, 'lr'); for (let x = a; x < b + 0.01; x += (b - a) / 5) los.blok(x - 0.045, 0, z - 0.045, x + 0.045, 0.82, z + 0.045, 'ob'); } for (const x of [a, b]) los.blok(x - 0.05, 0.82, z0, x + 0.05, 0.9, z1, 'va'); los.verf([74, 60, 46], MAT.mat).vlak([a, 0.05, z1], [b, 0.05, z1], [b, 0.05, z0], [a, 0.05, z0]);
    for (let i = 0; i < 13; i++) { const s = Math.sin((i + a) * 12.9898) * 43758.5453, f = s - Math.floor(s), t = Math.sin((i + b) * 78.233) * 12543.123, e = t - Math.floor(t), x = a + 0.5 + ((b - a - 1) * (i + 0.5)) / 13, z = z0 + 0.5 + (z1 - z0 - 1) * e, r = 0.5 + 0.28 * f, h = 0.62 + 0.5 * f, c = Math.cos(f * 3) * r, d = Math.sin(f * 3) * r; for (const [p, q] of [[c, d], [-d, c]]) los.plant([[x - p, -0.1, z - q], [x + p, -0.1, z + q], [x + p, h, z + q], [x - p, h, z - q]], i % 3 === 0 ? 0 : 1, f > 0.5); }
  }
}

export const ACHTER: Icoon[] = [
  { naam: 'Latijnse School', nr: 533, jaar: 1800, bij: [284, -108], verf: VERF.roodPan, weg: [[...KOETS], [...SCHOOL], [...LAAG]], kaal: ([x, y]) => y > -95.7 && x < 283.3, bouw: school },
  { naam: 'Swanenburghshofje', nr: 2041, jaar: 1692, bij: [262, -138], verf: VERF.roodPan, weg: [[...VOOR], [...NOORDRIJ], [...KOP]], bouw: hofje },
  { naam: 'Swanenburghshofje, de zuidrij', nr: 657, jaar: 1692, bij: [260, -148], verf: VERF.bruinGrijs, weg: [[...ZUIDRIJ]], bouw: zuidrij },
];
