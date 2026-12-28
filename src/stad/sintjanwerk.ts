// De Sint-Janskerk van binnen, naar foto's en de plattegrond: witte muren met grote ramen, zuilen met bladkapitelen, ronde bogen van natuursteen, en houten tongewelven die in elk raamvak dwars doorsteken.
// De maten staan in sintjan.ts. Hier alleen de ruimte zelf; wat erin staat komt uit sintjaninboedel.ts. Alles is alleen van binnen te zien: van buiten kijk je erdoorheen, behalve door de twee deuren.
import { Matrix4 } from 'three';
import type { Bouwer, Kleur } from './bouwer';
import { APSIS, DWARS, DWARSRAMEN, HOOG, KAP, KOOR, KOORRIJ, KRANS, KRANSRAMEN, LAAG, LAGEN, LICHTBEUK, OMIN, OMUIT, POORT, RIJ, SCHIP, SMAL, TOREN, VAKKEN, WESTRAMEN, WIJD, ZIJRAMEN, ZUILEN, schuif, type Raam, type UV, type Zuil } from './sintjan';
import { SM } from './sintjanstof';

export type P = [number, number, number];
export interface Punt { p: P; n: P; k?: Kleur }
export const KALK: Kleur = [228, 223, 210], STEENROOD: Kleur = [128, 88, 66], ZAND: Kleur = [204, 192, 168], ROND: Kleur = [204, 192, 169], // ROND: een oneven blauw, dan lopen de voegen mee met de ronding
  HARD: Kleur = [150, 149, 144], EIK: Kleur = [96, 68, 44], DONKER: Kleur = [62, 43, 29], LICHTEIK: Kleur = [150, 112, 72], BALK: Kleur = [122, 112, 92];
const M = new Matrix4(), lerp = (a: number, b: number, t: number) => a + (b - a) * t, tussen = (a: UV, b: UV, t: number): UV => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], ver = (a: UV, b: UV) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Zet het assenstelsel op een muur van a naar b, gezien vanuit de zaal van links naar rechts; +z wijst de zaal in. Geeft de breedte. */
export function langs(k: Bouwer, a: UV, b: UV): number { const w = ver(a, b), t = (b[0] - a[0]) / w, s = (b[1] - a[1]) / w; k.matrix(M.set(t, 0, -s, a[0], 0, 1, 0, 0, s, 0, t, a[1], 0, 0, 0, 1)); return w; }
export const zaal = (k: Bouwer) => k.matrix(M.identity());
export const op = (k: Bouwer, u: number, v: number, draai = 0, y = 0) => k.matrix(M.makeRotationY(draai).setPosition(u, y, v));

// ---------------------------------------------------------------- gladde vormen, die zelf de goede kant op draaien
const kruis = (a: P, b: P, c: P): P => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], p = c[0] - a[0], q = c[1] - a[1], r = c[2] - a[2]; return [y * r - z * q, z * p - x * r, x * q - y * p]; };
export function hoek3(k: Bouwer, a: Punt, b: Punt, c: Punt) {
  const n = kruis(a.p, b.p, c.p), d = n[0] * (a.n[0] + b.n[0] + c.n[0]) + n[1] * (a.n[1] + b.n[1] + c.n[1]) + n[2] * (a.n[2] + b.n[2] + c.n[2]); if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-10) return;
  if (d >= 0) k.drie(a.p, b.p, c.p, [a.n, b.n, c.n], a.k && [a.k, b.k!, c.k!]); else k.drie(a.p, c.p, b.p, [a.n, c.n, b.n], a.k && [a.k, c.k!, b.k!]);
}
export const veld = (k: Bouwer, R: Punt[][]) => { for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < R[i].length - 1; j++) { hoek3(k, R[i][j], R[i + 1][j], R[i + 1][j + 1]); hoek3(k, R[i][j], R[i + 1][j + 1], R[i][j + 1]); } };
/** Vlak door vier punten, met de voorkant naar `kijk`. */
export function vier(k: Bouwer, a: P, b: P, c: P, d: P, kijk: P) { const n = kruis(a, b, c), m = n[0] * kijk[0] + n[1] * kijk[1] + n[2] * kijk[2]; if (m >= 0) k.vlak(a, b, c, d); else k.vlak(d, c, b, a); }
/** Punt op een gekromd vlak f(a, b), met de normaal naar `hart` toe. */
function punt(f: (a: number, b: number) => P, a: number, b: number, hart: P, k?: Kleur): Punt {
  const e = 1e-3, p = f(a, b), A = f(a + e, b), B = f(a - e, b), D = f(a, b + e), E = f(a, b - e), n = kruis([0, 0, 0], [A[0] - B[0], A[1] - B[1], A[2] - B[2]], [D[0] - E[0], D[1] - E[1], D[2] - E[2]]), l = Math.hypot(...n) || 1, s = (hart[0] - p[0]) * n[0] + (hart[1] - p[1]) * n[1] + (hart[2] - p[2]) * n[2] < 0 ? -1 / l : 1 / l; return { p, n: [n[0] * s, n[1] * s, n[2] * s], k };
}

