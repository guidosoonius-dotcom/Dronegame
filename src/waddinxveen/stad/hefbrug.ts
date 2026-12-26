// De hefbrug over de Gouwe (1936): twee spits toelopende torens van geklonken staal, met daartussen een brugdek dat recht omhoog gaat. Met het viaduct over de kade, het brugwachtershuisje en de oprit van de Kerkweg-Oost.
// Plattegrond uit de BGT, hoogtes uit de hoogtekaart, de vorm van de torens van luchtfoto's. Eigen maten: u langs de weg van west naar oost, h boven het wegdek, z dwars naar het zuiden.
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { tekst } from '../../stad/letters';
import hellingen from './data/hellingen.json';
import { HOOG, opHelling } from './helling';
import { GLAZUUR, HEFSTAAL, WEG } from './steen';

export const BRUG: { readonly x: number; readonly y: number; readonly hoek: number } = { x: 199.25, y: 169.33, hoek: -0.1753 };
const C = Math.cos(BRUG.hoek), S = Math.sin(BRUG.hoek);
/** Van de kaart naar de brug (u langs de weg, z naar het zuiden), en terug. */
export const opBrug = (x: number, y: number): [number, number] => [(x - BRUG.x) * C + (y - BRUG.y) * S, (x - BRUG.x) * S - (y - BRUG.y) * C];
export const vanBrug = (u: number, z: number): [number, number] => [BRUG.x + u * C + z * S, BRUG.y + u * S - z * C];
/** Het beweegbare dek: halve lengte, halve breedte. De torens: binnenste poot, buitenste poot onder en boven, halve breedte dwars op de weg, en hoe hoog ze boven het wegdek uitkomen. */
export const VAL = { lang: 13.45, breed: 7.8, smal: 6.93, onder: -0.95, vak: 3.3 } as const;
export const TOREN = { in: 13.85, voet: 24.4, kop: 16.9, zij: 5.35, top: 40.5 } as const;
/** Zover hangen de contragewichten van het hart, zo hoog hangen ze als de brug dicht is, en hun halve maten. */
export const CONTRA = { u: 15.45, h: 34.6, dik: 0.5, breed: 4.3, hoog: 2.2 } as const;
/** De slagbomen: waar ze draaien en welke kant ze op vallen. */
export const BOMEN: { u: number; z: number; kant: 1 | -1 }[] = [{ u: -27.3, z: 5.1, kant: -1 }, { u: -27.3, z: -5.1, kant: 1 }, { u: 26.6, z: 5.1, kant: -1 }, { u: 26.6, z: -5.1, kant: 1 }];
export const BOOM = 4.9;

const STAAL: Kleur = [120, 137, 121], DONKER: Kleur = [86, 97, 88], ASFALT: Kleur = [92, 92, 96], FIETS: Kleur = [146, 84, 70], TEGEL: Kleur = [150, 148, 142], LIJN: Kleur = [232, 232, 226], BETON: Kleur = [190, 186, 174], VUIL: Kleur = [122, 122, 106], KLEI: Kleur = [178, 142, 92], KAP: Kleur = [168, 166, 158], BLAUW: Kleur = [148, 190, 214], HOUT: Kleur = [58, 54, 50], WIT: Kleur = [238, 238, 232], ROOD: Kleur = [196, 34, 36], KOPER: Kleur = [122, 178, 158], GROEN: Kleur = [40, 92, 70], RAND: Kleur = [134, 146, 134], GEEL: Kleur = [240, 188, 40], ZWART: Kleur = [30, 32, 34];
const staaf = (k: Bouwer, p: P, q: P, d: number, n = 4) => k.staaf(p, q, d, n);
const top = (k: Bouwer, u0: number, u1: number, z0: number, z1: number, h = 0) => k.vlak([u0, h, z1], [u1, h, z1], [u1, h, z0], [u0, h, z0]);

/** De banen op het dek, van noord naar zuid. */
const BANEN: [number, number, Kleur, number][] = [[-7.8, -6, TEGEL, WEG], [-6, -4.45, DONKER, MAT.mat], [-4.45, -3.1, FIETS, WEG], [-3.1, -2.98, LIJN, WEG], [-2.98, 2.98, ASFALT, WEG], [2.98, 3.1, LIJN, WEG], [3.1, 4.45, FIETS, WEG], [4.45, 6, DONKER, MAT.mat], [6, 7.8, TEGEL, WEG]];
/** De stoep op het beweegbare dek loopt buiten het vakwerk langs en zwaait bij de torens naar buiten: binnenkant en buitenkant. */
const BOCHT = [-13.45, -9, -7, 7, 9, 13.45], stoep = (u: number) => { const a = Math.max(0, Math.min(1, (Math.abs(u) - 7) / 6.45)); return [5 + a * 0.95, 6.93 + a * 0.87]; };
function wegdek(k: Bouwer, los: Bouwer, u0: number, u1: number, val = false) {
  for (const [a, b, kleur, mat] of val ? BANEN.slice(2, 7) : BANEN) { k.verf(kleur, mat); top(k, u0, u1, a, b); }
  los.verf(LIJN, WEG); for (let u = u0 + 0.8; u < u1 - 1; u += 3) top(los, u, Math.min(u1, u + 1.2), -0.06, 0.06, 0.012);
}
/** Een hek met liggende buizen, zoals op de hele brug. */
export function leuning(k: Bouwer, p: P, q: P, buizen = [0.28, 0.5, 0.72, 0.94, 1.16], stap = 1.9, kleur = STAAL) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.max(1, Math.round(l / stap)), op = (t: number, h: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + h, p[2] + (q[2] - p[2]) * t];
  k.verf(kleur, MAT.mat); for (const h of buizen) staaf(k, op(0, h), op(1, h), h === buizen[buizen.length - 1] ? 0.04 : 0.024, 3); for (let i = 0; i <= n; i++) staaf(k, op(i / n, 0), op(i / n, buizen[buizen.length - 1]), 0.035, 4);
}

