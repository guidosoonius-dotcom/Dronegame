// De voortuin van het huis met de treurwilg: een oprit van klinkers achter een ijzeren hek met een lantaarn, een gietijzeren brievenbus, geschoren buxusblokken die naar het huis toe lager worden, een koperrode beukenhaag om de hortensia's, een vlaggenmast en de wilg zelf, die tot over de straat hangt. Alles in meters op de kaart: x naar het oosten en -y als diepte.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { IJZER, spijlen, Vak } from './bouwdoos';
import { BLAD, bladheg, bladstruik, bol, hegblad } from './groen';
import { HAAG, SCHORS } from './steen';

export const WILGENHUIS = new Vak(717.25, 202.35, 0.042);
type Q = [number, number]; type P2 = [a: Q, b: Q, h: number, dik: number, kleur: Kleur, blad: number, dicht?: number, maat?: number];
const q = (x: number, y: number): Q => [x, -y], KOPER: Kleur[] = [[48, 24, 18], [42, 20, 18], [36, 17, 18], [46, 23, 18], [38, 18, 18]], ROOM: Kleur = [236, 232, 204];
/** De erfgrens langs de stoep. */
const grens = (x: number) => (x < 724.2 ? 192.8 + (x - 708.6) * 0.109 : x < 731.7 ? 194.5 + (x - 724.2) * 0.227 : 196.2 + (x - 731.7) * 0.222);