// ---------------------------------------------------------------- gewelven
/** Zoveel rechte stukken gaan er in een boog. Muren en gewelven delen die punten, zodat er geen kieren zitten. */
const NB = 16, hoek = (i: number) => (Math.PI * i) / NB;
/** De lijn van een boog van w breed boven een muur: zo hoog komt de muur. */
export const boog = (w: number, voet: number, h: number, x0 = 0): UV[] => Array.from({ length: NB + 1 }, (_, i): UV => [x0 + ((1 - Math.cos(hoek(i))) / 2) * w, voet + h * Math.sin(hoek(i))]);
/** Eén vak van een lage beuk: een ton in de lengte van a-b (binnen) naar d-e (buiten), waar aan de buitenkant het raam dwars doorheen steekt. f-g: tot daar loopt die dwarse ton door. */
function gewelf(k: Bouwer, a: UV, b: UV, d: UV, e: UV, { voet, h }: { voet: number; h: number }, f?: UV, g?: UV) {
  const plek = (s: number, t: number): UV => { const q = (s + 1) / 2, c = tussen(d, e, q); return t <= 1 || !f ? tussen(tussen(a, b, q), c, t) : tussen(c, tussen(f, g!, q), t - 1); };
  const lang = (s: number, p: number): P => { const [u, v] = plek(s, (1 - Math.cos(p)) / 2); return [u, voet + h * Math.sin(p), v]; }, L = (s: number, p: number) => { const [u, v] = plek(s, 0.5); return punt(lang, s, p, [u, voet, v], [(s + 1) * 120, (p / Math.PI) * 240, 0]); };
  const strook = (i: number, a0: number, b0: number, a1: number, b1: number, m: number) => veld(k, [[hoek(i), a0, b0], [hoek(i + 1), a1, b1]].map(([p, x, y]) => Array.from({ length: m + 1 }, (_, j) => L(lerp(x, y, j / m), p))));
  for (let i = 0; i < NB; i++) { const c0 = -Math.cos(hoek(i)), c1 = -Math.cos(hoek(i + 1)); if (i < NB / 2) strook(i, -1, 1, -1, 1, 8); else { strook(i, -1, -c0, -1, -c1, 4); strook(i, c0, 1, c1, 1, 4); } }
  const dwars = (t: number, p: number): P => { const [u, v] = plek(-Math.cos(p), t); return [u, voet + h * Math.sin(p), v]; }, half = ver(plek(0, 0.5), plek(0, 1)), meer = f ? ver(plek(0, 1), plek(0, 2)) : 0, D = (t: number, p: number) => { const [u, v] = plek(0, t); return punt(dwars, t, p, [u, voet, v], [((t <= 1 ? (t - 0.5) * 2 * half : half + (t - 1) * meer) / 12.8) * 240, (p / Math.PI) * 240, 1]); };
  for (let i = 0; i < NB; i++) veld(k, [i, i + 1].map(j => { const t0 = (1 + Math.abs(Math.cos(hoek(j)))) / 2; return [...Array.from({ length: 5 }, (_, q) => D(lerp(t0, 1, q / 4), hoek(j))), ...(f ? Array.from({ length: 6 }, (_, q) => D(1 + (q + 1) / 6, hoek(j))) : [])]; }));
}
/** Een lange ton met de as van a naar b. e0 en e1: zoveel korter begint en eindigt hij, bij c = 0 (de nok) tot 1 (de voet). */
function ton(k: Bouwer, a: UV, b: UV, half: number, r1 = 240, e0 = (_c: number) => 0, e1 = (_c: number) => 0) {
  const w = ver(a, b), t: UV = [(b[0] - a[0]) / w, (b[1] - a[1]) / w], f = (q: number, p: number): P => { const x = -half * Math.cos(p), c = Math.abs(Math.cos(p)), l = lerp(e0(c), w - e1(c), q); return [a[0] + t[0] * l - t[1] * x, HOOG.voet + HOOG.h * Math.sin(p), a[1] + t[1] * l + t[0] * x]; };
  veld(k, Array.from({ length: NB + 1 }, (_, i) => Array.from({ length: 9 }, (_, j) => { const c = Math.abs(Math.cos(hoek(i))), l = lerp(e0(c), w - e1(c), j / 8); return punt(f, j / 8, hoek(i), [a[0] + t[0] * l, HOOG.voet, a[1] + t[1] * l], [(l / w) * r1, (i / NB) * 240, 2]); })));
}

// ---------------------------------------------------------------- muren met openingen
export interface Gat { lijn: UV[]; onder: number }
const opLijn = (L: UV[], x: number) => { for (let i = 0; i < L.length - 1; i++) if (x <= L[i + 1][0] + 1e-6) return lerp(L[i][1], L[i + 1][1], Math.max(0, Math.min(1, (x - L[i][0]) / Math.max(L[i + 1][0] - L[i][0], 1e-6)))); return L[L.length - 1][1]; };
/** Muur in het vlak z = 0, van y0 tot de lijn `top` (en een fractie erachter, tegen kieren), met openingen erin. */
export function muur(k: Bouwer, top: UV[], gaten: Gat[] = [], y0 = 0) {
  const xs = [...new Set([...top, ...gaten.flatMap(g => g.lijn)].map(p => Math.round(p[0] * 1e4) / 1e4))].filter(x => x >= top[0][0] - 1e-4 && x <= top[top.length - 1][0] + 1e-4).sort((a, b) => a - b);
  for (let i = 0; i < xs.length - 1; i++) {
    const [p, q] = [xs[i], xs[i + 1]], m = (p + q) / 2; if (q - p < 1e-3) continue; let a = y0, b = y0;
    for (const g of gaten.filter(g => m > g.lijn[0][0] && m < g.lijn[g.lijn.length - 1][0]).sort((x, y) => x.onder - y.onder)) { if (g.onder - Math.max(a, b) > 1e-3) k.vlak([p, a, 0], [q, b, 0], [q, g.onder, 0], [p, g.onder, 0]); a = opLijn(g.lijn, p); b = opLijn(g.lijn, q); }
    const s = opLijn(top, p) + 0.04, t = opLijn(top, q) + 0.04; if (Math.max(s - a, t - b) > 1e-3) k.vlak([p, a, 0], [q, b, 0], [q, t, 0], [p, s, 0]);
  }
}
/** De kop van een raam uit twee cirkelbogen, van links naar rechts, `d` meter naar buiten geschoven. */
export function kop(r: { x: number; b: number; top: number; boog: number }, d = 0, n = 7): UV[] {
  const h = r.b / 2; if (r.boog < h) return Array.from({ length: n * 2 + 1 }, (_, i): UV => { const a = Math.PI * (1 - i / (n * 2)); return [r.x + (h + d) * Math.cos(a), r.top - r.boog + (r.boog + d) * Math.sin(a)]; }); // een lage deur krijgt een korfboog
  const R = (r.boog * r.boog + h * h) / (2 * h), c = R - h, Q = R + d, m = Math.acos(Math.max(-1, Math.min(1, c / Q))), y = r.top - r.boog, half = Array.from({ length: n + 1 }, (_, i): UV => [Q * Math.cos((m * i) / n) - c, y + Q * Math.sin((m * i) / n)]);
  return [...half.map(([x, v]): UV => [r.x - x, v]), ...half.slice(0, -1).reverse().map(([x, v]): UV => [r.x + x, v])];
}
const lint = (k: Bouwer, A: UV[], B: UV[], z: number) => { for (let i = 0; i < A.length - 1; i++) vier(k, [A[i][0], A[i][1], z], [A[i + 1][0], A[i + 1][1], z], [B[i + 1][0], B[i + 1][1], z], [B[i][0], B[i][1], z], [0, 0, 1]); };
/** Een stenen stijl die een lijn volgt, met afgeschuinde kanten: `b` half zo breed van achter (z0), smaller van voren (z1). */
function stijl(k: Bouwer, L: UV[], b: number, z0: number, z1: number) {
  const A = schuif(L, b), B = schuif(L, -b), C = schuif(L, b * 0.55), D = schuif(L, -b * 0.55);
  for (let i = 0; i < L.length - 1; i++) { const t: UV = [L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]]; vier(k, [C[i][0], C[i][1], z1], [C[i + 1][0], C[i + 1][1], z1], [D[i + 1][0], D[i + 1][1], z1], [D[i][0], D[i][1], z1], [0, 0, 1]); vier(k, [A[i][0], A[i][1], z0], [A[i + 1][0], A[i + 1][1], z0], [C[i + 1][0], C[i + 1][1], z1], [C[i][0], C[i][1], z1], [-t[1], t[0], 0]); vier(k, [B[i][0], B[i][1], z0], [B[i + 1][0], B[i + 1][1], z0], [D[i + 1][0], D[i + 1][1], z1], [D[i][0], D[i][1], z1], [t[1], -t[0], 0]); }
}