// ---- de torens
const buiten = (h: number) => TOREN.voet + ((TOREN.kop - TOREN.voet) * h) / TOREN.top;
const LAGEN = [0, 7.3, 14.2, 20.5, 26.3, 31.6, 36.4, TOREN.top];
function toren(k: Bouwer, los: Bouwer, e: 1 | -1) {
  const { in: A, zij: Z, top: T } = TOREN; k.verf(STAAL, HEFSTAAL);
  for (const f of [-1, 1]) {
    const z = f * Z, plaat = (u: number, h: number, b: number, d: number) => { const s = z + f * 0.19; if (f > 0) k.vlak([u - b, h - d, s], [u + b, h - d, s], [u + b, h + d, s], [u - b, h + d, s]); else k.vlak([u + b, h - d, s], [u - b, h - d, s], [u - b, h + d, s], [u + b, h + d, s]); };
    staaf(k, [e * A, -0.6, z], [e * A, T, z], 0.25); staaf(k, [e * buiten(-0.6), -0.6, z], [e * buiten(T), T, z], 0.25);
    LAGEN.forEach((h, i) => { // liggers, en schoren die allemaal van de binnenste poot naar buiten omhoog lopen
      const u = buiten(h); if (i) { staaf(k, [e * A, h, z], [e * u, h, z], i === LAGEN.length - 1 ? 0.24 : 0.15); for (const x of [A, u]) plaat(e * x, h, 0.46, 0.5); }
      if (i < LAGEN.length - 1) { const h1 = LAGEN[i + 1], u1 = buiten(h1); staaf(k, [e * A, h + (i ? 0 : 0.4), z], [e * u1, h1, z], 0.14); if (i < 3) { const m = (A + u1) / 2, mh = (h + h1) / 2; staaf(k, [e * m, mh, z], [e * buiten(h + (h1 - h) * 0.42), h + (h1 - h) * 0.42, z], 0.085); staaf(k, [e * m, mh, z], [e * A, h + (h1 - h) * 0.62, z], 0.085); } }
    });
    k.verf(BETON, MAT.pleister).blok(e * TOREN.voet - 0.7, -0.6, z - 0.6, e * TOREN.voet + 0.7, 0.16, z + 0.6, 'o').verf(STAAL, HEFSTAAL);
  }
  // dwars over de weg: een portaal, en daarboven kruisen
  for (const u of [() => A, buiten]) {
    staaf(k, [e * u(6.2), 6.2, -Z], [e * u(6.2), 6.2, Z], 0.17); for (const f of [-1, 1]) staaf(k, [e * u(4.4), 4.4, f * Z], [e * u(6.2), 6.2, f * (Z - 1.8)], 0.12);
    for (let i = 0; i < 6; i++) staaf(k, [e * u(i % 2 ? 7.3 : 6.2), i % 2 ? 7.3 : 6.2, -Z + (i * Z) / 3], [e * u(i % 2 ? 6.2 : 7.3), i % 2 ? 6.2 : 7.3, -Z + ((i + 1) * Z) / 3], 0.07);
    for (let i = 1; i < LAGEN.length; i++) { const h = LAGEN[i]; staaf(k, [e * u(h), h, -Z], [e * u(h), h, Z], i === LAGEN.length - 1 ? 0.24 : 0.14); if (i > 1) for (const f of [-1, 1]) staaf(k, [e * u(LAGEN[i - 1]), LAGEN[i - 1], f * Z], [e * u(h), h, -f * Z], 0.085); }
  }
  // bovenin een loopbrug rondom, met een hek
  const H = 36.6, a = Math.min(e * (A - 1.25), e * (buiten(H) + 1.7)), b = Math.max(e * (A - 1.25), e * (buiten(H) + 1.7)), Q = Z + 1.6, i0 = Math.min(e * (A - 0.25), e * (buiten(H) + 0.4)), i1 = Math.max(e * (A - 0.25), e * (buiten(H) + 0.4));
  k.verf(DONKER, HEFSTAAL).blok(a, H, -Q, b, H + 0.14, -Z - 0.25).blok(a, H, Z + 0.25, b, H + 0.14, Q).blok(a, H, -Z - 0.25, i0, H + 0.14, Z + 0.25, 'va').blok(i1, H, -Z - 0.25, b, H + 0.14, Z + 0.25, 'va');
  for (const [p, q] of [[[a, H, -Q], [b, H, -Q]], [[b, H, -Q], [b, H, Q]], [[b, H, Q], [a, H, Q]], [[a, H, Q], [a, H, -Q]]] as [P, P][]) leuning(los, p, q, [0.55, 1.1], 1.9);
  // de kabelschijven, met een balk eronder
  k.verf(STAAL, HEFSTAAL); for (const f of [-1, 1]) { k.blok(Math.min(e * (A - 0.7), e * (TOREN.kop + 0.3)), T, f * (Z - 0.8) - 0.55, Math.max(e * (A - 0.7), e * (TOREN.kop + 0.3)), T + 0.55, f * (Z - 0.8) + 0.55, 'o'); schijf(k, e * 14.62, T + 1.55, f * (Z - 0.8), 1.28, 0.42); }
  // de ladder in zijn kooi, aan de landkant van de zuidelijke poot
  const L = (h: number, du: number, dz: number): P => [e * (buiten(h) + 0.42 + du), h, Z + dz]; los.verf(STAAL, HEFSTAAL); for (const d of [-0.24, 0.24]) staaf(los, L(0.2, 0, d), L(H, 0, d), 0.03, 3); for (let h = 0.6; h < H; h += 0.9) staaf(los, L(h, 0, -0.24), L(h, 0, 0.24), 0.02, 3);
  const kooi: [number, number][] = [[0, -0.36], [0.5, -0.36], [0.76, 0], [0.5, 0.36], [0, 0.36]]; for (let h = 2.6; h < H; h += 1.7) for (let i = 0; i < 4; i++) staaf(los, L(h, ...kooi[i]), L(h, ...kooi[i + 1]), 0.02, 3); for (const p of kooi.slice(1, 4)) staaf(los, L(2.6, ...p), L(H, ...p), 0.018, 3);
  // schijnwerpers aan de voet: 's avonds kleuren ze de torens blauw
  for (const f of [-1, 1]) for (const u of [A + 0.8, TOREN.voet - 1.6]) los.verf(ZWART).blok(e * u - 0.24, 0.12, f * (Z + 0.55) - 0.2, e * u + 0.24, 0.5, f * (Z + 0.55) + 0.2, 'o').verf([60, 84, 128], MAT.glans).vlak([e * u - 0.18, 0.505, f * (Z + 0.55) + 0.14], [e * u + 0.18, 0.505, f * (Z + 0.55) + 0.14], [e * u + 0.18, 0.505, f * (Z + 0.55) - 0.14], [e * u - 0.18, 0.505, f * (Z + 0.55) - 0.14]);
}
/** Een kabelschijf die rechtop staat, met de as dwars op de weg. */
function schijf(k: Bouwer, u: number, h: number, z: number, r: number, d: number, n = 18) {
  const p = (i: number, s: number, m: number): P => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * r * m, h + Math.sin(a) * r * m, z + (s * d) / 2]; };
  for (let i = 0; i < n; i++) { k.verf(STAAL, HEFSTAAL).vlak(p(i, 1, 1), p(i, -1, 1), p(i + 1, -1, 1), p(i + 1, 1, 1)); for (const s of [1, -1]) { const [a, b] = s > 0 ? [i, i + 1] : [i + 1, i]; k.vlak(p(a, s, 0.8), p(a, s, 1), p(b, s, 1), p(b, s, 0.8)).verf(DONKER, HEFSTAAL).drie([u, h, z + (s * d) / 3], p(a, s * 0.6, 0.8), p(b, s * 0.6, 0.8)).verf(STAAL, HEFSTAAL); } }
  k.verf(ZWART).blok(u - 0.2, h - 0.2, z - d, u + 0.2, h + 0.2, z + d, '');
}

