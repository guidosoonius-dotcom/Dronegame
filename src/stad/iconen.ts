// De bekende panden van Gouda, met de hand gebouwd op hun echte plek en maat (3DBAG), naar foto's van de echte gevels.
// Per pand vervallen de stadsmuren die een eigen gevel krijgen; daken en achterkanten blijven, met de goede kleur (zie `soort` in uitpakken.ts).
import { BEKEND } from './bekend';
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { boogLijn, wand, type Gat } from './landmarks';
import { BENTHEIM, DONKER, GOUD, GRIJS, IJZER, LEI, type P, type Punt, ROOD, ROOM, STAD, WIT, ZINK, balk, binnen, dubbel, hek, hoeken, kruis, lijst, luiken, om, opGevel, plak, punt, schild, spits, vaas, vlag } from './gevelhulp';
import { tekst } from './letters';
import { MARKTPANDEN } from './marktpanden';
import { ARTI, arti, GASTDAK, GASTHUIS, gasthuis, JERUZALEM, jeruzalem, KAPEL, kapel, LAZARUS, LAZARUSACHTER, lazarus, MORIAAN, moriaan, visbanken, WEES, weeshuis } from './panden';

/** Kleurcodes voor wat van het stadspand blijft staan: muur en dak. De shader kent ze als soort 10 tot en met 14. */
export const VERF = { witLei: 10, geelPan: 11, roodLei: 12, grijsPan: 13, roodPan: 14, bruinGrijs: 15, witPan: 16, geelLei: 17, kerk: 18 } as const;
export interface Icoon {
  naam: string; nr: number; jaar: number; bij: Punt; // pand in de stadsdata, met het bouwjaar en een punt als controle
  verf: number;
  weg?: Punt[][]; // muren in deze vlakken vervallen
  alles?: boolean; // het hele pand vervalt
  strook?: { a: Punt; b: Punt; z: number; rand: number }; // alles vóór deze lijn vervalt
  rond?: { p: Punt; r: number; y: number }; // alles binnen deze cirkel en boven y vervalt
  voor?: [Punt, Punt]; // vrij zicht: bomen vlak voor deze gevel schuiven opzij
  winkel?: boolean; // een gewoon pand met een winkel eronder: geen beroemdheid, dus zonder naambordje
  kaal?: (p: Punt) => boolean; // muren van de stad zonder huisramen, want ze krijgen hun eigen ramen
  kap?: number; // muren die hoger beginnen dan dit zijn met leien bekleed
  bouw?: (k: Bouwer, los: Bouwer) => void;
}

const GEEL: Kleur = [176, 152, 118], BRUIN: Kleur = [150, 98, 76];