/** Het glas zelf: punten, de kant waar het naartoe kijkt, de plek op het ontwerp en welk ontwerp. */
export class Glaswerk {
  readonly pos: number[] = []; readonly nor: number[] = []; readonly uv: number[] = []; readonly laag: number[] = [];
  /** Vlak in de maten van de muur (M), op diepte z; f geeft de plek op het ontwerp. */
  vlak(L: UV[], z: number, laag: number, f: (x: number, y: number) => UV) {
    const e = M.elements, zet = ([x, y]: UV) => { this.pos.push(e[0] * x + e[8] * z + e[12], y, e[2] * x + e[10] * z + e[14]); this.nor.push(e[8], 0, e[10]); this.uv.push(...f(x, y)); this.laag.push(laag); };
    for (let i = 1; i < L.length - 1; i++) for (const p of [L[0], L[i], L[i + 1]]) zet(p);
  }
}

/** Een raam in de muur waar het assenstelsel op staat: schuine dagkanten, het glas, stenen stijlen en maaswerk. D: hoe diep het glas ligt. Geeft de opening voor de muur. */
export function raam(k: Bouwer, g: Glaswerk, r: Raam, D = 0.45, dag = 0.38, lijst = true): Gat {
  const groot = r.b > 3.4, n = groot ? 7 : 5, A = kop(r, dag, n), B = kop(r, 0, n), y0 = r.onder - 0.32, ys = r.top - r.boog, l = r.x - r.b / 2, e = r.x + r.b / 2, z = -D, N = A.length;
  k.verf(KALK, SM.muur); for (let i = 0; i < N - 1; i++) vier(k, [B[i][0], B[i][1], z], [B[i + 1][0], B[i + 1][1], z], [A[i + 1][0], A[i + 1][1], 0], [A[i][0], A[i][1], 0], [r.x - B[i][0], ys - B[i][1], 0.4]);
  vier(k, [l, r.onder, z], [l, ys, z], [l - dag, ys, 0], [l - dag, y0, 0], [1, 0, 0]); vier(k, [e, r.onder, z], [e, ys, z], [e + dag, ys, 0], [e + dag, y0, 0], [-1, 0, 0]); k.verf(ZAND, SM.steen); vier(k, [l, r.onder, z], [e, r.onder, z], [e + dag, y0, 0], [l - dag, y0, 0], [0, 1, 0]);
  if (lijst) { const C = kop(r, dag + 0.2, n); lint(k, A, C, 0.014); for (const [x0, x1] of [[l - dag - 0.2, l - dag], [e + dag, e + dag + 0.2]]) k.vlak([x0, y0, 0.014], [x1, y0, 0.014], [x1, ys, 0.014], [x0, ys, 0.014]); if (groot) k.blok(l - dag - 0.45, y0 - 0.16, 0, e + dag + 0.45, y0, 0.13, 'a').blok(l - dag - 0.36, y0 - 0.26, 0, e + dag + 0.36, y0 - 0.16, 0.06, 'a'); }
  // het glas: bij een heel hoog raam twee ontwerpen boven elkaar
  const verhouding = (r.top - r.onder) / r.b / (r.hoog ? 4 : 2), su = verhouding > 1 ? verhouding ** -0.7 : 1, sv = verhouding < 1 ? verhouding ** 0.7 : 1, half = (r.onder + r.top) / 2, delen = r.hoog ? [[r.onder, half, 1], [half, r.top, 0]] : [[r.onder, r.top, 0]];
  for (const [a, b, i] of delen) { const f = (x: number, y: number): UV => { const q = 0.5 + ((x - r.x) / r.b) * su; return [r.spiegel ? 1 - q : q, 0.5 - ((y - a) / (b - a) - 0.5) * sv]; }, onder: UV[] = [[l, a], [e, a]]; g.vlak(b < r.top - 0.01 ? [...onder, [e, b], [l, b]] : [...onder, ...[...B].reverse()], z, r.laag + i, f); }
  // stijlen en maaswerk
  k.verf(ZAND, SM.stijl); const z0 = z + 0.02, z1 = z + (groot ? 0.2 : 0.14), d = groot ? 0.075 : 0.055, vork = r.n % 2 === 0, h = r.b / 2, sub = vork ? [-1, 1].map(s => ({ x: r.x + (s * h) / 2, b: h, top: ys + r.boog * 0.58, boog: r.boog * 0.62 })) : [], ls = r.b / r.n;
  for (let i = 1; i < r.n; i++) { const x = l + ls * i, mid = i * 2 === r.n, t = vork ? (mid ? ys + r.boog * 0.16 : opLijn(kop(sub[i * 2 < r.n ? 0 : 1], 0, 5), x)) : opLijn(B, x); stijl(k, [[x, r.onder], [x, t]], mid ? d * 1.35 : d, z0, mid ? z1 + 0.04 : z1); }
  if (vork) { for (const s of sub) stijl(k, kop(s, -d, 5), d, z0, z1); const y = ys + r.boog * 0.62, q = r.boog * 0.2, rond = (c: UV, u: number, m: number): UV[] => Array.from({ length: m + 1 }, (_, i): UV => [c[0] + Math.cos((i / m) * Math.PI * 2) * u, c[1] + Math.sin((i / m) * Math.PI * 2) * u]); stijl(k, rond([r.x, y], q, groot ? 12 : 8), d * 0.9, z0, z1); if (groot) for (const s of sub) stijl(k, rond([s.x, s.top - s.boog * 0.5], s.boog * 0.17, 8), d * 0.7, z0, z1 - 0.03); }
  if (groot) for (let i = 0; i < r.n; i++) { const x = l + ls * (i + 0.5), s = vork ? sub[i * 2 < r.n ? 0 : 1] : undefined, t = Math.min(ys + 0.3, s ? Math.min(opLijn(kop(s, 0, 5), x - ls / 2 + 0.02), opLijn(kop(s, 0, 5), x + ls / 2 - 0.02)) + 0.5 : 99); stijl(k, kop({ x, b: ls, top: t, boog: 0.52 }, -d * 0.6, 3), d * 0.6, z0, z1 - 0.04); }
  return { lijn: A, onder: y0 };
}

