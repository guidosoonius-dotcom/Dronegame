// Gereedschap voor alles van steen: muren met kantelen, torens met een spits, en gevels met bogen. Elk stuk komt fijn in `vast` en grof in `vorm` (botsingen, schaduw en spiegeling).
import { MAT, type Kleur } from '../../stad/bouwer';
import { naastBaan } from '../baanlijn';
import { DONKER, H, LEI, nrVan, tint, ZIE, type Timmer, type Werk } from './hout';

export const BAK: Kleur = [172, 116, 94], BAKDONKER: Kleur = [156, 106, 88], KALK: Kleur = [214, 205, 184], NATUUR: Kleur = [226, 214, 182], GROEN: Kleur = [118, 116, 92];
/** Hoeveel werk een plek verdient: 2 vlak langs de vlucht, 1 in de buurt, 0 ver weg. */
export const fijnheid = (x: number, y: number) => { const a = naastBaan(x, y); return a < 48 ? 2 : a < 130 ? 1 : 0; };

export interface Boog { x: number; b: number; y0: number; ys: number; spits?: boolean }
/** De lijn van een boog van links naar rechts, met de voeten op `ys`. */
export function booglijn({ x, b, ys, spits }: Boog, n = 8): [number, number][] {
  const r = b / 2; if (!spits) return Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [x + Math.cos(a) * r, ys + Math.sin(a) * r]; });
  const R = b * 1.02, c = R - r, top = Math.acos(c / R), h = Math.max(2, n / 2), links = Array.from({ length: h + 1 }, (_, i): [number, number] => { const a = (i / h) * top; return [x + c - Math.cos(a) * R, ys + Math.sin(a) * R]; }); return [...links, ...links.slice(0, -1).reverse().map(([p, q]): [number, number] => [2 * x - p, q])];
}
export const boogtop = (g: Boog) => Math.max(...booglijn(g).map(p => p[1]));
/** Rechte muur in het vlak z, die naar +z kijkt, met boogopeningen van links naar rechts. De dagkanten lopen `diep` naar achteren; wat erin zit mag je zelf invullen. */
export function boogwand(t: Timmer, x0: number, x1: number, y0: number, y1: number, z: number, bogen: Boog[], diep: number, n = 8, dag?: Kleur) {
  let x = x0; const v = (a: number, b: number, c: number, d: number) => { if (b - a > 0.005 && d - c > 0.005) t.vlak([a, c, z], [b, c, z], [b, d, z], [a, d, z]); }, k = t.kleur, m = t.mat, w = z - diep;
  for (const g of [...bogen].sort((a, b) => a.x - b.x)) {
    const l = g.x - g.b / 2, r = g.x + g.b / 2, lijn = booglijn(g, n); v(x, l, y0, y1); v(l, r, y0, g.y0); x = r;
    for (let i = 1; i < lijn.length; i++) { const [a, b] = lijn[i - 1], [c, d] = lijn[i]; t.vlak([a, b, z], [c, d, z], [c, y1, z], [a, y1, z]); }
    if (dag) t.verf(dag, MAT.steen); t.vlak([l, g.y0, z], [l, g.y0, w], [l, g.ys, w], [l, g.ys, z]).vlak([r, g.y0, w], [r, g.y0, z], [r, g.ys, z], [r, g.ys, w]).vlak([l, g.y0, z], [r, g.y0, z], [r, g.y0, w], [l, g.y0, w]);
    for (let i = 1; i < lijn.length; i++) { const [a, b] = lijn[i - 1], [c, d] = lijn[i]; t.vlak([a, b, w], [c, d, w], [c, d, z], [a, b, z]); } t.verf(k, m);
  }
  v(x, x1, y0, y1);
}
/** Het vlak achter in een boog: een raam, een deur of baksteen. */
export function boogvulling(t: Timmer, g: Boog, z: number, n = 8) { const l = booglijn(g, n); t.vlak([g.x - g.b / 2, g.y0, z], [g.x + g.b / 2, g.y0, z], ...[...l].reverse().map(([x, y]): [number, number, number] => [x, y, z])); }

