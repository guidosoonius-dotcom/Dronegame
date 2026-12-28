// Achtentwintig kleine Goudse grapjes, verstopt langs de negen routes. Alles is zelf gemaakt en alleen voor het oog: niets staat waar je vliegt.
// De figuren staan in grapfiguren.ts en grapnoord.ts, de teksten in src/spel/vondsten.ts, het bordje in de bibliotheek hangt in biebwerk.ts en de mensen erbij staan in extra.ts.
import { Matrix4, type BufferGeometry } from 'three';
import { HOEK, kaart, STIL, TERRAS } from './bieb';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { bouwDrone } from './drone';
import { buis, donut, ei, gids, GOUD, hond, HOUT, kaas, KAAS, kabouter, lid, muis, neemOver, olifant, roeiboot, STAAL, STEEN, TAU, vaas, WIT, ZWART } from './grapfiguren';
import { denker, eendenhof, erasmuis, klas, laars, veer, vlecht } from './grapnoord';
import { kat, op, stand, type Plaats, type Roerend, type V3 } from './grapvormen';
import { spits } from './gevelhulp';
import { wand } from './landmarks';
import { tekst } from './letters';
import { bol } from './rond';
import { DRAAI, kaart as kerkplek } from './sintjan';

const inBieb = (u: number, v: number, h: number, w: number): Plaats => { const [x, y] = kaart(u, v); return { x, y, h, w: HOEK + w }; };
/** In de Sint-Jan, in de maten van de kerk; `w` is waar het naar kijkt, met een kwart slag voor het koor. */
const inKerk = (u: number, v: number, h: number, w: number): Plaats => { const [x, y] = kerkplek(u, v); return { x, y, h, w: DRAAI + w }; };
/** Waar het verstopt zit, met de voorkant naar waar je vandaan komt. Het water ligt op -1,1. */
export const VERSTOPT = {
  muizen: { x: 154.35, y: 78.85, h: 0, w: 0.405 }, schaal: { x: 55, y: 69.5, h: 0, w: -0.8 }, siroop: { x: 57, y: 116, h: 13.4, w: 2.45 }, rolmaat: { x: 110.2, y: -82.16, h: 27.95, w: 0.045 },
  gondel: { x: 161.75, y: -93.45, h: 5.3, w: 0.55 }, hok: { x: 54.5, y: -100.7, h: 0, w: 1.28 }, wijzer: { x: 200.5, y: 3.5, h: 0, w: 0 }, oorkonde: { x: 58.8, y: 15, h: 6.6, w: 2.83 }, sneeuwpop: { x: 27, y: 30, h: 0, w: -0.45 },
  bezorger: { x: -62, y: -192.5, h: 0, w: 0.5 }, olifant: { x: 17, y: -136.3, h: 0, w: -0.1 }, pijp: { x: 24, y: -81, h: 9.5, w: -0.24 }, turf: { x: -94.6, y: 75.3, h: 0, w: -2.75 },
  zon: { x: 82.5, y: -244.8, h: 15, w: -1.4 }, badkuip: { x: 138, y: -257.5, h: -1.1, w: -2.5 }, wieg: { x: 61, y: -169, h: -1.1, w: 0.6 },
  regenboog: { x: 376.8, y: 96.8, h: 0, w: -1.79 }, vrijheid: { x: 361.8, y: 43, h: -1.1, w: 2.5 }, kabouters: { x: 349.5, y: -50, h: 0, w: 2.22 },
  denker: { x: 90, y: -130.5, h: 0, w: 1.77 }, erasmuis: { x: 272, y: -112.5, h: 0, w: 2.83 }, laars: { x: -8.5, y: 271.5, h: 0, w: 0.21 }, eendenhof: { x: 11.4, y: 156.9, h: -1.1, w: -1.07 }, vlecht: { x: -120.1, y: 225.53, h: 12.45, w: -3.107 },
  kerkmuis: inKerk(13, 3.7, 0, 1.9), glas: inKerk(41.1, 22.6, 9.7, Math.PI),
  bed: inBieb(9.3, 61.7, TERRAS.vloer + 0.02, 0), stil: inBieb(STIL.u, STIL.v, STIL.h, Math.PI),
} satisfies Record<string, Plaats>;
const V = VERSTOPT, ROOD: Kleur = [178, 36, 40], GROEN: Kleur = [38, 78, 58], KLEI: Kleur = [236, 230, 218], CHOCO: Kleur = [84, 48, 30], STEENROOD: Kleur = [122, 70, 56], NUL: Plaats = { x: 0, y: 0, h: 0, w: 0 };
const T = (x = 0, y = 0, z = 0, kx = 0, ky = 0, kz = 0, maat = 1) => stand(NUL, x, y, z, kx, ky, kz, maat), sin = Math.sin, cos = Math.cos;
const maak = (f: (b: Bouwer) => void) => (): BufferGeometry => { const b = new Bouwer(); f(b); return b.bouw(); };
/** Een plek op de kaart naast het grapje: `x` naar rechts en `z` naar voren. */
export const naast = (p: Plaats, x: number, z: number): [number, number] => [p.x + x * cos(p.w) + z * sin(p.w), p.y + x * sin(p.w) - z * cos(p.w)];
/** Een plank met tekst: het midden op (x, y), `b` breed en `h` hoog. */
const bord = (b: Bouwer, s: string, x: number, y: number, z: number, br: number, h: number, letter: number, plank: Kleur, inkt: Kleur) => { b.verf(plank).blok(x - br / 2, y - h / 2, z - 0.03, x + br / 2, y + h / 2, z).verf(inkt); tekst(b, s, x, y - letter / 2, z + 0.006, letter); return b; };

// ---------------------------------------------------------------- de binnenstad
/** De muizen lopen een ovaal op de kade: twee rechte stukken van `l` en twee bochten met straal `r`. Geeft x, z en de richting. */
const BAAN = { l: 5, r: 1.1 }, ROND = 2 * BAAN.l + TAU * BAAN.r;
export function spoor(s: number): V3 {
  const { l, r } = BAAN, bocht = Math.PI * r; s = ((s % ROND) + ROND) % ROND; if (s < l) return [r, s - l / 2, 0]; s -= l; if (s < bocht) return [r * cos(s / r), l / 2 + r * sin(s / r), -s / r]; s -= bocht; if (s < l) return [-r, l / 2 - s, -Math.PI]; s = (s - l) / r; return [-r * cos(s), -l / 2 - r * sin(s), -Math.PI - s];
}
const draaf = (voor: number, wip: number, hop = 0.045) => (t: number) => { const [x, z, r] = spoor(t * 1.35 + voor), a = sin(t * 9 + wip); return stand(V.muizen, x, Math.abs(a) * hop, z, a * 0.02, r, cos(t * 9 + wip) * 0.025); };
const VACHT: Kleur[] = [[126, 116, 112], [150, 122, 98], [104, 100, 104], [138, 126, 118], [116, 98, 84], [142, 132, 126]];
const kaasdief = maak(b => { kaas(b, T(0, 0.43, 0), 0.86, 0.44, KAAS, 28, true); [[-0.74, 0.42], [0.74, 0.42], [-0.72, -0.44], [0.72, -0.44]].forEach(([x, z], i) => muis(b, T(x, 0, z), VACHT[i])); });

/** Weegschaal voor de Waag: een kaas tegen een kat die te lang op de markt is geweest. De balk wiebelt nog wat na. */
const ARM = 2.05, SPIL = 3.2, KETTING = 1.72, wip = (t: number) => 0.05 * sin(t * 0.8) + 0.022 * sin(t * 2.1);
const schotel = (f: (b: Bouwer) => void) => maak(b => { for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; b.verf(GOUD, MAT.glans).staaf([cos(a) * 0.86, -KETTING, sin(a) * 0.86], [0, -0.05, 0], 0.016, 4); } b.verf([196, 158, 78], MAT.glans).ring(0, 0, 0.5, 0.9, -KETTING - 0.17, -KETTING, 24, 0.5, true).schijf(0, -KETTING - 0.12, 0, 0.62, 24).ring(0, 0, 0.9, 0.9, -KETTING, -KETTING + 0.04, 24, 0.5, true); f(b); });
const schaalbalk = maak(b => {
  const m = T(); b.matrix(m).verf(GROEN, MAT.glans); for (const s of [-1, 1]) { buis(b, m, [0, 0, 0], [s * ARM, 0, 0], 0.095, 0.05, 9); b.staaf([s * 1.15, 0.03, 0], [0, 0.46, 0], 0.03, 5); b.verf(GOUD, MAT.glans); bol(b, s * ARM, 0, 0, 0.085, 9, 6); b.verf(GROEN, MAT.glans); } b.verf(GOUD, MAT.glans); bol(b, 0, 0.52, 0, 0.11, 9, 6); b.rondel(0, 0, 0.13, 0.17, 16).staaf([0, 0, 0.12], [0, -0.7, 0.12], 0.02, 4);
});
function weegschaal(k: Bouwer) {
  op(k, V.schaal).verf(STEEN, MAT.steen).ring(0, 0, 1, 0.96, 0, 0.24, 8).schijf(0, 0.24, 0, 0.96, 8).ring(0, 0, 0.74, 0.68, 0.24, 0.46, 8).schijf(0, 0.46, 0, 0.68, 8).verf(GROEN, MAT.glans).ring(0, 0, 0.4, 0.18, 0.46, 0.95, 14, 0.5, true).ring(0, 0, 0.13, 0.11, 0.95, 3, 12, 0.5, true).verf(GOUD, MAT.glans).ring(0, 0, 0.2, 0.2, 0.93, 1.02, 14).ring(0, 0, 0.17, 0.17, 1.9, 1.96, 12).ring(0, 0, 0.18, 0.18, 2.94, 3.02, 12).schijf(0, 3.02, 0, 0.18, 12).verf(GROEN, MAT.glans).blok(-0.14, 3, -0.1, 0.14, 3.24, 0.1);
}

