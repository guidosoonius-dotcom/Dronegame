// De toren van de Sint-Janskerk, naar foto's op ooghoogte: baksteen met blinde nissen, een verweerde zandstenen klokkenverdieping,
// een balustrade met bollen en eikels, en daarboven een achtkant van lei, de open lantaarn met het carillon, de ui en de haan.
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { kans } from './gevels';
import { boogLijn, wand, type Gat } from './landmarks';
import { TOREN } from './sintjan';

type P = [number, number, number];
const STEEN: Kleur = [128, 84, 70], ZAND: Kleur = [104, 95, 82], LICHT: Kleur = [160, 149, 128], ROOM: Kleur = [196, 187, 166], LEI: Kleur = [66, 72, 88], LOOD: Kleur = [112, 122, 138], ZWART: Kleur = [20, 21, 25], GOUD: Kleur = [238, 188, 74], BRONS: Kleur = [66, 72, 74], ROOD: Kleur = [178, 30, 44], WIT: Kleur = [242, 238, 230];
const X = 49.3, Z = 84.9, DRAAI = 0.03, B = 4.15;

/** Platte blokken natuursteen in wisselende tinten: eeuwen roet, regen en vervangen stukken. */
function blokken(k: Bouwer, x0: number, x1: number, y0: number, y1: number, tint: Kleur[], deel: number, zaad: number, z = 0.012) {
  let i = zaad * 97; for (let y = y0; y < y1 - 0.1; y += 0.42) for (let x = x0; x < x1 - 0.12; i++) { const b = Math.min(x1 - x, 0.42 + 0.5 * kans(i, 3)); if (kans(i, 1) < deel) k.verf(tint[Math.floor(kans(i, 2) * tint.length)], MAT.steen).vlak([x + 0.01, y + 0.01, z], [x + b - 0.01, y + 0.01, z], [x + b - 0.01, Math.min(y1, y + 0.41), z], [x + 0.01, Math.min(y1, y + 0.41), z]); x += b; }
}
/** Twee spitse lichten met een rondje erboven, in de kop van een nis. */
function maaswerk(k: Bouwer, g: Gat, z: number, dik = 0.045) {
  const h = g.b / 2, q = h / 2, bg = g.boog!, voet = g.top - bg - 0.05, top = g.top - bg * 0.45; k.verf(LICHT, MAT.steen);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = (t: number): P => [g.x + s * q + (t * 2 - 1) * q, top - (top - voet) * Math.abs(t * 2 - 1) ** 1.8, z]; k.staaf(p(i / 4), p((i + 1) / 4), dik, 3); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, b = ((i + 1) / 6) * Math.PI * 2, r = bg * 0.26, y = g.top - bg * 0.36; k.staaf([g.x + Math.cos(a) * r, y + Math.sin(a) * r, z], [g.x + Math.cos(b) * r, y + Math.sin(b) * r, z], dik * 0.8, 3); }
}
/** Vlakke rand langs de kop van een nis. */
function rand(k: Bouwer, g: Gat, dik: number, z: number, kleur: Kleur, mat: number) { const A = boogLijn(g, 8), C = boogLijn(g, 8, dik); k.verf(kleur, mat); for (let i = 0; i < 8; i++) k.vlak([A[i][0], A[i][1], z], [A[i + 1][0], A[i + 1][1], z], [C[i + 1][0], C[i + 1][1], z], [C[i][0], C[i][1], z]); }