// ---------------------------------------------------------------- De Waag, 1668, Pieter Post
const WAAG: [Punt, Punt] = [[61.35, 89.05], [72.35, 85.45]];
function waag(k: Bouwer, los: Bouwer) {
  const [A, B] = WAAG, w = Math.hypot(B[0] - A[0], B[1] - A[1]), D = 12.5, H = 11.4, steen: [Kleur, number] = [BENTHEIM, MAT.steen], hout = { hout: [150, 142, 124] as Kleur };
  const hoek = (i: number): Punt => punt(A, B, i === 1 || i === 2 ? w : 0, i > 1 ? -D : 0), kant = [[0, 1, w], [1, 2, D], [2, 3, w], [3, 0, D]] as const;
  for (const [i, j, b] of kant) {
    const kop = i % 2 === 0, a = hoek(i), e = hoek(j), X = kop ? [b * 0.185, b * 0.815] : [b * 0.17, b * 0.5, b * 0.83]; opGevel(k, a, e);
    const laag: Gat[] = kop ? X.map(x => ({ x, b: 1.35, onder: 2.2, top: 5.2 })) : [{ x: b * 0.5, b: 2.6, onder: 0.1, top: 4.4, boog: 1.1, rond: true, kruis: false }], poort: Gat = { x: b / 2, b: 3, onder: 0.1, top: 5.6, boog: 1.45, rond: true, kruis: false }, boven: Gat[] = X.map(x => ({ x, b: 1.35, onder: 7.55, top: 10.55 }));
    wand(k, 0, b, 0, H, [...laag, ...boven, ...(kop ? [poort] : [])], steen, 0.34, hout);
    for (const g of kop ? [...laag, ...boven] : boven) { k.verf([160, 153, 138], MAT.steen); om(k, g, 0.16, 0.07); luiken(k, g, [104, 34, 34], [-1, 1], kop ? 1 : 0.62, 0.3); }
    for (const g of [kop ? poort : laag[0]]) { k.verf([34, 58, 50]).blok(g.x - g.b / 2, 0.1, -0.33, g.x + g.b / 2, g.top - (g.boog ?? 0), -0.24, 'alro').verf([54, 84, 72]); for (const s of [-1, 1]) for (const [y, h] of [[0.4, 1.1], [1.8, 1.7]]) k.blok(g.x + s * g.b * 0.25 - g.b * 0.17, y, -0.24, g.x + s * g.b * 0.25 + g.b * 0.17, Math.min(y + h, g.top - (g.boog ?? 0) - 0.2), -0.2, 'a'); k.verf([166, 158, 142], MAT.steen); om(k, g, 0.46, 0.16, true, true); }
    k.verf(GRIJS, MAT.steen).blok(-0.1, 0, -0.1, b + 0.1, 0.75, 0.1, 'ao').blok(-0.1, 6.45, -0.1, b + 0.1, 6.68, 0.14, 'a').blok(-0.16, 6.68, -0.1, b + 0.16, 6.86, 0.22, 'a').blok(-0.05, 7.2, -0.1, b + 0.05, 7.36, 0.08, 'a');
    hoeken(k, b, 0.8, 6.4, [146, 140, 126], 0.07, 0.56); k.verf([150, 144, 130], MAT.steen); for (const x of [0.02, b - 0.62]) k.blok(x, 7.36, 0, x + 0.6, 10.8, 0.12, 'a').blok(x - 0.07, 10.8, 0, x + 0.67, 11.05, 0.2, 'a');
    lijst(k, 0, b, 12, 0.52, [150, 143, 128], 0.55, MAT.steen, BENTHEIM);
    if (kop) { // het fronton met het stadswapen tussen twee leeuwen
      const t = 14.55, m = b / 2; k.verf([100, 95, 86], MAT.steen).drie([-0.3, 12, 0.06], [b + 0.3, 12, 0.06], [m, t - 0.12, 0.06]); k.verf([156, 148, 132], MAT.steen); balk(k, -0.6, 12, m, t, 0.3, -0.4, 0.56); balk(k, m, t, b + 0.6, 12, 0.3, -0.4, 0.56);
      schild(k, m, 13.05, 0.12, 1.05, STAD, true); k.verf([168, 158, 136], MAT.steen);
      for (const s of [-1, 1]) { const X = (v: number) => m + s * v; // klimmende leeuw: lijf, manen, kop, poten en een krul in de staart
        k.romp([[12.14, 0.44, 0.16, 0.14, X(1.72)], [12.5, 0.4, 0.2, 0.17, X(1.6)], [12.85, 0.25, 0.18, 0.19, X(1.3)], [13.15, 0.27, 0.22, 0.2, X(1.12)], [13.4, 0.2, 0.18, 0.22, X(1.02)], [13.56, 0.03, 0.03, 0.2, X(1)]], 7).ring(X(0.86), 0.26, 0.1, 0.07, 13.2, 13.34, 6);
        k.staaf([X(1.2), 12.95, 0.24], [X(0.68), 13.1, 0.26], 0.075, 5).staaf([X(1.3), 12.75, 0.24], [X(0.72), 12.62, 0.26], 0.075, 5).staaf([X(1.5), 12.35, 0.24], [X(1), 12.14, 0.28], 0.1, 5); const S: P[] = [[X(2.05), 12.3, 0.14], [X(2.5), 12.28, 0.14], [X(2.72), 12.5, 0.14], [X(2.55), 12.78, 0.14], [X(2.3), 12.7, 0.14]]; for (let q = 0; q < 4; q++) k.staaf(S[q], S[q + 1], 0.055, 5);
        for (const [x, r] of [[3.1, 0.2], [3.7, 0.15]]) k.rondel(X(x), 12.14 + r, 0.12, r, 9); }
      k.verf(LEI, MAT.lei).vlak([-0.55, 12.1, 0.3], [m, t + 0.12, 0.3], [m, t + 0.12, -2.2], [-0.55, 12.1, -0.4]).vlak([m, t + 0.12, 0.3], [b + 0.55, 12.1, 0.3], [b + 0.55, 12.1, -0.4], [m, t + 0.12, -2.2]);
    }
    if (i === 0) { // het marmeren reliëf: kaas op de weegschaal
      const m = b / 2, R: Kleur = [226, 222, 212]; k.verf([150, 143, 128], MAT.steen).blok(m - 1.72, 7.4, 0, m + 1.72, 10.86, 0.16, 'a').blok(m - 1.9, 10.86, 0, m + 1.9, 11.08, 0.3, 'a').verf(R, MAT.steen).blok(m - 1.45, 7.6, 0.16, m + 1.45, 10.62, 0.2, 'a').verf([176, 168, 154], MAT.steen);
      k.staaf([m, 8, 0.27], [m, 10.4, 0.27], 0.05).staaf([m - 0.95, 9.95, 0.27], [m + 0.95, 10.05, 0.27], 0.045); for (const s of [-1, 1]) { const x = m + s * 0.92; for (const t of [-0.24, 0.24]) k.staaf([x, 10, 0.26], [x + t, 8.95, 0.26], 0.012, 3); k.blok(x - 0.32, 8.88, 0.2, x + 0.32, 8.95, 0.42, 'a').ring(x - 0.1, 0.3, 0.13, 0.13, 8.95, 9.1, 8).schijf(x - 0.1, 9.1, 0.3, 0.13, 8); }
      for (const [x, h] of [[-1.15, 1.35], [-0.62, 1.05], [0.5, 1.2], [1.12, 1.4]]) k.romp([[7.62, 0.17, 0.1, 0.26, m + x], [7.62 + h * 0.5, 0.13, 0.1, 0.28, m + x], [7.62 + h * 0.78, 0.17, 0.1, 0.28, m + x], [7.62 + h * 0.85, 0.05, 0.05, 0.28, m + x], [7.62 + h * 0.93, 0.085, 0.08, 0.29, m + x], [7.62 + h, 0.02, 0.02, 0.29, m + x]], 6);
      for (const [x, c] of [[0.5, [[210, 170, 70], [40, 60, 110]]], [m - 2.13, [[176, 40, 44], [230, 200, 110]]], [m + 2.13, [[52, 84, 130], [236, 232, 220]]], [b - 0.5, [[60, 100, 70], [222, 182, 86]]]] as [number, Kleur[]][]) schild(k, x, 9.05, 0.14, 0.62, c);
    }
    if (!kop) { // drie gebogen witte luifels waaronder de kaas droog stond
      const n = 3, d = 3.1, v = 8.7 / n, x0 = (b - 8.7) / 2; for (let q = 0; q < n; q++) { const l = x0 + q * v, boog = (s: number): [number, number] => [l + v * (0.5 - 0.5 * Math.cos(s * Math.PI)), 4.5 + 0.95 * Math.sin(s * Math.PI)]; for (let i = 0; i < 6; i++) { const [a0, h0] = boog(i / 6), [a1, h1] = boog((i + 1) / 6); k.verf([206, 212, 212], MAT.lei).vlak([a0, h0, d], [a1, h1, d], [a1, h1 + 0.35, 0], [a0, h0 + 0.35, 0]).verf(WIT).vlak([a0, 4.05, d], [a1, 4.05, d], [a1, h1, d], [a0, h0, d]); } k.staaf([l, 4.05, 0.05], [l, 4.05, d], 0.06); }
      k.verf(WIT).blok(x0 - 0.1, 3.95, 0, x0 + 8.8, 4.12, d + 0.06, 'ab').blok(x0 - 0.1, 4.12, 0, x0, 4.7, d + 0.02, 'a').blok(x0 + 8.7, 4.12, 0, x0 + 8.8, 4.7, d + 0.02, 'a').verf([60, 66, 70], MAT.glans); for (let q = 0; q <= n; q++) k.staaf([x0 + q * v, 2.7, 0.04], [x0 + q * v, 4.02, 1.7], 0.05);
      const y0 = 12.55, y1 = 14.45; for (const c of [b * 0.32, b * 0.68]) { k.verf(WIT).blok(c - 0.8, y0 - 0.4, -2.4, c + 0.8, y1, -0.35, 'ao').blok(c - 0.95, y1, -2.5, c + 0.95, y1 + 0.16, -0.2, 'a').drie([c - 0.95, y1 + 0.16, -0.2], [c + 0.95, y1 + 0.16, -0.2], [c, y1 + 0.6, -0.2]).verf(LEI, MAT.lei).vlak([c - 0.95, y1 + 0.16, -0.2], [c, y1 + 0.6, -0.2], [c, y1 + 0.6, -2.6], [c - 0.95, y1 + 0.16, -2.6]).vlak([c, y1 + 0.6, -0.2], [c + 0.95, y1 + 0.16, -0.2], [c + 0.95, y1 + 0.16, -2.6], [c, y1 + 0.6, -2.6]).verf([44, 50, 58], MAT.glas).vlak([c - 0.56, y0 + 0.12, -0.33], [c + 0.56, y0 + 0.12, -0.33], [c + 0.56, y1 - 0.14, -0.33], [c - 0.56, y1 - 0.14, -0.33]).verf(WIT).blok(c - 0.03, y0, -0.35, c + 0.03, y1, -0.3, 'a').blok(c - 0.6, y0 + 1.1, -0.35, c + 0.6, y0 + 1.17, -0.3, 'a'); }
    }
  }
  opGevel(k, A, B); const u = 0.45, i = 3.1, y0 = 12, y1 = 16.45, a0: P = [-u, y0, u], b0: P = [w + u, y0, u], c0: P = [w + u, y0, -D - u], d0: P = [-u, y0, -D - u], a1: P = [i, y1, -i], b1: P = [w - i, y1, -i], c1: P = [w - i, y1, -D + i], d1: P = [i, y1, -D + i];
  k.verf(LEI, MAT.lei).vlak(a0, b0, b1, a1).vlak(b0, c0, c1, b1).vlak(c0, d0, d1, c1).vlak(d0, a0, a1, d1).verf([140, 150, 156], MAT.steen).blok(i - 0.12, y1 - 0.08, -D + i - 0.12, w - i + 0.12, y1 + 0.16, -i + 0.12, 'o');
  for (const [x, z] of [[i, -i], [w - i, -i], [w - i, -D + i], [i, -D + i]]) vaas(k, x, y1 + 0.16, z, 1.05);
  k.verf([224, 224, 220], MAT.glans).staaf([w / 2, y1, -D / 2], [w / 2, y1 + 5.4, -D / 2], 0.05, 5); opGevel(los, A, B); vlag(los, w / 2, y1 + 5.3, -D / 2, STAD);
}

