// De verstopte grapjes rond Langerhuize: waar ze staan, en wat ervan met blokken en buizen gebouwd is. Wat erbij verteld wordt staat in src/amstelveen/spel/vondsten.ts.
import type { Groep } from '../../stad/aankleding';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import leven from './data/leven.json';
import { DAK, PEIL } from './kpmg';
import { maakWagen, SOORT, type Wagen } from './verkeer';
import { KLIP, WIE, type Volk } from './volk';

type P3 = [number, number, number];
/** Meters oost, noord en hoog; `w` is waarheen iets kijkt, zoals overal in three.js. */
export const VERSTOPT = {
  eenden: { x: -50, y: 103, lang: 13, breed: 1.7, hoek: 2.87 }, // het rondje dat de vier eenden door de vaart zwemmen
  teller: { x: -40.2, y: 108.4, h: 0, w: -1.07 },
  kabouter: { x: 93.4, y: 12.4, h: PEIL.tuin + 0.05, w: 0.64 },
  balans: { x: 85.4, y: -21.2, h: PEIL.tuin + 0.05, w: -1.45 },
  som: { x: -17.5, y: 42.6, h: DAK.mid - 0.97, langs: [0.41, 0.912] as const, lang: 15 }, // leesbaar voor wie over de daken naar het westen vliegt
  auto: { x: -36.7, y: 21.2, h: PEIL.oprit + 0.02, w: 1.176 },
  bezoeker: { x: 1.4, y: -9.8, h: PEIL.oprit, w: -0.55 }, // een eend op het paaltje van de receptie; src/amstelveen/beeld/beelden.ts tekent haar
  borrel: { x: -56.4, y: 52.4, h: DAK.midW - 1, w: 0.3 },
  sneeuwpop: { x: -55.5, y: 12.6, h: PEIL.oprit + 0.5, w: -1.2 },
};
/** De andere eenden: x, y en hoe wijd hun rondje is. Rond de vier op een rij blijft het water leeg. */
export const ZWEMMERS = Array.from({ length: leven.eenden.length / 3 }, (_, i) => leven.eenden.slice(i * 3, i * 3 + 3).map(v => v / 10)).filter(([x, y]) => Math.hypot(x - VERSTOPT.eenden.x, y - VERSTOPT.eenden.y) > 18);
/** En deze zitten op de wal: x, y en waarheen ze kijken. */
export const OP_DE_WAL = [[107.4, -37.2, 0.6], [108.6, -36.1, 2.1], [106.8, -35.2, -0.5], [109.6, -33.2, 1.3], [107.9, -31.4, 2.9], [108.2, -34.5, 4.1], [110.2, -30.4, 0.2]] as const;
export const EENDEN = ZWEMMERS.length + OP_DE_WAL.length + 4;
/** Op deze plekken mag geen struik staan: x, y en hoe ver eromheen. */
export const VRIJHOUDEN = [[VERSTOPT.kabouter.x, VERSTOPT.kabouter.y, 2.2], [VERSTOPT.balans.x, VERSTOPT.balans.y, 3.2], [VERSTOPT.sneeuwpop.x, VERSTOPT.sneeuwpop.y, 2.4]] as const;
/** Kentekens onder de acht zijn grapjes (tools/amstelveen/inpakken.py); dit is KP-MG-87. */
const KPMG87 = 1;

const MESSING: Kleur = [206, 158, 70], STAAL: Kleur = [150, 154, 158], BLAUW: Kleur = [0, 74, 160], WIT: Kleur = [244, 246, 248];

/** Een bol van een paar ringen. */
const bol = (b: Bouwer, x: number, y: number, z: number, r: number, n = 8, ringen = 5) => b.romp(Array.from({ length: ringen + 1 }, (_, i): [number, number, number, number, number] => { const a = (i / ringen - 0.5) * Math.PI; return [y + Math.sin(a) * r, Math.max(0.002, Math.cos(a) * r), Math.max(0.002, Math.cos(a) * r), z, x]; }), n);

