// Waar je in de Sint-Janskerk tegenaan kunt vliegen: muren met bogen, zuilen, gewelven, en alles wat er groot staat of hangt.
// Veel eenvoudiger dan wat je ziet (sintjanwerk.ts en sintjaninboedel.ts), want dit wordt al bij het laden gemaakt.
import { Matrix4 } from 'three';
import type { Bouwer } from './bouwer';
import { APSIS, DWARS, HEK, HOOG, KAP, KOOR, KOORRIJ, KRANS, KRONEN, LAAG, OMIN, OMUIT, POORT, PREEK, RIJ, SCHIP, SMAL, STAND, TOREN, VAKKEN, WIJD, ZUILEN, type UV } from './sintjan';

const M = new Matrix4(), N = 8, hoek = (i: number, n = N) => (Math.PI * i) / n, mix = (a: UV, b: UV, t: number): UV => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Zet de maten langs de muur van p naar q: x loopt mee, +z wijst naar links. Geeft de lengte. */
function langs(b: Bouwer, p: UV, q: UV): number { const w = Math.hypot(q[0] - p[0], q[1] - p[1]), t = (q[0] - p[0]) / w, s = (q[1] - p[1]) / w; b.matrix(M.set(t, 0, -s, p[0], 0, 1, 0, 0, s, 0, t, p[1], 0, 0, 0, 1).premultiply(STAND)); return w; }
const plaat = (b: Bouwer, x0: number, x1: number, y0: number, y1: number, z = 0) => { if (x1 - x0 > 0.01) b.vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); };
/** Een boog in een muur: het midden, de halve breedte, de hoogte van de kop, en waar die begint. */
interface Boog { x: number; r: number; h?: number; y?: number }
/** Muur met bogen erin, `dik` meter naar achteren: twee kanten, en de binnenkant van elke boog. */
function bogen(b: Bouwer, p: UV, q: UV, dik: number, B: Boog[], top: number, onder = KAP) {
  const w = langs(b, p, q); let x = 0; for (const { x: m, r, h = r, y = KAP } of B) {
    for (const z of [0, -dik]) plaat(b, x, m - r, onder, top, z); if (y > onder) for (const s of [-r, r]) b.vlak([m + s, onder, 0], [m + s, onder, -dik], [m + s, y, -dik], [m + s, y, 0]);
    for (let i = 0; i < N; i++) { const [a, c] = [i, i + 1].map((j): UV => [m - r * Math.cos(hoek(j)), y + h * Math.sin(hoek(j))]); for (const z of [0, -dik]) b.vlak([a[0], a[1], z], [c[0], c[1], z], [c[0], top, z], [a[0], top, z]); b.vlak([a[0], a[1], 0], [c[0], c[1], 0], [c[0], c[1], -dik], [a[0], a[1], -dik]); } x = m + r;
  } for (const z of [0, -dik]) plaat(b, x, w, onder, top, z);
}
/** Een hoge ton met de as van p naar q; aan het eind korter, het meest aan de voet (daar snijdt hij een andere ton). */
function ton(b: Bouwer, p: UV, q: UV, half: number, kort = 0) {
  const w = Math.hypot(q[0] - p[0], q[1] - p[1]), t: UV = [(q[0] - p[0]) / w, (q[1] - p[1]) / w], P = (i: number, eind: boolean): [number, number, number] => { const c = Math.cos(hoek(i)), l = eind ? w - kort * Math.abs(c) : 0, x = -half * c; return [p[0] + t[0] * l - t[1] * x, HOOG.voet + HOOG.h * Math.sin(hoek(i)), p[1] + t[1] * l + t[0] * x]; };
  for (let i = 0; i < N; i++) b.vlak(P(i, false), P(i, true), P(i + 1, true), P(i + 1, false));
}
/** Eén vak van een lage beuk: een ton langs a-c, en bij het raam (d-e, of verder naar buiten f-g) een dwarse ton. */
function vak(b: Bouwer, a: UV, c: UV, d: UV, e: UV, { voet, h }: { voet: number; h: number }, f?: UV, g?: UV) {
  const n = 6, P = (s: number, t: number, i: number): [number, number, number] => { const q = (s + 1) / 2, m = mix(d, e, q), [u, v] = t > 1 ? mix(m, mix(f!, g!, q), t - 1) : mix(mix(a, c, q), m, t); return [u, voet + h * Math.sin(hoek(i, n)), v]; }, T = (i: number) => (1 - Math.cos(hoek(i, n))) / 2, strook = (i: number, s0: number, s1: number, r0: number, r1: number) => b.vlak(P(s0, T(i), i), P(s1, T(i), i), P(r1, T(i + 1), i + 1), P(r0, T(i + 1), i + 1));
  for (let i = 0; i < n; i++) {
    const p = -Math.cos(hoek(i, n)), q = -Math.cos(hoek(i + 1, n)); if (i < n / 2) strook(i, -1, 1, -1, 1); else { strook(i, -1, -p, -1, -q); strook(i, p, 1, q, 1); }
    const t0 = (1 + Math.abs(p)) / 2, t1 = (1 + Math.abs(q)) / 2; b.vlak(P(p, t0, i), P(p, 1, i), P(q, 1, i + 1), P(q, t1, i + 1)); if (f) b.vlak(P(p, 1, i), P(p, 2, i), P(q, 2, i + 1), P(q, 1, i + 1));
  }
}