// ---------------------------------------------------------------- bogen op zuilen
export interface Boog { x: number; r: number; stelt?: number }
const rond = (b: Boog, r = b.r, n = 14): UV[] => Array.from({ length: n + 1 }, (_, i): UV => [b.x - r * Math.cos((Math.PI * i) / n), KAP + (b.stelt ?? 0) + r * Math.sin((Math.PI * i) / n)]);
/** De band van gehouwen steen om een boog; de shader legt er de voegen in. */
function band(k: Bouwer, b: Boog, breed = 0.42) { const A = rond(b), B = rond(b, b.r + breed), n = A.length - 1; k.verf(ZAND, SM.boog); for (let i = 0; i < n; i++) { const r = (j: number) => (j / n) * 240, p = (L: UV[], j: number): P => [L[j][0], L[j][1], 0.016], q: P[] = [p(A, i), p(A, i + 1), p(B, i + 1), p(B, i)], c: Kleur[] = [[r(i), 0, 0], [r(i + 1), 0, 0], [r(i + 1), 240, 0], [r(i), 240, 0]]; k.drie(q[0], q[1], q[2], undefined, [c[0], c[1], c[2]]).drie(q[0], q[2], q[3], undefined, [c[0], c[2], c[3]]); } }
/** De binnenkant van een boog door een muur van `dik`, vanaf `onder`, en de band van gehouwen steen eromheen. */
function dagkant(k: Bouwer, b: Boog, dik: number, onder: number) {
  const y = KAP + (b.stelt ?? 0); k.verf(ZAND, SM.steen); if (y > onder + 0.01) for (const s of [-1, 1]) vier(k, [b.x + s * b.r, onder, -dik], [b.x + s * b.r, onder, 0], [b.x + s * b.r, y, 0], [b.x + s * b.r, y, -dik], [-s, 0, 0]);
  const L = rond(b), n = L.map(([x, v]): P => [(b.x - x) / b.r, (y - v) / b.r, 0]); veld(k, [0, -dik].map(z => L.map(([x, v], i): Punt => ({ p: [x, v, z], n: n[i] })))); band(k, b); k.verf(ZAND, SM.steen); if (onder < KAP - 1) for (const s of [-1, 1]) { const x = b.x + s * b.r; k.blok(Math.min(x, x - s * 0.1), KAP - 0.3, -dik - 0.1, Math.max(x, x - s * 0.1), KAP, 0.1, 'o').vlak(...([[x, 0, 0.016], [x + s * 0.42, 0, 0.016], [x + s * 0.42, KAP, 0.016], [x, KAP, 0.016]].sort((p, q) => p[1] - q[1] || (p[1] ? q[0] - p[0] : p[0] - q[0])) as P[])); }
}
/** Rij bogen in de muur van a naar b: de voorkant met wat er in `voor` boven zit, en de achterkant op `dik` afstand met `achter`. */
function bogenrij(k: Bouwer, a: UV, b: UV, dik: number, B: Boog[], voor: { top: UV[]; gaten?: Gat[] }, achter: UV[]) {
  const w = langs(k, a, b), n: UV = [-(b[1] - a[1]) / w, (b[0] - a[0]) / w], a2: UV = [a[0] - n[0] * dik, a[1] - n[1] * dik], b2: UV = [b[0] - n[0] * dik, b[1] - n[1] * dik];
  k.verf(KALK, SM.muur); muur(k, voor.top, [...B.map(q => ({ lijn: rond(q), onder: KAP })), ...(voor.gaten ?? [])], KAP); for (const q of B) dagkant(k, q, dik, KAP);
  k.verf(ZAND, SM.steen); let x = 0; for (const q of [...B, { x: w + 9, r: 9 }]) { const e = Math.min(w, q.x - q.r); if (e > x + 0.01) k.vlak([x, KAP, -dik], [e, KAP, -dik], [e, KAP, 0], [x, KAP, 0]); x = q.x + q.r; }
  langs(k, b2, a2); k.verf(KALK, SM.muur); const C = B.map(q => ({ ...q, x: w - q.x })); muur(k, achter, C.map(q => ({ lijn: rond(q), onder: KAP })), KAP); for (const q of C) band(k, q);
}

// ---------------------------------------------------------------- zuilen
/** Een krullend blad op een kapiteel: van y0 omhoog en dan naar buiten. */
function blad(k: Bouwer, hoek: number, r: number, y0: number, h: number, b: number, uit: number) {
  const c = Math.cos(hoek), s = Math.sin(hoek), Q: [number, number, number][] = [[r, 0, b], [r + 0.03, 0.5, b * 1.1], [r + uit * 0.45, 0.84, b * 0.85], [r + uit, 0.95, b * 0.5], [r + uit * 1.12, 0.78, 0.02]], pt = ([q, y, m]: [number, number, number], t: number): P => [c * q - s * m * t, y0 + y * h, s * q + c * m * t];
  for (let i = 0; i < 4; i++) vier(k, pt(Q[i], -1), pt(Q[i], 1), pt(Q[i + 1], 1), pt(Q[i + 1], -1), i < 3 ? [c, 0.2 - i * 0.2, s] : [c * 0.3, -1, s * 0.3]);
}
export function zuil(k: Bouwer, { u, v, r, h }: Zuil) {
  op(k, u, v); k.verf([186, 176, 156], SM.steen).ring(0, 0, r * 1.62, r * 1.62, 0, 0.3, 8).ring(0, 0, r * 1.62, r * 1.48, 0.3, 0.4, 8).ring(0, 0, r * 1.48, r * 1.48, 0.4, 1.02, 8).ring(0, 0, r * 1.48, r * 1.18, 1.02, 1.2, 8).romp([[1.18, r * 1.12, r * 1.12], [1.26, r * 1.2, r * 1.2], [1.35, r * 1.02, r * 1.02]], 16);
  k.verf(ROND, SM.steen).ring(0, 0, r, r, 1.33, h - 1, 20, 0.5, true).romp([[h - 1.04, r * 1.02, r * 1.02], [h - 0.99, r * 1.1, r * 1.1], [h - 0.94, r * 1.02, r * 1.02]], 16).verf([172, 160, 138], SM.steen).romp([[h - 0.95, r, r], [h - 0.6, r * 1.02, r * 1.02], [h - 0.34, r * 1.18, r * 1.18], [h - 0.2, r * 1.36, r * 1.36]], 14);
  k.verf([212, 200, 176], SM.steen); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; blad(k, a, r * 1.01, h - 0.94, 0.42, 0.17, 0.15); blad(k, a + Math.PI / 8, r * 1.06, h - 0.74, 0.52, 0.17, 0.24); } k.ring(0, 0, r * 1.44, r * 1.66, h - 0.22, h - 0.14, 8).ring(0, 0, r * 1.66, r * 1.66, h - 0.14, h, 8).schijf(0, h, 0, r * 1.66, 8);
}

