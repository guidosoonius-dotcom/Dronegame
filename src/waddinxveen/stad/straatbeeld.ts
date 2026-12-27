// Wat er langs de routes in de tuinen en op straat staat: hagen, struiken, borders, hekjes, muurtjes, en de auto's en fietsen die er met de hand bij gezet zijn. De lijst komt uit tools/waddinxveen/straatbeeld.py.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { LEEF } from '../../stad/leven';
import type { Extra } from '../../stad/verrijk';
import data from './data/straatbeeld.json';
import { BLAD, bladheg, bladstruik } from './groen';
import { hoogte, trede } from './laagte';
import { perk, type Vlak } from './perk';
import { GEPARKEERD, GESTALD, VERTROKKEN, VERVANGEN, VERZET, WANDELAARS } from './zuidplein';

type Bakje = [x: number, y: number, straal: number, hoog: number, blad: number];
interface Beeld {
  plekken: number[][]; leven: number[][]; weg: number[][]; wis: number[][]; verleg: number[][]; // verleg: de rij in leven.txt, en dan de nieuwe plek, richting en lengte
  heg: [hoog: number, dik: number, blad: number, lijn: Vlak][]; struik: [x: number, y: number, straal: number, hoog: number, blad: number][];
  perk: [dicht: number, mengsel: [number, number][], rand: Vlak][]; hek: [hoog: number, kleur: Kleur, lijn: Vlak][]; muur: [hoog: number, dik: number, kleur: Kleur, lijn: Vlak][];
  pot: Bakje[]; bak: Bakje[]; paal: [top: number, dik: number, kleur: Kleur, x: number, y: number][]; balk: [hoog: number, dik: number, kleur: Kleur, lijn: Vlak][]; scherm: [hoog: number, lijn: Vlak][];
}
const B = data as unknown as Beeld, om = ([x, y]: [number, number]): [number, number] => [x, -y];
/** Het hart van een heg of struik onder de losse blaadjes, per soort blad. */
const HART: Record<number, Kleur> = { [BLAD.koper]: [92, 56, 44], [BLAD.brons]: [104, 74, 46], [BLAD.bloesem]: [84, 100, 62], [BLAD.paars]: [70, 78, 62], [BLAD.buxus]: [52, 74, 38], [BLAD.bamboe]: [96, 110, 48], [BLAD.liguster]: [58, 80, 40], [BLAD.klimop]: [40, 60, 34], [BLAD.geelgroen]: [92, 104, 44], [BLAD.rood]: [104, 40, 30], [BLAD.donker]: [38, 56, 32] };

