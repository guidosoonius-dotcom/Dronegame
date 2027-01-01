// Timmergereedschap voor 1450: planken, balken, wanden met echte openingen en zadeldaken. Bovenop de gewone Bouwer.
import { Matrix4, Vector3 } from 'three';
import { Bouwer, type Kleur } from '../../stad/bouwer';

/** De stoffen die alleen 1450 kent, als code in de verf. src/gouda1450/beeld/shaders/model.ts tekent ze. */
export const H = { plank: 15, tegel: 16, riet: 17, leem: 18, balk: 19, nat: 20, kijk: 21, lig: 22, ligger: 23 } as const;
type P = [number, number, number];

/** Verweerd hout van grijs tot bijna zwart geteerd. */
export const HOUT: Kleur[] = [[146, 116, 84], [168, 138, 102], [122, 94, 70], [158, 142, 120], [104, 80, 62], [178, 150, 112], [134, 120, 104], [92, 74, 60]];
export const EIK: Kleur = [112, 86, 62], VERS: Kleur = [206, 170, 118], NATHOUT: Kleur = [86, 72, 58];
/** Platte daktegels, van oranjerood tot donker en bemost. */
export const DAK: Kleur[] = [[145, 80, 57], [131, 72, 53], [117, 67, 52], [153, 90, 64], [106, 65, 53], [133, 85, 64]];
export const STEEN: Kleur[] = [[149, 94, 70], [134, 82, 63], [161, 110, 84], [121, 76, 61]];
export const LEEM: Kleur[] = [[214, 196, 160], [200, 178, 140], [224, 212, 184], [192, 168, 134]], WIT: Kleur = [236, 228, 208], RIET: Kleur = [172, 148, 104], LEI: Kleur = [116, 122, 134], IJZER: Kleur = [52, 48, 46], DONKER: Kleur = [26, 21, 18];