// ---------------------------------------------------------------- Hotel de Zalm, 1670
const ZALM: Punt[] = [[89.6, 110.65], [85.2, 98.55], [80.75, 86.3], [79.15, 82.4], [87.75, 75.45], [88.95, 77.8]];
function zalm(k: Bouwer, los: Bouwer) {
  const wit: [Kleur, number] = [[202, 199, 192], MAT.pleister], raam = { hout: [46, 44, 46] as Kleur, glas: true };
  for (let i = 0; i < 5; i++) if (i !== 3) { // de lange witte zijgevel
    const w = opGevel(k, ZALM[i], ZALM[i + 1]), n = Math.floor(w / 2.05), X = Array.from({ length: n }, (_, j) => (w * (j + 0.5)) / n), kort = w < 3;
    wand(k, 0, w, 0, 12.35, kort ? [] : X.flatMap((x, j) => [{ x, b: 0.95, onder: 7.9, top: 10.1 }, { x, b: 0.95, onder: 4.2, top: 6.5 }, ...(j % 3 === 1 ? [] : [{ x, b: 0.95, onder: 1, top: 2.9 }])]), wit, 0.22, raam);
    lijst(k, 0, w, 12.5, 0.4, WIT, 0.95, MAT.mat, wit[0]); k.verf([206, 204, 198], MAT.steen).blok(0, 0, 0, w, 0.55, 0.06, 'ao').verf([214, 212, 206]).blok(0, 7.2, 0, w, 7.32, 0.07, 'a'); k.verf([198, 200, 196], MAT.glans).staaf([w - 0.3, 0.1, 0.1], [w - 0.3, 12, 0.1], 0.055, 5);
    if (i === 1) { k.verf([176, 166, 146], MAT.steen).blok(w - 2.6, 3.2, 0, w - 1.5, 4, 0.08, 'a').verf(GOUD, MAT.glans); vis(k, ZALM[1], ZALM[2], w - 2.05, 3.62, 0.12, 0.8); } // de gevelsteen: niet te hooch, niet te laech
  }
  const A = ZALM[3], B = ZALM[4], w = opGevel(k, A, B), X = [0.118, 0.309, 0.5, 0.691, 0.882].map(f => f * w), laag: Gat[] = X.map(x => ({ x, b: 1.26, onder: 0.25, top: 2.75 })), een: Gat[] = X.map(x => ({ x, b: 1.26, onder: 3.85, top: 6.75 })), twee: Gat[] = X.map((x, i) => ({ x, b: 1.26, onder: 7.7, top: 10.2, boog: i === 2 ? 0.22 : 0 }));
  wand(k, 0, w, 0, 12, [...laag, ...een, ...twee], wit, 0.26, raam);
  k.verf([190, 187, 180], MAT.pleister); for (let y = 3.75; y < 7.3; y += 0.45) for (const [x0, x1] of [[0, X[0] - 0.85], [X[4] + 0.85, w]]) k.blok(x0, y, 0, x1, y + 0.4, 0.045, 'a');
  for (const [i, g] of een.entries()) { // boven de ramen een gebogen kuif met krullen
    k.verf(WIT); om(k, g, 0.13, 0.08); const m = i === 2; k.blok(g.x - 0.92, 6.9, 0, g.x + 0.92, 7, 0.2, 'a'); if (!m) { plak(k, dubbel(g.x, [[0.86, 7], [0.66, 7.16], [0.3, 7.27], [0, 7.3]]), 0, 0.17, [g.x, 7.05]); k.verf(ROOM, MAT.steen).ring(g.x, 0.17, 0.1, 0.04, 7.02, 7.2, 6); for (const s of [-1, 1]) k.ring(g.x + s * 0.34, 0.17, 0.08, 0.03, 7, 7.12, 6); } else k.blok(g.x - 1.05, 7, 0, g.x + 1.05, 7.16, 0.3, 'a');
    hek(k, g.x - 0.68, g.x + 0.68, 3.85, m ? 0.5 : 0.1); if (m) { k.verf(WIT).blok(g.x - 0.8, 3.68, 0, g.x + 0.8, 3.85, 0.56, 'a'); for (const s of [-1, 1]) k.verf(IJZER, MAT.glans).staaf([g.x + s * 0.68, 4.42, 0.05], [g.x + s * 0.68, 4.42, 0.5], 0.02); }
  }
  for (const [i, g] of twee.entries()) { k.verf(WIT); om(k, g, 0.14, 0.09); hek(k, g.x - 0.66, g.x + 0.66, 7.7, 0.1, 0.56); if (i === 2) for (const s of [-1, 1]) k.verf(WIT).blok(g.x + s * 0.95 - 0.1, 7.6, 0, g.x + s * 0.95 + 0.1, 10.5, 0.16, 'a'); else k.verf(ROOM).blok(g.x - 0.16, 10.2, 0, g.x + 0.16, 10.46, 0.16, 'a'); }
  k.verf(WIT).blok(X[2] - 1.15, 10.5, 0, X[2] + 1.15, 10.66, 0.26, 'a').verf([196, 198, 200]).blok(-0.06, 7.38, 0, w + 0.06, 7.56, 0.14, 'a');
  k.verf([142, 92, 24], MAT.mat); tekst(k, 'HOTEL', w * 0.215, 10.68, 0.06, 0.5, 0.6); tekst(k, 'DE ZALM', w * 0.785, 10.68, 0.06, 0.5, 0.42); // donker oud goud: licht goud valt in de zon weg tegen de witte gevel
  k.verf(WIT).blok(-0.04, 11.24, 0, w + 0.04, 11.36, 0.1, 'a'); lijst(k, 0, w, 12.2, 0.55, WIT, 0.62, MAT.mat, wit[0]); k.verf(ROOM); for (let i = 0; i <= 12; i++) { const x = (w * i) / 12; k.vlak([x - 0.1, 11.4, 0.13], [x + 0.1, 11.4, 0.13], [x + 0.1, 11.85, 0.36], [x - 0.1, 11.85, 0.36]); }
  k.verf(WIT).blok(-0.1, 12.2, -0.5, w + 0.1, 12.85, 0.05).blok(-0.18, 12.85, -0.55, w + 0.18, 12.97, 0.14);
  k.verf(LEI, MAT.lei).vlak([-0.1, 12.4, 0], [w + 0.1, 12.4, 0], [8.3, 15.4, -2.4], [3.15, 15.4, -2.4]); // het schuine dak achter de kuif
  const c = w / 2; k.verf(WIT); plak(k, dubbel(c, [[1.75, 12.6], [1.75, 13.05], [1.42, 13.2], [1.16, 13.45], [1.12, 14.1], [1.42, 14.2], [1.42, 14.34], [1.06, 14.42], [0.8, 14.66], [0.42, 14.84], [0.3, 15.02], [0, 15.1]]), -0.35, 0.16, [c, 13.4]); k.verf(ROOM, MAT.steen); plak(k, dubbel(c, [[0.62, 13.05], [0.8, 13.5], [0.72, 14.02], [0.36, 14.3], [0, 14.36]]), 0.1, 0.24, [c, 13.6]);
  k.verf(WIT).rondel(c, 13.6, 0.26, 0.42, 16).verf([44, 50, 58], MAT.glas).rondel(c, 13.6, 0.28, 0.32, 16).verf([50, 48, 50]).blok(c - 0.02, 13.28, 0.28, c + 0.02, 13.92, 0.3).blok(c - 0.32, 13.58, 0.28, c + 0.32, 13.62, 0.3);
  k.verf(ROOM, MAT.steen).romp([[14.95, 0.34, 0.1, 0.05, c], [15.25, 0.42, 0.12, 0.05, c], [15.5, 0.24, 0.1, 0.05, c], [15.75, 0.02, 0.02, 0.05, c]], 7); for (const s of [-1, 1]) for (const [x, y, r] of [[1.55, 13.1, 0.24], [1.95, 12.95, 0.16], [1.25, 14.42, 0.13]]) k.rondel(c + s * x, y, 0.2, r, 10).ring(c + s * x, 0.1, r, r, y - r * 0.2, y + r * 0.2, 8);
  // terrasluifel van glas en ijzer, met de gouden zalm erop
  const yb = 3.45, yv = 2.95, d = 2.3; k.verf([150, 160, 164], MAT.glans).vlak([0, yv, d], [w, yv, d], [w, yb, 0.06], [0, yb, 0.06]).verf([92, 92, 90]); for (let i = 0; i <= 12; i++) k.staaf([(w * i) / 12, yv + 0.03, d], [(w * i) / 12, yb + 0.03, 0.06], 0.03); k.verf([228, 220, 200]).blok(-0.08, yv - 0.42, d - 0.08, w + 0.08, yv + 0.02, d + 0.04).verf([110, 30, 30]); tekst(k, 'DE ZALM', w / 2, yv - 0.32, d + 0.055, 0.22, 0.4);
  k.verf(IJZER, MAT.glans); for (const x of [0.1, w * 0.33, w * 0.67, w - 0.1]) k.ring(x, d - 0.02, 0.07, 0.06, 0, yv - 0.4, 6); k.verf(GOUD, MAT.glans); vis(k, A, B, w / 2, yb + 0.42, 1.5, 2.1); for (const s of [-0.45, 0.45]) k.verf(IJZER, MAT.glans).staaf([w / 2 + s, yb - 0.2, 1.5], [w / 2 + s, yb + 0.32, 1.5], 0.025);
  k.verf(IJZER, MAT.glans).staaf([c + 0.05, 4.6, 0.5], [c + 0.25, 8, 2], 0.035, 5); opGevel(los, A, B); vlag(los, c + 0.24, 7.95, 1.95, [[34, 70, 140], [244, 240, 232], [200, 30, 44]], 1.7, 1.1);
}
/** Een zalm die van links naar rechts zwemt, l meter lang. */
function vis(k: Bouwer, a: Punt, b: Punt, x: number, y: number, z: number, l: number) {
  binnen(k, a, b, new Matrix4().makeRotationZ(-Math.PI / 2 + 0.1).setPosition(x, y, z), () => {
    const s = l / 2; k.romp([[-s, 0.03, 0.02], [-s * 0.72, 0.09 * l * 0.5, 0.03 * l], [-s * 0.3, 0.2 * l * 0.5, 0.06 * l], [s * 0.2, 0.23 * l * 0.5, 0.07 * l], [s * 0.66, 0.16 * l * 0.5, 0.05 * l], [s, 0.02, 0.01]], 8);
    for (const d of [0.012, -0.012]) k.vlak(...(d > 0 ? [[-0.16 * l, -s - 0.16 * l, d], [0, -s + 0.06 * l, d], [0.16 * l, -s - 0.16 * l, d], [0, -s - 0.07 * l, d]] : [[0, -s - 0.07 * l, d], [0.16 * l, -s - 0.16 * l, d], [0, -s + 0.06 * l, d], [-0.16 * l, -s - 0.16 * l, d]]) as P[]); k.vlak([-0.1 * l, -0.02 * l, 0], [-0.2 * l, -0.12 * l, 0], [-0.1 * l, 0.12 * l, 0]).vlak([-0.1 * l, 0.12 * l, 0], [-0.2 * l, -0.12 * l, 0], [-0.1 * l, -0.02 * l, 0]);
  });
}