// ---- wat beweegt
/** Het brugdek met zijn twee vakwerken: zes vakken, met schuine eindstijlen, en de stoepen aan de buitenkant. */
export function bouwVal(k: Bouwer) {
  const { lang: L, vak: V } = VAL; wegdek(k, k, -L, L, true);
  k.verf(DONKER, HEFSTAAL).blok(-L, -0.5, -6.9, L, -0.02, 6.9, 'b'); for (let i = 0; i <= 6; i++) { const u = -L + 0.3 + (i * (2 * L - 0.6)) / 6; k.blok(u - 0.14, VAL.onder, -6.7, u + 0.14, -0.5, 6.7, 'b'); } for (const z of [-3.1, -1.05, 1.05, 3.1]) k.blok(-L, -0.78, z - 0.1, L, -0.5, z + 0.1, 'brl');
  for (const e of [-1, 1]) for (let i = 0; i < 8; i++) { k.verf(i % 2 ? GEEL : ZWART, WEG); top(k, e * (L - 0.16) - 0.1, e * (L - 0.16) + 0.1, -4.45 + i * 1.1125, -4.45 + (i + 1) * 1.1125, 0.012); } // de naad
  for (const f of [-1, 1]) {
    for (let i = 0; i < 5; i++) { // de stoep, met zijn randbalk en hek
      const u0 = BOCHT[i], u1 = BOCHT[i + 1], [a0, b0] = stoep(u0), [a1, b1] = stoep(u1), q = (h: number, ...p: [number, number][]) => k.vlak(...((f > 0 ? p : [...p].reverse()).map(([u, z]) => [u, h, f * z]) as P[]));
      k.verf(TEGEL, WEG); q(0, [u0, b0], [u1, b1], [u1, a1], [u0, a0]); k.verf(DONKER, HEFSTAAL); q(-0.012, [u0, a0], [u1, a1], [u1, 4.45], [u0, 4.45]); q(-0.36, [u0, 6.8], [u1, 6.8], [u1, b1], [u0, b0]);
      k.verf(RAND, HEFSTAAL); const rand: P[] = [[u0, -0.36, f * b0], [u1, -0.36, f * b1], [u1, 0.05, f * b1], [u0, 0.05, f * b0]]; k.vlak(...(f > 0 ? rand : rand.reverse())); leuning(k, [u0 + (i ? 0 : 0.08), 0, f * (b0 - 0.07)], [u1 - (i === 4 ? 0.08 : 0), 0, f * (b1 - 0.07)]); if (i !== 2) leuning(k, [u0 + (i ? 0 : 0.08), 0, f * (a0 + 0.03)], [u1 - (i === 4 ? 0.08 : 0), 0, f * (a1 + 0.03)], [0.55, 1.05], 2.2);
    }
    const z = f * 4.74, stap = 4.45, x = (i: number) => (i - 2) * stap, U = 2 * stap; k.verf(STAAL, HEFSTAAL);
    k.blok(-L, -0.62, z - 0.17, L, 0.16, z + 0.17); k.blok(-U, V - 0.17, z - 0.17, U, V + 0.17, z + 0.17); // onderrand en bovenrand
    for (const e of [-1, 1]) { staaf(k, [e * (L - 0.1), 0, z], [e * U, V, z], 0.21); staaf(k, [e * (L - 0.1), -0.5, z], [e * (L - 0.1), 1.7, z], 0.2); }
    for (let i = 0; i <= 4; i++) { staaf(k, [x(i), 0, z], [x(i), V, z], 0.11); if (i < 4) staaf(k, [x(i), i % 2 ? 0 : V, z], [x(i + 1), i % 2 ? V : 0, z], 0.15); for (const h of i % 2 ? [0.16] : [V]) { const s = z + f * 0.185, b = i % 2 ? 0.62 : 0.55, d = h ? -f : f, q: P[] = [[x(i) - b, V === h ? V - 0.17 : 0.1, s], [x(i) + b, V === h ? V - 0.17 : 0.1, s], [x(i) + b * 0.45, V === h ? V - 0.72 : 0.66, s], [x(i) - b * 0.45, V === h ? V - 0.72 : 0.66, s]]; k.vlak(...((V === h) === (d < 0 === f > 0) ? [...q].reverse() : q)); } }
    // onder de rand hangt aan drie beugels een lange stootbalk voor de scheepvaart
    k.verf([150, 160, 138], HEFSTAAL).blok(-9, -1.62, f * 7.12 - 0.15, 9, -1.3, f * 7.12 + 0.15); for (const u of [-8.2, 0, 8.2]) { staaf(k, [u - 0.22, -1.4, f * 7.12], [u, -0.3, f * 6.9], 0.06); staaf(k, [u + 0.22, -1.4, f * 7.12], [u, -0.3, f * 6.9], 0.06); }
    const [, b] = stoep(0); k.zet(0, 0, f * b, f > 0 ? 0 : Math.PI).verf(WIT).blok(-3.6, 0.3, -0.02, 3.6, 1.02, 0.05); k.verf([58, 66, 82]); tekst(k, 'HEFBRUG WADDINXVEEN', 0, 0.5, 0.06, 0.32, 0.28, 0.045); k.zet();
  }
}
/** Een contragewicht: beton in een stalen frame, met zijn midden op nul. */
export function bouwContra(k: Bouwer) {
  const { dik: d, breed: b, hoog: h } = CONTRA; k.verf([150, 148, 138], MAT.pleister).blok(-d, -h, -b, d, h, b); k.verf(STAAL, HEFSTAAL); for (const y of [-h, 0, h]) k.blok(-d - 0.07, y - 0.12, -b - 0.07, d + 0.07, y + 0.12, b + 0.07); for (const z of [-b, -b / 3, b / 3, b]) k.blok(-d - 0.07, -h, z - 0.1, d + 0.07, h, z + 0.1, 'bo'); for (const f of [-1, 1]) staaf(k, [0, h, f * (TOREN.zij - 0.8)], [0, h + 0.7, f * (TOREN.zij - 0.8)], 0.1);
}
/** Eén slagboom, met zijn draaipunt in de oorsprong en de boom langs +z. */
export function bouwBoom(k: Bouwer) { for (let i = 0; i < 8; i++) k.verf(i % 2 ? ROOD : WIT, MAT.glans).blok(-0.05, -0.07, 0.1 + (i * BOOM) / 8, 0.05, 0.07, 0.1 + ((i + 1) * BOOM) / 8, i === 7 ? '' : 'v'); k.verf(ZWART).blok(-0.16, -0.22, -0.75, 0.16, 0.22, -0.1); k.verf([255, 40, 26], MAT.lamp).blok(-0.07, 0.07, BOOM - 0.1, 0.07, 0.2, BOOM + 0.04, 'o'); }

