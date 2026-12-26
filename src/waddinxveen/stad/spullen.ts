// Wat er in Waddinxveen op straat, in de tuinen, in de wei en langs de kade staat: lantaarns, klikobakken, trampolines, brievenbussen, geparkeerde auto's, koeien en jachten. Waar het staat kiest tools/waddinxveen/leven.py.
// Elke vorm staat rechtop om zijn eigen plek; de voorkant is +z.
import { LEEG, type Groep, type Plek, type Spul } from '../../stad/aankleding';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { groep } from '../../stad/leven';
import { abri, afval, bloem, bord, glas, kast, mast, paal, picknick, post, vlag, wijzer } from '../../delft/stad/spulvormen';

/** De soorten in plekken.txt vanaf 7; 1 tot en met 4 zijn die van Gouda. */
export const SPUL = { hoog: 5, laag: 6, boog: 7, afval: 10, paal: 11, bloem: 12, vlag: 13, wijzer: 14, picknick: 15, abri: 16, kaart: 17, post: 20, kast: 21, glas: 22, kliko: 23, trampoline: 24, jacht: 25, koe: 26, schaap: 27, reiger: 28, auto: 30, droog: 31, moes: 32, schommel: 33, steiger: 34, kas: 35 } as const;
type P = [number, number, number];
const STAAL: Kleur = [150, 156, 158], ANTRACIET: Kleur = [64, 70, 74], WIT: Kleur = [255, 255, 255], ZWART: Kleur = [24, 26, 28], LICHT: Kleur = [255, 232, 196];
const doos = () => new Bouwer();

