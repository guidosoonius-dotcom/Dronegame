// De Vismarkt van 1670: twee lange open hallen op palen, aan elke kant van de Gouwe een. Onder het dak staan de visbanken; je vliegt door het middenpad van de zuidelijke hal.
// Volgens de keur van 1652 stonden Gouwse verkopers aan de Lage Gouwe en vreemde aan de Hoge Gouwe. De stenen zuilen van nu kwamen pas in en na 1676; Blaeu tekent houten palen met een pannendak.
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, DONKER, EIK, H, IJZER, nrVan, tint, ZIE, type Timmer, type Werk } from '../../gouda1450/stad/hout';
import { BAK, NATUUR } from '../../gouda1450/stad/metsel';
import { mand } from '../../gouda1450/stad/spullen';

type P = [number, number, number];
export interface Hal { x0: number; y0: number; x1: number; y1: number; /** aan welke kant het water ligt: 1 is rechts van de looprichting */ water: 1 | -1; zaad: number; vol: number }
/** De as van elke hal, van west naar oost. */
export const HALLEN: Record<'zuid' | 'noord', Hal> = { zuid: { x0: -58.7, y0: -204.7, x1: -35.4, y1: -185.7, water: -1, zaad: 7, vol: 1 }, noord: { x0: -65.3, y0: -193.2, x1: -42.3, y1: -174.7, water: 1, zaad: 31, vol: 0.55 } };
/** Maten: palen op 2,3 meter uit het midden, een lage dakrand, en de onderkant van de trekbalken op 3,15 meter. */
export const HALMAAT = { paal: 2.3, rand: 3, goot: 2.95, nok: 5.5, balk: 3.15, pad: 1.42, bank: 0.86 } as const;

const PANNEN: Kleur = [112, 84, 68], BANKHOUT: Kleur = [176, 120, 78];
/** `l`: lengte in meters; `d`: hoe hoog het lijf is en `h`: hoe dik, als deel van de lengte. */
const VISSEN: { rug: Kleur; zij: Kleur; buik: Kleur; l: number; d: number; h: number }[] = [
  { rug: [84, 78, 48], zij: [150, 138, 104], buik: [206, 200, 180], l: 0.6, d: 0.105, h: 0.125 }, // kabeljauw
  { rug: [40, 62, 76], zij: [150, 164, 170], buik: [196, 200, 196], l: 0.27, d: 0.1, h: 0.1 }, // haring
  { rug: [62, 76, 88], zij: [158, 166, 170], buik: [206, 190, 176], l: 0.76, d: 0.11, h: 0.13 }, // zalm
  { rug: [96, 76, 46], zij: [112, 88, 54], buik: [104, 80, 50], l: 0.33, d: 0.24, h: 0.07 }, // schol, plat
];
/** Het lijf van kop tot staart: waar op de lengte, en hoe dik daar. */
const LIJF: [number, number][] = [[0.5, 0.06], [0.45, 0.4], [0.35, 0.74], [0.2, 0.97], [0.02, 1], [-0.16, 0.78], [-0.29, 0.42], [-0.37, 0.24]], GROF: [number, number][] = [[0.5, 0.1], [0.34, 0.76], [0.06, 1], [-0.2, 0.68], [-0.37, 0.24]], OM = [0, 0.2, 0.5, 0.8, 1];

