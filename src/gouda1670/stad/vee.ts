// Dieren die in 1450 nog niet in het spel zaten: roodbonte koeien, de ooievaar op het stadhuis en de slede die een paard achter zich aan trekt.
// De koeien zijn rood en roodbont, want zo staan ze op schilderijen van toen; zwartbont kwam pas later. Het nest op de nok staat op een tekening van Beek (rond 1653). De jongen in het nest zijn eigen keuze: eind mei zijn ze er.
import type { Groep } from '../../stad/aankleding';
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, EIK, H, nrVan, tint, Timmer, ZIE, type Werk } from '../../gouda1450/stad/hout';
import { zak } from '../../gouda1450/stad/spullen';
import { KOEIEN, SPAN } from './dierplan';
import { baal, slee } from './drukte';

type P = [number, number, number];
const PI = Math.PI;
/** Eén doorsnede van een lijf: z naar voren, y van het hart, halve breedte en halve hoogte. */
type Ring = readonly [z: number, y: number, rx: number, ry: number];
/** Een lijf van ringen achter elkaar, met de neus naar +z en een zachte overgang van licht. `kleur` zegt wat er op welke plek zit. */
function lijf(b: Timmer, ringen: readonly Ring[], N: number, kleur: (i: number, k: number) => Kleur, plat = 0.14) {
  const punt = (i: number, k: number): P => { const [z, y, rx, ry] = ringen[i], a = (k / N) * 2 * PI, c = Math.cos(a), s = Math.sin(a); return [rx * s * (c > 0 ? 1 - plat * c * c : 1 + 0.06 * c), y + ry * c, z]; };
  const naar = (i: number, k: number): P => { const [, , rx, ry] = ringen[i], a = (k / N) * 2 * PI, v = ringen[Math.max(0, i - 1)], n = ringen[Math.min(ringen.length - 1, i + 1)], x = Math.sin(a) / Math.max(rx, 0.02), y = Math.cos(a) / Math.max(ry, 0.02), l = Math.hypot(x, y), z = (v[2] + v[3] - n[2] - n[3]) / 2 / Math.max(0.02, n[0] - v[0]), m = Math.hypot(1, z); return [x / l / m, y / l / m, z / m]; };
  for (let i = 0; i < ringen.length - 1; i++) for (let k = 0; k < N; k++) { b.verf(kleur(i, k), MAT.dier); const a = punt(i, k), c = punt(i, k + 1), d = punt(i + 1, k + 1), e = punt(i + 1, k), na = naar(i, k), nc = naar(i, k + 1), nd = naar(i + 1, k + 1), ne = naar(i + 1, k); b.drie(a, e, d, [na, ne, nd]).drie(a, d, c, [na, nd, nc]); }
}
/** Een koe van toen: klein (schoft op 1,2 meter), smal, met hoorns. `bont` heeft witte vlekken, `graast` heeft de kop omlaag. */
export function koe(bont: boolean, graast: boolean): Groep['vorm'] {
  const b = new Timmer(), rood: Kleur = [132, 66, 40], wit: Kleur = [226, 214, 196], donker: Kleur = [86, 44, 30], N = 12;
  const romp: Ring[] = [[-0.86, 1.0, 0.02, 0.02], [-0.845, 0.98, 0.15, 0.19], [-0.76, 0.95, 0.235, 0.28], [-0.52, 0.91, 0.285, 0.33], [-0.16, 0.865, 0.325, 0.365], [0.2, 0.87, 0.3, 0.35], [0.46, 0.91, 0.24, 0.335], [0.62, 0.95, 0.19, 0.29]];
  const kop: Ring[] = graast ? [[0.78, 0.9, 0.14, 0.23], [0.94, 0.74, 0.115, 0.17], [1.08, 0.56, 0.1, 0.15], [1.16, 0.44, 0.108, 0.135], [1.25, 0.32, 0.092, 0.115], [1.34, 0.19, 0.07, 0.082], [1.4, 0.11, 0.062, 0.062], [1.43, 0.08, 0.02, 0.02]] : [[0.8, 1.04, 0.13, 0.2], [0.95, 1.13, 0.108, 0.155], [1.06, 1.17, 0.112, 0.13], [1.18, 1.11, 0.1, 0.115], [1.32, 1.01, 0.074, 0.086], [1.43, 0.93, 0.068, 0.07], [1.475, 0.9, 0.045, 0.045], [1.48, 0.9, 0.004, 0.004]];
  const alle = [...romp, ...kop], vlek = (i: number, k: number) => Math.sin(i * 1.9 + k * 0.55 + 0.6) + 0.7 * Math.sin(i * 0.8 - k * 1.05) > 0.42;
  lijf(b, alle, N, (i, k) => (i >= alle.length - 3 ? [176, 132, 112] : !bont ? tint(rood, 0.94 + 0.1 * ((i * 5 + k * 3) % 4) * 0.3) : i >= romp.length + 1 ? (k === 0 || k === N - 1 ? wit : rood) : k > 3 && k < 9 && i < 7 ? wit : vlek(i, k) ? wit : rood));
  const [, oor, poll] = graast ? [0, 0.58, 1.12] : [0, 1.24, 1.05];
  for (const s of [-1, 1]) {
    b.verf([216, 204, 178], MAT.dier).staaf([s * 0.07, oor + 0.03, poll], [s * 0.2, oor + 0.09, poll + 0.05], 0.022, 4).staaf([s * 0.2, oor + 0.09, poll + 0.05], [s * 0.24, oor + 0.2, poll + 0.12], 0.015, 4); // hoorns
    const o: P[] = [[s * 0.1, oor, poll - 0.01], [s * 0.25, oor - 0.03, poll - 0.05], [s * 0.2, oor - 0.1, poll]]; b.verf(rood, MAT.dier).drie(o[0], o[1], o[2]).drie(o[2], o[1], o[0]);
    for (const [z, x, achter] of [[0.42, 0.155, 0], [-0.62, 0.17, 1]] as const) { const k = bont ? wit : tint(rood, 0.86), knie = achter ? -0.1 : 0.03; b.verf(achter && bont ? rood : k, MAT.dier).staaf([s * x, 0.84, z], [s * (x - 0.01), 0.44, z + knie * 0.7], achter ? 0.11 : 0.085, 6).verf(k, MAT.dier).staaf([s * (x - 0.01), 0.46, z + knie * 0.7], [s * (x - 0.01), 0.07, z + (achter ? -0.04 : 0)], 0.05, 6).verf([58, 46, 38], MAT.dier).staaf([s * (x - 0.01), 0, z + (achter ? -0.02 : 0.02)], [s * (x - 0.01), 0.08, z + (achter ? -0.04 : 0)], 0.062, 6); }
  }
  b.verf([206, 158, 142], MAT.dier).romp([[0.44, 0.07, 0.08, -0.42], [0.5, 0.15, 0.17, -0.42], [0.62, 0.16, 0.2, -0.42]], 7); for (const x of [-0.07, 0.07]) b.staaf([x, 0.37, -0.36], [x, 0.47, -0.37], 0.018, 4); // uier
  b.verf(bont ? wit : rood, MAT.dier).staaf([0, 1.14, -0.84], [0.03, 0.9, -0.92], 0.026, 4).staaf([0.03, 0.9, -0.92], [0.02, 0.52, -0.9], 0.02, 4).verf(bont ? wit : donker, MAT.dier).staaf([0.02, 0.54, -0.9], [0.02, 0.36, -0.89], 0.036, 4); return b.bouw();
}
/** Waar het touw aan vastzit: het halster van een koe die met de kop omhoog staat. */
export const HALSTER: readonly [voor: number, hoog: number] = [1.3, 0.98];