/** Een heg waarvan het blad onderweg van kleur verloopt. */
function kleurheg(k: Bouwer, los: Bouwer, a: Q, b: Q, h: number, dik: number, begin: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.1)), nx = (-(b[1] - a[1]) / l) * (dik / 2), nz = ((b[0] - a[0]) / l) * (dik / 2), H = (i: number) => h + 0.035 * Math.sin(i * 2.1 + begin), K = (i: number): Kleur => KOPER[(i + begin) % KOPER.length], p = (i: number, s: number, y: number): P => [a[0] + ((b[0] - a[0]) * i) / n + nx * s, y, a[1] + ((b[1] - a[1]) * i) / n + nz * s]; k.verf(KOPER[0], HAAG);
  const vier = (A: P, B: P, C: P, D: P, i: number, j: number) => { k.drie(A, B, C, undefined, [K(i), K(j), K(j)]); k.drie(A, C, D, undefined, [K(i), K(j), K(i)]); };
  for (let i = 0; i < n; i++) { vier(p(i, 1, 0), p(i + 1, 1, 0), p(i + 1, 1, H(i + 1)), p(i, 1, H(i)), i, i + 1); vier(p(i + 1, -1, 0), p(i, -1, 0), p(i, -1, H(i)), p(i + 1, -1, H(i + 1)), i + 1, i); vier(p(i, 1, H(i)), p(i + 1, 1, H(i + 1)), p(i + 1, -1, H(i + 1)), p(i, -1, H(i)), i, i + 1); }
  hegblad(los, a, b, h, dik, begin === 0 ? BLAD.brons : BLAD.koper, 17, 0.36); vier(p(0, -1, 0), p(0, 1, 0), p(0, 1, H(0)), p(0, -1, H(0)), 0, 0); vier(p(n, 1, 0), p(n, -1, 0), p(n, -1, H(n)), p(n, 1, H(n)), n, n);
}
function poort(k: Bouwer, los: Bouwer, x: number, y: number) {
  k.zet(x, 0, -y, 0.1); los.zet(x, 0, -y, 0.1); k.verf(IJZER, MAT.glans).blok(-0.085, 0, -0.085, 0.085, 1.3, 0.085, 'o').blok(-0.1, 1.3, -0.1, 0.1, 1.335, 0.1, 'o').ring(0, 0, 0.03, 0.03, 1.335, 1.42, 6);
  // de lantaarn: schuine ruiten in een smal raamwerk onder een puntdak met een knop
  const o = 0.075, b = 0.125, y0 = 1.43, y1 = 1.72; los.verf([226, 214, 178], MAT.lamp); for (const [sx, sz, tx, tz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) los.vlak([sx * o, y0, sz * o], [tx * o, y0, tz * o], [tx * b, y1, tz * b], [sx * b, y1, sz * b]); los.verf([92, 106, 108], MAT.glans); for (const sx of [-1, 1]) for (const sz of [-1, 1]) los.staaf([sx * o, y0, sz * o], [sx * b, y1, sz * b], 0.011, 4);
  k.verf([92, 106, 108], MAT.glans).blok(-0.09, 1.41, -0.09, 0.09, 1.435, 0.09).ring(0, 0, 0.215, 0.05, y1 - 0.01, 1.88, 4).ring(0, 0, 0.03, 0.03, 1.88, 1.93, 6); k.zet(); los.zet();
}
function brievenbus(k: Bouwer, los: Bouwer, x: number, y: number) {
  const g: Kleur = [74, 90, 90], w = 0.17, z = 0.11; k.zet(x, 0, -y, 0.1); los.zet(x, 0, -y, 0.1); k.verf(g, MAT.glans).blok(-w, 0.7, -z, w, 1.06, z).blok(-w - 0.03, 0.66, -z - 0.02, w + 0.03, 0.7, z + 0.03).blok(-w - 0.03, 1.06, -z - 0.02, w + 0.03, 1.09, z + 0.03);
  k.vlak([-w - 0.03, 1.09, z + 0.03], [w + 0.03, 1.09, z + 0.03], [w - 0.02, 1.2, 0.02], [-w + 0.02, 1.2, 0.02]).vlak([w + 0.03, 1.09, -z - 0.02], [-w - 0.03, 1.09, -z - 0.02], [-w + 0.02, 1.2, -0.02], [w - 0.02, 1.2, -0.02]).drie([-w - 0.03, 1.09, -z], [-w - 0.03, 1.09, z], [-w + 0.02, 1.2, 0]).drie([w + 0.03, 1.09, z], [w + 0.03, 1.09, -z], [w - 0.02, 1.2, 0]).ring(0, 0, 0.025, 0.012, 1.19, 1.28, 6);
  los.verf([112, 128, 126], MAT.glans).blok(-0.12, 0.74, z, 0.12, 0.96, z + 0.008, 'a').verf([22, 26, 26]).blok(-0.1, 1.0, z, 0.1, 1.025, z + 0.01, 'a').verf([66, 82, 82], MAT.glans).staaf([-0.07, 0.8, z + 0.014], [0.05, 0.86, z + 0.014], 0.018, 5).staaf([0.03, 0.84, z + 0.014], [0.075, 0.92, z + 0.014], 0.012, 4).staaf([-0.03, 0.84, z + 0.014], [-0.02, 0.92, z + 0.014], 0.013, 4); for (const p of [-0.07, -0.05, 0.03, 0.055]) los.staaf([p, 0.76, z + 0.014], [p + 0.012, 0.83, z + 0.014], 0.006, 3); k.zet(); los.zet();
}

function voortuin(k: Bouwer, los: Bouwer) {
  k.zet(); los.zet(); const G = (x: number, d = 0): Q => q(x, grens(x) + d);
  const heg = (...a: P2) => bladheg(k, los, ...a), struikje = (x: number, y: number, r: number, h: number, kleur: Kleur, blad: number, n: number, maat?: number) => bladstruik(k, los, x, -y, r, h, kleur, blad, n, maat);
  heg(q(708.35, 194.4), q(708.0, 207.2), 1.9, 0.9, [22, 32, 18], BLAD.liguster); // de hoge heg naast de oprit
  heg(q(716.95, 195.25), q(719.5, 195.5), 1.2, 2.3, [24, 36, 18], BLAD.buxus, 20, 0.26); heg(q(716.8, 198.55), q(719.05, 198.65), 0.95, 1.2, [26, 38, 20], BLAD.buxus, 20, 0.26); heg(q(716.75, 200.6), q(718.3, 200.66), 0.74, 0.9, [24, 36, 18], BLAD.buxus, 20, 0.26); struikje(716.55, 202.5, 0.42, 0.42, [24, 36, 18], BLAD.buxus, 40, 0.24);
  spijlen(k, los, G(716.5), G(721.3), 1.04); spijlen(k, los, G(727.2), G(733.3), 1.04); poort(k, los, 716.4, 193.7); poort(k, los, 712.1, 193.22); spijlen(k, los, q(716.38, 193.85), q(716.12, 196.0), 1.08, 1.72, 2.4); spijlen(k, los, q(712.08, 193.35), q(711.7, 195.45), 1.08, 1.72, 2.4); brievenbus(k, los, 716.72, 193.68);
  // de koperrode haag met de hortensia's erachter
  kleurheg(k, los, q(721.95, 194.8), q(726.75, 195.62), 1.34, 0.8, 0); kleurheg(k, los, q(726.5, 195.6), q(726.35, 199.75), 1.26, 0.7, 2); kleurheg(k, los, q(726.4, 199.75), q(721.95, 199.55), 1.22, 0.7, 1); kleurheg(k, los, q(722.0, 199.5), q(722.0, 194.9), 1.26, 0.7, 3);
  for (const [x, y, r, g] of [[723.2, 196.4, 0.62, 0], [724.5, 197.3, 0.7, 1], [723.4, 198.2, 0.6, 1], [725.3, 196.4, 0.55, 0], [725.3, 198.4, 0.6, 2]]) struikje(x, y, r, 0.5, ([[40, 48, 22], [46, 42, 24], [36, 46, 22]] as Kleur[])[g], [BLAD.klimop, BLAD.geelgroen, BLAD.klimop][g], 34, 0.42);
  struikje(720.45, 195.6, 0.6, 0.5, [36, 48, 22], BLAD.klimop, 42, 0.36); struikje(720.65, 196.6, 0.48, 0.4, [36, 48, 22], BLAD.klimop, 30, 0.34); los.verf(ROOM, HAAG); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.07 + 0.03 * Math.abs(Math.sin(i * 5.1)), t = i % 3 ? 0 : 1, w = 0.15 + 0.45 * ((i * 0.618) % 1); bol(los, (t ? 720.65 : 720.45) + Math.cos(a) * w, (t ? 0.88 : 1.1) - w * w * 0.9, -(t ? 196.6 : 195.6) + Math.sin(a) * w, r, i % 4 ? ROOM : [206, 212, 150], 8, 5, 0.06); }
  // struiken met witte bloemen en de hoge heg aan de oostkant
  heg(q(735.0, 207.8), q(735.2, 218.4), 2.7, 1.5, [60, 80, 32], BLAD.geelgroen, 5, 0.5); for (const [x, y, r] of [[728.7, 203.2, 0.9], [729.4, 205.0, 1.0], [728.9, 206.7, 0.85], [731.2, 203.9, 1.15], [732.9, 205.6, 1.2], [733.4, 202.6, 1.1], [730.6, 201.4, 0.8]]) struikje(x, y, r, r * 0.75, [30, 42, 20], BLAD.donker, 46, 0.5); los.verf([240, 240, 232], HAAG); for (let i = 0; i < 26; i++) { const a = i * 2.4, m = [[728.7, 203.2, 0.9], [729.4, 205.0, 1.0], [728.9, 206.7, 0.85]][i % 3]; bol(los, m[0] + Math.cos(a) * m[2] * 0.8, m[2] * (0.9 + 0.75 * Math.abs(Math.sin(i * 1.3))), -m[1] + Math.sin(a) * m[2] * 0.8, 0.09, [240, 240, 232], 6, 4, 0.08); }
  // de vlaggenmast, met een knop en een gouden bol, en onderaan de lijn om een haakje
  k.verf([236, 238, 238], MAT.glans).ring(721.2, -199.15, 0.06, 0.04, 0, 7.45, 8).ring(721.2, -199.15, 0.07, 0.07, 7.45, 7.49, 8); los.verf([222, 176, 82], MAT.glans); los.romp([[7.49, 0.02, 0.02, -199.15, 721.2], [7.53, 0.075, 0.075, -199.15, 721.2], [7.6, 0.1, 0.1, -199.15, 721.2], [7.67, 0.075, 0.075, -199.15, 721.2], [7.71, 0.01, 0.01, -199.15, 721.2]], 8); los.verf([206, 206, 198]).staaf([721.265, 1.1, -199.1], [721.25, 7.4, -199.12], 0.006, 3);
  // de zwarte kliko langs het hek, en houten paaltjes met een rood-witte band langs de stoeprand
  k.zet(720.35, 0, -193.72, 0.12); los.zet(720.35, 0, -193.72, 0.12); k.verf([36, 38, 40]); k.vlak([-0.23, 0.06, 0.3], [0.23, 0.06, 0.3], [0.28, 0.96, 0.36], [-0.28, 0.96, 0.36]).vlak([0.23, 0.06, -0.22], [-0.23, 0.06, -0.22], [-0.28, 0.96, -0.32], [0.28, 0.96, -0.32]).vlak([0.23, 0.06, 0.3], [0.23, 0.06, -0.22], [0.28, 0.96, -0.32], [0.28, 0.96, 0.36]).vlak([-0.23, 0.06, -0.22], [-0.23, 0.06, 0.3], [-0.28, 0.96, 0.36], [-0.28, 0.96, -0.32]).verf([50, 52, 54]).blok(-0.31, 0.96, -0.36, 0.31, 1.03, 0.4).blok(-0.25, 0.98, -0.44, 0.25, 1.05, -0.36); los.verf([20, 20, 22]); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, b = ((i + 1) / 8) * 6.283; los.drie([s * 0.27, 0.11, -0.26], [s * 0.27, 0.11 + Math.sin(a) * 0.11, -0.26 + Math.cos(a) * 0.11], [s * 0.27, 0.11 + Math.sin(b) * 0.11, -0.26 + Math.cos(b) * 0.11]); }
  for (const [x, y] of [[702.3, 191.15], [709.9, 192.0], [717.4, 192.72], [725.75, 193.86]]) { k.zet(x, 0, -y, 0.1); los.zet(x, 0, -y, 0.1); k.verf([148, 134, 112], MAT.pleister).blok(-0.065, 0, -0.065, 0.065, 0.94, 0.065, 'o'); los.verf([228, 228, 222], MAT.glans).blok(-0.068, 0.76, -0.068, 0.068, 0.86, 0.068, 'ob').verf([188, 44, 36], MAT.glans).blok(-0.07, 0.785, -0.07, 0.07, 0.83, 0.07, 'ob'); } k.zet(); los.zet();
}