/** Stadsmuur langs een rij punten. Buiten ligt links van de looprichting. Van binnen staan er pijlers met bogen onder de weergang. */
export function muur(w: Werk, L: readonly (readonly [number, number])[], h: number, dik: number, k: Kleur, o: { voet?: number; bogen?: boolean; nr?: number; scherp?: boolean } = {}) {
  const { vast: t, vorm } = w, voet = o.voet ?? -2.4;
  for (let i = 1; i < L.length; i++) {
    const [ax, ay] = L[i - 1], [bx, by] = L[i], l = Math.hypot(bx - ax, by - ay), hoek = Math.atan2(by - ay, bx - ax), n = Math.max(1, Math.round(l / 24));
    vorm.langs(ax, ay, 0, hoek); vorm.nr = nrVan(o.nr ?? ZIE.steen); vorm.blok(-0.1, voet, -dik / 2, l + 0.1, h + 1.2, dik / 2, 'o');
    for (let j = 0; j < n; j++) {
      const s0 = (j / n) * l, s1 = ((j + 1) / n) * l, m = (s0 + s1) / 2, d = fijnheid(ax + (bx - ax) * (m / l), ay + (by - ay) * (m / l)), e0 = j ? 0 : 0.12, e1 = j < n - 1 ? 0 : 0.12, z = -dik / 2; t.langs(ax, ay, 0, hoek);
      t.verf(k, MAT.baksteen).vlak([s1 + e1, voet, z], [s0 - e0, voet, z], [s0 - e0, h, z], [s1 + e1, h, z]).vlak([s0 - e0, voet, -z], [s1 + e1, voet, -z], [s1 + e1, h, -z], [s0 - e0, h, -z]).verf(tint(k, 0.8), MAT.baksteen).vlak([s0 - e0, h, -z], [s1 + e1, h, -z], [s1 + e1, h, z], [s0 - e0, h, z]);
      if (d) t.verf(tint(NATUUR, 0.72), MAT.steen).blok(s0 - e0, voet, z - 0.14, s1 + e1, -0.25, z, 'lro'); // een voet van natuursteen in het water
      // de borstwering springt een steen uit, op kleine boogjes
      t.verf(tint(k, 0.95), MAT.baksteen).blok(s0 - e0, h - 0.1, z - 0.22, s1 + e1, h + 0.55, z + 0.3, 'lr'); const st = 2.3, c = Math.max(1, Math.round((s1 - s0) / st)), p = (s1 - s0) / c;
      for (let q = 0; q < c; q++) { const a = s0 + q * p + 0.1; t.verf(k, MAT.baksteen).blok(a, h + 0.55, z - 0.22, a + p - 0.62, h + 1.24, z + 0.3, 'o'); if (d === 2) t.verf(tint(NATUUR, 0.8), MAT.steen).blok(a - 0.05, h + 1.24, z - 0.28, a + p - 0.57, h + 1.34, z + 0.36); }
      if (d === 2) { t.verf(tint(k, 0.86), MAT.baksteen); const f = Math.round((s1 - s0) / 0.62), g = (s1 - s0) / f; for (let q = 0; q < f; q++) t.blok(s0 + (q + 0.5) * g - 0.13, h - 0.52, z - 0.2, s0 + (q + 0.5) * g + 0.13, h - 0.1, z, 'bv'); }
      if (d && o.bogen !== false) { // de straat erachter heet niet voor niets De Bogen
        const f = Math.max(1, Math.round((s1 - s0) / 3.6)), g = (s1 - s0) / f, bogen: Boog[] = Array.from({ length: f }, (_, q) => ({ x: s0 + (q + 0.5) * g, b: g - 0.9, y0: 0, ys: h - 2.7 })); t.verf(tint(k, 0.93), MAT.baksteen); boogwand(t, s0 - e0, s1 + e1, 0, h - 0.35, -z + 0.75, bogen, 0.75, d === 2 ? 8 : 4);
        t.verf([140, 118, 90], H.lig).vlak([s0 - e0, h - 0.35, -z + 0.75], [s1 + e1, h - 0.35, -z + 0.75], [s1 + e1, h - 0.35, -z], [s0 - e0, h - 0.35, -z]);
      }
    }
  }
}