/** De ooievaar op zijn nest, met drie jongen. De vleugels zijn losse stukken, zodat hij op kan vliegen. */
export function ooievaar(deel: 'lijf' | 'vlucht' | 'vleugel' | 'jongen', kant = 1): Groep['vorm'] {
  const b = new Timmer(), wit: Kleur = [244, 240, 230], zwart: Kleur = [38, 36, 38], rood: Kleur = [196, 62, 34];
  if (deel === 'lijf') {
    lijf(b, [[-0.36, 0.62, 0.01, 0.01], [-0.3, 0.63, 0.06, 0.05], [-0.16, 0.66, 0.12, 0.11], [0.02, 0.69, 0.14, 0.14], [0.16, 0.74, 0.11, 0.13], [0.25, 0.84, 0.065, 0.1], [0.29, 0.97, 0.046, 0.075], [0.3, 1.08, 0.042, 0.06], [0.35, 1.15, 0.052, 0.058], [0.42, 1.14, 0.035, 0.036], [0.43, 1.14, 0.004, 0.004]], 9, i => (i < 2 ? zwart : wit), 0); b.verf(rood, MAT.dier).staaf([0, 1.145, 0.4], [0, 1.09, 0.66], 0.02, 5).staaf([0, 1.09, 0.64], [0, 1.065, 0.74], 0.011, 4); for (const s of [-1, 1]) { b.verf([26, 24, 24], MAT.dier).staaf([s * 0.044, 1.16, 0.36], [s * 0.05, 1.16, 0.385], 0.014, 4); b.verf(rood, MAT.dier).staaf([s * 0.05, 0, 0.02], [s * 0.05, 0.58, -0.02], 0.016, 4).staaf([s * 0.05, 0.01, 0.02], [s * 0.05 + 0.02, 0.01, 0.13], 0.01, 3); }
  } else if (deel === 'vlucht') { // hals vooruit, poten achteruit: zo vliegt een ooievaar
    lijf(b, [[-0.46, 0.02, 0.01, 0.01], [-0.38, 0.02, 0.07, 0.03], [-0.2, 0, 0.11, 0.09], [0, 0, 0.13, 0.12], [0.18, 0.01, 0.1, 0.1], [0.32, 0.03, 0.055, 0.058], [0.56, 0.05, 0.04, 0.042], [0.7, 0.07, 0.048, 0.052], [0.8, 0.065, 0.034, 0.034], [0.81, 0.065, 0.004, 0.004]], 9, i => (i < 2 ? zwart : wit), 0); b.verf(rood, MAT.dier).staaf([0, 0.065, 0.78], [0, 0.03, 1.08], 0.018, 5); for (const s of [-1, 1]) b.staaf([s * 0.04, -0.05, -0.14], [s * 0.035, -0.03, -0.92], 0.014, 4);
  } else if (deel === 'vleugel') {
    const q = (x: number, z: number, y = 0): P => [kant * x, y, z], stuk = (k: Kleur, ...p: P[]) => { b.verf(k, MAT.dier); if (kant > 0) b.vlak(...p).verf(tint(k, 0.9), MAT.dier).vlak(...[...p].reverse().map(([x, y, z]): P => [x, y - 0.02, z])); else b.vlak(...[...p].reverse()).verf(tint(k, 0.9), MAT.dier).vlak(...p.map(([x, y, z]): P => [x, y - 0.02, z])); };
    stuk(wit, q(0, -0.16), q(0.42, -0.1, 0.04), q(0.44, 0.15, 0.05), q(0, 0.17)); stuk(wit, q(0.42, -0.1, 0.04), q(0.72, 0, 0.03), q(0.74, 0.13, 0.03), q(0.44, 0.15, 0.05)); stuk(zwart, q(0, -0.34, -0.02), q(0.42, -0.3, 0.01), q(0.42, -0.1, 0.04), q(0, -0.16)); for (let i = 0; i < 4; i++) stuk(zwart, q(0.42 + i * 0.1, -0.1 + i * 0.03, 0.035), q(0.44 + i * 0.14, -0.33 + i * 0.05, 0.005), q(0.57 + i * 0.15, -0.26 + i * 0.07, 0.005), q(0.53 + i * 0.1, -0.05 + i * 0.035, 0.035));
  } else for (const [x, z, a] of [[-0.3, 0.12, 0.4], [-0.16, -0.26, 2.2], [0.24, -0.24, -1.2]] as const) b.even(x, 0.02, z, a, () => b.verf([214, 210, 202], MAT.dier).romp([[0, 0.12, 0.15], [0.12, 0.14, 0.17], [0.22, 0.08, 0.1, 0.03], [0.34, 0.045, 0.05, 0.07], [0.4, 0.052, 0.06, 0.08], [0.45, 0.02, 0.03, 0.08]], 7).verf([52, 44, 42], MAT.dier).staaf([0, 0.4, 0.12], [0, 0.42, 0.26], 0.016, 4));
  return b.bouw();
}

