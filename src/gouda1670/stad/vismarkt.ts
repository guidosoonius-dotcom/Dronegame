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
const VISSEN: { rug: Kleur; buik: Kleur; l: number; d: number }[] = [
  { rug: [104, 92, 62], buik: [158, 148, 122], l: 0.72, d: 0.12 }, // kabeljauw
  { rug: [58, 74, 90], buik: [148, 154, 156], l: 0.3, d: 0.05 }, // haring
  { rug: [78, 84, 92], buik: [160, 146, 138], l: 0.84, d: 0.135 }, // zalm
  { rug: [98, 76, 48], buik: [112, 88, 60], l: 0.36, d: 0.14 }, // schol, plat
];

/** Een vis op zijn zij: een donkere rug, een zilveren zij en een lichte buik, met kop, oog en staart. De kop wijst naar +x. */
function vis(t: Timmer, x: number, y: number, z: number, draai: number, soort: number, m = 1) {
  const { rug, buik, l, d } = VISSEN[soort], L = l * m, D = d * m, H_ = D * (soort === 3 ? 0.3 : 0.8), meng = (i: number) => rug[i] * 0.55 + buik[i] * 0.45, zij: Kleur = [meng(0), meng(1), meng(2)]; t.even(x, y, z, draai, () => {
    // doorsnede: van de rug (−z) over de bolle zij naar de buik (+z)
    const S: [number, number][] = [[0.5, 0.12], [0.36, 0.72], [0.14, 1], [-0.14, 0.82], [-0.38, 0.3]], r = ([u, f]: [number, number]): P[] => [[u * L, 0.004, -D * f], [u * L, H_ * f * 0.86, -D * 0.5 * f], [u * L, H_ * f, D * 0.14 * f], [u * L, 0.004, D * 0.86 * f]], K = [tint(rug, 0.74), zij, buik]; for (let i = 1; i < S.length; i++) { const a = r(S[i - 1]), b = r(S[i]); for (let k = 0; k < 3; k++) t.verf(i === 1 ? tint(K[k], 0.8) : K[k], 0).vlak(a[k], b[k], b[k + 1], a[k + 1]); }
    const e = -0.38 * L; t.verf(tint(rug, 0.78), 0).drie([e, 0.012, 0], [e - L * 0.14, 0.014, -D * 0.8], [e - L * 0.08, 0.012, 0]).drie([e, 0.012, 0], [e - L * 0.08, 0.012, 0], [e - L * 0.14, 0.014, D * 0.8]).drie([L * 0.05, H_ * 0.5, -D * 0.84], [-L * 0.08, 0.02, -D * 1.35], [-L * 0.16, H_ * 0.4, -D * 0.72]); if (m * l > 0.5) t.verf([20, 18, 16], 0).schijf(L * 0.41, H_ * 0.56, -D * 0.12, 0.014, 5);
  });
}
/** Stokvis: plat gedroogd en opgehangen aan de trekbalk. */
function stokvis(t: Timmer, x: number, y: number, z: number, r: () => number) { const k = tint([206, 184, 140], 0.82 + 0.28 * r()), l = 0.62 + 0.24 * r(), b = 0.11 + 0.04 * r(); t.even(x, y, z, (r() - 0.5) * 0.8, () => { t.verf(k, 0); for (const s of [0.006, -0.006]) { const p: P[] = [[-b * 0.3, 0, s], [-b, -l * 0.3, s], [-b * 0.8, -l * 0.72, s], [0, -l, s], [b * 0.8, -l * 0.72, s], [b, -l * 0.3, s], [b * 0.3, 0, s]]; t.vlak(...(s > 0 ? p : [...p].reverse())); } }); }
/** Kuip met water en levende vis. */
function kuip(t: Timmer, x: number, z: number, R: number, h: number, r: () => number) { t.verf(tint([150, 116, 78], 0.85 + 0.25 * r()), H.balk).ring(x, z, R * 0.86, R, 0, h, 11, 0.5, true).ring(x, z, R * 0.94, R * 0.86, h, h - 0.12, 11, 0.5, true).verf([74, 56, 40], H.balk); for (const q of [0.2, 0.72]) t.ring(x, z, R * (0.88 + 0.14 * q), R * (0.9 + 0.14 * q), h * q, h * (q + 0.12), 11, 0.5, true); t.verf([62, 74, 66], MAT.glans).schijf(x, h - 0.1, z, R * 0.9, 11); for (let i = 0; i < 3; i++) { const a = r() * 6.28; vis(t, x + Math.cos(a) * R * 0.4, h - 0.12, z + Math.sin(a) * R * 0.4, r() * 6, 1, 1.15); } }
/** De weegschaal van de visbank: een vierkant houten blad met een opstaande rand, aan vier touwen en een ijzeren haak. */
function visschaal(t: Timmer, x: number, z: number, h: number, draai: number) { t.even(x, 0, z, draai, () => { t.verf(IJZER, 0).staaf([0, h, 0], [0, h - 0.34, 0], 0.014, 4).staaf([0, h - 0.34, 0], [0.05, h - 0.42, 0], 0.014, 4).verf([150, 124, 84], 0); for (const a of [-1, 1]) for (const b of [-1, 1]) t.staaf([0.02, h - 0.42, 0], [a * 0.27, 1.34, b * 0.27], 0.008, 3); t.verf(tint(BANKHOUT, 0.94), H.lig).blok(-0.3, 1.3, -0.3, 0.3, 1.33, 0.3); for (const s of [-1, 1]) t.blok(-0.31, 1.33, s * 0.3 - 0.015, 0.31, 1.39, s * 0.3 + 0.015, 'o').blok(s * 0.3 - 0.015, 1.33, -0.3, s * 0.3 + 0.015, 1.39, 0.3, 'o'); vis(t, 0.02, 1.335, 0, 0.5, 0, 0.72); }); }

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
    // de vloer: natte zerken met een goot in het midden
    for (const [z0, z1] of [[-2.75, -1.5], [-1.5, -0.14], [0.14, 1.5], [1.5, 2.75]]) for (let j = 0; j < 3; j++) { const p = a + (v * j) / 3; t.verf(tint([116, 112, 102], 0.76 + 0.3 * r()), MAT.steen).vlak([p + 0.02, 0.07, z1 - 0.015], [p + v / 3 - 0.01, 0.07, z1 - 0.015], [p + v / 3 - 0.01, 0.07, z0 + 0.015], [p + 0.02, 0.07, z0 + 0.015]); }
    t.verf([62, 60, 54], MAT.steen).vlak([a, 0.035, 0.15], [b, 0.035, 0.15], [b, 0.035, -0.15], [a, 0.035, -0.15]); for (const s of [-1, 1]) t.verf(tint(BAK, 0.72), MAT.baksteen).blok(a, 0, s * 2.84 - 0.1, b, 0.09, s * 2.84 + 0.1, 'olr');
    // de banken: aan elke kant een, met hier en daar een opening naar het water of naar de straat
    for (const s of [-1, 1]) {
      const open = i % 4 === (s === water ? 1 : 3), z0 = M.pad, z1 = M.pad + 0.84, zk = (z: number) => s * z; if (open) { if (r() < 0.85) kuip(t, a + v * (0.3 + 0.1 * r()), zk(2), 0.44, 0.5, r); if (r() < vol) kuip(t, a + v * 0.68, zk(2.02), 0.36, 0.42, r); vorm.blok(a + 0.5, 0, Math.min(zk(1.6), zk(2.4)), b - 0.5, 0.5, Math.max(zk(1.6), zk(2.4)), 'o'); continue; }
      const u0 = a + 0.3, u1 = b - 0.3, h = M.bank, k = tint(BANKHOUT, 0.86 + 0.22 * r()); for (let j = 0; j < 3; j++) { const p = z0 + (0.84 * j) / 3, q = p + 0.27; t.verf(tint(k, 0.92 + 0.14 * r()), H.lig).blok(u0, h - 0.07 + j * 0.012, Math.min(zk(p), zk(q)), u1, h + j * 0.012, Math.max(zk(p), zk(q))); } t.verf(tint(k, 0.72), H.ligger).blok(u0 + 0.02, h - 0.22, Math.min(zk(z0 + 0.03), zk(z0 + 0.07)), u1 - 0.02, h - 0.06, Math.max(zk(z0 + 0.03), zk(z0 + 0.07)), 'lrb');
      for (const u of [u0 + 0.14, (u0 + u1) / 2, u1 - 0.14]) t.verf(tint(k, 0.64), H.balk).blok(u - 0.05, 0.05, Math.min(zk(z0 + 0.06), zk(z0 + 0.16)), u + 0.05, h - 0.07, Math.max(zk(z0 + 0.06), zk(z0 + 0.16)), 'ob').blok(u - 0.05, 0.05, Math.min(zk(z1 - 0.14), zk(z1 - 0.04)), u + 0.05, h - 0.07, Math.max(zk(z1 - 0.14), zk(z1 - 0.04)), 'ob'); vorm.blok(u0, 0, Math.min(zk(z0), zk(z1)), u1, h + 0.05, Math.max(zk(z0), zk(z1)), 'o');
      // de handel: per bank één soort, netjes op een rij of op een hoop
      const soort = Math.floor(r() * 4), rij = Math.round([5, 12, 4, 7][soort] * (0.55 + 0.45 * vol)), wat = r(); for (let j = 0; j < rij; j++) { const u = u0 + 0.28 + ((j + 0.5) / rij) * (u1 - u0 - 0.56), z = z0 + 0.34 + 0.2 * r() + (soort === 1 ? (j % 2) * 0.24 - 0.1 : 0); vis(t, u, h + 0.03, zk(z), (s > 0 ? 1 : -1) * (Math.PI / 2 + (r() - 0.5) * 0.35), soort, 0.86 + 0.28 * r()); if (soort === 1 && r() < 0.7) vis(t, u + 0.06, h + 0.085, zk(z - 0.05), (s > 0 ? 1 : -1) * (Math.PI / 2 + (r() - 0.5) * 0.5), 1, 0.9 + 0.2 * r()); }
      if (wat < 0.5 * vol) visschaal(t, (u0 + u1) / 2 + (r() - 0.5), zk(z0 + 0.44), M.balk - 0.2, r() * 0.8); else if (wat < 0.8 * vol) for (let j = 0; j < 4; j++) stokvis(t, a + 0.16, M.balk - 0.02, zk(0.9 + j * 0.24), r);
      if (r() < 0.8 * vol) mand(t, u0 + 0.5 + r() * 1.4, 0.06, zk(z0 + 0.42), 0.5, 0.34, [150, 158, 162], r); if (r() < 0.6 * vol) t.verf(tint([150, 116, 78], 0.8 + 0.3 * r()), H.balk).ton(b - 0.75, 0.06, zk(z0 + 0.42), 0.24, 0.52);
    }
  }
}
const lijn = (a: number, b: number, t: number) => a + (b - a) * t;

export function bouwVismarkt(w: Werk) { hal(w, HALLEN.zuid); hal(w, HALLEN.noord); }