/** Een lantaarn zoals ze langs de Brugweg staan: een slanke mast die bovenin naar de weg toe buigt (+x). */
function boogmast() {
  const b = doos().verf(STAAL, MAT.glans).ring(0, 0, 0.12, 0.1, 0, 0.9, 8, 0, true).ring(0, 0, 0.075, 0.05, 0.9, 5.1, 7, 0, true), R = 1.15, n = 7, Q = (i: number): P => { const a = (i / n) * (Math.PI / 2); return [R - Math.cos(a) * R, 5.1 + Math.sin(a) * R * 0.92, 0]; };
  for (let i = 0; i < n; i++) b.staaf(Q(i), Q(i + 1), 0.045, 6); b.staaf(Q(n), [R + 0.3, Q(n)[1] - 0.01, 0], 0.045, 6); const y = Q(n)[1];
  b.verf(ANTRACIET, MAT.glans).vlak([R + 0.2, y - 0.05, 0.1], [R + 0.95, y - 0.05, 0.15], [R + 0.95, y + 0.03, 0.12], [R + 0.2, y + 0.07, 0.07]).vlak([R + 0.95, y - 0.05, -0.15], [R + 0.2, y - 0.05, -0.1], [R + 0.2, y + 0.07, -0.07], [R + 0.95, y + 0.03, -0.12]).vlak([R + 0.2, y + 0.07, 0.07], [R + 0.95, y + 0.03, 0.12], [R + 0.95, y + 0.03, -0.12], [R + 0.2, y + 0.07, -0.07]).vlak([R + 0.95, y - 0.05, 0.15], [R + 0.95, y - 0.05, -0.15], [R + 0.95, y + 0.03, -0.12], [R + 0.95, y + 0.03, 0.12]);
  return b.verf(LICHT, MAT.lamp).vlak([R + 0.28, y - 0.052, -0.09], [R + 0.92, y - 0.052, -0.13], [R + 0.92, y - 0.052, 0.13], [R + 0.28, y - 0.052, 0.09]).bouw();
}
/** De lamp van zoveel Nederlandse woonstraten: een grijze paal met een kegel van melkglas en een plat hoedje. */
function kegel() {
  const b = doos().verf(STAAL, MAT.glans).ring(0, 0, 0.075, 0.065, 0, 0.9, 7, 0, true).ring(0, 0, 0.05, 0.04, 0.9, 3.66, 7, 0, true).ring(0, 0, 0.06, 0.075, 3.66, 3.78, 8);
  b.verf(LICHT, MAT.lamp).ring(0, 0, 0.07, 0.215, 3.78, 4.2, 10, 0, true); return b.verf(ANTRACIET, MAT.glans).ring(0, 0, 0.275, 0.275, 4.2, 4.235, 12).ring(0, 0, 0.275, 0.05, 4.235, 4.36, 12, 0.5, true).ring(0, 0, 0.05, 0.015, 4.36, 4.4, 8).bouw();
}
/** Een container op wielen; de deksel krijgt de kleur van de groep (groen voor tuinafval, blauw voor papier, oranje voor plastic, grijs voor de rest). */
function kliko() {
  const b = doos(), B: P[] = [[-0.21, 0.07, 0.22], [0.21, 0.07, 0.22], [0.21, 0.07, -0.18], [-0.21, 0.07, -0.18]], T: P[] = [[-0.28, 0.93, 0.33], [0.28, 0.93, 0.33], [0.28, 0.98, -0.32], [-0.28, 0.98, -0.32]]; b.verf([70, 76, 78], MAT.glans);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.vlak(B[i], B[j], T[j], T[i]); } b.verf(WIT, MAT.glans); const D: P[] = [[-0.3, 0.93, 0.37], [0.3, 0.93, 0.37], [0.3, 0.99, -0.35], [-0.3, 0.99, -0.35]], U: P[] = [[-0.27, 0.99, 0.32], [0.27, 0.99, 0.32], [0.27, 1.07, -0.3], [-0.27, 1.07, -0.3]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.vlak(D[i], D[j], U[j], U[i]); } b.vlak(U[0], U[1], U[2], U[3]); b.verf(ZWART).staaf([-0.31, 0.1, -0.27], [-0.23, 0.1, -0.27], 0.1, 9).staaf([0.23, 0.1, -0.27], [0.31, 0.1, -0.27], 0.1, 9).staaf([-0.25, 0.99, -0.4], [0.25, 0.99, -0.4], 0.018, 4);
  return b.verf([214, 216, 214], MAT.glans).vlak([-0.09, 0.62, 0.297], [0.09, 0.62, 0.297], [0.09, 0.78, 0.32], [-0.09, 0.78, 0.32]).bouw();
}
/** Een trampoline met een net eromheen; de rand is blauw of groen. */
function trampoline() {
  const b = doos(), n = 12, R = 1.75, op = (i: number, r: number, y: number): P => [Math.cos((i / n) * 2 * Math.PI) * r, y, Math.sin((i / n) * 2 * Math.PI) * r]; b.verf(ZWART).schijf(0, 0.8, 0, R - 0.24, n);
  b.verf(WIT); for (let i = 0; i < n; i++) b.vlak(op(i + 1, R - 0.26, 0.84), op(i + 1, R, 0.84), op(i, R, 0.84), op(i, R - 0.26, 0.84)).vlak(op(i, R, 0.74), op(i + 1, R, 0.74), op(i + 1, R, 0.84), op(i, R, 0.84));
  b.verf([150, 156, 160], MAT.glans); for (let i = 0; i < n; i += 2) b.staaf(op(i, R, 0), op(i, R, 2.55), 0.022, 4); for (const y of [2.5, 1.7]) for (let i = 0; i < n; i++) b.staaf(op(i, R - 0.02, y), op(i + 1, R - 0.02, y), y > 2 ? 0.02 : 0.006, 3); b.verf([40, 42, 44]); for (let i = 1; i < n * 2; i += 2) b.staaf(op(i / 2, R - 0.03, 0.84), op(i / 2, R - 0.03, 2.5), 0.006, 3); return b.bouw();
}
const HOUT: Kleur = [142, 108, 78], meng = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Een droogmolen met de was eraan. */
function droogmolen() {
  const b = doos().verf([176, 182, 186], MAT.glans).staaf([0, 0, 0], [0, 2.05, 0], 0.022, 5), h = (r: number) => 1.3 + r * 0.6, A = (i: number, r: number): P => [Math.cos(i * 1.5708 + 0.4) * r, h(r), Math.sin(i * 1.5708 + 0.4) * r]; for (let i = 0; i < 4; i++) { b.staaf([0, 1.3, 0], A(i, 1.2), 0.012, 3); for (const r of [0.6, 0.9, 1.16]) b.staaf(A(i, r), A(i + 1, r), 0.004, 3); }
  const lap = (i: number, r: number, t: number, breed: number, l: number, k: Kleur) => { const p = meng(A(i, r), A(i + 1, r), t), q = meng(A(i, r), A(i + 1, r), t + breed), P0: P = [p[0], p[1] - l, p[2]], Q0: P = [q[0], q[1] - l, q[2]]; b.verf(k, MAT.doek).vlak(P0, Q0, q, p).vlak(Q0, P0, p, q); };
  lap(0, 1.16, 0.08, 0.8, 1.02, [238, 238, 232]); lap(1, 1.16, 0.1, 0.32, 0.62, [70, 104, 150]); lap(1, 1.16, 0.5, 0.34, 0.6, [204, 84, 70]); lap(2, 1.16, 0.12, 0.72, 0.95, [214, 196, 160]); lap(3, 1.16, 0.06, 0.26, 0.55, [236, 236, 236]); lap(3, 1.16, 0.38, 0.24, 0.5, [92, 140, 110]); lap(3, 1.16, 0.68, 0.24, 0.58, [226, 176, 74]); lap(0, 0.9, 0.2, 0.5, 0.7, [120, 150, 176]); lap(2, 0.9, 0.15, 0.4, 0.55, [200, 120, 130]); return b.bouw();
}
/** Een moestuinbak met kool, sla en prei op rijen, en bonen tegen een paar stokken. */
function moestuin() {
  const b = doos().verf(HOUT); for (const s of [-1, 1]) b.blok(-1.4, 0, s * 0.72 - 0.03, 1.4, 0.3, s * 0.72 + 0.03, 'o').blok(s * 1.4 - 0.03, 0, -0.72, s * 1.4 + 0.03, 0.3, 0.72, 'o'); b.verf([64, 50, 40]).vlak([-1.37, 0.25, 0.69], [1.37, 0.25, 0.69], [1.37, 0.25, -0.69], [-1.37, 0.25, -0.69]);
  for (let i = 0; i < 5; i++) { const x = -1.12 + i * 0.36; b.verf([104, 146, 96]).ring(x, 0.42, 0.06, 0.17, 0.25, 0.37, 6, i).ring(x, 0.42, 0.17, 0.05, 0.37, 0.46, 6, i); b.verf(i % 2 ? [120, 62, 84] : [142, 172, 74]).ring(x + 0.1, 0.02, 0.05, 0.14, 0.25, 0.36, 6, i).ring(x + 0.1, 0.02, 0.14, 0.03, 0.36, 0.42, 6, i); b.verf([88, 128, 92]).ring(x, -0.42, 0.025, 0.1, 0.25, 0.68, 4, i); }
  b.verf([168, 140, 100]); for (const z of [-0.45, 0.45]) for (const x of [0.78, 1.24]) b.staaf([x, 0.2, z], [1.01, 1.75, z * 0.25], 0.012, 3); b.verf(WIT, MAT.plant); for (const s of [-1, 1]) b.plant([[0.72, 0.25, s * 0.42], [1.32, 0.25, s * 0.42], [1.22, 1.6, s * 0.14], [0.82, 1.6, s * 0.14]], 1, false, false); return b.bouw();
}
/** Een schommel met twee zitjes. */
function schommel() {
  const b = doos().verf([150, 112, 78]).staaf([-1.35, 2.1, 0], [1.35, 2.1, 0], 0.05, 5); for (const s of [-1, 1]) for (const z of [-1, 1]) b.staaf([s * 1.42, 0, z * 0.85], [s * 1.28, 2.14, 0], 0.045, 5);
  for (const [x, a] of [[-0.6, 0.35], [0.6, -0.12]]) { const y = 2.1 - Math.cos(a) * 1.62, z = Math.sin(a) * 1.62; b.verf([64, 66, 68]); for (const s of [-1, 1]) b.staaf([x + s * 0.2, 2.08, 0], [x + s * 0.2, y, z], 0.007, 3); b.verf([196, 62, 48]).blok(x - 0.24, y - 0.03, z - 0.1, x + 0.24, y, z + 0.1); } return b.bouw();
}
/** Een vlonder aan de sloot; het water ligt aan de kant van +z. */
function steiger() {
  const b = doos(); for (let i = 0; i < 9; i++) { const t = 0.86 + 0.2 * ((i * 5) % 4) / 3; b.verf([148 * t, 118 * t, 90 * t]).blok(-0.95, 0.04, -0.7 + i * 0.24, 0.95, 0.09, -0.49 + i * 0.24, 'o'); } b.verf([92, 74, 58]); for (const s of [-1, 1]) b.staaf([s * 0.86, -1.6, 1.36], [s * 0.86, 0.5, 1.36], 0.06, 6).staaf([s * 0.86, 0, -0.7], [s * 0.86, 0, 1.4], 0.05, 4); return b.verf([206, 60, 48]).ring(0.86, 1.36, 0.066, 0.066, 0.4, 0.5, 6).bouw();
}
/** Een tuinkasje: een wit geraamte met beslagen glas, en een tafel met potten. */
function kas() {
  const b = doos(), B = 1, D = 1.35, G = 1.5, T = 2.12, R: Kleur = [186, 206, 198]; b.verf([150, 98, 78], MAT.baksteen).blok(-B, 0, -D, B, 0.3, D, 'bo'); b.verf(R, MAT.glans); for (const s of [-1, 1]) b.vlak(...(s > 0 ? [[B, 0.3, D], [B, 0.3, -D], [B, G, -D], [B, G, D]] : [[-B, 0.3, -D], [-B, 0.3, D], [-B, G, D], [-B, G, -D]]) as [P, P, P, P]).vlak(...(s > 0 ? [[B, G, D], [B, G, -D], [0, T, -D], [0, T, D]] : [[-B, G, -D], [-B, G, D], [0, T, D], [0, T, -D]]) as [P, P, P, P]);
  b.vlak([-B, 0.3, D], [B, 0.3, D], [B, G, D], [-B, G, D]).drie([-B, G, D], [B, G, D], [0, T, D]).vlak([B, 0.3, -D], [-B, 0.3, -D], [-B, G, -D], [B, G, -D]).drie([B, G, -D], [-B, G, -D], [0, T, -D]); b.verf([244, 246, 244], MAT.glans);
  for (let i = 0; i <= 4; i++) { const z = -D + (i / 4) * 2 * D; for (const s of [-1, 1]) b.staaf([s * B, 0.3, z], [s * B, G, z], 0.022, 4).staaf([s * B, G, z], [0, T, z], 0.022, 4); } for (const s of [-1, 1]) { b.staaf([s * B, G, -D], [s * B, G, D], 0.025, 4); for (const x of [-0.4, 0.4]) b.staaf([x, 0.02, s * D], [x, 1.86, s * D], 0.022, 4); } b.staaf([0, T, -D], [0, T, D], 0.03, 4);
  b.verf([88, 128, 74]); for (const [x, z, h] of [[-0.6, 0.4, 0.9], [0.55, -0.5, 1.1], [0.6, 0.6, 0.7]]) b.ring(x, z, 0.16, 0.05, 0.3, 0.3 + h, 5); return b.bouw();
}
/** Het affiche in het bushokje: de hefbrug met een drone erboven bij ondergaande zon. */
const affiche = () => abri(v => {
  const T: Kleur = [66, 96, 82], D: Kleur = [36, 52, 50], rond = (x: number, y: number, r: number, k: Kleur, plat = 1) => v(k, ...Array.from({ length: 12 }, (_, i): [number, number] => [x + Math.cos((i / 12) * 6.2832) * r, y + Math.sin((i / 12) * 6.2832) * r * plat]));
  v([244, 170, 92], [-0.5, -0.5], [0.5, -0.5], [0.5, 0.05], [-0.5, 0.05]); v([236, 126, 86], [-0.5, 0.05], [0.5, 0.05], [0.5, 0.44], [-0.5, 0.44]); v([92, 82, 128], [-0.5, 0.44], [0.5, 0.44], [0.5, 0.8], [-0.5, 0.8]); rond(0.02, -0.2, 0.2, [255, 226, 150]); v([34, 82, 112], [-0.5, -0.8], [0.5, -0.8], [0.5, -0.46], [-0.5, -0.46]); v([250, 206, 128], [-0.1, -0.78], [0.12, -0.78], [0.06, -0.5], [-0.03, -0.5]);
  for (const s of [-1, 1]) { v(T, [s * 0.3 - 0.045, -0.5], [s * 0.3 + 0.045, -0.5], [s * 0.3 + 0.035, 0.42], [s * 0.3 - 0.035, 0.42]); v(D, [s * 0.4 - 0.1, -0.56], [s * 0.4 + 0.1, -0.56], [s * 0.4 + 0.1, -0.42], [s * 0.4 - 0.1, -0.42]); } v(T, [-0.36, 0.38], [0.36, 0.38], [0.36, 0.44], [-0.36, 0.44]); v(D, [-0.26, 0.02], [0.26, 0.02], [0.26, 0.09], [-0.26, 0.09]);
  for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rond(-0.04 + a * 0.15, 0.62 + c * 0.055, 0.085, [245, 245, 240], 0.36); v([245, 245, 240], [-0.13, 0.585], [0.05, 0.585], [0.07, 0.67], [-0.15, 0.67]);
});