/** Een siroopwafel van ruim drie meter die op een schoorsteen ligt warm te worden, schuin naar je toe. */
function siroop(k: Bouwer, los: Bouwer) {
  op(k, V.siroop).verf(STEENROOD, MAT.baksteen).blok(-0.7, 0, -0.55, 0.7, 2.85, 0.55, 'o').verf([150, 142, 126], MAT.steen).blok(-0.82, 2.85, -0.67, 0.82, 3.02, 0.67).verf([186, 92, 58], MAT.mat).ring(0, 0, 0.5, 0.42, 3.02, 3.42, 14, 0.5, true);
  const R = 1.65, m = stand(V.siroop, 0, 3.66, 0, 0.44), rand = (y: number, r: number): [number, number, number] => [y, r, r]; los.matrix(m).verf([198, 128, 58], MAT.mat).romp([rand(-0.2, R - 0.06), rand(-0.15, R), rand(-0.07, R), rand(-0.02, R - 0.05)], 36).verf([112, 52, 18], MAT.glans).ring(0, 0, R - 0.03, R - 0.03, -0.06, 0.06, 36, 0.5, true).verf([198, 128, 58], MAT.mat).romp([rand(0.02, R - 0.05), rand(0.07, R), rand(0.15, R), rand(0.2, R - 0.06)], 36).verf([176, 106, 44]).schijf(0, 0.175, 0, R - 0.05, 36);
  los.matrix(m.clone().multiply(T(0, 0, 0, 0, 0.785))).verf([222, 156, 78], MAT.mat); for (let i = -4; i <= 4; i++) { const o = i * 0.355, h = Math.sqrt((R - 0.05) ** 2 - o * o); los.blok(-h, 0.17, o - 0.045, h, 0.225, o + 0.045, 'o').blok(o - 0.045, 0.17, -h, o + 0.045, 0.225, h, 'o'); }
  los.matrix(m).verf([128, 60, 20], MAT.glans); for (const [x, l, r] of [[-0.95, 0.34, 0.05], [-0.42, 0.62, 0.065], [0.1, 0.3, 0.05], [0.55, 0.78, 0.07], [1.05, 0.42, 0.05]]) { const z = Math.sqrt(R * R - x * x) - 0.02; lid(los, m, [[x, 0, z - 0.1], [x, -0.02, z + 0.03], [x, -l, z - l * 0.45]], [r, r * 0.8, r * 1.15], 6); }
}

/** De langste kerk van het land is nagemeten: de rolmaat ligt nog op de nok, met zestig meter lint. */
function rolmaat(k: Bouwer, los: Bouwer) {
  const g: Kleur = [236, 184, 34]; op(k, V.rolmaat); const vorm = (d: number, z: number): V3[] => Array.from({ length: 24 }, (_, i): V3 => { const a = (i / 24) * TAU, q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62; return [q(cos(a)) * (1.25 - d), 1.35 + q(sin(a)) * (1.2 - d), z]; });
  for (const [z0, z1, d, kl] of [[-0.62, 0.62, 0.1, g], [-0.42, 0.42, 0, ZWART]] as [number, number, number, Kleur][]) { const [A, B] = [vorm(d, z0), vorm(d, z1)]; k.verf(kl, MAT.glans); for (let i = 0; i < 24; i++) { const j = (i + 1) % 24; k.vlak(B[i], A[i], A[j], B[j]); } k.vlak(...B).vlak(...[...A].reverse()); }
  op(los, V.rolmaat); for (const s of [1, -1]) { los.matrix(stand(V.rolmaat, 0, 0, 0, 0, s > 0 ? 0 : Math.PI)).verf(ZWART, MAT.mat).rondel(0, 1.4, 0.63, 0.86, 28).verf([244, 240, 228]).rondel(0, 1.4, 0.64, 0.78, 28).verf(ZWART); tekst(los, '123 M', 0, 1.23, 0.65, 0.34); }
  op(los, V.rolmaat); const n = 60, h = 0.5, D = 1.12, plek = (x: number, z: number): V3 => [x, 0.17 - Math.abs(z) * D, z]; for (let i = 0; i < n; i++) { const a = -1.2 - i, c = a - 1, tien = (i + 1) % 10 === 0; for (const s of [-1, 1]) { los.verf(g, MAT.mat); const [p, q, r, t] = [plek(c, 0), plek(a, 0), plek(a, s * h), plek(c, s * h)]; los.vlak(...(s > 0 ? [t, r, q, p] : [p, q, r, t])); los.verf(tien ? ROOD : ZWART); const e = tien ? 0.5 : i % 5 === 4 ? 0.42 : 0.24, d = tien ? 0.24 : 0.09, hoger = ([x, y, z]: V3): V3 => [x, y + 0.02, z], u = [plek(c + d, h * s * (1 - e / h)), plek(c, h * s * (1 - e / h)), plek(c, h * s), plek(c + d, h * s)].map(hoger); los.vlak(...(s > 0 ? [u[2], u[3], u[0], u[1]] : [u[1], u[0], u[3], u[2]])); } }
  los.verf(STAAL, MAT.glans).blok(-n - 1.32, -0.5, -0.5, -n - 1.2, 0.24, 0.5);
}

/** De glazenwasser hangt in een gondel voor een van de hoge ramen van de Sint-Jan. */
function gondel(los: Bouwer) {
  op(los, V.gondel).verf([150, 154, 158], MAT.glans).blok(-1.45, 0, -0.45, 1.45, 0.09, 0.45); los.verf([214, 150, 34], MAT.glans); for (const y of [0.55, 1.05]) los.staaf([-1.45, y, 0.45], [1.45, y, 0.45], 0.025, 5).staaf([-1.45, y, -0.45], [-1.45, y, 0.45], 0.025, 5).staaf([1.45, y, -0.45], [1.45, y, 0.45], 0.025, 5); for (const x of [-1.45, 0, 1.45]) los.staaf([x, 0, 0.45], [x, 1.05, 0.45], 0.028, 5); for (const x of [-1.45, 1.45]) { los.verf([214, 150, 34], MAT.glans).staaf([x, 0, -0.45], [x, 1.05, -0.45], 0.028, 5).staaf([x, 1.05, -0.45], [x, 2, 0], 0.028, 5).staaf([x, 1.05, 0.45], [x, 2, 0], 0.028, 5).verf(ZWART).staaf([x, 2, 0], [x * 0.86, 9.4, -0.75], 0.02, 4); }
  bord(los, 'RAAM 3 VAN 72', 0, 0.6, 0.5, 2.7, 0.44, 0.2, [246, 244, 236], [30, 54, 96]); los.verf([44, 108, 168], MAT.glans).ring(0.95, -0.05, 0.13, 0.17, 0.09, 0.42, 12, 0.5, true).verf(WIT); for (const [x, y, z, r] of [[0.9, 0.44, -0.05, 0.09], [1, 0.45, 0.02, 0.08], [1.02, 0.43, -0.12, 0.07]]) bol(los, x, y, z, r, 7, 4);
}