/** Links goud, rechts papier: en toch in evenwicht. */
function balans(b: Bouwer) {
  b.verf([196, 190, 174], MAT.steen).ring(0, 0, 0.72, 0.66, 0, 0.42, 20, 0, true).schijf(0, 0.42, 0, 0.66, 20).verf(MESSING, MAT.glans).ring(0, 0, 0.3, 0.12, 0.42, 0.62, 14, 0, true).ring(0, 0, 0.075, 0.05, 0.6, 2.56, 10, 0, true); bol(b, 0, 2.66, 0, 0.11);
  for (const s of [-1, 1]) {
    b.verf(MESSING, MAT.glans).staaf([0, 2.52, 0], [s * 0.55, 2.55, 0], 0.036, 6).staaf([s * 0.55, 2.55, 0], [s * 1.08, 2.44, 0], 0.03, 6); bol(b, s * 1.08, 2.42, 0, 0.05, 6, 3);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * Math.PI + 0.5; b.staaf([s * 1.08, 2.4, 0], [s * 1.08 + Math.cos(a) * 0.4, 1.32, Math.sin(a) * 0.4], 0.008, 3); }
    b.ring(s * 1.08, 0, 0.18, 0.42, 1.2, 1.32, 16, 0, true).schijf(s * 1.08, 1.2, 0, 0.18, 16).ring(s * 1.08, 0, 0.42, 0.17, 1.32, 1.215, 16, 0, true);
  }
  b.verf([255, 206, 84], MAT.glans); for (const [x, y, z] of [[-0.13, 0, 0.07], [0.1, 0, 0.07], [-0.02, 0, -0.12], [-0.02, 0.09, 0.03]]) b.blok(-1.08 + x - 0.1, 1.24 + y, z - 0.055, -1.08 + x + 0.1, 1.33 + y, z + 0.055, 'o'); // staven goud
  for (let i = 0; i < 7; i++) b.verf(i % 3 === 1 ? BLAUW : WIT).blok(1.08 - 0.17 + 0.02 * (i % 2), 1.23 + i * 0.034, -0.12, 1.08 + 0.17, 1.26 + i * 0.034, 0.12); // een stapel dossiers
}

/** Een flip-over waar elke eend een streepje krijgt. */
function flipover(b: Bouwer, aantal: number) {
  b.verf(STAAL, MAT.glans).staaf([-0.42, 0, 0.12], [-0.3, 1.95, -0.04], 0.018, 4).staaf([0.42, 0, 0.12], [0.3, 1.95, -0.04], 0.018, 4).staaf([0, 0, -0.62], [0, 1.9, -0.06], 0.018, 4); const P = (x: number, y: number, d = 0): P3 => [x, y, 0.075 - (y - 0.85) * 0.09 + d];
  b.verf([222, 226, 230], MAT.glans).vlak(P(-0.38, 0.85), P(0.38, 0.85), P(0.38, 1.92), P(-0.38, 1.92)).vlak(P(0.38, 0.85, -0.02), P(-0.38, 0.85, -0.02), P(-0.38, 1.92, -0.02), P(0.38, 1.92, -0.02)).verf([252, 252, 248]).vlak(P(-0.35, 0.9, 0.006), P(0.35, 0.9, 0.006), P(0.35, 1.84, 0.006), P(-0.35, 1.84, 0.006)).verf(BLAUW).vlak(P(-0.38, 1.86, 0.008), P(0.38, 1.86, 0.008), P(0.38, 1.93, 0.008), P(-0.38, 1.93, 0.008)).verf([26, 40, 74]);
  for (let i = 0; i < aantal; i++) { const g = Math.floor(i / 5), k = i % 5, x = -0.3 + (g % 3) * 0.21, y = 1.68 - Math.floor(g / 3) * 0.25; if (k < 4) { const X = x + k * 0.036; b.vlak(P(X, y - 0.085, 0.012), P(X + 0.012, y - 0.085, 0.012), P(X + 0.018, y + 0.075, 0.012), P(X + 0.006, y + 0.075, 0.012)); } else b.vlak(P(x - 0.025, y - 0.06, 0.014), P(x - 0.02, y - 0.075, 0.014), P(x + 0.145, y + 0.05, 0.014), P(x + 0.14, y + 0.065, 0.014)); } // de vijfde streep gaat er schuin doorheen
}