/** Twee strengen van het paard naar de slede; zonder bomen, zoals op de prenten. */
export function strengen(t: Timmer) { t.verf([92, 70, 46], 0); for (const s of [-1, 1]) t.staaf([1.74, 0.36, s * 0.36], [2.26, 0.97, s * 0.42], 0.016, 4); t.verf([112, 92, 66], H.balk).staaf([1.74, 0.36, -0.42], [1.74, 0.36, 0.42], 0.028, 5); }
/** De rijdende slede, met de neus naar +z: een grote baal vlas, zoals de slepers die van de Waag haalden. */
export function rijtuig(): Groep['vorm'] { const t = new Timmer(), r = dobbel(7); t.even(0, 0, 0, -PI / 2, () => { slee(t, r); baal(t, 0.28, r); strengen(t); }); return t.bouw(); }

/** De koemarkt aan de westkant van het stadhuis: een balk op palen waar de koeien met een touw aan vaststaan, met stro en hooi. Hoe die balk eruitzag is eigen keuze. */
function koemarkt(w: Werk) {
  const t = w.vast, r = dobbel(1551), op = KOEIEN.filter(k => k[0] > 0), x = 18.34, y0 = op[0][1] - 1.9, y1 = op[op.length - 1][1] + 1.6; t.langs(0, 0, 0, 0).verf(tint(EIK, 1.1), H.balk); w.vorm.langs(0, 0, 0, 0); w.vorm.nr = nrVan(ZIE.hout);
  for (let i = 0; i <= 5; i++) { const y = y0 + ((y1 - y0) * i) / 5; t.blok(x - 0.06, 0, -y - 0.06, x + 0.06, 1.14, -y + 0.06, 'o'); } t.balk([x, 1.02, -y0 + 0.2], [x, 1.02, -y1 - 0.2], 0.08, 0.1); w.vorm.blok(x - 0.07, 0.9, -y1 - 0.2, x + 0.07, 1.1, -y0 + 0.2, '');
  for (const [kx, ky, a] of op) { const [v, h] = HALSTER; t.verf([150, 126, 88], 0).staaf([kx + Math.cos(a) * v, h - 0.06, -(ky + Math.sin(a) * v)], [x, 1, -ky - 0.25 + 0.3 * r()], 0.012, 3); for (let i = 0; i < 4; i++) { const sx = kx - 1.1 + 2.5 * r(), sz = -ky + (r() - 0.5) * 1.6; t.verf(tint([196, 168, 108], 0.7 + 0.4 * r()), H.riet).vlak([sx - 0.3, 0.02, sz + 0.24], [sx + 0.34, 0.025, sz + 0.2], [sx + 0.3, 0.02, sz - 0.26], [sx - 0.34, 0.025, sz - 0.2]); } if (r() < 0.5) { const sx = kx + 1 + 0.3 * r(), sz = -ky + 0.2; t.verf([72, 60, 38], H.leem).romp([[0, 0.17, 0.15, sz, sx], [0.05, 0.12, 0.11, sz, sx], [0.08, 0.02, 0.02, sz, sx]], 7); } }
}
/** Sleden die geladen klaarstaan, met de strengen naar het paard dat ervoor staat. */
function sleden(w: Werk) { SPAN.forEach(([x, y, a], i) => { const t = w.vast.langs(x, y, 0, a), r = dobbel(50 + i); slee(t, r); strengen(t); if (i % 2) baal(t, 0.28, r); else for (let j = 0; j < 8; j++) zak(t, -1.1 + (j % 4) * 0.66 + (j > 3 ? 0.3 : 0), j > 3 ? 0.56 : 0.29, j % 2 ? 0.14 : -0.14, r); w.vorm.langs(x, y, 0, a); w.vorm.nr = nrVan(ZIE.hout); w.vorm.blok(-1.65, 0, -0.48, 1.75, 1.05, 0.48, 'o'); }); }
export function bouwVee(w: Werk) { koemarkt(w); sleden(w); }