const HART: Q = [712.7, 195.4], STRAAL = 6.6;
/** Hoe laag de twijgen hangen, naar de windstreek (graden vanuit het oosten, linksom). Boven de straat is de wilg opgesnoeid, zodat je eronderdoor vliegt; naar het huis toe blijft de gevel in zicht. */
const LAAG: [number, number][] = [[-180, 3], [-150, 5], [-120, 6.5], [-30, 6.7], [20, 6.9], [55, 6.2], [85, 4.9], [120, 3.7], [150, 2.9], [180, 3]];
function onderkant(x: number, y: number) {
  const a = (Math.atan2(y - HART[1], x - HART[0]) * 180) / Math.PI, i = Math.max(1, LAAG.findIndex(l => l[0] >= a)), [p, u] = LAAG[i - 1], [r, w] = LAAG[i], h = u + ((w - u) * (a - p)) / (r - p), s = Math.min(1, Math.max(0, (y - 194.7) / 1.8)); return 6.5 + (h - 6.5) * s * s * (3 - 2 * s);
}
/** Elk vel is een bundel van een stuk of twaalf twijgen: het begint in de kruin, buigt naar buiten en hangt dan recht omlaag. Rood is de plek dwars, groen de afstand tot de punt (tienden van een meter) en blauw hoe diep het vel in de boom hangt; de rest doet de shader. */
export function wilg(k: Bouwer, los: Bouwer) {
  k.zet(); los.zet(); k.verf([86, 75, 63], SCHORS).romp([[0, 0.66, 0.66, -196.6, 708.9], [0.35, 0.52, 0.52, -196.6, 708.92], [2.2, 0.45, 0.45, -196.55, 709.15], [3.6, 0.44, 0.44, -196.5, 709.6], [4.6, 0.36, 0.36, -196.45, 710.05]], 10);
  for (const [x, h, y, d] of [[713.9, 9.7, 196.6, 0.2], [711.3, 9.9, 198.9, 0.17], [707.4, 9.2, 197.4, 0.16], [711.9, 9.3, 193.2, 0.16], [708.6, 9.4, 194.3, 0.13], [715.6, 9.4, 198.6, 0.12]]) { const m: P = [710.05 + (x - 710.05) * 0.42, 4.5 + (h - 4.5) * 0.55, -196.45 - (y - 196.45) * 0.42]; k.staaf([709.9, 4.2, -196.45], m, d, 6); los.verf([86, 75, 63], SCHORS).staaf(m, [x, h, -y], d * 0.68, 5); }
  const was = los.zweeft, top = (f: number) => 12.7 - 3.1 * f * f; los.zweeft = true; los.verf([0, 0, 252], MAT.plant);
  for (const [f, n, lv] of [[1, 35, 4], [0.84, 27, 3], [0.67, 21, 2], [0.49, 15, 1], [0.3, 9, 0]]) for (let i = 0; i < n; i++) {
    const kn = Math.abs(Math.sin((i + lv * 11) * 7.31) * 437.5) % 1, a = ((i + 0.35 * kn + lv * 0.37) / n) * Math.PI * 2, R = STRAAL * f * (0.95 + 0.1 * kn), c = Math.cos(a), s = Math.sin(a), tip = onderkant(HART[0] + c * R, HART[1] + s * R) + 0.7 * kn - 0.1, br = 1.65 * (0.9 + 0.2 * kn), t = top(f), lijf: [number, number][] = [[R * 0.58, top(f * 0.6) + 0.15], [R * 0.86, top(f * 0.86) + 0.1], [R, t - 0.35], [R * 1.035, t - 1.7], [R * 1.03, (t - 1.7 + tip) / 2], [R * 1.0, tip]], tot: number[] = [0]; for (let j = lijf.length - 1; j > 0; j--) tot.unshift(tot[0] + Math.hypot(lijf[j][0] - lijf[j - 1][0], lijf[j][1] - lijf[j - 1][1]));
    const punt = (j: number, e: number): P => [HART[0] + c * lijf[j][0] - s * e * br * 0.5, lijf[j][1], -(HART[1] + s * lijf[j][0] + c * e * br * 0.5)], norm = (j: number, e: number): P => [c - s * e * 0.25, [1.6, 1, 0.45, 0.2, 0.12, 0.12][j], -(s + c * e * 0.25)], kl = (j: number, e: number): Kleur => [((0.9 * kn + (e + 1) * 0.5 * br) / 2.6) * 255, Math.min(255, (tot[j] / 10) * 255), 250 + lv];
    for (let j = 0; j < lijf.length - 1; j++) { const A = punt(j + 1, -1), B = punt(j + 1, 1), C = punt(j, 1), D = punt(j, -1), nA = norm(j + 1, -1), nB = norm(j + 1, 1), nC = norm(j, 1), nD = norm(j, -1); los.drie(A, B, C, [nA, nB, nC], [kl(j + 1, -1), kl(j + 1, 1), kl(j, 1)]).drie(A, C, D, [nA, nC, nD], [kl(j + 1, -1), kl(j, 1), kl(j, -1)]); }
  }
  los.zweeft = was;
}
export function wilgentuin(k: Bouwer, los: Bouwer) { voortuin(k, los); wilg(k, los); }