/** Vier palen met lichtsnoeren, twee statafels en bitterballen. */
function borrel(b: Bouwer) {
  const X = 3.6, Z = 3.1, H = 2.75, hoek: [number, number][] = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]; for (const [x, z] of hoek) b.verf([54, 56, 60], MAT.glans).ring(x, z, 0.26, 0.24, 0, 0.09, 10).schijf(x, 0.09, z, 0.24, 10).staaf([x, 0.05, z], [x, H, z], 0.026, 5);
  const snoer = (p: [number, number], q: [number, number], diep: number) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 0.52), P = (t: number): P3 => [p[0] + (q[0] - p[0]) * t, H - 0.03 - diep * 4 * t * (1 - t), p[1] + (q[1] - p[1]) * t]; for (let i = 0; i < n; i++) { const a = P(i / n), c = P((i + 1) / n), m = P((i + 0.5) / n); b.verf([30, 30, 32]).staaf(a, c, 0.008, 3).verf([255, 206, 132], MAT.lamp).ring(m[0], m[2], 0.012, 0.045, m[1] - 0.13, m[1] - 0.075, 5).ring(m[0], m[2], 0.045, 0.02, m[1] - 0.075, m[1] - 0.02, 5); } };
  for (let i = 0; i < 4; i++) snoer(hoek[i], hoek[(i + 1) % 4], 0.34); snoer(hoek[0], hoek[2], 0.42); snoer(hoek[1], hoek[3], 0.42);
  for (const [x, z] of [[-1.9, 1.5], [2.1, -1.1]]) { b.verf(WIT).ring(x, z, 0.3, 0.09, 0, 0.55, 12, 0, true).ring(x, z, 0.09, 0.4, 0.55, 1.08, 12, 0, true).verf([250, 250, 246]).ring(x, z, 0.41, 0.41, 1.08, 1.11, 14).schijf(x, 1.11, z, 0.41, 14).verf([64, 68, 74], MAT.glans).ring(x + 0.05, z, 0.11, 0.17, 1.11, 1.16, 10).schijf(x + 0.05, 1.135, z, 0.15, 10).verf([158, 96, 40]); for (let i = 0; i < 7; i++) bol(b, x + 0.05 + 0.1 * Math.cos(i * 2.4) * Math.sqrt(i / 7), 1.165 + 0.012 * (i % 3), z + 0.1 * Math.sin(i * 2.4) * Math.sqrt(i / 7), 0.034, 6, 3); for (const [u, v] of [[-0.24, 0.1], [-0.18, -0.2], [0.2, 0.24]]) b.verf([236, 178, 62], MAT.glans).ring(x + u, z + v, 0.026, 0.034, 1.11, 1.2, 7, 0, true).verf([252, 248, 236]).ring(x + u, z + v, 0.035, 0.035, 1.2, 1.235, 7).schijf(x + u, 1.235, z + v, 0.035, 7); }
}