/** Een vis op zijn zij, nat en rond: een donkere rug, een zilveren zij en een lichte buik, met kieuw, oog, vinnen en staart. De kop wijst naar +x. `fijn`: hoe precies, 0 is voor wie ver weg ligt. */
export function vis(t: Timmer, x: number, y: number, z: number, draai: number, soort: number, m = 1, fijn = 1) {
  const { rug, zij, buik, l, d, h } = VISSEN[soort], L = l * m, D = d * L, Y = h * L, plat = soort === 3, mix = (a: Kleur, b: Kleur, f: number): Kleur => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; t.even(x, y, z, draai, () => {
    const S = fijn > 1 ? LIJF : GROF, hoeken = fijn > 0 ? OM : [0, 0.5, 1], om = hoeken.map(h => h * Math.PI), kleur = (k: number, u: number): Kleur => { const q = hoeken[k], c = q < 0.5 ? mix(tint(rug, 0.8), zij, q * 2) : mix(zij, buik, q * 2 - 1); return u > 0.32 ? mix(c, tint(rug, 1.1), 0.45) : c; };
    const punt = ([u, f]: [number, number], k: number): P => [u * L, 0.004 + Y * f * Math.sin(om[k]), -D * f * Math.cos(om[k])], normaal = ([u]: [number, number], k: number): P => { const n: P = [(u - 0.02) * 1.1, Math.sin(om[k]) * (D / Y) + 0.12, -Math.cos(om[k])], w = Math.hypot(...n); return [n[0] / w, n[1] / w, n[2] / w]; };
    t.verf(zij, MAT.glans); for (let i = 1; i < S.length; i++) for (let k = 1; k < om.length; k++) { const [a, b] = [S[i - 1], S[i]]; t.drie(punt(a, k - 1), punt(b, k - 1), punt(b, k), [normaal(a, k - 1), normaal(b, k - 1), normaal(b, k)], [kleur(k - 1, a[0]), kleur(k - 1, b[0]), kleur(k, b[0])]).drie(punt(a, k - 1), punt(b, k), punt(a, k), [normaal(a, k - 1), normaal(b, k), normaal(a, k)], [kleur(k - 1, a[0]), kleur(k, b[0]), kleur(k, a[0])]); }
    const e = -0.36 * L, vin = tint(rug, plat ? 0.9 : 1.05), B = plat ? D * 0.5 : D * 1.15; t.verf(vin, 0).drie([e, Y * 0.2, 0], [e - L * 0.15, 0.006, -B], [e - L * (plat ? 0.15 : 0.07), 0.008, 0]).drie([e, Y * 0.2, 0], [e - L * (plat ? 0.15 : 0.07), 0.008, 0], [e - L * 0.15, 0.006, B]); if (!fijn) return;
    if (plat) for (const s of [-1, 1]) { const q = (a: P[]) => (s < 0 ? a : [...a].reverse()); t.vlak(...q([[0.34 * L, 0.006, s * D * 0.6], [0.02 * L, 0.006, s * D * 1.22], [-0.3 * L, 0.006, s * D * 0.5], [0.02 * L, 0.014, s * D * 0.8]])); } // een zoom van vinnen rondom
    else t.vlak([0.16 * L, 0.01, -D * 0.92], [0.1 * L, 0.006, -D * 1.42], [-0.06 * L, 0.006, -D * 1.1], [-0.05 * L, 0.01, -D * 0.9]).vlak([-0.12 * L, 0.01, -D * 0.84], [-0.16 * L, 0.006, -D * 1.15], [-0.27 * L, 0.006, -D * 0.66], [-0.26 * L, 0.01, -D * 0.5]).vlak([-0.2 * L, 0.006, D * 0.66], [-0.26 * L, 0.006, D * 0.52], [-0.24 * L, 0.006, D * 0.92], [-0.14 * L, 0.006, D * 1.04]);
    if (fijn < 2) return; const op = (u: number, q: number, f: number): P => [u * L, 0.007 + Y * f * Math.sin(q * Math.PI), -D * f * Math.cos(q * Math.PI)];
    if (plat) { t.verf([188, 92, 34], 0); for (const [u, q] of [[0.2, 0.3], [0.08, 0.62], [-0.06, 0.36], [-0.16, 0.66], [0.24, 0.7]]) { const [a, b, c] = op(u, q, 1); t.schijf(a, b, c, 0.007, 5); } return; }
    t.verf(tint(rug, 0.62), 0).vlak(op(0.315, 0.3, 0.82), op(0.285, 0.52, 0.88), op(0.3, 0.52, 0.86), op(0.33, 0.3, 0.8)).vlak(op(0.285, 0.52, 0.88), op(0.3, 0.76, 0.84), op(0.315, 0.76, 0.82), op(0.3, 0.52, 0.86)).vlak(op(0.25, 0.58, 0.97), op(0.12, 0.66, 1.03), op(0.14, 0.76, 1.03), op(0.25, 0.66, 0.97)); // de kieuw en de borstvin
    const [a, b, c] = op(0.415, 0.36, 0.56); t.verf([196, 176, 116], MAT.glans).schijf(a, b, c, L * 0.018, 6).verf([14, 13, 12], MAT.glans).schijf(a, b + 0.002, c, L * 0.011, 5);
  });
}
/** Een mand vol haring, kriskras op elkaar. */
export function vismand(t: Timmer, x: number, y: number, z: number, d: number, h: number, r: () => number, fijn = 1) {
  mand(t, x, y, z, d, h).verf([74, 82, 86], MAT.glans).schijf(x, y + h * 0.8, z, d * 0.43, 9); const n = fijn ? 8 : 4;
  for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), q = d * 0.27 * Math.sqrt((i + 0.4) / n), m = d * (fijn ? 1.9 : 2.5) * (0.9 + 0.25 * r()); vis(t, x + Math.cos(a) * q, y + h * 0.82 + (n - i) * 0.014, z + Math.sin(a) * q, r() * 6.28, 1, m, fijn); }
}
/** Een moot zalm: zilver aan de buitenkant, roze van binnen. */
function moot(t: Timmer, x: number, y: number, z: number, draai: number, m: number) { t.even(x, y, z, draai, () => { t.verf([150, 158, 164], MAT.glans).romp([[0, 0.085 * m, 0.058 * m], [0.045, 0.085 * m, 0.058 * m]], 9); const P_ = (i: number, f: number): P => [Math.cos(i * 0.698) * 0.085 * m * f, 0.0465, Math.sin(i * 0.698) * 0.058 * m * f]; t.verf([206, 104, 74], MAT.glans); for (let i = 0; i < 9; i++) t.drie([0, 0.0475, 0], P_(i + 1, 0.98), P_(i, 0.98)); t.verf([226, 186, 160], 0).vlak([-0.07 * m, 0.048, -0.003], [-0.07 * m, 0.048, 0.003], [0.07 * m, 0.048, 0.003], [0.07 * m, 0.048, -0.003]).verf([92, 40, 34], 0).schijf(0.018 * m, 0.0485, 0, 0.011 * m, 6); }); }
/** Stokvis: opengesneden, plat gedroogd en aan zijn staart opgehangen. Een vouw over het midden, met rafelige randen. */
function stokvis(t: Timmer, x: number, y: number, z: number, r: () => number) {
  const k = tint([190, 164, 116], 0.78 + 0.3 * r()), l = 0.48 + 0.16 * r(), b = 0.062 + 0.02 * r(), krom = (r() - 0.5) * 0.06, rand = [0.34, 0.26, 0.5, 0.95, 0.86, 1, 0.72, 0.3], op = [0.05, -0.06, -0.2, -0.42, -0.58, -0.72, -0.9, -1], X = (i: number) => krom * op[i] * op[i] * l;
  t.even(x, y - 0.06, z, (r() - 0.5) * 1.2, () => { t.verf([112, 92, 64], 0).staaf([0, 0.1, 0], [0, 0, 0], 0.006, 3); for (let i = 1; i < op.length; i++) for (const s of [-1, 1]) { const A: P = [X(i - 1), op[i - 1] * l, 0.014], B: P = [X(i), op[i] * l, 0.014], C: P = [X(i) + s * b * rand[i] * (0.9 + 0.2 * r()), op[i] * l, -0.006], D: P = [X(i - 1) + s * b * rand[i - 1], op[i - 1] * l, -0.006], q = s > 0 ? [A, B, C, D] : [D, C, B, A]; t.verf(tint(k, (s > 0 ? 1.04 : 0.84) * (i < 3 ? 0.78 : 1)), 0).vlak(...q).verf(tint(k, 0.7), 0).vlak(...q.reverse().map(([a, b, c]): P => [a, b, c - 0.014])); } });
}
/** Kuip met water en levende vis. */
function kuip(t: Timmer, x: number, z: number, R: number, h: number, r: () => number) { t.verf(tint([150, 116, 78], 0.85 + 0.25 * r()), H.balk).ring(x, z, R * 0.86, R, 0, h, 11, 0.5, true).ring(x, z, R * 0.94, R * 0.86, h, h - 0.12, 11, 0.5, true).verf([74, 56, 40], H.balk); for (const q of [0.2, 0.72]) t.ring(x, z, R * (0.88 + 0.14 * q), R * (0.9 + 0.14 * q), h * q, h * (q + 0.12), 11, 0.5, true); t.verf([62, 74, 66], MAT.glans).schijf(x, h - 0.1, z, R * 0.9, 11); for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(); t.even(x + Math.cos(a) * R * 0.42, h - 0.112, z + Math.sin(a) * R * 0.42, -a + 1.2 + r(), () => t.kantel(0, 0, 0, 0.95, () => vis(t, 0, 0, 0, 0, i % 3 ? 0 : 2, i % 3 ? 0.62 : 0.5))); } } // ze zwemmen, dus je ziet hun rug
/** De weegschaal van de visbank: een vierkant houten blad met een opstaande rand, aan vier touwen en een ijzeren haak. */
function visschaal(t: Timmer, x: number, z: number, h: number, draai: number) { t.even(x, 0, z, draai, () => { t.verf(IJZER, 0).staaf([0, h, 0], [0, h - 0.34, 0], 0.014, 4).staaf([0, h - 0.34, 0], [0.05, h - 0.42, 0], 0.014, 4).verf([150, 124, 84], 0); for (const a of [-1, 1]) for (const b of [-1, 1]) t.staaf([0.02, h - 0.42, 0], [a * 0.27, 1.34, b * 0.27], 0.008, 3); t.verf(tint(BANKHOUT, 0.94), H.lig).blok(-0.3, 1.3, -0.3, 0.3, 1.33, 0.3); for (const s of [-1, 1]) t.blok(-0.31, 1.33, s * 0.3 - 0.015, 0.31, 1.39, s * 0.3 + 0.015, 'o').blok(s * 0.3 - 0.015, 1.33, -0.3, s * 0.3 + 0.015, 1.39, 0.3, 'o'); vis(t, 0.02, 1.335, 0, 0.5, 0, 0.84, 2); }); }