// ---------------------------------------------------------------- Agnietenkapel, 15e eeuw
const AGNIET: Punt[] = [[75.1, 171.95], [81.35, 163.75], [92, 171.1], [94.35, 175.75], [91.85, 180], [86.4, 180.2]];
function agniet(k: Bouwer) {
  const steen: [Kleur, number] = [GEEL, MAT.baksteen], anker = (x: number, y: number) => k.verf(IJZER).blok(x - 0.03, y - 0.42, 0, x + 0.03, y + 0.42, 0.06, 'a').staaf([x - 0.11, y + 0.3, 0.05], [x + 0.11, y + 0.42, 0.05], 0.02, 3);
  const w = opGevel(k, AGNIET[0], AGNIET[1]), X = [0.18, 0.47, 0.8].map(f => f * w), deur: Gat = { x: w * 0.46, b: 1.15, onder: 0.12, top: 2.75, kruis: false }, hoog: Gat[] = X.map(x => ({ x, b: 0.74, onder: 6.7, top: 8.9 }));
  wand(k, 0, w, 0, 5, [deur], steen, 0.24); wand(k, 0, w, 5, 9.6, hoog, steen, 0.24, { hout: [120, 116, 108] }); for (const g of hoog) luiken(k, g, ROOD, [-1], 0.52, 0.85);
  k.verf([204, 198, 184], MAT.steen).blok(-0.03, 6.36, 0, w + 0.03, 6.5, 0.05, 'a').verf([190, 168, 134], MAT.baksteen); for (const x of [0.24, 0.5, 0.78].map(f => f * w)) om(k, { x, b: 1.5, onder: 3.3, top: 6.2, boog: 1.1 }, 0.22, 0.03, false); // dichtgemetselde gotische ramen
  for (const f of [0.07, 0.31, 0.62, 0.93]) anker(f * w, 4.5);
  k.verf([222, 216, 200], MAT.steen).blok(deur.x - 1.02, 0, 0, deur.x - 0.6, 2.95, 0.16, 'a').blok(deur.x + 0.6, 0, 0, deur.x + 1.02, 2.95, 0.16, 'a').blok(deur.x - 1.1, 2.75, 0, deur.x + 1.1, 3.05, 0.2, 'a').blok(deur.x - 1.2, 3.05, 0, deur.x + 1.2, 3.2, 0.32, 'a').blok(deur.x - 0.85, 3.2, 0, deur.x + 0.85, 3.52, 0.1, 'a'); schild(k, deur.x, 3.98, 0.08, 0.62, STAD, true);
  k.verf([86, 46, 34]).blok(deur.x - 0.56, 0.12, -0.24, deur.x + 0.56, 2.74, -0.16, 'a').verf([112, 66, 44]); for (const s of [-0.28, 0.28]) k.blok(deur.x + s - 0.2, 0.4, -0.16, deur.x + s + 0.2, 2.4, -0.13, 'a'); k.verf([28, 30, 32]).blok(deur.x + 1.7, 1.9, 0, deur.x + 2.35, 2.75, 0.08, 'a').blok(deur.x - 2, 1.5, 0, deur.x - 1.35, 2.1, 0.04, 'a');
  k.verf(WIT).blok(-0.1, 9.35, -0.1, w + 0.1, 9.75, 0.12, 'a').blok(-0.3, 9.75, -0.3, w + 0.3, 9.95, 0.3, 'a').blok(-0.55, 9.95, -0.4, w + 0.55, 10.25, 0.55, 'a').blok(-0.68, 10.25, -0.5, w + 0.68, 10.42, 0.68, 'a').verf([104, 110, 112], MAT.lei).vlak([-0.68, 10.44, 0.68], [w + 0.68, 10.44, 0.68], [w + 0.2, 10.75, -0.35], [-0.2, 10.75, -0.35]);
  for (let i = 1; i < 6; i++) { // schip en koor: spitse ramen met steunberen ertussen
    const a = AGNIET[i], b = AGNIET[(i + 1) % 6], l = opGevel(k, a, b), lang = l > 8, n = lang ? 3 : 1, G: Gat[] = Array.from({ length: n }, (_, j) => ({ x: (l * (j + 0.5)) / n, b: lang ? 1.7 : 1.5, onder: 2.8, top: 8.5, boog: 1.5 }));
    wand(k, 0, l, 0, 9.7, G, steen, 0.3, { lood: true }); k.verf([198, 186, 160], MAT.steen); for (const g of G) om(k, g, 0.2, 0.05, false); k.verf(WIT).blok(-0.05, 9.5, -0.1, l + 0.05, 9.95, 0.26, 'a'); k.verf([152, 128, 98], MAT.baksteen).blok(-0.04, 0, 0, l + 0.04, 0.8, 0.1, 'ao');
    for (const x of lang ? [l / 3, (l * 2) / 3, l] : [l]) { k.verf(GEEL, MAT.baksteen).blok(x - 0.34, 0, -0.3, x + 0.34, 5, 1, 'ao').vlak([x - 0.34, 5, 1], [x + 0.34, 5, 1], [x + 0.34, 7.6, 0], [x - 0.34, 7.6, 0]).drie([x + 0.34, 5, 1], [x + 0.34, 5, 0], [x + 0.34, 7.6, 0]).drie([x - 0.34, 5, 0], [x - 0.34, 5, 1], [x - 0.34, 7.6, 0]); k.verf([206, 198, 180], MAT.steen).blok(x - 0.4, 4.94, 0.9, x + 0.4, 5.08, 1.08); }
  }
}