/** Een halve zuil tegen de buitenmuur, met een kapiteel; daarboven loopt de stijl door tot de balk. */
function schalk(k: Bouwer, u: number, v: number, r: number, h: number) {
  op(k, u, v); k.verf([186, 176, 156], SM.steen).ring(0, 0, r * 1.6, r * 1.6, 0, 1, 8).ring(0, 0, r * 1.6, r * 1.1, 1, 1.18, 8).verf(ROND, SM.steen).ring(0, 0, r, r, 1.1, h - 0.6, 12, 0.5, true).romp([[h - 0.64, r * 1.02, r * 1.02], [h - 0.58, r * 1.14, r * 1.14], [h - 0.52, r * 1.02, r * 1.02], [h - 0.3, r * 1.12, r * 1.12], [h - 0.14, r * 1.36, r * 1.36]], 10).ring(0, 0, r * 1.6, r * 1.6, h - 0.15, h, 8).schijf(0, h, 0, r * 1.6, 8); k.verf([212, 200, 176], SM.steen); for (let i = 0; i < 8; i++) blad(k, (i / 8) * Math.PI * 2, r * 1.03, h - 0.52, 0.42, 0.12, 0.16);
  if (h > KAP) k.verf(BALK, SM.eiken).ring(0, 0, 0.16, 0.16, h, LAAG.voet, 6);
}