/** Het hondenhok in de stijl van de buurkerk: steunberen, pinakels, glas in lood en een bot als windvaan. */
function hok(k: Bouwer, los: Bouwer) {
  const p = V.hok, S: [Kleur, number] = [[180, 168, 140], MAT.pleister], D: Kleur = [134, 124, 106], L: Kleur = [78, 84, 96]; op(k, p).verf(D, MAT.steen).blok(-1.15, 0, -1.35, 1.15, 0.12, 1.35, 'o'); k.matrix(stand(p, 0, 0.12, 1.1)); wand(k, -0.85, 0.85, 0, 1.3, [{ x: 0, b: 0.86, onder: 0, top: 1.22, boog: 0.62, punt: true, leeg: true }], S, 0.16); k.verf(...S).vlak([-0.85, 1.3, 0], [0.85, 1.3, 0], [0, 2.55, 0]).verf(ZWART).vlak([-0.42, 0, -0.17], [0.42, 0, -0.17], [0.42, 1.2, -0.17], [-0.42, 1.2, -0.17]); k.verf(WIT, MAT.pleister).rondel(0, 1.72, 0.012, 0.23, 18).verf([40, 54, 92], MAT.lood).rondel(0, 1.72, 0.02, 0.19, 18);
  for (const s of [-1, 1]) { k.matrix(stand(p, s * 0.85, 0.12, 0, 0, (s * Math.PI) / 2)).verf(...S).vlak([-1.1, 0, 0], [1.1, 0, 0], [1.1, 1.3, 0], [-1.1, 1.3, 0]); for (const x of [-0.98, 0, 0.98]) k.verf(...S).blok(x - 0.12, 0, 0, x + 0.12, 0.72, 0.24, 'abo').verf(D, MAT.steen).vlak([x - 0.14, 0.72, 0.26], [x + 0.14, 0.72, 0.26], [x + 0.14, 1.02, 0], [x - 0.14, 1.02, 0]); for (const x of [-0.5, 0.5]) { const kop = (r: number, z: number): V3[] => [[x - r, 0.32, z], [x + r, 0.32, z], [x + r, 0.86, z], [x + r * 0.6, 1.04, z], [x, 1.04 + r * 0.6, z], [x - r * 0.6, 1.04, z], [x - r, 0.86, z]]; k.verf(D, MAT.pleister).vlak(...kop(0.25, 0.012)).verf(ZWART, MAT.lood).vlak(...kop(0.2, 0.02)); }
    k.matrix(stand(p, 0, 0.12, 0)).verf(L, MAT.lei); const a: V3[] = [[s * 1.02, 1.1, 1.2], [s * 1.02, 1.1, -1.2], [0, 2.62, -1.2], [0, 2.62, 1.2]]; k.vlak(...(s > 0 ? a : [...a].reverse())); for (const z of [-1.1, 1.1]) spits(k, s * 0.85, z, 0.09, 1.1, 2.1, D); }
  k.matrix(stand(p, 0, 0.12, 0)).verf(...S).vlak([0.85, 0, -1.1], [-0.85, 0, -1.1], [-0.85, 1.3, -1.1], [0, 2.55, -1.1], [0.85, 1.3, -1.1]).verf(D, MAT.steen).ring(0, 0, 0.24, 0.2, 2.3, 2.95, 4).verf(L, MAT.lei).ring(0, 0, 0.3, 0.02, 2.95, 4.05, 4); los.matrix(stand(p, 0, 4.16, 0, 0, 0.5)).verf(GOUD, MAT.glans).staaf([0, 0, 0], [0, 0.34, 0], 0.018, 5).staaf([-0.24, 0.42, 0], [0.24, 0.42, 0], 0.042, 7); for (const s of [-1, 1]) for (const y of [-0.05, 0.05]) bol(los, s * 0.27, 0.42 + y, 0, 0.062, 7, 5);
  hond(los, stand(p, -0.18, 0.02, 2.15, 0, 0.12, 0, 1.12)); op(los, p, 0.75, 0, 1.95).verf([176, 44, 40], MAT.glans).ring(0, 0, 0.24, 0.19, 0, 0.13, 16, 0.5, true).verf([96, 60, 38]).schijf(0, 0.115, 0, 0.19, 16); op(los, p); bord(los, 'SINT BLAF', 0, 1.5, 1.125, 0.9, 0.17, 0.095, [58, 46, 40], GOUD);
}

/** Wegwijzer bij de Lange Tiendeweg: naar het oosten Klein Amerika, naar het zuiden de Jeruzalemstraat. */
function wijzer(los: Bouwer) {
  op(los, V.wijzer).verf([32, 62, 48], MAT.glans).ring(0, 0, 0.13, 0.1, 0, 0.5, 10).ring(0, 0, 0.06, 0.05, 0.5, 4.05, 9, 0.5, true).verf(GOUD, MAT.glans); bol(los, 0, 4.12, 0, 0.12, 9, 6);
  for (const [s, y, kant, l] of [['AMERIKA', 3.42, 0.23, 2.1], ['JERUZALEM', 2.84, -1.95, 2.5]] as [string, number, number, number][]) { const vorm = (z: number): V3[] => [[0.08, y - 0.22, z], [l - 0.24, y - 0.22, z], [l, y, z], [l - 0.24, y + 0.22, z], [0.08, y + 0.22, z]]; los.matrix(stand(V.wijzer, 0, 0, 0, 0, kant)).verf([244, 240, 226]).vlak(...vorm(0.03)).vlak(...vorm(-0.03).reverse()).verf([32, 62, 48], MAT.glans); const [A, B] = [vorm(0.03), vorm(-0.03)]; A.forEach((q, i) => { const j = (i + 1) % 5; los.vlak(q, B[i], B[j], A[j]); }); los.verf([32, 62, 48], MAT.mat); tekst(los, s, l / 2 - 0.05, y - 0.12, 0.036, 0.25); los.matrix(stand(V.wijzer, 0, 0, 0, 0, kant + Math.PI)).verf([32, 62, 48]); tekst(los, s, -l / 2 + 0.05, y - 0.12, 0.036, 0.25); }
  op(los, V.wijzer, 0, 0, 0, 0.25); bord(los, '5 MIN. LOPEN', 0, 2.32, 0.09, 1.7, 0.28, 0.15, [32, 62, 48], [244, 240, 226]); op(los, V.wijzer, 0, 0, 0, 0.25 - Math.PI); bord(los, '5 MIN. LOPEN', 0, 2.32, 0.09, 1.7, 0.28, 0.15, [32, 62, 48], [244, 240, 226]);
}

/** Naast de stadsrechten van 1272 bij het carillon hangt een drone met zijn eigen oorkonde. */
const oorkonde = maak(b => {
  neemOver(b, T(0, 0, 0, 0, 0, 0, 3.4), bouwDrone([176, 40, 44])); const br = 0.74, P: Kleur = [236, 214, 166], INKT: Kleur = [92, 62, 40]; b.zet().verf(ZWART); for (const s of [-1, 1]) b.staaf([s * 0.3, 0, 0], [s * 0.66, -0.62, 0], 0.012, 4); b.verf(HOUT); for (const [y, r] of [[-0.64, 0.05], [-2.5, 0.06]]) { b.staaf([-br - 0.08, y, 0], [br + 0.08, y, 0], r, 8); b.verf(GOUD, MAT.glans); for (const s of [-1, 1]) bol(b, s * (br + 0.12), y, 0, r * 1.5, 8, 5); b.verf(HOUT); }
  const n = 8, golf = (t: number): [number, number] => [-0.64 - t * 1.86, 0.07 * sin(t * 5.2)]; b.verf(P, MAT.doek); for (let i = 0; i < n; i++) { const [y0, z0] = golf(i / n), [y1, z1] = golf((i + 1) / n); b.vlak([-br, y1, z1], [br, y1, z1], [br, y0, z0], [-br, y0, z0]); } b.verf(ROOD); tekst(b, 'VLIEGRECHT', 0, -1.02, 0.115, 0.145); b.verf(INKT); for (let i = 0; i < 7; i++) { const y = -1.2 - i * 0.135, z = golf((-y - 0.64) / 1.86)[1] + 0.03, l = i === 6 ? 0.1 : 0.56 - 0.05 * (i % 3); b.vlak([-0.58, y - 0.028, z], [l, y - 0.028, z], [l, y + 0.028, z], [-0.58, y + 0.028, z]); }
  b.verf([196, 160, 70], MAT.doek).vlak([0.3, -2.78, 0.1], [0.42, -2.78, 0.1], [0.46, -2.2, 0.1], [0.36, -2.2, 0.1]).verf([168, 24, 28], MAT.glans).rondel(0.4, -2.26, 0.13, 0.17, 16).verf([204, 52, 50], MAT.glans).rondel(0.4, -2.26, 0.14, 0.1, 12);
});