// ---- het vaste deel
const kaart = ([x, y]: [number, number], h: number): P => [x, h, -y];
/** Een muur langs een lijn op de kaart, van de straat tot boven de helling, met een kap en een buis erop. `kant` 1: de buitenkant ligt rechts van de looprichting. */
export function keermuur(k: Bouwer, los: Bouwer, lijn: [x: number, y: number, h: number][], kant: 1 | -1, kleur: Kleur, { op = 0.62, dik = 0.34, voet = 0 } = {}) {
  k.zet(); los.zet();
  for (let i = 0; i < lijn.length - 1; i++) {
    const [ax, ay, ah] = lijn[i], [bx, by, bh] = lijn[i + 1], l = Math.hypot(bx - ax, by - ay); if (l < 0.05) continue; const nx = ((by - ay) / l) * kant, ny = (-(bx - ax) / l) * kant, A = (d: number, h: number): P => [ax + nx * d, h, -(ay + ny * d)], B = (d: number, h: number): P => [bx + nx * d, h, -(by + ny * d)], q = (p0: P, p1: P, p2: P, p3: P) => (kant > 0 ? k.vlak(p0, p1, p2, p3) : k.vlak(p1, p0, p3, p2));
    k.verf(kleur, MAT.baksteen); q(A(0, voet), B(0, voet), B(0, bh + op), A(0, ah + op)); q(B(-dik, bh - 0.02), A(-dik, ah - 0.02), A(-dik, ah + op), B(-dik, bh + op));
    k.verf(KAP, MAT.steen); q(A(0.05, ah + op), B(0.05, bh + op), B(0.05, bh + op + 0.12), A(0.05, ah + op + 0.12)); q(A(0.05, ah + op + 0.12), B(0.05, bh + op + 0.12), B(-dik - 0.05, bh + op + 0.12), A(-dik - 0.05, ah + op + 0.12)); q(B(-dik - 0.05, bh + op), A(-dik - 0.05, ah + op), A(-dik - 0.05, ah + op + 0.12), B(-dik - 0.05, bh + op + 0.12));
    los.verf(STAAL, MAT.mat); const m = -dik / 2, n = Math.max(1, Math.round(l / 2.4)); los.staaf(A(m, ah + op + 0.52), B(m, bh + op + 0.52), 0.035, 4); for (let j = 0; j < n; j++) { const t = j / n, p = (h: number): P => [ax + nx * m + (bx - ax) * t, ah + (bh - ah) * t + op + h, -(ay + ny * m + (by - ay) * t)]; los.staaf(p(0.1), p(0.52), 0.025, 3); }
  }
}

