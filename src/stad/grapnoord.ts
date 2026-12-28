// Vijf grapjes langs de routes Kleiweg en hofjes en Tuinen achter de kerk: een laars in de klei, een vlecht uit de Vrouwetoren, een hofje voor eenden, een muis op school en een denker op een kaas.
// Alles is zelf gemaakt. Waar ze staan: src/stad/verstopt.ts. Wat erbij gezegd wordt: src/spel/vondsten.ts.
import type { Matrix4 } from 'three';
import { MAT, type Bouwer, type Kleur, type Schijf } from './bouwer';
import { buis, ei, GOUD, HOUT, kaas, KAAS, lid, ROZE, STAAL, TAU, WIT, ZWART } from './grapfiguren';
import { eend, op, stand, type Plaats, type V3 } from './grapvormen';
import { tekst } from './letters';
import { bol } from './rond';

const bordje = (b: Bouwer, s: string[], x: number, y: number, z: number, br: number, h: number, letter: number, plank: Kleur, inkt: Kleur, spatie = 0.32) => { b.verf(plank).blok(x - br / 2, y - h / 2, z - 0.035, x + br / 2, y + h / 2, z).verf(inkt); s.forEach((r, i) => tekst(b, r, x, y + ((s.length - 1) / 2 - i) * letter * 1.45 - letter / 2, z + 0.006, letter, spatie)); };

/** Een rubberlaars van twee meter, vastgezogen in de klei onder de Kleiweg. De sok hangt er nog half uit. */
export function laars(k: Bouwer, los: Bouwer, p: Plaats) {
  const KLEI: Kleur = [104, 82, 62], NAT: Kleur = [82, 64, 48], G: Kleur = [52, 96, 58], ROND = Array.from({ length: 16 }, (_, i) => (i / 16) * TAU);
  op(k, p).verf(KLEI).net([[0, 1.25, 1.35, 0.15], [0.09, 1.05, 1.15, 0.15], [0.2, 0.72, 0.86, 0.18], [0.3, 0.46, 0.62, 0.2], [0.31, 0.05, 0.05, 0.2]], ROND, (h, y) => ({ r: 0.1 * Math.sin(h * 3 + y * 9) + 0.05 * Math.sin(h * 7), k: Math.sin(h * 5 + y * 20) > 0.3 ? NAT : KLEI }));
  const m = stand(p, 0, 0.02, -0.08, 0.1, 0.35, 0.09); k.matrix(m).verf(G, MAT.glans).net([[0.05, 0.3, 0.62, 0.3], [0.28, 0.31, 0.62, 0.28], [0.46, 0.28, 0.5, 0.2], [0.62, 0.26, 0.34, 0.06], [0.85, 0.255, 0.29, 0.01], [1.25, 0.28, 0.31], [1.7, 0.32, 0.35], [1.98, 0.33, 0.36]], ROND, undefined, { hoekig: 2.3 });
  los.matrix(m).verf([206, 196, 150], MAT.glans).ring(0, 0, 0.35, 0.35, 1.86, 1.99, 16, 0.5, true).verf([26, 34, 28]).schijf(0, 1.9, 0, 0.33, 16).verf([38, 72, 44], MAT.glans).ring(0, 0, 0.29, 0.29, 0.98, 1.04, 16, 0.5, true); for (const s of [-1, 1]) los.verf([206, 196, 150], MAT.glans).staaf([s * 0.34, 1.62, 0], [s * 0.36, 2.08, 0], 0.025, 5);
  const sok: V3[] = [[0.12, 1.86, 0.1], [0.16, 2.12, 0.2], [0.18, 2.1, 0.42], [0.18, 1.86, 0.5], [0.2, 1.6, 0.52], [0.24, 1.42, 0.6]]; for (let i = 1; i < sok.length; i++) { los.verf(i % 2 ? [196, 44, 42] : WIT, MAT.doek); buis(los, m, sok[i - 1], sok[i], 0.085, 0.085, 8); bol(los, ...sok[i], 0.085, 8, 4); }
  los.verf(KLEI); for (const [x, y, z, r] of [[0.32, 0.6, 0.15, 0.06], [-0.26, 0.75, 0.2, 0.05], [0.05, 0.5, 0.84, 0.09], [-0.2, 0.42, 0.7, 0.07]]) bol(los, x, y, z, r, 7, 4);
  // de klinkers liggen eruit
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 1.12 + 0.3 * ((i * 0.618) % 1); los.matrix(stand(p, Math.cos(a) * r, 0.05 + 0.03 * (i % 3), 0.15 + Math.sin(a) * r, 0.35 * Math.sin(i * 1.7), a * 1.9, 0.3 * Math.cos(i * 2.3))).verf(i % 3 ? [150, 92, 70] : [126, 78, 62], MAT.mat).blok(-0.1, -0.03, -0.05, 0.1, 0.03, 0.05); }
  op(los, p, -0.98, 0, 0.3, 0.12).verf(HOUT).blok(-0.035, 0, -0.06, 0.035, 1.55, -0.02); bordje(los, ['PAS OP', 'KLEI'], 0, 1.34, 0, 0.8, 0.5, 0.15, [240, 232, 206], [150, 30, 32]);
}

