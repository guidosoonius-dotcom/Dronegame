// Bouwstenen voor de grote bakstenen gebouwen van Delft: gevels met rijen ramen, trapgevels, spitse vensters, torentjes en schoorstenen.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { IJZER, WIT, kozijn, om, type Lijn2, type Muur, type P } from '../../stad/gevelhulp';
import { boogLijn, wand, type Gat } from '../../stad/landmarks';

export const STEEN: Kleur = [112, 82, 72], ORANJE: Kleur = [186, 106, 74], BAND: Kleur = [206, 194, 168], DAK: Kleur = [80, 88, 102], LOOD: Kleur = [150, 158, 166], HARDSTEEN: Kleur = [164, 168, 168], PLAT: Kleur = [104, 104, 106], ZWART: Kleur = [30, 32, 36];
/** Stoffen die alleen Delft kent, zie src/delft/beeld/shaders/model.ts. */
export const CORTEN = 15, PANEEL = 16, HAAG = 17, WEG = 18, ROND = 19, BLAUW = 20, RUIT = 21;

export type Raam = { x: number; b: number; y: number; t: number; licht?: number; dwars?: number; kaal?: boolean }; // midden, breedte, onder- en bovenkant, hoeveel lichten naast elkaar, hoogte van de dwarsregel
export interface GevelOp { steen?: Muur; rand?: Kleur; lijsten?: number[]; plint?: number; diep?: number; hout?: Kleur; ver?: boolean; y0?: number }