export function hefbrug(k: Bouwer, los: Bouwer) {
  const zet = () => { k.zet(BRUG.x, HOOG, -BRUG.y, BRUG.hoek); los.zet(BRUG.x, HOOG, -BRUG.y, BRUG.hoek); }, L = VAL.lang + 0.06, B = VAL.breed, straat = -HOOG; zet();
  toren(k, los, -1); toren(k, los, 1);
  wegdek(k, los, -25.9, -L); wegdek(k, los, L, 25.3);
  // het westelijke landhoofd staat aan de kade; de muur langs de onderdoorgang is van blauw geglazuurde steen
  const N = -8, MUUR = -27.3, KADE = -16.3, wand = (z: number) => -34.63 - 0.0791 * z, vlak = (kleur: Kleur, mat: number, ...p: P[]) => k.verf(kleur, mat).vlak(...p);
  k.verf(BETON, MAT.pleister).blok(KADE, -4.9, N + 0.1, -L - 0.1, -0.02, B - 0.1, 'blo').blok(L + 0.1, -4.9, -B + 0.1, 25.3, -0.02, B - 0.1, 'bo'); k.verf(VUIL, MAT.steen).blok(KADE, -4.9, N + 0.08, -L - 0.08, -4.05, B - 0.08, 'bol').blok(L + 0.08, -4.9, -B + 0.08, 18.6, -4.05, B - 0.08, 'bor');
  vlak(BLAUW, GLAZUUR, [MUUR, straat, N], [MUUR, straat, B], [MUUR, -0.6, B], [MUUR, -0.6, N]); vlak(BLAUW, GLAZUUR, [MUUR, straat, B], [KADE, straat, B], [KADE, -0.1, B], [MUUR, -0.1, B]); vlak(BLAUW, GLAZUUR, [KADE, straat, N], [MUUR, straat, N], [MUUR, -0.1, N], [KADE, -0.1, N]); vlak(BLAUW, GLAZUUR, [wand(B), straat, B], [wand(N), straat, N], [wand(N), -0.6, N], [wand(B), -0.6, B]);
  for (const [a, b, z, f] of [[MUUR, KADE, B, 1], [MUUR, KADE, N, -1]] as const) k.verf([120, 122, 120], MAT.steen).blok(a - 0.04, straat, f > 0 ? z : z - 0.05, b, straat + 0.42, f > 0 ? z + 0.05 : z, 'o');
  // het viaduct over de straat langs de kade: een betonnen plafond op balken, met lampen eronder
  k.verf(BETON, MAT.pleister).vlak([wand(B), -0.62, B], [wand(N), -0.62, N], [MUUR, -0.62, N], [MUUR, -0.62, B]); for (let i = 0; i < 6; i++) { const z = N + 0.9 + (i * (B - N - 1.8)) / 5; k.verf([176, 172, 160], MAT.pleister).blok(wand(z), -0.88, z - 0.17, MUUR, -0.62, z + 0.17, 'brl'); }
  for (const s of [0, 1]) for (let i = 0; i < 4; i++) { const z = N + 1.4 + (i * (B - N - 2.8)) / 3, u = s ? MUUR - 0.32 : wand(z) + 0.32; k.verf([182, 178, 166], MAT.pleister).ring(u, z, 0.24, 0.24, straat, -0.62, 10, 0.5, true).verf(i % 3 ? [150, 148, 140] : GEEL).ring(u, z, 0.25, 0.25, straat, straat + 0.85, 10); }
  vlak([92, 90, 92], WEG, [wand(B), straat + 0.014, B + 0.5], [MUUR, straat + 0.014, B + 0.5], [MUUR, straat + 0.014, N - 0.5], [wand(N), straat + 0.014, N - 0.5]);
  for (const z of [-5.6, -1.9, 1.8, 5.5]) k.verf([255, 244, 214], MAT.lamp).blok(-31.2, -0.72, z - 0.7, -31, -0.62, z + 0.7, 'b');
  // de randen van het viaduct, met een geelzwarte balk die waarschuwt hoe laag het is
  for (const [z, f] of [[B, 1], [N, -1]] as const) { const w = wand(z); k.verf(BETON, MAT.pleister).blok(w - (f > 0 ? 1.4 : 0), -0.98, f > 0 ? z : z - 0.16, KADE, 0.06, f > 0 ? z + 0.16 : z); for (let i = 0; i < 14; i++) { const a = w + 0.2 + i * 0.52, s = z + f * 0.175, q: P[] = [[a, -0.96, s], [a + 0.52, -0.96, s], [a + 0.52, -0.7, s], [a, -0.7, s]]; vlak(i % 2 ? ZWART : GEEL, MAT.mat, ...(f > 0 ? q : q.reverse())); } }
  // de stoep langs de zuidkant ligt buiten het muurtje en loopt door tot de betonnen trap; aan de noordkant ligt een smalle strook
  const zuid = 5.55, eind = -36.6, voet = -41.5; k.verf(TEGEL, WEG); top(k, eind, -25.9, zuid, B); k.vlak([wand(N), 0, -6.2], [-25.9, 0, -5.9], [-25.9, 0, N], [wand(N), 0, N]);
  k.verf(KLEI, MAT.baksteen).blok(-35.4, -0.1, 5.24, -25.9, 0.62, 5.54, 'o').verf(KAP, MAT.steen).blok(-35.4, 0.62, 5.19, -25.86, 0.74, 5.59, 'o'); los.verf(STAAL).staaf([-35.4, 1.14, 5.39], [-25.9, 1.14, 5.39], 0.035, 4); for (let i = 0; i < 5; i++) los.staaf([-34.6 + i * 2.1, 0.7, 5.39], [-34.6 + i * 2.1, 1.14, 5.39], 0.025, 3);
  leuning(k, [eind, 0, B - 0.08], [-L - 0.05, 0, B - 0.08]); leuning(k, [L + 0.05, 0, B - 0.08], [18.7, 0, B - 0.08]); leuning(k, [wand(N), 0, N + 0.08], [-L - 0.05, 0, N + 0.08]); leuning(k, [L + 0.05, 0, -B + 0.08], [19.9, 0, -B + 0.08]);
  k.verf(KLEI, MAT.baksteen).blok(eind, straat, zuid, wand(B), -0.01, B - 0.02, 'baro'); const treden = 19; for (let i = 0; i < treden; i++) { const u = eind - ((i + 1) * (eind - voet)) / treden, h = straat + ((treden - 1 - i) * HOOG) / treden; k.verf([186, 184, 174], MAT.steen).blok(u, h - 0.2, zuid + 0.2, u + (eind - voet) / treden, h, B - 0.1, 'oar'); }
  for (const z of [zuid + 0.05, B]) { for (const s of [-1, 1]) { const q: P[] = [[voet, straat, z + s * 0.14], [eind, straat, z + s * 0.14], [eind, 0, z + s * 0.14], [voet, straat + 0.1, z + s * 0.14]]; vlak(KLEI, MAT.baksteen, ...(s > 0 ? q : q.reverse())); } vlak(KAP, MAT.steen, [voet, straat + 0.1, z + 0.14], [eind, 0, z + 0.14], [eind, 0, z - 0.14], [voet, straat + 0.1, z - 0.14]); }
  for (const z of [zuid + 0.05, B - 0.08]) leuning(k, [voet, straat + 0.1, z], [eind, 0, z], [0.5, 0.95], 1.7);
  // gele borden met de doorvaarthoogte, op de pijler en op het huisje
  const bord = (u: number, h: number, z: number, f: 1 | -1) => { const s = z + f * 0.12; k.verf(ZWART).blok(u - 0.75, h, Math.min(z, s), u + 0.75, h + 0.8, Math.max(z, s)); los.zet(BRUG.x, HOOG, -BRUG.y, BRUG.hoek); const [x, y] = vanBrug(u, s + f * 0.01); los.zet(x, HOOG, -y, BRUG.hoek + (f > 0 ? 0 : Math.PI)).verf(GEEL, MAT.lamp); tekst(los, '2.5', 0.1, h + 0.2, 0.012, 0.42, 0.32, 0.07); los.drie([-0.5, h + 0.3, 0.012], [-0.28, h + 0.52, 0.012], [-0.5, h + 0.74, 0.012]); zet(); }; bord(-15.2, -1.65, B - 0.1, 1); bord(-15.2, -1.65, N + 0.1, -1); bord(15.6, -1.65, -B + 0.1, -1);
  huisje(k, los, zet); zet();
  // de palen van de slagbomen, met waarschuwingslichten, en zwartwitte paaltjes langs het fietspad
  for (const { u, z, kant } of BOMEN) { k.verf([212, 212, 206], MAT.glans).blok(u - 0.22, 0, z - 0.2 * kant - 0.2, u + 0.22, 1.12, z - 0.2 * kant + 0.2, 'o'); const p = z - kant * 1.05; k.verf(ZWART).staaf([u, 0, p], [u, 2.9, p], 0.055, 6).blok(u - 0.09, 2.25, p - 0.42, u + 0.09, 2.65, p + 0.42); for (let i = 0; i < 4; i++) k.verf(i % 2 ? ZWART : WIT).ring(u, p, 0.062, 0.062, 0.3 + i * 0.35, 0.65 + i * 0.35, 6); }
  for (const u of [-25.6, 25.2]) for (const z of [-2.98, 2.98]) for (let i = 0; i < 4; i++) k.verf(i % 2 ? WIT : ZWART).ring(u, z + Math.sign(z) * 0.18, 0.085, 0.085, i * 0.26, (i + 1) * 0.26, 7).schijf(u, 1.04, z + Math.sign(z) * 0.18, 0.085, 7);
  { const a = vanBrug(23.6, 12.8), b = vanBrug(20.1, 15.3), n = 13, l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]), h0 = opHelling(...a) + 0.1; k.zet(a[0], 0, -a[1], w); los.zet(a[0], 0, -a[1], w); for (let i = 0; i < n; i++) { const h = h0 * (1 - (i + 0.6) / n); k.verf([190, 182, 158], MAT.steen).blok((i * l) / n, h - 0.5, -0.62, ((i + 1) * l) / n, h + 0.03, 0.62, 'o'); } for (const z of [-0.7, 0.7]) leuning(los, [-0.2, h0, z], [l, 0.05, z], [0.5, 0.95], 1.4); zet(); }
  remmingwerk(k, zet);
  // de muren van de oprit: gele klinker, een grijze band en een stalen buis
  const w = hellingen.west.slice(0, 17), zuidkant = w.map(r => [r[2], r[3], r[4]] as [number, number, number]), noordkant = w.map(r => [r[0], r[1], r[4]] as [number, number, number]).reverse(); keermuur(k, los, zuidkant, 1, KLEI); keermuur(k, los, noordkant, 1, KLEI);
  oostoprit(k, los); vangrail(k, [[237.3, 215], [233.6, 185]]); vangrail(k, [[221.8, 149.5], [217.3, 130.5]]);
  kadehek(k, [[176.6, 45], [178.4, 76.6], [178.8, 108.3], [180.3, 147.6], [181.1, 157]], 1); kadehek(k, [[184.4, 180.4], [193.9, 224], [201.1, 253.5], [202.7, 273.1], [200.2, 300.5], [198.1, 316.8]], 1);
}