/** Zij woont in de toren en heeft haar haar alvast laten zakken: elf meter vlecht, met een strik. Het nulpunt is de vensterbank. */
export function vlecht(b: Bouwer) {
  const H: Kleur = [230, 178, 70], D: Kleur = [204, 148, 48], HUID: Kleur = [238, 196, 166], z = (y: number) => 0.16 + 0.36 * Math.min(1, -y / 4.8), M = stand({ x: 0, y: 0, h: 0, w: 0 });
  b.matrix(M).verf([70, 104, 156], MAT.doek); ei(b, 0, 0.1, 0.02, 0.24, 0.2, 0.13, 12, 6); b.verf(HUID, MAT.dier); ei(b, 0, 0.46, 0.1, 0.115, 0.15, 0.13, 12, 7); b.verf(H, MAT.dier); ei(b, 0, 0.53, 0.05, 0.15, 0.15, 0.14, 12, 6); ei(b, -0.13, 0.36, 0.07, 0.05, 0.2, 0.08, 8, 5); ei(b, 0.13, 0.36, 0.07, 0.05, 0.2, 0.08, 8, 5);
  b.verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(b, s * 0.045, 0.48, 0.22, 0.016, 6, 4); b.verf([186, 60, 62], MAT.dier); ei(b, 0, 0.405, 0.222, 0.035, 0.014, 0.012, 7, 4); b.verf(HUID, MAT.dier); lid(b, M, [[0.2, 0.14, 0.06], [0.3, 0.02, 0.16], [0.14, 0.04, 0.24]], [0.05, 0.042, 0.04], 6);
  const n = 34; for (let i = 0; i < n; i++) { const y = 0.12 - i * 0.312, s = i % 2 ? 1 : -1; b.verf(i % 2 ? H : D, MAT.dier); ei(b, s * 0.07, y, z(Math.min(0, y)) + 0.05, 0.135, 0.25, 0.11, 8, 5); }
  const y = 0.12 - n * 0.312; b.verf([184, 34, 40], MAT.doek).ring(0, z(y) + 0.05, 0.13, 0.13, y + 0.02, y + 0.14, 10); for (const s of [-1, 1]) { ei(b, s * 0.19, y + 0.09, z(y) + 0.14, 0.15, 0.09, 0.04, 8, 5); b.vlak([s > 0 ? 0.02 : -0.16, y - 0.24, z(y) + 0.18], [s > 0 ? 0.16 : -0.02, y - 0.24, z(y) + 0.18], [s > 0 ? 0.05 : 0.01, y + 0.08, z(y) + 0.18], [s > 0 ? -0.01 : -0.05, y + 0.08, z(y) + 0.18]); } b.verf(H, MAT.dier); ei(b, 0, y - 0.16, z(y) + 0.05, 0.12, 0.24, 0.1, 8, 5);
}