/** Een vlak dat vanzelf naar `oog` toe gekeerd wordt: handig voor gewelven en schuine daken. */
export function naar(k: Bouwer, oog: P, ...p: P[]) { let x = 0, y = 0, z = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); } const g = (oog[0] - p[0][0]) * x + (oog[1] - p[0][1]) * y + (oog[2] - p[0][2]) * z; return k.vlak(...(g < 0 ? [...p].reverse() : p)); }
/** Platte boog van gekleurde stenen boven een raam. */
export function strek(k: Bouwer, x: number, b: number, t: number, kleur: Kleur = ORANJE, dik = 0.3, bol = 0.15, z = 0.016) {
  const h = b / 2 + 0.17, n = 4, p = (s: number, d: number): P => [x + s * h, t + 0.04 + bol * (1 - s * s) + d, z]; k.verf(kleur, MAT.baksteen);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 - 1, c = ((i + 1) / n) * 2 - 1; k.vlak(p(a, 0), p(c, 0), p(c, dik), p(a, dik)); }
}
/** Een vlakke bakstenen gevel van w breed tot y1 hoog, met witte kozijnen, gekleurde stenen rond de ramen en hardstenen banden. */
export function gevel(k: Bouwer, w: number, y1: number, ramen: Raam[], { steen = [STEEN, MAT.baksteen], rand = ORANJE, lijsten = [], plint = 1.2, diep = 0.26, hout = WIT, ver = false, y0 = 0 }: GevelOp = {}) {
  const gaten = ramen.map((r): Gat => ({ x: r.x, b: r.b, onder: r.y, top: r.t, kruis: false })); wand(k, 0, w, y0, y1, gaten, steen, diep, { glas: true });
  ramen.forEach((r, i) => {
    kozijn(k, gaten[i], -diep + 0.02, hout, r.licht ?? 2, r.dwars === 0 ? [] : [-(r.dwars ?? 0.64)], 0.075); if (r.kaal || ver) return;
    k.verf(rand, MAT.baksteen); for (const s of [-1, 1]) { const a = r.x + (s * r.b) / 2, e = a + s * 0.17; k.vlak([Math.min(a, e), r.y, 0.016], [Math.max(a, e), r.y, 0.016], [Math.max(a, e), r.t + 0.04, 0.016], [Math.min(a, e), r.t + 0.04, 0.016]); }
    strek(k, r.x, r.b, r.t, rand);
  });
  k.verf(BAND, MAT.steen); for (const y of lijsten) k.blok(-0.04, y, 0, w + 0.04, y + 0.17, 0.09, 'a');
  if (plint) k.verf([steen[0][0] * 0.82, steen[0][1] * 0.86, steen[0][2] * 0.9], steen[1]).blok(0, 0, 0, w, plint, 0.07, 'aob').verf(BAND, MAT.steen).blok(-0.03, plint, 0, w + 0.03, plint + 0.14, 0.13, 'ao');
}
/** Rij ramen: middens X, breedte b, voor elke laag [onder, boven]. */
export const rijen = (X: number[], b: number, Y: [number, number][], licht = 2): Raam[] => X.flatMap(x => Y.map(([y, t]): Raam => ({ x, b, y, t, licht })));
/** n middens, netjes verdeeld tussen a en b. */
export const verdeel = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** Kroonlijst met klossen onder de goot. */
export function goot(k: Bouwer, x0: number, x1: number, y: number, uit = 0.42, klos = 1.1, kleur: Kleur = BAND) {
  k.verf(kleur, MAT.steen).blok(x0, y - 0.62, 0, x1, y - 0.46, 0.1, 'a'); const n = klos ? Math.max(1, Math.round((x1 - x0) / klos)) : -1; for (let i = 0; i <= n; i++) { const x = x0 + 0.1 + ((x1 - x0 - 0.2) * i) / Math.max(n, 1); k.blok(x - 0.09, y - 0.46, 0, x + 0.09, y - 0.14, uit * 0.7, 'ab'); }
  k.verf(ZWART, MAT.glans).blok(x0, y - 0.14, -0.1, x1, y + 0.06, uit, 'a');
}
/** Gemetselde balustrade met zuiltjes en een hardstenen dekplaat. */
export function balustrade(k: Bouwer, x0: number, x1: number, y: number, z = 0, h = 1.05, stap = 0.46, kleur: Kleur = ORANJE) {
  const w = x1 - x0, vak = Math.max(1, Math.round(w / 3.9)); k.verf(BAND, MAT.steen).blok(x0, y, z - 0.26, x1, y + 0.16, z + 0.12, 'o').blok(x0, y + h - 0.14, z - 0.26, x1, y + h, z + 0.12);
  for (let v = 0; v <= vak; v++) { const x = x0 + (w * v) / vak; k.verf(kleur, MAT.baksteen).blok(x - 0.2, y + 0.16, z - 0.27, x + 0.2, y + h - 0.14, z + 0.13, 'ob'); if (v === vak) break; const n = Math.max(2, Math.round((w / vak - 0.4) / stap)); for (let i = 0; i < n; i++) { const c = x + 0.2 + ((w / vak - 0.4) * (i + 0.5)) / n; k.blok(c - 0.075, y + 0.16, z - 0.14, c + 0.075, y + h - 0.14, z, 'ob').blok(c - 0.14, y + h - 0.36, z - 0.13, c + 0.14, y + h - 0.14, z - 0.01, 'bo'); } }
}
/** Regenpijp van zink met een vergaarbak bovenaan. */
export const pijp = (k: Bouwer, x: number, y: number, z = 0.13) => k.verf(LOOD, MAT.glans).staaf([x, 0.1, z], [x, y - 0.7, z], 0.06, 5).blok(x - 0.17, y - 0.75, z - 0.14, x + 0.17, y - 0.42, z + 0.14, 'a');
/** Muuranker: een rechte stang met een krul. */
export const ankertje = (k: Bouwer, x: number, y: number, h = 0.7) => k.verf(IJZER).blok(x - 0.028, y, 0, x + 0.028, y + h, 0.06, 'a').blok(x - 0.13, y + h * 0.78, 0, x + 0.13, y + h * 0.86, 0.05, 'a').blok(x - 0.09, y + h, 0, x + 0.09, y + h + 0.06, 0.05, 'a');