export interface Spits { h: number; steil?: number; bol?: boolean; k?: Kleur }
/** Het dak van een toren met `n` zijden, met een bal en een windvaan. */
export function spits(t: Timmer, x: number, z: number, r: number, y: number, s: Spits, n: number, draai = 0.5) {
  const k = s.k ?? LEI; t.verf(k, MAT.lei).ring(x, z, r, r * 0.72, y, y + s.h * 0.24, n, draai).ring(x, z, r * 0.72, 0.04, y + s.h * 0.24, y + s.h, n, draai).verf(tint(k, 0.6), 0).ring(x, z, r - 0.02, r - 0.25, y, y - 0.06, n, draai);
  t.verf([58, 54, 50], MAT.glans).ring(x, z, 0.05, 0.03, y + s.h - 0.15, y + s.h + 1.5, 5).romp([[y + s.h + 0.25, 0.02, 0.02, z, x], [y + s.h + 0.4, 0.17, 0.17, z, x], [y + s.h + 0.55, 0.02, 0.02, z, x]], 7).blok(x, y + s.h + 1.05, z - 0.02, x + 0.7, y + s.h + 1.4, z + 0.02);
}
/** Ronde of veelhoekige toren op de kaart: midden, straal en hoogte. */
export function ronde(w: Werk, x: number, y: number, r: number, h: number, o: { k?: Kleur; mat?: number; n?: number; voet?: number; dak?: Spits | null; kraag?: number; nr?: number; hoek?: number; spleten?: number[]; glad?: boolean; steenvoet?: number } = {}) {
  const { vast: t, vorm } = w, n = o.n ?? 18, k = o.k ?? BAK, mat = o.mat ?? MAT.baksteen, voet = o.voet ?? -2.4, d = fijnheid(x, y), kr = o.kraag ?? 0.32, hoek = o.hoek ?? 0, glad = o.glad ?? n > 10; vorm.langs(x, y, 0, hoek); vorm.nr = nrVan(o.nr ?? ZIE.steen); vorm.ring(0, 0, r, r, voet, h, Math.min(n, 12)); if (o.dak) vorm.ring(0, 0, r + kr + 0.2, 0.05, h + 1.1, h + 1.1 + o.dak.h, Math.min(n, 12)).ring(0, 0, r + kr, r + kr, h - 0.2, h + 1.1, Math.min(n, 12)); else vorm.ring(0, 0, r + kr, r + kr, h - 0.2, h + 1.2, Math.min(n, 12)).schijf(0, h, 0, r, 12);
  t.langs(x, y, 0, hoek).verf(k, mat).ring(0, 0, r * 1.03, r, voet, h, n, 0.5, glad);
  if (d && o.steenvoet !== undefined) t.verf(tint(NATUUR, 0.74), MAT.steen).ring(0, 0, r * 1.03 + 0.2, r * 1.03 + 0.12, voet, o.steenvoet, n, 0.5, glad).ring(0, 0, r * 1.03 + 0.12, r * 1.02, o.steenvoet, o.steenvoet + 0.14, n, 0.5, glad);
  t.verf(tint(k, 0.96), mat).ring(0, 0, r, r + kr, h - 0.45, h - 0.1, n, 0.5, glad).ring(0, 0, r + kr, r + kr, h - 0.1, o.dak ? h + 1.1 : h + 0.55, n, 0.5, glad);
  if (d === 2) { const f = Math.round((r * 6.28) / 0.72); t.verf(tint(k, 0.82), mat); for (let i = 0; i < f; i++) t.even(0, 0, 0, (i / f) * 6.2832, () => t.blok(-0.12, h - 0.75, r - 0.02, 0.12, h - 0.12, r + kr - 0.03, 'ab')); }
  if (o.dak) { if (d) { const f = n > 10 ? 8 : n; t.verf(DONKER, 0); for (let i = 0; i < f; i++) t.even(0, 0, 0, ((i + (n > 10 ? 0.5 : 0)) / f) * 6.2832, () => { const z = (r + kr) * (n > 10 ? 1 : Math.cos(Math.PI / n)) + 0.02; t.vlak([-0.22, h + 0.22, z], [0.22, h + 0.22, z], [0.22, h + 0.85, z], [-0.22, h + 0.85, z]); }); } spits(t, 0, 0, r + kr + 0.22, h + 1.1, o.dak, n); }
  else { const c = Math.max(6, Math.round((r * 6.28) / 2)); t.verf(k, mat); for (let i = 0; i < c; i++) t.even(0, 0, 0, (i / c) * 6.2832, () => t.blok(-0.55, h + 0.55, r + kr - 0.42, 0.55, h + 1.25, r + kr, 'o')); t.verf(tint(k, 0.75), mat).schijf(0, h + 0.05, 0, r + kr - 0.05, n).ring(0, 0, r + kr - 0.42, r + kr - 0.42, h + 0.55, h, n); }
  if (d) for (const [i, a] of (o.spleten ?? []).entries()) spleet(t, Math.sin(a) * r * (n > 10 ? 1.012 : Math.cos(Math.PI / n)), h * (0.3 + 0.28 * (i % 3)), Math.cos(a) * r * (n > 10 ? 1.012 : Math.cos(Math.PI / n)), a, tint(k, 0.8));
}
/** Een schietgat of smal venster met een lijst van steen; `a` is de kant waar het uitkijkt (0 = +z). */
export function spleet(t: Timmer, x: number, y: number, z: number, a: number, k: Kleur, b = 0.24, h = 1.0) { t.even(x, y, z, a, () => t.verf(tint(NATUUR, 0.8), MAT.steen).blok(-b / 2 - 0.16, -0.16, -0.05, b / 2 + 0.16, 0, 0.07, 'a').blok(-b / 2 - 0.16, h, -0.05, b / 2 + 0.16, h + 0.16, 0.06, 'a').blok(-b / 2 - 0.14, 0, -0.05, -b / 2, h, 0.05, 'aob').blok(b / 2, 0, -0.05, b / 2 + 0.14, h, 0.05, 'aob').verf(DONKER, 0).vlak([-b / 2, 0, 0.03], [b / 2, 0, 0.03], [b / 2, h, 0.03], [-b / 2, h, 0.03])); void k; }
/** Kruisvenster van natuursteen, boven glas in lood en onder luiken. */
export function kruisraam(t: Timmer, x: number, y: number, z: number, a: number, b = 1.3, h = 2) {
  t.even(x, y, z, a, () => { const s = b / 2, q = h * 0.55; t.verf(NATUUR, MAT.steen).blok(-s - 0.2, -0.18, -0.05, s + 0.2, 0, 0.12, 'a').blok(-s - 0.2, h, -0.05, s + 0.2, h + 0.2, 0.09, 'a').blok(-s - 0.18, 0, -0.05, -s, h, 0.08, 'aob').blok(s, 0, -0.05, s + 0.18, h, 0.08, 'aob').blok(-0.07, 0, 0, 0.07, h, 0.08, 'aob').blok(-s, q - 0.07, 0, s, q + 0.07, 0.08, 'alr').verf([120, 134, 126], MAT.ruit).vlak([-s, q, 0.03], [s, q, 0.03], [s, h, 0.03], [-s, h, 0.03]).verf([92, 60, 46], H.plank).vlak([-s, 0, 0.03], [s, 0, 0.03], [s, q, 0.03], [-s, q, 0.03]); });
}
/** Rechthoekige toren: midden, hoek van plaatselijk x, halve maten en hoogte. Plaatselijk +z kijkt rechts van die hoek. Met een `gang` loopt er langs plaatselijk x een gewelfde doorgang dwars doorheen. */
export function vierkant(w: Werk, x: number, y: number, hoek: number, a: number, b: number, h: number, o: { k?: Kleur; mat?: number; voet?: number; dak?: Spits | null; kraag?: number; nr?: number; steenvoet?: number; gang?: Boog } = {}) {
  const { vast: t, vorm } = w, k = o.k ?? BAK, mat = o.mat ?? MAT.baksteen, voet = o.voet ?? -2.4, d = fijnheid(x, y), kr = o.kraag ?? 0.35, g = o.gang; vorm.langs(x, y, 0, hoek); vorm.nr = nrVan(o.nr ?? ZIE.steen);
  if (g) { const l = booglijn(g, 6), r = g.b / 2; vorm.blok(-a, voet, -b, a, h, -r, 'ob').blok(-a, voet, r, a, h, b, 'ob').blok(-a, voet, -r, a, g.y0, r, 'o'); for (let i = 1; i < l.length; i++) vorm.blok(-a, Math.min(l[i - 1][1], l[i][1]), l[i - 1][0], a, h, l[i][0], 'bva'); } else vorm.blok(-a, voet, -b, a, h, b, 'ob'); if (kr) vorm.blok(-a - kr, h - 0.2, -b - kr, a + kr, h + 1.2, b + kr);
  t.langs(x, y, 0, hoek).verf(k, mat).blok(-a, voet, -b, a, h, b, g ? 'oblr' : 'ob'); if (g) for (const [s, diep] of [[-1, 2 * a], [1, 0.3]]) t.even(0, 0, 0, (s * Math.PI) / 2, () => boogwand(t, -b, b, voet, h, a, [g], diep, 10, tint(k, 0.72))); if (d && o.steenvoet !== undefined) t.verf(tint(NATUUR, 0.74), MAT.steen).blok(-a - 0.18, voet, -b - 0.18, a + 0.18, o.steenvoet, b + 0.18, 'o');
  if (kr) { t.verf(tint(k, 0.96), mat).blok(-a - kr, h - 0.1, -b - kr, a + kr, h + 1.2, b + kr, o.dak === null ? '' : 'b'); if (d === 2) { t.verf(tint(k, 0.82), mat); for (const [l, m, r] of [[a, b, 0], [b, a, Math.PI / 2], [a, b, Math.PI], [b, a, -Math.PI / 2]]) { const f = Math.round((2 * l) / 0.72); t.even(0, 0, 0, r, () => { for (let i = 0; i <= f; i++) { const p = -l + 0.14 + (i / f) * (2 * l - 0.28); t.blok(p - 0.13, h - 0.62, m - 0.02, p + 0.13, h - 0.1, m + kr - 0.02, 'ab'); } }); } } }
  if (o.dak) { // tentdak met een kleine knik
    const A = a + kr + 0.25, B = b + kr + 0.25, y0 = h + (kr ? 1.2 : 0), s = o.dak, kd = s.k ?? LEI; const p = (f: number, yy: number): [number, number, number][] => [[-A * f, yy, B * f], [A * f, yy, B * f], [A * f, yy, -B * f], [-A * f, yy, -B * f]]; vorm.vlak; const lagen = [p(1, y0), p(0.74, y0 + s.h * 0.24), p(0.012, y0 + s.h)];
    for (const [doel, ks] of [[t, true], [vorm, false]] as const) { if (ks) t.verf(kd, MAT.lei); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) doel.vlak(lagen[i][j], lagen[i][(j + 1) % 4], lagen[i + 1][(j + 1) % 4], lagen[i + 1][j]); }
    t.verf(tint(kd, 0.6), 0).vlak([-A, y0, -B], [A, y0, -B], [A, y0, B], [-A, y0, B]).verf([58, 54, 50], MAT.glans).ring(0, 0, 0.05, 0.03, y0 + s.h - 0.15, y0 + s.h + 1.5, 5).romp([[y0 + s.h + 0.25, 0.02, 0.02], [y0 + s.h + 0.4, 0.17, 0.17], [y0 + s.h + 0.55, 0.02, 0.02]], 7).blok(0, y0 + s.h + 1.05, -0.02, 0.7, y0 + s.h + 1.4, 0.02);
  }
}
/** Een stenen huis met een zadeldak en twee topgevels: voorkant midden, richting naar achteren, breedte, lengte, goot en nok. */
export function stenen(w: Werk, x: number, y: number, ux: number, uy: number, b: number, l: number, e: number, n: number, o: { k?: Kleur; mat?: number; dak?: Kleur; dakmat?: number; nr?: number; voet?: number; h0?: number; top?: boolean } = {}) {
  const { vast: t, vorm } = w, B = b / 2, k = o.k ?? BAK, mat = o.mat ?? MAT.baksteen, v = o.voet ?? 0; vorm.voor(x, y, o.h0 ?? 0, ux, uy); vorm.nr = nrVan(o.nr ?? ZIE.steen); vorm.blok(-B, v, -l, B, e, 0, 'ob').punt(B, e, n, 0).punt(B, e, n, -l, 0, true).zadel(B, l, e, n, { dik: 0 });
  t.voor(x, y, o.h0 ?? 0, ux, uy).verf(k, mat).blok(-B, v, -l, B, e, 0, 'ob').punt(B, e, n, 0).punt(B, e, n, -l, 0, true);
  if (o.top !== false) { const f = (n - e) / B; t.verf(tint(k, 0.95), mat); for (const [z0, z1] of [[-0.36, 0.06], [-l - 0.06, -l + 0.36]]) for (const s of [-1, 1]) { const P = [[s * (B + 0.12), e - 0.1], [s * 0, n + 0.42], [s * 0, n - 0.1], [s * (B + 0.12), e - 0.55]] as const; const q = (z: number, i: number): [number, number, number] => [P[i][0], P[i][1], z]; const r = s > 0 ? [0, 1, 2, 3] : [1, 0, 3, 2]; t.vlak(q(z1, r[3]), q(z1, r[0]), q(z1, r[1]), q(z1, r[2])).vlak(q(z0, r[2]), q(z0, r[1]), q(z0, r[0]), q(z0, r[3])); if (s > 0) t.vlak(q(z1, 0), q(z0, 0), q(z0, 1), q(z1, 1)); else t.vlak(q(z0, 0), q(z1, 0), q(z1, 1), q(z0, 1)); } void f; }
  t.verf(o.dak ?? LEI, o.dakmat ?? MAT.lei).zadel(B, l, e, n, { voor: o.top === false ? 0.25 : -0.3, achter: o.top === false ? 0.2 : -0.3, zij: 0.3, dik: 0.08 }); return t.voor(x, y, o.h0 ?? 0, ux, uy);
}