/** Bij kaarslicht wordt het al snel te warm voor een sneeuwpop. */
const gesmolten = maak(b => {
  const S: Kleur = [244, 248, 255], m = T(0, 0, 0, 0, 0, 0, 1.5); b.matrix(m).verf([186, 208, 224], MAT.glans).schijf(0, 0.025, 0.05, 1, 28).verf([208, 224, 236], MAT.glans).schijf(0.35, 0.035, 0.45, 0.42, 20).verf(S); ei(b, 0, 0.16, 0, 0.62, 0.2, 0.54, 18, 8); ei(b, -0.02, 0.4, 0, 0.4, 0.24, 0.36, 16, 8); ei(b, -0.1, 0.78, 0.02, 0.22, 0.2, 0.2, 16, 9); for (const [x, z, r] of [[0.5, 0.35, 0.09], [-0.62, 0.2, 0.07], [0.2, 0.62, 0.06]]) ei(b, x, 0.04, z, r, 0.05, r, 9, 4);
  b.verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(b, -0.1 + s * 0.075, 0.85, 0.19, 0.024, 7, 4); for (let i = 0; i < 5; i++) bol(b, -0.1 + (i - 2) * 0.036, 0.69 - 0.009 * (i - 2) ** 2, 0.195, 0.013, 6, 3); for (const [y, z] of [[0.5, 0.33], [0.38, 0.36], [0.24, 0.5]]) bol(b, 0, y, z, 0.026, 7, 4); b.verf([232, 116, 34], MAT.dier); lid(b, m, [[-0.1, 0.77, 0.19], [-0.09, 0.73, 0.33], [-0.08, 0.63, 0.4]], [0.034, 0.024, 0.006], 7); b.verf([92, 66, 44]).staaf([-0.36, 0.48, 0.02], [-0.72, 0.2, 0.14], 0.016, 5).staaf([0.32, 0.46, 0.02], [0.68, 0.28, 0.2], 0.016, 5);
  for (let i = 0; i < 4; i++) b.verf(i % 2 ? [240, 230, 208] : ROOD, MAT.doek).ring(-0.07, 0.01, 0.25 + 0.012 * i, 0.25 + 0.012 * (i - 1), 0.56 + i * 0.022, 0.582 + i * 0.022, 18, 0.5, true); b.matrix(m.clone().multiply(T(-0.14, 0.93, 0, 0.1, 0, 0.28))).verf([30, 30, 34], MAT.doek).ring(0, 0, 0.26, 0.26, 0, 0.018, 20).schijf(0, 0.018, 0, 0.26, 20).ring(0, 0, 0.155, 0.17, 0.018, 0.27, 18, 0.5, true).schijf(0, 0.27, 0, 0.17, 18).verf(ROOD, MAT.doek).ring(0, 0, 0.162, 0.164, 0.02, 0.07, 18, 0.5, true);
  b.zet(1.75, 0, 0.35).verf([190, 146, 66], MAT.glans).ring(0, 0, 0.5, 0.56, 0, 0.07, 22).schijf(0, 0.07, 0, 0.56, 22).verf([240, 224, 188], MAT.dier).romp([[0.07, 0.27, 0.27], [0.3, 0.24, 0.24], [1.5, 0.23, 0.23], [1.72, 0.25, 0.25], [1.76, 0.2, 0.2]], 18).schijf(0, 1.74, 0, 0.21, 16); for (const [a, l] of [[0.3, 0.5], [1.4, 0.9], [2.5, 0.35], [3.9, 0.7], [5.2, 0.45]]) ei(b, cos(a) * 0.23, 1.7 - l / 2, sin(a) * 0.23, 0.05, l / 2, 0.05, 7, 5); b.verf(ZWART).staaf([0, 1.74, 0], [0, 1.9, 0], 0.018, 4).verf([255, 206, 116], MAT.lamp).romp([[1.84, 0.02, 0.02], [1.92, 0.085, 0.085], [2.02, 0.09, 0.09], [2.18, 0.045, 0.045], [2.34, 0.004, 0.004]], 10);
});

// ---------------------------------------------------------------- langs de Gouwe en de haven
/** De bezorger: een drone die vier keer te klein is voor een hele kaas. */
const bezorger = maak(b => {
  neemOver(b, T(0, 0, 0, 0, 0, 0, 5), bouwDrone([232, 122, 30])); b.zet().verf([196, 176, 132]); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * (Math.PI / 2), [x, z] = [cos(a) * 0.72, sin(a) * 0.72]; b.staaf([x * 0.6, 0, z * 0.6], [x, -1.5, z], 0.016, 4).staaf([x, -1.5, z], [x * 0.96, -1.96, z * 0.96], 0.016, 4).staaf([x * 0.96, -1.96, z * 0.96], [0, -1.98, 0], 0.016, 4); } kaas(b, T(0, -1.95, 0), 0.7, 0.36, KAAS, 24, true); b.zet(); bord(b, 'GOUDA', 0, -1.76, 0.74, 0.7, 0.24, 0.14, [246, 240, 222], ROOD);
});

/** De olifant stoft met zijn plumeau tussen het Gouds plateel. Eén vaas wiebelt al. */
const WANKEL: V3 = [-0.55, 0, 1.75];
function kast(los: Bouwer) {
  const p = V.olifant; olifant(los, stand(p)); [[0.37, 0.74, 1, 0.5], [-0.98, 1.05, 1, 0.92], [1.15, 1.35, 0, 1.2], [1.45, 0.25, 1, 0.84], [-1.4, -0.05, 2, 1.36], [1.2, -0.95, 0, 1], [-1.15, -1.1, 1, 0.8], [0.45, 1.95, 2, 0.95], [-1.65, 0.95, 0, 0.78], [1.95, 0.95, 2, 1.25]].forEach(([x, z, soort, h], i) => vaas(los, stand(p, x, 0, z, 0, i * 1.3), soort, h, i));
}
/** De schoorsteen is een kleipijp van ruim vier meter, en die trekt goed. */
const KOP = { x: 0.78, y: 2.5, scheef: -0.26 };
function pijp(k: Bouwer) {
  const p = V.pijp, m = stand(p); k.matrix(m).verf(KLEI, MAT.pleister); lid(k, m, [[-2.5, -0.15, 0], [-1.6, 0.72, 0], [-0.6, 1.6, 0], [0.3, 2.28, 0], [KOP.x, KOP.y, 0]], [0.095, 0.1, 0.11, 0.13, 0.17], 11);
  k.matrix(stand(p, KOP.x, KOP.y, 0, 0, 0, KOP.scheef)).verf(KLEI, MAT.pleister).romp([[-0.02, 0.17], [0.16, 0.29], [0.45, 0.42], [0.85, 0.48], [1.25, 0.45], [1.6, 0.38]].map(([y, r]): [number, number, number] => [y, r, r]), 20).ring(0, 0, 0.38, 0.3, 1.6, 1.605, 20).ring(0, 0, 0.3, 0.3, 1.6, 1.42, 16).ring(0, 0, 0.11, 0.17, -0.27, 0.05, 10, 0.5, true).verf([188, 176, 156], MAT.pleister).ring(0, 0, 0.405, 0.398, 1.47, 1.51, 20, 0.5, true).verf([38, 28, 24]).schijf(0, 1.44, 0, 0.3, 16).verf([255, 112, 36], MAT.lamp).schijf(0, 1.46, 0.03, 0.16, 9);
}
const rook = maak(b => donut(b.verf([206, 202, 198], MAT.doek), 0, 0.42, 0.1, 22, 8));
const kringel = (van: number) => (t: number) => { const f = (t * 0.13 + van) % 1, groei = (0.7 + f * 1.7) * Math.min(1, f * 9, (1 - f) * 5); return stand(V.pijp, 1.2 + f * 1.3, 4.05 + f * 4.4, 0, 0.16 * sin(t * 0.7 + van * 9), 0, -0.26 - 0.2 * f, Math.max(0.001, groei)); };

