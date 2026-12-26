// Bouwdoos voor de monumenten van Waddinxveen: elk gebouw heeft zijn eigen assenstelsel, met muren, ramen, pannendaken, dakkapellen en schoorstenen.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { kozijn, opGevel, plak, WIT, type Lijn2, type Muur, type P, type Punt } from '../../stad/gevelhulp';
import { wand, type Gat } from '../../stad/landmarks';
import { naar, PAN } from './steen';

export const PANGRIJS: Kleur = [92, 88, 86], PANROOD: Kleur = [176, 84, 56], PANBRUIN: Kleur = [116, 84, 70], ZINK: Kleur = [132, 142, 150], CREME: Kleur = [230, 224, 204], GLAS: Kleur = [48, 56, 64];
/** Middelpunt op de kaart en de richting waarin de voorgevel van links naar rechts loopt. `u` loopt langs die gevel, `v` naar wie ervoor staat. */
export class Vak {
  readonly x: number; readonly y: number; readonly hoek: number;
  constructor(x: number, y: number, hoek: number) { this.x = x; this.y = y; this.hoek = hoek; }
  punt(u: number, v: number): Punt { const c = Math.cos(this.hoek), s = Math.sin(this.hoek); return [this.x + u * c + v * s, this.y + u * s - v * c]; }
  /** Waar een kaartpunt in dit stelsel ligt. */
  terug(x: number, y: number): Punt { const c = Math.cos(this.hoek), s = Math.sin(this.hoek), dx = x - this.x, dy = y - this.y; return [dx * c + dy * s, dx * s - dy * c]; }
  zet(k: Bouwer, h = 0) { k.zet(this.x, h, -this.y, this.hoek); return k; }
  /** Zet de bouwer op een muur van (u0,v0) naar (u1,v1); buiten is rechts van die richting. Geeft de breedte. */
  muur(k: Bouwer, u0: number, v0: number, u1: number, v1: number) { return opGevel(k, this.punt(u0, v0), this.punt(u1, v1)); }
  /** De vier muren van een rechthoek, in de volgorde voor, rechts, achter, links. Een muur die `null` is blijft open. */
  doos(k: Bouwer, u0: number, u1: number, v0: number, v1: number, kanten: (((w: number) => void) | null)[]) { const H: [number, number, number, number][] = [[u0, v1, u1, v1], [u1, v1, u1, v0], [u1, v0, u0, v0], [u0, v0, u0, v1]]; H.forEach((h, i) => { const f = kanten[i]; if (f) f(this.muur(k, ...h)); }); this.zet(k); }
}
export interface KapOp { over?: number; kleur?: Kleur; mat?: number; rand?: Kleur; nok?: 'u' | 'v'; wolf?: [number, number]; gevel?: Muur; nokvorst?: Kleur; dik?: number }
/** Zadel- of schilddak op een rechthoek. `wolf` is hoe ver de nok aan beide einden van de goot blijft: 0 geeft een topgevel. */
export function kap(k: Bouwer, vak: Vak, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, { over = 0.45, kleur = PANGRIJS, mat = PAN, rand = WIT, nok = 'u', wolf, gevel = [[112, 82, 72], MAT.baksteen], nokvorst, dik = 0.16 }: KapOp = {}) {
  vak.zet(k); const L = nok === 'u', a0 = L ? u0 : v0, a1 = L ? u1 : v1, b0 = L ? v0 : u0, b1 = L ? v1 : u1, m = (b0 + b1) / 2, W = wolf ?? [(b1 - b0) / 2, (b1 - b0) / 2], p = (a: number, y: number, b: number): P => (L ? [a, y, b] : [b, y, a]);
  const g0 = W[0] ? over : 0.12, g1 = W[1] ? over : 0.12, A0 = a0 - g0, A1 = a1 + g1, B0 = b0 - over, B1 = b1 + over, R0 = p(W[0] ? a0 + W[0] : A0, y1, m), R1 = p(W[1] ? a1 - W[1] : A1, y1, m), boven: P = p((a0 + a1) / 2, y1 + 60, m), onder: P = p((a0 + a1) / 2, y0 - 60, m), top = y0 + dik;
  k.verf(kleur, mat); naar(k, boven, p(A0, top, B1), p(A1, top, B1), R1, R0); naar(k, boven, p(A0, top, B0), p(A1, top, B0), R1, R0); if (W[0]) naar(k, boven, p(A0, top, B0), p(A0, top, B1), R0); if (W[1]) naar(k, boven, p(A1, top, B0), p(A1, top, B1), R1);
  k.verf(rand); naar(k, onder, p(A0, y0, B0), p(A1, y0, B0), p(A1, y0, B1), p(A0, y0, B1)); const strook = (q: P, r: P) => { const o: P = [(q[0] + r[0]) / 2 * 2 - boven[0], y0, (q[2] + r[2]) / 2 * 2 - boven[2]]; naar(k, [o[0] * 9 - boven[0] * 8, y0, o[2] * 9 - boven[2] * 8], [q[0], y0, q[2]], [r[0], y0, r[2]], [r[0], top + 0.03, r[2]], [q[0], top + 0.03, q[2]]); };
  strook(p(A0, y0, B1), p(A1, y0, B1)); strook(p(A0, y0, B0), p(A1, y0, B0)); if (W[0]) strook(p(A0, y0, B0), p(A0, y0, B1)); if (W[1]) strook(p(A1, y0, B0), p(A1, y0, B1));
  const vorst = nokvorst ?? ([kleur[0] * 0.86, kleur[1] * 0.86, kleur[2] * 0.88] as Kleur); k.verf(vorst, MAT.steen).staaf(R0, R1, 0.13, 5); if (W[0]) for (const b of [B0, B1]) k.staaf(p(A0, top, b), R0, 0.1, 4); if (W[1]) for (const b of [B0, B1]) k.staaf(p(A1, top, b), R1, 0.1, 4);
  for (const [w, a, s] of [[W[0], a0, -1], [W[1], a1, 1]] as const) if (!w) { const ver: P = p(a + s * 60, y0, m); k.verf(...gevel); naar(k, ver, p(a, y0 - 0.02, b0), p(a, y0 - 0.02, b1), p(a, y1 - 0.05, m)); k.verf(rand); for (const b of [B0, B1]) k.staaf(p(a + s * 0.12, top - 0.04, b), p(a + s * 0.12, y1 - 0.02, m), 0.1, 4); } // topgevel met windveren
}
/** Vlak raam op een muur: glas met een kozijn ervoor, voor plekken waar geen gat in de muur nodig is. */
export function raam(k: Bouwer, x0: number, y0: number, x1: number, y1: number, hout: Kleur = WIT, kol = 2, rij = 1, { z = 0.02, p = 0.07, glas = MAT.ruit as number, dik = 0.07 } = {}) {
  k.verf(GLAS, glas).vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]).verf(hout).blok(x0 - p, y0 - p, 0, x1 + p, y0, z + dik, 'a').blok(x0 - p, y1, 0, x1 + p, y1 + p, z + dik, 'a').blok(x0 - p, y0, 0, x0, y1, z + dik, 'aob').blok(x1, y0, 0, x1 + p, y1, z + dik, 'aob');
  for (let i = 1; i < kol; i++) { const x = x0 + ((x1 - x0) * i) / kol; k.vlak([x - 0.03, y0, z + 0.03], [x + 0.03, y0, z + 0.03], [x + 0.03, y1, z + 0.03], [x - 0.03, y1, z + 0.03]); } for (let i = 1; i < rij; i++) { const y = y0 + ((y1 - y0) * i) / rij; k.vlak([x0, y - 0.026, z + 0.032], [x1, y - 0.026, z + 0.032], [x1, y + 0.026, z + 0.032], [x0, y + 0.026, z + 0.032]); }
}
/** Muur met rondboogramen: gaten met een dagkant, een kozijn met roeden en een lichte rand eromheen. */
export function boogmuur(k: Bouwer, w: number, y0: number, y1: number, gaten: Gat[], stof: Muur, { hout = WIT, kol = 4, rij = [0.2, 0.4, 0.6, 0.8, 1], diep = 0.3, glas = true } = {}) { wand(k, 0, w, y0, y1, gaten.map(g => ({ ...g, kruis: false })), stof, diep, { glas }); for (const g of gaten) if (!g.dicht && !g.galm) kozijn(k, g, -diep + 0.02, hout, kol, rij, 0.09); }
/** Gewone rechte gaten in een muur, met een kozijn. `licht` kolommen en een dwarsregel op `dwars` van de hoogte. */
export function muurmet(k: Bouwer, w: number, y0: number, y1: number, gaten: (Gat & { licht?: number; dwars?: number })[], stof: Muur, { hout = WIT, diep = 0.24, glas = true, dorpel = null as Kleur | null } = {}) { wand(k, 0, w, y0, y1, gaten.map(g => ({ ...g, kruis: false })), stof, diep, { glas }); for (const g of gaten) { if (g.dicht || g.galm) continue; kozijn(k, g, -diep + 0.02, hout, g.licht ?? 2, g.dwars === 0 ? [] : [-(g.dwars ?? 0.66)], 0.08); if (dorpel) k.verf(dorpel, MAT.steen).blok(g.x - g.b / 2 - 0.08, g.onder - 0.1, 0, g.x + g.b / 2 + 0.08, g.onder, 0.1, 'a'); } }
/** Deur in een kozijn, met een bovenlicht en een stoepje. */
export function deur(k: Bouwer, x: number, b: number, h: number, kleur: Kleur, { hout = WIT, licht = 0.45, stoep = 0.16, panelen = 2, dubbel = false, y = 0 } = {}) {
  const l = x - b / 2, r = x + b / 2, t = y + stoep, d = t + h; k.verf([150, 148, 142], MAT.steen); if (stoep) k.blok(l - 0.25, y, 0, r + 0.25, t, 0.55, 'ao'); k.verf(hout).blok(l - 0.1, t, 0, l, d + licht + 0.1, 0.1, 'ao').blok(r, t, 0, r + 0.1, d + licht + 0.1, 0.1, 'ao').blok(l, d + licht, 0, r, d + licht + 0.1, 0.1, 'alr'); if (licht) { k.blok(l, d - 0.03, 0, r, d + 0.05, 0.09, 'alr').verf(GLAS, MAT.ruit).vlak([l, d + 0.05, 0.03], [r, d + 0.05, 0.03], [r, d + licht, 0.03], [l, d + licht, 0.03]); }
  k.verf(kleur).vlak([l, t, 0.04], [r, t, 0.04], [r, d, 0.04], [l, d, 0.04]); const n = dubbel ? 2 : 1, br = b / n; for (let i = 0; i < n; i++) for (let j = 0; j < panelen; j++) { const a = l + i * br + 0.13, e = l + (i + 1) * br - 0.13, q = t + 0.18 + (j * (h - 0.3)) / panelen, s = q + (h - 0.3) / panelen - 0.16; k.verf([kleur[0] * 0.8, kleur[1] * 0.8, kleur[2] * 0.8]).vlak([a, q, 0.052], [e, q, 0.052], [e, s, 0.052], [a, s, 0.052]); }
  if (dubbel) k.verf([kleur[0] * 0.6, kleur[1] * 0.6, kleur[2] * 0.6]).vlak([x - 0.02, t, 0.056], [x + 0.02, t, 0.056], [x + 0.02, d, 0.056], [x - 0.02, d, 0.056]); k.verf([206, 176, 96], MAT.glans).blok(dubbel ? x + 0.05 : r - 0.16, t + h * 0.46, 0.05, dubbel ? x + 0.1 : r - 0.1, t + h * 0.46 + 0.16, 0.12, 'a');
}
/** Dakkapel: een kastje met ramen in het stelsel van een muur; `diep` is hoe ver het dak in loopt. */
export function kapel(k: Bouwer, vak: Vak, kant: 'voor' | 'achter' | 'links' | 'rechts', midden: number, v: number, y0: number, b: number, h: number, diep: number, { wang = CREME, hout = WIT as Kleur, kol = 3, rij = 1, dak = [120, 124, 126] as Kleur, over = 0.18, punt = 0, lijst = null as Kleur | null } = {}) {
  const e = b / 2; if (kant === 'voor') vak.muur(k, midden - e, v, midden + e, v); else if (kant === 'achter') vak.muur(k, midden + e, v, midden - e, v); else if (kant === 'rechts') vak.muur(k, v, midden + e, v, midden - e); else vak.muur(k, v, midden - e, v, midden + e);
  k.verf(wang).blok(0, y0, -diep, b, y0 + h, 0, 'aob'); raam(k, 0.16, y0 + 0.16, b - 0.16, y0 + h - 0.14, hout, kol, rij);
  if (!punt) k.verf(lijst ?? hout).blok(-over, y0 + h, -diep, b + over, y0 + h + 0.2, over + 0.12, 'a').verf(dak, MAT.lei).vlak([-over, y0 + h + 0.205, over + 0.12], [b + over, y0 + h + 0.205, over + 0.12], [b + over, y0 + h + 0.205, -diep], [-over, y0 + h + 0.205, -diep]);
  else { const t = y0 + h, z1 = over + 0.1; k.verf(wang).drie([0, t, 0], [b, t, 0], [e, t + punt, 0]).verf(dak, PAN); naar(k, [-9, t + 9, 0], [-over, t - 0.06, z1], [e, t + punt + 0.06, z1], [e, t + punt + 0.06, -diep], [-over, t - 0.06, -diep]); naar(k, [b + 9, t + 9, 0], [b + over, t - 0.06, z1], [e, t + punt + 0.06, z1], [e, t + punt + 0.06, -diep], [b + over, t - 0.06, -diep]); k.verf(hout).staaf([-over, t - 0.1, z1], [e, t + punt, z1], 0.08, 4).staaf([e, t + punt, z1], [b + over, t - 0.1, z1], 0.08, 4); }
  vak.zet(k);
}
/** Gemetselde schoorsteen met een rand en potten. */
export function pijpkop(k: Bouwer, u: number, v: number, b: number, d: number, y0: number, y1: number, steen: Kleur = [128, 84, 66], potten = 2) { k.verf(steen, MAT.baksteen).blok(u - b / 2, y0, v - d / 2, u + b / 2, y1, v + d / 2, 'ob').verf([170, 164, 150], MAT.steen).blok(u - b / 2 - 0.06, y1 - 0.02, v - d / 2 - 0.06, u + b / 2 + 0.06, y1 + 0.1, v + d / 2 + 0.06); for (let i = 0; i < potten; i++) { const p = u + (potten > 1 ? (i / (potten - 1) - 0.5) * (b - 0.4) : 0); k.verf([168, 92, 62], MAT.steen).ring(p, v, 0.12, 0.1, y1 + 0.1, y1 + 0.5, 7).verf([26, 24, 24]).schijf(p, y1 + 0.49, v, 0.08, 7); } }
/** Plat dak met een grindvlak en een daktrim, in het stelsel van het vak. */
export function plat(k: Bouwer, u0: number, u1: number, v0: number, v1: number, y: number, { rand = [214, 212, 204] as Kleur, hoog = 0.22, uit = 0.1, grind = [126, 124, 118] as Kleur } = {}) { k.verf(grind, MAT.pleister).vlak([u0, y, v1], [u1, y, v1], [u1, y, v0], [u0, y, v0]).verf(rand).blok(u0 - uit, y - 0.08, v1 - 0.12, u1 + uit, y + hoog, v1 + uit).blok(u0 - uit, y - 0.08, v0 - uit, u1 + uit, y + hoog, v0 + 0.12).blok(u0 - uit, y - 0.08, v0 + 0.12, u0 + 0.12, y + hoog, v1 - 0.12, 'va').blok(u1 - 0.12, y - 0.08, v0 + 0.12, u1 + uit, y + hoog, v1 - 0.12, 'va'); }
/** Lage heg langs een lijn op de kaart. */
export const lijnstuk = (a: Punt, b: Punt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export { plak, type Lijn2 };

/** Een raam van een gemetseld gebouw: `n` lichten naast elkaar, en `top` is het deel van de hoogte dat boven de regel kleine ruitjes heeft. */
export interface Licht { x: number; b: number; y: number; t: number; n?: number; top?: number; latei?: number }
export interface LichtOp { hout?: Kleur; raamhout?: Kleur; ruit?: Kleur; vak?: [number, number]; diep?: number; dorpel?: Kleur | null; latei?: Kleur | null; gat?: Gat[]; glas?: boolean }
/** Een strook muur met zulke ramen: een licht kozijn, gekleurd raamhout, glas in lood erboven, een latei en een dorpel. */
export function lichten(k: Bouwer, los: Bouwer, w: number, y0: number, y1: number, L: Licht[], stof: Muur, { hout = WIT, raamhout = [36, 52, 43], ruit = [170, 158, 84], vak = [3, 2], diep = 0.2, dorpel = [150, 156, 162], latei = [196, 190, 178], gat = [], glas = true }: LichtOp = {}) {
  wand(k, 0, w, y0, y1, [...L.map((l): Gat => ({ x: l.x, b: l.b, onder: l.y, top: l.t, kruis: false })), ...gat], stof, diep, { glas });
  for (const { x, b, y, t, n = 1, top = 0.3, latei: hl = 0.22 } of L) {
    const l = x - b / 2, r = x + b / 2, z = -diep + 0.02, p = 0.075, Z = z + 0.09; k.verf(hout).blok(l, y, z, l + p, t, Z, 'aob').blok(r - p, y, z, r, t, Z, 'aob').blok(l + p, y, z, r - p, y + p, Z, 'aolr').blok(l + p, t - p, z, r - p, t, Z, 'alr');
    const m = (b - 2 * p + 0.09) / n, ruitje = (x0: number, y2: number, x1: number, y3: number, zz: number) => los.vlak([x0, y2, zz], [x1, y2, zz], [x1, y3, zz], [x0, y3, zz]);
    for (let i = 0; i < n; i++) {
      const a = l + p + i * m, e = a + m - 0.09, o = y + p, u = t - p, d = u - (u - o) * top, s = 0.055, zz = z + 0.045; if (i) { k.verf(hout); k.blok(a - 0.09, o, z, a, u, Z, 'aob'); }
      los.verf(raamhout); ruitje(a, o, a + s, u, zz); ruitje(e - s, o, e, u, zz); ruitje(a + s, o, e - s, o + s, zz); ruitje(a + s, u - s, e - s, u, zz); if (!top) continue; ruitje(a, d - 0.05, e, d + 0.03, zz + 0.02);
      los.verf(ruit, MAT.glans); ruitje(a + s, d + 0.03, e - s, u - s, z + 0.015); los.verf(raamhout); for (let j = 1; j < vak[0]; j++) { const q = a + s + ((e - a - 2 * s) * j) / vak[0]; ruitje(q - 0.014, d + 0.03, q + 0.014, u - s, z + 0.03); } for (let j = 1; j < vak[1]; j++) { const q = d + 0.03 + ((u - s - d - 0.03) * j) / vak[1]; ruitje(a + s, q - 0.014, e - s, q + 0.014, z + 0.03); }
    }
    if (dorpel) k.verf(dorpel, MAT.steen).blok(l - 0.1, y - 0.12, -0.02, r + 0.1, y, 0.11, 'a');
    if (latei && hl) { los.verf(latei, MAT.pleister).blok(l - 0.17, t + 0.02, 0, r + 0.17, t + 0.02 + hl, 0.035, 'a').verf([latei[0] * 0.72, latei[1] * 0.72, latei[2] * 0.72]); const h = b / 2 + 0.05, c = t + 0.05; los.vlak([x - h, c, 0.04], [x - h, c - 0.03, 0.04], [x, c + hl * 0.62, 0.04], [x, c + hl * 0.62 + 0.03, 0.04]).vlak([x, c + hl * 0.62 + 0.03, 0.04], [x, c + hl * 0.62, 0.04], [x + h, c - 0.03, 0.04], [x + h, c, 0.04]); }
  }
}
/** Een dakgoot met klossen langs een muur: lokaal van `x0` tot `x1`, `uit` meter breed. */
export function klosgoot(k: Bouwer, x0: number, x1: number, y: number, uit = 0.7, { kleur = WIT, h = 0.24, stap = 0.9, klos = 0.26, los = k as Bouwer } = {}) { k.verf(kleur).blok(x0, y, -0.1, x1, y + h, uit, 'a'); const n = Math.max(1, Math.round((x1 - x0) / stap)); los.verf(kleur); for (let i = 0; i <= n; i++) { const x = x0 + 0.12 + ((x1 - x0 - 0.24) * i) / n; los.vlak([x - 0.05, y, 0], [x - 0.05, y - klos, 0], [x - 0.05, y - 0.05, uit * 0.82], [x - 0.05, y, uit * 0.82]).vlak([x + 0.05, y - klos, 0], [x + 0.05, y, 0], [x + 0.05, y, uit * 0.82], [x + 0.05, y - 0.05, uit * 0.82]).vlak([x - 0.05, y - klos, 0], [x + 0.05, y - klos, 0], [x + 0.05, y - 0.05, uit * 0.82], [x - 0.05, y - 0.05, uit * 0.82]).vlak([x - 0.05, y - 0.05, uit * 0.82], [x + 0.05, y - 0.05, uit * 0.82], [x + 0.05, y, uit * 0.82], [x - 0.05, y, uit * 0.82]); } }
/** Regenpijp langs een muur. */
export function buis(k: Bouwer, x: number, y0: number, y1: number, kleur: Kleur = [40, 46, 44], z = 0.1) { k.verf(kleur).staaf([x, y0, z], [x, y1, z], 0.055, 5); }
/** Tegels op een plein, in een rij van tinten door elkaar; alleen om te zien. */
export function tegels(los: Bouwer, vak: Vak, u0: number, u1: number, v0: number, v1: number, maat: [number, number], tint: Kleur[], mat = MAT.steen as number, y = 0.028) { const was = los.zweeft; los.zweeft = true; vak.zet(los); const nu = Math.max(1, Math.round((u1 - u0) / maat[0])), nv = Math.max(1, Math.round((v1 - v0) / maat[1])), du = (u1 - u0) / nu, dv = (v1 - v0) / nv; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const s = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1; los.verf(tint[Math.floor(s * tint.length)], mat).vlak([u0 + i * du, y, v0 + (j + 1) * dv], [u0 + (i + 1) * du, y, v0 + (j + 1) * dv], [u0 + (i + 1) * du, y, v0 + j * dv], [u0 + i * du, y, v0 + j * dv]); } los.zweeft = was; }
export interface SchildOp { over?: number; kleur?: Kleur; mat?: number; rand?: Kleur; h?: number; nokvorst?: Kleur }
/** Schilddak op een rechthoek. De kop ligt per kant een stuk naar binnen (links, rechts, voor, achter); een kant met 0 loopt tegen een ander dak en krijgt geen vlak en geen goot. Komen twee kanten samen, dan is de kop een nok, anders een plat vlak. */
export function schilddak(k: Bouwer, vak: Vak, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, [l, r, v, a]: [number, number, number, number], { over = 0.6, kleur = PANGRIJS, mat = PAN, rand = CREME, h = 0.26, nokvorst }: SchildOp = {}) {
  vak.zet(k); const U0 = u0 - (l ? over : 0), U1 = u1 + (r ? over : 0), V0 = v0 - (a ? over : 0), V1 = v1 + (v ? over : 0), T0 = u0 + l, T1 = Math.max(T0, u1 - r), S0 = v0 + a, S1 = Math.max(S0, v1 - v), top = [[T0, y1, S0], [T1, y1, S0], [T1, y1, S1], [T0, y1, S1]] as P[], voet = [[U0, y0, V0], [U1, y0, V0], [U1, y0, V1], [U0, y0, V1]] as P[], oog: P = [(T0 + T1) / 2, y1 + 60, (S0 + S1) / 2];
  const aan = [a > 0, r > 0, v > 0, l > 0]; k.verf(kleur, mat); for (let i = 0; i < 4; i++) { if (!aan[i]) continue; const j = (i + 1) % 4, p = [voet[i], voet[j], top[j], top[i]], q = p.filter((x, m) => m === 0 || Math.hypot(x[0] - p[m - 1][0], x[1] - p[m - 1][1], x[2] - p[m - 1][2]) > 0.02); naar(k, oog, ...q); }
  if ((T1 - T0) * (S1 - S0) > 0.1) { k.verf([104, 102, 100], MAT.pleister); naar(k, oog, ...top); }
  k.verf([rand[0] * 0.8, rand[1] * 0.79, rand[2] * 0.77]); naar(k, [oog[0], y0 - 60, oog[2]], [U0, y0 - h, V0], [U1, y0 - h, V0], [U1, y0 - h, V1], [U0, y0 - h, V1]); k.verf(rand); /* de onderkant ligt in de schaduw */ const d = 0.05, H = y0 + 0.05; if (aan[0]) k.blok(U0, y0 - h, V0 - d, U1, H, V0 + 0.1, 'v'); if (aan[2]) k.blok(U0, y0 - h, V1 - 0.1, U1, H, V1 + d, 'a'); if (aan[1]) k.blok(U1 - 0.1, y0 - h, V0, U1 + d, H, V1, 'l'); if (aan[3]) k.blok(U0 - d, y0 - h, V0, U0 + 0.1, H, V1, 'r');
  k.verf(nokvorst ?? [kleur[0] * 0.84, kleur[1] * 0.84, kleur[2] * 0.86], MAT.steen); for (let i = 0; i < 4; i++) { const j = (i + 3) % 4; if (aan[i] && aan[j]) k.staaf(voet[i], top[i], 0.1, 4); const m = (i + 1) % 4; if (aan[i] && Math.hypot(top[i][0] - top[m][0], top[i][2] - top[m][2]) > 0.3) k.staaf(top[i], top[m], 0.12, 5); }
}
/** Uitvalscherm: een doek dat schuin voor een raam hangt, met een valletje en twee armen. */
export function scherm(k: Bouwer, x0: number, x1: number, top: number, onder: number, uit: number, kleur: Kleur, val = 0.12) { k.verf(kleur, MAT.doek).vlak([x0, top, 0.06], [x1, top, 0.06], [x1, onder, uit], [x0, onder, uit]).vlak([x0, onder, uit], [x1, onder, uit], [x1, top, 0.06], [x0, top, 0.06]).verf(kleur).blok(x0, onder - val, uit - 0.02, x1, onder, uit + 0.02).verf([206, 210, 208]); for (const x of [x0 + 0.05, x1 - 0.05]) k.staaf([x, onder - 0.2, 0.04], [x, onder - 0.04, uit - 0.02], 0.022, 4); }
/** Een dak met overal dezelfde doorsnede dat langs v loopt, zoals een zadeldak of een mansardekap. `profiel` gaat van links naar rechts over het dak heen, met windveren aan beide koppen. */
export function doorloop(k: Bouwer, vak: Vak, profiel: Lijn2, v0: number, v1: number, { kleur = PANGRIJS, mat = PAN as number, rand = WIT as Kleur, uit = 0.28, dik = 0.15, veer = 0.1 } = {}) {
  vak.zet(k); for (let i = 0; i < profiel.length - 1; i++) { const a = profiel[i], b = profiel[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]) * 50, ny = (b[0] - a[0]) * 50, m = (v0 + v1) / 2; k.verf(kleur, mat); naar(k, [mx + nx, my + ny, m], [a[0], a[1] + dik, v0 - uit], [b[0], b[1] + dik, v0 - uit], [b[0], b[1] + dik, v1 + uit], [a[0], a[1] + dik, v1 + uit]); k.verf(rand); naar(k, [mx - nx, my - ny, m], [a[0], a[1] + 0.02, v1 - 0.05], [b[0], b[1] + 0.02, v1 - 0.05], [b[0], b[1] + 0.02, v1 + uit], [a[0], a[1] + 0.02, v1 + uit]); for (const v of [v0 - uit, v1 + uit]) k.staaf([a[0], a[1] + dik * 0.5, v], [b[0], b[1] + dik * 0.5, v], veer, 4); if (i && Math.abs(a[1] - Math.max(...profiel.map(p => p[1]))) < 0.01) k.verf([kleur[0] * 0.84, kleur[1] * 0.84, kleur[2] * 0.86], MAT.steen).staaf([a[0], a[1] + dik, v0 - uit], [a[0], a[1] + dik, v1 + uit], 0.11, 5); }
}
/** De kopgevel onder zo'n dak: het vlak tussen `y0` en het profiel, in het stelsel van het vak, naar de kijker toe (`om` draait hem naar achteren). */
export function kopgevel(k: Bouwer, vak: Vak, profiel: Lijn2, v: number, y0: number, stof: Muur, om = false) { vak.zet(k); k.verf(...stof); const a = profiel[0][0], b = profiel[profiel.length - 1][0], m = (a + b) / 2, L: P[] = [[a, y0, v], [b, y0, v], ...profiel.slice().reverse().map(([x, y]): P => [x, y + 0.03, v])]; for (let i = 1; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length]; naar(k, [m, y0, v + (om ? -60 : 60)], [m, y0, v], p, q); } }
/** Een hek van losse latten tussen twee punten in het stelsel waar de bouwer in staat, met palen en twee liggers. */
export function lattenhek(k: Bouwer, a: [number, number], b: [number, number], h: number, { kleur = WIT, stap = 0.17, breed = 0.075, paal = 2.2, punt = 0.06, bol = 0 } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, n = Math.max(1, Math.round(l / stap)), q = (t: number, y: number, d = 0): P => [a[0] + dx * t - dz * d, y, a[1] + dz * t + dx * d], ver = (s: number): P => [a[0] + dx * l * 0.5 - dz * s * 60, h / 2, a[1] + dz * l * 0.5 + dx * s * 60]; k.verf(kleur);
  for (let i = 0; i <= n; i++) { const t = (l * i) / n, H = h + bol * Math.sin((i / n) * Math.PI); for (const s of [1, -1]) naar(k, ver(s), q(t - breed / 2, 0.1, 0.02 * s), q(t + breed / 2, 0.1, 0.02 * s), q(t + breed / 2, H - punt, 0.02 * s), q(t, H, 0.02 * s), q(t - breed / 2, H - punt, 0.02 * s)); }
  for (const y of [0.28, h * 0.76]) k.staaf(q(0, y), q(l, y), 0.035, 4); const m = Math.max(1, Math.round(l / paal)); for (let i = 0; i <= m; i++) k.staaf(q((l * i) / m, 0), q((l * i) / m, h + 0.05), 0.06, 4);
}
/** Rollaag: stenen op hun kant, elk net iets anders van kleur. */
export function rol(los: Bouwer, x0: number, x1: number, y0: number, y1: number, z: number, tint: Kleur = [104, 71, 60]) {
  los.verf([148, 138, 126], MAT.pleister).vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); const n = Math.max(1, Math.round((x1 - x0) / 0.076)), b = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const a = x0 + i * b, t = 0.8 + 0.36 * Math.abs(Math.sin(i * 7.3 + x0 * 3.1)); los.verf([tint[0] * t, tint[1] * t, tint[2] * t], MAT.pleister).vlak([a + 0.007, y0 + 0.008, z + 0.006], [a + b - 0.007, y0 + 0.008, z + 0.006], [a + b - 0.007, y1, z + 0.006], [a + 0.007, y1, z + 0.006]); }
}
/** Houten delen: donkere naden op een wit vlak, liggend of staand. */
export const naden = (los: Bouwer, x0: number, x1: number, y0: number, y1: number, z: number, stap: number, kleur: Kleur, staand = false) => { los.verf(kleur); if (staand) for (let x = x0 + stap; x < x1 - 0.03; x += stap) los.vlak([x - 0.006, y0, z], [x + 0.006, y0, z], [x + 0.006, y1, z], [x - 0.006, y1, z]); else for (let y = y0 + stap; y < y1 - 0.03; y += stap) los.vlak([x0, y - 0.007, z], [x1, y - 0.007, z], [x1, y + 0.007, z], [x0, y + 0.007, z]); };
export const IJZER: Kleur = [40, 54, 52];
/** IJzeren spijlenhek met puntjes. De hoogte mag onderweg oplopen, zoals bij de openstaande poort. */
export function spijlen(k: Bouwer, los: Bouwer, a: [number, number], b: [number, number], h0: number, h1 = h0, paal = 1.9, kleur: Kleur = IJZER) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (t: number, y: number): P => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t], top = (t: number) => h0 + (h1 - h0) * t * t, n = Math.round(l / 0.135), m = Math.max(1, Math.round(l / paal)); k.verf(kleur, MAT.glans).staaf(p(0, 0.14), p(1, 0.14), 0.016, 4); for (let i = 0; i < 6; i++) k.staaf(p(i / 6, top(i / 6) - 0.09), p((i + 1) / 6, top((i + 1) / 6) - 0.09), 0.016, 4);
  for (let i = 0; i <= m; i++) k.staaf(p(i / m, 0), p(i / m, top(i / m) + 0.02), 0.026, 4); los.verf(kleur, MAT.glans); for (let i = 1; i < n; i++) los.staaf(p(i / n, 0.1), p(i / n, top(i / n) + 0.03), 0.009, 3);
}
/** Een vlakke plaat met een eigen omtrek, zoals een luifel. De omtrek loopt van links naar rechts om de voorkant heen, in het stelsel waar de bouwer in staat; de achterkant blijft open. */
export function plaat(k: Bouwer, rand: Lijn2, y0: number, y1: number, boven = true, onder = true, onderkleur?: Kleur) {
  const m: Punt = [rand.reduce((s, p) => s + p[0], 0) / rand.length, rand.reduce((s, p) => s + p[1], 0) / rand.length]; for (let i = 0; i < rand.length - 1; i++) { const a = rand[i], b = rand[i + 1]; k.vlak([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); }
  for (const [y, aan, oog] of [[y1, boven, 90], [y0, onder, -90]] as const) if (aan) for (let i = 0; i < rand.length; i++) { if (oog < 0 && onderkleur && !i) k.verf(onderkleur); const a = rand[i], b = rand[(i + 1) % rand.length]; naar(k, [m[0], oog, m[1]], [m[0], y, m[1]], [a[0], y, a[1]], [b[0], y, b[1]]); }
}
