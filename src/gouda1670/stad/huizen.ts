// De huizen van 1670: baksteen met een houten pui, de meeste met een trapgevel. Waar ze staan en hoe breed ze zijn komt uit de straatmeting van 1617 en de percelen; goot, nok en dakhelling zijn gemeten aan veertig huizen die er nog staan.
// Welk huis welke gevel had weet niemand: de verdeling is een schatting naar wat er over is en wat de boeken erover zeggen (Bronnenboek, 'Maten en bouwregels'). De kleuren komen van schilderijen uit Delft en Haarlem uit dezelfde jaren.
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, DONKER, EIK, H, HOUT, IJZER, nrVan, tint, ZIE, type Gat, type Timmer, type Werk } from '../../gouda1450/stad/hout';
import { naastBaan, zietVoor } from '../baanlijn';

/** 0 trapgevel, 1 trapgevel met banden en blokken van zandsteen, 2 effen puntgevel, 3 laag huisje, 4 dak langs de straat, 5 houten gevel, 6 halsgevel, 7 pakhuis met luiken en een hijsbalk. */
export type Soort = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export interface Huis { x: number; y: number; ux: number; uy: number; b: number; diep: number; erf: number; soort: Soort; goot: number; nok: number; zaad: number; af: number; voor: number; rijk: number }
const Q = 40;
type P = [number, number, number];

export const BAKSTEEN: Kleur[] = [[146, 97, 75], [136, 88, 68], [155, 107, 82], [124, 81, 65], [161, 116, 89], [143, 102, 84]], GEEL: Kleur[] = [[158, 130, 94], [148, 118, 86], [166, 138, 102], [144, 116, 90]], ZANDSTEEN: Kleur = [206, 197, 172], KALK: Kleur = [232, 224, 204];
export const PAN: Kleur[] = [[150, 96, 74], [140, 88, 68], [159, 106, 82], [128, 85, 69], [165, 113, 89]], PUI: Kleur[] = [[138, 120, 100], [116, 96, 76], [152, 138, 118], [104, 84, 66], [128, 74, 52], [92, 100, 82], [160, 136, 96]];
const KOZIJN: Kleur[] = [[184, 174, 154], [160, 148, 130], [198, 186, 160], [134, 116, 96]], BUITEN: Kleur[] = [[111, 110, 89], [96, 106, 84], [128, 97, 63], [122, 112, 96]], BINNEN: Kleur[] = [[152, 63, 39], [160, 74, 44], [136, 56, 38]], RUIT: Kleur = [150, 164, 150], BLAUW: Kleur = [136, 142, 146];

/** Langs Haven, Gouwe en Markt stonden de grootste huizen. */
const HAVEN: [number, number][] = [[50, -165], [113, -243], [154, -300], [214, -420], [261, -486]], GOUWE: [number, number][] = [[-412, 37], [-350, 0], [-293, -62], [-262, -98], [-211, -152], [-160, -205], [-117, -222], [-78, -212], [-34, -176], [14, -138]];
const naast = (x: number, y: number, l: [number, number][]) => { let d = 1e9; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, e] = l[i], u = c - a, v = e - b, t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - t * u, y - b - t * v)); } return d; };

/** Huizen waarvan we meer weten dan de breedte: 't Hooge Huys van zeeheld Jan den Haen op de Molenwerf (Gouda Tijdmachine, 1667), en Hoge Gouwe 129, een van de twee halsgevels die uit deze tijd bekend zijn. */
const BEKEND: [x: number, y: number, wat: Partial<Huis>][] = [[151.9, -153.9, { soort: 1, goot: 11.2, nok: 17.4 }], [-267.5, -112.8, { soort: 6, goot: 8.6, nok: 13.4 }]];

export function leesHuizen(a: Int16Array, bezet: (x: number, y: number) => boolean = () => false): Huis[] {
  const uit: Huis[] = [];
  for (let i = 0; i < a.length; i += 6) {
    const x = a[i] / Q, y = a[i + 1] / Q, h = a[i + 2] / 10000, b = a[i + 3] / Q, l = a[i + 4] / Q, erf = a[i + 5] / Q, ux = Math.cos(h), uy = Math.sin(h), r = dobbel(i + 1670); if (bezet(x, y) || bezet(x + ux * 5, y + uy * 5)) continue;
    const af = naastBaan(x, y), haven = naast(x, y, HAVEN) < 26, markt = x > -20 && x < 140 && y > -25 && y < 115, gouwe = naast(x, y, GOUWE) < 24, rijk = haven ? 2 : gouwe || markt ? 1 : 0, buiten = x < -462, w = r(), z = r(), q = r();
    let soort: Soort = buiten ? 3 : rijk ? (w < 0.75 ? (q < 0.4 ? 1 : 0) : w < 0.9 ? 2 : w < 0.92 ? 7 : w < 0.97 ? 4 : w < 0.988 ? 5 : 6) : w < 0.5 ? (q < 0.22 ? 1 : 0) : w < 0.82 ? 2 : w < 0.87 ? 7 : w < 0.97 ? 4 : 5;
    const klein = !buiten && !rijk && z < 0.3 && b < 5.4; if (klein && soort !== 4) soort = 3; if (soort === 4 && b < 5 && !klein) soort = 2; if (soort === 6 && b < 4.8) soort = 1; if (b > 9.5 && soort !== 7) soort = 4; if (soort === 7 && b < 4.2) soort = 2;
    const goot = soort === 3 || klein ? 3.3 + 0.6 * q : rijk === 2 ? 8.4 + 1.6 * z : rijk ? 6.6 + 1.6 * z : 5.4 + 1.6 * z, bb = Math.max(2.6, b - 0.1), steil = Math.min(6.2, Math.max(2.2, bb * (0.7 + 0.1 * q))), diep = Math.max(4.2, l);
    uit.push({ x, y, ux, uy, b: bb, diep, erf: Math.max(erf, diep), soort, goot, nok: goot + (soort === 4 ? Math.min(5.4, diep * 0.46) : steil), zaad: i * 8 + 3, af, voor: af < 90 ? zietVoor(x, y, -ux, -uy) : Infinity, rijk });
    for (const [p, q, wat] of BEKEND) if (Math.hypot(p - x, q - y) < 0.5) Object.assign(uit[uit.length - 1], wat);
  }
  return uit;
}