/** De turfkraam aan de Turfmarkt. De verkoper zit er al een tijdje. */
function turf(k: Bouwer, los: Bouwer) {
  const p = V.turf, B: Kleur = [54, 40, 32], Z: Kleur = [70, 52, 40]; op(k, p).verf(HOUT); for (const [x, z] of [[-1.35, -0.6], [1.35, -0.6], [-1.35, 0.6], [1.35, 0.6]]) k.blok(x - 0.045, 0, z - 0.045, x + 0.045, z > 0 ? 2.25 : 2.55, z + 0.045, 'o'); k.verf([164, 116, 72]).blok(-1.4, 0.82, -0.55, 1.4, 0.9, 0.55).verf([122, 84, 52]).blok(-1.38, 0.18, 0.5, 1.38, 0.82, 0.54, 'o');
  op(los, p); for (let i = 0; i < 9; i++) { const x0 = -1.5 + i / 3, x1 = x0 + 1 / 3, kl: Kleur = i % 2 ? [236, 228, 206] : [52, 92, 66]; los.verf(kl, MAT.doek).vlak([x0, 2.16, 0.95], [x1, 2.16, 0.95], [x1, 2.66, -0.75], [x0, 2.66, -0.75]).vlak([x0, 1.96, 0.96], [x1, 1.96, 0.96], [x1, 2.16, 0.95], [x0, 2.16, 0.95]); }
  bord(los, 'TURF', 0, 2.94, 0.3, 1.5, 0.56, 0.38, [64, 44, 34], [240, 226, 190]); los.verf(HOUT).staaf([-0.6, 2.4, 0.28], [-0.6, 2.7, 0.28], 0.03, 5).staaf([0.6, 2.4, 0.28], [0.6, 2.7, 0.28], 0.03, 5); bord(los, 'ALLES MOET WEG', 0, 0.52, 0.575, 2.35, 0.34, 0.17, [246, 240, 222], ROOD);
  const blokje = (x: number, y: number, z: number, dwars: boolean, i: number) => { const [a, c] = dwars ? [0.07, 0.17] : [0.17, 0.07], q = 0.012 * ((i * 7) % 5 - 2); los.verf(i % 3 ? B : Z, MAT.mat).blok(x - a + q, y, z - c - q, x + a + q, y + 0.115, z + c - q, 'o'); };
  for (const [sx, sy, sz, lagen, br] of [[-0.78, 0.9, 0, 5, 3], [0.1, 0.9, 0.05, 3, 3], [0.88, 0.9, -0.02, 6, 3], [-1.9, 0, 0.25, 8, 3], [1.85, 0, -0.62, 6, 3]]) for (let l = 0; l < lagen; l++) for (let i = 0; i < br; i++) { const o = (i - (br - 1) / 2) * 0.165; blokje(sx + (l % 2 ? 0 : o), sy + l * 0.12, sz + (l % 2 ? o : 0), l % 2 === 0, l * 5 + i); }
  { const C: V3 = [-1.35, 2.2, 0.6], e: V3 = [-0.62, 2.18, 0.72], f: V3 = [-1.33, 1.42, 0.62], q = (a: V3, c: V3, t: number): V3 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t], D = q(e, f, 0.5); los.verf([226, 226, 222], MAT.doek); for (const g of [e, q(e, f, 0.25), D, q(e, f, 0.75), f]) los.staaf(C, g, 0.0055, 3); for (const t of [0.3, 0.5, 0.7, 0.9]) for (let i = 0; i < 4; i++) los.staaf(q(C, q(e, f, i / 4), t), q(C, q(e, f, (i + 1) / 4), t), 0.005, 3); los.verf(ZWART, MAT.glans); ei(los, -1.02, 1.86, 0.68, 0.045, 0.055, 0.035, 7, 4); } // spinnenweb
  op(los, p, 1.95, 0, 0.3).verf([150, 108, 66]).blok(-0.24, 0, -0.2, 0.24, 0.44, 0.2, 'o'); // de kist waar de verkoper op zit
}

/** Zonnekazen op een plat dak: acht stuks op een schuin rek. */
function zonnekazen(k: Bouwer) {
  const p = V.zon; for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 2.15, z = (r - 0.5) * 2.9; op(k, p, x, 0, z).verf([120, 126, 132], MAT.glans); for (const s of [-1, 1]) k.staaf([s * 0.55, 0, 0.72], [s * 0.55, 1.5, -0.72], 0.035, 4).staaf([s * 0.55, 0, -0.72], [s * 0.55, 1.5, -0.72], 0.035, 4); kaas(k, stand(p, x, 0.72, z + 0.06, 0.8), 0.98, 0.34, i % 3 === 1 ? [222, 146, 40] : KAAS, 26); }
  op(k, p, 0, 0, 2.75); k.verf(HOUT); for (const s of [-1, 1]) k.staaf([s * 1.3, 0, 0], [s * 1.3, 0.9, 0], 0.04, 5); bord(k, 'KAASSPANNING', 0, 0.85, 0.05, 3, 0.5, 0.26, [244, 206, 60], ZWART);
}

/** Een badkuip met een douchegordijn als zeil en een badeend als kapitein. */
const badkuip = maak(b => {
  const E: Kleur = [244, 244, 240], ov = (y: number, r: number, q: number): [number, number, number] => [y, r, q]; b.verf(E, MAT.glans).romp([ov(-0.15, 0.5, 0.2), ov(-0.02, 0.76, 0.34), ov(0.25, 0.9, 0.43), ov(0.58, 0.99, 0.49), ov(0.66, 1.05, 0.54), ov(0.7, 1.02, 0.52)], 26).ring(0, 0, 0.01, 0.01, 0, 0, 3).romp([ov(0.52, 0.94, 0.45), ov(0.7, 1, 0.5)], 26).verf([214, 234, 240], MAT.glans).romp([ov(0.54, 0.95, 0.46), ov(0.555, 0.5, 0.25), ov(0.56, 0.02, 0.02)], 26);
  b.verf([252, 253, 255]); for (let i = 0; i < 20; i++) { const a = i * 2.4, q = 0.3 + 0.62 * ((i * 0.37) % 1), r = 0.09 + 0.05 * (i % 3); ei(b, cos(a) * q * 0.86, 0.58, sin(a) * q * 0.36, r, r * 0.8, r, 9, 5); } b.verf(GOUD, MAT.glans); for (const [x, z] of [[-0.6, 0.3], [0.6, 0.3], [-0.6, -0.3], [0.6, -0.3]]) bol(b, x, -0.1, z, 0.09, 8, 5);
  const m = T(); b.verf(STAAL, MAT.glans); lid(b, m, [[-0.92, 0.45, 0], [-0.94, 2.35, 0], [-0.8, 2.66, 0], [-0.5, 2.72, 0], [-0.32, 2.62, 0]], [0.034, 0.03, 0.028, 0.028, 0.03], 8); b.ring(-0.28, 0, 0.17, 0.05, 2.44, 2.58, 14, 0.5, true).staaf([-0.98, 2.1, 0], [0.95, 2.1, 0], 0.022, 6); for (const z of [-0.1, 0.1]) b.staaf([-0.92, 0.82, z], [-0.8, 0.82, z * 1.6], 0.03, 6); b.verf([150, 200, 226], MAT.glans); for (const [x, z] of [[-0.34, 0.04], [-0.25, -0.05], [-0.22, 0.06], [-0.3, -0.02]]) b.staaf([x, 2.42, z], [x + 0.04, 1.86, z * 2], 0.006, 3);
  const zeil = (u: number, v: number): V3 => [-0.92 + u * 1.82, 2.08 - v * 1.32, 0.02 + 0.4 * sin(Math.PI * Math.min(1, v * 1.15)) * (0.55 + 0.45 * sin(Math.PI * u)) + 0.035 * sin(u * 34)]; for (let i = 0; i < 12; i++) { b.verf(i % 2 ? [242, 244, 246] : [58, 128, 182], MAT.doek); for (let j = 0; j < 6; j++) b.vlak(zeil(i / 12, (j + 1) / 6), zeil((i + 1) / 12, (j + 1) / 6), zeil((i + 1) / 12, j / 6), zeil(i / 12, j / 6)); }
  const G: Kleur = [246, 200, 44], d = T(0.74, 0.72, 0.02, 0, 1.2, 0, 1.25); b.matrix(d).verf(G, MAT.glans); ei(b, 0, 0.09, 0, 0.14, 0.11, 0.2, 14, 7); ei(b, 0, 0.18, -0.19, 0.05, 0.06, 0.06, 8, 5); bol(b, 0, 0.27, 0.1, 0.105, 12, 7); b.verf([236, 110, 34], MAT.glans); ei(b, 0, 0.255, 0.21, 0.055, 0.022, 0.05, 9, 4); b.verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(b, s * 0.05, 0.3, 0.185, 0.017, 6, 4); b.verf(WIT, MAT.doek).ring(0, 0.09, 0.085, 0.115, 0.36, 0.42, 14, 0.5, true).schijf(0, 0.42, 0.09, 0.115, 14).verf([24, 34, 60], MAT.doek).ring(0, 0.09, 0.09, 0.09, 0.335, 0.37, 14, 0.5, true).blok(-0.07, 0.335, 0.16, 0.07, 0.348, 0.24);
  b.zet().verf([190, 136, 80]).staaf([0.25, 0.8, 0.42], [0.62, -0.2, 1.3], 0.024, 6).verf([238, 230, 206]); ei(b, 0.64, -0.24, 1.35, 0.1, 0.06, 0.17, 9, 5);
});

