// Het huis met de treurwilg aan de Brugweg: donkere steen onder een rood pannendak dat aan de straat over de veranda doorloopt, een hoge puntgevel met brede witte windveren, een erker met een gestreept zonnescherm, tuindeuren met kleine ruitjes en een witte houten garage. De maten komen uit straatfoto's die samen zijn doorgerekend, de luchtfoto en de hoogtekaart.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { Lijn2, Muur, P } from '../../stad/gevelhulp';
import { wand } from '../../stad/landmarks';
import { doorloop, kapel, muurmet, naden, plat, raam, rol } from './bouwdoos';
import { naar, PAN, VOEG } from './steen';
import { WILGENHUIS as U, wilgentuin } from './wilgentuin';

const STEEN: Muur = [[92, 65, 57], VOEG], WIT: Kleur = [236, 236, 230], SOFFIET: Kleur = [206, 202, 190], PANNEN: Kleur = [168, 88, 64], ZINK: Kleur = [146, 156, 166], BETON: Kleur = [178, 170, 154], DONKER: Kleur = [38, 42, 46], DEURGROEN: Kleur = [42, 58, 54];
const NOK = -6.05, TOP = 10.38, KOP = 6.28, PUNT = 10.45, G0 = 3.95, G1 = 8.66, OM = 0.32; // de nok langs de straat, en die van de puntgevel dwars daarop
/** Het grote dak van opzij, van de goot boven de veranda over de nok naar achteren: [v, hoogte]. Onderaan loopt het flauwer uit. */
const DAK: Lijn2 = [[0.24, 2.79], [-0.5, 3.3], [-1.3, 4.2], [NOK, TOP], [-11.9, 2.95]];