/** Een woonark voor eenden op leeftijd: drie huisjes rond een tuintje met een pomp, met de naam hoog aan de poort. */
export function eendenhof(b: Bouwer, m: Matrix4) {
  const S: Kleur = [150, 84, 64], R: Kleur = [206, 96, 58], G: Kleur = [38, 78, 58], F = 0.62, nul: Plaats = { x: 0, y: 0, h: 0, w: 0 }, bij = (x: number, y: number, z: number, w: number) => m.clone().multiply(stand(nul, x, y, z, 0, w));
  b.matrix(m).verf(G, MAT.glans).vlak([-1.3, -0.2, 0.92], [1.3, -0.2, 0.92], [1.42, F - 0.06, 1.04], [-1.42, F - 0.06, 1.04]).vlak([1.3, -0.2, -0.92], [-1.3, -0.2, -0.92], [-1.42, F - 0.06, -1.04], [1.42, F - 0.06, -1.04]).vlak([1.3, -0.2, 0.92], [1.3, -0.2, -0.92], [1.42, F - 0.06, -1.04], [1.42, F - 0.06, 1.04]).vlak([-1.3, -0.2, -0.92], [-1.3, -0.2, 0.92], [-1.42, F - 0.06, 1.04], [-1.42, F - 0.06, -1.04]);
  b.verf([236, 230, 212]).blok(-1.46, F - 0.07, -1.08, 1.46, F, 1.08, 'o').verf([116, 90, 62]); for (let i = 0; i < 9; i++) b.vlak([-1.38, F + 0.004, -0.8 + i * 0.225], [1.38, F + 0.004, -0.8 + i * 0.225], [1.38, F + 0.004, -1 + i * 0.225], [-1.38, F + 0.004, -1 + i * 0.225]); for (const x of [-0.9, -0.3, 0.3, 0.9]) { const z = 0.92 + 0.12 * 0.62 + 0.012; b.verf([214, 176, 88], MAT.glans).rondel(x, 0.3, z, 0.11, 12).verf([255, 214, 140], MAT.lamp).rondel(x, 0.3, z + 0.006, 0.08, 12); }
  for (const [x, z, w, br] of [[0, -0.62, 0, 1.24], [-0.98, 0.06, Math.PI / 2, 1.3], [0.98, 0.06, -Math.PI / 2, 1.3]] as const) { // plaatselijk: de voorkant naar +z
    const d = 0.26, h = 0.52, t = 0.86, l = br / 2; b.matrix(bij(x, F, z, w)).verf(S, MAT.pleister).blok(-l, 0, -d, l, h, d, 'ob').drie([l, h, d], [l, h, -d], [l, t, 0]).drie([-l, h, -d], [-l, h, d], [-l, t, 0]).verf(R, MAT.lei).vlak([-l - 0.05, h - 0.05, d + 0.07], [l + 0.05, h - 0.05, d + 0.07], [l + 0.05, t + 0.02, 0], [-l - 0.05, t + 0.02, 0]).vlak([l + 0.05, h - 0.05, -d - 0.07], [-l - 0.05, h - 0.05, -d - 0.07], [-l - 0.05, t + 0.02, 0], [l + 0.05, t + 0.02, 0]);
    b.verf(WIT).blok(-l, h - 0.08, d, l, h - 0.02, d + 0.05, 'a').verf(S, MAT.pleister).blok(-l * 0.5 - 0.07, t - 0.12, -0.07, -l * 0.5 + 0.07, t + 0.16, 0.07, 'o');
    for (const s of [-1, 1]) { b.verf(WIT).rondel(s * l * 0.52, 0.27, d + 0.008, 0.145, 14).blok(s * l * 0.52 - 0.145, 0, d, s * l * 0.52 + 0.145, 0.27, d + 0.008, 'alrbo').verf([30, 26, 26]).rondel(s * l * 0.52, 0.27, d + 0.014, 0.112, 14).vlak([s * l * 0.52 - 0.112, 0, d + 0.014], [s * l * 0.52 + 0.112, 0, d + 0.014], [s * l * 0.52 + 0.112, 0.27, d + 0.014], [s * l * 0.52 - 0.112, 0.27, d + 0.014]); }
    b.verf(WIT).blok(-0.09, 0.14, d, 0.09, 0.36, d + 0.01, 'a').verf([255, 206, 132], MAT.lamp).vlak([-0.07, 0.16, d + 0.014], [0.07, 0.16, d + 0.014], [0.07, 0.34, d + 0.014], [-0.07, 0.34, d + 0.014]);
  }
  b.matrix(m).verf([88, 132, 62]).ring(0, 0.2, 0.46, 0.46, F, F + 0.03, 18).schijf(0, F + 0.03, 0.2, 0.46, 18).verf(G, MAT.glans).ring(0, 0.2, 0.06, 0.05, F + 0.03, F + 0.43, 8).ring(0, 0.2, 0.08, 0.02, F + 0.43, F + 0.53, 8).staaf([0, F + 0.33, 0.2], [0, F + 0.29, 0.36], 0.02, 5).staaf([0, F + 0.41, 0.2], [0.2, F + 0.23, 0.12], 0.014, 4);
  b.verf(G, MAT.glans); for (const s of [-1, 1]) b.ring(s * 1.06, 0.94, 0.045, 0.04, F, 2.42, 7).ring(s * 1.06, 0.94, 0.07, 0.005, 2.42, 2.58, 7); bordje(b, ['HOFJE VAN KWAAK'], 0, 2.18, 0.98, 2.2, 0.4, 0.2, [244, 238, 220], [38, 62, 48], 0.2); b.verf(G).blok(-1.14, 1.95, 0.94, 1.14, 1.98, 0.99).blok(-1.14, 2.38, 0.94, 1.14, 2.41, 0.99);
  for (const [x, y, z, w, s] of [[0.3, F + 0.03, 0.34, 0.5, 0.9], [-0.28, F + 0.03, 0.08, -0.6, 0.9], [0.05, F + 0.86, -0.62, 0.2, 0.85], [-0.62, F, 0.86, 1.2, 0.8], [0, 2.4, 0.96, -0.3, 0.8]]) eend(b, bij(x, y, z, w).multiply(stand(nul, 0, 0, 0, 0, 0, 0, s)));
}