/** Het achtkantige brugwachtershuisje van beton, met een band van ramen en een koepel van koper. De brug wordt sinds 2012 op afstand bediend. */
function huisje(k: Bouwer, los: Bouwer, zet: () => void) {
  const u = 15.9, z = 10.6, n = 8, r = 2.6, punt = (i: number, s: number, h: number): P => { const a = ((i + 0.5) / n) * Math.PI * 2; return [u + Math.cos(a) * s, h, z + Math.sin(a) * s]; }; zet();
  const band = (r0: number, r1: number, h0: number, h1: number, kleur: Kleur, mat: number, b: Bouwer = k) => { b.verf(kleur, mat); for (let i = 0; i < n; i++) b.vlak(punt(i + 1, r0, h0), punt(i, r0, h0), punt(i, r1, h1), punt(i + 1, r1, h1)); };
  k.verf([166, 164, 154], MAT.pleister).blok(u - 2.7, -4.9, z - 2.7, u + 2.7, -1.05, z + 3.1, 'o').verf(VUIL, MAT.steen).blok(u - 2.73, -4.9, z - 2.73, u + 2.73, -4.1, z + 3.13, 'ob'); band(2.72, 2.72, -1.05, -0.2, [186, 182, 168], MAT.pleister); band(2.72, r, -0.2, -0.05, [186, 182, 168], MAT.pleister);
  band(r, r, -0.05, 1.15, [206, 194, 162], MAT.pleister); band(r + 0.1, r + 0.1, 1.15, 1.3, [214, 206, 184], MAT.steen); band(r + 0.1, r - 0.05, 1.3, 1.3, [214, 206, 184], MAT.steen); band(r - 0.06, r - 0.06, 1.3, 2.62, [150, 170, 172], MAT.ruit); band(r + 0.04, r + 0.04, 2.6, 2.86, [206, 194, 162], MAT.pleister);
  k.verf(GROEN); for (let i = 0; i < n; i++) { const a = punt(i, r - 0.02, 0), b = punt(i + 1, r - 0.02, 0), op = (t: number, h: number): P => [a[0] + (b[0] - a[0]) * t, h, a[2] + (b[2] - a[2]) * t]; for (const t of [0, 1 / 3, 2 / 3]) staaf(k, op(t, 1.3), op(t, 2.62), t ? 0.045 : 0.085); for (const h of [1.34, 2.05, 2.58]) staaf(k, op(0, h), op(1, h), 0.04); }
  // de koepel met zijn ribben, en een goot die ver oversteekt
  const m = 16, kap = (i: number, j: number): P => { const a = (i / m) * Math.PI * 2, t = (j / 5) * (Math.PI / 2); return [u + Math.cos(a) * 2.95 * Math.cos(t), 2.98 + 1.75 * Math.sin(t), z + Math.sin(a) * 2.95 * Math.cos(t)]; };
  k.verf(KOPER, MAT.lood === 10 ? MAT.steen : MAT.steen); for (let j = 0; j < 5; j++) for (let i = 0; i < m; i++) if (j < 4) k.vlak(kap(i + 1, j), kap(i, j), kap(i, j + 1), kap(i + 1, j + 1)); else k.drie(kap(i + 1, 4), kap(i, 4), kap(i, 5));
  k.verf([98, 152, 134]); for (let i = 0; i < m; i += 2) for (let j = 0; j < 5; j++) staaf(k, kap(i, j), kap(i, j + 1), 0.035, 3); k.verf([112, 164, 146]).ring(u, z, 2.95, 3.05, 2.86, 2.98, m, 0).ring(u, z, 2.6, 2.95, 2.8, 2.86, m, 0).ring(u, z, 0.16, 0.05, 4.7, 5.35, 6); k.verf([60, 62, 64]).staaf([u + 1.1, 4.2, z], [u + 1.1, 6.6, z], 0.03, 4).staaf([u + 0.7, 6.1, z], [u + 1.5, 6.1, z], 0.02, 3);
  // deur, loopbrugje naar het dek, en een stalen bordes boven het water
  k.verf(GROEN).blok(u - 0.45, -0.05, z - r * 0.93 - 0.05, u + 0.45, 1.98 - 0.86, z - r * 0.93 + 0.1).verf(DONKER, HEFSTAAL).blok(u - 0.8, -0.12, VAL.breed - 0.1, u + 0.8, -0.03, z - 2.2); for (const s of [-0.8, 0.8]) leuning(los, [u + s, -0.03, VAL.breed], [u + s, -0.03, z - 2.3], [0.55, 1.05], 1.2);
  k.verf(DONKER, HEFSTAAL).blok(u - 3.6, -2.1, z + 2.9, u + 2.7, -2, z + 4.1).blok(u - 3.8, -2.1, z - 1.6, u - 2.7, -2, z + 4.1); for (const [p, q] of [[[u - 3.75, -2, z - 1.6], [u - 3.75, -2, z + 4.05]], [[u - 3.75, -2, z + 4.05], [u + 2.6, -2, z + 4.05]]] as [P, P][]) leuning(los, p, q, [0.55, 1.05], 1.5); for (const [a, b] of [[-3.6, 4], [-0.6, 4], [2.4, 4]]) k.verf(DONKER, HEFSTAAL).staaf([u + a, -4.9, z + b], [u + a, -2.1, z + b], 0.08, 5);
  k.verf(ZWART).blok(u - 1.9, -1.02, z + 3.1, u - 0.4, -0.22, z + 3.2); const [x, y] = vanBrug(u - 1.15, z + 3.22); los.zet(x, HOOG, -y, BRUG.hoek).verf(GEEL, MAT.lamp); tekst(los, '2.5', 0.1, -0.82, 0.012, 0.42, 0.32, 0.07); los.drie([-0.5, -0.72, 0.012], [-0.28, -0.5, 0.012], [-0.5, -0.28, 0.012]); zet();
}