function daken(k: Bouwer, los: Bouwer) {
  U.zet(k); U.zet(los); const L = -OM, d = 0.16, p = (u: number, i: number, om = 0): P => [u, DAK[i][1] + om, DAK[i][0]], hoog: P = [2, 90, 20], achter: P = [2, 90, -40];
  // het grote dak loopt door tot in de puntgevel; wat daar te veel is zit binnen
  k.verf(PANNEN, PAN); for (const i of [0, 1]) naar(k, hoog, p(L, i, d), p(G0, i, d), p(G0, i + 1, d), p(L, i + 1, d)); naar(k, hoog, p(L, 2, d), p(G0, 2, d), p(6.2, 3, d), p(L, 3, d)); naar(k, achter, p(L, 3, d), p(6.2, 3, d), p(4.1, 4, d), p(L, 4, d));
  k.verf(SOFFIET); naar(k, [2, -40, 0], [L, 2.5, 0.2], [G0, 2.5, 0.2], [G0, 2.5, -2.3], [L, 2.5, -2.3]);
  // links een brede witte windveer die met het dak mee buigt, en de witte balk met de zinken goot boven de veranda
  k.verf(WIT); for (let i = 0; i < 4; i++) { const a = DAK[i], b = DAK[i + 1]; naar(k, [-60, 5, -5], [L - 0.05, a[1] - 0.12, a[0]], [L - 0.05, b[1] - 0.12, b[0]], [L - 0.05, b[1] + d + 0.05, b[0]], [L - 0.05, a[1] + d + 0.05, a[0]]); naar(k, i < 3 ? hoog : achter, [L - 0.05, a[1] + d + 0.05, a[0]], [L - 0.05, b[1] + d + 0.05, b[0]], [L + 0.13, b[1] + d + 0.05, b[0]], [L + 0.13, a[1] + d + 0.05, a[0]]); naar(k, [40, 5, -5], [L + 0.13, a[1] - 0.12, a[0]], [L + 0.13, b[1] - 0.12, b[0]], [L + 0.13, b[1] + d + 0.05, b[0]], [L + 0.13, a[1] + d + 0.05, a[0]]); }
  k.verf(WIT).blok(L - 0.05, 2.5, 0.1, G0, 2.79, 0.26); los.verf(ZINK, MAT.glans).blok(L - 0.08, 2.79, 0.14, G0, 2.87, 0.36, 'a');
  los.verf([150, 78, 58], MAT.steen).staaf([L, TOP + d, NOK], [6.2, TOP + d, NOK], 0.12, 5);
  // de puntgevel: het dak dwars op de straat, met de brede witte windveren die onderaan op een klosje eindigen
  const G: Lijn2 = [[3.62, 6.2], [KOP, PUNT], [9.02, 6.07]]; doorloop(k, U, G, -10.5, 0.02, { kleur: PANNEN, uit: 0.3, dik: d, veer: 0.05, rand: SOFFIET });
  for (const [v, s] of [[0.36, 1], [-10.84, -1]] as const) { k.verf(WIT); for (const [a, b, c] of [[G[0], G[1], 1], [G[2], G[1], -1]] as [number[], number[], number][]) { const q = 0.31 * c; naar(k, [6, 8, v + s * 60], [a[0], a[1] + d + 0.06, v], [b[0], b[1] + d + 0.09, v], [b[0], b[1] - 0.36, v], [a[0] + q, a[1] + 0.02, v], [a[0], a[1] + 0.02, v]); naar(k, [6, 60, v], [a[0], a[1] + d + 0.06, v], [b[0], b[1] + d + 0.09, v], [b[0], b[1] + d + 0.09, v - s * 0.12], [a[0], a[1] + d + 0.06, v - s * 0.12]); naar(k, [6, 8, v - s * 60], [a[0], a[1] + 0.05, v - s * 0.06], [b[0], b[1] + 0.05, v - s * 0.06], [b[0], b[1] - 0.36, v - s * 0.06], [a[0] + q, a[1] + 0.02, v - s * 0.06]); } k.blok(3.46, 6.02, Math.min(v, v - s * 0.55), 4.02, 6.22, Math.max(v, v - s * 0.55) + 0.02).blok(8.62, 5.9, Math.min(v, v - s * 0.55), 9.18, 6.1, Math.max(v, v - s * 0.55) + 0.02); }
  k.verf(WIT).blok(8.98, 5.92, -10.5, 9.16, 6.1, 0.02); los.verf(ZINK, MAT.glans).blok(9.0, 6.1, -10.5, 9.2, 6.17, 0.1);
  // zonnepanelen op het rechterdakvlak, alleen vanaf de zijkant te zien
  for (const [a, b] of [[-1.7, -4.1], [-8.1, -10.3]]) { const q = (u: number, v: number): P => [u, PUNT + d + 0.07 - ((u - KOP) * (PUNT - 6.07)) / 2.74, v]; los.verf([30, 34, 42], MAT.ruit); naar(los, [40, 40, -5], q(7.35, a), q(7.35, b), q(8.2, b), q(8.2, a)); }
  // de dakkapel boven de veranda: plat dak met een witte rand, twee ramen en rechts witte delen
  const f = -1.57; k.verf(WIT).blok(0.95, 4.35, f - 1.4, G0, 6.0, f, 'aor').blok(0.68, 5.98, f - 1.7, G0, 6.2, f + 0.26); k.verf([96, 100, 104], MAT.pleister).vlak([0.7, 6.205, f + 0.24], [G0, 6.205, f + 0.24], [G0, 6.205, f - 1.7], [0.7, 6.205, f - 1.7]); los.zet(U.punt(0, f)[0], 0, -U.punt(0, f)[1], U.hoek); raam(los, 1.42, 4.84, 3.06, 5.84, WIT, 2, 1, { p: 0.09, dik: 0.06 }); naden(los, 3.17, 3.93, 4.7, 5.98, 0.008, 0.19, [186, 188, 184]); los.verf([112, 120, 128], MAT.glans).blok(0.9, 4.5, 0, 3.95, 4.68, 0.12, 'a'); U.zet(los);
  // schoorstenen: een hoge met een pijp in het voorvlak, met wit lood om de voet, en een korte op het linkereind van de nok
  k.verf(...STEEN).blok(2.52, 6.9, -4.42, 3.1, 10.5, -3.82, 'o').verf([112, 78, 66], VOEG).blok(2.48, 10.28, -4.46, 3.14, 10.56, -3.78).verf(...STEEN).blok(0.0, 9.6, -6.34, 0.56, 10.98, -5.76, 'o').verf([150, 128, 76], MAT.pleister).blok(-0.03, 10.98, -6.37, 0.59, 11.06, -5.73);
  los.verf([92, 90, 88], MAT.glans).ring(2.81, -4.12, 0.12, 0.12, 10.56, 10.98, 8).ring(2.81, -4.12, 0.19, 0.19, 10.98, 11.06, 8).verf([30, 30, 32]).schijf(2.81, 11.065, -4.12, 0.18, 8); los.verf([222, 224, 224], MAT.glans); const w = (v: number) => TOP - (v - NOK) * 1.301 + d; naar(los, [2, 60, 40], [2.44, w(-3.62) + 0.03, -3.62], [3.18, w(-3.62) + 0.03, -3.62], [3.18, w(-3.82) + 0.05, -3.82], [2.44, w(-3.82) + 0.05, -3.82]); for (const [a, b] of [[2.4, 2.52], [3.1, 3.22]]) naar(los, [2, 60, 40], [a, w(-3.62) + 0.03, -3.62], [b, w(-3.62) + 0.03, -3.62], [b, w(-4.5) + 0.03, -4.5], [a, w(-4.5) + 0.03, -4.5]);
  kapel(k, U, 'achter', 2.3, -8.75, 7.0, 2.8, 1.35, 1.6, { wang: WIT, hout: WIT, kol: 3 }); kapel(k, U, 'achter', 2.2, -11.1, 4.15, 2.9, 1.5, 1.8, { wang: WIT, hout: WIT, kol: 3 }); U.zet(k);
}