/** In het drukke seizoen is dit de enige die buiten staat. */
function sneeuwpop(): Bouwer {
  const b = new Bouwer().verf([246, 249, 255]); bol(b, 0, 0.42, 0, 0.54, 16, 9); bol(b, 0, 1.1, 0, 0.4, 16, 8); bol(b, 0, 1.63, 0, 0.27, 14, 8); b.verf([24, 24, 26]); for (const [x, y, z, r] of [[-0.09, 1.7, 0.235, 0.026], [0.09, 1.7, 0.235, 0.026]] as const) bol(b, x, y, z, r, 6, 4); for (let i = 0; i < 5; i++) bol(b, (i - 2) * 0.05, 1.535 + 0.012 * (i - 2) ** 2, 0.243, 0.014, 5, 3);
  b.verf([236, 124, 34]); { const r = 0.032, n = 6; for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map(k => (k / n) * 2 * Math.PI); b.drie([Math.cos(p) * r, 1.63 + Math.sin(p) * r, 0.25], [Math.cos(q) * r, 1.63 + Math.sin(q) * r, 0.25], [0.01, 1.6, 0.47]); } } // de wortel
  b.verf(BLAUW, MAT.doek).vlak([-0.045, 1.36, 0.355], [0.045, 1.36, 0.355], [0.03, 1.29, 0.39], [-0.03, 1.29, 0.39]).vlak([-0.03, 1.29, 0.39], [0.03, 1.29, 0.39], [0.062, 0.92, 0.425], [-0.062, 0.92, 0.425]).drie([-0.062, 0.92, 0.425], [0, 0.85, 0.42], [0.062, 0.92, 0.425]).drie([0.062, 0.92, 0.425], [0, 0.85, 0.42], [-0.062, 0.92, 0.425]); // een das
  b.verf([28, 30, 34], MAT.doek).ring(0, 0, 0.36, 0.36, 1.82, 1.85, 16).schijf(0, 1.85, 0, 0.36, 16).ring(0, 0, 0.2, 0.22, 1.85, 2.12, 14, 0, true).schijf(0, 2.12, 0, 0.22, 14).verf(BLAUW, MAT.doek).ring(0, 0, 0.206, 0.21, 1.86, 1.92, 14, 0, true);
  b.verf([92, 66, 44]).staaf([-0.34, 1.16, 0.06], [-0.78, 1.42, 0.2], 0.022, 4).staaf([-0.68, 1.36, 0.17], [-0.8, 1.3, 0.3], 0.012, 3).staaf([0.34, 1.14, 0.08], [0.72, 1.02, 0.36], 0.022, 4).verf([58, 62, 70], MAT.glans).blok(0.6, 0.99, 0.34, 0.84, 1.03, 0.62).verf([176, 206, 190], MAT.glans).blok(0.63, 1.03, 0.37, 0.81, 1.035, 0.43); // een rekenmachine op zijn hand
  for (let i = 0; i < 16; i++) { const m = 0.02 * ((i * 7) % 5) - 0.04; b.verf(i % 4 === 1 ? BLAUW : i % 4 === 3 ? [208, 176, 112] : WIT).blok(-1.16 + m, i * 0.055, -0.1 + m, -0.76 + m, i * 0.055 + 0.05, 0.42 + m); } return b; // een stapel dossiers tot zijn middel
}

/** Bouwt alles wat stilstaat, en zet de mensen en de auto neer die erbij horen. */
export function verstop(los: Bouwer, volk: Volk, staat: Wagen[]): Groep[] {
  const V = VERSTOPT, op = (p: { x: number; y: number; h: number; w: number }, dx = 0, dz = 0, w = p.w) => los.zet(p.x + Math.cos(p.w) * dx + Math.sin(p.w) * dz, p.h, -p.y - Math.sin(p.w) * dx + Math.cos(p.w) * dz, w);
  op(V.balans); balans(los); op(V.teller, -1.15, 0.2, V.teller.w + 0.5); flipover(los, EENDEN); op(V.borrel); borrel(los);
  op(V.bezoeker); los.verf(STAAL, MAT.glans).blok(-0.1, 0, -0.1, 0.1, 1.05, 0.1, 'o').verf([40, 44, 50], MAT.glans).blok(-0.115, 1.05, -0.115, 0.115, 1.09, 0.115).verf([60, 190, 110], MAT.lamp).blok(-0.05, 0.93, 0.1, 0.05, 0.96, 0.106).verf(BLAUW).staaf([-0.1, 1.06, 0.122], [-0.12, 0.84, 0.124], 0.006, 3).staaf([0.1, 1.06, 0.122], [0.12, 0.84, 0.124], 0.006, 3); los.zet();
  volk.los(WIE.vest, V.teller.x, V.teller.y, V.teller.w, KLIP.kijk, {}, true); volk.kring(V.borrel.x - 1.6, V.borrel.y - 1.7, [WIE.blazer, WIE.trui, WIE.pak], 0.85, V.borrel.h, [KLIP.klets, KLIP.praat]); volk.kring(V.borrel.x + 0.9, V.borrel.y + 0.2, [WIE.rugzak, WIE.vest, WIE.hijab, WIE.jas, WIE.grijs], 1.25, V.borrel.h, [KLIP.dans]);
  staat.push(maakWagen(SOORT.sedan, 877, { x: V.auto.x, z: -V.auto.y, h: V.auto.h, w: V.auto.w, plaat: KPMG87, lak: [0.016, 0.05, 0.15, 1] }));
  return [{ vorm: sneeuwpop().bouw(), plek: Float32Array.from([V.sneeuwpop.x, V.sneeuwpop.h, -V.sneeuwpop.y, V.sneeuwpop.w]), tint: Float32Array.of(1, 1, 1, 1), stijl: 'pijpaarde', ver: 130, zacht: 20 }];
}