/** De ingang onder de toren: een diepe spitse nis van verweerde zandsteen met ronde profielen, onderin de open deur met een korfboog en daarboven een hoog raam. Het vlak erachter staat 0,45 meter terug; daar begint de kerk (TOREN in sintjan.ts). */
const NIS: Gat = { x: 0, b: 3.5, onder: 0, top: 8.3, boog: 2.5, punt: true, leeg: true, kruis: false };
function ingang(k: Bouwer) {
  const D = -0.45, h = TOREN.b / 2, H = NIS.b / 2, ys = NIS.top - NIS.boog!, S: Kleur = [172, 160, 136], T: Kleur = [140, 128, 108], n = 10, boog = (d: number) => boogLijn(NIS, n, d), deur = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return [Math.cos(a) * h, TOREN.top - 0.5 + Math.sin(a) * 0.5]; });
  k.verf(S, MAT.steen); for (const s of [-1, 1]) k.vlak([Math.min(s * h, s * H), 0, D], [Math.max(s * h, s * H), 0, D], [Math.max(s * h, s * H), 4.3, D], [Math.min(s * h, s * H), 4.3, D]); for (let i = 0; i < 8; i++) k.vlak([deur[i][0], deur[i][1], D], [deur[i + 1][0], deur[i + 1][1], D], [deur[i + 1][0], 4.3, D], [deur[i][0], 4.3, D]);
  k.blok(-H, 4.3, D, H, 4.62, D + 0.2, 'abo'); const B = boog(-0.3), R = boog(0); k.verf([30, 32, 38], MAT.lood).vlak([B[0][0], 4.62, D + 0.01], [B[n][0], 4.62, D + 0.01], ...[...B].reverse().map(([x, y]): P => [x, y, D + 0.01])); // het raam: glas in lood tussen twee stijlen
  k.verf(S, MAT.steen); for (let i = 0; i < n; i++) k.vlak([B[i][0], B[i][1], D + 0.02], [B[i + 1][0], B[i + 1][1], D + 0.02], [R[i + 1][0], R[i + 1][1], D + 0.02], [R[i][0], R[i][1], D + 0.02]); for (const s of [-1, 1]) k.vlak([Math.min(s * (H - 0.3), s * H), 4.62, D + 0.02], [Math.max(s * (H - 0.3), s * H), 4.62, D + 0.02], [Math.max(s * (H - 0.3), s * H), ys, D + 0.02], [Math.min(s * (H - 0.3), s * H), ys, D + 0.02]).blok(s * 0.5 - 0.06, 4.62, D, s * 0.5 + 0.06, 7.35, D + 0.13, 'alr'); k.blok(-H + 0.3, 5.9, D, H - 0.3, 5.98, D + 0.09, 'abo');
  for (const [d, z, r] of [[-0.09, -0.32, 0.075], [-0.03, -0.17, 0.09], [0.05, -0.02, 0.075], [0.2, 0.04, 0.05]]) { const A = boog(d); for (const s of [-1, 1]) { const x = s * (H + d); k.verf(S, MAT.steen).ring(x, z, r, r, 0.9, ys, 7).verf(T, MAT.steen).ring(x, z, r * 1.5, r * 1.15, 0.75, 1, 7).ring(x, z, r * 1.1, r * 1.5, ys - 0.12, ys + 0.04, 7); } k.verf(S, MAT.steen); for (let i = 0; i < n; i++) k.staaf([A[i][0], A[i][1], z], [A[i + 1][0], A[i + 1][1], z], r, 5); }
  for (const s of [-1, 1]) k.verf(T, MAT.steen).blok(Math.min(s * (H - 0.16), s * (H + 0.5)), 0, D, Math.max(s * (H - 0.16), s * (H + 0.5)), 0.78, 0.12); blokken(k, -H - 0.62, -H - 0.22, 0.8, ys, [S, T, [122, 108, 90]], 0.75, 41); blokken(k, H + 0.22, H + 0.62, 0.8, ys, [S, T, [122, 108, 90]], 0.75, 47);
}