/** Erasmus vertrekt: hij kijkt uit zijn wieg, met baret en ganzenveer. */
const wieg = maak(b => {
  const m = T(0, 0, 0, 0, 0, 0, 1.18); roeiboot(b, m, 3.4, 1.35, 0.52, [34, 84, 74], [-1.15, 0.95]); b.matrix(m).verf([168, 114, 66], MAT.glans); for (const z of [-0.32, 0.32]) b.vlak([-0.8, 0.28, z * 0.8], [0.55, 0.28, z * 0.8], [0.62, 0.78, z], [-0.86, 0.78, z]).vlak([-0.86, 0.78, z], [0.62, 0.78, z], [0.55, 0.28, z * 0.8], [-0.8, 0.28, z * 0.8]); b.vlak([0.55, 0.28, 0.256], [0.55, 0.28, -0.256], [0.62, 0.84, -0.32], [0.62, 0.84, 0.32]).vlak([-0.8, 0.28, -0.256], [-0.8, 0.28, 0.256], [-0.86, 0.8, 0.32], [-0.86, 0.8, -0.32]);
  const boog = (i: number, x: number, r: number): V3 => { const a = (i / 8) * Math.PI; return [x, 0.78 + sin(a) * r * 1.35, cos(a) * r]; }; for (let i = 0; i < 8; i++) { b.verf([150, 98, 54], MAT.glans).vlak(boog(i, -0.9, 0.34), boog(i, -0.42, 0.34), boog(i + 1, -0.42, 0.34), boog(i + 1, -0.9, 0.34)).verf([120, 78, 44]).drie([-0.88, 0.78, 0], boog(i, -0.88, 0.33), boog(i + 1, -0.88, 0.33)); } b.verf(GOUD, MAT.glans); for (let i = 0; i < 8; i++) b.staaf(boog(i, -0.42, 0.345), boog(i + 1, -0.42, 0.345), 0.02, 5);
  b.verf([242, 238, 228], MAT.doek); ei(b, -0.6, 0.8, 0, 0.2, 0.12, 0.26, 12, 6); b.verf([172, 44, 48], MAT.doek); ei(b, 0.12, 0.74, 0, 0.5, 0.16, 0.3, 16, 7); b.verf([242, 238, 228], MAT.doek).ring(-0.16, 0, 0.2, 0.18, 0.8, 0.9, 14, 0.5, true); const H: Kleur = [236, 188, 160]; b.verf([242, 238, 228], MAT.doek); ei(b, -0.2, 0.92, 0, 0.17, 0.2, 0.18, 12, 7); b.verf(H, MAT.dier); bol(b, -0.2, 1.2, 0.01, 0.17, 14, 8); bol(b, -0.2, 1.175, 0.185, 0.03, 7, 4); b.verf([222, 140, 124], MAT.dier); for (const s of [-1, 1]) bol(b, -0.2 + s * 0.085, 1.15, 0.135, 0.036, 7, 4); b.verf(ZWART, MAT.glans); for (const s of [-1, 1]) bol(b, -0.2 + s * 0.06, 1.22, 0.158, 0.02, 7, 4);
  b.verf([26, 24, 30], MAT.doek); ei(b, -0.21, 1.34, -0.01, 0.23, 0.06, 0.22, 16, 6); ei(b, -0.2, 1.27, -0.05, 0.18, 0.1, 0.16, 14, 6); b.verf(H, MAT.dier); lid(b, m, [[-0.06, 0.98, 0.1], [0.12, 1.02, 0.24], [0.16, 1.14, 0.26]], [0.05, 0.045, 0.045], 7); b.verf(WIT, MAT.doek).staaf([0.15, 1.08, 0.27], [0.32, 1.62, 0.2], 0.008, 4).vlak([0.2, 1.2, 0.25], [0.3, 1.26, 0.25], [0.42, 1.58, 0.2], [0.34, 1.7, 0.19]).vlak([0.34, 1.7, 0.19], [0.24, 1.5, 0.21], [0.19, 1.26, 0.25], [0.2, 1.2, 0.25]);
  b.verf(HOUT).staaf([1.25, 0.2, 0], [1.25, 1.55, 0], 0.035, 6); const z = 0.045; b.verf([244, 238, 220]).vlak([0.52, 1.3, z], [2.02, 1.3, z], [2.22, 1.47, z], [2.02, 1.64, z], [0.52, 1.64, z]).vlak([0.52, 1.64, -z], [2.02, 1.64, -z], [2.22, 1.47, -z], [2.02, 1.3, -z], [0.52, 1.3, -z]).verf([30, 54, 96]); tekst(b, 'ROTTERDAM', 1.27, 1.385, z + 0.006, 0.17);
});

// ---------------------------------------------------------------- langs de singel en de Chocoladefabriek
/** Een chocolademunt in goudfolie met straal `r`, plat om de as van `m`. */
function munt(b: Bouwer, m: Matrix4, r: number, open = false) { b.matrix(m).verf(open ? CHOCO : GOUD, MAT.glans).ring(0, 0, r, r, -r * 0.13, r * 0.13, 12, 0.5, true).schijf(0, r * 0.13, 0, r, 12).verf(open ? [104, 62, 38] : [246, 204, 104], MAT.glans).ring(0, 0, r * 0.84, r * 0.8, r * 0.13, r * 0.2, 12).schijf(0, r * 0.14, 0, r * 0.5, 5); return b; }
function regenboog(k: Bouwer, los: Bouwer) {
  const p = V.regenboog, I: Kleur = [36, 36, 42]; op(k, p).verf(I, MAT.glans).romp([[0.22, 0.2], [0.26, 0.48], [0.45, 0.76], [0.75, 0.86], [1.02, 0.78], [1.14, 0.7], [1.2, 0.8], [1.27, 0.8], [1.29, 0.72]].map(([y, r]): [number, number, number] => [y, r, r]), 24); for (const a of [0.5, 2.6, 4.7]) k.staaf([cos(a) * 0.5, 0.4, sin(a) * 0.5], [cos(a) * 0.62, 0, sin(a) * 0.62], 0.075, 7); op(los, p); for (const s of [-1, 1]) { const m = stand(p, s * 0.83, 1, 0, Math.PI / 2, s * 0.2); los.matrix(m).verf(I, MAT.glans); donut(los, 0, 0.16, 0.035, 14, 6); }
  for (let i = 0; i < 38; i++) { const a = i * 2.4, q = Math.sqrt(i / 38), r = 0.2 + 0.03 * (i % 3); munt(los, stand(p, cos(a) * q * 0.6, 1.28 + 0.42 * (1 - q * q) + 0.02 * (i % 4), sin(a) * q * 0.6, sin(a) * q * 0.75 + 0.2 * (i % 3 - 1), a, -cos(a) * q * 0.75), r, i === 5 || i === 13); }
  for (const [x, z, h, kx, kz] of [[0.95, 0.75, 0.03, 0, 0], [0.62, 1.05, 0.03, 0.05, 0], [-0.75, 1, 0.03, 0, 0.04], [-1.15, 0.62, 0.03, 0, 0], [0.98, 0.98, 0.08, 0.12, 0.1], [-0.55, 0.86, 0.24, 1.2, 0.2], [1.25, 0.2, 0.03, 0, 0]]) munt(los, stand(p, x, h, z, kx, x * 3, kz), 0.24); munt(los, stand(p, 0.1, 0.42, 1.12, 1.25, 0.1), 0.42, true); los.matrix(stand(p, 0.1, 0.42, 1.09, 1.25, 0.1)).verf(GOUD, MAT.glans); for (let i = 0; i < 7; i++) { const a = 2.6 + i * 0.42, c = a + 0.42, P = (t: number, r: number, y: number): V3 => [cos(t) * r, y, sin(t) * r]; los.vlak(P(a, 0.42, 0.07), P(a, 0.6, 0.02 + 0.08 * (i % 2)), P(c, 0.6, 0.02 + 0.08 * ((i + 1) % 2)), P(c, 0.42, 0.07)); } // eentje is al half uitgepakt
}