/** Houten palen met witte koppen die schepen naar de opening leiden. */
function remmingwerk(k: Bouwer, zet: () => void) {
  const rij = (a: [number, number], b: [number, number], stap = 1.25) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / stap), p = (t: number, h: number): P => kaart([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], h); k.zet().verf(HOUT, MAT.steen); for (const h of [-0.75, 0.05]) k.staaf(p(0, h), p(1, h), 0.13, 4); for (let i = 0; i <= n; i++) { const [x, , z] = p(i / n, 0); k.verf(HOUT, MAT.steen).blok(x - 0.17, -1.7, z - 0.17, x + 0.17, 0.72, z + 0.17, 'bo').verf(WIT).blok(x - 0.18, 0.72, z - 0.18, x + 0.18, 1.12, z + 0.18, 'o'); } };
  rij([184.7, 163.9], [181.9, 150.4]); rij([209.6, 155.4], [209.3, 143.6]); rij([187.6, 180.2], [189.6, 193.4]); rij([216.3, 176.2], [219.2, 188.6]);
  for (const [x, y] of [[202.6, 246], [203.4, 247.4], [205.2, 258.6], [205.7, 260.2], [181.6, 96], [181.4, 94.4], [205.4, 92.6], [205.2, 91]]) k.verf([40, 40, 42]).ring(x, -y, 0.24, 0.22, -1.7, 1.75, 9, 0.5, true).verf(WIT).ring(x, -y, 0.25, 0.25, 1.75, 2.05, 9).schijf(x, 2.05, -y, 0.25, 9);
  zet();
}