// ---------------------------------------------------------------- Gouwekerk, 1903
const GOUWE: [Punt, Punt] = [[-72.5, -235.3], [-81.05, -243.1]], KRUISING: Punt = [-52.3, -267.1];
function gouwekerk(k: Bouwer, los: Bouwer) {
  const [A, B] = GOUWE, w = opGevel(k, A, B), Z = 0.7, m = w / 2, r = 1.72, steen: [Kleur, number] = [BRUIN, MAT.baksteen], NAT: Kleur = [206, 192, 166], SPITS: Kleur = [116, 128, 128], D8 = 0.5;
  for (const x of [0, w]) { // de twee achtkante torens
    k.verf(...steen).ring(x, 0, r, r, 0, 26.4, 8, D8).verf(NAT, MAT.steen); for (const y of [7.6, 15.4, 21.4, 26.2]) k.ring(x, 0, r + 0.16, r + 0.16, y, y + 0.34, 8, D8).ring(x, 0, r + 0.16, r, y + 0.34, y + 0.62, 8, D8).ring(x, 0, r, r + 0.16, y - 0.18, y, 8, D8);
    k.verf([162, 106, 82], MAT.baksteen).ring(x, 0, r - 0.08, r - 0.08, 26.6, 30, 8, D8).ring(x, 0, r - 0.08, r + 0.42, 30, 30.9, 8, D8).verf(NAT, MAT.steen).ring(x, 0, r + 0.5, r + 0.5, 30.9, 31.3, 8, D8);
    for (let i = 0; i < 8; i++) { const h = (i / 8) * Math.PI * 2 + Math.PI / 8 + (0.5 / 8) * Math.PI * 2 - Math.PI / 8 + Math.PI / 8, ap = r * Math.cos(Math.PI / 8); const nis = (y0: number, y1: number, b: number, d: number, c: Kleur, a = ap) => { const q = (u: number, v: number): P => [x + Math.cos(h) * (a + d) - Math.sin(h) * u, v, Math.sin(h) * (a + d) + Math.cos(h) * u]; k.verf(c, c === DONKER ? MAT.mat : MAT.steen).vlak(q(b, y0), q(-b, y0), q(-b, y1 - b * 1.3), q(b, y1 - b * 1.3)).drie(q(b, y1 - b * 1.3), q(-b, y1 - b * 1.3), q(0, y1)); };
      nis(26.9, 30.1, 0.36, 0.0, NAT); nis(27, 29.9, 0.26, 0.03, DONKER); if (i % 2) { nis(22.2, 25.6, 0.3, 0.02, NAT); nis(22.3, 25.4, 0.2, 0.05, DONKER); } else { nis(16.6, 20, 0.28, 0.02, NAT); nis(16.7, 19.8, 0.18, 0.05, DONKER); nis(9, 12.6, 0.18, 0.04, DONKER); }
      const e = ((i + D8) / 8) * Math.PI * 2; spits(k, x + Math.cos(e) * (r + 0.42), Math.sin(e) * (r + 0.42), 0.12, 31.3, 32.6, NAT); }
    k.verf(SPITS, MAT.lei).ring(x, 0, r + 0.28, 0.1, 31.3, 44.6, 8, D8).verf(NAT, MAT.steen).ring(x, 0, 0.17, 0.17, 44.4, 44.7, 6); kruis(k, x, 44.6, 0, 1.5);
  }
  // het middenstuk: portaal, groot raam, galerij en topgevel
  const x0 = 1.4, x1 = w - 1.4, vlakZ = new Matrix4().makeTranslation(0, 0, Z);
  binnen(k, A, B, vlakZ, () => {
    const poort: Gat = { x: m, b: 4.3, onder: 0.1, top: 6.6, boog: 2.6, kruis: false };
    wand(k, x0, x1, 0, 23.2, [poort], steen, 1.1); // de rest van de muur komt per gat
    k.verf(NAT, MAT.steen); for (const [d, z] of [[0, -0.7], [0.32, -0.34], [0.64, 0.05]]) { k.verf(d === 0.32 ? [150, 94, 72] : NAT, d === 0.32 ? MAT.baksteen : MAT.steen); om(k, { ...poort, b: poort.b - 1.3 + d * 2, top: poort.top - 0.65 + d }, 0.34, z + 0.1, true); }
    k.verf([88, 46, 30]).blok(m - 1.5, 0.1, -1.08, m + 1.5, 3.4, -0.95, 'a').verf([60, 32, 24]).blok(m - 0.05, 0.1, -0.95, m + 0.05, 3.4, -0.9).verf(IJZER, MAT.glans); for (const s of [-1, 1]) for (const y of [0.9, 2.6]) k.blok(m + s * 0.75 - 0.6, y, -0.95, m + s * 0.75 + 0.6, y + 0.08, -0.91); k.verf(NAT, MAT.steen).blok(m - 1.6, 3.4, -1.08, m + 1.6, 3.65, -0.85);
    k.verf(...steen).drie([x0, 23.2, 0], [x1, 23.2, 0], [m, 31, 0]).verf(NAT, MAT.steen); balk(k, x0 - 0.1, 23.2, m, 31, 0.3, -0.6, 0.16); balk(k, m, 31, x1 + 0.1, 23.2, 0.3, -0.6, 0.16); kruis(k, m, 31.2, -0.2, 2, NAT); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) k.verf(NAT, MAT.steen).ring(m + s * (x1 - m) * (1 - i / 5), -0.1, 0.2, 0.04, 23.2 + (7.8 * i) / 5 + 0.2, 23.2 + (7.8 * i) / 5 + 0.62, 4);
  });
  for (const [g, d] of [[{ x: 0, b: 3.9, onder: 9.4, top: 19.6, boog: 3.4 }, 0.12], [{ x: 0, b: 1.5, onder: 24, top: 27.6, boog: 1.5 }, 0.12]] as [Gat, number][]) binnen(k, A, B, new Matrix4().makeTranslation(m, 0, Z + d), () => { // een raam met eigen omlijsting, iets vóór de muur
    const h = g.b / 2 + 0.35; wand(k, -h, h, g.onder - 0.2, g.top + 0.15, [g], steen, 0.1, { lood: true }); k.verf(NAT, MAT.steen); om(k, g, 0.3, 0.07); });
  binnen(k, A, B, vlakZ, () => { const n = 9, l = x1 - x0; k.verf(NAT, MAT.steen).blok(x0, 21.3, 0, x1, 21.6, 0.35, 'a').blok(x0, 23, 0, x1, 23.25, 0.35, 'a'); for (let i = 0; i < n; i++) { const x = x0 + (l * (i + 0.5)) / n; k.verf(DONKER).vlak([x - 0.27, 21.6, 0.06], [x + 0.27, 21.6, 0.06], [x + 0.27, 22.6, 0.06], [x - 0.27, 22.6, 0.06]).drie([x - 0.27, 22.6, 0.06], [x + 0.27, 22.6, 0.06], [x, 22.95, 0.06]).verf(NAT, MAT.steen).blok(x0 + (l * i) / n - 0.07, 21.6, 0, x0 + (l * i) / n + 0.07, 23, 0.3, 'ab'); } k.verf(NAT, MAT.steen).blok(x0, 7.7, 0, x1, 8, 0.2, 'a'); for (const s of [-1, 1]) { k.blok(m + s * 2.9 - 0.16, 9.6, 0, m + s * 2.9 + 0.16, 9.8, 0.5); } });
  // de zijbeuken links en rechts: een poortje, spitse ramen en een gekanteelde rand
  for (const s of [-1, 1]) { const a = s < 0 ? -6 : w + 1.6, b = a + 4.4; binnen(k, A, B, new Matrix4().makeTranslation(0, 0, -0.5), () => {
    const c = (a + b) / 2, P: Gat = { x: c, b: 1.9, onder: 0.1, top: 4.6, boog: 1.5, kruis: false }, R: Gat[] = [-1.05, 0, 1.05].map(d => ({ x: c + d, b: 0.62, onder: 9, top: 12.3, boog: 0.7, kruis: false }));
    wand(k, a, b, 0, 8, [P], steen, 0.5); wand(k, a, b, 8, 15.2, R, steen, 0.3, { lood: true }); k.verf([88, 46, 30]).blok(c - 0.94, 0.1, -0.5, c + 0.94, 3.1, -0.42, 'a').verf(NAT, MAT.steen); om(k, P, 0.3, 0.12); for (const g of R) om(k, g, 0.14, 0.06); k.blok(a - 0.1, 7.6, 0, b + 0.1, 7.9, 0.18, 'a').blok(a - 0.1, 14.9, -0.4, b + 0.1, 15.2, 0.25); for (let i = 0; i < 6; i++) k.verf(BRUIN, MAT.baksteen).blok(a + (i * 4.4) / 6 + 0.1, 15.2, -0.3, a + (i * 4.4) / 6 + 0.55, 15.9, 0.1).verf(NAT, MAT.steen).blok(a + (i * 4.4) / 6 + 0.05, 15.9, -0.35, a + (i * 4.4) / 6 + 0.6, 16.02, 0.15); k.verf(...steen).blok(s < 0 ? a : b - 0.05, 0, -3, s < 0 ? a + 0.05 : b, 15.2, 0); }); }
  vieringtoren(k, NAT); omgang(los, NAT);
}
/** Muren rond de kerk (3DBAG), van buiten gezien van links naar rechts: begin, eind, dakrand, onder- en bovenkant van de ramen, hun breedte, en op hoeveel meter ze staan. */
const OMGANG: [ax: number, ay: number, bx: number, by: number, rand: number, onder: number, top: number, b: number, ...x: number[]][] = [
  [-51.6, -258.55, -71.11, -236.92, 20.95, 15.6, 19.7, 2, 2.7, 7.2, 11.7, 16.2, 20.7], [-74.88, -250.2, -64.74, -261.36, 21, 15.6, 19.7, 2, 1.6, 5.55, 9.5, 13.45], [-51.87, -275.58, -45.85, -283.24, 0, 15.4, 19.7, 1.8, 2.5, 8.2], [-46.98, -254.73, -51.63, -258.56, 21, 15.6, 19.7, 1.8, 3.2], // het schip en het koor
  [-79.82, -253.62, -65.35, -269.5, 10.9, 5.1, 9.5, 1.8, 2.5, 7.5, 13.5, 19.2], [-47.14, -254.7, -51.62, -249.6, 0, 6.1, 9.8, 1.7, 1.6, 5.2], // de zijbeuken
  [-64.48, -270.35, -66.24, -273.25, 20.7, 7.6, 18.6, 1.7, 1.7], [-66.5, -273.91, -65.99, -276.7, 20.7, 7.6, 18.6, 1.6, 1.42], [-65.74, -277.33, -63.76, -279.67, 20.7, 7.6, 18.6, 1.7, 1.53], [-63.13, -279.94, -60.4, -280.43, 20.7, 7.6, 18.6, 1.6, 1.39], [-59.8, -280.36, -56.83, -279.12, 20.7, 7.6, 18.6, 1.7, 1.61], // de zuidwestelijke kruisarm
  [-43.95, -251.91, -47.13, -254.64, 20.7, 7.6, 18.6, 1.7, 2.1], [-41.17, -253.78, -43.3, -253.32, 20.7, 7.6, 18.6, 1.4, 1.09], [-38.4, -256.35, -40.37, -254.18, 20.7, 7.6, 18.6, 1.7, 1.47], [-39.06, -263.62, -37.98, -257.84, 20.7, 7.6, 18.6, 1.6, 1.6, 4.3], // de noordoostelijke
  [-36.75, -280.95, -36.32, -276, 20.7, 7.6, 18.6, 1.7, 1.4, 3.6], [-39.05, -283.47, -36.88, -281.38, 20.7, 7.6, 18.6, 1.7, 1.51], [-44.35, -283.68, -41.7, -283.45, 20.7, 7.6, 18.6, 1.6, 1.33], // de koorsluiting
];
/** De omtrek van de vieringtoren onder de lantaarn, tegen de klok in. */
const KRANS: Punt[] = [[-57.5, -267.2], [-54.7, -270.7], [-51.9, -272.1], [-48.8, -270.6], [-46.6, -267.1], [-49.5, -262.7], [-52, -262], [-55.3, -263.3], [-56.5, -265.1]];
const TOOG: Kleur = [128, 80, 64], LOODGRIJS: Kleur = [140, 150, 156];
/** Een spitsboograam vóór de muur: glas in lood, twee lichten met een rondje erboven, bruggen en een schuine dorpel. */
function kerkraam(k: Bouwer, NAT: Kleur, x: number, b: number, onder: number, top: number) {
  const g: Gat = { x, b, onder, top, boog: b * 0.95, punt: true }, h = b / 2, z = 0.05, ys = top - b * 0.95, strook = (A: [number, number][], B: [number, number][], d: number) => { for (let i = 0; i < A.length - 1; i++) k.vlak([A[i][0], A[i][1], d], [A[i + 1][0], A[i + 1][1], d], [B[i + 1][0], B[i + 1][1], d], [B[i][0], B[i][1], d]); };
  k.verf(DONKER, MAT.lood).vlak([x - h, onder, z], [x + h, onder, z], ...boogLijn(g, 10).reverse().map(([p, q]): P => [p, q, z])).verf(TOOG, MAT.baksteen); strook(boogLijn(g, 10, 0.2), boogLijn(g, 10, 0.5), 0.05);
  k.verf(NAT, MAT.steen); om(k, g, 0.2, 0.2); k.vlak([x - h - 0.28, onder - 0.2, 0.34], [x + h + 0.28, onder - 0.2, 0.34], [x + h, onder + 0.22, z], [x - h, onder + 0.22, z]).vlak([x - h - 0.28, onder - 0.36, 0.34], [x + h + 0.28, onder - 0.36, 0.34], [x + h + 0.28, onder - 0.2, 0.34], [x - h - 0.28, onder - 0.2, 0.34]);
  k.blok(x - 0.07, onder, z, x + 0.07, ys + 0.12, 0.16, 'abo'); for (const s of [-1, 1]) { const d: Gat = { x: x + (s * h) / 2, b: h, onder, top: ys + h * 0.62, boog: h * 0.85, punt: true }; strook(boogLijn(d, 6, -0.1), boogLijn(d, 6), 0.15); }
  const r = h * 0.3, y = ys + h * 1.02; for (let i = 0; i < 8; i++) { const [p, q] = [i, i + 1].map(j => (j / 8) * Math.PI * 2), c = (a: number, s: number): P => [x + Math.cos(a) * s, y + Math.sin(a) * s, 0.15]; k.vlak(c(p, r), c(p, r + 0.1), c(q, r + 0.1), c(q, r)); }
  k.verf([54, 58, 62]); for (let v = onder + 1.25; v < ys; v += 1.25) k.vlak([x - h, v - 0.035, 0.09], [x + h, v - 0.035, 0.09], [x + h, v + 0.035, 0.09], [x - h, v + 0.035, 0.09]);
}
/** Alles wat er rondom aan de kerk hangt: ramen, een fries van spitse boogjes onder de dakrand, een waterlijst, en de grijze bekleding van de vieringtoren met galmgaten en pinakels. */
function omgang(k: Bouwer, NAT: Kleur) {
  for (const [ax, ay, bx, by, rand, onder, top, b, ...X] of OMGANG) {
    const l = opGevel(k, [ax, ay], [bx, by]); for (const x of X) kerkraam(k, NAT, x, b, onder, top); if (!rand) continue;
    const y0 = rand - 1.1, y1 = rand - 0.42, n = Math.max(3, Math.round(l / 0.62)), s = l / n; k.verf([178, 164, 140], MAT.pleister).vlak([0, y0, 0.03], [l, y0, 0.03], [l, y1, 0.03], [0, y1, 0.03]).verf(TOOG, MAT.baksteen);
    for (let i = 0; i <= n; i++) { const x = i * s; k.blok(x - 0.1, y0, 0.03, x + 0.1, y1, 0.15, 'ab'); if (i < n) k.drie([x + 0.1, y1 - 0.34, 0.12], [x + s / 2, y1, 0.12], [x + 0.1, y1, 0.12]).drie([x + s - 0.1, y1 - 0.34, 0.12], [x + s - 0.1, y1, 0.12], [x + s / 2, y1, 0.12]); }
    k.verf(NAT, MAT.steen).blok(-0.08, y1, 0, l + 0.08, rand - 0.16, 0.3, 'a'); if (onder < 9) k.blok(-0.04, onder - 0.62, 0, l + 0.04, onder - 0.36, 0.16, 'a');
  }
  const [mx, my] = KRUISING, n = KRANS.length, weg = ([x, y]: Punt, d: number): Punt => { const l = Math.hypot(x - mx, y - my); return [x + ((x - mx) / l) * d, y + ((y - my) / l) * d]; };
  KRANS.forEach((p, i) => {
    const q = KRANS[(i + 1) % n], l = opGevel(k, p, q); k.verf(LOODGRIJS).blok(-0.08, 37.4, -1.2, l + 0.08, 37.7, 0.16, 'a').blok(-0.18, 37.7, -1.2, l + 0.18, 38.1, 0.34, 'a').blok(-0.04, 31, -1, l + 0.04, 31.2, 0.1, 'a').staaf([0, 25, 0], [0, 37.4, 0], 0.1, 5);
    if (l > 2.2) for (const x of l > 4.6 ? [l * 0.3, l * 0.7] : [l / 2]) { const g: Gat = { x, b: 0.95, onder: 32, top: 35, boog: 0.95, punt: true }; k.verf([30, 34, 38]).vlak([x - 0.48, 32, 0.05], [x + 0.48, 32, 0.05], ...boogLijn(g, 6).reverse().map(([a, b]): P => [a, b, 0.05])).verf([96, 106, 114]); for (let v = 32.2; v < 34; v += 0.36) k.vlak([x - 0.46, v, 0.16], [x + 0.46, v, 0.16], [x + 0.46, v + 0.22, 0.06], [x - 0.46, v + 0.22, 0.06]); k.verf(LOODGRIJS); om(k, g, 0.13, 0.2); balk(k, x - 0.86, 34, x, 36.1, 0.14, 0, 0.26); balk(k, x, 36.1, x + 0.86, 34, 0.14, 0, 0.26); }
    k.zet(); const [a, b, c, d] = [weg(p, 0.3), weg(q, 0.3), weg(q, 3.3 - Math.hypot(q[0] - mx, q[1] - my)), weg(p, 3.3 - Math.hypot(p[0] - mx, p[1] - my))]; k.verf([110, 120, 128], MAT.lei).vlak([a[0], 38.1, -a[1]], [b[0], 38.1, -b[1]], [c[0], 38.85, -c[1]], [d[0], 38.85, -d[1]]); spits(k, p[0], -p[1], 0.17, 38.1, 41.6, [184, 192, 194]);
  });
}
/** Hoort dit punt bij de kerk zelf, of bij de huizen ertegenaan? Dwars en diep gemeten vanaf het midden van de voorgevel. */
const bijKerk = ([x, y]: Punt) => { const [[ax, ay], [bx, by]] = GOUWE, l = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / l, ty = (by - ay) / l, px = x - (ax + bx) / 2, py = y - (ay + by) / 2, u = px * tx + py * ty, v = py * tx - px * ty; return u > -12.2 || (v > 31 && v < 43.7); };
/** De slanke vieringtoren, tachtig meter hoog: een achtkant, een open lantaarn met pinakels en een lange spits. */
function vieringtoren(k: Bouwer, NAT: Kleur) {
  k.zet(KRUISING[0], 0, -KRUISING[1], 0.4); const D = 0.5, hoek = (i: number, r: number): [number, number] => { const a = ((i + D) / 8) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
  k.verf(ZINK, MAT.lei).ring(0, 0, 4.1, 3.3, 25, 33.5, 8, D).ring(0, 0, 3.3, 3.3, 33.5, 38.6, 8, D).verf([176, 186, 188], MAT.steen).ring(0, 0, 3.6, 3.6, 38.6, 39.1, 8, D).schijf(0, 39.1, 0, 3.6, 8, D);
  const boogwerk = (r: number, y0: number, y1: number, b: number) => { for (let i = 0; i < 8; i++) { const [ax, az] = hoek(i, r), [bx, bz] = hoek(i + 1, r); k.verf([184, 192, 194], MAT.steen).staaf([ax, y0, az], [ax, y1, az], b, 6); const n = 6, P = (t: number): P => { const s = Math.abs(t * 2 - 1); return [ax + (bx - ax) * t, y1 - (y1 - y0) * 0.24 * Math.pow(s, 1.8) - 0.1, az + (bz - az) * t]; }; for (let j = 0; j < n; j++) { const p = P(j / n), q = P((j + 1) / n); k.vlak(p, q, [q[0], y1, q[2]], [p[0], y1, p[2]]); } } k.ring(0, 0, r + 0.2, r + 0.2, y1, y1 + 0.35, 8, D).schijf(0, y1 + 0.35, 0, r + 0.2, 8, D); };
  for (let i = 0; i < 8; i++) { const [ax, az] = hoek(i, 3.45), [bx, bz] = hoek(i + 1, 3.45); k.verf([184, 192, 194], MAT.steen).staaf([ax, 40.1, az], [bx, 40.1, bz], 0.07); for (let j = 0; j < 4; j++) { const t = j / 4; k.staaf([ax + (bx - ax) * t, 39.1, az + (bz - az) * t], [ax + (bx - ax) * t, 40.1, az + (bz - az) * t], 0.04, 3); } spits(k, ax, az, 0.2, 39.1, 44.6, [184, 192, 194]); }
  k.verf([130, 142, 150], MAT.lei).ring(0, 0, 1.1, 1.1, 39.1, 45.6, 8, D); boogwerk(2.5, 39.1, 46.2, 0.17); for (let i = 0; i < 8; i++) { const [x, z] = hoek(i, 2.5); spits(k, x, z, 0.16, 46.5, 50.6, [184, 192, 194]); }
  boogwerk(1.65, 46.5, 51.4, 0.13); for (let i = 0; i < 8; i++) { const [x, z] = hoek(i, 1.72); spits(k, x, z, 0.11, 51.7, 54.2, [184, 192, 194]); }
  k.verf(ZINK, MAT.lei).ring(0, 0, 1.6, 0.98, 51.7, 58.6, 8, D).ring(0, 0, 0.98, 0.08, 58.6, 78, 8, D).verf(NAT, MAT.steen); for (const y of [58.4, 66]) k.ring(0, 0, 1.12 - (y - 58) * 0.055, 1.12 - (y - 58) * 0.055, y, y + 0.3, 8, D); k.verf(GOUD, MAT.glans).ring(0, 0, 0.2, 0.2, 77.7, 78.1, 6); kruis(k, 0, 78, 0, 2.2, GOUD);
}

export const ICONEN: Icoon[] = [
  { naam: 'De Waag', nr: 1214, jaar: 1668, bij: [68, 93], verf: VERF.grijsPan, alles: true, bouw: waag },
  { naam: 'Hotel De Zalm', nr: 1093, jaar: 1670, bij: [84, 82], verf: VERF.witLei, weg: [ZALM], strook: { a: ZALM[3], b: ZALM[4], z: -2.75, rand: 0.7 }, bouw: zalm },
  { naam: 'Agnietenkapel', nr: 1610, jaar: 1480, bij: [83, 172], verf: VERF.geelPan, weg: [[...AGNIET, AGNIET[0]]], bouw: agniet },
  { naam: 'Gouwekerk', nr: 230, jaar: 1903, bij: [-60, -255], verf: VERF.kerk, kaal: bijKerk, kap: 23.8, strook: { a: GOUWE[0], b: GOUWE[1], z: -2.2, rand: 2.4 }, rond: { p: KRUISING, r: 7, y: 30.6 }, bouw: gouwekerk },
  { naam: 'De Moriaan', nr: 170, jaar: 1625, bij: [112, -270], verf: VERF.roodPan, weg: [[...MORIAAN]], voor: MORIAAN, bouw: moriaan },
  { naam: 'Museum Gouda', nr: 653, jaar: 1619, bij: [92, -170], verf: VERF.roodPan, weg: [[...GASTHUIS]], voor: GASTHUIS, strook: { a: GASTHUIS[0], b: GASTHUIS[1], z: -9.2, rand: 2 }, bouw: gasthuis },
  { naam: 'Gasthuiskapel', nr: 654, jaar: 1443, bij: [88, -156], verf: VERF.roodLei, weg: [[...KAPEL]], voor: KAPEL, bouw: kapel },
  { naam: 'Lazaruspoortje', nr: 617, jaar: 1963, bij: [120, -119], verf: VERF.roodPan, weg: [[...LAZARUS], [...LAZARUSACHTER]], voor: LAZARUS, bouw: lazarus },
  { naam: 'Weeshuis', nr: 814, jaar: 1642, bij: [240, -104], verf: VERF.roodPan, weg: [[...WEES]], voor: WEES, bouw: weeshuis },
  { naam: 'Jeruzalemkapel', nr: 776, jaar: 1497, bij: [220, -94], verf: VERF.roodPan, rond: { p: JERUZALEM, r: 6, y: -1 }, bouw: jeruzalem },
  { naam: 'Arti Legi', nr: 1086, jaar: 1853, bij: [108, 60], verf: VERF.witLei, weg: [[...ARTI]], voor: ARTI, bouw: arti },
  { naam: 'De Visbanken', nr: 651, jaar: 1830, bij: [-55, -187], verf: VERF.roodLei, alles: true, bouw: visbanken },
  ...MARKTPANDEN,
  ...BEKEND,
];
const OP_NR = new Map(ICONEN.map(i => [i.nr, i]));
export const isIcoon = (nr: number) => OP_NR.has(nr);

/** Vervalt dit stadsvlak? `p` zijn de hoeken op de kaart, met hoogte. */
export function vervalt(nr: number, isMuur: boolean, p: P[]): boolean {
  const i = OP_NR.get(nr); if (!i) return false; if (i.alles) return true;
  if (isMuur && i.weg?.some(rij => rij.some((a, j) => { const b = rij[j + 1]; if (!b) return false; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return p.every(([x, y]) => { const u = (x - a[0]) * tx + (y - a[1]) * ty, d = (x - a[0]) * ty - (y - a[1]) * tx; return Math.abs(d) < 0.75 && u > -1.1 && u < l + 1.1; }); }))) return true;
  if (i.strook) { const { a, b, z, rand } = i.strook, l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; if (p.every(([x, y]) => { const u = (x - a[0]) * tx + (y - a[1]) * ty, d = (x - a[0]) * ty - (y - a[1]) * tx; return d > z && u > -rand && u < l + rand; })) return true; }
  return !!i.rond && p.every(([x, y, h]) => h > i.rond!.y && Math.hypot(x - i.rond!.p[0], y - i.rond!.p[1]) < i.rond!.r);
}
/** Panden aan de haven: 3DBAG telt vanaf de lage grond erachter, de straat ligt twee meter hoger. Hoeveel ze zakken, en hoe hoog het dak vlak achter de voorgevel mag zijn. */
const ZAKT: Record<number, { m: number; a: Punt; b: Punt; top: number; diep: number }> = {
  164: { m: 2, a: [114.13, -259.82], b: [108.42, -249.3], top: 13.2, diep: 1.5 }, 2331: { m: 2, a: [116.07, -263.43], b: [114.13, -259.82], top: 12.1, diep: 1.5 }, 167: { m: 0.7, a: [108.42, -249.3], b: [105.33, -243.81], top: 8.5, diep: 2.1 }, 90: { m: 2, a: [132.81, -295.09], b: [128.43, -286.93], top: 13.1, diep: 2.4 }, 91: { m: 2.5, a: [128.43, -286.93], b: [124.8, -280], top: 15.7, diep: 0.6 },
};
/** Het oude dak van het gasthuis loopt achter de gevel door. Wat boven het nieuwe schilddak uitsteekt, zakt eronder. */
export function druk(nr: number, pos: Float32Array, van: number, tot: number) {
  if (nr === 617) { for (let i = van; i < tot; i++) { const y = pos[i * 3 + 1]; if (y > 7.3) pos[i * 3 + 1] = 7.3 + (y - 7.3) * 0.36; } return; } // het dak van het Lazaruspoortje ligt laag achter de geveltop
  const zakt = ZAKT[nr]; if (zakt) { const { m, a, b, top, diep } = zakt, l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; for (let i = van; i < tot; i++) { let y = pos[i * 3 + 1]; if (y > 3) y -= m; if ((pos[i * 3] - a[0]) * ty + (pos[i * 3 + 2] + a[1]) * tx > -diep) y = Math.min(y, top); pos[i * 3 + 1] = y; } return; }
  if (nr === 1903) { for (let i = van; i < tot; i++) { const x = pos[i * 3], y = -pos[i * 3 + 2], d = (y + 116.3) - (x - 28.7) * 0.151; if (d > -1.7) pos[i * 3 + 1] = Math.min(pos[i * 3 + 1], 11.2); } return; } // De Zon: het dak begint achter de opbouw
  if (nr !== 653) return; const [a, b] = GASTHUIS, l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, { goot, nok, in: i0, diep } = GASTDAK;
  for (let i = van; i < tot; i++) { const x = pos[i * 3] - a[0], y = -pos[i * 3 + 2] - a[1], u = x * tx + y * ty, z = x * ty - y * tx; if (u < -1 || u > l + 1 || z > 0.5 || z < -diep - 1.4) continue; const f = Math.min(1, (0.4 - z) / (diep / 2 + 0.4), (z + diep + 1.6) / (diep / 2 + 1.6), (u + 0.4) / (i0 + 0.4), (l + 0.4 - u) / (i0 + 0.4)); pos[i * 3 + 1] = Math.min(pos[i * 3 + 1], goot - 0.4 + (nok - goot) * Math.max(0, f)); }
}
export const verfVan = (nr: number) => OP_NR.get(nr)?.verf, icoonVan = (nr: number) => OP_NR.get(nr);

/** Bouwt alle iconen; elk houdt zijn pandnummer voor de spiegeling in het water. */
export function bouwIconen(k: Bouwer, los: Bouwer) { const oud = k.nr; for (const i of ICONEN) { k.nr = i.nr; i.bouw?.(k, los); } k.nr = oud; k.zet(); los.zet(); }

/** Bomen staan in de Goudse straten soms pal voor een bekende gevel. Die schuiven langs de straat op tot net naast het pand. */
export function vrijZicht(bomen: Int16Array): Int16Array {
  const uit = bomen.slice(); for (const { voor } of ICONEN) if (voor) {
    const [a, b] = voor, w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w;
    for (let i = 0; i < uit.length; i += 3) { const x = uit[i] / 40 - a[0], y = uit[i + 1] / 40 - a[1], u = x * tx + y * ty, d = x * ty - y * tx; if (d < 0 || d > 12 || u < -0.5 || u > w + 0.5) continue; const s = (u < w / 2 ? -1.4 : w + 1.4) - u; uit[i] += Math.round(s * tx * 40); uit[i + 1] += Math.round(s * ty * 40); }
  }
  return uit;
}