/** Wijzerplaat: zwart bord met gouden Romeinse cijfers, een minutenring en krullen aan de grote wijzer. */
function wijzerplaat(k: Bouwer, y: number, z: number, r: number) {
  k.verf(ZWART).blok(-r * 1.02, y - r * 1.02, z - 0.1, r * 1.02, y + r * 1.02, z, 'a').verf(GOUD, MAT.glans);
  const streep = (hoek: number, u: number, r0: number, r1: number, d: number) => { const s = Math.sin(hoek), c = Math.cos(hoek), p = (a: number, q: number): P => [s * q + c * a, y + c * q - s * a, z + 0.02]; k.vlak(p(u - d, r0), p(u + d, r0), p(u + d, r1), p(u - d, r1)); };
  for (let i = 0; i < 60; i++) streep((i / 60) * Math.PI * 2, 0, r * 0.93, r * (i % 5 ? 0.97 : 0.99), r * (i % 5 ? 0.008 : 0.016));
  for (let i = 0; i < 12; i++) { const n = [3, 1, 2, 3, 3, 2, 3, 4, 4, 3, 2, 3][i]; for (let j = 0; j < n; j++) streep((i / 12) * Math.PI * 2, (j - (n - 1) / 2) * r * 0.075, r * 0.68, r * 0.88, r * 0.023); }
  k.staaf([0, y, z + 0.06], [r * 0.32, y - r * 0.42, z + 0.06], r * 0.035).staaf([0, y, z + 0.06], [-r * 0.8, y, z + 0.06], r * 0.026).rondel(0, y, z + 0.1, r * 0.075, 8).rondel(r * 0.2, y - r * 0.26, z + 0.1, r * 0.06, 6); // kwart voor vijf: dan staat de zon eind oktober zo laag in het zuidwesten
}

/** Kroonlijst rond het achtkant, met tandjes. */
function kroon(k: Bouwer, r: number, y: number, h: number) { k.verf(ROOM).ring(0, 0, r - 0.22, r - 0.16, y, y + h * 0.4, 8).ring(0, 0, r, r, y + h * 0.62, y + h, 8).schijf(0, y + h, 0, r).ring(0, 0, r - 0.16, r, y + h * 0.6, y + h * 0.62, 8); for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { const a = ((i + 0.5) / 8) * Math.PI * 2, b = ((i + 1.5) / 8) * Math.PI * 2, s = (j + 0.5) / 7, x = Math.cos(a) + (Math.cos(b) - Math.cos(a)) * s, z = Math.sin(a) + (Math.sin(b) - Math.sin(a)) * s, m = (a + b) / 2, t: P = [-Math.sin(m) * 0.07, 0, Math.cos(m) * 0.07], u = r - 0.07, p = (v: number, q: number): P => [x * u + t[0] * v, y + h * q, z * u + t[2] * v]; k.vlak(p(1, 0.36), p(-1, 0.36), p(-1, 0.62), p(1, 0.62)); } }