/** Een deur, toonbank, raam of luik in de onderpui. */
export type Opening = Gat & { wat: 'deur' | 'winkel' | 'kruis' | 'luik' };
interface Verf { koz: Kleur; buiten: Kleur; binnen: Kleur; pui: Kleur; stof: [Kleur, number]; licht: Kleur }
const plat = (t: Timmer, x0: number, x1: number, y0: number, y1: number, z: number) => t.vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]), plat2 = (t: Timmer, x0: number, x1: number, y0: number, y1: number, z: number) => t.vlak([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]);
/** Een strook over de hele breedte, maar niet voor de openingen langs. */
function strook(t: Timmer, gaten: Gat[], x0: number, x1: number, y0: number, y1: number, z: number, rand = 0.06) {
  let x = x0; for (const g of gaten.filter(g => g.y0 - rand < y1 && g.y1 + rand > y0).sort((p, q) => p.x0 - q.x0)) { if (g.x0 - rand > x + 0.02) plat(t, x, g.x0 - rand, y0, y1, z); x = Math.max(x, g.x1 + rand); } if (x1 > x + 0.02) plat(t, x, x1, y0, y1, z);
}
/** De ontlastingsboog boven een raam: een rij stenen op hun kant. */
function boogje(t: Timmer, g: Gat, k: Kleur, fijn: boolean) {
  const x = (g.x0 + g.x1) / 2, h = (g.x1 - g.x0) / 2 + 0.09, s = h * 0.36, R = (h * h + s * s) / (2 * s), y = g.y1 + 0.05 + s - R, a = Math.asin(h / R), n = fijn ? 6 : 4, p = (q: number, l: number): P => [x + Math.sin(q) * l, y + Math.cos(q) * l, 0.016]; t.verf(k, MAT.baksteen);
  for (let i = 0; i < n; i++) { const u = a - (i / n) * 2 * a, v = a - ((i + 1) / n) * 2 * a; t.vlak(p(u, R), p(u, R + 0.25), p(v, R + 0.25), p(v, R)); }
  if (!fijn) return; const op = (q: P[]) => q.map(([i, j]): P => [i, j, 0.03]), c = 0.085 / R, e = a - 0.15 / R, xe = Math.sin(a) * R, yb = y + Math.cos(a) * R; t.verf(tint(ZANDSTEEN, 0.92), MAT.steen).vlak(...op([p(c, R - 0.02), p(c, R + 0.28), p(-c, R + 0.28), p(-c, R - 0.02)])); // de sluitsteen
  for (const z of [1, -1]) { const q = op([[x + z * (xe - 0.02), yb, 0], [x + z * (xe + 0.18), yb, 0], [x + z * (xe + 0.18), yb + 0.16, 0], p(z * e, R + 0.27), p(z * e, R - 0.02)]); t.vlak(...(z > 0 ? q : q.reverse())); } // en de twee stenen waar de boog op rust
}
/** Een kruisvenster: boven glas in lood, onder luiken. `d` 3 in een echt gat, 2 en 1 er plat op. */
function kruis(t: Timmer, g: Gat, r: () => number, v: Verf, d: number, hoog = 0.5) {
  const { x0, x1, y0, y1 } = g, m = (x0 + x1) / 2, yk = y0 + (y1 - y0) * hoog, b = (x1 - x0) / 2, lot = r(), open = lot < 0.62, half = lot > 0.52 && lot < 0.62;
  if (d < 3) { const q = d > 1 ? [[x0 + 0.06, m - 0.04], [m + 0.04, x1 - 0.06]] : [[x0 + 0.04, x1 - 0.04]], op = (y: number, z: number) => { for (const [a, c] of q) plat(t, a, c, y, z, 0.022); }; t.verf(v.koz, H.balk); plat(t, x0 - 0.07, x1 + 0.07, y0 - 0.07, y1 + 0.07, 0.012); t.verf(RUIT, MAT.ruit); op(yk + 0.05, y1 - 0.03); t.verf(open ? DONKER : v.buiten, open ? 0 : H.plank); op(y0 + 0.03, yk - 0.05); if (open) { t.verf(v.binnen, H.plank); plat(t, x0 - b + 0.02, x0 - 0.05, y0, yk, 0.03); plat(t, x1 + 0.05, x1 + b - 0.02, y0, yk, 0.03); } return; }
  t.verf(DONKER, H.kijk); plat(t, x0, x1, y0, yk, -0.15); t.verf(RUIT, MAT.ruit); plat(t, x0, x1, yk, y1, -0.09); if (lot > 0.45) { t.verf(RUIT, MAT.ruit); plat(t, x0, x1, y0, yk, -0.11); }
  t.verf(v.koz, H.balk).blok(x0, y0, -0.1, x0 + 0.08, y1, 0.02, 'obal').blok(x1 - 0.08, y0, -0.1, x1, y1, 0.02, 'obar').blok(m - 0.045, y0, -0.1, m + 0.045, y1, 0, 'oba').verf(v.koz, H.ligger).blok(x0, yk - 0.045, -0.1, x1, yk + 0.045, 0.01, 'alr').blok(x0, y1 - 0.07, -0.1, x1, y1, 0.02, 'blra').blok(x0 - 0.06, y0 - 0.07, -0.02, x1 + 0.06, y0, 0.07, 'a');
  for (const s of [-1, 1]) {
    if (!open) { t.verf(v.buiten, H.plank).blok(s < 0 ? x0 + 0.07 : m + 0.01, y0, -0.03, s < 0 ? m - 0.01 : x1 - 0.07, yk - 0.04, 0.005, 'oba'); continue; } if (half && s > 0) { t.even(x1 - 0.04, 0, 0.02, 1.35, () => t.verf(v.buiten, H.plank).blok(-b + 0.05, y0, -0.02, 0, yk - 0.03, 0.02)); continue; }
    const a = s < 0 ? x0 - b + 0.03 : x1 + 0.03, c = s < 0 ? x0 - 0.03 : x1 + b - 0.03; t.verf(v.binnen, H.plank).blok(a, y0, 0.015, c, yk - 0.02, 0.05, 'ob'.concat('a')); if (d > 2) { t.verf(IJZER, 0); for (const y of [y0 + 0.14, yk - 0.2]) plat(t, a + 0.03, c - 0.03, y, y + 0.045, 0.056); }
  }
}
/** De trappen van een gevel, van de goot tot boven de nok, met dekplaten van steen. `gat` is het zolderraam in het midden. */
function trap(t: Timmer, B: number, e: number, top: number, m: number, dik: number, k: [Kleur, number], d: number, gaten: Gat[] = []) {
  const hs = (top - e) / m, W = (i: number) => B - ((B - 0.34) * i) / (m - 1), q = gaten.length ? Math.max(...gaten.map(g => Math.max(-g.x0, g.x1))) + 0.04 : 0, j = gaten.length ? Math.min(m - 1, Math.ceil((Math.max(...gaten.map(g => g.y1)) + 0.04 - e) / hs)) : 0; if (j) t.verf(...k).wand(-q, q, e, e + j * hs, 0, gaten, 0.16);
  for (let i = 0; i < m; i++) {
    const y0 = e + i * hs, y1 = y0 + hs, b = W(i), c = i < m - 1 ? W(i + 1) : 0; t.verf(...k); if (i < j) { plat(t, -b, -q, y0, y1, 0); plat(t, q, b, y0, y1, 0); } else plat(t, -b, b, y0, y1, 0);
    t.vlak([b, y0, 0], [b, y0, -dik], [b, y1, -dik], [b, y1, 0]).vlak([-b, y0, -dik], [-b, y0, 0], [-b, y1, 0], [-b, y1, -dik]); if (d) plat2(t, -b, b, y0, y1, -dik);
    if (d < 2) { t.verf(ZANDSTEEN, MAT.steen); if (c) t.vlak([c, y1, 0], [b, y1, 0], [b, y1, -dik], [c, y1, -dik]).vlak([-b, y1, 0], [-c, y1, 0], [-c, y1, -dik], [-b, y1, -dik]); else t.vlak([-b, y1, 0], [b, y1, 0], [b, y1, -dik], [-b, y1, -dik]); continue; }
    t.verf(tint(ZANDSTEEN, 0.9 + 0.1 * (i % 2)), MAT.steen); if (c) t.blok(c, y1, -dik - 0.03, b + 0.05, y1 + 0.08, 0.05, 'ola').blok(-b - 0.05, y1, -dik - 0.03, -c, y1 + 0.08, 0.05, 'ora'); else t.blok(-b - 0.05, y1, -dik - 0.03, b + 0.05, y1 + 0.08, 0.05, 'o').blok(-0.17, y1 + 0.08, -dik / 2 - 0.15, 0.17, y1 + 0.42, -dik / 2 + 0.16, 'o').blok(-0.22, y1 + 0.42, -dik / 2 - 0.2, 0.22, y1 + 0.5, -dik / 2 + 0.21, '');
  }
}
/** Een effen punt die een stukje boven het dak uitsteekt, met een kleine tuit bovenop. */
function tuit(t: Timmer, B: number, e: number, n: number, dik: number, k: [Kleur, number], d: number, gaten: Gat[] = []) {
  const s = 0.34, v = 0.3, h = n + 0.26, a = B + 0.02, q = gaten.length ? Math.max(...gaten.map(g => Math.max(-g.x0, g.x1))) + 0.04 : 0, yq = gaten.length ? Math.max(...gaten.map(g => g.y1)) + 0.06 : e, bij = (y: number) => v + ((a - v) * (h - y)) / (h - e - s); t.verf(...k);
  if (q) { t.wand(-q, q, e, yq, 0, gaten, 0.16).vlak([q, e, 0], [a, e, 0], [a, e + s, 0], [bij(yq), yq, 0], [q, yq, 0]).vlak([-a, e, 0], [-q, e, 0], [-q, yq, 0], [-bij(yq), yq, 0], [-a, e + s, 0]).vlak([-bij(yq), yq, 0], [bij(yq), yq, 0], [v, h, 0], [-v, h, 0]); } else t.vlak([-a, e, 0], [a, e, 0], [a, e + s, 0], [v, h, 0], [-v, h, 0], [-a, e + s, 0]);
  plat(t, -v, v, h, h + 0.5, 0); if (d) t.vlak([a, e, -dik], [-a, e, -dik], [-a, e + s, -dik], [-v, h, -dik], [v, h, -dik], [a, e + s, -dik]);
  t.vlak([a, e, 0], [a, e, -dik], [a, e + s, -dik], [a, e + s, 0]).vlak([-a, e, -dik], [-a, e, 0], [-a, e + s, 0], [-a, e + s, -dik]).verf(ZANDSTEEN, MAT.steen).vlak([a, e + s, 0], [a, e + s, -dik], [v, h, -dik], [v, h, 0]).vlak([-a, e + s, -dik], [-a, e + s, 0], [-v, h, 0], [-v, h, -dik]).verf(...k).blok(-v, h, -dik, v, h + 0.5, 0, 'ov').verf(ZANDSTEEN, MAT.steen).blok(-v - 0.06, h + 0.5, -dik - 0.05, v + 0.06, h + 0.6, 0.05, d ? '' : 'oa');
  if (d > 1) { t.verf(tint(k[0], 1.14), MAT.baksteen); const len = Math.hypot(a - v, h - e - s), nn = Math.round(len / 0.8), ux = (v - a) / len, uy = (h - e - s) / len; for (let i = 0; i < nn; i++) { const o = ((i + 0.15) / nn) * len, p = (i + 0.85) / nn * len, c = (o + p) / 2; for (const z of [1, -1]) { const A: P = [z * (a + ux * o), e + s + uy * o, 0.012], C: P = [z * (a + ux * p), e + s + uy * p, 0.012], D: P = [z * (a + ux * c - uy * 0.42), e + s + uy * c + ux * 0.42, 0.012]; if (z > 0) t.drie(A, C, D); else t.drie(C, A, D); } } } // vlechtingen: driehoekjes schuin metselwerk langs de rand
}
/** Het nieuwste van het nieuwste: een hals met klauwstukken en een boogje erbovenop. */
function hals(t: Timmer, B: number, e: number, n: number, dik: number, k: [Kleur, number], d: number) {
  const b = Math.min(1.25, B * 0.5), y = e + (n - e) * 0.16, top = n + 0.1; t.verf(...k); plat(t, -B, B, e, y, 0); t.blok(-b, y, -dik, b, top, 0, 'ob').blok(-B, e, -dik, B, y, 0, 'ovb').verf(ZANDSTEEN, MAT.steen).blok(-B - 0.06, y, -dik - 0.03, B + 0.06, y + 0.12, 0.08, 'o').blok(-b - 0.1, top, -dik - 0.04, b + 0.1, top + 0.14, 0.1, 'o');
  const boog = (i: number): P => { const a = (i / 8) * Math.PI; return [Math.cos(a) * (b + 0.02), top + 0.14 + Math.sin(a) * 0.62, 0]; }, z = (p: P, q: number): P => [p[0], p[1], q]; t.vlak(...Array.from({ length: 9 }, (_, i) => z(boog(i), 0.04))).vlak(...Array.from({ length: 9 }, (_, i) => z(boog(8 - i), -dik))); for (let i = 0; i < 8; i++) t.vlak(z(boog(i), 0.04), z(boog(i), -dik), z(boog(i + 1), -dik), z(boog(i + 1), 0.04));
  for (const s of [-1, 1]) { const c: P[] = [[b, y + 0.12, 0.02]]; for (let i = 0; i <= 7; i++) { const a = (i / 7) * Math.PI * 0.5, u = Math.sin(a); c.push([b + (B - b) * (1 - u), y + 0.12 + (top - y - 0.6) * (1 - Math.cos(a)) + (i === 0 ? 0 : 0.16), 0.02]); } const m = c.map(([x, q, v]): P => [s * x, q, v]); for (let i = 1; i < m.length - 1; i++) if (s > 0) t.drie(m[0], m[i], m[i + 1]); else t.drie(m[0], m[i + 1], m[i]); const o = m.map(([x, q]): P => [x, q, -dik * 0.6]); for (let i = 1; i < o.length - 1; i++) if (s > 0) t.drie(o[0], o[i + 1], o[i]); else t.drie(o[0], o[i], o[i + 1]); for (let i = 1; i < m.length - 1; i++) if (s > 0) t.vlak(m[i], o[i], o[i + 1], m[i + 1]); else t.vlak(o[i], m[i], m[i + 1], o[i + 1]); }
  if (d > 1) { t.verf(tint(ZANDSTEEN, 1.05), MAT.steen); for (const x of [-b + 0.06, b - 0.3]) t.blok(x, y + 0.12, 0, x + 0.24, top, 0.09, 'oba'); }
}