/** Spitse boog als staafwerk. */
function spitsboog(k: Bouwer, x: number, y: number, b: number, h: number, z: number, dik: number, n = 4) { const L = boogLijn({ x, b, onder: y, top: y + h, boog: h, punt: true }, n * 2); for (let i = 0; i < n * 2; i++) k.staaf([L[i][0], L[i][1], z], [L[i + 1][0], L[i + 1][1], z], dik, 3); }
/** Traceerwerk in een spits venster: n lichten met spitse koppen en ronde vensters erboven. */
export function traceer(k: Bouwer, g: Gat, n: number, z: number, kleur: Muur = [ORANJE, MAT.steen], dik = 0.075) {
  const l = g.b / n, bg = g.boog ?? 0, voet = g.top - bg - 0.15, x0 = g.x - g.b / 2; k.verf(...kleur); for (let i = 1; i < n; i++) k.blok(x0 + i * l - dik, g.onder, z - 0.08, x0 + i * l + dik, voet + 0.25, z + 0.06, 'aob');
  for (let i = 0; i < n; i++) { const midden = 1 - Math.abs((i + 0.5) / n - 0.5) * 2; spitsboog(k, x0 + (i + 0.5) * l, voet + bg * 0.34 * midden, l, l * 0.95, z, dik * 0.75, 3); if (midden > 0.5 && n > 2 && n % 2) for (const s of [-1, 1]) k.blok(x0 + i * l + (s > 0 ? l : 0) - dik * 0.7, voet, z - 0.06, x0 + i * l + (s > 0 ? l : 0) + dik * 0.7, voet + bg * 0.34 * midden, z + 0.05, 'aob'); }
  const ring = (x: number, y: number, r: number) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, b = ((i + 1) / 9) * Math.PI * 2; k.staaf([x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z], dik * 0.7, 3); } };
  if (n === 2) ring(g.x, g.top - bg * 0.42, g.b * 0.15); else for (const s of [-1, 1]) ring(g.x + s * l * 0.92, voet + bg * 0.44, l * 0.3);
  k.blok(x0, g.onder + (voet - g.onder) * 0.5 - 0.05, z - 0.06, x0 + g.b, g.onder + (voet - g.onder) * 0.5 + 0.05, z + 0.03, 'alr');
}
/** Een stuk muur naast een spits venster, tussen het gat en een vrije omtrek. `uit` geeft de halve breedte van de muur op elke hoogte. */
export function topmuur(k: Bouwer, g: Gat, y0: number, y1: number, uit: (y: number) => number, steen: Muur, knik: number[] = [], n = 9, z = 0) {
  const o = g.b / 2, bg = g.boog ?? 0, v = g.top - bg, R = (bg * bg + o * o) / (2 * o), gat = (y: number) => (y < g.onder - 1e-6 || y >= g.top ? 0 : y <= v ? o : Math.max(0, Math.sqrt(Math.max(0, R * R - (y - v) ** 2)) - R + o));
  const Y = [...new Set([y0, y1, ...knik, ...(g.onder > y0 ? [g.onder] : []), ...Array.from({ length: n + 1 }, (_, i) => v + (bg * i) / n)].filter(y => y >= y0 && y <= y1))].sort((a, b) => a - b); k.verf(...steen);
  for (let i = 0; i < Y.length - 1; i++) { const a = Y[i], b = Y[i + 1], m = 1e-4, p = gat(a + m), q = gat(b - m), r = uit(a + m), t = uit(b - m); for (const s of [1, -1]) { const L: P[] = [[g.x + s * p, a, z], [g.x + s * r, a, z], [g.x + s * t, b, z], [g.x + s * q, b, z]]; k.vlak(...(s > 0 ? L : L.reverse())); } }
}
/** Dagkanten, glas en omlijsting van een spits venster. */
export function spitsvenster(k: Bouwer, g: Gat, n: number, { diep = 0.42, stof = MAT.ruit, steen = [STEEN, MAT.baksteen] as Muur, rand = ORANJE, dik = 0.26 }: { diep?: number; stof?: number; steen?: Muur; rand?: Kleur; dik?: number } = {}) {
  const N = 10, L = boogLijn(g, N), l = g.x - g.b / 2, r = g.x + g.b / 2; k.verf(...steen); for (let i = 0; i < N; i++) k.vlak([L[i][0], L[i][1], -diep], [L[i + 1][0], L[i + 1][1], -diep], [L[i + 1][0], L[i + 1][1], 0], [L[i][0], L[i][1], 0]);
  k.vlak([l, g.onder, -diep], [l, g.onder, 0], [l, L[0][1], 0], [l, L[0][1], -diep]).vlak([r, g.onder, 0], [r, g.onder, -diep], [r, L[N][1], -diep], [r, L[N][1], 0]).verf(BAND, MAT.steen).vlak([l, g.onder, 0], [r, g.onder, 0], [r, g.onder + 0.12, -diep], [l, g.onder + 0.12, -diep]);
  k.verf([46, 52, 60], stof); for (let i = 0; i < N; i++) k.vlak([L[i][0], g.onder, -diep], [L[i + 1][0], g.onder, -diep], [L[i + 1][0], L[i + 1][1], -diep], [L[i][0], L[i][1], -diep]);
  k.verf(rand, MAT.baksteen); om(k, g, dik, 0.05); traceer(k, g, n, -diep + 0.12);
}
/** Stenen dekplaat langs een schuine of getrapte rand, van links naar rechts. */
export function dekrand(k: Bouwer, L: Lijn2, dik = 0.16, z0 = -0.42, z1 = 0.1, kleur: Kleur = BAND) {
  k.verf(kleur, MAT.steen); for (let i = 0; i < L.length - 1; i++) { const [a, b] = L[i], [c, d] = L[i + 1], l = Math.hypot(c - a, d - b) || 1, nx = (-(d - b) / l) * dik, ny = ((c - a) / l) * dik; k.vlak([a, b, z1], [c, d, z1], [c + nx, d + ny, z1], [a + nx, b + ny, z1]).vlak([a + nx, b + ny, z1], [c + nx, d + ny, z1], [c + nx, d + ny, z0], [a + nx, b + ny, z0]).vlak([a, b, z0], [c, d, z0], [c, d, z1], [a, b, z1]).vlak([c, d, z0], [a, b, z0], [a + nx, b + ny, z0], [c + nx, d + ny, z0]); }
}
/** Rand van lichte blokken om een boog, met `y0` als voet van de stijlen. */
export function boogrand(k: Bouwer, g: Gat, dik: number, z: number, y0: number, tint: Kleur = BAND, n = 12) { const L = boogLijn(g, n), O = boogLijn(g, n, dik), v = g.top - (g.boog ?? 0); for (let i = 0; i < n; i++) { const d = i % 2 ? 0.86 : 1; k.verf([tint[0] * d, tint[1] * d, tint[2] * d], MAT.steen).vlak([L[i][0], L[i][1], z], [L[i + 1][0], L[i + 1][1], z], [O[i + 1][0], O[i + 1][1], z], [O[i][0], O[i][1], z]); } for (const s of [-1, 1]) for (let y = y0, i = 0; y < v - 0.05; y += 0.42, i++) { const a = g.x + (s * g.b) / 2, b = a + s * dik * (i % 2 ? 1 : 0.62), t = Math.min(v, y + 0.42), d = i % 2 ? 0.88 : 1; k.verf([tint[0] * d, tint[1] * d, tint[2] * d], MAT.steen).vlak([Math.min(a, b), y, z], [Math.max(a, b), y, z], [Math.max(a, b), t, z], [Math.min(a, b), t, z]); } }
/** Schoorsteen met een hardstenen kraag en een open kop. */
export function schoorsteen(k: Bouwer, x: number, z: number, b: number, d: number, y0: number, y1: number, steen: Muur = [STEEN, MAT.baksteen]) {
  const h = b / 2, e = d / 2; k.verf(...steen).blok(x - h, y0, z - e, x + h, y1 - 0.9, z + e, 'ob').verf(BAND, MAT.steen).blok(x - h - 0.08, y1 - 0.9, z - e - 0.08, x + h + 0.08, y1 - 0.72, z + e + 0.08).verf(ORANJE, MAT.baksteen); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.blok(x + sx * (h - 0.09) - 0.09, y1 - 0.72, z + sz * (e - 0.09) - 0.09, x + sx * (h - 0.09) + 0.09, y1 - 0.18, z + sz * (e - 0.09) + 0.09, 'ob');
  k.verf(ZWART).blok(x - h + 0.16, y1 - 0.72, z - e + 0.16, x + h - 0.16, y1 - 0.2, z + e - 0.16, 'ob').verf(BAND, MAT.steen).blok(x - h - 0.1, y1 - 0.18, z - e - 0.1, x + h + 0.1, y1, z + e + 0.1);
}
/** Achtkantig torentje met een leien spits. De ramen zitten op alle acht de kanten. */
export function torentje(k: Bouwer, x: number, z: number, r: number, romp: number, top: number, { y0 = 0, banden = [] as number[], klok = 2.5, steen = [STEEN, MAT.baksteen] as Muur, spleten = [] as number[], piek = 1.7, voet = 1.24 } = {}) {
  k.verf(...steen).ring(x, z, r, r, y0, romp, 8); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; k.verf(ORANJE, MAT.baksteen).ring(x + Math.cos(a) * r * 0.985, z + Math.sin(a) * r * 0.985, 0.11, 0.11, y0 + (y0 ? 0 : 1.3), romp, 4); }
  k.verf(BAND, MAT.steen); for (const y of banden) k.ring(x, z, r + 0.1, r + 0.1, y, y + 0.17, 8).ring(x, z, r + 0.1, r, y + 0.17, y + 0.26, 8);
  if (!y0) k.verf([steen[0][0] * 0.82, steen[0][1] * 0.86, steen[0][2] * 0.9], steen[1]).ring(x, z, r + 0.09, r + 0.09, 0, 1.2, 8).verf(BAND, MAT.steen).ring(x, z, r + 0.14, r + 0.02, 1.2, 1.36, 8);
  const ap = r * Math.cos(Math.PI / 8), kant = r * Math.sin(Math.PI / 8); for (let i = 0; i < 8; i++) { // twee smalle galmgaten per kant, met een oranje boog
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), P = (u: number, y: number, d: number): P => [x + c * (ap + d) - s * u, y, z + s * (ap + d) + c * u], b = kant * 0.3, y1 = romp - 0.55, y2 = y1 - klok; if (klok) { k.verf(ORANJE, MAT.baksteen).vlak(P(kant * 0.8, y2 - 0.1, 0.012), P(-kant * 0.8, y2 - 0.1, 0.012), P(-kant * 0.8, y1 - 0.1, 0.012), P(kant * 0.8, y1 - 0.1, 0.012)); for (const m of [-1, 1]) { const u = m * kant * 0.4; k.verf(ZWART, MAT.glas).vlak(P(u + b, y2, 0.024), P(u - b, y2, 0.024), P(u - b, y1 - b * 1.7, 0.024), P(u + b, y1 - b * 1.7, 0.024)).drie(P(u + b, y1 - b * 1.7, 0.024), P(u - b, y1 - b * 1.7, 0.024), P(u, y1 - 0.12, 0.024)); } }
    if (i % 2 === 0) for (const y of spleten) k.verf(ORANJE, MAT.baksteen).vlak(P(0.27, y - 0.1, 0.012), P(-0.27, y - 0.1, 0.012), P(-0.27, y + 1.5, 0.012), P(0.27, y + 1.5, 0.012)).verf(ZWART, MAT.glas).vlak(P(0.13, y, 0.024), P(-0.13, y, 0.024), P(-0.13, y + 1.3, 0.024), P(0.13, y + 1.3, 0.024));
  }
  k.verf(BAND, MAT.steen).ring(x, z, r + 0.04, r * voet, romp - 0.32, romp, 8).verf(ZWART, MAT.glans).ring(x, z, r * voet, r * voet, romp, romp + 0.12, 8);
  const h = top - romp; k.verf(DAK, MAT.lei).ring(x, z, r * voet, r * 0.74, romp + 0.12, romp + h * 0.24, 8).ring(x, z, r * 0.74, 0.06, romp + h * 0.24, top, 8); makelaar(k, x, top - 0.1, z, piek);
}
/** Smeedijzeren piek met een bol en een vaantje op een spits. */
export function makelaar(k: Bouwer, x: number, y: number, z: number, h: number) { k.verf(LOOD, MAT.glans).romp([[y, 0.1, 0.1, z, x], [y + h * 0.16, 0.2, 0.2, z, x], [y + h * 0.28, 0.05, 0.05, z, x]], 6).verf(IJZER).staaf([x, y + h * 0.24, z], [x, y + h, z], 0.032, 4).romp([[y + h * 0.5, 0.02, 0.02, z, x], [y + h * 0.57, 0.1, 0.1, z, x], [y + h * 0.64, 0.02, 0.02, z, x]], 5); }