function puntgevel(k: Bouwer, los: Bouwer) {
  const H = 6.45, w = [k, los].map(b => U.muur(b, G0, 0, G1, 0))[0], X = (u: number) => u - G0; muurmet(k, w, 0, H, [{ x: X(6.3), b: 2.36, onder: 3.3, top: 5.86, licht: 3, dwars: 0.42 }], STEEN, { hout: WIT, diep: 0.13 }); rol(los, 0, X(4.66), 0.75, 0.96, 0.012);
  // het vlak onder de punt, met het smalle zolderraam erin
  const l = (y: number) => X(KOP) - (PUNT - y) / 1.598, r = (y: number) => X(KOP) + (PUNT - y) / 1.598, z0 = X(6.17), z1 = X(6.6), a = 7.6, b = 8.46; k.verf(...STEEN).vlak([0, H, 0], [w, H, 0], [r(a), a, 0], [l(a), a, 0]).vlak([l(a), a, 0], [z0, a, 0], [z0, b, 0], [l(b), b, 0]).vlak([z1, a, 0], [r(a), a, 0], [r(b), b, 0], [z1, b, 0]).drie([l(b), b, 0], [r(b), b, 0], [X(KOP), PUNT, 0]); raam(los, z0 + 0.07, a + 0.07, z1 - 0.07, b - 0.07, WIT, 1, 1, { p: 0.08, dik: 0.05 }); los.verf(WIT).blok(z0 - 0.06, a - 0.07, 0, z1 + 0.06, a, 0.12, 'a');
  // opzij en achter
  for (const [u0, v0, u1, v1] of [[G0, -3.3, G0, 0], [G1, 0, G1, -10.5], [G1, -10.5, G0, -10.5]]) { const b2 = [k, los].map(q => U.muur(q, u0, v0, u1, v1))[0]; if (b2 > 9) muurmet(k, b2, 0, 6.1, [{ x: 2.2, b: 1.1, onder: 1.1, top: 2.5, licht: 2 }, { x: 3.4, b: 1, onder: 4.3, top: 5.6, licht: 2 }], STEEN, { dorpel: WIT }); else if (b2 > 4) { muurmet(k, b2, 0, H, [{ x: 2.2, b: 2.8, onder: 0.2, top: 2.5, licht: 4, dwars: 0 }, { x: 2.35, b: 2.2, onder: 4.2, top: 5.7, licht: 3 }], STEEN, { dorpel: WIT }); k.verf(...STEEN).drie([0, H, 0], [b2, H, 0], [G1 - KOP, PUNT, 0]); } else k.verf(...STEEN).vlak([0, 2.4, 0], [b2, 2.4, 0], [b2, 6.5, 0], [0, 6.5, 0]); }
  const uit = (w2: number) => { muurmet(k, w2, 0, 6.5, w2 > 3 ? [{ x: w2 / 2, b: 3.2, onder: 1.0, top: 2.5, licht: 4, dwars: 0.7 }, { x: w2 / 2, b: 2.6, onder: 4.3, top: 5.7, licht: 3, dwars: 0.7 }] : [], STEEN, { dorpel: WIT }); }; U.doos(k, G1, 9.86, -10.46, -5.76, [uit, uit, uit, null]); plat(k, G1, 9.86, -10.46, -5.76, 6.5, { rand: WIT, grind: [150, 158, 166] });
}

