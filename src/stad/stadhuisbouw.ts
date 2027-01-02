// Het Stadhuis van Gouda (1450), nagemeten. De hoofdmaten komen uit 3DBAG. De gevels zijn uit dronebeelden rechtgetrokken
// tot een tekening op schaal; daar komen de hoogtes van lijsten, ramen, pinakels en spits vandaan.
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { luik, type Punt } from './gevelhulp';
import { boogLijn, nisbeeld, wand, type Gat } from './landmarks';
import { tekst } from './letters';

type P = [number, number, number];
const VOOR: Kleur = [172, 162, 145], ZIJ: Kleur = [166, 151, 128], ACHTER: Kleur = [158, 144, 125], GRIJS: Kleur = [150, 146, 137], LICHT: Kleur = [194, 185, 169], DIEP: Kleur = [118, 108, 95], KRUIS: Kleur = [206, 196, 180];
const LEI: Kleur = [84, 98, 116], LEIDAK: Kleur = [126, 134, 146], LOOD: Kleur = [132, 142, 152], ROOD: Kleur = [178, 30, 44], WIT: Kleur = [246, 242, 234], GLAS: Kleur = [44, 50, 58], GOUD: Kleur = [236, 184, 74], DONKER: Kleur = [40, 38, 44], DEUR: Kleur = [104, 34, 30], BRONS: Kleur = [120, 92, 52];
/** Halve breedte, lengte, goot en nok. */
const W = 5.95, L = 33.7, GOOT = 12.8, NOK = 21.7, NOORD = [13, 40].map(v => v / Math.hypot(13, 40));
/** De voorgevel: hartlijn van de ramen, treden van de topgevel [halve breedte, hoogte]. */
const RAAM = 3.35, TREDEN = [[5.2, 17.9], [3.9, 19.7], [2.7, 21.4]], ACHTERTREDEN = [[6.0, 13.6], [5.3, 14.9], [4.6, 16.15], [3.9, 17.4], [3.2, 18.6], [2.5, 19.9], [1.85, 21.1], [1.15, 22.3]];
/** De toren: halve breedte onder en boven, en hoe ver hij voor de gevel uitsteekt. */
const T = 1.75, B = 1.6, UIT = 1.15;

/** Midden van de voorgevel van het Stadhuis, op de kaart. */
export const STADHUIS = { x: 39.37, y: 2.41 };
/** Van maten langs het gebouw naar een punt op de kaart: x naar het oosten, t naar achteren vanaf de voorgevel. */
const opKaart = (x: number, t: number): Punt => [STADHUIS.x + x * NOORD[1] + t * NOORD[0], STADHUIS.y - x * NOORD[0] + t * NOORD[1]];
/** Rijen fietsen onder de luifel aan de westkant: beginpunt, richting en aantal. */
export const FIETSENREK = [[1.35, 3], [3.75, 3], [6.35, 2], [8.55, 3], [11.05, 3], [13.35, 2]].map(([t, extra]) => { const [x, y] = opKaart(-W - 0.92, t); return { x, y, extra, hoek: Math.atan2(NOORD[1], NOORD[0]) }; });

const MAST = [68.8, 63.7];
/** Lampjes voor de kerst langs de goot, de trapgevels en de toren: x, hoogte, z en maat, ten opzichte van STADHUIS. */
export function stadhuisRanden(): [number, number, number, number][] {
  const [ax, ay] = NOORD, uit: [number, number, number, number][] = [], zet = (x: number, y: number, z: number, r = 0.055) => uit.push([x * ay - z * ax, y, x * ax + z * ay, r]); // zelfde draai als in bouwStadhuis
  for (const s of [-1, 1]) for (let i = 0, z = -1.4; z > -L + 0.6; z -= 0.46, i++) for (let j = 0; j <= [2, 0, 1, 0, 3, 1][i % 6]; j++) zet(s * (W + 0.44), GOOT - 0.5 - j * 0.2, z, 0.045); // ijspegels onder de goot
  const trap = (t: number[][], z: number, van: number, binnen: number) => { for (const s of [-1, 1]) t.forEach(([x, top], i) => { for (let y = (i ? t[i - 1][1] : van) + 0.2; y < top; y += 0.42) zet(s * x, y, z); for (let q = x - 0.3; q > (t[i + 1]?.[0] ?? binnen); q -= 0.42) zet(s * q, top + 0.16, z); }); };
  trap(TREDEN, 0.16, 16.5, T); trap(ACHTERTREDEN, -L - 0.16, 13, 0.6);
  for (const s of [-1, 1]) { for (let y = 16.4; y < 22; y += 0.5) zet(s * T, y, UIT + 0.08); for (let y = 22.4; y < 26; y += 0.5) zet(s * B, y, UIT - 0.05); } for (let x = -1.6; x <= 1.6; x += 0.4) zet(x, 26.1, UIT + 0.22); // randen van de toren
  for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; for (const s of [-1, 1]) zet(s * W + Math.cos(a) * 1.18, 16.45, Math.sin(a) * 1.18 - 0.1); }
  for (let k = 0; k < 5; k++) for (let i = 0; i < 12 - 2 * k; i++) { const b = (i / (12 - 2 * k)) * Math.PI * 2, r = [1.24, 0.7, 0.54, 0.36, 0.2][k]; zet(Math.cos(b) * r, [29, 30.6, 32.2, 33.9, 35.4][k], UIT - B + Math.sin(b) * r); }
  return uit;
}

/** Fiaal: vierkante schacht met topgeveltjes en daarop een spits met hogels. */
function fiaal(k: Bouwer, x: number, z: number, r: number, voet: number, spits: number, top: number) {
  k.verf(LICHT, MAT.steen).ring(x, z, r, r, voet, spits, 4).ring(x, z, r * 1.34, r * 1.34, spits, spits + 0.1, 4).ring(x, z, r * 1.34, r * 0.8, spits + 0.1, spits + 0.34, 4).ring(x, z, r * 0.86, r * 0.16, spits + 0.1, top - 0.2, 4);
  const h = top - spits - 0.5, n = Math.max(3, Math.round(h / 0.46)); for (let i = 0; i < n; i++) { const y = spits + 0.42 + (h * i) / n, q = r * 0.86 * (1 - (y - spits) / (top - spits)) + r * 0.16; k.ring(x, z, q * 1.15, q * 1.75, y, y + 0.1, 4, 0).ring(x, z, q * 1.75, q * 0.9, y + 0.1, y + 0.17, 4, 0); }
  k.ring(x, z, r * 0.2, r * 0.62, top - 0.24, top - 0.14, 4, 0).ring(x, z, r * 0.62, r * 0.1, top - 0.14, top, 4, 0);
}
/** Balustrade van platte balusters tussen twee regels, van x0 tot x1 in het vlak z. */
function hek(k: Bouwer, x0: number, x1: number, y: number, h: number, z: number, n: number) {
  k.verf(LICHT, MAT.steen).blok(x0, y, z - 0.09, x1, y + 0.13, z + 0.09).blok(x0, y + h - 0.14, z - 0.11, x1, y + h, z + 0.11);
  for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n, b = ((x1 - x0) / n) * 0.27; k.blok(x - b, y + 0.13, z - 0.06, x + b, y + h - 0.14, z + 0.06, 'bo'); }
}