/** Eén huis. Wie er vlak langs vliegt ziet echte openingen; verderop zijn het dezelfde vormen met minder werk. Geeft terug waar de openingen in de onderpui zitten. */
export function bouwHuis(w: Werk, h: Huis): Opening[] {
  const { vast: t, vorm } = w, r = dobbel(h.zaad), B = h.b / 2, { goot: e, nok: n, diep: L, soort: s } = h, d = h.voor < 15 ? 3 : h.voor < 29 ? 2 : h.af < 80 ? 1 : 0, dichtbij = h.voor < 55, kies = <T>(l: T[]) => l[Math.floor(r() * l.length)], laag = e < 4.4, dwars = s === 4;
  const rood = tint(kies(BAKSTEEN), 0.9 + 0.18 * r()), geel = tint(kies(GEEL), 0.9 + 0.16 * r()), voorkant = (s === 3 || s === 7) && r() < 0.45 ? geel : rood, zij: [Kleur, number] = [r() < 0.45 ? geel : tint(rood, 0.95), MAT.baksteen], pan = tint(kies(PAN), 0.88 + 0.2 * r());
  const v: Verf = { koz: kies(KOZIJN), buiten: tint(kies(BUITEN), 0.94 + 0.14 * r()), binnen: kies(BINNEN), pui: tint(kies(PUI), 0.9 + 0.2 * r()), stof: [voorkant, MAT.baksteen], licht: h.zaad % 5 < 2 ? tint(geel, 1.02) : tint(voorkant, h.zaad % 5 < 4 ? 0.66 : 1.3) }, dik = 0.32;
  // het grove blok voor botsingen, schaduw en spiegeling
  vorm.voor(h.x, h.y, 0, h.ux, h.uy); vorm.nr = nrVan(s === 5 ? ZIE.hout : ZIE.steen); vorm.blok(-B, 0, -L, B, e, 0, 'bo');
  if (dwars) { const m = -L / 2; vorm.vlak([B + 0.1, e - 0.1, 0.25], [B + 0.1, n, m], [-B - 0.1, n, m], [-B - 0.1, e - 0.1, 0.25]).vlak([-B - 0.1, e - 0.1, -L - 0.25], [-B - 0.1, n, m], [B + 0.1, n, m], [B + 0.1, e - 0.1, -L - 0.25]).vlak([B, e, 0], [B, e, -L], [B, n, m]).vlak([-B, e, -L], [-B, e, 0], [-B, n, m]); }
  else { vorm.zadel(B, L, e, n, { voor: -0.1, zij: 0.06, dik: 0 }).punt(B, e, n, -L, 0, true); if (h.af < 85 && (s < 2 || s === 6)) { const top = n + 0.5, hs = (top - e) / 3; for (let i = 0; i < 3; i++) { const b = B - ((B - 0.5) * i) / 2.4; vorm.blok(-b, e + i * hs, -dik, b, e + (i + 1) * hs, 0.06, 'o'); } } else vorm.vlak([-B, e, 0], [B, e, 0], [B, e + 0.3, 0], [0, n + 0.5, 0], [-B, e + 0.3, 0]); }

  t.voor(h.x, h.y, 0, h.ux, h.uy);
  // zijmuren en achterkant
  t.verf(...zij).vlak([B, 0, -0.02], [B, 0, -L], [B, e, -L], [B, e, -0.02]).vlak([-B, 0, -L], [-B, 0, -0.02], [-B, e, -0.02], [-B, e, -L]); plat2(t, -B, B, 0, e, -L); if (!dwars) t.punt(B, e, n, -L, 0, true); else t.vlak([B, e, 0], [B, e, -L], [B, n, -L / 2]).vlak([-B, e, -L], [-B, e, 0], [-B, n, -L / 2]);
  if (d) { const z = -L - 0.012, hok = (x0: number, x1: number, y0: number, y1: number, k: Kleur, m: number) => { t.verf(v.koz, H.balk); plat2(t, x0 - 0.07, x1 + 0.07, y0, y1 + 0.07, z); t.verf(k, m); plat2(t, x0, x1, y0 + 0.02, y1, z - 0.012); }, x = (r() - 0.5) * B; hok(x - 0.45, x + 0.45, 0, 2, v.buiten, H.plank); if (B > 1.9) hok(x > 0 ? x - 1.9 : x + 0.9, x > 0 ? x - 0.9 : x + 1.9, 1, 2.1, RUIT, MAT.ruit); if (!laag) for (const q of [-0.5, 0.5]) hok(q * B - 0.42, q * B + 0.42, e - 2.1, e - 0.7, RUIT, MAT.ruit); if (!dwars && n - e > 2.4) hok(-0.4, 0.4, e + 0.5, e + 1.4, v.buiten, H.plank); }
  // het dak: golvende pannen, met een goot tussen de buren
  const nokrij = (z0: number, z1: number, langsX: boolean) => { t.verf(tint(pan, 0.82), H.tegel); const a = 0.16, b = 0.06, o = (x: number, y: number, z: number): P => langsX ? [z, y, x - L / 2] : [x, y, z]; const q = (p: P, u: P, v: P, c: P) => langsX ? t.vlak(c, v, u, p) : t.vlak(p, u, v, c); q(o(a, n - 0.07, z1), o(a, n - 0.07, z0), o(b, n + 0.09, z0), o(b, n + 0.09, z1)); q(o(b, n + 0.09, z1), o(b, n + 0.09, z0), o(-b, n + 0.09, z0), o(-b, n + 0.09, z1)); q(o(-b, n + 0.09, z1), o(-b, n + 0.09, z0), o(-a, n - 0.07, z0), o(-a, n - 0.07, z1)); };
  t.verf(pan, H.tegel);
  if (dwars) { const m = -L / 2, k = (n - e) / (L / 2), u = 0.3, y = e - k * u * 0.6, X = B + 0.06; t.vlak([-X, y, u], [X, y, u], [X, n, m], [-X, n, m]).vlak([X, y, -L - u], [-X, y, -L - u], [-X, n, m], [X, n, m]); if (d) { t.verf(tint(pan, 0.7), H.tegel).vlak([X, y - 0.08, u], [X, n - 0.08, m], [X, n, m], [X, y, u]).vlak([-X, n - 0.08, m], [-X, y - 0.08, u], [-X, y, u], [-X, n, m]).vlak([X, n - 0.08, m], [X, y - 0.08, -L - u], [X, y, -L - u], [X, n, m]).vlak([-X, y - 0.08, -L - u], [-X, n - 0.08, m], [-X, n, m], [-X, y, -L - u]).verf(tint(HOUT[2], 0.9), H.ligger).blok(-X, y - 0.14, u - 0.14, X, y + 0.02, u + 0.05); nokrij(-X, X, true); } }
  else { t.zadel(B, L, e, n, { voor: s === 5 ? 0.34 : -0.1, achter: 0.12, zij: 0.07, dik: d ? 0.07 : 0, kil: d > 0 }); if (d) { const a = -L - 0.1, f = s === 5 ? 0.32 : -0.26; nokrij(a, f, false); } if (d > 1) t.verf([92, 88, 82], MAT.lood).blok(-B - 0.06, e - 0.16, -L, -B + 0.05, e - 0.04, -0.3, 'olva'); }
  // schoorstenen: voor en achter, met een rand
  const roet = w.rook, plek = (x: number, y: number, z: number, kracht: number) => { const a = Math.atan2(-h.ux, h.uy), c = Math.cos(a), q = Math.sin(a); roet.push([h.x + c * x + q * z, y, h.y - (-q * x + c * z), kracht]); };
  const pijp = (x: number, z: number, hoog: number) => { const a = 0.24, c = dwars ? 0.24 : 0.34, top = n + hoog, voet = dwars ? n - 0.9 : n - ((n - e) / B) * (Math.abs(x) + a) - 0.15; t.verf(tint(zij[0], 0.84), MAT.baksteen).blok(x - a, voet, z - c, x + a, top, z + c, 'ob'); if (d) { t.verf(tint(zij[0], 0.72), MAT.baksteen).blok(x - a - 0.05, top - 0.3, z - c - 0.05, x + a + 0.05, top - 0.14, z + c + 0.05, d > 1 ? '' : 'o').verf(tint(pan, 0.72), H.tegel).vlak([x + a, top, z + c], [x + a, top, z - c], [x + 0.03, top + 0.3, z - c], [x + 0.03, top + 0.3, z + c]).vlak([x - a, top, z - c], [x - a, top, z + c], [x - 0.03, top + 0.3, z + c], [x - 0.03, top + 0.3, z - c]).vlak([x + 0.03, top + 0.3, z + c], [x + 0.03, top + 0.3, z - c], [x - 0.03, top + 0.3, z - c], [x - 0.03, top + 0.3, z + c]); } t.verf(DONKER, 0); plat(t, x - a + 0.04, x + a - 0.04, top - 0.06, top + 0.1, z + c - 0.02); plat2(t, x - a + 0.04, x + a - 0.04, top - 0.06, top + 0.1, z - c + 0.02); if (h.af < 120) vorm.blok(x - a, n - 0.6, z - c, x + a, top + 0.2, z + c, 'o'); if (r() < 0.3) plek(x, top + 0.2, z, 0.75 + 0.8 * r()); };
  if (dwars) { pijp(-B + 0.5, -L / 2, 0.9 + 0.4 * r()); if (d && r() < 0.6) pijp(B - 0.5, -L / 2, 0.9 + 0.3 * r()); } else if (s !== 7) { const a = (r() < 0.5 ? -1 : 1) * (0.12 + 0.2 * r()) * B; if (r() < 0.82) pijp(a, -1 - 0.8 * r(), 0.85 + 0.5 * r()); if (r() < 0.6 && L > 7) pijp(-a * r(), -L + 0.9 + r(), 0.7 + 0.5 * r()); }

  // ---- de voorgevel
  const dl = r() < 0.5 ? -1 : 1, rijkdom = h.rijk, pui = !laag && s !== 7 && (s === 5 || s !== 2 || r() < 0.55), Ph = laag ? e : rijkdom === 2 ? 3.7 + 0.7 * r() : 2.95 + 0.5 * r(), winkel = s !== 3 && r() < (h.af < 36 ? 0.56 : 0.4), db = rijkdom === 2 ? 1.14 : 0.98, yd = 2.14, gaten: Opening[] = [];
  const vul = (x0: number, x1: number) => { const l = x1 - x0; if (l < 0.7) return; const m = l > 3.3 ? 2 : 1, b = Math.min(winkel ? 2.3 : 1.35, (l - 0.24 * (m - 1)) / m), g = (l - b * m) / m; for (let i = 0; i < m; i++) { const a = x0 + g / 2 + i * (b + g); gaten.push({ x0: a, x1: a + b, y0: winkel ? 0.9 : 0.8, y1: yd, wat: winkel ? 'winkel' : pui || !laag ? 'kruis' : 'luik' }); } };
  const midden = h.b > 6.6 && r() < 0.6, dx = midden ? 0 : dl * (B - 0.3 - db / 2); gaten.push({ x0: dx - db / 2, x1: dx + db / 2, y0: 0.14, y1: yd, wat: 'deur' }); if (midden) { vul(-B + 0.26, -db / 2 - 0.2); vul(db / 2 + 0.2, B - 0.26); } else if (dl > 0) vul(-B + 0.24, dx - db / 2 - 0.2); else vul(dx + db / 2 + 0.2, B - 0.24);
  // de ramen op de verdieping
  const rij = Math.max(1, Math.min(5, Math.round(h.b / 2.15))), lagen = laag ? 0 : Math.max(1, Math.round((e - Ph - 0.1) / 2.75)), rb = Math.min(1.26, h.b / rij - 0.72), boven: Gat[] = []; if (!laag && s !== 7) for (let j = 0; j < lagen; j++) { const y = Ph + 0.62 + (j * (e - Ph)) / lagen, hg = Math.min(1.95, (e - Ph) / lagen - 1.12); if (hg > 0.5) for (let i = 0; i < rij; i++) { const x = -B + ((i + 0.5) / rij) * h.b; boven.push({ x0: x - rb / 2, x1: x + rb / 2, y0: y - Ph, y1: y - Ph + hg }); } }
  if (s === 7) for (let y = Ph * 0.2; y < e - 1.5; y += 2.5) boven.push({ x0: -0.62, x1: 0.62, y0: Math.max(0.3, y), y1: Math.max(0.3, y) + 1.62 });
  const E = e - Ph, N = n - Ph, zolder: Gat[] = n - e > 2.1 && !dwars ? [{ x0: -0.42, x1: 0.42, y0: E + 0.34, y1: E + 0.34 + Math.min(1.15, (n - e) * 0.36) }] : [], hel = (rijkdom === 2 ? 0.26 : 0.16) / Math.max(3, N), stappen = Math.max(3, Math.round((n + 0.5 - e) / 0.6));
  if (!d) { // veraf: een vlak met donkere plekken
    t.verf(...v.stof); if (pui) { plat(t, -B, B, Ph, e, 0); t.verf(tint(v.pui, 0.9), H.plank); plat(t, -B, B, 0, Ph, 0.02); } else { plat(t, -B, B, 0, e, 0); t.verf(KALK, MAT.pleister); strook(t, gaten, -B, B, 0, 1.3, 0.012); }
    if (!dwars) { if (s === 5) t.verf(tint(v.pui, 0.9), H.plank).punt(B, e, n, 0.04); else if (s === 2 || s === 3 || s === 7) tuit(t, B, e, n, dik, v.stof, 0); else if (s === 6) hals(t, B, e, n, dik, v.stof, 0); else trap(t, B, e, n + 0.5, Math.min(5, stappen), dik, v.stof, 0); }
    t.verf(DONKER, 0); for (const g of gaten) plat(t, g.x0, g.x1, g.y0, g.y1, 0.03); t.verf([92, 98, 92], MAT.ruit); for (const g of boven) plat(t, g.x0, g.x1, Ph + g.y0, Ph + g.y1, 0.014); for (const g of zolder) plat(t, g.x0, g.x1, Ph + g.y0, Ph + g.y1, 0.014); return gaten;
  }
  const echt = d > 1, hout: [Kleur, number] = [v.pui, H.plank], rijen = [...new Set(boven.map(g => g.y0))].sort((p, q) => p - q);
  const bovenmuur = () => { if (d < 3) { plat(t, -B, B, 0, E, 0); return; } let y = 0; rijen.forEach((y0, i) => { const mij = boven.filter(g => g.y0 === y0), op = i < rijen.length - 1 ? (mij[0].y1 + rijen[i + 1]) / 2 : E; t.wand(-B, B, y, op, 0, mij, 0.15); y = op; }); if (!rijen.length) plat(t, -B, B, 0, E, 0); };
  // de onderpui
  if (pui) {
    const bovenlicht: Gat[] = Ph > 2.85 ? gaten.map(g => ({ x0: g.x0, x1: g.x1, y0: 2.36, y1: Ph - 0.3 })) : [];
    t.verf(...hout); if (echt) { t.wand(-B, B, 0, 2.25, 0, gaten, 0.2).wand(-B, B, 2.25, Ph, 0, bovenlicht, 0.1); } else plat(t, -B, B, 0, Ph, 0); for (const g of bovenlicht) { t.verf(RUIT, MAT.ruit); plat(t, g.x0, g.x1, g.y0, g.y1, echt ? -0.08 : 0.012); if (echt && g.x1 - g.x0 > 1.5) t.verf(v.koz, H.balk).blok((g.x0 + g.x1) / 2 - 0.04, g.y0, -0.08, (g.x0 + g.x1) / 2 + 0.04, g.y1, 0.01, 'oba'); }
    const k = tint(v.pui, 1.14); if (echt) { t.verf(k, H.balk); for (const x of new Set([-B + 0.09, B - 0.09, ...gaten.flatMap(g => [g.x0 - 0.09, g.x1 + 0.09])])) t.blok(x - 0.085, 0, 0, x + 0.085, Ph, 0.07, 'oba'); t.verf(k, H.ligger).blok(-B, 2.18, 0, B, 2.32, 0.09, 'a'); } t.verf(tint(k, 1.04), H.ligger).blok(-B - 0.02, Ph - 0.22, 0, B + 0.02, Ph + 0.02, echt ? 0.17 : 0.12, 'a'); if (echt) t.blok(-B - 0.03, Ph + 0.02, 0, B + 0.03, Ph + 0.08, 0.24, 'a');
  } else { t.verf(...v.stof); if (echt) t.wand(-B, B, 0, Ph, 0, gaten, 0.17); else plat(t, -B, B, 0, Ph, 0); t.verf(KALK, MAT.pleister); strook(t, gaten, -B, B, 0, 1.25 + 0.3 * r(), 0.012, 0); }
  for (const g of gaten) vulGat(t, g, r, v, d, pui);
  // daarboven steen, die iets naar voren helt zodat de regen niet langs de ramen loopt
  if (s === 5) { // een van de laatste houten gevels: de verdieping steekt over
    const q = 0.38, k = tint(v.pui, 1.1); t.verf(k, H.kijk).vlak([-B, Ph, 0], [-B, Ph, q], [B, Ph, q], [B, Ph, 0]).verf(...hout); t.even(0, Ph, q, 0, () => { bovenmuur(); for (const g of boven) kruis(t, g, r, v, d); t.verf(tint(v.pui, 0.94), H.plank).punt(B, E, N, 0.03); for (const g of zolder) kruis(t, g, r, v, 1, 0); t.verf(k, H.ligger); const f = (n - e) / B; for (const z of [-1, 1]) t.balk([z * (B + 0.2), E - f * 0.2, 0.1], [0, N, 0.1], 0.24, 0.05); t.blok(-B - 0.02, -0.03, -0.05, B + 0.02, 0.2, 0.08, 'a'); if (E > 0.6) t.blok(-B, E - 0.1, 0, B, E + 0.1, 0.1, 'a'); }); t.verf(...hout).vlak([B, Ph, q], [B, Ph, 0], [B, e, 0], [B, e, q]).vlak([-B, Ph, 0], [-B, Ph, q], [-B, e, q], [-B, e, 0]); if (echt) { t.verf(k, H.balk); const m = Math.round(h.b / 1.3); for (let i = 0; i <= m; i++) { const x = -B + 0.12 + (i / m) * (h.b - 0.24); t.blok(x - 0.08, Ph - 0.2, 0, x + 0.08, Ph, q + 0.06, 'a'); } }
  } else t.kantel(0, Ph, 0, dwars ? 0 : hel, () => {
    t.verf(...v.stof); if (E > 0.05) { bovenmuur(); t.vlak([B, 0, 0], [B, 0, -0.05], [B, E, -dik], [B, E, 0]).vlak([-B, 0, -0.05], [-B, 0, 0], [-B, E, 0], [-B, E, -dik]); }
    if (!dwars) { if (s === 2 || s === 3 || s === 7) tuit(t, B, E, N, dik, v.stof, d, echt ? zolder : []); else if (s === 6) hals(t, B, E, N, dik, v.stof, d); else trap(t, B, E, N + 0.5, stappen, dik, v.stof, d, echt ? zolder : []); }
    for (const g of boven) { if (s === 7) luiken(t, g, r, v, d > 2); else kruis(t, g, r, v, d); if (dichtbij) boogje(t, g, s === 1 ? tint(ZANDSTEEN, 0.94) : v.licht, d > 2); } for (const g of zolder) { if (s === 6) { t.verf(DONKER, 0); plat(t, g.x0, g.x1, g.y0, g.y1, 0.02); } luiken(t, g, r, v, echt && s !== 6); if (echt && s !== 6) boogje(t, g, v.licht, false); }
    if (s === 1) { t.verf(ZANDSTEEN, MAT.steen); const al = [...boven.map(g => ({ ...g, x0: g.x0 - 0.02, x1: g.x1 + 0.02 })), ...zolder], stap = 0.86; for (let y = 0.34; y < N - 0.6; y += stap) { const m = stappen, hs = (N + 0.5 - E) / m, i = Math.max(0, Math.floor((y - E) / hs)), b = y < E ? B : B - ((B - 0.34) * i) / (m - 1); strook(t, al, -b, b, y, y + 0.15, 0.01, 0.16); } for (const g of boven) for (const x of [g.x0 - 0.17, g.x1]) for (const y of [g.y0, (g.y0 + g.y1) / 2 - 0.1, g.y1 - 0.2]) plat(t, x, x + 0.17, y, y + 0.2, 0.014); }
    if (echt) { t.verf(IJZER, 0); for (const y of [0.32, ...(E > 1 ? [E - 0.1] : [])]) for (const x of h.b > 4.4 ? [-B + 0.26, 0, B - 0.26] : [-B + 0.26, B - 0.26]) t.blok(x - 0.025, y - 0.3, 0, x + 0.025, y + 0.3, 0.035, 'oab'); } // muurankers
    if (d > 2 && r() < 0.34 && !dwars) { const x = 0, y = 0.34, k = ([[70, 92, 120], [150, 62, 46], [196, 158, 72], [86, 110, 78]] as Kleur[])[Math.floor(r() * 4)]; t.verf(ZANDSTEEN, MAT.steen).blok(x - 0.36, y - 0.26, 0, x + 0.36, y + 0.28, 0.07, 'a').verf(k, 0); plat(t, x - 0.28, x + 0.28, y - 0.19, y + 0.21, 0.075); t.verf([226, 206, 150], 0).blok(x - 0.13, y - 0.1, 0.07, x + 0.13, y + 0.06, 0.1, 'a').blok(x - 0.06, y + 0.06, 0.07, x + 0.06, y + 0.16, 0.1, 'oa'); } // een gevelsteen in kleur
    if (s === 7 || (d > 1 && r() < 0.12)) { const y = N - 0.5; t.verf(EIK, H.ligger).balk([0, y, -0.3], [0, y, 1.1], 0.17, 0.2); if (echt) t.verf([126, 104, 74], 0).staaf([0, y - 0.1, 0.95], [0, y - 2.3, 0.95], 0.022, 4).verf(IJZER, 0).staaf([0, y - 2.3, 0.95], [0, y - 2.52, 0.95], 0.045, 4); } // hijsbalk
  });
  if (!echt) return gaten;
  stoep(t, h, gaten, r, v, pui, d, winkel); return gaten;
}
/** Dichte of open houten luiken, voor de zolder en het pakhuis. */
function luiken(t: Timmer, g: Gat, r: () => number, v: Verf, gat: boolean) {
  const { x0, x1, y0, y1 } = g, b = x1 - x0, open = r() < 0.38; if (gat) { t.verf(DONKER, H.kijk); plat(t, x0, x1, y0, y1, -0.15); } t.verf(v.koz, H.balk).blok(x0 - 0.07, y0 - 0.04, -0.03, x0, y1, 0.04, 'oba').blok(x1, y0 - 0.04, -0.03, x1 + 0.07, y1, 0.04, 'oba').blok(x0 - 0.07, y1, -0.03, x1 + 0.07, y1 + 0.07, 0.05, 'a');
  if (open && gat) { for (const s of [-1, 1]) t.verf(v.binnen, H.plank).blok(s < 0 ? x0 - b / 2 : x1 + 0.06, y0, 0.02, s < 0 ? x0 - 0.06 : x1 + b / 2, y1, 0.05, 'oa'); } else { t.verf([128, 97, 63], H.plank).blok(x0, y0, -0.05, x1, y1, 0.02, 'oblra').verf(IJZER, 0); for (const y of [y0 + 0.2, y1 - 0.24]) plat(t, x0 + 0.02, x1 - 0.02, y, y + 0.05, 0.025); }
}
/** Wat er in een opening van de onderpui zit. */
function vulGat(t: Timmer, g: Opening, r: () => number, v: Verf, d: number, pui: boolean) {
  const { x0, x1, y0, y1 } = g, b = x1 - x0, h = y1 - y0, echt = d > 1;
  if (!echt) { t.verf(g.wat === 'deur' ? tint(v.buiten, 0.9) : DONKER, g.wat === 'deur' ? H.plank : 0); plat(t, x0, x1, y0, y1, 0.02); if (g.wat === 'kruis') { t.verf(RUIT, MAT.ruit); plat(t, x0, x1, y0 + h * 0.5, y1, 0.03); } if (g.wat === 'winkel') { t.verf(tint(v.buiten, 1), H.plank).vlak([x0, y1, 0.02], [x0, y1 - 0.16, 0.9], [x1, y1 - 0.16, 0.9], [x1, y1, 0.02]).vlak([x0, y1 - 0.14, 0.9], [x0, y1 + 0.02, 0.02], [x1, y1 + 0.02, 0.02], [x1, y1 - 0.14, 0.9]).blok(x0, y0 - 0.06, 0.02, x1, y0, 0.55, 'a'); } return; }
  const donker = (z: number, k: Kleur = DONKER) => { t.verf(k, H.kijk); plat(t, x0, x1, y0, y1, z); };
  if (g.wat === 'deur') { // vaak een onder- en een bovendeur, met de bovenste open voor het licht
    const lot = r(), k = ([v.buiten, [112, 60, 44], [92, 78, 62], [84, 98, 84], [134, 112, 82]] as Kleur[])[Math.floor(r() * 5)], blad = (a: number, c: number, wijd: number) => t.even(x0, 0, -0.1, wijd, () => { t.verf(k, H.plank).blok(0.02, a, -0.03, b - 0.02, c, 0.03, 'ob'); if (d > 2) { t.verf(IJZER, 0); for (const y of [a + 0.14, c - 0.2]) plat(t, 0.02, b * 0.6, y, y + 0.05, 0.036); t.blok(b - 0.2, (a + c) / 2 - 0.03, 0.03, b - 0.12, (a + c) / 2 + 0.05, 0.07, 'a'); } });
    donker(-0.9, [44, 34, 27]); t.verf(tint(v.pui, 0.6), H.plank).vlak([x0, y0, -0.2], [x0, y0, -0.9], [x0, y1, -0.9], [x0, y1, -0.2]).vlak([x1, y0, -0.9], [x1, y0, -0.2], [x1, y1, -0.2], [x1, y1, -0.9]).verf([120, 92, 74], MAT.baksteen).vlak([x0, y0 - 0.01, -0.1], [x1, y0 - 0.01, -0.1], [x1, y0 - 0.01, -0.9], [x0, y0 - 0.01, -0.9]);
    if (lot < 0.42) { blad(y0, y0 + 1.02, 0); blad(y0 + 1.04, y1, 1.75); } else blad(y0, y1, lot < 0.6 ? 1.4 : 0); t.verf(BLAUW, MAT.steen).blok(x0 - 0.06, 0, -0.1, x1 + 0.06, 0.14, 0.3, 'oa');
  } else if (g.wat === 'winkel') { // het bovenste luik staat als afdak omhoog, het onderste is de toonbank
    donker(-0.8, [46, 36, 29]); t.verf(tint(v.pui, 0.62), H.plank).vlak([x0, y0, -0.2], [x0, y0, -0.8], [x0, y1, -0.8], [x0, y1, -0.2]).vlak([x1, y0, -0.8], [x1, y0, -0.2], [x1, y1, -0.2], [x1, y1, -0.8]);
    const z = 0.5 + 0.2 * r(), q = 0.22 + 0.16 * r(), k = tint(v.buiten, 1.02); t.verf(tint(v.pui, 1.05), H.lig).blok(x0 - 0.03, y0 - 0.07, 0, x1 + 0.03, y0, z).verf(EIK, H.balk); for (const x of [x0 + 0.1, x1 - 0.1]) t.balk([x, y0 - 0.66, 0.05], [x, y0 - 0.08, z - 0.08], 0.06, 0.06, false);
    const a = y1 + 0.03, c = y1 + 0.03 - q; t.verf(v.binnen, H.lig).vlak([x0 - 0.03, a, 0.07], [x0 - 0.03, c, 0.98], [x1 + 0.03, c, 0.98], [x1 + 0.03, a, 0.07]).verf(k, H.lig).vlak([x0 - 0.03, c + 0.06, 1], [x1 + 0.03, c + 0.06, 1], [x1 + 0.03, a + 0.06, 0.07], [x0 - 0.03, a + 0.06, 0.07]).vlak([x0 - 0.03, c, 0.99], [x1 + 0.03, c, 0.99], [x1 + 0.03, c + 0.06, 0.99], [x0 - 0.03, c + 0.06, 0.99]).verf(IJZER, 0); for (const x of [x0 + 0.05, x1 - 0.05]) t.staaf([x, c + 0.03, 0.92], [x, y1 + 0.6, 0.1], 0.014, 3); waar(t, x0 + 0.1, x1 - 0.1, y0, z - 0.06, r, d > 2);
  } else if (g.wat === 'luik') luiken(t, g, r, v, true); else kruis(t, g, r, v, d, pui ? 0.42 : 0.5);
}
/** Koopwaar op de plank: broden, kazen, rollen laken, potten, schoenen, hoeden of pijpen. */
function waar(t: Timmer, x0: number, x1: number, y: number, d: number, r: () => number, fijn: boolean) {
  const soort = Math.floor(r() * 7), n = Math.max(2, Math.round((x1 - x0) / 0.36)), rij = fijn ? 2 : 1;
  for (let j = 0; j < rij; j++) for (let i = 0; i < n; i++) {
    if (r() < 0.14) continue; const x = x0 + ((i + 0.5) / n) * (x1 - x0), z = (0.14 + j * 0.3) * (d / 0.6), v = 0.85 + 0.3 * r();
    if (soort === 0) t.verf(tint([176, 118, 62], v), MAT.doek).romp([[y, 0.1, 0.09, z, x], [y + 0.07, 0.14, 0.12, z, x], [y + 0.14, 0.04, 0.04, z, x]], 7);
    else if (soort === 1) { const m = 1 + Math.floor(r() * 3); t.verf(tint([206, 166, 84], v), 0).ring(x, z, 0.145, 0.145, y, y + 0.085 * m, 9).schijf(x, y + 0.085 * m, z, 0.145, 9); }
    else if (soort === 2) t.verf([[104, 60, 52], [66, 82, 106], [92, 100, 76], [186, 170, 140], [60, 52, 50]][Math.floor(r() * 5)] as unknown as Kleur, MAT.doek).even(x, y + 0.09, z, 0, () => t.balk([-0.13, 0, 0], [0.13, 0, 0], 0.17, 0.17));
    else if (soort === 3) t.verf(tint(r() < 0.6 ? [160, 84, 48] : [206, 200, 186], v), MAT.glans).romp([[y, 0.06, 0.06, z, x], [y + 0.1, 0.11, 0.11, z, x], [y + 0.2, 0.06, 0.06, z, x], [y + 0.24, 0.075, 0.075, z, x]], 8);
    else if (soort === 4) t.verf(tint([64, 46, 36], v), 0).blok(x - 0.045, y, z - 0.12, x + 0.045, y + 0.06, z + 0.12, 'o').blok(x - 0.04, y, z - 0.12, x + 0.04, y + 0.13, z - 0.02, 'o');
    else if (soort === 5) t.verf(tint([48, 44, 44], v), MAT.doek).ring(x, z, 0.17, 0.17, y, y + 0.015, 10).schijf(x, y + 0.015, z, 0.17, 10).ring(x, z, 0.1, 0.085, y + 0.01, y + 0.16, 9).schijf(x, y + 0.16, z, 0.085, 9);
    else { t.verf([232, 228, 218], 0); for (let q = 0; q < 4; q++) t.blok(x - 0.13 + q * 0.07, y, z - 0.11, x - 0.105 + q * 0.07, y + 0.022, z + 0.11, 'o').blok(x - 0.135 + q * 0.07, y, z + 0.1, x - 0.1 + q * 0.07, y + 0.06, z + 0.14, 'o'); }
  }
}
/** Voor de deur: een stoep met een bank, een kelderluik, een luifel, een uithangbord. De stoep was hooguit 1,57 meter diep. */
function stoep(t: Timmer, h: Huis, gaten: Opening[], r: () => number, v: Verf, pui: boolean, d: number, winkel: boolean) {
  const B = h.b / 2, z = 0.85 + 0.5 * r(), deur = gaten[0], k = r() < 0.6 ? BLAUW : tint([170, 120, 92], 0.95); if (r() < 0.78) { t.verf(tint(k, 0.95), k === BLAUW ? MAT.steen : MAT.baksteen).blok(-B + 0.06, 0, 0, B - 0.06, 0.13, z, 'oa'); }
  const ruim = gaten.slice(1)[0]; if (ruim && !winkel && r() < 0.5) { const x = (ruim.x0 + ruim.x1) / 2; t.verf(tint(kiesBank(r), 1), H.lig).blok(x - 0.75, 0.46, 0.1, x + 0.75, 0.52, 0.46).verf(EIK, H.balk); for (const q of [-0.62, 0.62]) t.blok(x + q - 0.05, 0.1, 0.14, x + q + 0.05, 0.46, 0.42, 'ob'); }
  if (h.rijk && ruim && winkel === false && r() < 0.3) { const x = ruim.x1 - 0.1; t.verf(tint(v.buiten, 0.84), H.plank).vlak([x - 1, 0.14, 1.15], [x, 0.14, 1.15], [x, 0.72, 0.02], [x - 1, 0.72, 0.02]).verf(KALK, MAT.steen).vlak([x, 0, 1.15], [x, 0, 0.02], [x, 0.72, 0.02], [x, 0.14, 1.15]).vlak([x - 1, 0, 0.02], [x - 1, 0, 1.15], [x - 1, 0.14, 1.15], [x - 1, 0.72, 0.02]); } // schuin luik van de kelder
  if (pui && r() < 0.36) { const a = 2.34, b = 2.22, q = 1 + 0.3 * r(), w: Kleur = [78, 64, 62]; t.verf(w, H.lig).vlak([-B, b + 0.07, q], [B, b + 0.07, q], [B, a + 0.07, 0.08], [-B, a + 0.07, 0.08]).vlak([-B, a, 0.08], [-B, b, q], [B, b, q], [B, a, 0.08]).vlak([-B, b, q], [B, b, q], [B, b + 0.07, q], [-B, b + 0.07, q]).vlak([B, b, q], [B, a, 0.08], [B, a + 0.07, 0.08], [B, b + 0.07, q]).vlak([-B, a, 0.08], [-B, b, q], [-B, b + 0.07, q], [-B, a + 0.07, 0.08]).verf(IJZER, 0); for (const x of [-B + 0.2, B - 0.2]) t.staaf([x, b + 0.06, q - 0.06], [x, a + 1, 0.1], 0.016, 3); } // luifel aan ijzeren stangen
  if (d > 2 && r() < 0.34) uithang(t, deur.x0 < 0 ? deur.x1 + 0.16 : deur.x0 - 0.16, pui ? 3.05 : 2.75, r);
  const q = r(); if (q < 0.2) { t.verf(tint(HOUT[1], 0.85), H.balk); const m = 1 + Math.floor(r() * 2); for (let i = 0; i < m; i++) t.ton((deur.x0 < 0 ? 1 : -1) * (B - 0.5 - i * 0.72), 0.12, 0.42 + 0.1 * r(), 0.31, 0.84); }
}
const kiesBank = (r: () => number): Kleur => ([[108, 122, 132], [176, 112, 62], [120, 100, 78], [96, 108, 88]] as Kleur[])[Math.floor(r() * 4)];
/** Een bord aan een ijzeren arm: bijna elk huis had een naam en een teken, want huisnummers waren er niet. */
export function uithang(t: Timmer, x: number, y: number, r: () => number) {
  const k = ([[150, 58, 42], [62, 84, 112], [184, 148, 70], [74, 92, 68], [52, 46, 44]] as Kleur[])[Math.floor(r() * 5)], s = Math.floor(r() * 5), z = 0.66; t.verf(IJZER, 0).staaf([x, y, 0], [x, y, 1.05], 0.022, 4).staaf([x, y - 0.42, 0.02], [x, y, 0.55], 0.015, 4); for (const q of [z - 0.2, z + 0.2]) t.staaf([x, y, q], [x, y - 0.12, q], 0.012, 3);
  t.verf(k, H.plank).blok(x - 0.028, y - 0.7, z - 0.27, x + 0.028, y - 0.12, z + 0.27).verf([232, 204, 138], 0);
  for (const q of [x + 0.034, x - 0.034]) { const v = (a: number, b: number, c: number, e: number) => t.blok(Math.min(q, x), y - 0.41 + b, z + a, Math.max(q, x), y - 0.41 + e, z + c); if (s === 0) { v(-0.03, -0.18, 0.03, 0.14); v(-0.1, 0.08, 0.1, 0.18); v(0.03, -0.17, 0.12, -0.08); } else if (s === 1) { v(-0.1, -0.16, 0, 0.16); v(-0.1, -0.16, 0.15, -0.05); } else if (s === 2) { v(-0.12, -0.12, 0.12, 0.05); v(-0.12, 0.05, -0.05, 0.14); v(-0.03, 0.05, 0.03, 0.14); v(0.05, 0.05, 0.12, 0.14); } else if (s === 3) { v(-0.14, -0.03, 0.14, 0.03); v(-0.03, -0.15, 0.03, 0.15); } else { v(-0.12, -0.14, 0.12, -0.05); v(-0.07, -0.05, 0.07, 0.12); } }
}