/** Het Vrijheidsbeeld van Klein Amerika, met een kaars en een kaas, op een stervormig eilandje in de singel. */
const vrijheid = maak(b => {
  const K: Kleur = [96, 158, 136], m = T(0, 1.92, 0, 0, 0, 0, 1.2), ster = (r: number, y: number): V3[] => Array.from({ length: 16 }, (_, i): V3 => { const a = (i / 16) * TAU, q = i % 2 ? r * 0.72 : r; return [cos(a) * q, y, sin(a) * q]; }); { const [A, B] = [ster(1.9, -0.3), ster(1.75, 0.45)]; b.verf([164, 152, 128], MAT.steen); for (let i = 0; i < 16; i++) { const j = (i + 1) % 16; b.vlak(A[j], A[i], B[i], B[j]); b.drie([0, 0.45, 0], B[j], B[i]); } }
  b.verf([182, 170, 144], MAT.steen).blok(-0.8, 0.45, -0.8, 0.8, 0.72, 0.8, 'o').ring(0, 0, 0.88, 0.7, 0.72, 1.62, 4).blok(-0.72, 1.62, -0.72, 0.72, 1.8, 0.72).verf([150, 138, 116], MAT.steen).blok(-0.56, 1.8, -0.56, 0.56, 1.93, 0.56, 'o').verf([70, 54, 40]); { const g = 0.52; b.blok(-0.34, 0.95, g + 0.05, 0.34, 1.35, g + 0.12); }
  b.matrix(m).verf(K, MAT.mat).net([[0, 0.4, 0.34], [0.25, 0.38, 0.32], [0.7, 0.33, 0.28], [1.1, 0.29, 0.24], [1.36, 0.27, 0.2], [1.55, 0.3, 0.2], [1.68, 0.25, 0.17], [1.76, 0.09, 0.09]], Array.from({ length: 28 }, (_, i) => (i / 28) * TAU), (h, y, i) => ({ r: i > 5 ? 0 : 0.03 * sin(h * 7 + y * 1.5) * (1 - y / 2), k: sin(h * 7 + y * 1.5) < -0.3 && i < 6 ? [70, 126, 108] : K }));
  b.verf(K); ei(b, 0, 1.95, 0.01, 0.13, 0.17, 0.145, 12, 8); ei(b, 0, 1.97, -0.07, 0.15, 0.16, 0.13, 10, 6); b.verf([70, 126, 108]); ei(b, 0, 1.93, 0.15, 0.022, 0.04, 0.02, 6, 4); for (const s of [-1, 1]) ei(b, s * 0.05, 1.985, 0.137, 0.02, 0.012, 0.012, 6, 3); b.blok(-0.035, 1.873, 0.12, 0.035, 1.885, 0.147).verf(K).ring(0, 0, 0.155, 0.17, 2.04, 2.12, 14); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.44; buis(b, m, [sin(a) * 0.15, 2.09, cos(a) * 0.12], [sin(a) * 0.46, 2.3 + 0.05 * cos(a), cos(a) * 0.34], 0.028, 0.005, 6); }
  b.verf(K); lid(b, m, [[0.25, 1.62, 0], [0.4, 1.95, 0.03], [0.4, 2.42, 0.06]], [0.105, 0.085, 0.06], 9); ei(b, 0.3, 1.52, 0, 0.12, 0.2, 0.14, 10, 6); b.verf(GOUD, MAT.glans).ring(0.4, 0.06, 0.13, 0.17, 2.46, 2.52, 14).schijf(0.4, 2.52, 0.06, 0.17, 14).verf([242, 228, 194], MAT.dier).ring(0.4, 0.06, 0.075, 0.07, 2.5, 2.86, 12, 0.5, true).schijf(0.4, 2.86, 0.06, 0.07, 12).verf([255, 196, 96], MAT.lamp).romp([[2.86, 0.02], [2.93, 0.062], [3.02, 0.055], [3.16, 0.003]].map(([y, r]): [number, number, number, number, number] => [y, r, r, 0.06, 0.4]), 9);
  b.verf(K); lid(b, m, [[-0.25, 1.62, 0], [-0.42, 1.3, 0.08], [-0.3, 1.08, 0.3]], [0.1, 0.085, 0.06], 9); kaas(b, m.clone().multiply(T(-0.3, 1.3, 0.3, 1.25, -0.25)), 0.28, 0.15, KAAS, 20, true);
});

/** Gouda zakt een beetje, en de kabouters staan er het langst. */
function kabouters(los: Bouwer) {
  const p = V.kabouters; [[-2.4, 0, 0, [40, 82, 150], ROOD, 0.03], [-0.8, 0.56, 0.12, [62, 116, 66], [212, 140, 40], -0.05], [0.8, 1.04, -0.08, [176, 60, 52], [44, 96, 150], 0.06], [2.4, 1.4, 0.05, [120, 80, 140], ROOD, -0.12]].forEach(([x, diep, z, jas, muts, scheef], i) => { kabouter(los, stand(p, x as number, -(diep as number), z as number, 0, 0.1 * (i - 1.5), scheef as number), jas as Kleur, muts as Kleur, i === 0); op(los, p, x as number, 0, z as number).verf([92, 72, 50]); if (i) los.romp([[-0.02, 0.62 - i * 0.05, 0.6 - i * 0.05], [0.06, 0.5 - i * 0.05, 0.48 - i * 0.05], [0.08, 0.3, 0.3]], 14); });
  op(los, p, 0.6, 0, -0.95).verf(HOUT); for (const x of [-1.15, 1.15]) los.staaf([x, 0, 0], [x, 2.75, 0], 0.05, 6); bord(los, '3 MM PER JAAR', 0, 2.45, 0.07, 2.9, 0.56, 0.24, [246, 242, 228], [40, 40, 44]);
}

/** De kerkmuis: in koorkleed op een stapel kazen, met zijn liedboek, en hij zingt mee met het orgel. */
const kaastroon = maak(b => { kaas(b, T(), 0.78, 0.42, KAAS, 28); kaas(b, T(0.05, 0.42, -0.03, 0, 0.6), 0.66, 0.36, [196, 52, 40], 26); kaas(b, T(-0.03, 0.78, 0.02, 0, 1.3), 0.5, 0.29, [214, 150, 52], 24); for (const [x, z, k] of [[0.95, 0.42, 0.4], [-0.9, 0.55, -0.7]]) kaas(b, T(x, 0, z, 0, k), 0.3, 0.17, KAAS, 18); });
const kerkmuis = maak(b => {
  const m = T(), V0 = VACHT[1], R: Kleur = [158, 26, 34]; b.verf(R, MAT.doek).net([[0, 0.25, 0.23], [0.06, 0.245, 0.225], [0.26, 0.18, 0.165], [0.44, 0.12, 0.11], [0.52, 0.07, 0.07]], Array.from({ length: 20 }, (_, i) => (i / 20) * TAU), (h, y) => ({ r: 0.012 * sin(h * 9) * (1 - y / 0.55), k: R }));
  b.verf(WIT, MAT.doek).net([[0.2, 0.205, 0.19], [0.3, 0.178, 0.163], [0.46, 0.122, 0.112], [0.535, 0.072, 0.07]], Array.from({ length: 20 }, (_, i) => (i / 20) * TAU), (h, y) => ({ r: 0.01 * sin(h * 7) * (1 - y / 0.6), k: WIT })).romp([[0.5, 0.05, 0.05], [0.515, 0.13, 0.125], [0.545, 0.135, 0.13], [0.56, 0.06, 0.06]], 18);
  b.verf(V0, MAT.dier); ei(b, 0, 0.67, 0.03, 0.13, 0.125, 0.14, 12, 7); ei(b, 0, 0.655, 0.165, 0.055, 0.045, 0.08, 9, 5); b.verf([96, 26, 30], MAT.dier); ei(b, 0, 0.6, 0.165, 0.032, 0.04, 0.03, 8, 5); b.verf([232, 156, 148], MAT.dier); bol(b, 0, 0.668, 0.248, 0.024, 7, 4);
  for (const s of [-1, 1]) { b.verf(V0, MAT.dier); ei(b, s * 0.13, 0.84, 0, 0.11, 0.115, 0.024, 12, 6); b.verf([232, 156, 148], MAT.dier).rondel(s * 0.13, 0.84, 0.028, 0.08, 12); b.verf(ZWART, MAT.glans); bol(b, s * 0.066, 0.715, 0.135, 0.022, 7, 5); b.verf(ZWART, MAT.dier); for (const j of [-1, 0, 1]) b.staaf([s * 0.04, 0.655, 0.2], [s * 0.2, 0.655 + j * 0.03, 0.2], 0.0035, 3); b.verf(WIT, MAT.doek); lid(b, m, [[s * 0.1, 0.48, 0.03], [s * 0.2, 0.37, 0.12], [s * 0.1, 0.39, 0.24]], [0.05, 0.058, 0.045], 8); b.verf(V0, MAT.dier); bol(b, s * 0.085, 0.395, 0.262, 0.036, 7, 5); ei(b, s * 0.085, 0.025, 0.2, 0.05, 0.03, 0.08, 8, 4); }
  b.matrix(T(0, 0.43, 0.29, -0.75)).verf([70, 34, 26], MAT.doek).blok(-0.15, -0.1, -0.02, 0.15, 0.1, -0.006).verf([250, 246, 232]); for (const s of [-1, 1]) b.matrix(T(0, 0.43, 0.29, -0.75).multiply(T(0, 0, 0, 0, s * 0.16))).blok(s > 0 ? 0.002 : -0.14, -0.09, -0.004, s > 0 ? 0.14 : -0.002, 0.09, 0.008);
  b.verf([232, 156, 148], MAT.dier); lid(b, m, [[0, 0.06, -0.2], [0.12, 0.05, -0.36], [0.02, 0.06, -0.52], [0.12, 0.16, -0.62]], [0.026, 0.02, 0.014, 0.008], 6);
});