/** Trapgevel van w breed: treden met pijlertjes, spitse nissen en ramen in vier lagen. De treden zijn gemeten op een gevel van negen meter. */
export function trapgevel(k: Bouwer, w: number, dak: number, lagen: [number, number][], { steen = [STEEN, MAT.baksteen] as Muur, lijsten = [] as number[], top = 22.1, kaal = false, treden = 4 } = {}) {
  const m = w / 2, X = Array.from({ length: treden }, (_, i) => (m - 0.18) * ((i + 0.72) / (treden - 0.28))), stap = (top - 1 - dak - 1.4) / (treden - 1), T = X.map((_, i) => top - 1 - stap * i), rb = Math.min(2, w * 0.215), rx = w * 0.178;
  gevel(k, w, dak - 0.1, lagen.flatMap(([y, t]) => [-1, 1].map((s): Raam => ({ x: m + s * rx, b: rb, y, t }))), { steen, lijsten });
  const zolder: [number, number] = [dak + 0.15, Math.min(T[1] - 1.7, dak + 3)], hb = rx + rb / 2 + 0.5; // de ramen onder de trappen, elk in een spitse nis
  k.verf(...steen); wand(k, m - hb, m + hb, dak - 0.1, T[1] - 0.2, [-1, 1].map(s => ({ x: m + s * rx, b: rb * 0.86, onder: zolder[0], top: zolder[1], kruis: false })), steen, 0.26, { glas: true });
  for (const s of [-1, 1]) { const g: Gat = { x: m + s * rx, b: rb * 0.86, onder: zolder[0], top: zolder[1], kruis: false }; kozijn(k, g, -0.24, WIT, 2, [-0.62], 0.07); if (!kaal) { k.verf(ORANJE, MAT.baksteen); om(k, { ...g, b: rb * 1.05, top: Math.min(zolder[1] + 1.25, T[1] - 0.35), boog: 1.15, punt: true }, 0.17, 0.05); } }
  X.forEach((x, i) => { // van het midden naar buiten: elke trede een blok muur, met een dekplaat en een pijlertje aan de buitenkant
    const binnen = i ? X[i - 1] : 0, t = T[i], onder = i === 0 ? T[1] - 0.2 : dak - 0.1;
    for (const s of i ? [-1, 1] : [0]) { const a = s ? Math.min(m + s * binnen, m + s * x) : m - x, e = s ? Math.max(m + s * binnen, m + s * x) : m + x, va = s && binnen < hb ? (s > 0 ? Math.max(a, Math.min(e, m + hb)) : a) : a, ve = s && binnen < hb ? (s < 0 ? Math.min(e, Math.max(a, m - hb)) : e) : e;
      k.verf(...steen); if (s && va > a) k.vlak([a, T[1] - 0.2, 0], [va, T[1] - 0.2, 0], [va, t, 0], [a, t, 0]); if (s && ve < e) k.vlak([ve, T[1] - 0.2, 0], [e, T[1] - 0.2, 0], [e, t, 0], [ve, t, 0]); if (ve > va) k.vlak([va, onder, 0], [ve, onder, 0], [ve, t, 0], [va, t, 0]);
      k.blok(a, dak - 0.1, -0.4, e, t, 0, 'vob').verf(BAND, MAT.steen).blok(a - 0.04, t, -0.46, e + 0.04, t + 0.13, 0.07, 'o'); }
    for (const s of [-1, 1]) { const c = m + s * x, y = t + (i === 0 ? 0.75 : stap * 0.42); k.verf(ORANJE, MAT.baksteen).blok(c - 0.19, t - stap - 0.5, -0.4, c + 0.19, y, 0.13, 'o').verf(BAND, MAT.steen).blok(c - 0.25, y, -0.46, c + 0.25, y + 0.12, 0.19, 'o').ring(c, -0.135, 0.3, 0.03, y + 0.12, y + 0.62, 4); }
  });
  if (!kaal) { k.verf(ORANJE, MAT.baksteen); om(k, { x: m, b: Math.min(1.1, X[0] * 1.2), onder: T[1] + 0.3, top: T[0] - 0.35, boog: 0.9, punt: true }, 0.16, 0.05); }
}
/** Vast toeval tussen 0 en 1, los van gevels.ts om geen kring van imports te maken. */
export const kans = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Verweerde blokken natuursteen op een vlakke muur. */
export function blokken(k: Bouwer, x0: number, x1: number, y0: number, y1: number, tint: Kleur[], deel: number, zaad: number, z = 0.014, hoog = 0.5) {
  let i = zaad * 97; for (let y = y0; y < y1 - 0.1; y += hoog) for (let x = x0; x < x1 - 0.12; i++) { const b = Math.min(x1 - x, 0.5 + 0.6 * kans(i, 3)); if (kans(i, 1) < deel) k.verf(tint[Math.floor(kans(i, 2) * tint.length)], MAT.steen).vlak([x + 0.012, y + 0.012, z], [x + b - 0.012, y + 0.012, z], [x + b - 0.012, Math.min(y1, y + hoog - 0.012), z], [x + 0.012, Math.min(y1, y + hoog - 0.012), z]); x += b; }
}