/** De oprit van de Brugweg: gele muurtjes, een betonnen trap aan elke kant en een tunneltje voor wie loopt of fietst. */
export const TUNNEL = { x: 267.55, breed: 2.7, hoog: 2.25, van: 158.6, tot: 169.9 } as const;
function oostoprit(k: Bouwer, los: Bouwer) {
  const { x: tx, breed: tb, hoog: th } = TUNNEL, o = hellingen.oost, stuk = (r: number[], s: number[], x: number, i: number): [number, number, number] => { const t = (x - r[i]) / (s[i] - r[i]); return [x, r[i + 1] + (s[i + 1] - r[i + 1]) * t, r[4] + (s[4] - r[4]) * t]; }, x0 = tx - tb / 2 - 0.2, x1 = tx + tb / 2 + 0.2;
  for (const [i, kant] of [[0, 1], [2, -1]] as const) { // zuid en noord, elk onderbroken door de tunnel
    const lijn = o.map(r => [r[i], r[i + 1], r[4]] as [number, number, number]), a = stuk(o[1], o[2], x0, i), b = stuk(o[1], o[2], x1, i); keermuur(k, los, [...lijn.slice(0, 2), a], kant, KLEI); keermuur(k, los, [b, ...lijn.slice(2, 14)], kant, KLEI);
    keermuur(k, los, [a, b], kant, KLEI, { voet: th }); const y = (a[1] + b[1]) / 2, f = -kant; k.zet(tx, 0, -y, f > 0 ? Math.PI : 0); k.verf(KAP, MAT.steen).blok(-tb / 2 - 0.22, 0, -0.1, -tb / 2, th + 0.2, 0.08, 'o').blok(tb / 2, 0, -0.1, tb / 2 + 0.22, th + 0.2, 0.08, 'o').blok(-tb / 2, th, -0.1, tb / 2, th + 0.2, 0.08);
  }
  const [zy, ny] = [stuk(o[1], o[2], tx, 0)[1], stuk(o[1], o[2], tx, 2)[1]], l = tx - tb / 2, r = tx + tb / 2, Zz = -zy + 0.02, Zn = -ny - 0.02; k.zet(); // binnenin lichte tegels en een lamp
  k.verf(BLAUW, GLAZUUR).vlak([l, 0, Zz], [l, 0, Zn], [l, th, Zn], [l, th, Zz]).vlak([r, 0, Zn], [r, 0, Zz], [r, th, Zz], [r, th, Zn]).verf(BETON, MAT.pleister).vlak([l, th, Zz], [l, th, Zn], [r, th, Zn], [r, th, Zz]); for (const t of [0.2, 0.5, 0.8]) k.verf([255, 244, 214], MAT.lamp).blok(tx - 0.5, th - 0.07, Zn + (Zz - Zn) * t - 0.08, tx + 0.5, th, Zn + (Zz - Zn) * t + 0.08, 'b');
  // de trappen aan weerskanten van het kruispunt
  for (const [a, b, br] of [[[245.6, 155.4], [249.6, 151.4], 1.7], [[256.6, 171.6], [262.2, 172.3], 1.6]] as [[number, number], [number, number], number][]) {
    const h0 = Math.max(opHelling(a[0], a[1]), 3.3), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 19; k.zet(a[0], 0, -a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); los.zet(a[0], 0, -a[1], Math.atan2(b[1] - a[1], b[0] - a[0])); for (let i = 0; i < n; i++) { const h = h0 * (1 - (i + 1) / n); k.verf([186, 184, 174], MAT.steen).blok((i * len) / n, h - 0.25, -br / 2, ((i + 1) * len) / n, h, br / 2, 'ol'); }
    for (const z of [-br / 2, br / 2]) leuning(los, [0, h0, z], [len, 0, z], [0.5, 0.95], 1.6);
  }
  k.zet(); los.zet();
}

/** Vangrail langs de helling van de Henegouwerweg, en witte krullende leuningen langs de kades: posten die naar buiten hellen met drie buizen. */
export function vangrail(k: Bouwer, lijn: [number, number][]) { for (let i = 0; i < lijn.length - 1; i++) { const [a, b] = [lijn[i], lijn[i + 1]], ha = opHelling(...a), hb = opHelling(...b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.6)); k.zet().verf([178, 182, 184], MAT.glans); for (const h of [0.42, 0.72]) k.staaf(kaart(a, ha + h), kaart(b, hb + h), 0.075, 4); for (let j = 0; j < n; j++) { const t = j / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, h = ha + (hb - ha) * t; k.staaf([x, h - 0.1, -y], [x, h + 0.82, -y], 0.045, 4); } } }
export function kadehek(k: Bouwer, lijn: [number, number][], kant: 1 | -1) {
  for (let i = 0; i < lijn.length - 1; i++) { const [a, b] = [lijn[i], lijn[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / l) * kant, ny = (-(b[0] - a[0]) / l) * kant, p = (t: number, h: number, uit: number): P => [a[0] + (b[0] - a[0]) * t + nx * uit, h, -(a[1] + (b[1] - a[1]) * t + ny * uit)], n = Math.max(1, Math.round(l / 2.2)); k.zet().verf([232, 232, 226], MAT.mat); for (const [h, uit, d] of [[1.08, 0.2, 0.034], [0.74, 0.1, 0.022], [0.4, 0.02, 0.022]]) k.staaf(p(0, h, uit), p(1, h, uit), d, 4); for (let j = 0; j < n; j++) { k.staaf(p(j / n, 0, 0), p(j / n, 0.45, 0.02), 0.04, 4); k.staaf(p(j / n, 0.45, 0.02), p(j / n, 1.08, 0.2), 0.036, 4); } }
}