/** Een hotelbed op het dakterras, opgemaakt en wel, met een chocolademunt op het kussen. */
function bed(los: Bouwer) {
  const p = V.bed, L: Kleur = [246, 244, 238]; op(los, p).verf([70, 44, 34]).blok(-1.05, 0.1, -1.1, 1.05, 0.34, 1.1).verf(L, MAT.doek).blok(-1, 0.34, -1.08, 1, 0.58, 1.08, 'o').verf([250, 249, 246], MAT.doek); los.net([[0.5, 1.04, 0.86, 0.26], [0.6, 1.06, 0.88, 0.26], [0.68, 1, 0.82, 0.26], [0.7, 0.6, 0.5, 0.26], [0.705, 0.01, 0.01, 0.26]], Array.from({ length: 24 }, (_, i) => (i / 24) * TAU), h => ({ r: 0.012 * sin(h * 9) }), { hoekig: 7 });
  los.verf([172, 122, 48], MAT.doek).blok(-1.075, 0.42, 0.42, 1.075, 0.715, 0.86, 'o').verf(WIT, MAT.doek); for (const s of [-1, 1]) { ei(los, s * 0.5, 0.7, -0.82, 0.44, 0.13, 0.24, 14, 7); ei(los, s * 0.5, 0.82, -0.98, 0.42, 0.24, 0.13, 14, 7); } munt(los, stand(p, 0.5, 0.86, -0.72, 0.42), 0.25);
  los.matrix(stand(p, 0, 0, -1.12)).verf([112, 28, 40], MAT.doek).blok(-1.2, 0.1, -0.12, 1.2, 1.9, 0).verf(GOUD, MAT.glans).blok(-1.26, 1.9, -0.14, 1.26, 1.98, 0.03).verf([255, 214, 138], MAT.lamp); tekst(los, 'HOTEL', 0, 1.28, 0.015, 0.4, 0.3, 0.12); for (const s of [-1, 1]) { op(los, p, s * 1.5, 0, -0.85).verf([92, 58, 42]).blok(-0.25, 0, -0.22, 0.25, 0.52, 0.22, 'o').verf(GOUD, MAT.glans).ring(0, 0, 0.09, 0.025, 0.52, 0.8, 10).verf([255, 226, 170], MAT.lamp).ring(0, 0, 0.19, 0.11, 0.8, 1.06, 14, 0.5, true); }
}

/** Zet alles neer. Wat groot is staat in `k` en geeft schaduw, de kleine onderdelen in `los`. */
export function verstop(k: Bouwer, los: Bouwer) {
  k.nr = -1; los.nr = -1; weegschaal(k); siroop(k, los); rolmaat(k, los); gondel(los); hok(k, los); wijzer(los); kast(los); pijp(k); turf(k, los); zonnekazen(k); regenboog(k, los); kabouters(los); bed(los); laars(k, los, V.laars); klas(k, los, V.erasmuis); denker(k, los, V.denker); k.zet(); los.zet();
}

/** Wat beweegt, of in het water spiegelt. */
export const ROEREND: Roerend[] = [
  { vorm: kaasdief, bij: V.muizen, ver: 80, straal: 4.4, stand: draaf(0, 0) }, { vorm: maak(b => { muis(b, T(0, 0, 0, -0.08), VACHT[4]); }), bij: V.muizen, ver: 70, straal: 3.6, stand: draaf(-1.32, 2) }, { vorm: maak(b => { gids(b, T(), VACHT[5]); }), bij: V.muizen, ver: 70, straal: 3.6, stand: draaf(1.55, 1, 0.08) },
  { vorm: schaalbalk, bij: V.schaal, ver: 130, straal: 2.4, stand: t => stand(V.schaal, 0, SPIL, 0, 0, 0, wip(t)) }, { vorm: schotel(b => { kaas(b, T(0, -KETTING - 0.12, 0), 0.66, 0.36, KAAS, 26); }), bij: V.schaal, ver: 130, straal: 2.4, stand: t => stand(V.schaal, -ARM * cos(wip(t)), SPIL - ARM * sin(wip(t)), 0, 0, 0, 0.03 * sin(t * 1.1)) },
  { vorm: schotel(b => { kat(b, new Matrix4().makeScale(1.38, 1.06, 1.32).setPosition(0, -KETTING + 0.33, 0)); }), bij: V.schaal, ver: 130, straal: 2.4, stand: t => stand(V.schaal, ARM * cos(wip(t)), SPIL + ARM * sin(wip(t)), 0, 0, 0, 0.03 * sin(t * 1.1 + 1)) },
  { vorm: oorkonde, bij: { ...V.oorkonde, h: V.oorkonde.h - 2.6 }, ver: 110, straal: 1.8, stand: t => stand(V.oorkonde, 0.22 * sin(t * 0.8), 0.14 * sin(t * 1.4), 0.15 * cos(t * 0.6), 0.03 * sin(t * 1.1), 0.22 * sin(t * 0.37), 0.04 * sin(t * 0.9)) }, { vorm: gesmolten, bij: V.sneeuwpop, ver: 110, straal: 2.4, stijl: 'pijpaarde', stand: () => stand(V.sneeuwpop) },
  { vorm: bezorger, bij: { ...V.bezorger, h: 1.4 }, ver: 130, straal: 2.4, stand: t => stand(V.bezorger, 0.5 * sin(t * 0.7), 4.3 + 0.3 * sin(t * 1.3), 0.35 * cos(t * 0.5), 0.07 * sin(t * 1.1), 0.35 * sin(t * 0.23), 0.09 * sin(t * 0.9)), nat: true },
  { vorm: maak(b => { vaas(b, T(), 2, 1.25, 4); }), bij: V.olifant, ver: 60, straal: 2, stand: t => { const a = 0.13 * sin(t * 3.4) * (0.6 + 0.4 * sin(t * 0.5)); return stand(V.olifant, WANKEL[0], Math.abs(a) * 0.12, WANKEL[2], a * 0.4, 0, a); } }, ...[0, 0.34, 0.67].map((van): Roerend => ({ vorm: rook, bij: { ...V.pijp, h: V.pijp.h + 3 }, ver: 120, straal: 4, stand: kringel(van) })),
  { vorm: badkuip, bij: V.badkuip, ver: 110, straal: 3, nat: true, stand: t => stand(V.badkuip, 0.3 * sin(t * 0.21), 0.035 * sin(t * 1.3) - 0.02, 0.2 * cos(t * 0.17), 0.03 * sin(t * 0.9), 0.3 + 0.18 * sin(t * 0.2), 0.035 * sin(t * 1.1), 1.35) }, { vorm: wieg, bij: V.wieg, ver: 110, straal: 2.5, nat: true, stand: t => stand(V.wieg, 0.25 * sin(t * 0.19), 0.03 * sin(t * 1.2) - 0.1, 0.12 * cos(t * 0.23), 0.025 * sin(t * 0.8), 0.12 * sin(t * 0.17), 0.03 * sin(t)) },
  { vorm: kaastroon, bij: V.kerkmuis, ver: 48, straal: 1.6, stand: () => stand(V.kerkmuis) }, { vorm: kerkmuis, bij: V.kerkmuis, ver: 48, straal: 1.6, stand: t => stand(V.kerkmuis, 0, 1.07 + 0.02 * Math.abs(sin(t * 2.93)), 0, 0.03 * sin(t * 1.47), 0.12 * sin(t * 0.73), 0.07 * sin(t * 1.47), 1.25) },
  { vorm: maak(vlecht), bij: { ...V.vlecht, h: 1.8 }, ver: 150, straal: 6, stand: t => stand(V.vlecht, 0, 0, 0, 0, 0, 0.012 * sin(t * 0.9)) }, { vorm: maak(b => eendenhof(b, T())), bij: V.eendenhof, ver: 110, straal: 2.1, nat: true, stand: t => stand(V.eendenhof, 0.12 * sin(t * 0.2), 0.02 * sin(t * 1.2) - 0.02, 0.08 * cos(t * 0.17), 0.012 * sin(t * 0.8), 0.06 * sin(t * 0.19), 0.014 * sin(t)) },
  { vorm: maak(b => erasmuis(b, T())), bij: V.erasmuis, ver: 80, straal: 1.6, stand: t => stand(V.erasmuis, 0, 0, -0.28, 0.03 * sin(t * 1.1), 0.05 * sin(t * 0.6), 0.02 * sin(t * 0.9)) }, { vorm: maak(b => veer(b, T())), bij: V.erasmuis, ver: 80, straal: 1.6, stand: t => stand(V.erasmuis, 0.025 * sin(t * 2.2), 0.008 * sin(t * 7), -0.28 + 0.02 * cos(t * 3), 0, 0.03 * sin(t * 2.6)) },
  { vorm: vrijheid, bij: V.vrijheid, ver: 170, straal: 2.8, nat: true, stand: () => stand(V.vrijheid) },
];