/** De schoolbank met het krijtbord erachter. */
export function klas(k: Bouwer, los: Bouwer, p: Plaats) {
  const N: Kleur = [122, 78, 46]; op(k, p).verf(N); for (const s of [-1, 1]) k.blok(s * 0.56 - 0.04, 0, 0.06, s * 0.56 + 0.04, 0.66, 0.5, 'b').blok(s * 0.56 - 0.05, 0, -0.62, s * 0.56 + 0.05, 0.07, 0.56, 'b'); k.blok(-0.6, 0.34, -0.62, 0.6, 0.4, -0.3).blok(-0.6, 0.4, -0.66, 0.6, 0.86, -0.6);
  k.matrix(stand(p, 0, 0.68, 0.28, 0.2)).verf([146, 96, 56]).blok(-0.66, -0.05, -0.26, 0.66, 0.03, 0.28); los.matrix(stand(p, 0, 0.71, 0.28, 0.2)).verf([250, 246, 230]); for (const s of [-1, 1]) los.blok(s > 0 ? 0.01 : -0.34, 0.005, -0.16, s > 0 ? 0.34 : -0.01, 0.035, 0.22); los.verf([92, 84, 96]); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { if (s > 0 && i > 2) continue; const z = -0.11 + i * 0.05; los.vlak([s * 0.175 - 0.13, 0.038, z + 0.012], [s * 0.175 + (i % 3 ? 0.13 : 0.08), 0.038, z + 0.012], [s * 0.175 + (i % 3 ? 0.13 : 0.08), 0.038, z], [s * 0.175 - 0.13, 0.038, z]); }
  los.verf([32, 40, 64], MAT.glans).ring(0.5, -0.16, 0.06, 0.045, 0.02, 0.13, 10).verf(ZWART).schijf(0.5, 0.131, -0.16, 0.04, 10); kaas(los, stand(p, -0.5, 0.75, 0.2, 0.2), 0.13, 0.08, KAAS, 14);
  los.matrix(stand(p, 0.98, 0, 0.16, 0, -0.3)).verf([150, 36, 40]).blok(-0.22, 0, -0.16, 0.22, 0.09, 0.16).verf([40, 78, 112]).blok(-0.2, 0.09, -0.15, 0.2, 0.19, 0.14).verf([212, 160, 60]).blok(-0.17, 0.19, -0.13, 0.19, 0.26, 0.13).verf([246, 240, 224]); for (const [y, h] of [[0.015, 0.06], [0.105, 0.07], [0.2, 0.05]]) los.vlak([-0.19, y, 0.163], [0.19, y, 0.163], [0.19, y + h, 0.163], [-0.19, y + h, 0.163]);
  op(k, p, 0, 0, -1.02).verf(N); for (const s of [-1, 1]) k.staaf([s * 0.86, 0, 0.12], [s * 0.62, 2.5, -0.14], 0.035, 5); k.staaf([0, 0, -0.75], [0, 2.45, -0.16], 0.035, 5); k.matrix(stand(p, 0, 1.78, -1.03, -0.09)).verf([146, 96, 56]).blok(-0.98, -0.62, -0.05, 0.98, 0.62, 0).verf([34, 52, 46]).vlak([-0.9, -0.54, 0.004], [0.9, -0.54, 0.004], [0.9, 0.54, 0.004], [-0.9, 0.54, 0.004]);
  los.matrix(stand(p, 0, 1.78, -1.03, -0.09)).verf([240, 240, 230]); tekst(los, 'LOF DER', 0, 0.13, 0.012, 0.27, 0.34); tekst(los, 'KAAS', 0, -0.36, 0.012, 0.36, 0.34); los.blok(-0.6, -0.7, 0, -0.44, -0.66, 0.06).verf([206, 80, 70]).blok(0.3, -0.7, 0, 0.42, -0.66, 0.06);
}
/** De muis met de baret van een geleerde, die aan zijn meesterwerk schrijft. */
export function erasmuis(b: Bouwer, m: Matrix4) {
  const V0: Kleur = [150, 134, 124], T: Kleur = [42, 34, 40], BONT: Kleur = [112, 74, 48]; b.matrix(m).verf(T, MAT.doek); ei(b, 0, 0.66, 0, 0.24, 0.3, 0.2, 14, 7); b.verf(BONT, MAT.dier); ei(b, 0, 0.88, 0.02, 0.19, 0.09, 0.16, 12, 5); b.verf(V0, MAT.dier); ei(b, 0, 1.06, 0.06, 0.155, 0.15, 0.17, 13, 7); ei(b, 0, 1.03, 0.22, 0.07, 0.06, 0.1, 9, 5); b.verf(ROZE, MAT.dier); bol(b, 0, 1.045, 0.325, 0.03, 7, 4);
  for (const s of [-1, 1]) { b.verf(V0, MAT.dier); ei(b, s * 0.17, 1.19, 0, 0.12, 0.125, 0.028, 12, 6); b.verf(ROZE, MAT.dier).rondel(s * 0.17, 1.19, 0.032, 0.085, 12); b.verf(ZWART, MAT.glans); bol(b, s * 0.075, 1.1, 0.195, 0.027, 7, 5); b.verf(ZWART, MAT.dier); for (const j of [-1, 1]) b.staaf([s * 0.05, 1.03, 0.27], [s * 0.24, 1.03 + j * 0.03, 0.25], 0.004, 3); }
  b.verf([26, 24, 30], MAT.doek).matrix(m.clone().multiply(stand({ x: 0, y: 0, h: 0, w: 0 }, 0, 1.2, 0.02, -0.12, 0, 0.1))); const plat: Schijf[] = [[0, 0.15, 0.15], [0.03, 0.24, 0.24], [0.08, 0.25, 0.25], [0.13, 0.18, 0.18], [0.14, 0.01, 0.01]]; b.romp(plat, 14); b.matrix(m).verf(T, MAT.doek); lid(b, m, [[-0.2, 0.82, 0.02], [-0.32, 0.72, 0.22], [-0.18, 0.76, 0.42]], [0.085, 0.09, 0.06], 8); b.verf(V0, MAT.dier); bol(b, -0.15, 0.76, 0.46, 0.05, 7, 5);
}
/** Zijn schrijfpoot met de ganzenveer. */
export function veer(b: Bouwer, m: Matrix4) {
  b.matrix(m).verf([42, 34, 40], MAT.doek); lid(b, m, [[0.2, 0.82, 0.02], [0.34, 0.74, 0.22], [0.2, 0.79, 0.4]], [0.085, 0.09, 0.06], 8); b.verf([150, 134, 124], MAT.dier); bol(b, 0.17, 0.79, 0.45, 0.05, 7, 5); b.verf([246, 244, 238]).staaf([0.15, 0.74, 0.5], [0.3, 1.32, 0.38], 0.008, 4); for (const s of [-1, 1]) b.vlak([0.19, 0.93, 0.462], [0.19 + s * 0.05, 0.99, 0.455], [0.3 + s * 0.045, 1.3, 0.39], [0.3, 1.34, 0.38]).vlak([0.3, 1.34, 0.379], [0.3 + s * 0.045, 1.3, 0.389], [0.19 + s * 0.05, 0.99, 0.454], [0.19, 0.93, 0.461]);
}