interface Venster { x: number; b: number; onder: number; kruis: number; glas: number; top: number; boog: number; luik?: boolean; vol?: boolean }
const nis = (v: Venster): Gat => ({ x: v.x, b: v.b, onder: v.onder, top: v.top, boog: v.boog, rond: true, dicht: DIEP, kruis: false });
/** Kruisraam in zijn nis: vier lichten achter een stenen kruis, tracering in het boogveld en een lijst om de boog. */
function kruisraam(k: Bouwer, v: Venster, diep: number, tracering = true) {
  const { x, b, onder, kruis, glas, top, boog } = v, h = b / 2, z = -diep, p = 0.07, m = b * 0.055;
  k.verf(GLAS, MAT.ruit); for (const [a, c] of [[onder + p, kruis - p], [kruis + p, glas]]) for (const s of [-1, 1]) { const l = s < 0 ? x - h + p : x + m, r = s < 0 ? x - m : x + h - p; k.vlak([l, a, z + 0.02], [r, a, z + 0.02], [r, c, z + 0.02], [l, c, z + 0.02]); }
  k.verf(KRUIS, MAT.steen).blok(x - m, onder, z, x + m, glas, z + 0.13, 'aob').blok(x - h, kruis - p, z, x + h, kruis + p, z + 0.13, 'alr').blok(x - h, glas, z, x + h, glas + 0.12, z + 0.16, 'alr').blok(x - h, onder, z, x - h + p, glas, z + 0.1, 'alob').blok(x + h - p, onder, z, x + h, glas, z + 0.1, 'arob');
  k.verf(LICHT, MAT.steen).blok(x - h - 0.1, onder - 0.16, 0, x + h + 0.1, onder, 0.12, 'a').vlak([x - h, onder, 0.12], [x + h, onder, 0.12], [x + h, onder + 0.1, z], [x - h, onder + 0.1, z]);
  const g = nis(v), bi = boogLijn(g, 8), bu = boogLijn(g, 8, 0.13); for (let i = 0; i < 8; i++) k.vlak([bi[i][0], bi[i][1], 0.07], [bi[i + 1][0], bi[i + 1][1], 0.07], [bu[i + 1][0], bu[i + 1][1], 0.07], [bu[i][0], bu[i][1], 0.07]).vlak([bu[i][0], bu[i][1], 0], [bu[i][0], bu[i][1], 0.07], [bu[i + 1][0], bu[i + 1][1], 0.07], [bu[i + 1][0], bu[i + 1][1], 0]);
  if (tracering) { // twee ronde passen met een hart ertussen
    const y = top - boog + 0.02, r = h * 0.46, q = z + 0.09, dik = 0.035, op = Math.min(1, (boog * 0.72) / r); k.verf(KRUIS, MAT.steen);
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const A = (i / 5) * Math.PI, C = ((i + 1) / 5) * Math.PI; k.staaf([x + s * h * 0.49 + Math.cos(A) * r, y + Math.sin(A) * r * op, q], [x + s * h * 0.49 + Math.cos(C) * r, y + Math.sin(C) * r * op, q], dik, 3); } k.staaf([x, y + 0.02, q], [x + s * h * 0.2, y + boog * 0.62, q], dik, 3).staaf([x + s * h * 0.2, y + boog * 0.62, q], [x, y + boog * 0.8, q], dik, 3); }
  }
  if (v.vol) k.verf(ZIJ, MAT.steen).blok(x - h, glas + 0.12, z, x + h, top - boog - 0.05, z + 0.12, 'ab'); // het bovenste stuk van de nis is dichtgemetseld
  if (v.luik) luiken(k, x, h, onder, kruis);
}
/** Halve luiken naast de onderste lichten: ze staan schuin open, rood met twee witte vakken. */
function luiken(k: Bouwer, x: number, h: number, onder: number, top: number) { for (const s of [-1, 1]) luik(k, x + s * (h + 0.02), onder, top, h, s, ROOD, 0.95, WIT); }
/** Klein raam op de muur, zonder nis: vier lichten in een stenen raamwerk. */
function luchtraam(k: Bouwer, x: number, b: number, onder: number, top: number, luik = false) {
  const h = b / 2, c = onder + (top - onder) * 0.47; k.verf(KRUIS, MAT.steen).blok(x - h - 0.09, onder - 0.12, 0, x + h + 0.09, top + 0.1, 0.05, 'a').verf(GLAS, MAT.ruit); for (const s of [-1, 1]) for (const [y0, y1] of [[onder, c - 0.05], [c + 0.05, top]]) { const l = s < 0 ? x - h : x + 0.05, r = s < 0 ? x - 0.05 : x + h; k.vlak([l, y0, 0.056], [r, y0, 0.056], [r, y1, 0.056], [l, y1, 0.056]); }
  k.verf(LICHT, MAT.steen).blok(x - h - 0.16, onder - 0.2, 0, x + h + 0.16, onder - 0.1, 0.14, 'a'); if (luik) luiken(k, x, h + 0.05, onder, c);
}
/** Trede van een topgevel: blok met een schuine afdekking. */
const trede = (k: Bouwer, kleur: Kleur, x: number, y0: number, y1: number, z0: number, z1: number, los = false) => { k.verf(kleur, MAT.steen).blok(-x, y0, z0, x, y1, z1, los ? 'bo' : 'o'); k.verf(LICHT, MAT.steen).blok(-x - 0.07, y1, z0 - 0.07, x + 0.07, y1 + 0.13, z1 + 0.07); };

/** In 1670 waren er nog geen kap boven het bordes, geen klokkenspel, geen stenen schavot en geen vlaggenmast. Wat er toen wel was, staat in src/gouda1670/stad/raadhuis.ts. */
let toen = false;
/** `schijn` krijgt alleen de romp van de toren: die geeft schaduw zonder het uitstekende deel, want de schaduw wordt van bovenaf gemeten. */
export function bouwStadhuis(k: Bouwer, doek: Bouwer, schijn: Bouwer, in1670 = false) {
  toen = in1670;
  // plaatselijk: x naar rechts (oost) als je voor het bordes staat, z naar je toe (zuid), de voorgevel op z = 0
  const [ax, ay] = NOORD, M = new Matrix4().set(ay, 0, -ax, STADHUIS.x, 0, 1, 0, 0, ax, 0, ay, -STADHUIS.y, 0, 0, 0, 1);
  const hier = (b: Bouwer, x: number, y: number, z: number, draai = 0) => b.matrix(M.clone().multiply(new Matrix4().makeRotationY(draai).setPosition(x, y, z)));
  voorgevel(k, hier); k.zweeft = true; toren(k, hier); k.zweeft = false;
  hier(schijn, 0, 0, UIT - T).blok(-T, 16, -T, T, 26.2, T - UIT).ring(0, 0, 1.1, 0.06, 26.2, 36.3, 8);
  for (const s of [-1, 1]) zijgevel(k, hier, s); achtergevel(k, hier); dak(k, hier); bordes(k, hier); if (!toen) vlaggenmast(k, doek); toen = false;
}
type Hier = (b: Bouwer, x: number, y: number, z: number, draai?: number) => Bouwer;