/** Een dobbelsteen met een vast begin: telkens dezelfde stad. */
export function dobbel(zaad: number): () => number { let s = (Math.imul(zaad ^ 0x9e3779b9, 0x85ebca6b) ^ 0x1450) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const tint = (k: Kleur, f: number): Kleur => [Math.min(255, k[0] * f), Math.min(255, k[1] * f), Math.min(255, k[2] * f)];

export interface Gat { x0: number; x1: number; y0: number; y1: number }
const X = new Vector3(), Y = new Vector3(), Z = new Vector3(), ziet = new Vector3(), as = new Matrix4();

export class Timmer extends Bouwer {
  /** Zet het nulpunt op de kaart (meters oost en noord). `ux, uy` wijst naar achteren; de voorkant kijkt daar vandaan, naar +z. */
  voor(x: number, y: number, h: number, ux: number, uy: number) { return this.zet(x, h, -y, Math.atan2(-ux, uy)); }
  /** Zet het nulpunt op de kaart met plaatselijk +x in de richting `hoek` (0 is oost, tegen de klok in). */
  langs(x: number, y: number, h: number, hoek: number) { return this.zet(x, h, -y, hoek); }
  /** Houdt de plek vast terwijl er iets kleins gedraaid wordt neergezet. */
  even(x: number, y: number, z: number, draai: number, f: () => void) { const oud = this.m.clone(); this.m.multiply(as.makeRotationY(draai).setPosition(x, y, z)); f(); this.m.copy(oud); return this; }
  /** Een doek als raster van `n` bij `m`, glad belicht en van beide kanten te zien. f(i, j) geeft de punten, van links naar rechts en van boven naar onder; zo bekeken kijkt de voorkant naar je toe. */
  stofvlak(f: (i: number, j: number) => P, n: number, m: number, dik = 0.012) {
    const p: P[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => f(i, j))), nor = p.map((_, i) => p[i].map((_, j): P => { X.set(...p[Math.min(n, i + 1)][j]).sub(Z.set(...p[Math.max(0, i - 1)][j])); Y.set(...p[i][Math.max(0, j - 1)]).sub(Z.set(...p[i][Math.min(m, j + 1)])); X.cross(Y).normalize(); return [X.x, X.y, X.z]; }));
    const af = (i: number, j: number): P => [p[i][j][0] - nor[i][j][0] * dik, p[i][j][1] - nor[i][j][1] * dik, p[i][j][2] - nor[i][j][2] * dik], min = (i: number, j: number): P => [-nor[i][j][0], -nor[i][j][1], -nor[i][j][2]];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = [i, j + 1] as const, b = [i + 1, j + 1] as const, c = [i + 1, j] as const, d = [i, j] as const; for (const [u, v, w] of [[a, b, c], [a, c, d]] as const) { this.drie(p[u[0]][u[1]], p[v[0]][v[1]], p[w[0]][w[1]], [nor[u[0]][u[1]], nor[v[0]][v[1]], nor[w[0]][w[1]]]); this.drie(af(...u), af(...w), af(...v), [min(...u), min(...w), min(...v)]); } }
    return this;
  }
  /** Kantelt om de as langs x (positief: de bovenkant naar voren). */
  kantel(x: number, y: number, z: number, hoek: number, f: () => void) { const oud = this.m.clone(); this.m.multiply(as.makeRotationX(hoek).setPosition(x, y, z)); f(); this.m.copy(oud); return this; }
  /** Helt over de as langs z (positief: de kant van +x omhoog). */
  hel(x: number, y: number, z: number, hoek: number, f: () => void) { const oud = this.m.clone(); this.m.multiply(as.makeRotationZ(hoek).setPosition(x, y, z)); f(); this.m.copy(oud); return this; }
  /** Rechthoekige balk van p naar q: `b` breed in het vlak van de gevel, `d` diep. */
  balk(p: P, q: P, b: number, d = b, kop = true) {
    Y.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const l = Y.length(); if (l < 1e-3) return this; Y.divideScalar(l); Z.set(0, 0, 1); if (Math.abs(Y.z) > 0.9) Z.set(0, 1, 0);
    X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); const oud = this.m.clone(), mat = this.mat; if (mat === H.balk && Math.abs(ziet.copy(Y).transformDirection(this.m).y) < 0.6) this.mat = H.ligger; // de nerf loopt met de balk mee
    this.m.multiply(as.makeBasis(X, Y, Z).setPosition(...p)); this.blok(-b / 2, 0, -d / 2, b / 2, l, d / 2, kop ? '' : 'bo'); this.m.copy(oud); this.mat = mat; return this;
  }
  /** Rechte wand in het vlak z, die naar +z kijkt, met rechthoekige gaten die in de breedte niet over elkaar heen vallen. In elk gat dagkanten van `diep`. */
  wand(x0: number, x1: number, y0: number, y1: number, z: number, gaten: Gat[] = [], diep = 0.16) {
    let x = x0; const v = (a: number, b: number, c: number, d: number) => { if (b - a > 0.01 && d - c > 0.01) this.vlak([a, c, z], [b, c, z], [b, d, z], [a, d, z]); };
    for (const g of [...gaten].sort((a, b) => a.x0 - b.x0)) {
      v(x, g.x0, y0, y1); v(g.x0, g.x1, y0, g.y0); v(g.x0, g.x1, g.y1, y1); x = g.x1; const w = z - diep;
      this.vlak([g.x0, g.y0, z], [g.x0, g.y0, w], [g.x0, g.y1, w], [g.x0, g.y1, z]).vlak([g.x1, g.y0, w], [g.x1, g.y0, z], [g.x1, g.y1, z], [g.x1, g.y1, w]).vlak([g.x0, g.y1, w], [g.x1, g.y1, w], [g.x1, g.y1, z], [g.x0, g.y1, z]).vlak([g.x0, g.y0, z], [g.x1, g.y0, z], [g.x1, g.y0, w], [g.x0, g.y0, w]);
    }
    v(x, x1, y0, y1); return this;
  }
  /** Zadeldak over een huis van x −B tot B en van z 0 naar −L. `wolf`: hoeveel meter van de top schuin is afgeknot aan de voorkant. */
  zadel(B: number, L: number, e: number, n: number, { voor = 0.3, achter = 0.15, zij = 0.28, dik = 0.1, wolf = 0, kil = true, z0 = 0 } = {}) {
    const k = (n - e) / B, xe = B + zij, ye = e - k * zij, f = z0 + voor, a = z0 - L - achter, hw = n - wolf, xw = wolf / k, dw = wolf * 0.75;
    if (wolf) { this.vlak([xe, ye, f], [xe, ye, a], [0, n, a], [0, n, f - dw], [xw, hw, f]).vlak([-xe, ye, a], [-xe, ye, f], [-xw, hw, f], [0, n, f - dw], [0, n, a]).vlak([-xw, hw, f], [xw, hw, f], [0, n, f - dw]); }
    else this.vlak([xe, ye, f], [xe, ye, a], [0, n, a], [0, n, f]).vlak([-xe, ye, a], [-xe, ye, f], [0, n, f], [0, n, a]);
    if (dik) { this.vlak([xe, ye - dik, f], [xe, ye - dik, a], [xe, ye, a], [xe, ye, f]).vlak([-xe, ye - dik, a], [-xe, ye - dik, f], [-xe, ye, f], [-xe, ye, a]); const t = wolf ? [xw, hw] : [0, n]; if (kil) this.vlak([t[0], t[1] - dik, f], [xe, ye - dik, f], [xe, ye, f], [t[0], t[1], f]).vlak([-xe, ye - dik, f], [-t[0], t[1] - dik, f], [-t[0], t[1], f], [-xe, ye, f]).vlak([xe, ye - dik, a], [0, n - dik, a], [0, n, a], [xe, ye, a]).vlak([0, n - dik, a], [-xe, ye - dik, a], [-xe, ye, a], [0, n, a]); }
    return this;
  }
  /** De punt van een gevel in het vlak z: van de goot naar de nok, bij een wolfseind afgeknot. */
  punt(B: number, e: number, n: number, z: number, wolf = 0, achter = false) {
    const xw = (wolf / (n - e)) * B, hw = n - wolf; if (achter) return wolf ? this.vlak([B, e, z], [-B, e, z], [-xw, hw, z], [xw, hw, z]) : this.vlak([B, e, z], [-B, e, z], [0, n, z]);
    return wolf ? this.vlak([-B, e, z], [B, e, z], [xw, hw, z], [-xw, hw, z]) : this.vlak([-B, e, z], [B, e, z], [0, n, z]);
  }
  /** Ton op zijn bodem, of liggend langs x als `ligt`. */
  ton(x: number, y: number, z: number, r = 0.32, h = 0.85, ligt = false, zijden = 9) {
    const vat = () => { this.ring(0, 0, r * 0.84, r, 0, h / 2, zijden, 0.5, true).ring(0, 0, r, r * 0.84, h / 2, h, zijden, 0.5, true).schijf(0, h - 0.03, 0, r * 0.84, zijden); const k = this.kleur, m = this.mat; this.verf([70, 54, 40], H.balk); for (const q of [0.14, 0.82]) this.ring(0, 0, r * 0.9, r * 0.93, h * q, h * (q + 0.09), zijden, 0.5, true); this.verf(k, m); };
    const oud = this.m.clone(); if (ligt) this.m.multiply(as.makeRotationZ(-Math.PI / 2).setPosition(x - h / 2, y + r, z)); else this.m.multiply(as.makeTranslation(x, y, z)); vat(); this.m.copy(oud); return this;
  }
  /** Wiel met spaken, rechtop in het vlak van x en y. */
  wiel(x: number, y: number, z: number, r: number, d = 0.08, spaken = 8) {
    const n = 14; for (let i = 0; i < n; i++) { const p = (i / n) * Math.PI * 2, q = ((i + 1) / n) * Math.PI * 2, [a, b, c, e] = [Math.cos(p), Math.sin(p), Math.cos(q), Math.sin(q)], s = r - d * 1.1; const o = (f: number, u: number, v: number, w: number): P => [x + u * f, y + v * f, z + w]; this.vlak(o(r, a, b, -d / 2), o(r, c, e, -d / 2), o(r, c, e, d / 2), o(r, a, b, d / 2)).vlak(o(s, a, b, d / 2), o(r, a, b, d / 2), o(r, c, e, d / 2), o(s, c, e, d / 2)).vlak(o(r, a, b, -d / 2), o(s, a, b, -d / 2), o(s, c, e, -d / 2), o(r, c, e, -d / 2)); }
    for (let i = 0; i < spaken; i++) { const p = ((i + 0.5) / spaken) * Math.PI * 2; this.balk([x, y, z], [x + Math.cos(p) * (r - d), y + Math.sin(p) * (r - d), z], d * 0.6, d * 0.6, false); }
    return this.balk([x, y, z - d * 1.4], [x, y, z + d * 1.4], d * 1.9, d * 1.9);
  }
}

/** Alles waar de stad in gebouwd wordt: `vast` is dicht werk, `groen` zijn uitgeknipte planten, en `vorm` is een grof blok van alles wat groot is, voor de botsingen, de schaduw en de spiegeling. */
export class Werk {
  readonly vast = new Timmer(); readonly groen = new Timmer(); readonly vorm = new Timmer();
  /** Schoorstenen die roken: oost, hoogte, noord en hoe dik. */
  readonly rook: [number, number, number, number][] = [];
}
/** Kleuren van de muren zoals het water en de plassen ze zien; een huis bewaart zijn nummer als -1 - kleur. Zie MUUR in src/gouda1450/stad/stijlen.ts. */
export const ZIE = { hout: 0, donker: 1, steen: 2, leem: 3, kalk: 4, kasteel: 5, riet: 6, lei: 7, vers: 8 } as const;
export const nrVan = (z: number) => -1 - z;