/** Hij zit op een kaas en komt er niet uit. */
export function denker(k: Bouwer, los: Bouwer, p: Plaats) {
  const S: Kleur = [160, 154, 140], B: Kleur = [92, 68, 42], D: Kleur = [66, 48, 30], schaal = 1.35, m = stand(p, 0, 0.86, -0.1, 0, 0, 0, schaal);
  op(k, p).verf(S, MAT.steen).blok(-1.05, 0, -1, 1.05, 0.14, 1.2, 'o').blok(-0.92, 0.14, -0.92, 0.92, 0.78, 1.08, 'o').blok(-0.98, 0.78, -0.98, 0.98, 0.86, 1.14, ''); kaas(k, m, 0.6, 0.42, KAAS, 26); k.matrix(m).verf(B, MAT.glans);
  ei(k, 0, 0.54, -0.02, 0.2, 0.15, 0.18, 12, 6); lid(k, m, [[0, 0.56, -0.05], [0, 0.84, 0.04], [0, 1.04, 0.16]], [0.18, 0.2, 0.17], 12); ei(k, 0, 1.07, 0.15, 0.27, 0.11, 0.13, 12, 6); lid(k, m, [[0, 1.12, 0.19], [0, 1.22, 0.27]], [0.085, 0.08], 8); ei(k, 0, 1.35, 0.32, 0.125, 0.16, 0.145, 12, 7); for (const s of [-1, 1]) ei(k, s * 0.255, 1.06, 0.16, 0.1, 0.1, 0.1, 9, 6);
  for (const s of [-1, 1]) { k.verf(B, MAT.glans); lid(k, m, [[s * 0.1, 0.52, 0.04], [s * 0.16, 0.6, 0.6], [s * 0.15, 0.1, 0.7]], [0.105, 0.088, 0.055], 9); ei(k, s * 0.15, 0.035, 0.77, 0.055, 0.04, 0.13, 8, 4); }
  lid(k, m, [[0.25, 1.06, 0.16], [0.04, 0.76, 0.56], [0.01, 1.15, 0.45]], [0.092, 0.076, 0.055], 9); ei(k, 0, 1.19, 0.45, 0.065, 0.055, 0.065, 8, 5); lid(k, m, [[-0.25, 1.06, 0.16], [-0.27, 0.78, 0.4], [-0.02, 0.69, 0.62]], [0.092, 0.076, 0.055], 9);
  los.matrix(m).verf(D, MAT.glans); ei(los, 0, 1.43, 0.28, 0.136, 0.115, 0.15, 10, 5); ei(los, 0, 1.35, 0.465, 0.021, 0.04, 0.024, 6, 4); for (const s of [-1, 1]) ei(los, s * 0.052, 1.39, 0.443, 0.036, 0.014, 0.017, 6, 4);
  op(los, p).verf(GOUD, MAT.glans).blok(-0.7, 0.26, 1.08, 0.7, 0.66, 1.095, 'a').verf([48, 36, 24]); tekst(los, 'JONG,', 0, 0.5, 1.1, 0.1); tekst(los, 'BELEGEN OF OUD?', 0, 0.32, 1.1, 0.1, 0.26); los.verf(STAAL, MAT.glans); for (const s of [-1, 1]) for (const y of [0.3, 0.62]) los.rondel(s * 0.66, y, 1.1, 0.015, 6);
}