function voorgevel(k: Bouwer, hier: Hier) {
  hier(k, 0, 0, 0); const V: Venster[] = [];
  for (const x of [-RAAM, RAAM]) V.push({ x, b: 1.95, onder: 3.25, kruis: 5.4, glas: 7.1, top: 7.95, boog: 0.78 });
  for (const x of [-RAAM, 0, RAAM]) V.push({ x, b: 1.95, onder: 8.95, kruis: 10.15, glas: 11.42, top: 12.22, boog: 0.72 }, { x, b: 1.95, onder: 12.98, kruis: 13.95, glas: 15.12, top: 15.98, boog: 0.78 });
  wand(k, -W, W, 0, 16.2, [...V.map(nis), { x: 0, b: 1.95, onder: 2.45, top: 5.3, boog: 0.9, rond: true, dicht: DIEP, kruis: false }], [VOOR, MAT.steen], 0.36); for (const v of V) kruisraam(k, v, 0.36);
  k.verf(LICHT, MAT.steen).blok(-W, 2.42, 0, W, 2.56, 0.12, 'a').blok(-W, 8.2, 0, W, 8.36, 0.14, 'a').blok(-W, 12.32, 0, W, 12.42, 0.12, 'a').blok(-W, 12.42, 0, W, 12.58, 0.26, 'a').blok(-W, 16.12, 0, W, 16.2, 0.12, 'a').blok(-W, 16.2, 0, W, 16.34, 0.24, 'a');
  // deur achter het bordes, met het verhoogde veld in een ezelsrugboog erboven
  k.verf(DEUR).blok(-0.82, 2.45, -0.36, 0.82, 4.5, -0.28, 'ao').verf(GOUD, MAT.glans).ring(0.16, -0.24, 0.05, 0.05, 3.4, 3.5, 6).verf(DONKER).blok(-0.02, 2.45, -0.28, 0.02, 4.5, -0.27, 'aobt').verf(GLAS, MAT.ruit).vlak([-0.78, 4.56, -0.34], [0.78, 4.56, -0.34], [0.5, 5.05, -0.34], [-0.5, 5.05, -0.34]); k.verf(LICHT, MAT.steen); for (const s of [-1, 1]) k.blok(s * 1.16 - 0.17, 2.45, 0, s * 1.16 + 0.17, 5.0, 0.16, 'a');
  k.verf(DIEP, MAT.steen).vlak([-1.02, 5.95, 0.03], [1.02, 5.95, 0.03], [0.42, 6.95, 0.03], [0, 7.6, 0.03], [-0.42, 6.95, 0.03]); const rug = (t: number): [number, number] => [1.22 * (1 - t) ** 0.8 * (1 - 0.28 * Math.sin(t * Math.PI)), 5.9 + 1.95 * t];
  for (const s of [-1, 1]) { k.verf(LICHT, MAT.steen); for (let i = 0; i < 6; i++) { const a = rug(i / 6), b = rug((i + 1) / 6); k.staaf([s * a[0], a[1], 0.08], [s * b[0], b[1], 0.08], 0.1, 4); if (i) k.ring(s * (a[0] + 0.12), 0.1, 0.1, 0.02, a[1], a[1] + 0.2, 4, 0); } k.verf([186, 174, 150], MAT.steen).romp([[5.98, 0.2, 0.08, 0.06, s * 0.36], [6.35, 0.13, 0.09, 0.08, s * 0.34], [6.62, 0.05, 0.06, 0.08, s * 0.28], [6.74, 0.07, 0.07, 0.08, s * 0.27], [6.86, 0.01, 0.01, 0.08, s * 0.27]], 6); }
  fiaal(k, 0, 0.12, 0.11, 7.7, 8.0, 8.85);
  // vier beelden boven het bordes, daarboven Floris V en Jacoba van Beieren
  k.verf(DIEP, MAT.steen); for (const s of [-1, 1]) for (const [x, y, h] of [[1.675, 9.1, 1.75], [5.2, 9.1, 1.75], [1.675, 13.05, 1.6]]) k.vlak([s * x - 0.4, y, 0.012], [s * x + 0.4, y, 0.012], [s * x + 0.4, y + h, 0.012], [s * x, y + h + 0.45, 0.012], [s * x - 0.4, y + h, 0.012]);
  for (const s of [-1, 1]) { for (const x of [1.675, 5.2]) nisbeeld(k, s * x, 9.25, 0.26, 1.08); nisbeeld(k, s * 1.675, 13.2, 0.26, 0.96); }
  // topgevel: drie treden aan elke kant, met fialen die uit de gevel oprijzen
  let y = 16.2; for (const [x, t] of TREDEN) { trede(k, VOOR, x, y, t, -0.7, 0); y = t; }
  k.verf(LICHT, MAT.steen); for (const s of [-1, 1]) for (const [x, a, b] of [[2.32, 16.34, 21.3], [2.98, 16.34, 19.6], [4.1, 16.34, 17.8]]) k.blok(s * x - 0.06, a, 0, s * x + 0.06, b, 0.1, 'ao'); for (const s of [-1, 1]) { fiaal(k, s * 4.62, 0.14, 0.21, 15.6, 19.0, 22.9); fiaal(k, s * 3.42, 0.14, 0.21, 16.3, 20.6, 24.7); }
  k.zweeft = true; // hangtorentjes: ze beginnen pas bij de goot, op een kraagsteen
  for (const s of [-1, 1]) { const x = s * W, z = -0.12;
    k.verf(LICHT, MAT.steen).ring(x, z, 0.12, 0.34, 10.75, 11.15, 8).ring(x, z, 0.34, 0.56, 11.15, 11.55, 8).ring(x, z, 0.62, 0.62, 11.55, 11.7, 8).ring(x, z, 0.62, 0.98, 11.7, 12.3, 8).ring(x, z, 1.08, 1.08, 12.3, 12.52, 8).schijf(x, 12.52, z, 1.08);
    for (const a of [0.15, 0.5, 0.85]) { const c = Math.cos(a * Math.PI), t = Math.sin(a * Math.PI); k.romp([[11.2, 0.05, 0.05, z + t * 0.62, x + c * 0.62], [11.45, 0.14, 0.14, z + t * 0.7, x + c * 0.7], [11.7, 0.12, 0.12, z + t * 0.78, x + c * 0.78], [11.82, 0.02, 0.02, z + t * 0.78, x + c * 0.78]], 5); }
    k.verf(GRIJS, MAT.steen).ring(x, z, 0.94, 0.94, 12.52, 16.4, 8); k.verf(LICHT, MAT.steen).ring(x, z, 1.03, 1.03, 14.42, 14.56, 8).schijf(x, 14.56, z, 1.03).ring(x, z, 1.12, 1.12, 16.3, 16.5, 8);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; k.ring(x + Math.cos(a) * 0.94, z + Math.sin(a) * 0.94, 0.08, 0.08, 12.52, 16.3, 4); const b = ((i + 1) / 8) * Math.PI * 2, c = Math.cos(b), t = Math.sin(b), q = 0.885, p = (u: number, h: number): P => [x + c * q - t * u, h, z + t * q + c * u]; k.verf(i % 2 ? DIEP : DONKER, MAT.steen); for (const h of [12.8, 14.75]) k.vlak(p(0.15, h), p(-0.15, h), p(-0.15, h + 1.05), p(0, h + 1.3), p(0.15, h + 1.05)); k.verf(LICHT, MAT.steen); }
    k.verf(LEI, MAT.lei); const S: [number, number][] = [[1.24, 16.5], [0.84, 17.1], [0.6, 18.1], [0.42, 19.5], [0.24, 21.1], [0.06, 22.7]]; for (let i = 0; i < S.length - 1; i++) k.ring(x, z, S[i][0], S[i + 1][0], S[i][1], S[i + 1][1], 8); pin(k, x, z, 22.65, 0.1, 1.5); }
  k.zweeft = false;
}
/** Vergulde bol met een roede en een vaantje. */
const pin = (k: Bouwer, x: number, z: number, y: number, r: number, h: number) => { k.verf(GOUD, MAT.glans).ring(x, z, r * 0.3, r, y, y + r * 0.8, 8).ring(x, z, r, r * 0.3, y + r * 0.8, y + r * 1.6, 8).verf([120, 96, 52], MAT.glans).staaf([x, y + r, z], [x, y + h, z], 0.024).vlak([x, y + h * 0.78, z], [x + h * 0.15, y + h * 0.8, z], [x + h * 0.15, y + h * 0.86, z], [x, y + h * 0.9, z]); };