/** De achterplaats: een schuurtje, een schutting van planken en een groentebed. */
export function bouwErf(w: Werk, h: Huis) {
  const ruimte = h.erf - h.diep; if (ruimte < 5) return; const { vast: t, vorm } = w, r = dobbel(h.zaad + 7777), dicht = h.af < 55, X = (s: number, z: number): [number, number] => [h.x + h.ux * s - h.uy * z, h.y + h.uy * s + h.ux * z];
  if (ruimte > 7 && r() < 0.5) {
    const B = Math.min(h.b * 0.34, 2), L = Math.min(ruimte - 3, 3 + 2 * r()), e = 2.2, n = e + B * 1.2, s = r() < 0.5 ? -1 : 1, [x, y] = X(h.diep + 2.2 + r() * (ruimte - L - 2.6), s * (h.b / 2 - B - 0.15)), steen = r() < 0.5, k: [Kleur, number] = steen ? [tint(GEEL[Math.floor(r() * 4)], 0.88), MAT.baksteen] : [tint(HOUT[Math.floor(r() * 8)], 0.85), H.lig];
    vorm.voor(x, y, 0, h.ux, h.uy); vorm.nr = nrVan(steen ? ZIE.steen : ZIE.hout); vorm.blok(-B, 0, -L, B, e, 0, 'bo').punt(B, e, n, 0).punt(B, e, n, -L, 0, true).zadel(B, L, e, n, { dik: 0, zij: 0.1 }); t.voor(x, y, 0, h.ux, h.uy).verf(...k).blok(-B, 0, -L, B, e, 0, 'bo').punt(B, e, n, 0).punt(B, e, n, -L, 0, true).verf(tint(PAN[Math.floor(r() * 5)], 0.9), H.tegel).zadel(B, L, e, n, { dik: dicht ? 0.07 : 0, zij: 0.12, voor: 0.12, kil: dicht }); if (dicht) t.verf(tint(HOUT[4], 0.9), H.plank).blok(-0.45, 0, 0, 0.45, 1.85, 0.04, 'oa');
  }
  if (!dicht) return; const lot = r(), k: Kleur = r() < 0.3 ? [91, 94, 70] : tint(HOUT[Math.floor(r() * 8)], 0.9 + 0.2 * r()), [x, y] = X(h.diep + 0.1, h.b / 2), l = Math.min(ruimte - 0.3, 5 + 9 * r()); t.langs(x, y, 0, Math.atan2(h.uy, h.ux));
  // tussen de erven: een schutting, een lage heg of een gevlochten hek
  for (let a = 0; a < l - 0.1; a += 1.9) { const b = Math.min(l, a + 1.9), v = 0.88 + 0.24 * r(); if (lot < 0.42) t.verf(tint(k, v), H.plank).blok(a, 0, -0.03, b, 1.62 + 0.16 * r(), 0.03, 'olr'); else if (lot < 0.7) t.verf(tint([74, 92, 44], v), MAT.pleister).blok(a, 0, -0.26, b, 1 + 0.16 * r(), 0.26, 'olr'); else t.verf(tint([128, 108, 82], v), H.riet).blok(a, 0, -0.03, b, 1.02 + 0.1 * r(), 0.03, 'olr'); }
  // een moestuin in bedden
  if (ruimte > 9 && h.b > 3.6 && r() < 0.55) { const m = 2 + Math.floor(r() * 3), q = h.b - 1.4; for (let i = 0; i < m; i++) { const s = h.diep + 3.4 + i * 1.7; if (s > h.erf - 2) break; const [u, v] = X(s, 0), kl: Kleur = ([[92, 112, 52], [70, 96, 46], [112, 128, 66], [86, 70, 52]] as Kleur[])[Math.floor(r() * 4)]; t.voor(u, v, 0, h.ux, h.uy).verf([92, 72, 54], 0).blok(-q / 2, 0, -0.55, q / 2, 0.12, 0.55, 'oa').verf(kl, MAT.pleister); for (const z of [-0.3, 0.22]) t.blok(-q / 2 + 0.1, 0.12, z - 0.14, q / 2 - 0.1, 0.24 + 0.16 * r(), z + 0.14, 'oa'); } }
}