/** De palen waar je tegenaan kunt vliegen: straal en hoogte per soort. */
export const HOOG: Record<number, [number, number]> = { [SPUL.hoog]: [0.13, 9.1], [SPUL.laag]: [0.16, 4.4], [SPUL.boog]: [0.13, 6.2], [SPUL.vlag]: [0.1, 7.5], [SPUL.wijzer]: [0.1, 2.8] };
/** Deksels van klikobakken: tuinafval, papier, plastic en de rest. */
const DEKSEL: Kleur[] = [[74, 142, 76], [54, 104, 170], [238, 130, 44], [92, 98, 102]], KLEP: Kleur[] = [[70, 120, 78], [58, 100, 160], [222, 136, 52], [150, 154, 156]], RAND: Kleur[] = [[44, 92, 168], [62, 138, 76], [44, 92, 168]], ROMP: Kleur[] = [[34, 56, 92], [232, 232, 226], [40, 74, 62], [118, 34, 40], [36, 40, 46]];
const KOEIEN: Spul[] = ['koe', 'koegraast', 'koeligt'];

export function meubilair(plekken: Plek[]): Groep[] {
  const van = (s: number) => plekken.filter(p => p.soort === s), staat = (s: number, tint?: (p: Plek, i: number) => Kleur, maat?: (i: number) => number, h = 0, l = van(s)) => l.map((p, i) => ({ x: p.x, y: p.y, h, w: p.hoek, tint: tint?.(p, i), maat: maat?.(i) })), wisselt = (i: number, m: number) => { const v = Math.sin(i * 91.7 + m * 47.3) * 43758.5453; return v - Math.floor(v); };
  const beest = (spul: Spul, l: Plek[], van_: number, bij: number) => groep(LEEG, staat(0, undefined, i => van_ + bij * wisselt(i, 3), 0, l), { spul });
  return [
    groep(mast(9, 1.6), staat(SPUL.hoog), { ver: 340, lamp: true }), groep(kegel(), staat(SPUL.laag), { ver: 210, zacht: 20, lamp: true }), groep(boogmast(), staat(SPUL.boog), { ver: 260, zacht: 20, lamp: true }),
    groep(afval(), staat(SPUL.afval), { ver: 90, zacht: 10 }), groep(paal(), staat(SPUL.paal), { ver: 90, zacht: 10 }), groep(bloem(), staat(SPUL.bloem), { ver: 110, zacht: 12 }), groep(vlag(), staat(SPUL.vlag), { ver: 260 }), groep(wijzer(), staat(SPUL.wijzer), { ver: 100, zacht: 10 }), groep(picknick(), staat(SPUL.picknick), { ver: 120, zacht: 12 }), groep(affiche(), staat(SPUL.abri), { ver: 220 }), groep(bord(), staat(SPUL.kaart), { ver: 100, zacht: 10 }), groep(post(), staat(SPUL.post), { ver: 110, zacht: 12 }), groep(kast(), staat(SPUL.kast), { ver: 110, zacht: 12 }), groep(glas(), staat(SPUL.glas, (_, i) => KLEP[i % 4]), { ver: 120, zacht: 12 }),
    groep(kliko(), staat(SPUL.kliko, p => DEKSEL[Math.round(p.extra) % 4]), { ver: 95, zacht: 10 }), groep(trampoline(), staat(SPUL.trampoline, (_, i) => RAND[i % 3]), { ver: 150, zacht: 14 }),
    groep(droogmolen(), staat(SPUL.droog), { ver: 130, zacht: 14, stijl: 'goud' }), groep(moestuin(), staat(SPUL.moes), { ver: 120, zacht: 14 }), groep(schommel(), staat(SPUL.schommel), { ver: 140, zacht: 14 }), groep(steiger(), staat(SPUL.steiger), { ver: 170, zacht: 16 }), groep(kas(), staat(SPUL.kas), { ver: 200, zacht: 18 }),
    groep(LEEG, staat(SPUL.jacht, (_, i) => ROMP[i % 5], undefined, -1.1), { spul: 'jacht' }), ...KOEIEN.map((spul, i) => beest(spul, van(SPUL.koe).filter(p => Math.round(p.extra) === i), 0.94, 0.12)), beest('schaap', van(SPUL.schaap), 0.88, 0.2), beest('reiger', van(SPUL.reiger), 0.95, 0.1),
  ].filter(g => g.plek.length);
}