/** De ruimte zelf, in de maten van de kerk. `rust` geeft de browser tussendoor even adem. */
export async function bouwRuimte(k: Bouwer, g: Glaswerk, rust: () => Promise<void> = async () => {}) {
  const S = SCHIP, D = DWARS, K = KOOR, recht = (w: number, y: number): UV[] => [[0, y], [w, y]], ribben = [S.u0, ...RIJ, S.u1], lichtraam = (x: number, b: number = LICHTBEUK.b, m = 0): Raam => ({ x, b, onder: LICHTBEUK.onder, top: LICHTBEUK.top, boog: LICHTBEUK.boog, n: 3, laag: 13, spiegel: m % 2 === 1 });
  // ---- gewelven
  k.verf([1, 1, 1], SM.gewelf); zaal(k); for (let i = 0; i < ribben.length - 1; i++) ton(k, [ribben[i], 0], [ribben[i + 1], 0], S.v); const mu = (D.u0 + D.u1) / 2, hu = (D.u1 - D.u0) / 2;
  ton(k, [D.u0, 0], [mu, 0], S.v, 120, undefined, c => hu * c); ton(k, [D.u1, 0], [mu, 0], S.v, 120, undefined, c => hu * c); for (const s of [-1, 1]) { ton(k, [mu, s * S.v], [mu, 0], hu, 120, undefined, c => S.v * c); const e = s < 0 ? D.n : D.z; ton(k, [mu, e], [mu, (e + s * S.v) / 2], hu); ton(k, [mu, (e + s * S.v) / 2], [mu, s * S.v], hu); }
  const koor = [K.u0, ...KOORRIJ]; for (let i = 0; i < koor.length - 1; i++) ton(k, [koor[i], 0], [koor[i + 1], 0], K.v);
  for (let i = 0; i < 5; i++) { const f = (q: number, p: number): P => { const [u, v] = tussen(APSIS[i], APSIS[i + 1], q), c = Math.cos(p); return [K.u1 + (u - K.u1) * c, HOOG.voet + HOOG.h * Math.sin(p), v * c]; }; veld(k, Array.from({ length: 9 }, (_, j) => Array.from({ length: 5 }, (_, q) => punt(f, q / 4, hoek(j), [K.u1, HOOG.voet, 0], [q * 60, (j / NB) * 240, 3])))); }
  await rust();
  const smal = (V: readonly number[], uit: number) => { const s = Math.sign(uit); for (let i = 0; i < V.length - 1; i++) gewelf(k, [V[i], s * S.uit], [V[i + 1], s * S.uit], [V[i], uit], [V[i + 1], uit], LAAG); }, wijd = (V: readonly number[], uit: number) => { const s = Math.sign(uit), l = s * WIJD.lijn; for (let i = 0; i < V.length - 1; i++) gewelf(k, [V[i], s * S.uit], [V[i + 1], s * S.uit], [V[i], l], [V[i + 1], l], LAAG, [V[i], uit], [V[i + 1], uit]); };
  k.verf([1, 1, 1], SM.gewelf); smal([...VAKKEN.smalN.slice(0, -1), WIJD.wn], SMAL.n); smal([...VAKKEN.smalZ.slice(0, -1), WIJD.wz], SMAL.z); wijd(VAKKEN.wijdN, WIJD.n); wijd(VAKKEN.wijdZ, WIJD.z); for (let i = 0; i < 13; i++) gewelf(k, OMIN[i], OMIN[i + 1], OMUIT[i], OMUIT[i + 1], KRANS);
  // waar de smalle beuk op de brede uitkomt verspringt het gewelf: daar zit een muurtje tussen de twee bogen
  k.verf(KALK, SM.muur); for (const s of [-1, 1]) { const u = s < 0 ? WIJD.wn : WIJD.wz, A = boog(Math.abs(s < 0 ? SMAL.n : SMAL.z) - S.uit, LAAG.voet, LAAG.h, S.uit), B = boog(WIJD.lijn - S.uit, LAAG.voet, LAAG.h, S.uit); for (let i = 0; i < NB; i++) for (const e of [-1, 1]) vier(k, [u, A[i][1], s * A[i][0]], [u, A[i + 1][1], s * A[i + 1][0]], [u, B[i + 1][1], s * B[i + 1][0]], [u, B[i][1], s * B[i][0]], [e, 0, 0]); }
  await rust();
  // ---- buitenmuren met ramen, per vak
  const buiten = (V: readonly number[], v: number, R: readonly Raam[]) => { for (let i = 0; i < V.length - 1; i++) { const n = v < 0, a: UV = [n ? V[i] : V[i + 1], v], b: UV = [n ? V[i + 1] : V[i], v], w = langs(k, a, b), r = { ...R[i], x: n ? R[i].x - V[i] : V[i + 1] - R[i].x }, gat = raam(k, g, r); k.verf(KALK, SM.muur); muur(k, boog(w, LAAG.voet, LAAG.h), [gat]); } };
  buiten([...VAKKEN.smalN.slice(0, -1), WIJD.wn], SMAL.n, ZIJRAMEN.smalN); buiten([...VAKKEN.smalZ.slice(0, -1), WIJD.wz], SMAL.z, ZIJRAMEN.smalZ); buiten(VAKKEN.wijdN, WIJD.n, ZIJRAMEN.wijdN); buiten(VAKKEN.wijdZ, WIJD.z, ZIJRAMEN.wijdZ); await rust();
  for (let i = 0; i < 13; i++) { const w = langs(k, OMUIT[i], OMUIT[i + 1]), gat = raam(k, g, KRANSRAMEN[i], 0.42, 0.3); k.verf(KALK, SM.muur); muur(k, boog(w, KRANS.voet, KRANS.h), [gat]); }
  // ---- de westkant: links en rechts van de toren, met aan de zuidkant de deur
  const west = (u: number, a: number, b: number, r: { v: number } & Omit<Raam, 'x'>, top: UV[], deur?: Gat) => { langs(k, [u, a], [u, b]); const gat = raam(k, g, { ...r, x: a - r.v }); k.verf(KALK, SM.muur); muur(k, top, deur ? [gat, deur] : [gat]); };
  const deur = { x: SMAL.z - POORT.v, b: POORT.b + 0.24, top: POORT.top + 0.1, boog: 1.1 }, D1 = kop(deur, 0, 7); west(SMAL.wz, SMAL.z, S.uit, WESTRAMEN.zuid, boog(SMAL.z - S.uit, LAAG.voet, LAAG.h), { lijn: D1, onder: 0 }); { k.verf(ZAND, SM.steen); lint(k, D1, kop(deur, 0.3, 7), 0.014); const ys = deur.top - deur.boog; for (const s of [-1, 1]) { const x = deur.x + (s * deur.b) / 2, e = x + s * 0.3; k.vlak([Math.min(x, e), 0, 0.014], [Math.max(x, e), 0, 0.014], [Math.max(x, e), ys, 0.014], [Math.min(x, e), ys, 0.014]); vier(k, [x, 0, 0], [x, ys, 0], [x, ys, -1.02], [x, 0, -1.02], [-s, 0, 0]); } for (let i = 0; i < D1.length - 1; i++) vier(k, [D1[i][0], D1[i][1], 0], [D1[i + 1][0], D1[i + 1][1], 0], [D1[i + 1][0], D1[i + 1][1], -1.02], [D1[i][0], D1[i][1], -1.02], [deur.x - D1[i][0], -1, 0]); }
  west(SMAL.wn, -S.uit, SMAL.n, WESTRAMEN.noord, boog(-S.uit - SMAL.n, LAAG.voet, LAAG.h)); west(WIJD.wz, WIJD.z, SMAL.z, WESTRAMEN.wijdZ, recht(WIJD.z - SMAL.z, LAAG.voet)); west(WIJD.wn, SMAL.n, WIJD.n, WESTRAMEN.wijdN, recht(SMAL.n - WIJD.n, LAAG.voet));
  for (const [u, a] of [[SMAL.wz, 1], [SMAL.wn, -1]] as const) { langs(k, a > 0 ? [u, S.uit] : [S.u0 + 0.22, -S.uit], a > 0 ? [S.u0 + 0.22, S.uit] : [u, -S.uit]); k.verf(KALK, SM.muur); muur(k, recht(S.u0 + 0.22 - u, LAAG.voet)); }
  await rust();
  // ---- het schip: bogen, licht en de muur bij de toren
  const schipbogen: Boog[] = [{ x: 7.42 - S.u0, r: 2.6 }, ...RIJ.map((u, i) => { const e = i < 5 ? RIJ[i + 1] : 68.52; return { x: (u + e) / 2 - S.u0, r: (e - u - 1.3) / 2 }; })], L = S.u1 - S.u0;
  for (const s of [-1, 1]) { const n = s < 0, X = (x: number) => (n ? x : L - x), B = schipbogen.map(b => ({ ...b, x: X(b.x) })).sort((a, b) => a.x - b.x), a: UV = [n ? S.u0 : S.u1, s * S.v], b: UV = [n ? S.u1 : S.u0, s * S.v]; langs(k, a, b); const gaten = LICHTBEUK.schip.map((u, i) => raam(k, g, lichtraam(X(u - S.u0), LICHTBEUK.b, i + (n ? 0 : 1)), 0.35, 0.26, false)); bogenrij(k, a, b, S.uit - S.v, B, { top: recht(L, HOOG.voet), gaten }, recht(L, LAAG.voet)); langs(k, a, b); k.verf(ZAND, SM.steen).blok(0, 12.35, 0, L, 12.6, 0.16, 'a').blok(0, 12.22, 0, L, 12.35, 0.08, 'a').verf(EIK, SM.eiken).blok(0, HOOG.voet - 0.3, 0, L, HOOG.voet + 0.05, 0.2, 'a'); }
  { langs(k, [S.u0, S.v], [S.u0, -S.v]); const x = S.v, G: Gat = { lijn: kop({ x, b: TOREN.oost, top: TOREN.oosttop, boog: 1.1 }, 0, 6), onder: 0 }; k.verf(KALK, SM.muur); muur(k, boog(S.v * 2, HOOG.voet, HOOG.h), [G]); k.verf(ZAND, SM.steen); lint(k, G.lijn, kop({ x, b: TOREN.oost, top: TOREN.oosttop, boog: 1.1 }, 0.3, 6), 0.014); for (const s of [-1, 1]) { const e = x + s * 1.5, ys = TOREN.oosttop - 1.1, f = e + s * 0.3; k.vlak([Math.min(e, f), 0, 0.014], [Math.max(e, f), 0, 0.014], [Math.max(e, f), ys, 0.014], [Math.min(e, f), ys, 0.014]); vier(k, [e, 0, 0], [e, ys, 0], [e, ys, TOREN.u1 - S.u0], [e, 0, TOREN.u1 - S.u0], [-s, 0, 0]); } for (let i = 0; i < G.lijn.length - 1; i++) { const [p, q] = [G.lijn[i], G.lijn[i + 1]]; vier(k, [p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], TOREN.u1 - S.u0], [p[0], p[1], TOREN.u1 - S.u0], [x - p[0], -1, 0]); } }
  await rust();
  // ---- in de brede zijbeuken staat bij elke zuil een boog dwars over de beuk, van de zuil naar de buitenmuur
  for (const s of [-1, 1]) { const e = Math.abs(s < 0 ? WIJD.n : WIJD.z), v0 = WIJD.lijn - 0.36, l = e - v0, r = (e - 0.3 - WIJD.lijn - 0.62) / 2, B: Boog = { x: e - 0.3 - r - v0, r }; for (const u of RIJ.slice(3)) { bogenrij(k, [u - s * 0.36, s * v0], [u - s * 0.36, s * e], 0.72, [B], { top: recht(l, LAAG.voet) }, recht(l, LAAG.voet)); zaal(k); k.verf(KALK, SM.muur); vier(k, [u - 0.36, KAP, s * v0], [u + 0.36, KAP, s * v0], [u + 0.36, LAAG.voet + 0.04, s * v0], [u - 0.36, LAAG.voet + 0.04, s * v0], [0, 0, -s]); schalk(k, u, s * e, 0.4, KAP); } }
  for (const [u, v] of [[10.7, SMAL.n], [18.7, SMAL.n], [10.7, SMAL.z], [18.7, SMAL.z]]) schalk(k, u, v, 0.32, 8); for (let i = 1; i < 13; i++) schalk(k, ...OMUIT[i], 0.32, 8);
  await rust();
  // ---- het dwarspand: twee hoge gevels en de bogen naar de zijbeuken en de kooromgang
  for (const s of [-1, 1]) {
    const e = s < 0 ? D.n : D.z, R = s < 0 ? DWARSRAMEN.noord : DWARSRAMEN.zuid, a: UV = [s < 0 ? D.u0 : D.u1, e], b: UV = [s < 0 ? D.u1 : D.u0, e]; let w = langs(k, a, b); const gat = raam(k, g, { ...R, x: w / 2 }); k.verf(KALK, SM.muur); muur(k, boog(w, HOOG.voet, HOOG.h), [gat]);
    // westkant: twee bogen naar de zijbeuk
    const lang = Math.abs(e) - S.v, W1: Boog = { x: 19.05 - S.v, r: 3.5 }, W2: Boog = { x: 10 - S.v, r: 3.75 }, naar = (b: Boog, om: boolean, l: number): Boog => (om ? { ...b, x: l - b.x } : b), p: UV = s > 0 ? [D.u0, e] : [D.u0, -S.v], q: UV = s > 0 ? [D.u0, S.v] : [D.u0, e], om = s > 0;
    w = langs(k, p, q); const hoog = [9.6, 18.6].map((v, i) => raam(k, g, lichtraam(om ? lang - (v - S.v) : v - S.v, 2.2, i), 0.35, 0.24, false)), B = [W1, W2].map(b => naar(b, om, lang)); k.verf(KALK, SM.muur); muur(k, recht(w, HOOG.voet), [...B.map(b => ({ lijn: rond(b), onder: 0 })), ...hoog]); for (const b of B) dagkant(k, b, D.u0 - WIJD.u1, 0);
    { const v1 = s < 0 ? WIJD.n : WIJD.z, l = Math.abs(v1) - S.uit, o = !om; langs(k, om ? [WIJD.u1, S.uit] : [WIJD.u1, v1], om ? [WIJD.u1, v1] : [WIJD.u1, -S.uit]); const t = boog(WIJD.lijn - S.uit, LAAG.voet, LAAG.h), top: UV[] = o ? [[0, LAAG.voet], ...t.map(([x, y]): UV => [l - (WIJD.lijn - S.uit) + x, y])] : [...t, [l, LAAG.voet]], C = [19.05, 10].map((v, i): Boog => ({ x: o ? l - (v - S.uit) : v - S.uit, r: i ? 3.75 : 3.5 })); k.verf(KALK, SM.muur); muur(k, top, C.map(b => ({ lijn: rond(b), onder: 0 }))); for (const b of C) band(k, b); }
    // oostkant: een boog naar de kooromgang en een raam op het oosten
    const p2: UV = om ? [D.u1, S.v] : [D.u1, e], q2: UV = om ? [D.u1, e] : [D.u1, -S.v], O: Boog = { x: 9.85 - S.v, r: 3.4 }; w = langs(k, p2, q2); const oost = [raam(k, g, { ...DWARSRAMEN.oost, x: om ? 19.3 - S.v : lang - (19.3 - S.v) }, 0.35), ...[9.85].map(v => raam(k, g, lichtraam(om ? v - S.v : lang - (v - S.v), 2.2), 0.35, 0.24, false))], b1 = naar(O, !om, lang); k.verf(KALK, SM.muur); muur(k, recht(w, HOOG.voet), [{ lijn: rond(b1), onder: 0 }, ...oost]); dagkant(k, b1, OMUIT[0][0] - D.u1, 0);
    { const v1 = Math.abs(OMUIT[0][1]), l = v1 - K.uit; langs(k, om ? [OMUIT[0][0], v1] : [OMUIT[0][0], -K.uit], om ? [OMUIT[0][0], K.uit] : [OMUIT[0][0], -v1]); const b: Boog = { x: om ? v1 - 9.85 : 9.85 - K.uit, r: 3.4 }; k.verf(KALK, SM.muur); muur(k, boog(l, KRANS.voet, KRANS.h), [{ lijn: rond(b), onder: 0 }]); band(k, b); }
    // lijsten rondom
    for (const [a, b] of [[p, q], [p2, q2]]) { const l = langs(k, a, b); k.verf(ZAND, SM.steen).blok(0, 12.35, 0, l, 12.6, 0.16, 'a').verf(EIK, SM.eiken).blok(0, HOOG.voet - 0.3, 0, l, HOOG.voet + 0.05, 0.2, 'a'); }
    // de zware hoeken van de viering, met een schalk die doorloopt tot het gewelf
    zaal(k); k.verf(ZAND, SM.steen); const vak = (u0: number, u1: number, v1: number) => k.blok(u0, 0, Math.min(s * S.v, s * v1), u1, KAP, Math.max(s * S.v, s * v1), 'bo'); vak(67.87, D.u0, 6.25); vak(D.u1, 80.7, 6.45); vak(S.u0, 4.82, S.uit); for (const u of [D.u0, D.u1]) { op(k, u, s * S.v); k.ring(0, 0, 0.52, 0.52, 0, 0.5, 8).ring(0, 0, 0.52, 0.34, 0.5, 0.75, 8).ring(0, 0, 0.27, 0.27, 0.7, HOOG.voet - 0.7, 12, 0.5, true).romp([[HOOG.voet - 0.72, 0.28, 0.28], [HOOG.voet - 0.5, 0.33, 0.33], [HOOG.voet - 0.2, 0.52, 0.52], [HOOG.voet - 0.05, 0.54, 0.54]], 10); }
  }
  await rust();
  // ---- het koor: bogen, licht en de halve kring
  const lk = K.u1 - K.u0; for (const s of [-1, 1]) { const n = s < 0, X = (x: number) => (n ? x : lk - x), rij = [80.05, ...KOORRIJ], B = [0, 1, 2, 3].map(i => ({ x: X((i ? (rij[i] + rij[i + 1]) / 2 : 83.2) - K.u0), r: 2.5 })).sort((a, b) => a.x - b.x), a: UV = [n ? K.u0 : K.u1, s * K.v], b: UV = [n ? K.u1 : K.u0, s * K.v]; langs(k, a, b); const gaten = LICHTBEUK.koor.map((u, i) => raam(k, g, lichtraam(X(u - K.u0), 2.3, i), 0.35, 0.24, false)); bogenrij(k, a, b, K.uit - K.v, B, { top: recht(lk, HOOG.voet), gaten }, recht(lk, KRANS.voet)); langs(k, a, b); k.verf(ZAND, SM.steen).blok(0, 12.35, 0, lk, 12.6, 0.16, 'a').verf(EIK, SM.eiken).blok(0, HOOG.voet - 0.3, 0, lk, HOOG.voet + 0.05, 0.2, 'a'); }
  for (let i = 0; i < 5; i++) {
    const a = APSIS[i], b = APSIS[i + 1], w = langs(k, a, b), B: Boog = { x: w / 2, r: 1.15, stelt: 1.2 }, L1 = rond(B), gat = raam(k, g, lichtraam(w / 2, 1.9, i), 0.35, 0.22, false); k.verf(KALK, SM.muur); muur(k, recht(w, HOOG.voet), [{ lijn: L1, onder: KAP }, gat], KAP); band(k, B, 0.3); k.verf(ZAND, SM.steen).blok(0, 12.35, 0, w, 12.6, 0.16, 'a').verf(EIK, SM.eiken).blok(0, HOOG.voet - 0.3, 0, w, HOOG.voet + 0.05, 0.2, 'a');
    const plek = ([x, y]: UV): P => { const e = M.elements; return [e[0] * x + e[12], y, e[2] * x + e[14]]; }, binnen = [[B.x - B.r, KAP] as UV, ...L1, [B.x + B.r, KAP] as UV].map(plek), o1 = OMIN[i + 5], o0 = OMIN[i + 4], w2 = langs(k, o1, o0), B2: Boog = { ...B, x: w2 / 2 }, L2 = rond(B2); k.verf(KALK, SM.muur); muur(k, recht(w2, KRANS.voet), [{ lijn: L2, onder: KAP }], KAP); band(k, B2, 0.3); k.verf(ZAND, SM.steen); const buiten_ = [[B2.x - B2.r, KAP] as UV, ...L2, [B2.x + B2.r, KAP] as UV].map(plek).reverse(), hart: UV = [(a[0] + b[0] + o0[0] + o1[0]) / 4, (a[1] + b[1] + o0[1] + o1[1]) / 4]; zaal(k);
    for (let j = 0; j < binnen.length - 1; j++) vier(k, binnen[j], binnen[j + 1], buiten_[j + 1], buiten_[j], [hart[0] - binnen[j][0], KAP + 1 - binnen[j][1] - (j > 0 && j < binnen.length - 2 ? 1 : 0), hart[1] - binnen[j][2]]); // de binnenkant van de boog
  }
  await rust();
  for (const z of ZUILEN) zuil(k, z);
  await rust();
  // ---- vloeren, en de ruimte onder de toren
  zaal(k); const vloer = (u0: number, u1: number, v0: number, v1: number, soort: number) => { k.verf([soort, 0, 0], SM.vloer); const n = Math.max(1, Math.round((u1 - u0) / 12)); for (let i = 0; i < n; i++) { const [a, b] = [lerp(u0, u1, i / n), lerp(u0, u1, (i + 1) / n)]; k.vlak([a, 0.03, v1], [b, 0.03, v1], [b, 0.03, v0], [a, 0.03, v0]); } };
  vloer(SMAL.wz, WIJD.wz, SMAL.n, SMAL.z, 0); vloer(WIJD.wz, D.u0, WIJD.n, WIJD.z, 0); vloer(D.u0, OMUIT[0][0], D.n, D.z, 0); vloer(TOREN.buiten, S.u0, -TOREN.v, TOREN.v, 2); vloer(POORT.buiten, SMAL.wz, POORT.v - POORT.b / 2 - 0.12, POORT.v + POORT.b / 2 + 0.12, 2); k.verf([1, 0, 0], SM.vloer); for (let i = 1; i < 13; i++) { const [a, b, c] = [OMUIT[0], OMUIT[i], OMUIT[i + 1] ?? OMUIT[13]]; if (i < 13) k.vlak([a[0], 0.03, a[1]], [c[0], 0.03, c[1]], [b[0], 0.03, b[1]]); }
  const T = TOREN; for (const s of [-1, 1]) { langs(k, s < 0 ? [T.u0, -T.v] : [T.u1, T.v], s < 0 ? [T.u1, -T.v] : [T.u0, T.v]); k.verf(STEENROOD, SM.baksteen); muur(k, recht(T.u1 - T.u0, T.y)); }
  for (const [u, a, b, top] of [[T.u0, T.b, 0.95, T.top], [T.u1, T.oost, 1.1, T.oosttop]] as const) { const o = u > 0; langs(k, o ? [u, -T.v] : [u, T.v], o ? [u, T.v] : [u, -T.v]); k.verf(STEENROOD, SM.baksteen); muur(k, recht(T.v * 2, T.y), [{ lijn: kop({ x: T.v, b: a, top, boog: b }, 0, o ? 6 : 7), onder: 0 }]); }
  zaal(k); k.verf(EIK, SM.eiken); k.vlak([T.u0, T.y, -T.v], [T.u1, T.y, -T.v], [T.u1, T.y, T.v], [T.u0, T.y, T.v]); for (let i = 0; i < 6; i++) { const u = lerp(T.u0 + 0.3, T.u1 - 0.3, i / 5); k.blok(u - 0.13, T.y - 0.32, -T.v, u + 0.13, T.y, T.v, 'bva'); }
  void LAGEN;
}