function erker(k: Bouwer, los: Bouwer) {
  const a = 4.9, b = 7.7, d = 1.47, raamwerk = (g: { x: number; b: number; licht: number }) => (w: number) => muurmet(k, w, 0.95, 2.62, [{ ...g, onder: 1.1, top: 2.54, dwars: 0 }], STEEN, { hout: WIT, diep: 0.1 });
  U.doos(k, a, b, 0, d, [raamwerk({ x: 1.44, b: 2.26, licht: 1 }), raamwerk({ x: 0.78, b: 0.78, licht: 1 }), null, raamwerk({ x: 0.7, b: 0.78, licht: 1 })]); U.zet(k); U.zet(los);
  k.verf(WIT).blok(5.12, 1.0, d - 0.02, 7.58, 1.1, d + 0.16).blok(a - 0.14, 1.0, 0.28, a + 0.02, 1.1, 1.2).blok(b - 0.02, 1.0, 0.28, b + 0.14, 1.1, 1.2); // vensterbanken
  // de lage muur eromheen, met een rollaag bovenop
  k.verf(...STEEN).blok(4.66, 0, 0, 8.45, 0.95, 1.72, 'oab').verf([98, 68, 58], MAT.baksteen).vlak([4.66, 0.95, 1.72], [8.45, 0.95, 1.72], [8.45, 0.95, 0], [4.66, 0.95, 0]); los.zet(...((q => [q[0], 0, -q[1]]) as (q: readonly number[]) => [number, number, number])(U.punt(0, 1.72)), U.hoek); rol(los, 4.66, 8.45, 0.74, 0.952, 0.012); U.muur(los, 4.66, 0, 4.66, 1.72); rol(los, 0, 1.72, 0.74, 0.952, 0.012); U.muur(los, 8.45, 1.72, 8.45, 0); rol(los, 0, 1.72, 0.74, 0.952, 0.012); U.zet(los);
  // betonnen band, borstwering en witte rand van het balkon
  k.verf(BETON, MAT.pleister).blok(a - 0.07, 2.62, 0, b + 0.07, 3.02, d + 0.07, 'a').verf(...STEEN).blok(a, 3.02, d - 0.2, b, 3.98, d, 'ob').blok(a, 3.02, 0, a + 0.2, 3.98, d - 0.2, 'obva').blok(b - 0.2, 3.02, 0, b, 3.98, d - 0.2, 'obva').verf(WIT).blok(a - 0.07, 3.98, d - 0.26, b + 0.07, 4.16, d + 0.07).blok(a - 0.07, 3.98, 0, a + 0.26, 4.16, d - 0.26, 'va').blok(b - 0.26, 3.98, 0, b + 0.07, 4.16, d - 0.26, 'va').verf([74, 76, 80], MAT.pleister).vlak([a, 3.12, d], [b, 3.12, d], [b, 3.12, 0], [a, 3.12, 0]);
  // het zonnescherm: lichtgele en witte banen, met een geschulpte rand
  const n = 20, x0 = 4.97, x1 = 7.63, y0 = 2.56, y1 = 1.68, z0 = d + 0.08, z1 = 2.5, br = (x1 - x0) / n; k.verf(WIT).blok(x0 - 0.05, 2.5, d, x1 + 0.05, 2.66, d + 0.14, 'a');
  for (let i = 0; i < n; i++) { const p = x0 + i * br, q = p + br, m = (p + q) / 2; los.verf(i % 2 ? [240, 238, 226] : [238, 212, 140], MAT.doek).vlak([p, y1, z1], [q, y1, z1], [q, y0, z0], [p, y0, z0]).vlak([p, y1 - 0.13, z1 + 0.01], [m, y1 - 0.2, z1 + 0.01], [q, y1 - 0.13, z1 + 0.01], [q, y1, z1 + 0.01], [p, y1, z1 + 0.01]); }
  los.verf([242, 240, 232], MAT.doek).vlak([x0, y0 - 0.025, z0], [x1, y0 - 0.025, z0], [x1, y1 - 0.025, z1 - 0.01], [x0, y1 - 0.025, z1 - 0.01]).verf([208, 210, 208]).staaf([x0, y1, z1], [x1, y1, z1], 0.03, 5); for (const x of [x0 + 0.04, x1 - 0.04]) los.staaf([x, 1.95, d + 0.03], [x, y1 + 0.03, z1 - 0.03], 0.022, 4);
  // de witte regenpijp met zijn bochten over de lage muur heen
  los.verf(WIT, MAT.glans).staaf([8.05, 6.0, 0.1], [8.05, 1.3, 0.1], 0.05, 6).staaf([8.05, 1.3, 0.1], [8.16, 1.1, 0.34], 0.05, 6).staaf([8.16, 1.1, 0.34], [8.2, 1.04, 1.76], 0.05, 6).staaf([8.2, 1.04, 1.76], [8.22, 0.9, 1.8], 0.05, 6).staaf([8.22, 0.9, 1.8], [8.22, 0.05, 1.8], 0.05, 6).staaf([b + 0.05, 2.6, d + 0.04], [b + 0.05, 0.96, d + 0.04], 0.03, 5);
}

