// De Sint-Janskerk in mei 1670. Na de brand van 1552 is hij herbouwd, en zo staat hij er nog: lichte muren, blauwe leien en de Goudse Glazen al op hun plek.
// Weg is wat later kwam: de kapellen van Van Beverningh (1674), Van der Dussen (1700) en Van der Vorm (1934), het torentje van 1914 en het klokkenspel van Hemony (1676). In de toren hangen nog de zestien klokken van Thomas Both uit 1591, die nooit zuiver klonken. Tegen de noordkant stonden volgens Blaeu lage huisjes; hun vorm is eigen keuze.
import { Matrix4 } from 'three';
import { MAT, type Kleur } from '../../stad/bouwer';
import { bouwKerklijf, KM } from '../../stad/kerkbouw';
import { bouwToren } from '../../stad/toren';
import { dobbel, DONKER, H, nrVan, tint, ZIE, type Timmer, type Werk } from '../../gouda1450/stad/hout';
import { BAK, KALK } from '../../gouda1450/stad/metsel';

type P = [number, number, number]; type UV = [number, number];
/** Hoe laat het is op de toren als de vlucht begint. */
const UUR = 8.6;
/** De hoekpunten van de kapellen om het koor, van noord via oost naar zuid. */
const KRANS: UV[] = [[107.7, -14.6], [114.4, -11.6], [119.3, -4.8], [119.4, 4.6], [115.2, 10.4], [107.6, 14.6]];
const TOREN = new Matrix4().makeRotationY(0.03).setPosition(49.3, 0, 84.9);

export function bouwKerk(w: Werk) {
  const t = w.vast, los = t, eigen = t as { verf?: Timmer['verf'] }, puur = t.verf; bouwKerklijf(t, los, true);
  eigen.verf = function (this: Timmer, k: Kleur, m = 0) { return puur.call(t, m === MAT.steen ? [k[0] * 0.5 + 100, k[1] * 0.5 + 92, k[2] * 0.5 + 74] : k, m); } as Timmer['verf']; bouwToren(t, UUR); delete eigen.verf; // de bovenste steen van de toren was pas zeventig jaar oud, dus nog licht
  grof(w.vorm); huisjes(w);
}

/** De grove vorm: waar je tegenaan botst, en wat schaduw geeft. */
function grof(v: Timmer) {
  v.matrix(KM); const lang = (u0: number, u1: number, L: UV[], west: boolean, oost: boolean) => { for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]]; v.nr = nrVan(Math.abs(a[0] - b[0]) < 0.5 ? ZIE.kalk : ZIE.lei); v.vlak([u0, a[1], a[0]], [u1, a[1], a[0]], [u1, b[1], b[0]], [u0, b[1], b[0]]); } v.nr = nrVan(ZIE.kalk); const m = L.length - 1; for (let i = 0; i < m / 2 - 0.5; i++) { const [a, b, c, d] = [L[i], L[i + 1], L[m - i - 1], L[m - i]], q = (u: number): P[] => [[u, a[1], a[0]], [u, b[1], b[0]], [u, c[1], c[0]], [u, d[1], d[0]]]; if (oost) v.vlak(...(q(u1) as [P, P, P, P])); if (west) v.vlak(...(q(u0).reverse() as [P, P, P, P])); } };
  const beuk = (a: number, h: number, t: number, ty: number): UV[] => { const half: UV[] = [[a, 0], [a, h], [t, ty], [9.9, 19.6], [6, 14.2], [6.2, 20.8]]; return [...half, [0, 27.8], ...half.slice().reverse().map(([p, q]): UV => [-p, q])]; };
  lang(-0.3, 27, beuk(14.9, 13.5, 12.4, 16.5), true, false); lang(26.8, 68, beuk(24.2, 13.4, 20.5, 18.4), true, false); lang(80, 105.1, beuk(14.6, 13.4, 12.2, 15.6), false, false);
  const dwars: UV[] = [[68, 0], [68, 21], [73.8, 27.8], [80, 21], [80, 0]]; for (let i = 1; i < dwars.length; i++) { const [a, b] = [dwars[i - 1], dwars[i]]; v.nr = nrVan(a[0] === b[0] ? ZIE.kalk : ZIE.lei); v.vlak([a[0], a[1], -24.9], [a[0], a[1], 23.9], [b[0], b[1], 23.9], [b[0], b[1], -24.9]); }
  v.nr = nrVan(ZIE.kalk); v.vlak([68, 0, 23.9], [80, 0, 23.9], [80, 21, 23.9], [68, 21, 23.9]).drie([68, 21, 23.9], [80, 21, 23.9], [73.8, 27.8, 23.9]).vlak([80, 0, -24.9], [68, 0, -24.9], [68, 21, -24.9], [80, 21, -24.9]).drie([80, 21, -24.9], [68, 21, -24.9], [73.8, 27.8, -24.9]);
  const op = ([u, q]: UV, r: number, y: number): P => { const l = Math.hypot(u - 105.1, q); return [105.1 + ((u - 105.1) / l) * r, y, (q / l) * r]; }, ring: UV[] = [[105.1, -14.6], ...KRANS, [105.1, 14.6]];
  for (let i = 1; i < ring.length; i++) { const [a, b] = [ring[i - 1], ring[i]]; v.nr = nrVan(ZIE.kalk); v.vlak([b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], 13.4, a[1]], [b[0], 13.4, b[1]]).vlak(op(b, 6.5, 14), op(a, 6.5, 14), op(a, 6.5, 20.8), op(b, 6.5, 20.8)); v.nr = nrVan(ZIE.lei); v.vlak([b[0], 13.4, b[1]], [a[0], 13.4, a[1]], op(a, 9.8, 17.8), op(b, 9.8, 17.8)).vlak(op(b, 9.8, 17.8), op(a, 9.8, 17.8), op(a, 6.5, 14), op(b, 6.5, 14)).drie(op(b, 6.7, 20.8), op(a, 6.7, 20.8), [105.1, 27.8, 0]); }
  v.nr = nrVan(ZIE.kalk); for (const [u, q] of KRANS) { const l = Math.hypot(u - 105.1, q), c = (u - 105.1) / l, s = q / l; v.matrix(new Matrix4().makeRotationY(Math.atan2(c, s)).setPosition(u, 0, q).premultiply(KM)).blok(-0.6, 0, -0.3, 0.6, 12.4, 1.95, 'oa'); } // de steunberen om het koor, want daar vlieg je vlak langs
  v.matrix(TOREN).blok(-4.35, 0, -4.35, 4.35, 34.3, 4.35, 'o').ring(0, 0, 3.5, 3.3, 34.3, 43.5, 8).ring(0, 0, 2.7, 1.5, 43.5, 48.6, 8).ring(0, 0, 1.4, 0.1, 48.6, 54, 8); v.matrix(new Matrix4().makeTranslation(73.4, 0, 0).premultiply(KM)).ring(0, 0, 1.6, 1.4, 26, 31.3, 6).ring(0, 0, 1.5, 0.05, 31.3, 38.6, 6);
}