function toren(k: Bouwer, hier: Hier) {
  const S: [Kleur, number] = [VOOR, MAT.steen], mid = UIT - B; hier(k, 0, 0, UIT);
  // de toren rijdt schrijlings op de gevel: kraagstenen, een open nis, de loggia
  wand(k, -T, T, 16.2, 17.9, [{ x: 0, b: 1.9, onder: 16.2, top: 17.62, boog: 0.95, rond: true, dicht: DIEP, kruis: false }], S, 1.1); wand(k, -T, T, 17.9, 22.1, [{ x: 0, b: 2.3, onder: 18.05, top: 21.4, boog: 1.12, rond: true, dicht: [96, 88, 78], kruis: false }], S, 1.0);
  lijst(k, { x: 0, b: 1.9, onder: 16.2, top: 17.62, boog: 0.95, rond: true }, 0.14, 0.08); lijst(k, { x: 0, b: 2.3, onder: 18.05, top: 21.4, boog: 1.12, rond: true }, 0.15, 0.09);
  k.verf(DONKER, MAT.ruit); for (const s of [-1, 1]) k.vlak([s * 0.5 - 0.22, 19.0, -0.98], [s * 0.5 + 0.22, 19.0, -0.98], [s * 0.5 + 0.22, 20.0, -0.98], [s * 0.5, 20.3, -0.98], [s * 0.5 - 0.22, 20.0, -0.98]); ypsilon(k, 0, 1.15, 18.2, 20.3, 21.36, -0.2, 0.085); hek(k, -1.32, 1.32, 18.0, 1.15, 0.06, 8);
  hier(k, 0, 0, 0); k.verf(...S); for (const s of [-1, 1]) { const x = s * T, v: P[] = [[x, 16.2, s > 0 ? UIT : -2.2], [x, 16.2, s > 0 ? -2.2 : UIT], [x, 22.1, s > 0 ? -2.2 : UIT], [x, 22.1, s > 0 ? UIT : -2.2]]; k.vlak(...v); } k.vlak([T, 18, -2.2], [-T, 18, -2.2], [-T, 22.1, -2.2], [T, 22.1, -2.2]).vlak([-T, 16.2, 0], [T, 16.2, 0], [T, 16.2, UIT], [-T, 16.2, UIT]);
  k.verf(LICHT, MAT.steen).blok(-T - 0.12, 17.8, -0.6, T + 0.12, 17.98, UIT + 0.16).blok(-T - 0.12, 22.0, -2.3, T + 0.12, 22.18, UIT + 0.12); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.blok(s * 1.5 - 0.17 + i * 0.01, 14.95 + i * 0.32, 0, s * 1.5 + 0.17 - i * 0.01, 15.29 + i * 0.32, 0.32 + i * 0.27, 'a');
  // klokkenverdieping: aan vier kanten open, met de luidklok van Peter Waghevens uit 1509 erin
  for (let i = 0; i < 4; i++) { const h = (i * Math.PI) / 2, g: Gat = { x: 0, b: 1.5, onder: 22.6, top: 24.98, boog: 0.74, rond: true, leeg: true, kruis: false }; hier(k, Math.sin(h) * B, 0, mid + Math.cos(h) * B, h); wand(k, -B, B, 22.1, 26.1, [g], S, 0.42); lijst(k, g, 0.2, 0.07); ypsilon(k, 0, 0.75, 22.6, 24.1, 24.95, -0.22, 0.065);
    k.verf(DIEP); for (const s of [-1, 1]) k.vlak([s * 1.2 - 0.045, 22.9, 0.006], [s * 1.2 + 0.045, 22.9, 0.006], [s * 1.2 + 0.045, 24.7, 0.006], [s * 1.2 - 0.045, 24.7, 0.006]); k.verf(LICHT, MAT.steen); for (let j = 0; j < 8; j++) { const a = -1.4 + j * 0.35, y = (q: number) => (q % 2 ? 25.78 : 25.36); k.staaf([a, y(j), 0.03], [a + 0.35, y(j + 1), 0.03], 0.05, 3); }
    hek(k, -B - 0.16, B + 0.16, 26.24, 0.95, 0.12, 8); }
  hier(k, 0, 0, mid); k.verf(LICHT, MAT.steen).blok(-B - 0.1, 25.9, -B - 0.1, B + 0.1, 26.06, B + 0.1).blok(-B - 0.24, 26.06, -B - 0.24, B + 0.24, 26.26, B + 0.24).verf(BRONS, MAT.glans); for (const [r0, r1, y0, y1] of [[0.5, 0.4, 23.1, 23.35], [0.4, 0.29, 23.35, 23.85], [0.29, 0.1, 23.85, 24.06]]) k.ring(0, 0, r0, r1, y0, y1, 12, 0.5, true); k.verf([96, 72, 52]).blok(-1.3, 24.1, -0.1, 1.3, 24.32, 0.1);
  for (const s of [-1, 1]) for (const t of [-1, 1]) fiaal(k, s * (B + 0.36), t * (B + 0.1), 0.2, t > 0 ? 18.2 : 20.4, 23.2, 26.7);
  for (let i = 0; i < 12; i++) { const h = Math.floor(i / 3) * (Math.PI / 2), u = [-1, -0.36, 0.36][i % 3] * (B + 0.14), c = Math.cos(h), s = Math.sin(h), q = B + 0.14; fiaal(k, s * q + c * u, c * q - s * u, i % 3 ? 0.13 : 0.19, 26.2, i % 3 ? 27.4 : 27.6, i % 3 ? 29.6 : 30.2); }
  // loden trommel, een kroontje en de naald
  k.verf(LOOD, MAT.lei).ring(0, 0, 1.14, 1.08, 26.2, 28.45, 8).verf(DONKER).ring(0, 0, 0.98, 0.98, 28.45, 28.8, 8).verf(LICHT, MAT.steen).ring(0, 0, 1.24, 1.24, 28.8, 29, 8).schijf(0, 29, 0, 1.24); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), d = Math.cos(b), t = Math.sin(b); k.verf(LICHT, MAT.steen).ring(c * 1.04, s * 1.04, 0.07, 0.07, 28.4, 28.85, 4).staaf([c * 1.14, 29, s * 1.14], [c * 1.14, 30.9, s * 1.14], 0.028, 3).drie([d * 1.16 + t * 0.36, 29, t * 1.16 - d * 0.36], [d * 1.12, 29.6, t * 1.12], [d * 1.16 - t * 0.36, 29, t * 1.16 + d * 0.36]); }
  k.verf(LEI, MAT.lei); const N: [number, number][] = [[0.98, 29], [0.76, 29.8], [0.6, 31.2], [0.42, 33], [0.23, 34.9], [0.07, 36.3]]; for (let i = 0; i < N.length - 1; i++) k.ring(0, 0, N[i][0], N[i + 1][0], N[i][1], N[i + 1][1], 8); pin(k, 0, 0, 36.25, 0.24, 1.75);
}
/** Lijst die rond een boogopening op de muur ligt. */
function lijst(k: Bouwer, g: Gat, b: number, uit: number) {
  k.verf(LICHT, MAT.steen); const i0 = boogLijn(g, 10), i1 = boogLijn(g, 10, b), z = uit, y = i0[0][1]; for (let i = 0; i < 10; i++) k.vlak([i0[i][0], i0[i][1], z], [i0[i + 1][0], i0[i + 1][1], z], [i1[i + 1][0], i1[i + 1][1], z], [i1[i][0], i1[i][1], z]).vlak([i1[i][0], i1[i][1], 0], [i1[i][0], i1[i][1], z], [i1[i + 1][0], i1[i + 1][1], z], [i1[i + 1][0], i1[i + 1][1], 0]);
  for (const s of [-1, 1]) { const a = g.x + (s * g.b) / 2; k.blok(Math.min(a, a + s * b), g.onder, 0, Math.max(a, a + s * b), y, z, 'ao'); }
}
/** Middenstijl die in de boog in tweeën splitst, met een ronde pas aan elke kant. */
function ypsilon(k: Bouwer, x: number, h: number, voet: number, hals: number, top: number, z: number, d: number) {
  k.verf(KRUIS, MAT.steen).blok(x - d, voet, z - d, x + d, hals, z + d, 'ob'); for (const s of [-1, 1]) { const p = (t: number): P => [x + s * h * 0.72 * Math.sin((t * Math.PI) / 2), hals + (top - hals) * (1 - Math.cos((t * Math.PI) / 2)) ** 0.8, z]; for (let i = 0; i < 4; i++) k.staaf(p(i / 4), p((i + 1) / 4), d * 0.85, 4); const q = (t: number): P => [x + s * h * (0.52 + 0.44 * Math.cos(t * Math.PI)), hals - 0.12 + Math.sin(t * Math.PI) * h * 0.4, z]; for (let i = 0; i < 6; i++) k.staaf(q(i / 6), q((i + 1) / 6), d * 0.6, 3); }
}