export function bouwToren(k: Bouwer) {
  const plek = (dx: number, dz: number, hoek: number) => k.matrix(new Matrix4().makeRotationY(DRAAI).setPosition(X, 0, Z).multiply(new Matrix4().makeRotationY(hoek).setPosition(dx, 0, dz))), midden = () => plek(0, 0, 0), kant = (i: number, uit = B) => plek(Math.sin((i * Math.PI) / 2) * uit, Math.cos((i * Math.PI) / 2) * uit, (i * Math.PI) / 2);
  const donker: Kleur[] = [[78, 70, 62], [64, 58, 53], [118, 107, 90], [130, 119, 99], [90, 81, 70], [84, 79, 73]], rood: Kleur[] = [[146, 78, 58], [184, 108, 80], [132, 80, 64]];
  for (let i = 0; i < 4; i++) {
    kant(i); const nis = (x: number, b: number, onder: number, top: number, boog: number, kleur: Kleur, op: Partial<Gat> = {}): Gat => ({ x, b, onder, top, boog, dicht: kleur, kruis: false, ...op });
    // onderbouw: baksteen met hoge blinde nissen, daarboven een verdieping met drie nissen en maaswerk
    const laag = [-2.45, 0, 2.45].map(x => nis(x, 1.5, 8.6, 15.2, 0.75, [116, 74, 62], { rond: true })), mid = [-2.42, 0, 2.42].map(x => nis(x, 1.9, 17.4, 23.9, 1.35, [142, 94, 76]));
    const door = i === 3 ? NIS : i === 1 ? { ...NIS, b: TOREN.oost + 0.3, top: TOREN.oosttop + 0.25, boog: 1.2, punt: false, rond: true } : null; wand(k, -B, B, door ? 8.5 : 0, 16.15, laag, [STEEN, MAT.baksteen], 0.22); if (door) wand(k, -B, B, 0, 8.5, [door], [STEEN, MAT.baksteen], 0.45); if (i === 3) ingang(k); wand(k, -B, B, 16.15, 24.65, mid, [[122, 82, 68], MAT.baksteen], 0.34);
    for (const g of mid) { rand(k, g, 0.2, 0.03, [120, 84, 68], MAT.steen); k.verf([104, 82, 70], MAT.steen); const v = g.top - g.boog!; for (let j = 0; j < 8; j++) { const A = boogLijn(g, 8); k.vlak([A[j][0], v - 0.12, -0.3], [A[j + 1][0], v - 0.12, -0.3], [A[j + 1][0], A[j + 1][1], -0.3], [A[j][0], A[j][1], -0.3]); } maaswerk(k, g, -0.18); }
    k.verf(LICHT, MAT.steen); for (const x of [-1.21, 1.21]) for (let y = 17; y < 22.6; y += 1.9) k.vlak([x - 0.24, y, 0.012], [x + 0.24, y, 0.012], [x + 0.24, y + 0.22, 0.012], [x - 0.24, y + 0.22, 0.012]);
    for (const s of [-1, 1]) { k.verf([168, 156, 132], MAT.steen); for (let y = 0.7, j = 0; y < 24.3; y += 0.62, j++) { const b = j % 2 ? 0.34 : 0.62, x0 = s < 0 ? -B - 0.01 : B - b, x1 = s < 0 ? -B + b : B + 0.01; k.vlak([x0, y, 0.015], [x1, y, 0.015], [x1, y + 0.3, 0.015], [x0, y + 0.3, 0.015]); } }
    // klokkenverdieping: donker verweerde zandsteen, één hoog galmgat tussen twee nissen
    const galm: Gat = { x: 0, b: 1.55, onder: 25.3, top: 30.9, boog: 1.25, galm: true }, zij = [-2.5, 2.5].map(x => nis(x, 1.75, 25.3, 31.3, 1.35, [110, 99, 84]));
    wand(k, -B, B, 24.65, 32.4, [galm, ...zij], [ZAND, MAT.steen], 0.42); rand(k, galm, 0.34, 0.06, [104, 92, 78], MAT.steen); for (const g of zij) { rand(k, g, 0.24, 0.04, [122, 111, 94], MAT.steen); maaswerk(k, g, -0.24, 0.055); k.verf(LICHT, MAT.steen).blok(g.x - 0.05, 25.3, -0.42, g.x + 0.05, 30, -0.2, 'ao'); for (const s of [-1, 1]) k.verf(ZWART).vlak([g.x + s * 0.42 - 0.09, 26.4, -0.405], [g.x + s * 0.42 + 0.09, 26.4, -0.405], [g.x + s * 0.42 + 0.09, 27.8, -0.405], [g.x + s * 0.42 - 0.09, 27.8, -0.405]); }
    for (const [a, b] of [[-B, -3.42], [-1.58, -1.12], [1.12, 1.58], [3.42, B]]) blokken(k, a, b, 24.8, 29.8, donker, 0.72, i * 7 + Math.round(a * 10) + 90); blokken(k, -B, B, 31.4, 32.3, donker, 0.66, i + 300);
    for (const g of [...laag, ...mid]) blokken(k, g.x - g.b / 2, g.x + g.b / 2, g.onder, g.top - g.boog! - 0.2, rood, 0.1, i * 5 + Math.round(g.x * 3 + g.onder), g.onder > 10 ? -0.33 : -0.21);
    // balustrade met open rondjes, een lichte middenpijler en bollen
    kant(i, B + 0.24); const L = B + 0.24; k.verf([124, 111, 95], MAT.steen).blok(-L, 32.95, -0.2, L, 33.12, 0.02, 'ao').blok(-L, 34.0, -0.22, L, 34.2, 0.05, 'a');
    for (const s of [-1, 1]) for (let j = 0; j < 7; j++) { const c = s * (0.72 + j * 0.5), y = 33.56, n = 8, q = (a: number, r: number): P => [c + Math.cos(a) * r, y + Math.sin(a) * r, -0.08]; k.verf([138, 124, 106], MAT.steen); for (let t = 0; t < n; t++) { const a = (t / n) * Math.PI * 2, b = ((t + 1) / n) * Math.PI * 2; k.vlak(q(a, 0.17), q(a, 0.27), q(b, 0.27), q(b, 0.17)); } k.vlak([c - 0.27, 33.1, -0.08], [c - 0.16, 33.1, -0.08], [c - 0.2, 33.4, -0.08], [c - 0.27, 33.5, -0.08]).vlak([c + 0.16, 33.1, -0.08], [c + 0.27, 33.1, -0.08], [c + 0.27, 33.5, -0.08], [c + 0.2, 33.4, -0.08]).vlak([c - 0.27, 33.62, -0.08], [c - 0.2, 33.72, -0.08], [c - 0.16, 34.02, -0.08], [c - 0.27, 34.02, -0.08]).vlak([c + 0.2, 33.72, -0.08], [c + 0.27, 33.62, -0.08], [c + 0.27, 34.02, -0.08], [c + 0.16, 34.02, -0.08]); }
    k.verf([170, 150, 130], MAT.steen).blok(-0.34, 32.8, -0.3, 0.34, 34.24, 0.08, 'o').verf([150, 142, 130], MAT.steen).romp([[34.24, 0.26, 0.26, -0.1], [34.34, 0.12, 0.12, -0.1], [34.42, 0.24, 0.24, -0.1], [34.62, 0.33, 0.33, -0.1], [34.85, 0.24, 0.24, -0.1], [34.95, 0.01, 0.01, -0.1]], 8);
  }
  midden(); k.verf(LICHT, MAT.steen); for (const [y, u, h] of [[16.0, 0.16, 0.3], [24.5, 0.2, 0.3]]) k.blok(-B - u, y, -B - u, B + u, y + h, B + u); k.verf([112, 96, 80], MAT.steen).blok(-B - 0.18, 32.3, -B - 0.18, B + 0.18, 32.5, B + 0.18).blok(-B - 0.42, 32.5, -B - 0.42, B + 0.42, 32.85, B + 0.42);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const x = s * (B + 0.1), z = t * (B + 0.1); k.verf([118, 105, 90], MAT.steen).blok(x - 0.36, 32.85, z - 0.36, x + 0.36, 34.24, z + 0.36, 'o').blok(x - 0.42, 34.24, z - 0.42, x + 0.42, 34.42, z + 0.42, 'o').romp([[34.42, 0.2, 0.2, z, x], [34.6, 0.3, 0.3, z, x], [34.85, 0.34, 0.34, z, x], [35.4, 0.24, 0.24, z, x], [36.05, 0.09, 0.09, z, x], [36.3, 0.01, 0.01, z, x]], 8); }
  // het achtkant van lei met vier klokken
  k.verf(LEI, MAT.lei).ring(0, 0, 3.42, 3.24, 32.85, 38.5, 8); kroon(k, 3.82, 38.35, 0.8);
  for (let i = 0; i < 8; i++) { const h = (i * Math.PI) / 4; plek(0, 0, h); if (i % 2 === 0) wijzerplaat(k, 37.2, 3.16, 1.2); else { k.verf(ZWART); for (const [x, y] of i % 4 === 1 ? [[-0.4, 37.4], [0.45, 36]] : [[0.4, 36.2]]) k.blok(x - 0.34, y - 0.5, 2.6, x + 0.34, y + 0.5, 3.17, 'ao').verf([54, 58, 68]).vlak([x - 0.24, y - 0.4, 3.18], [x + 0.24, y - 0.4, 3.18], [x + 0.24, y + 0.4, 3.18], [x - 0.24, y + 0.4, 3.18]).verf(ZWART); } }
  // open lantaarn met het carillon: loden stijlen die onderaan uitlopen, bogen ertussen en in elk vak drie klokken
  midden(); k.verf(ZWART).ring(0, 0, 1.25, 1.25, 39.15, 42.9, 8).verf(LOOD, MAT.glans);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); k.verf(LOOD, MAT.glans); for (const [r0, r1, d0, d1, y0, y1] of [[3.42, 2.98, 0.34, 0.2, 39.15, 39.95], [2.98, 2.84, 0.2, 0.16, 39.95, 42.9]]) k.ring(c * (r0 + r1) / 2, s * (r0 + r1) / 2, d0, d1, y0, y1, 4);
    const m = (i / 8) * Math.PI * 2, C = Math.cos(m), T = Math.sin(m), q = 2.7, p = (u: number, y: number, r = 0): P => [C * (q + r) - T * u, y, T * (q + r) + C * u], w = 1.02;
    k.verf(LOOD, MAT.glans).vlak(p(w, 40.05, 0.1), p(-w, 40.05, 0.1), p(-w, 40.22, 0.1), p(w, 40.22, 0.1)); for (let j = 0; j < 6; j++) { const y = (t: number) => 42.1 + 0.72 * Math.sqrt(Math.max(0, 1 - t * t)), t0 = -1 + j / 3, t1 = -1 + (j + 1) / 3; k.vlak(p(t1 * w, y(t1 * 0.96)), p(t0 * w, y(t0 * 0.96)), p(t0 * w, 43), p(t1 * w, 43)); }
    for (const [u, y, r] of [[0, 40.3, 0.42], [-0.46, 41.55, 0.25], [0.46, 41.55, 0.25]]) { const [x, , z] = p(u, y, -0.35); k.verf(BRONS, MAT.glans).ring(x, z, r, r * 0.66, y, y + r * 0.7, 8, 0.5, true).ring(x, z, r * 0.66, r * 0.5, y + r * 0.7, y + r * 1.55, 8, 0.5, true).schijf(x, y + r * 1.55, z, r * 0.5); } k.verf([50, 54, 60]).staaf(p(-0.95, 41.42, -0.35), p(0.95, 41.42, -0.35), 0.05, 4).staaf(p(-0.95, 42.12, -0.35), p(0.95, 42.12, -0.35), 0.05, 4);
    if (i % 2) k.staaf(p(0.86, 42.2, 0.2), p(0.98, 40.5, 0.62), 0.03, 3).staaf(p(0.98, 40.5, 0.62), p(0.8, 40.35, 0.3), 0.06, 3);
  }
  kroon(k, 3.42, 42.85, 0.65);
  // loden koepel, tweede lantaarn met uitlopende ribben, de ui met rood-witte luikjes en de spits
  k.verf(LOOD, MAT.glans).ring(0, 0, 3.02, 2.86, 43.5, 43.95, 8).ring(0, 0, 2.86, 2.48, 43.95, 44.4, 8).ring(0, 0, 2.48, 1.9, 44.4, 44.72, 8).schijf(0, 44.72, 0, 1.9);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); k.verf([104, 112, 126], MAT.glans).ring(c * 2.98, s * 2.98, 0.13, 0.1, 43.5, 44.5, 4).romp([[44.5, 0.05, 0.05, s * 2.98, c * 2.98], [44.62, 0.15, 0.15, s * 2.98, c * 2.98], [44.82, 0.13, 0.13, s * 2.98, c * 2.98], [45.05, 0.01, 0.01, s * 2.98, c * 2.98]], 6); k.verf(LOOD, MAT.glans); for (const [r0, r1, y0, y1, d] of [[2.0, 1.62, 44.72, 45.5, 0.17], [1.62, 1.36, 45.5, 46.9, 0.14]]) { const t = d; k.vlak([c * r0 - s * t, y0, s * r0 + c * t], [c * r0 + s * t, y0, s * r0 - c * t], [c * r1 + s * t, y1, s * r1 - c * t], [c * r1 - s * t, y1, s * r1 + c * t]).vlak([c * r0 + s * t, y0, s * r0 - c * t], [c * (r0 - 0.4) + s * t, y0, s * (r0 - 0.4) - c * t], [c * (r1 - 0.3) + s * t, y1, s * (r1 - 0.3) - c * t], [c * r1 + s * t, y1, s * r1 - c * t]).vlak([c * (r0 - 0.4) - s * t, y0, s * (r0 - 0.4) + c * t], [c * r0 - s * t, y0, s * r0 + c * t], [c * r1 - s * t, y1, s * r1 + c * t], [c * (r1 - 0.3) - s * t, y1, s * (r1 - 0.3) + c * t]); } }
  k.verf(LOOD, MAT.glans).ring(0, 0, 1.3, 1.42, 46.55, 47.3, 8).ring(0, 0, 1.55, 1.5, 47.2, 47.36, 8).ring(0, 0, 1.5, 1.02, 47.36, 48.1, 8).ring(0, 0, 1.02, 0.86, 48.1, 48.62, 8).ring(0, 0, 0.96, 0.96, 48.62, 48.74, 8).romp([[48.7, 0.82, 0.82], [49.1, 1.14, 1.14], [49.6, 1.4, 1.4], [50.1, 1.42, 1.42], [50.6, 1.18, 1.18], [51.05, 0.78, 0.78], [51.5, 0.46, 0.46], [52.1, 0.26, 0.26], [52.9, 0.15, 0.15]], 8);
  for (let i = 0; i < 4; i++) { plek(0, 0, (i * Math.PI) / 2 + 0.39); k.verf(LOOD, MAT.glans).blok(-0.3, 49.75, 0.6, 0.3, 50.6, 1.5, 'ao').drie([-0.38, 50.6, 1.56], [0.38, 50.6, 1.56], [0, 50.95, 1.4]).verf(ROOD).vlak([-0.24, 49.82, 1.51], [0.24, 49.82, 1.51], [0.24, 50.55, 1.51], [-0.24, 50.55, 1.51]).verf(WIT).drie([-0.22, 49.84, 1.52], [0.22, 49.84, 1.52], [0, 50.18, 1.52]).drie([0.22, 50.53, 1.52], [-0.22, 50.53, 1.52], [0, 50.18, 1.52]).verf([104, 112, 126], MAT.glans).ring(0, 1.4, 0.05, 0.1, 50.9, 51.05, 5).ring(0, 1.4, 0.1, 0.01, 51.05, 51.35, 5); }
  midden(); k.verf(GOUD, MAT.glans).romp([[53.1, 0.1, 0.1], [53.25, 0.28, 0.28], [53.45, 0.34, 0.34], [53.68, 0.26, 0.26], [53.8, 0.08, 0.08]], 10); const IJ: Kleur = [36, 36, 40]; k.verf(IJ, MAT.glans).staaf([0, 52.8, 0], [0, 58.25, 0], 0.05, 4);
  k.staaf([-1.12, 56.2, 0], [1.12, 56.2, 0], 0.035, 4); for (const [a, b] of [[[-0.62, 56.2], [0, 56.82]], [[0, 56.82], [0.62, 56.2]], [[0.62, 56.2], [0, 55.58]], [[0, 55.58], [-0.62, 56.2]]]) k.staaf([a[0], a[1], 0], [b[0], b[1], 0], 0.03, 3); for (const s of [-1, 1]) k.staaf([s * 1.12, 56.06, 0], [s * 1.12, 56.34, 0], 0.03, 3);
  // de haan: hij wijst naar het zuidwesten, waar de wind vandaan komt
  plek(0, 0, -0.7); k.verf(GOUD, MAT.glans).romp([[58.25, 0.1, 0.05, 0, 0.02], [58.42, 0.3, 0.09, 0, 0], [58.6, 0.26, 0.08, 0, 0.06], [58.78, 0.1, 0.05, 0, 0.26], [58.96, 0.09, 0.05, 0, 0.3], [59.05, 0.01, 0.01, 0, 0.3]], 7).vlak([0.36, 58.86, 0], [0.5, 58.9, 0], [0.36, 58.95, 0]).verf(GOUD, MAT.glans); for (const [x, y, u, v] of [[-0.5, 59.0, -0.2, 58.5], [-0.66, 58.8, -0.26, 58.42], [-0.62, 58.55, -0.24, 58.36]]) k.vlak([u, v, 0], [x + 0.14, y, 0], [x, y - 0.08, 0], [u - 0.06, v - 0.1, 0]);
}