/** Lage huisjes van een kramer, een schoenlapper en de doodgraver, tegen de noordmuur tussen de steunberen. */
function huisjes(w: Werk) {
  const { vast: t, vorm } = w, r = dobbel(77), D = 3.5; for (const [van, tot] of [[28.6, 37], [38.3, 47.3], [48.6, 57.5], [58.8, 67.4]] as UV[]) {
    const m = new Matrix4().makeRotationY(Math.PI).setPosition(tot, 0, -24.3).premultiply(KM), L = tot - van, n = r() < 0.5 ? 2 : 3; t.matrix(m); vorm.matrix(m); vorm.nr = nrVan(ZIE.steen); vorm.blok(0, 0, 0, L, 2.6, D, 'oab'); vorm.nr = nrVan(ZIE.riet); vorm.vlak([-0.1, 2.5, D + 0.2], [L + 0.1, 2.5, D + 0.2], [L + 0.1, 4.7, 0], [-0.1, 4.7, 0]);
    for (let i = 0; i < n; i++) { const a = (i * L) / n + 0.03, b = ((i + 1) * L) / n - 0.03, c = (a + b) / 2, h = 2.3 + 0.5 * r(), top = h + 2 + 0.3 * r(), wit = r() < 0.4, k: Kleur = wit ? tint(KALK, 0.9) : tint(BAK, 0.86 + 0.24 * r()), d = D - 0.5 * r(); t.verf(k, wit ? MAT.pleister : MAT.baksteen).blok(a, 0, 0, b, h, d, 'oab').drie([b, h, d], [b, h, 0], [b, top, 0]).drie([a, h, 0], [a, h, d], [a, top, 0]).verf(tint([152, 92, 74], 0.86 + 0.24 * r()), H.tegel).vlak([a - 0.06, h - 0.1, d + 0.22], [b + 0.06, h - 0.1, d + 0.22], [b + 0.06, top, 0], [a - 0.06, top, 0]).verf([70, 52, 40], 0).vlak([b + 0.06, h - 0.16, d + 0.2], [a - 0.06, h - 0.16, d + 0.2], [a - 0.06, h - 0.1, d + 0.22], [b + 0.06, h - 0.1, d + 0.22]);
      const s = r() < 0.5 ? -1 : 1, e = c + s * (b - a) * 0.24, q = c - s * (b - a) * 0.22; t.verf(tint([92, 104, 74], 0.7 + 0.6 * r()), H.plank).blok(e - 0.45, 0.04, d, e + 0.45, 1.85, d + 0.05, 'ao').verf(DONKER, 0).vlak([q - 0.5, 0.95, d + 0.01], [q + 0.5, 0.95, d + 0.01], [q + 0.5, 1.75, d + 0.01], [q - 0.5, 1.75, d + 0.01]).verf([126, 96, 68], H.plank).blok(q - 0.6, 0.72, d, q + 0.6, 0.8, d + 0.5, 'a').kantel(q, 1.8, d + 0.03, 1.1, () => t.blok(-0.58, 0, 0, 0.58, 0.05, 0.75)); if (r() < 0.6) t.verf(tint(BAK, 0.8), MAT.baksteen).blok(c - 0.3, h, 0.25, c + 0.3, top + 0.9, 0.75, 'o'); }
  }
}