/** Lange zijde. De achterste helft ligt een trede hoger dan de voorste, en ertussen steekt een dwarskap met een eigen trapgeveltje uit het dak. */
function zijgevel(k: Bouwer, hier: Hier, s: number) {
  hier(k, s * W, 0, s > 0 ? 0 : -L, (s * Math.PI) / 2); const X = (t: number) => (s > 0 ? t : L - t), KNIK = 15.4, S: [Kleur, number] = [ZIJ, MAT.steen], stuk = (a: number, b: number, y0: number, y1: number, v: Venster[]) => { wand(k, Math.min(X(a), X(b)), Math.max(X(a), X(b)), y0, y1, v.map(nis), S, 0.3); for (const q of v) kruisraam(k, q, 0.3); };
  const rij = (t: number[], onder: number, kruis: number, glas: number, top: number, boog: number): Venster[] => t.map(q => ({ x: X(q), b: 1.28, onder, kruis, glas, top, boog, luik: true }));
  if (s > 0) { stuk(0, KNIK, 0, 8.45, [...rij([4.9, 7.6, 10.3], 3.25, 4.7, 6.35, 7.0, 0.5), ...rij([13.7], 4.9, 6.15, 7.4, 8.05, 0.5)]); stuk(KNIK, L, 0, 8.45, rij([17.1, 19.8, 22.5, 25.2, 31], 4.9, 6.15, 7.4, 8.05, 0.5)); }
  else { stuk(0, KNIK, 0, 8.45, [...rij([2.6, 5.3, 8], 3.3, 4.42, 5.8, 7.85, 0.5), ...rij([13.2], 3.75, 4.87, 6.2, 8.05, 0.5)].map(v => ({ ...v, vol: true }))); stuk(KNIK, L, 0, 8.45, rij([17.1, 20.1, 23.2, 26.4, 30.9], 4.9, 6.15, 7.4, 8.05, 0.5)); }
  stuk(0, KNIK, 8.45, GOOT, rij(s > 0 ? [4.9, 7.6, 10.3, 13.1] : [2.6, 5.3, 8, 10.6, 13.2], 8.85, 10.1, 11.25, 11.9, 0.48)); stuk(KNIK, L, 8.45, GOOT, rij(s > 0 ? [17.8, 20.4, 23, 25.6, 31] : [17.8, 20.4, 23.3, 26.4, 30.9], 9.75, 10.9, 11.95, 12.32, 0.26));
  const balk = (a: number, b: number, y0: number, y1: number, d: number) => k.blok(Math.min(X(a), X(b)), y0, 0, Math.max(X(a), X(b)), y1, d, 'a'); k.verf(LICHT, MAT.steen); balk(0, L, 2.42, 2.56, 0.12); balk(0, KNIK, 8.2, 8.36, 0.13); balk(KNIK, L, 8.72, 8.88, 0.13); balk(0.9, L, 12.5, GOOT, 0.36); balk(0.9, L, 12.4, 12.5, 0.2); balk(KNIK - 0.27, KNIK + 0.27, 0, 12.4, 0.2);
  for (let t = 1.7; t < L - 0.3; t += 1.32) balk(t - 0.09, t + 0.09, 12.2, 12.5, 0.28);
  for (const t of s > 0 ? [6.2, 9, 12, 18.4, 21.2, 24, 28.6] : []) { const x = X(t); k.verf(LICHT, MAT.steen).blok(x - 0.52, 0.62, 0, x + 0.52, 1.72, 0.05, 'a').verf(DONKER, MAT.ruit).vlak([x - 0.4, 0.75, 0.055], [x + 0.4, 0.75, 0.055], [x + 0.4, 1.4, 0.055], [x, 1.6, 0.055], [x - 0.4, 1.4, 0.055]).verf(DONKER); for (const u of [-0.2, 0, 0.2]) k.staaf([x + u, 0.75, 0.08], [x + u, 1.5, 0.08], 0.018, 3); }
  if (s < 0) westkant(k, X); else if (!toen) klokkenspel(k, X(2.3));
  if (toen && s > 0) return; // daar stonden toen twee dakkapellen uit 1626
  // dwarskap: 2,6 m breed, met wangen van steen
  const c = X(16.9), b = 1.32, h = 15.2, n = 17.4, diep = (y: number) => -((y - GOOT) * W) / (NOK - GOOT) - 0.35; k.verf(ZIJ, MAT.steen).vlak([c - b, GOOT, 0], [c + b, GOOT, 0], [c + b, h, 0], [c - b, h, 0]).vlak([c + b, GOOT, 0], [c + b, GOOT, diep(GOOT)], [c + b, h, diep(h)], [c + b, h, 0]).vlak([c - b, GOOT, diep(GOOT)], [c - b, GOOT, 0], [c - b, h, 0], [c - b, h, diep(h)]);
  k.verf(LEI, MAT.lei).vlak([c + b + 0.14, h - 0.1, -0.3], [c + b + 0.14, h - 0.1, diep(h) - 0.2], [c, n, diep(n) - 0.2], [c, n, -0.3]).vlak([c - b - 0.14, h - 0.1, diep(h) - 0.2], [c - b - 0.14, h - 0.1, -0.3], [c, n, -0.3], [c, n, diep(n) - 0.2]);
  const g = [[1.5, 15.55], [1.12, 16.15], [0.76, 16.75], [0.4, 17.4]]; let y = h; for (const [q, t] of g) { k.verf(ZIJ, MAT.steen).blok(c - q, y, -0.42, c + q, t, 0.02, 'o').verf(LICHT, MAT.steen).blok(c - q - 0.06, t, -0.48, c + q + 0.06, t + 0.1, 0.08); y = t; } fiaal(k, c, -0.2, 0.13, 17.4, 17.8, 19); luchtraam(k, c, 1.1, 13.25, 14.85, true);
}
/** Wat alleen de westkant heeft: de houten luifel met fietsen eronder, lage kelderramen, muurankers en het reliëf van Sint-Joris met de draak. */
function westkant(k: Bouwer, X: (t: number) => number) {
  const HOUT: Kleur = [74, 58, 48], IJZER: Kleur = [46, 46, 50], y0 = 2.14, y1 = 2.38, d = 1.66, p = (t: number, y: number, z: number): P => [X(t), y, z]; k.verf([96, 92, 92], MAT.lei).vlak(p(15.5, y0, d), p(0.5, y0, d), p(0.5, y1, 0), p(15.5, y1, 0)); k.verf(HOUT).vlak(p(0.5, y0 - 0.06, d), p(15.5, y0 - 0.06, d), p(15.5, y1 - 0.06, 0), p(0.5, y1 - 0.06, 0)).vlak(p(15.5, y0 - 0.12, d), p(0.5, y0 - 0.12, d), p(0.5, y0 + 0.02, d), p(15.5, y0 + 0.02, d));
  for (const t of [0.5, 15.5]) k.vlak(p(t, y0 - 0.1, d), p(t, y1 - 0.1, 0), p(t, y1, 0), p(t, y0 + 0.02, d)); k.blok(X(15.5), y0 - 0.22, d - 0.3, X(0.5), y0 - 0.08, d - 0.16);
  for (const t of [0.75, 3.3, 5.85, 8.15, 10.6, 13, 15.25]) { const x = X(t), z = d - 0.23; k.blok(x - 0.07, 0, z - 0.07, x + 0.07, y0 - 0.2, z + 0.07, 'o').staaf([x, y1 - 0.14, 0], [x, y0 - 0.14, z], 0.055, 4); let a: P = [x, 1.05, z - 0.04]; for (let i = 1; i <= 5; i++) { const q = (i / 5) * (Math.PI / 2), e: P = [x, 1.05 + 1.05 * Math.sin(q), z - 0.04 - 0.95 * (1 - Math.cos(q))]; k.staaf(a, e, 0.06, 4); a = e; } }
  // twaalf smalle keldergaten op een rij
  for (let i = 0; i < 12; i++) { const x = X(17.4 + i * 1.12); k.verf(LICHT, MAT.steen).blok(x - 0.24, 0.92, 0, x + 0.24, 2.06, 0.05, 'a').verf(DONKER).vlak([x - 0.14, 1.02, 0.055], [x + 0.14, 1.02, 0.055], [x + 0.14, 1.82, 0.055], [x, 1.95, 0.055], [x - 0.14, 1.82, 0.055]).verf(IJZER).staaf([x, 1.02, 0.075], [x, 1.93, 0.075], 0.016, 3); }
  k.verf(IJZER); for (const [y, h, T] of [[5.9, 1.15, [1.3, 3.95, 6.65, 10.4, 15.9, 18.6, 21.65, 24.8, 32.4]], [10.5, 1.05, [1.3, 3.95, 6.65, 9.3, 11.9, 14.5, 19.1, 21.85, 24.85, 28.7, 32.4]]] as [number, number, number[]][]) for (const t of T) k.blok(X(t) - 0.028, y, 0, X(t) + 0.028, y + h, 0.06, 'aob');
  if (toen) return;
  // Sint-Joris verslaat de draak: een nis van lichte steen, bovenin de stralende zon en onderin de tekst voor 1940-1945
  const x = X(28.65), S: Kleur = [204, 197, 180], F: Kleur = [158, 149, 130], D: Kleur = [118, 111, 96], g: Gat = { x, b: 1.46, onder: 3.45, top: 8.05, boog: 0.72 }, A = boogLijn(g, 8), z = 0.09, at = (u: number, y: number, uit = z): P => [x + u, y, uit]; lijst(k, g, 0.13, 0.12); k.verf(S, MAT.pleister); for (let i = 0; i < 8; i++) k.vlak([A[i][0], g.onder, 0.03], [A[i + 1][0], g.onder, 0.03], [A[i + 1][0], A[i + 1][1], 0.03], [A[i][0], A[i][1], 0.03]);
  k.verf(F, MAT.steen); for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, c = Math.cos(a), q = Math.sin(a); k.staaf(at(c * 0.17, 7.4 + q * 0.17, 0.06), at(c * 0.38, 7.4 + q * 0.34, 0.06), 0.028, 3); } k.rondel(x, 7.42, 0.07, 0.15, 10);
  k.verf(F, MAT.steen).romp([[5.62, 0.2, 0.09, 0.14, x + 0.02], [5.86, 0.15, 0.1, 0.15, x + 0.02], [6.3, 0.21, 0.12, 0.16, x + 0.04], [6.5, 0.17, 0.1, 0.16, x + 0.05], [6.58, 0.06, 0.06, 0.16, x + 0.05]], 8).romp([[6.56, 0.06, 0.06, 0.18, x + 0.07], [6.7, 0.115, 0.11, 0.19, x + 0.08], [6.82, 0.1, 0.1, 0.18, x + 0.08], [6.88, 0.02, 0.02, 0.18, x + 0.08]], 8).staaf(at(-0.12, 6.42, 0.18), at(-0.36, 6.78, 0.22), 0.07, 5).staaf(at(-0.36, 6.78, 0.22), at(-0.3, 7.16, 0.28), 0.055, 5).staaf(at(0.2, 6.4, 0.18), at(0.4, 6.1, 0.24), 0.065, 5).staaf(at(0.4, 6.1, 0.24), at(0.22, 5.86, 0.28), 0.05, 5).staaf(at(-0.06, 5.7, 0.18), at(-0.26, 5.28, 0.22), 0.09, 5).staaf(at(-0.26, 5.28, 0.22), at(-0.3, 4.82, 0.18), 0.065, 5).staaf(at(0.12, 5.7, 0.18), at(0.26, 5.36, 0.24), 0.09, 5).staaf(at(0.26, 5.36, 0.24), at(0.2, 4.98, 0.2), 0.065, 5); k.verf(D, MAT.steen).staaf(at(-0.42, 7.26, 0.3), at(0.58, 6.66, 0.22), 0.03, 4).staaf(at(-0.36, 7.1, 0.28), at(-0.26, 7.3, 0.28), 0.026, 3); k.verf(F, MAT.steen).vlak(at(0.0, 6.5, 0.06), at(-0.12, 5.7, 0.06), at(-0.56, 5.9, 0.06), at(-0.4, 6.42, 0.06));
  { const B: [number, number, number][] = [[0.42, 6.12, 0.05], [0.6, 5.75, 0.08], [0.56, 5.3, 0.12], [0.28, 4.86, 0.16], [-0.08, 4.78, 0.17], [-0.4, 4.98, 0.13], [-0.52, 5.32, 0.09], [-0.36, 5.58, 0.06]]; k.verf(D, MAT.steen); for (let i = 0; i < B.length - 1; i++) k.staaf(at(B[i][0], B[i][1], 0.15), at(B[i + 1][0], B[i + 1][1], 0.15), (B[i][2] + B[i + 1][2]) / 2, 5); k.romp([[5.98, 0.06, 0.06, 0.2, x + 0.34], [6.14, 0.13, 0.08, 0.22, x + 0.36], [6.26, 0.04, 0.05, 0.2, x + 0.42]], 6).vlak(at(-0.1, 4.94, 0.22), at(0.2, 4.98, 0.22), at(0.6, 4.72, 0.12), at(0.34, 4.6, 0.12)); }
  k.verf(F, MAT.steen).blok(x - 0.62, 3.6, 0.03, x + 0.62, 4.46, 0.08, 'a').verf(D); tekst(k, '1940 1945', x, 4.27, 0.085, 0.1, 0.3, 0.12); for (let i = 0; i < 6; i++) k.vlak(at(-0.5 + (i % 2) * 0.05, 3.7 + i * 0.09, 0.086), at(0.5 - (i % 3) * 0.05, 3.7 + i * 0.09, 0.086), at(0.5 - (i % 3) * 0.05, 3.735 + i * 0.09, 0.086), at(-0.5 + (i % 2) * 0.05, 3.735 + i * 0.09, 0.086));
}
/** Klokkenspel uit 1961: om het half uur geeft graaf Floris V de stad haar rechten. Eronder hangt de kaak, het balkonnetje waar je te kijk stond. */
function klokkenspel(k: Bouwer, x: number) {
  k.verf(LICHT, MAT.steen).blok(x - 1.12, 4.45, 0, x + 1.12, 4.62, 0.52, 'a').blok(x - 1.12, 4.62, 0, x - 0.9, 7.9, 0.24, 'a').blok(x + 0.9, 4.62, 0, x + 1.12, 7.9, 0.24, 'a').blok(x - 1.2, 7.9, 0, x + 1.2, 8.06, 0.3, 'a').blok(x - 0.9, 5.95, 0, x + 0.9, 6.07, 0.16, 'a'); for (let i = -3; i <= 3; i++) k.blok(x + i * 0.36 - 0.1, 8.36, 0, x + i * 0.36 + 0.1, 8.62, 0.2, 'a');
  k.verf([44, 66, 112]).vlak([x - 0.9, 4.62, 0.02], [x + 0.9, 4.62, 0.02], [x + 0.9, 7.9, 0.02], [x - 0.9, 7.9, 0.02]); k.verf(DEUR); for (const s of [-1, 1]) k.blok(x + s * 0.68 - 0.18, 4.62, 0.02, x + s * 0.68 + 0.18, 5.6, 0.08, 'a');
  for (const [u, h, kl, kroon] of [[-0.4, 0.74, [176, 40, 44], 0], [-0.13, 0.86, [70, 92, 150], 1], [0.16, 0.76, [206, 170, 84], 0], [0.42, 0.72, [66, 112, 78], 0]] as [number, number, Kleur, number][]) { k.verf(kl).romp([[4.62, 0.12, 0.09, 0.3, x + u], [4.62 + h * 0.6, 0.08, 0.07, 0.3, x + u], [4.62 + h * 0.78, 0.1, 0.07, 0.3, x + u], [4.62 + h * 0.84, 0.04, 0.04, 0.3, x + u]], 6).verf([226, 184, 152]).romp([[4.62 + h * 0.82, 0.04, 0.04, 0.3, x + u], [4.62 + h * 0.92, 0.065, 0.065, 0.3, x + u], [4.62 + h, 0.02, 0.02, 0.3, x + u]], 6); if (kroon) k.verf(GOUD, MAT.glans).ring(x + u, 0.3, 0.06, 0.09, 4.62 + h, 4.62 + h + 0.1, 6); }
  k.verf(GOUD, MAT.glans); for (let i = 0; i < 8; i++) { const r = 0.115 - i * 0.008, u = x - 0.76 + i * 0.217; k.ring(u, 0.17, r, r * 0.5, 6.2, 6.2 + r * 2, 7).staaf([u, 6.2 + r * 2, 0.17], [u, 6.62, 0.17], 0.012, 3); } k.staaf([x - 0.9, 6.62, 0.17], [x + 0.9, 6.62, 0.17], 0.025);
  k.verf(GOUD, MAT.glans).rondel(x, 7.26, 0.05, 0.53, 20).verf([34, 44, 66]).rondel(x, 7.26, 0.07, 0.49, 20).verf(GOUD, MAT.glans); for (let i = 0; i < 12; i++) { const a = (i / 6) * Math.PI, c = [x + Math.sin(a) * 0.4, 7.26 + Math.cos(a) * 0.4]; k.blok(c[0] - 0.02, c[1] - 0.045, 0.07, c[0] + 0.02, c[1] + 0.045, 0.085, 'a'); } k.staaf([x, 7.26, 0.1], [x + 0.16, 7.05, 0.1], 0.022).staaf([x, 7.26, 0.1], [x - 0.36, 7.26, 0.1], 0.016);
  k.verf(LICHT, MAT.steen).blok(x - 0.95, 2.96, 0, x + 0.95, 3.14, 1.05, 'a').blok(x - 0.6, 2.62, 0, x + 0.6, 2.96, 0.78, 'a').blok(x - 0.4, 2.3, 0, x + 0.4, 2.62, 0.5, 'a').blok(x - 0.22, 1.98, 0, x + 0.22, 2.3, 0.26, 'a'); k.verf(VOOR, MAT.steen).blok(x - 0.95, 3.14, 0.9, x + 0.95, 3.9, 1.03).blok(x - 0.95, 3.14, 0, x - 0.82, 3.9, 0.92).blok(x + 0.82, 3.14, 0, x + 0.95, 3.9, 0.92).verf(LICHT, MAT.steen).blok(x - 1, 3.9, 0.86, x + 1, 4, 1.08); k.verf(DIEP, MAT.steen); for (const u of [-0.47, 0, 0.47]) k.vlak([x + u - 0.15, 3.24, 1.035], [x + u + 0.15, 3.24, 1.035], [x + u + 0.15, 3.6, 1.035], [x + u, 3.78, 1.035], [x + u - 0.15, 3.6, 1.035]);
}