function veranda(k: Bouwer, los: Bouwer) {
  const f = -0.45, m = -2.3, e = 2.69; U.zet(k); U.zet(los);
  k.verf([122, 96, 88], MAT.baksteen).blok(-0.43, 0, m, e, 0.3, f - 0.22, 'oa'); // de vloer
  k.verf(...STEEN).blok(-0.43, 0, f - 0.22, e, 0.75, f, 'ob').blok(-0.43, 0, f - 0.95, -0.21, 0.75, f - 0.22, 'obv').verf([104, 71, 60], MAT.baksteen).blok(-0.44, 0.75, f - 0.23, e, 0.96, f + 0.004, 'o').blok(-0.44, 0.75, f - 0.96, -0.2, 0.96, f - 0.23, 'ov');
  const vooraan = (b: Bouwer, v: number) => { const q = U.punt(0, v); b.zet(q[0], 0, -q[1], U.hoek); }; vooraan(los, f); rol(los, -0.44, G0, 0.75, 0.962, 0.012);
  // de witte pijler op de muur, onderaan breder
  k.verf(WIT).blok(0.0, 1.18, f - 0.25, 0.27, 2.5, f + 0.02, 'ob').blok(-0.06, 0.96, f - 0.31, 0.33, 1.05, f + 0.08, 'o').ring(0.135, f - 0.115, 0.255, 0.19, 1.05, 1.18, 4);
  // de achterwand met de voordeur, en rechts het dichte hoekje met twee ramen
  for (const b of [k, los]) U.muur(b, 0, m, e, m); wand(k, 0, e, 0.3, 2.52, [{ x: 2.2, b: 0.96, onder: 0.3, top: 2.4, leeg: true, kruis: false }], STEEN, 0.12); k.verf(WIT).blok(1.72, 0.3, -0.12, 1.81, 2.4, 0.03, 'o').blok(2.59, 0.3, -0.12, 2.68, 2.4, 0.03, 'o').blok(1.72, 2.31, -0.12, 2.68, 2.4, 0.03).verf([92, 44, 34]).vlak([1.81, 0.3, -0.07], [2.59, 0.3, -0.07], [2.59, 2.31, -0.07], [1.81, 2.31, -0.07]); los.verf(DONKER, MAT.ruit).vlak([2.02, 1.45, -0.06], [2.38, 1.45, -0.06], [2.38, 2.1, -0.06], [2.02, 2.1, -0.06]).verf([70, 32, 26]).blok(2.0, 1.4, -0.07, 2.4, 1.45, -0.04, 'a').blok(2.0, 2.1, -0.07, 2.4, 2.15, -0.04, 'a').verf([204, 178, 104], MAT.glans).blok(1.86, 1.25, -0.07, 1.9, 1.42, -0.02, 'a'); for (let i = 0; i < 3; i++) los.verf([72, 34, 27]).vlak([1.9 + i * 0.22, 0.42, -0.064], [2.06 + i * 0.22, 0.42, -0.064], [2.06 + i * 0.22, 1.18, -0.064], [1.9 + i * 0.22, 1.18, -0.064]);
  for (const b of [k, los]) U.muur(b, e, f, G0, f); muurmet(k, G0 - e, 0, 2.52, [{ x: 0.89, b: 0.7, onder: 1.12, top: 2.46, licht: 1, dwars: 0 }], STEEN, { hout: WIT, diep: 0.08 }); k.verf(WIT).blok(0.46, 1.02, 0, 1.26, 1.12, 0.14, 'a'); los.verf([238, 238, 234], MAT.glans).ring(0.86, -0.02, 0.09, 0.1, 1.14, 1.32, 8).verf([70, 104, 52]).ring(0.86, -0.02, 0.12, 0.02, 1.32, 1.62, 6);
  U.muur(k, e, m, e, f); muurmet(k, f - m, 0, 2.52, [{ x: 1.15, b: 0.62, onder: 1.12, top: 2.4, licht: 1, dwars: 0 }], STEEN, { hout: WIT, diep: 0.08, dorpel: WIT });
  // de linkermuur van het huis onder het dak, met de grijze regenpijp op de hoek, en de achtermuur
  U.zet(k); k.verf(...STEEN); naar(k, [-60, 4, -7], [0, 0, m], [0, 5.35, m], [0, TOP, NOK], [0, 3.1, -11.6], [0, 0, -11.6]); naar(k, [-60, 4, -1], [0, 2.5, m], [0, 2.6, 0.1], [0, 3.3, -0.5], [0, 4.2, -1.3], [0, 5.35, m]); los.zet(); U.zet(los); los.verf([84, 88, 92], MAT.glans).staaf([-0.08, 0.05, m - 0.12], [-0.08, 2.7, m - 0.12], 0.05, 6);
  const w = U.muur(k, 4, -11.6, 0, -11.6); muurmet(k, w, 0, 3.05, [{ x: 1.4, b: 1.8, onder: 0.2, top: 2.4, licht: 3, dwars: 0 }], STEEN, { dorpel: WIT }); U.zet(k);
}