/** Zet de extra auto's, fietsen en palen achter de rijen uit de kaart, en haal weg wat er in de weg staat. Alles is int16: plekken op 1/40 meter, hoeken op 1/400. */
export function metStraatbeeld(e: Extra): Extra {
  const rij = (oud: Int16Array, n: number, nieuw: number[][], maat: number[]) => { const u = new Int16Array(oud.length + nieuw.length * n); u.set(oud); nieuw.forEach((r, i) => maat.forEach((m, j) => { u[oud.length + i * n + j] = Math.round(r[j] * m); })); return u; };
  let l = Int16Array.from(e.leven); for (const [i, x, y, w, lang] of B.verleg) { l[i + 1] = x; l[i + 2] = y; l[i + 4] = w; l[i + 5] = lang; }
  { const weg = [...B.weg, ...VERTROKKEN], houd: number[] = []; for (let i = 0; i < l.length; i += 7) if (!weg.some(([s, x, y]) => s === l[i] && Math.hypot(l[i + 1] / 40 - x, l[i + 2] / 40 - y) < 1)) houd.push(...l.subarray(i, i + 7)); l = Int16Array.from(houd); }
  let q = e.plekken; { const wis = [...B.wis, ...VERVANGEN], houd: number[] = []; for (let i = 0; i < q.length; i += 5) if (!wis.some(([s, x, y]) => s === q[i] && Math.hypot(q[i + 1] / 40 - x, q[i + 2] / 40 - y) < 3)) houd.push(...q.subarray(i, i + 5)); q = Int16Array.from(houd); }
  q = Int16Array.from(q); for (const [s, x, y, u, v] of VERZET) for (let i = 0; i < q.length; i += 5) if (q[i] === s && Math.hypot(q[i + 1] / 40 - x, q[i + 2] / 40 - y) < 1) { q[i + 1] = u * 40; q[i + 2] = v * 40; }
  for (let i = 0; i < l.length; i += 7) if (l[i] === LEEF.duif || l[i] === LEEF.meeuw) l[i + 3] += Math.round(hoogte(l[i + 1] / 40, l[i + 2] / 40, trede) * 40); // vogels bij het Gouweplein zitten lager
  return { ...e, plekken: rij(q, 5, [...B.plekken, ...GEPARKEERD], [1, 40, 40, 400, 40]), leven: rij(l, 7, [...B.leven, ...GESTALD, ...WANDELAARS], [1, 40, 40, 40, 400, 1, 1]) };
}
export function straatbeeld(k: Bouwer, los: Bouwer) {
  k.zet(); los.zet();
  for (const [h, dik, blad, lijn] of B.heg) for (let i = 0; i < lijn.length - 1; i++) bladheg(k, los, om(lijn[i]), om(lijn[i + 1]), h, dik, HART[blad], blad, h > 1.4 ? 4 : 5.5, h > 1.4 ? 0.52 : 0.44);
  for (const [x, y, r, h, blad] of B.struik) bladstruik(k, los, x, -y, r, h * 0.62, HART[blad], blad, Math.min(96, Math.round(30 * r * r + 12)), 0.4 + 0.07 * Math.max(0, r - 1));
  for (const [i, [dicht, mengsel, rand]] of B.perk.entries()) perk(los, rand.map(om), mengsel, dicht, i + 11);
  for (const [h, kleur, lijn] of B.hek) for (let i = 0; i < lijn.length - 1; i++) { const a = om(lijn[i]), b = om(lijn[i + 1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.8)), m = Math.max(2, Math.round(l / 0.16)); k.verf(kleur).staaf([a[0], h, a[1]], [b[0], h, b[1]], 0.03, 4); los.verf(kleur).staaf([a[0], 0.14, a[1]], [b[0], 0.14, b[1]], 0.022, 4); for (let j = 0; j <= n; j++) { const x = a[0] + ((b[0] - a[0]) * j) / n, z = a[1] + ((b[1] - a[1]) * j) / n; los.staaf([x, 0, z], [x, h + 0.08, z], 0.036, 4); } for (let j = 1; j < m; j++) { const x = a[0] + ((b[0] - a[0]) * j) / m, z = a[1] + ((b[1] - a[1]) * j) / m; los.staaf([x, 0.14, z], [x, h, z], 0.011, 3); } }
  for (const [h, dik, kleur, lijn] of B.muur) for (let i = 0; i < lijn.length - 1; i++) { const [ax, az] = om(lijn[i]), [bx, bz] = om(lijn[i + 1]), l = Math.hypot(bx - ax, bz - az), was = Math.atan2(-(bz - az), bx - ax); k.zet(ax, 0, az, was).verf(kleur, MAT.baksteen).blok(-dik / 2, 0, -dik / 2, l + dik / 2, h, dik / 2, 'ob'); los.zet(ax, 0, az, was).verf([178, 174, 164], MAT.steen).blok(-dik / 2 - 0.04, h, -dik / 2 - 0.04, l + dik / 2 + 0.04, h + 0.06, dik / 2 + 0.04, 'o'); k.zet(); los.zet(); }
  for (const [x, y, r, h, blad] of B.pot) { k.verf([62, 60, 58], MAT.steen).ring(x, -y, r * 0.5, r * 0.62, 0, 0.5, 10); los.verf([74, 58, 46]).schijf(x, 0.46, -y, r * 0.56, 10); k.verf([112, 98, 82], MAT.steen).staaf([x, 0.44, -y], [x, h - r * 0.7, -y], 0.035, 5); bladstruik(k, los, x, -y, r, h, HART[blad], blad, 34, 0.3); }
  for (const [x, y, r, h, blad] of B.bak) { k.verf([72, 70, 68], MAT.steen).ring(x, -y, r * 0.86, r, 0, 0.55, 12); bladstruik(k, los, x, -y, r * 0.92, 0.5 + h * 0.6, HART[blad], blad, 30, 0.3); }
  for (const [top, dik, kleur, x, y] of B.paal) { const doel = top > 0 ? k : los; doel.verf(kleur, MAT.steen).ring(x, -y, dik, dik * 0.94, -1.5, top, 9); los.verf([238, 238, 232], MAT.steen).ring(x, -y, dik * 1.12, dik * 1.12, top - 0.24, top + 0.03, 9).schijf(x, top + 0.03, -y, dik * 1.12, 9); }
  for (const [top, dik, kleur, lijn] of B.balk) for (let i = 0; i < lijn.length - 1; i++) { const [ax, az] = om(lijn[i]), [bx, bz] = om(lijn[i + 1]); k.zet(ax, 0, az, Math.atan2(-(bz - az), bx - ax)).verf(kleur, MAT.steen).blok(0, top - dik, -dik * 0.4, Math.hypot(bx - ax, bz - az), top, dik * 0.4); k.zet(); }
  for (const [h, lijn] of B.scherm) for (let i = 0; i < lijn.length - 1; i++) { const [ax, az] = om(lijn[i]), [bx, bz] = om(lijn[i + 1]), l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.5)); k.zet(ax, 0, az, Math.atan2(-(bz - az), bx - ax)).verf([48, 50, 52]); los.zet(ax, 0, az, Math.atan2(-(bz - az), bx - ax)).verf([48, 50, 52]); k.blok(0, 0.08, -0.025, l, 0.56, 0.025); los.blok(0, h - 0.05, -0.03, l, h, 0.03); for (let j = 0; j <= n; j++) los.blok((l * j) / n - 0.03, 0, -0.03, (l * j) / n + 0.03, h, 0.03); k.zet(); los.zet(); }
}