function achtergevel(k: Bouwer, hier: Hier) {
  hier(k, 0, 0, -L, Math.PI); const V: Venster[] = []; // van achteren gezien loopt x naar het westen
  for (const x of [-4.08, -1.36, 1.36, 4.08]) V.push({ x, b: 1.4, onder: 4.85, kruis: 6.05, glas: 7.4, top: 8.3, boog: 0.62, luik: x !== -1.36 }, { x, b: 1.4, onder: 9.9, kruis: 11.0, glas: 12.05, top: 12.8, boog: 0.5, luik: true });
  wand(k, -W, W, 0, 13, V.map(nis), [ACHTER, MAT.steen], 0.3); for (const v of V) kruisraam(k, v, 0.3); k.verf(LICHT, MAT.steen); for (const [y, b] of [[2.42, W], [8.72, W], [12.98, 5.5]]) k.blok(-b, y, 0, b, y + 0.17, 0.16, 'a');
  if (!toen) { // de deur waardoor veroordeelden sinds 1897 niet meer buitenom hoefden: van de grote zaal zo het schavot op
  k.verf(LICHT, MAT.steen).blok(-2.06, 3.9, 0, -0.66, 5.95, 0.5, 'a').blok(-2.14, 5.95, 0, -0.58, 6.1, 0.6, 'a').verf([214, 202, 184]).vlak([-1.86, 3.95, 0.51], [-0.86, 3.95, 0.51], [-0.86, 5.75, 0.51], [-1.86, 5.75, 0.51]).verf(GLAS, MAT.ruit); for (const x of [-1.6, -1.12]) k.vlak([x - 0.17, 4.7, 0.516], [x + 0.17, 4.7, 0.516], [x + 0.17, 5.6, 0.516], [x - 0.17, 5.6, 0.516]); }
  let y = 13; for (const [x, t] of ACHTERTREDEN) { trede(k, ACHTER, x, y, t, -0.7, 0); y = t; } k.verf(LICHT, MAT.steen).blok(-4.7, 15.98, 0, 4.7, 16.15, 0.15, 'a').blok(-3.3, 18.44, 0, 3.3, 18.6, 0.15, 'a'); for (const s of [-1, 1]) k.blok(s * 5.85 - 0.3, 12.3, -0.5, s * 5.85 + 0.3, 12.65, 0.12).blok(s * 5.75 - 0.2, 11.95, -0.4, s * 5.75 + 0.2, 12.3, 0.08);
  for (const s of [-1, 1]) { luchtraam(k, s * 1.36, 1.2, 13.45, 15.05, true); luchtraam(k, s * 1.36, 1.05, 16.55, 17.7); } if (toen) return; nisbeeld(k, 0, 19.3, 0.24, 0.86);
  // de piroen: een pijler op de top met de leeuw die het stadswapen vasthoudt
  k.verf(ACHTER, MAT.steen).blok(-0.66, 22.3, -0.68, 0.66, 23.6, -0.02).blok(-0.42, 23.6, -0.6, 0.42, 24.9, -0.1).verf(LICHT, MAT.steen).blok(-0.74, 23.55, -0.74, 0.74, 23.68, 0.04).blok(-0.54, 24.86, -0.7, 0.54, 25, 0); leeuw(k, 0, 25, -0.35, 1.15);
  schavot(k, hier);
}
/** Zittende leeuw met het wapen van Gouda: rood met een witte baan en gouden sterren. */
export function leeuw(k: Bouwer, x: number, y: number, z: number, m: number) {
  k.verf([158, 132, 98], MAT.steen).romp([[y, 0.24 * m, 0.3 * m, z, x], [y + 0.35 * m, 0.22 * m, 0.24 * m, z, x], [y + 0.72 * m, 0.2 * m, 0.18 * m, z + 0.05 * m, x], [y + 0.86 * m, 0.13 * m, 0.13 * m, z + 0.08 * m, x]], 7).romp([[y + 0.8 * m, 0.17 * m, 0.16 * m, z + 0.08 * m, x], [y + 1.0 * m, 0.23 * m, 0.2 * m, z + 0.08 * m, x], [y + 1.2 * m, 0.17 * m, 0.16 * m, z + 0.08 * m, x], [y + 1.3 * m, 0.04, 0.04, z + 0.08 * m, x]], 7).romp([[y + 0.92 * m, 0.08 * m, 0.1 * m, z + 0.27 * m, x], [y + 1.06 * m, 0.08 * m, 0.1 * m, z + 0.26 * m, x], [y + 1.12 * m, 0.02, 0.02, z + 0.24 * m, x]], 6);
  for (const s of [-1, 1]) k.staaf([x + s * 0.17 * m, y + 0.66 * m, z + 0.12 * m], [x + s * 0.12 * m, y + 0.5 * m, z + 0.36 * m], 0.055 * m, 5).staaf([x + s * 0.2 * m, y, z + 0.28 * m], [x + s * 0.16 * m, y + 0.24 * m, z + 0.24 * m], 0.08 * m, 5);
  const b = 0.21 * m, q = z + 0.38 * m, t = y + 0.68 * m, o = y + 0.16 * m, S = (e: number, w: number, d: number): P[] => [[x - w, t - e * 0.4, q + d], [x - w, o + 0.16 * m, q + d], [x, o + e, q + d], [x + w, o + 0.16 * m, q + d], [x + w, t - e * 0.4, q + d]]; k.verf(ROOD).vlak(...S(0, b, 0)).verf(WIT).vlak([x - b * 0.3, o + 0.05 * m, q + 0.01], [x + b * 0.3, o + 0.05 * m, q + 0.01], [x + b * 0.3, t, q + 0.01], [x - b * 0.3, t, q + 0.01]).verf(GOUD, MAT.glans); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const cx = x + s * b * 0.65, cy = t - (0.1 + i * 0.13) * m, r = 0.045 * m; k.vlak([cx, cy - r, q + 0.012], [cx + r, cy, q + 0.012], [cx, cy + r, q + 0.012], [cx - r, cy, q + 0.012]); }
}
/** Het schavot uit 1697: een stenen plat op bogen met Dorische halfzuilen. */
function schavot(k: Bouwer, hier: Hier) {
  const b = 4.5, d = 5.6, h = 3.9; hier(k, 0, 0, -L - d, Math.PI); const g = (x: number, w: number): Gat => ({ x, b: w, onder: 0, top: 3.05, boog: w / 2, rond: true, dicht: [62, 58, 56], kruis: false }), S: [Kleur, number] = [ACHTER, MAT.steen];
  wand(k, -b, b, 0, 3.25, [g(-2.12, 2.9), g(2.12, 2.9)], S, 0.9); for (const x of [-2.12, 2.12]) { lijst(k, g(x, 2.9), 0.24, 0.08); k.verf([48, 46, 50], MAT.glans); for (let i = -4; i <= 4; i++) { const u = i * 0.31, t = 1.6 + Math.sqrt(Math.max(0, 1.42 ** 2 - u * u)); k.staaf([x + u, 0, -0.4], [x + u, t, -0.4], 0.028, 4); } for (const y of [0.35, 1.6]) k.staaf([x - 1.44, y, -0.4], [x + 1.44, y, -0.4], 0.035, 4); k.verf(LICHT, MAT.steen).blok(x - 0.16, 2.95, 0, x + 0.16, 3.3, 0.16, 'a'); }
  const zuil = (x: number) => { k.verf(LICHT, MAT.steen).blok(x - 0.3, 0, 0, x + 0.3, 0.32, 0.3, 'a').ring(x, 0.02, 0.23, 0.19, 0.32, 2.98, 10, 0, true).blok(x - 0.27, 2.98, 0, x + 0.27, 3.12, 0.27, 'a'); }, kap = (l: number, r: number) => { k.verf(LICHT, MAT.steen).blok(l, 3.12, 0, r, 3.27, 0.3, 'a').verf(ACHTER, MAT.steen).blok(l, 3.27, 0, r, 3.66, 0.24, 'a').verf(LICHT, MAT.steen).blok(l, 3.66, -0.1, r, h, 0.44); for (let x = l + 0.35; x < r - 0.2; x += 0.62) for (const u of [-0.09, 0, 0.09]) k.blok(x + u - 0.03, 3.33, 0.24, x + u + 0.03, 3.64, 0.29, 'a'); };
  for (const x of [-4.14, -0.24, 0.24, 4.14]) zuil(x); kap(-b - 0.2, b + 0.2);
  for (const s of [-1, 1]) { hier(k, s * b, 0, -L - (s > 0 ? 0 : d), (s * Math.PI) / 2); wand(k, 0, d, 0, 3.25, [{ ...g(d / 2, 2.6), dicht: DIEP }], S, 0.22); lijst(k, g(d / 2, 2.6), 0.24, 0.08); zuil(0.4); zuil(d - 0.4); kap(0, d); }
  hier(k, 0, 0, -L); k.verf([176, 168, 154], MAT.steen).vlak([-b, h - 0.02, 0], [-b, h - 0.02, -d], [b, h - 0.02, -d], [b, h - 0.02, 0]);
}