/** Dubbele tuindeuren met een smal zijlicht aan elke kant: zeven ruitjes hoog. */
function tuindeuren(k: Bouwer, los: Bouwer, x: number, y: number) {
  k.verf(WIT).blok(x, y, -0.08, x + 2.36, y + 2.38, -0.03, 'a').blok(x - 0.04, y, -0.1, x + 0.06, y + 2.42, 0.02, 'a').blok(x + 2.3, y, -0.1, x + 2.4, y + 2.42, 0.02, 'a').blok(x, y + 2.32, -0.1, x + 2.36, y + 2.42, 0.02, 'a'); for (const s of [0.42, 1.16, 1.9]) k.blok(x + s, y + 0.02, -0.05, x + s + 0.08, y + 2.32, 0, 'a');
  los.verf(DONKER, MAT.ruit); for (const [a, b] of [[0.13, 0.34], [0.58, 0.81], [0.87, 1.1], [1.32, 1.55], [1.61, 1.84], [2.05, 2.26]]) for (let i = 0; i < 7; i++) { const q = y + 0.36 + i * 0.275; los.vlak([x + a, q, -0.022], [x + b, q, -0.022], [x + b, q + 0.225, -0.022], [x + a, q + 0.225, -0.022]); }
  los.verf([190, 196, 198], MAT.glans).blok(x + 1.1, y + 1.0, -0.03, x + 1.13, y + 1.16, 0.03, 'a').blok(x + 1.27, y + 1.0, -0.03, x + 1.3, y + 1.16, 0.03, 'a');
}
function zijvleugel(k: Bouwer, los: Bouwer) {
  const a = -4.05, v0 = -12.03, v1 = -5.73, n = -8.95, H = 6.95, d = 0.15; for (const b of [k, los]) U.muur(b, a, v1, 0, v1); wand(k, 0, -a, 0, 2.7, [{ x: 1.77, b: 2.36, onder: 0.1, top: 2.5, leeg: true, kruis: false }], STEEN, 0.1); tuindeuren(k, los, 0.59, 0.1); rol(los, 0, 0.55, 0.92, 1.13, 0.012); rol(los, 3.0, -a, 0.92, 1.13, 0.012); k.verf([168, 164, 156], MAT.steen).blok(0.5, 0, 0, 3.04, 0.1, 0.3, 'ao'); los.verf([244, 240, 226], MAT.lamp).ring(1.77, 0.1, 0.05, 0.09, 2.52, 2.62, 8).ring(1.77, 0.1, 0.09, 0.03, 2.44, 2.52, 8);
  U.zet(k); U.zet(los); k.verf(...STEEN); naar(k, [-60, 3, n], [a, 0, v1], [a, 2.8, v1], [a, H - 0.05, n], [a, 2.8, v0], [a, 0, v0]); naar(k, [-2, 3, -60], [a, 0, v0], [0, 0, v0], [0, 2.8, v0], [a, 2.8, v0]);
  const g = a - 0.3; k.verf(PANNEN, PAN); naar(k, [-2, 90, 20], [g, 2.86 + d, -5.18], [0.02, 2.86 + d, -5.18], [0.02, H + d, n], [g, H + d, n]); naar(k, [-2, 90, -40], [g, 2.86 + d, -12.6], [0.02, 2.86 + d, -12.6], [0.02, H + d, n], [g, H + d, n]);
  k.verf(SOFFIET); naar(k, [-2, -60, -5], [g, 2.6, -5.2], [0, 2.6, -5.2], [0, 2.6, v1], [g, 2.6, v1]); k.verf(WIT).blok(g - 0.03, 2.58, -5.3, 0, 2.88, -5.16).blok(g - 0.03, 2.58, -12.62, 0, 2.88, -12.48); los.verf(ZINK, MAT.glans).blok(g - 0.05, 2.88, -5.28, 0, 2.95, -5.06, 'a');
  k.verf(WIT); for (const [p, q] of [[-5.18, 1], [-12.6, -1]]) { naar(k, [-60, 4, n], [g - 0.03, 2.74, p], [g - 0.03, H - 0.12, n], [g - 0.03, H + d + 0.05, n], [g - 0.03, 2.86 + d + 0.05, p]); naar(k, [-4, 90, q * 40], [g - 0.03, 2.86 + d + 0.05, p], [g - 0.03, H + d + 0.05, n], [g + 0.14, H + d + 0.05, n], [g + 0.14, 2.86 + d + 0.05, p]); } los.verf([150, 78, 58], MAT.steen).staaf([g, H + d, n], [0, H + d, n], 0.11, 5);
}
function garage(k: Bouwer, los: Bouwer) {
  const a = -8.85, b = -5.45, v0 = -12.05, v1 = -5.75, m = (a + b) / 2, NAAD: Kleur = [180, 184, 180]; doorloop(k, U, [[a - 0.32, 2.4], [m, 3.42], [b + 0.32, 2.4]], v0, v1, { kleur: PANNEN, uit: 0.32, dik: 0.13, veer: 0.09, rand: WIT });
  for (const q of [k, los]) U.muur(q, a, v1, b, v1); const w = b - a; k.verf(WIT).vlak([0, 0, 0], [w, 0, 0], [w, 2.5, 0], [w / 2, 3.46, 0], [0, 2.5, 0]); naden(los, 0, w, 2.2, 2.6, 0.006, 0.17, NAAD); naden(los, 0, 0.42, 0, 2.2, 0.006, 0.17, NAAD); naden(los, 2.96, w, 0, 2.2, 0.006, 0.17, NAAD);
  k.verf(WIT).blok(0.42, 0, 0, 0.5, 2.18, 0.05, 'a').blok(2.88, 0, 0, 2.96, 2.18, 0.05, 'a').blok(0.42, 2.1, 0, 2.96, 2.18, 0.05, 'a').verf(DEURGROEN).vlak([0.5, 0.03, 0.02], [2.88, 0.03, 0.02], [2.88, 2.1, 0.02], [0.5, 2.1, 0.02]); naden(los, 0.5, 2.88, 0.03, 2.1, 0.026, 0.17, [26, 38, 35], true); los.verf([20, 28, 26]).vlak([1.68, 0.03, 0.028], [1.7, 0.03, 0.028], [1.7, 2.1, 0.028], [1.68, 2.1, 0.028]).verf([170, 172, 168], MAT.glans).blok(1.74, 1.0, 0.02, 1.78, 1.14, 0.07, 'a');
  for (let i = 0; i < 9; i++) { const p = (i / 9) * Math.PI * 2, q = ((i + 1) / 9) * Math.PI * 2; for (const [r, z] of [[0.2, 0.09], [0.15, 0.13]]) los.verf([206, 204, 190], MAT.glans).staaf([3.16 + Math.cos(p) * r, 0.98 + Math.sin(p) * r * 1.25, z], [3.16 + Math.cos(q) * r, 0.98 + Math.sin(q) * r * 1.25, z], 0.022, 4); } // de tuinslang aan zijn haak
  const L = [k, los].map(q => U.muur(q, b, v1, b, v0))[0]; k.verf(WIT).vlak([0, 0, 0], [L, 0, 0], [L, 2.45, 0], [0, 2.45, 0]); naden(los, 0, L, 0, 2.4, 0.006, 0.17, NAAD); raam(los, 0.95, 1.42, 1.65, 1.98, WIT, 1, 1, { p: 0.07, dik: 0.05 }); for (const [u0, p, u1, q] of [[a, v0, a, v1], [b, v0, a, v0]]) { const z = U.muur(k, u0, p, u1, q); k.verf(WIT).vlak([0, 0, 0], [z, 0, 0], [z, 2.45, 0], [0, 2.45, 0]); if (p === q) k.drie([0, 2.45, 0], [z, 2.45, 0], [z / 2, 3.46, 0]); }
}
export function wilgenhuis(k: Bouwer, los: Bouwer) { puntgevel(k, los); erker(k, los); veranda(k, los); zijvleugel(k, los); daken(k, los); garage(k, los); wilgentuin(k, los); k.zet(); los.zet(); }