export function kerkBots(b: Bouwer) {
  const S = SCHIP, D = DWARS, K = KOOR, T = TOREN, mu = (D.u0 + D.u1) / 2, hu = (D.u1 - D.u0) / 2, muur = (p: UV, q: UV, top: number) => plaat(b, 0, langs(b, p, q), 0, top), zaal = () => b.matrix(STAND), doos = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, niet = 'o') => b.blok(u0, y0, Math.min(v0, v1), u1, y1, Math.max(v0, v1), niet);
  // buitenmuren, met alleen de deur in de zuidbeuk open
  for (const [p, q] of [[[SMAL.wn, SMAL.n], [WIJD.wn, SMAL.n]], [[SMAL.wz, SMAL.z], [WIJD.wz, SMAL.z]], [[WIJD.wn, WIJD.n], [WIJD.u1, WIJD.n]], [[WIJD.wz, WIJD.z], [WIJD.u1, WIJD.z]], [[SMAL.wn, -S.uit], [SMAL.wn, SMAL.n]], [[WIJD.wn, SMAL.n], [WIJD.wn, WIJD.n]], [[WIJD.wz, SMAL.z], [WIJD.wz, WIJD.z]], [[SMAL.wn, -S.uit], [S.u0 + 0.2, -S.uit]], [[SMAL.wz, S.uit], [S.u0 + 0.2, S.uit]]] as [UV, UV][]) muur(p, q, 16.4); for (let i = 0; i < 13; i++) muur(OMUIT[i], OMUIT[i + 1], 15.8); for (const v of [D.n, D.z]) muur([D.u0, v], [D.u1, v], 23.1);
  bogen(b, [SMAL.wz, S.uit], [SMAL.wz, SMAL.z], -1.02, [{ x: POORT.v - S.uit, r: POORT.b / 2 + 0.12, h: 1.1, y: POORT.top - 1 }], 16.4, 0);
  // onder de toren door
  bogen(b, [S.u0, -S.v], [S.u0, S.v], T.u1 - S.u0, [{ x: S.v, r: T.oost / 2, h: 1.1, y: T.oosttop - 1.1 }], 23.1, 0); bogen(b, [T.u0, -T.v], [T.u0, T.v], T.buiten - T.u0, [{ x: T.v, r: T.b / 2, h: 0.95, y: T.top - 0.95 }], T.y, 0); for (const s of [-1, 1]) muur([T.u0, s * T.v], [T.u1, s * T.v], T.y); zaal(); b.vlak([T.u0, T.y - 0.3, -T.v], [T.u1, T.y - 0.3, -T.v], [T.u1, T.y - 0.3, T.v], [T.u0, T.y - 0.3, T.v]);
  // de bogen langs het schip, in het dwarspand, langs het koor en dwars in de brede zijbeuken
  const rij = [80.05, ...KOORRIJ]; for (const s of [-1, 1]) {
    const e = s < 0 ? -D.n : D.z, w = s < 0 ? -WIJD.n : WIJD.z, r = (w - 0.92 - WIJD.lijn) / 2;
    bogen(b, [S.u0, s * S.v], [S.u1, s * S.v], -s * (S.uit - S.v), [{ x: 7.42 - S.u0, r: 2.6 }, ...RIJ.map((u, i) => { const q = RIJ[i + 1] ?? 68.52; return { x: (u + q) / 2 - S.u0, r: (q - u - 1.3) / 2 }; })], HOOG.voet); bogen(b, [K.u0, s * K.v], [K.u1, s * K.v], -s * (K.uit - K.v), [0, 1, 2, 3].map(i => ({ x: (i ? (rij[i] + rij[i + 1]) / 2 : 83.2) - K.u0, r: 2.5 })), HOOG.voet);
    bogen(b, [D.u0, s * S.v], [D.u0, s * e], s * (WIJD.u1 - D.u0), [{ x: 10 - S.v, r: 3.75 }, { x: 19.05 - S.v, r: 3.5 }], HOOG.voet, 0); bogen(b, [D.u1, s * S.v], [D.u1, s * e], s * (OMUIT[0][0] - D.u1), [{ x: 9.85 - S.v, r: 3.4 }], HOOG.voet, 0); for (const u of RIJ.slice(3)) bogen(b, [u - s * 0.36, s * (WIJD.lijn - 0.36)], [u - s * 0.36, s * w], 0.72, [{ x: w - 0.3 - r - WIJD.lijn + 0.36, r }], LAAG.voet);
    zaal(); for (const [u0, u1, v] of [[67.87, D.u0, 6.25], [D.u1, 80.7, 6.45], [S.u0, 4.82, S.uit]]) doos(u0, u1, s * S.v, s * v, 0, KAP, 'bo'); for (const u of RIJ.slice(3)) b.ring(u, s * w, 0.42, 0.42, 0, KAP, 6); for (const u of RIJ.slice(0, 2)) b.ring(u, s < 0 ? SMAL.n : SMAL.z, 0.34, 0.34, 0, 12, 6); for (const u of [D.u0, D.u1]) b.ring(u, s * S.v, 0.3, 0.3, 0, HOOG.voet, 6);
  }
  for (let i = 0; i < 5; i++) { const w = Math.hypot(APSIS[i + 1][0] - APSIS[i][0], APSIS[i + 1][1] - APSIS[i][1]); bogen(b, APSIS[i], APSIS[i + 1], 1.5, [{ x: w / 2, r: 1.1, y: KAP + 1.2 }], HOOG.voet); }
  // zuilen
  zaal(); for (const { u, v, r, h } of ZUILEN) b.ring(u, v, r * 1.5, r * 1.5, 0, 1.03, 6).ring(u, v, r * 1.5, r, 1.03, 1.25, 6).ring(u, v, r, r, 1.25, h - 0.8, 8).ring(u, v, r, r * 1.6, h - 0.8, h, 8); for (let i = 1; i < 13; i++) b.ring(...OMUIT[i], 0.34, 0.34, 0, 12, 6);
  // gewelven
  ton(b, [S.u0, 0], [D.u0, 0], S.v); ton(b, [K.u1, 0], [D.u1, 0], K.v); for (const u of [D.u0, D.u1]) ton(b, [u, 0], [mu, 0], S.v, hu); for (const s of [-1, 1]) { ton(b, [mu, s < 0 ? D.n : D.z], [mu, s * S.v], hu); ton(b, [mu, s * S.v], [mu, 0], hu, S.v); }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const P = (q: UV, k: number): [number, number, number] => { const c = Math.cos(hoek(k)); return [K.u1 + (q[0] - K.u1) * c, HOOG.voet + HOOG.h * Math.sin(hoek(k)), q[1] * c]; }; b.vlak(P(APSIS[i], j), P(APSIS[i + 1], j), P(APSIS[i + 1], j + 1), P(APSIS[i], j + 1)); }
  for (const s of [-1, 1]) { const smal = [...(s < 0 ? VAKKEN.smalN : VAKKEN.smalZ).slice(0, -1), s < 0 ? WIJD.wn : WIJD.wz], wijd = s < 0 ? VAKKEN.wijdN : VAKKEN.wijdZ, uit = s < 0 ? SMAL.n : SMAL.z, ver = s < 0 ? WIJD.n : WIJD.z, l = s * WIJD.lijn, i0 = s * S.uit; for (let i = 0; i < 3; i++) vak(b, [smal[i], i0], [smal[i + 1], i0], [smal[i], uit], [smal[i + 1], uit], LAAG); for (let i = 0; i < 4; i++) vak(b, [wijd[i], i0], [wijd[i + 1], i0], [wijd[i], l], [wijd[i + 1], l], LAAG, [wijd[i], ver], [wijd[i + 1], ver]); }
  for (let i = 0; i < 13; i++) vak(b, OMIN[i], OMIN[i + 1], OMUIT[i], OMUIT[i + 1], KRANS);
  // balken
  for (const u of [...RIJ, ...KOORRIJ]) doos(u - 0.14, u + 0.14, -S.v, S.v, HOOG.voet - 0.36, HOOG.voet, 'va'); for (const v of [-19.4, -14.5, -9.6, 9.6, 14.5, 19.4]) doos(D.u0, D.u1, v - 0.14, v + 0.14, HOOG.voet - 0.36, HOOG.voet, 'lr'); for (const s of [-1, 1]) for (const u of RIJ) doos(u - 0.13, u + 0.13, s * S.uit, s * (u < 27.5 ? 13.8 : WIJD.lijn - 0.36), LAAG.voet - 0.34, LAAG.voet, 'va'); for (let i = 1; i < 13; i++) { const w = langs(b, OMIN[i], OMUIT[i]); b.blok(0, LAAG.voet - 0.3, -0.11, w, LAAG.voet, 0.11, 'lr'); }
  // het orgel op zijn galerij
  zaal(); doos(4.62, 9.1, -4.88, 4.88, 5.2, 5.86, ''); doos(8.82, 9.04, -4.88, 4.88, 5.86, 7.02); doos(8.3, 9.9, -1.8, 1.8, 5.35, 9.4, ''); doos(4.64, 6.5, -4.6, 4.6, 5.86, 14.7); doos(6.5, 7.45, -1.1, 1.1, 8.2, 17.5, ''); for (const s of [-1, 1]) { doos(6.5, 7.1, s * 2.6, s * 4.1, 8.2, 15.6, ''); for (const v of [2.15, 3.1, 4.35]) b.ring(8.4, s * v, 0.28, 0.28, 0, 5.2, 6); }
  // het koorhek, met de twee open deuren
  const h = HEK.u; for (const s of [-1, 1]) { doos(h - 0.26, h + 0.26, s * HEK.half, s * 4.9, 0, 4.5); doos(h + 0.26, h + 1.5, s * (HEK.half - 0.07), s * (HEK.half - 0.01), 0, 3.4); b.ring(h, s * 4.55, 0.3, 0.3, 5.32, 6.3, 6); } doos(h - 0.1, h + 0.1, -HEK.half, HEK.half, HEK.top, 4.5, ''); doos(h - 0.46, h + 0.46, -5.02, 5.02, 4.5, 5.32, ''); doos(h - 0.4, h + 0.4, -1.5, 1.5, 5.32, 6.2); b.ring(h, 0, 0.4, 0.3, 6.2, 7.6, 6);
  // de preekstoel met klankbord, trap en hek
  { const { u, v, vloer, rand, klank } = PREEK; b.ring(u, v, 0.3, 0.3, 0, vloer - 0.3, 6).ring(u, v, 0.3, 0.86, vloer - 0.4, vloer, 6).ring(u, v, 0.88, 0.88, vloer, rand, 6).schijf(u, rand, v, 0.88, 6).ring(u, v, 1.5, 1.5, klank, klank + 0.42, 6).schijf(u, klank, v, 1.5, 6).ring(u, v, 1.5, 0.15, klank + 0.42, klank + 2.5, 6); doos(u - 0.5, u + 0.5, v + 0.72, v + 0.86, rand, klank); b.vlak([u + 0.72, 0, v + 0.08], [u + 2.9, 0, v + 0.08], [u + 2.9, 1.02, v + 0.08], [u + 0.72, vloer + 0.84, v + 0.08]); doos(44.2, 51.6, 1.67, 1.83, 0, 1.15); for (const x of [44.2, 51.6]) doos(x - 0.08, x + 0.08, 1.75, 4.8, 0, 1.15); }
  for (const { u, v, y, r, twee, nok } of KRONEN) { b.ring(u, v, 0.06, r * 1.03, y - r * 0.6, y, 8).ring(u, v, r * 1.03, r * (twee ? 0.66 : 0.12), y + r * 0.14, y + r * (twee ? 0.78 : 0.5), 8).ring(u, v, 0.03, 0.03, y + r, nok, 3); if (twee) b.ring(u, v, r * 0.66, 0.06, y + r * 0.78, y + r * 1.5, 8); }
  // stoelen, banken, beschot, altaar, galerij, monument, balie en hekjes
  doos(29.2, 66.9, -4.25, -1.46, 0, 0.93); doos(29.2, 43.3, 1.46, 4.25, 0, 0.93); doos(52.3, 66.9, 1.46, 4.25, 0, 0.93); doos(84, 90, -4.2, -1.3, 0, 1.12); doos(84, 87.9, 1.3, 4.2, 0, 1.12); doos(104.7, 105.7, -1.45, 1.45, 0, 1.03); for (const s of [-1, 1]) KOORRIJ.forEach((u, i) => { if (s < 0 || i !== 2) doos((i ? KOORRIJ[i - 1] : 80.7) + 0.7, u - 0.7, s * 5.38, s * 5.62, 0, 1.96); });
  for (const [u0, u1] of [[4.9, 10.1], [11.3, 18.1]]) { doos(u0, u1, -8.86, -6.05, 4.55, 5.05, ''); doos(u0, u1, -8.8, -8.56, 5.05, 6.03); for (const u of [u0 + 0.3, u1 - 0.3]) b.ring(u, -8.55, 0.14, 0.14, 0, 4.55, 6); } doos(2.92, 5.3, 12.15, 13.05, 0, 1.1); for (const [v0, v1] of [[-14, -11.9], [-7.7, -6.5], [6.5, 9], [10.6, 14]]) doos(82.58, 82.62, v0, v1, 0, 1.1); doos(SMAL.wn + 1.58, SMAL.wn + 1.62, -6.3, SMAL.n, 0, 1.55);
  { const w = langs(b, OMUIT[2], OMUIT[3]) / 2; b.blok(w - 2, 0, 0, w + 2, 5.9, 0.42, 'ao').blok(w - 2.2, 5.9, 0, w + 2.2, 6.2, 1.05, 'a'); }
}