function dak(k: Bouwer, hier: Hier) {
  hier(k, 0, 0, 0); const h = (x: number) => NOK - ((NOK - GOOT) * x) / W; // hoogte van het dakvlak op x
  for (const s of [-1, 1]) { const x = W + 0.24, a: P = [s * x, h(x), -0.6], b: P = [s * x, h(x), -L + 0.6], c: P = [0, NOK, -L + 0.6], d: P = [0, NOK, -0.6]; k.verf(LEIDAK, MAT.lei); if (s > 0) k.vlak(a, b, c, d); else k.vlak(b, a, d, c); }
  k.verf(LOOD, MAT.glans).blok(-0.16, NOK - 0.1, -L + 0.7, 0.16, NOK + 0.1, -0.7);
  if (toen) return;
  // brede schoorsteen dwars op de nok, met een zwaar deksel
  k.verf(ACHTER, MAT.steen).blok(-1.2, 19.6, -18, 1.1, 24.35, -15, 'o').verf(LICHT, MAT.steen).blok(-1.34, 24.35, -18.14, 1.24, 24.55, -14.86).blok(-1.28, 21.75, -18.08, 1.18, 21.9, -14.92); k.verf(DONKER).blok(-0.9, 24.55, -17.6, -0.3, 24.8, -15.4).blok(0.2, 24.55, -17.6, 0.8, 24.8, -15.4);
  // dakkapelletjes in twee rijen, met een spits kapje van lei
  for (const s of [-1, 1]) for (const [t, y] of [[10.2, 14.1], [23.4, 14.1], [28.2, 14.1], [5.4, 14.1], [7.9, 17.7], [20.6, 17.7], [27, 17.7], [12.4, 17.7]]) {
    const x = ((NOK - y) * W) / (NOK - GOOT) + 0.1, w = 0.42, g = 0.85, n = y + 1.75; hier(k, s * x, 0, -t, (s * Math.PI) / 2);
    k.verf(LEI, MAT.lei).blok(-w, y, -g * 1.05, w, y + g, 0, 'aovb').verf([86, 72, 62]).vlak([-w, y, 0], [w, y, 0], [w, y + g, 0], [-w, y + g, 0]).verf(DONKER); for (let i = 0; i < 3; i++) k.vlak([-w + 0.09, y + 0.12 + i * 0.24, 0.02], [w - 0.09, y + 0.12 + i * 0.24, 0.02], [w - 0.09, y + 0.24 + i * 0.24, 0.02], [-w + 0.09, y + 0.24 + i * 0.24, 0.02]);
    const p = w + 0.12, u = y + g - 0.04, f: P = [0, n, -0.36], q: P = [0, n - 0.35, -1.5]; k.verf(LEI, MAT.lei).drie([-p, u, 0.14], [p, u, 0.14], f).vlak([p, u, 0.14], [p, u, -g * 1.1], q, f).vlak([-p, u, -g * 1.1], [-p, u, 0.14], f, q).verf(LOOD, MAT.glans).ring(0, -0.36, 0.05, 0.05, n - 0.05, n + 0.1, 5).ring(0, -0.36, 0.03, 0.01, n + 0.1, n + 0.45, 4);
  }
}