function hal(w: Werk, { x0, y0, x1, y1, water, zaad, vol }: Hal) {
  const { vast: t, vorm } = w, L = Math.hypot(x1 - x0, y1 - y0), hoek = Math.atan2(y1 - y0, x1 - x0), n = Math.round(L / 3.35), v = L / n, M = HALMAAT, r = dobbel(zaad), zak = Array.from({ length: n + 1 }, (_, i) => 0.05 * Math.sin(i * 1.9 + zaad) - 0.05 * Math.sin((i / n) * Math.PI)), helling = (M.nok - M.goot) / M.rand, op = (z: number, i: number) => M.nok + zak[i] - Math.abs(z) * helling, hout = (): Kleur => tint(EIK, 0.92 + 0.3 * r());
  t.langs(x0, y0, 0, hoek); vorm.langs(x0, y0, 0, hoek); vorm.nr = nrVan(ZIE.hout);
  for (let i = 0; i <= n; i++) {
    const u = i * v, kop = i === 0 || i === n; // gebint: twee palen op een stenen voet, een trekbalk met korbelen, en de spanten
    for (const s of [-1, 1]) {
      const z = s * M.paal, e = (r() - 0.5) * 0.05; t.verf(tint(NATUUR, 0.66 + 0.1 * r()), MAT.steen).blok(u - 0.25, 0, z - 0.25, u + 0.25, 0.3, z + 0.25, 'o').verf(hout(), H.balk).balk([u + e, 0.28, z], [u, M.balk - 0.2, z], 0.24); vorm.blok(u - 0.15, 0, z - 0.15, u + 0.15, M.balk, z + 0.15, 'o');
      t.verf(hout(), H.balk).balk([u, 2.28, s * (M.paal - 0.1)], [u, M.balk + 0.02, s * 1.5], 0.13, 0.15); for (const q of [-1, 1]) if ((q > 0 && i < n) || (q < 0 && i)) t.balk([u + q * 0.1, 2.3, z], [u + q * 0.78, M.balk - 0.2, z], 0.13, 0.15);
      t.verf(hout(), H.ligger).balk([u, op(M.paal, i) - 0.16, s * M.paal], [u, op(0.05, i) - 0.16, s * 0.05], 0.15, 0.17);
    }
    t.verf(hout(), H.ligger).blok(u - 0.13, M.balk, -M.paal - 0.13, u + 0.13, M.balk + 0.25, M.paal + 0.13).verf(hout(), H.balk).blok(u - 0.08, M.balk + 0.25, -0.08, u + 0.08, op(0, i) - 0.14, 0.08, 'ob').verf(hout(), H.ligger).blok(u - 0.06, 4.2, -1.02, u + 0.06, 4.36, 1.02); vorm.blok(u - 0.13, M.balk, -M.paal - 0.13, u + 0.13, M.balk + 0.25, M.paal + 0.13);
    if (!kop) continue; // de kopse kant is boven de trekbalk dicht met planken
    const q = i ? 1 : -1, X = u + q * 0.15; t.even(X, 0, 0, (q * Math.PI) / 2, () => { const m = 13; for (let j = 0; j < m; j++) { const a = -M.rand + 0.14 + (j / m) * (2 * M.rand - 0.28), b = a + (2 * M.rand - 0.28) / m - 0.012; t.verf(tint([132, 108, 82], 0.74 + 0.34 * r()), H.plank); const ya = op(a, i) - 0.1, yb = op(b, i) - 0.1, y0 = Math.min(M.balk + 0.1, ya, yb); t.vlak([a, y0, 0], [b, y0, 0], [b, yb, 0], [a, ya, 0]).vlak([b, y0, -0.03], [a, y0, -0.03], [a, ya, -0.03], [b, yb, -0.03]); } t.verf(DONKER, 0).vlak([-0.17, 4.5, 0.012], [0.17, 4.5, 0.012], [0.17, 4.86, 0.012], [-0.17, 4.86, 0.012]).verf(tint(EIK, 1.15), H.ligger); for (const s of [-1, 1]) t.balk([s * (M.rand + 0.05), op(M.rand + 0.05, i) + 0.02, 0.05], [0, op(0, i) + 0.02, 0.05], 0.2, 0.05); });
    const a: P = [X, M.balk, -M.paal], b: P = [X, M.balk, M.paal], c: P = [X, op(0, i), 0]; vorm.drie(...((q > 0 ? [b, a, c] : [a, b, c]) as [P, P, P]));
  }
  for (let i = 0; i < n; i++) {
    const a = i * v, b = a + v, voor = i ? 0 : 0.34, na = i < n - 1 ? 0 : 0.34, pan = tint(PANNEN, 0.96 + 0.08 * r());
    for (const s of [-1, 1]) {
      const R = (u: number, z: number, j: number, d = 0): P => [u, op(z, j) - d, s * z], q = (p: P[]) => (s > 0 ? p : [...p].reverse()), Z = M.rand + 0.02;
      t.verf(pan, H.tegel).vlak(...q([R(a - voor, Z, i), R(b + na, Z, i + 1), R(b + na, 0, i + 1), R(a - voor, 0, i)])).verf(tint(pan, 0.72), 0).vlak(...q([R(a - voor, Z, i, 0.1), R(b + na, Z, i + 1, 0.1), R(b + na, Z, i + 1), R(a - voor, Z, i)])).verf(tint([118, 94, 70], 0.86 + 0.14 * (i % 2)), H.lig).vlak(...q([R(b + na, Z, i + 1, 0.1), R(a - voor, Z, i, 0.1), R(a - voor, 0, i, 0.1), R(b + na, 0, i + 1, 0.1)]));
      for (let j = 1; j < 4; j++) { const u = a + (v * j) / 4, h = (z: number) => lijn(op(z, i), op(z, i + 1), j / 4) - 0.15; t.verf(hout(), H.ligger).balk([u, h(M.rand - 0.08), s * (M.rand - 0.08)], [u, h(0.04), s * 0.04], 0.09, 0.1, false); } // sporen
      t.verf(tint(EIK, 1.05), H.ligger).blok(a + 0.1, M.balk - 0.22, s * M.paal - 0.11, b - 0.1, M.balk, s * M.paal + 0.11, 'lr'); // de ligger op de palen
      vorm.vlak(...q([R(a - voor, Z, i), R(b + na, Z, i + 1), R(b + na, 0, i + 1), R(a - voor, 0, i)])).vlak(...q([R(b + na, Z, i + 1, 0.2), R(a - voor, Z, i, 0.2), R(a - voor, 0, i, 0.2), R(b + na, 0, i + 1, 0.2)]));
    }
    for (let j = 0; j < 6; j++) { const p = a + (v * j) / 6, q = a + (v * (j + 1)) / 6 + 0.04, y = (u: number) => lijn(op(0, i), op(0, i + 1), (u - a) / v) + 0.02; t.verf(tint([112, 78, 62], 0.84 + 0.22 * r()), 0).staaf([p, y(p), 0], [q, y(q), 0], 0.12, 5); } // de vorst
    t.verf([74, 68, 58], MAT.steen); for (const s of [-1, 1]) t.vlak([a, 0.05, s > 0 ? 2.75 : -0.14], [b, 0.05, s > 0 ? 2.75 : -0.14], [b, 0.05, s > 0 ? 0.14 : -2.75], [a, 0.05, s > 0 ? 0.14 : -2.75]); // de voegen
    // de vloer: natte zerken met een goot in het midden
    for (const [z0, z1] of [[-2.75, -1.5], [-1.5, -0.14], [0.14, 1.5], [1.5, 2.75]]) for (let j = 0; j < 3; j++) { const p = a + (v * j) / 3; t.verf(tint([116, 112, 102], 0.76 + 0.3 * r()), MAT.steen).vlak([p + 0.02, 0.07, z1 - 0.015], [p + v / 3 - 0.01, 0.07, z1 - 0.015], [p + v / 3 - 0.01, 0.07, z0 + 0.015], [p + 0.02, 0.07, z0 + 0.015]); }
    t.verf([62, 60, 54], MAT.steen).vlak([a, 0.035, 0.15], [b, 0.035, 0.15], [b, 0.035, -0.15], [a, 0.035, -0.15]); for (const s of [-1, 1]) t.verf(tint(BAK, 0.72), MAT.baksteen).blok(a, 0, s * 2.84 - 0.1, b, 0.09, s * 2.84 + 0.1, 'olr');
    // de banken: aan elke kant een, met hier en daar een opening naar het water of naar de straat
    for (const s of [-1, 1]) {
      const open = i % 4 === (s === water ? 1 : 3), z0 = M.pad, z1 = M.pad + 0.84, zk = (z: number) => s * z; if (open) { if (r() < 0.85) kuip(t, a + v * (0.3 + 0.1 * r()), zk(2), 0.44, 0.5, r); if (r() < vol) kuip(t, a + v * 0.68, zk(2.02), 0.36, 0.42, r); vorm.blok(a + 0.5, 0, Math.min(zk(1.6), zk(2.4)), b - 0.5, 0.5, Math.max(zk(1.6), zk(2.4)), 'o'); continue; }
      const u0 = a + 0.3, u1 = b - 0.3, h = M.bank, k = tint(BANKHOUT, 0.86 + 0.22 * r()); for (let j = 0; j < 3; j++) { const p = z0 + (0.84 * j) / 3, q = p + 0.27; t.verf(tint(k, 0.92 + 0.14 * r()), H.lig).blok(u0, h - 0.07 + j * 0.012, Math.min(zk(p), zk(q)), u1, h + j * 0.012, Math.max(zk(p), zk(q))); } t.verf(tint(k, 0.72), H.ligger).blok(u0 + 0.02, h - 0.22, Math.min(zk(z0 + 0.03), zk(z0 + 0.07)), u1 - 0.02, h - 0.06, Math.max(zk(z0 + 0.03), zk(z0 + 0.07)), 'lrb');
      for (const u of [u0 + 0.14, (u0 + u1) / 2, u1 - 0.14]) t.verf(tint(k, 0.64), H.balk).blok(u - 0.05, 0.05, Math.min(zk(z0 + 0.06), zk(z0 + 0.16)), u + 0.05, h - 0.07, Math.max(zk(z0 + 0.06), zk(z0 + 0.16)), 'ob').blok(u - 0.05, 0.05, Math.min(zk(z1 - 0.14), zk(z1 - 0.04)), u + 0.05, h - 0.07, Math.max(zk(z1 - 0.14), zk(z1 - 0.04)), 'ob'); vorm.blok(u0, 0, Math.min(zk(z0), zk(z1)), u1, h + 0.05, Math.max(zk(z0), zk(z1)), 'o');
      // de handel: per bank één soort, netjes op een rij of op een hoop
      const soort = (i * 3 + (s > 0 ? 2 : 0) + zaad) % 4, fijn = vol < 1 ? 0 : soort === 1 ? 1 : 2, wat = r(), ruim = [0.165, 0.088, 0.215, 0.15][soort] / (0.5 + 0.5 * vol), rijen = [1, 2, 1, 2][soort], lang = u1 - u0 - 0.5, snij = soort === 2 ? 0.8 : 0, dwars = (s > 0 ? 1 : -1) * (Math.PI / 2), aantal = Math.floor((lang - snij) / ruim);
      for (let j = 0; j < aantal; j++) for (let k = 0; k < rijen; k++) { if (r() > 0.94) continue; const u = u0 + 0.25 + (j + 0.5 + (k % 2) * 0.5) * ruim, z = z0 + [0.43, 0.24, 0.43, 0.24][soort] + k * 0.36 + (r() - 0.5) * 0.04; vis(t, u, h + 0.026 + (soort === 3 ? (j % 2) * 0.012 : 0), zk(z), dwars + (r() - 0.5) * 0.22, soort, 0.84 + 0.26 * r(), fijn); }
      if (snij && fijn) { t.verf(tint(BANKHOUT, 0.7), H.lig).blok(u1 - 0.98, h + 0.02, Math.min(zk(z0 + 0.1), zk(z0 + 0.7)), u1 - 0.18, h + 0.05, Math.max(zk(z0 + 0.1), zk(z0 + 0.7)), 'o'); for (let j = 0; j < 7; j++) moot(t, u1 - 0.88 + (j % 4) * 0.2, h + 0.05, zk(z0 + 0.24 + Math.floor(j / 4) * 0.2), 0.3 + (r() - 0.5) * 0.5, 0.94 + 0.3 * r()); } // de hakplank met moten zalm
      if (wat < 0.5 * vol) visschaal(t, (u0 + u1) / 2 + (r() - 0.5), zk(z0 + 0.44), M.balk - 0.2, r() * 0.8); else if (wat < 0.8 * vol) for (let j = 0; j < 7; j++) stokvis(t, a + 0.16 + (r() - 0.5) * 0.05, M.balk + 0.02, zk(0.84 + j * 0.15), r);
      if (r() < 0.8 * vol) vismand(t, u0 + 0.5 + r() * 1.4, 0.06, zk(z0 + 0.42), 0.5, 0.34, r, fijn ? 1 : 0); if (r() < 0.6 * vol) t.verf(tint([150, 116, 78], 0.8 + 0.3 * r()), H.balk).ton(b - 0.75, 0.06, zk(z0 + 0.42), 0.24, 0.52);
    }
  }
}
const lijn = (a: number, b: number, t: number) => a + (b - a) * t;

export function bouwVismarkt(w: Werk) { hal(w, HALLEN.zuid); hal(w, HALLEN.noord); }