/** Het bordes van Gregorius Cool uit 1603: twee trappen langs de gevel, leeuwen op de hoeken en een houten kap boven de deur. */
function bordes(k: Bouwer, hier: Hier) {
  hier(k, 0, 0, 0); const H = 2.45, v = 3.3, a = 1.25, pl = 1.5, eind = 5.65, n = 14, STEEN: Kleur = [150, 140, 126], op = (x: number) => H * (1 - (x - pl) / (eind - pl)); // hoogte van de trap op afstand x
  k.verf([176, 168, 154], MAT.steen).vlak([-pl, H, v], [pl, H, v], [pl, H, 0], [-pl, H, 0]);
  // onder het plat een poortje tussen pilasters
  hier(k, 0, 0, v); wand(k, -pl, pl, 0, H, [{ x: 0, b: 1.0, onder: 0, top: 1.5, boog: 0.3, rond: true, dicht: DEUR, kruis: false }], [STEEN, MAT.steen], 0.2); hier(k, 0, 0, 0);
  k.verf(LICHT, MAT.steen).blok(-pl - 0.1, H - 0.02, v - 0.1, pl + 0.1, H + 0.1, v + 0.16).blok(-0.66, 0, v, -0.5, 1.5, v + 0.08, 'a').blok(0.5, 0, v, 0.66, 1.5, v + 0.08, 'a').blok(-0.72, 1.5, v, 0.72, 1.64, v + 0.12, 'a'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.blok(s * 0.98 - 0.22, 0.12 + i * 0.52, v, s * 0.98 + 0.22, 0.46 + i * 0.52, v + 0.05, 'a');
  for (const s of [-1, 1]) { const m = (x0: number, x1: number): [number, number] => (s > 0 ? [x0, x1] : [-x1, -x0]);
    for (let i = 0; i < n; i++) { const b = (eind - pl) / n, [x0, x1] = m(pl + i * b, pl + (i + 1) * b), h = H - ((i + 0.55) * H) / n; k.verf([188, 180, 166], MAT.steen).vlak([x0, h, v - 0.1], [x1, h, v - 0.1], [x1, h, a], [x0, h, a]); const x = s * (pl + (i + 1) * b); if (s > 0) k.vlak([x, h - H / n, v - 0.1], [x, h - H / n, a], [x, h, a], [x, h, v - 0.1]); else k.vlak([x, h - H / n, a], [x, h - H / n, v - 0.1], [x, h, v - 0.1], [x, h, a]); }
    for (const z of [v, a]) { // wang met banden, daarop de leuning met peervormige balusters
      const vz = z === v ? 1 : -1, P0: P[] = [[s * pl, 0, z], [s * eind, 0, z], [s * eind, op(eind) + 0.1, z], [s * pl, H + 0.1, z]]; k.verf(STEEN, MAT.steen).vlak(...(s * vz > 0 ? P0 : P0.slice().reverse())); k.verf(LICHT, MAT.steen); const dik = 0.09;
      for (const [o, q] of [[0.14, 0.1], [0.98, 0.12]]) for (let i = 0; i < 1; i++) k.staaf([s * pl, H + o, z - vz * dik], [s * eind, op(eind) + o, z - vz * dik], q, 4);
      for (let i = 0; i < 13; i++) { const x = pl + 0.16 + ((eind - pl - 0.3) * i) / 12, h = op(x) + 0.14; k.ring(s * x, z - vz * dik, 0.045, 0.085, h, h + 0.26, 6).ring(s * x, z - vz * dik, 0.085, 0.04, h + 0.26, h + 0.6, 6).ring(s * x, z - vz * dik, 0.04, 0.07, h + 0.6, h + 0.78, 6); }
    }
    k.verf(LICHT, MAT.steen); for (let i = 1; i < 5; i++) { const y = i * 0.42, x = pl + ((H - y) / H) * (eind - pl) - 0.1; const [x0, x1] = m(pl, x); k.blok(x0, y, v, x1, y + 0.09, v + 0.05, 'a'); } { const x = s * 2.9; k.blok(x - 0.33, 0.42, v, x + 0.33, 1.12, v + 0.08, 'a').verf(DONKER, MAT.ruit).vlak([x - 0.2, 0.54, v + 0.085], [x + 0.2, 0.54, v + 0.085], [x + 0.2, 1.0, v + 0.085], [x - 0.2, 1.0, v + 0.085]); }
    // hoekpost met de schildhoudende leeuw
    k.verf(STEEN, MAT.steen).blok(s * 5.72 - 0.27, 0, v - 0.42, s * 5.72 + 0.27, 1.35, v + 0.12).verf(LICHT, MAT.steen).blok(s * 5.72 - 0.34, 1.35, v - 0.49, s * 5.72 + 0.34, 1.5, v + 0.19).blok(s * 5.72 - 0.33, 0, v - 0.48, s * 5.72 + 0.33, 0.2, v + 0.18); leeuw(k, s * 5.72, 1.5, v - 0.2, 0.92);
    // post en zuil onder de kap
    k.verf(LICHT, MAT.steen).blok(s * 1.62 - 0.2, 0, v - 0.24, s * 1.62 + 0.2, H + 1.1, v + 0.14); if (toen) leeuw(k, s * 1.62, H + 1.1, v - 0.12, 0.72); else k.ring(s * 1.62, v - 0.05, 0.15, 0.12, H + 1.1, 4.45, 9, 0, true).blok(s * 1.62 - 0.19, 4.45, v - 0.24, s * 1.62 + 0.19, 4.62, v + 0.14).blok(s * 1.62 - 0.16, H, 0, s * 1.62 + 0.16, 4.62, 0.2, 'a'); }
  hek(k, -1.42, 1.42, H, 1.02, v - 0.06, 7);
  if (toen) return;
  k.zweeft = true; // de kap: een houten tongewelf met lood gedekt en een boogbord ervoor
  const r = 1.95, y0 = 4.62, top = 5.9, zv = v + 0.18, boog = (t: number, d = 0): [number, number] => { const h = (t * 2 - 1) * Math.PI * 0.5; return [Math.sin(h) * (r + d), y0 + 0.1 + Math.cos(h) * (top - y0 - 0.1 + d)]; };
  k.verf([86, 66, 52]).blok(-r, y0, zv - 0.32, r, y0 + 0.14, zv - 0.06).blok(-r, y0, 0, -r + 0.14, y0 + 0.12, zv).blok(r - 0.14, y0, 0, r, y0 + 0.12, zv);
  for (let i = 0; i < 14; i++) { const p = boog(i / 14), q = boog((i + 1) / 14), A = boog(i / 14, -0.34), C = boog((i + 1) / 14, -0.34), D = boog(i / 14, 0.06), E = boog((i + 1) / 14, 0.06); k.verf([146, 130, 128], MAT.lei).vlak([p[0], p[1], zv], [q[0], q[1], zv], [q[0], q[1], 0], [p[0], p[1], 0]); k.verf([98, 76, 60]).vlak([C[0], C[1], 0], [C[0], C[1], zv - 0.1], [A[0], A[1], zv - 0.1], [A[0], A[1], 0]); k.verf([168, 150, 134]).vlak([A[0], A[1], zv], [C[0], C[1], zv], [q[0], q[1], zv], [p[0], p[1], zv]).verf(LICHT).vlak([p[0], p[1], zv + 0.05], [q[0], q[1], zv + 0.05], [E[0], E[1], zv + 0.05], [D[0], D[1], zv + 0.05]).vlak([D[0], D[1], zv + 0.05], [E[0], E[1], zv + 0.05], [E[0], E[1], zv - 0.12], [D[0], D[1], zv - 0.12]); }
  k.verf([168, 150, 134]).blok(-1.78, y0 - 0.26, zv - 0.16, 1.78, y0 + 0.06, zv).verf(GOUD, MAT.glans); tekst(k, 'AUDITE ET ALTERAM PARTEM', 0, y0 - 0.18, zv + 0.012, 0.155, 0.28, 0.1); fiaal(k, 0, zv - 0.05, 0.09, top - 0.02, top + 0.14, top + 0.75); k.zweeft = false;
}
/** De vlaggenmast op de Markt, met de vlag van Gouda: rood, wit, rood. */
function vlaggenmast(k: Bouwer, doek: Bouwer) {
  const [x, y] = MAST; k.zet(x, 0, -y).verf([188, 180, 166], MAT.steen).ring(0, 0, 0.5, 0.46, 0, 0.45, 8).schijf(0, 0.45, 0, 0.46).verf([34, 38, 42], MAT.glans).ring(0, 0, 0.11, 0.05, 0.45, 12.2, 8).verf(GOUD, MAT.glans).ring(0, 0, 0.03, 0.13, 12.2, 12.32, 8).ring(0, 0, 0.13, 0.03, 12.32, 12.46, 8);
  doek.zet(x, 0, -y, 0.5); const p = (a: number, b: number): P => [0.06 + a * 2.7, 11.9 - b * 0.6 - a * a * 0.5, Math.sin(a * 7) * 0.16 * a]; for (let b = 0; b < 3; b++) { doek.verf(b === 1 ? WIT : ROOD, MAT.doek); for (let i = 0; i < 8; i++) doek.vlak(p(i / 8, b + 1), p((i + 1) / 8, b + 1), p((i + 1) / 8, b), p(i / 8, b)); }
}
