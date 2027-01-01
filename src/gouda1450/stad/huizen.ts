// De huizen van 1450, twaalf jaar na de grote brand. Waar ze staan en hoe breed ze zijn komt van de percelen; één laag met een zolder, de punt van hout en iets naar voren, en platte rode tegels waar de stad subsidie op gaf.
// Hoe elke gevel eruitzag weet niemand: dat zijn tien soorten naar huizen die er elders uit die tijd nog staan (eigen keuze, src/gouda1450/spel/feiten.ts).
import { MAT, type Kleur } from '../../stad/bouwer';
import { naastBaan } from '../baanlijn';
import { DAK, dobbel, DONKER, EIK, H, HOUT, IJZER, LEEM, nrVan, RIET, STEEN, Timmer, tint, WIT, ZIE, type Gat, type Werk } from './hout';

/** 0 staande planken, 1 planken met een punt die naar voren springt, 2 vakwerk met leem, 3 vakwerk met steen, 4 steen onder en hout boven, 5 liggende planken, 6 leem onder en hout boven, 7 afgeknotte punt, 8 rieten dak, 9 breed pakhuis met hijsbalk. */
export type Soort = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export interface Huis { x: number; y: number; ux: number; uy: number; b: number; diep: number; erf: number; soort: Soort; goot: number; nok: number; zaad: number; af: number }
const Q = 40;
/** Leest de plekken en verdeelt brede percelen in twee of drie huizen onder een eigen dak. */
export function leesHuizen(a: Int16Array, bezet: (x: number, y: number) => boolean = () => false): Huis[] {
  const uit: Huis[] = [];
  for (let i = 0; i < a.length; i += 5) {
    const x = a[i] / Q, y = a[i + 1] / Q, h = a[i + 2] / 10000, b = a[i + 3] / Q, l = a[i + 4] / Q, ux = Math.cos(h), uy = Math.sin(h), r = dobbel(i + 11); if (r() < 0.05) continue; // hier en daar is een plek na de brand van 1447 nog leeg
    const af = naastBaan(x, y), haven = y < -140 && x > 20, breed = Math.max(3.2, b - 0.2), n = breed > 8.4 ? Math.round(breed / 5.8) : 1, b1 = breed / n;
    for (let k = 0; k < n; k++) {
      const o = (k - (n - 1) / 2) * b1, X = x - uy * o, Y = y + ux * o; if (bezet(X, Y) || bezet(X + ux * 6, Y + uy * 6)) continue;
      const w = r(), groot = b1 > 5.6 && haven; let soort: Soort = w < 0.15 ? 0 : w < 0.32 ? 1 : w < 0.44 ? 2 : w < 0.52 ? 3 : w < 0.68 ? 4 : w < 0.78 ? 5 : w < 0.87 ? 6 : w < 0.95 ? 7 : 8; if (groot && r() < 0.5) soort = 9; if (soort === 8 && af < 25) soort = 6; // langs de drukke straten was riet verboden
      const goot = (soort === 9 ? 5.2 : 4.4) + r() * 0.6, bb = b1 - 0.55; uit.push({ x: X, y: Y, ux, uy, b: bb, diep: Math.max(5, Math.min(l - 0.6, 9 + r() * 5)), erf: l, soort, goot, nok: goot + Math.min((bb / 2) * (1.2 + 0.22 * r()), 5.2), zaad: i * 8 + k, af });
    }
  }
  return uit;
}

const VERFD: Kleur[] = [[96, 74, 56], [120, 58, 44], [72, 86, 72], [84, 92, 100], [132, 104, 74]];
/** Een deur, toonbank of raam in de onderpui. */
export type Opening = Gat & { wat: 'deur' | 'winkel' | 'kruis' | 'luik' | 'gat' };
/** Eén huis. Wie er vlak langs vliegt ziet echte openingen; verderop zijn het dezelfde vormen met minder werk. Geeft terug waar de openingen zitten. */
export function bouwHuis(w: Werk, h: Huis): Opening[] {
  const { vast: t, vorm } = w, r = dobbel(h.zaad), B = h.b / 2, { goot: e, nok: n, diep: L, soort } = h, dicht = h.af < 34 ? 2 : h.af < 75 ? 1 : 0, wolf = soort === 7 ? (n - e) * 0.42 : 0;
  const hout = tint(HOUT[Math.floor(r() * HOUT.length)], 0.9 + 0.2 * r()), balkhout = tint(EIK, 0.8 + 0.4 * r()), steen = tint(STEEN[Math.floor(r() * STEEN.length)], 0.92 + 0.14 * r()), leem = LEEM[Math.floor(r() * LEEM.length)], riet = soort === 8, dak = riet ? tint(RIET, 0.8 + 0.3 * r()) : tint(DAK[Math.floor(r() * DAK.length)], 0.92 + 0.16 * r()), dakstof = riet ? H.riet : H.tegel, verfje = VERFD[Math.floor(r() * VERFD.length)];
  const zijde: [Kleur, number] = soort === 2 || soort === 6 ? [leem, H.leem] : soort === 0 || soort === 5 || soort === 8 ? [hout, H.lig] : [steen, MAT.baksteen];
  // het grove blok voor botsingen, schaduw en spiegeling
  vorm.voor(h.x, h.y, 0, h.ux, h.uy); vorm.nr = nrVan(soort === 4 || soort === 3 ? ZIE.steen : soort === 2 || soort === 6 ? ZIE.leem : HOUT.indexOf(hout) % 4 === 2 ? ZIE.donker : ZIE.hout);
  vorm.blok(-B, 0, -L, B, e, 0, 'bo').punt(B, e, n, 0, wolf).punt(B, e, n, -L, 0, true).zadel(B, L, e, n, { wolf, dik: 0 });

  t.voor(h.x, h.y, 0, h.ux, h.uy);
  // zijmuren en achterkant
  const z0 = -0.02; t.verf(...zijde).vlak([B, 0, z0], [B, 0, -L], [B, e, -L], [B, e, z0]).vlak([-B, 0, -L], [-B, 0, z0], [-B, e, z0], [-B, e, -L]).vlak([B, 0, -L], [-B, 0, -L], [-B, e, -L], [B, e, -L]).verf(hout, H.plank).punt(B, e, n, -L, 0, true);
  if (dicht) { t.verf(tint(steen, 0.86), MAT.baksteen).blok(-B - 0.06, 0, -L - 0.06, B + 0.06, 0.38, 0.05, 'ob'); if (zijde[1] === H.leem || (zijde[1] === MAT.baksteen && soort === 3)) { t.verf(balkhout, H.balk); const m = Math.round(L / 2.1); for (const s of [-1, 1]) for (let i = 0; i <= m; i++) { const z = -0.1 - (i / m) * (L - 0.2); t.blok(s * B - 0.05, 0.38, z - 0.09, s * B + 0.05, e, z + 0.09, 'obav'); if (i < m && i % 2 === 0) t.verf(balkhout, H.ligger).blok(s * B - 0.04, 2.3, z - L / m, s * B + 0.045, 2.46, z, 'av').verf(balkhout, H.balk); } } }
  // het dak
  t.verf(dak, dakstof).zadel(B, L, e, n, { wolf, dik: riet ? 0.3 : 0.07, voor: dicht ? 0.36 : 0.25 });
  if (dicht && !riet) { t.verf(tint(dak, 0.86), H.tegel); const a = -L - 0.1, v = 0.34 - (wolf ? wolf * 0.75 : 0); t.vlak([0.17, n - 0.1, v], [0.17, n - 0.1, a], [0.05, n + 0.07, a], [0.05, n + 0.07, v]).vlak([0.05, n + 0.07, v], [0.05, n + 0.07, a], [-0.05, n + 0.07, a], [-0.05, n + 0.07, v]).vlak([-0.05, n + 0.07, v], [-0.05, n + 0.07, a], [-0.17, n - 0.1, a], [-0.17, n - 0.1, v]).vlak([-0.17, n - 0.1, v], [0.17, n - 0.1, v], [0.05, n + 0.07, v], [-0.05, n + 0.07, v]); }
  if (riet) t.verf([116, 112, 72], H.riet).blok(-0.32, n - 0.24, -L - 0.12, 0.32, n + 0.14, 0.28, 'o');
  // schoorsteen: lang niet elk huis had er een, de rest liet de rook door een gat in het dak
  if (r() < (soort === 9 ? 0.25 : 0.46)) {
    const cx = (r() < 0.5 ? -1 : 1) * (0.25 + 0.35 * r()) * B, cz = -L * (0.3 + 0.4 * r()), top = n + 0.7 + 0.5 * r(), k = 0.36; t.verf(tint(steen, 0.9), MAT.baksteen).blok(cx - k, e + 0.4, cz - k, cx + k, top, cz + k, 'ob').verf(DONKER, 0).vlak([cx - k, top - 0.05, cz + k], [cx + k, top - 0.05, cz + k], [cx + k, top - 0.05, cz - k], [cx - k, top - 0.05, cz - k]);
    if (dicht) t.verf(tint(steen, 0.8), MAT.baksteen).blok(cx - k - 0.07, top - 0.34, cz - k - 0.07, cx + k + 0.07, top - 0.2, cz + k + 0.07); vorm.blok(cx - k, n - 1, cz - k, cx + k, top, cz + k, 'o');
    if (r() < 0.62) { const c = Math.cos(Math.atan2(-h.ux, h.uy)), s = Math.sin(Math.atan2(-h.ux, h.uy)); w.rook.push([h.x + c * cx + s * cz, top + 0.1, h.y - (-s * cx + c * cz), 1.05 + 0.85 * r()]); }
  } else if (dicht && !riet) { t.verf(DONKER, 0).blok(-0.3, n - 0.05, -L * 0.45, 0.3, n + 0.18, -L * 0.45 + 0.5, 'o').verf(dak, H.tegel).vlak([0.5, n + 0.1, -L * 0.45 + 0.6], [0.5, n + 0.1, -L * 0.45 - 0.1], [0, n + 0.46, -L * 0.45 - 0.1], [0, n + 0.46, -L * 0.45 + 0.6]).vlak([-0.5, n + 0.1, -L * 0.45 - 0.1], [-0.5, n + 0.1, -L * 0.45 + 0.6], [0, n + 0.46, -L * 0.45 + 0.6], [0, n + 0.46, -L * 0.45 - 0.1]); }

  // ---- de voorgevel
  const steenOnder = soort === 4, vak = soort === 2 || soort === 3, onder: [Kleur, number] = steenOnder ? [steen, MAT.baksteen] : soort === 2 || soort === 6 ? [leem, H.leem] : soort === 3 ? [steen, MAT.baksteen] : soort === 5 ? [hout, H.lig] : [hout, H.plank], boven: [Kleur, number] = soort === 5 ? [tint(hout, 0.94), H.lig] : [tint(hout, soort === 4 || soort === 6 ? 1 : 0.92), H.plank];
  const spring = soort === 1 || soort === 9 ? 0.42 : soort === 4 || soort === 6 ? 0.22 : 0.06, el = soort === 1 || soort === 9 ? 2.9 : e; // tot hier is het de onderpui
  const winkel = soort !== 8 && r() < (h.af < 34 ? 0.66 : 0.4), dl = r() < 0.5 ? -1 : 1, db = soort === 9 ? 1.0 : 0.5, dx = dl * (B - db - 0.34), gaten: Opening[] = [{ x0: dx - db, x1: dx + db, y0: 0.12, y1: soort === 9 ? 2.45 : 2.05, wat: 'deur' }];
  const ruimte = h.b - db * 2 - 0.9, mx = -dl * (h.b - (h.b - ruimte) - 0.2 > 0 ? (B - ruimte / 2 - 0.22) : 0); if (ruimte > 1) { const wb = Math.min(ruimte, winkel ? 2.3 : 1.25) / 2, rijk = !winkel && r() < 0.35; if (winkel) gaten.push({ x0: mx - wb, x1: mx + wb, y0: 0.92, y1: 2.05, wat: 'winkel' }); else gaten.push({ x0: mx - (rijk ? Math.min(0.72, wb) : Math.min(0.48, wb)), x1: mx + (rijk ? Math.min(0.72, wb) : Math.min(0.48, wb)), y0: rijk ? 0.85 : 1.05, y1: rijk ? 2.35 : 1.95, wat: rijk ? 'kruis' : 'luik' }); }
  if (!dicht) { // veraf: een vlak met donkere plekken
    t.verf(...onder).vlak([-B, 0, 0], [B, 0, 0], [B, e, 0], [-B, e, 0]).verf(...boven).punt(B, e, n, 0.04, wolf).verf(DONKER, 0); for (const g of gaten) t.vlak([g.x0, g.y0, 0.05], [g.x1, g.y0, 0.05], [g.x1, g.y1, 0.05], [g.x0, g.y1, 0.05]); t.vlak([-0.4, e + 0.5, 0.08], [0.4, e + 0.5, 0.08], [0.4, e + 1.4, 0.08], [-0.4, e + 1.4, 0.08]);
    return gaten;
  }
  t.verf(...onder).wand(-B, B, 0, el, 0, gaten, 0.2);
  for (const g of gaten) vulGat(t, g, r, hout, verfje, balkhout, dicht === 2);
  if (spring > 0.1) { t.verf(tint(balkhout, 0.9), H.kijk).vlak([-B, el, 0], [-B, el, spring], [B, el, spring], [B, el, 0]).verf(balkhout, H.balk); const m = Math.max(2, Math.round(h.b / 1.15)); for (let i = 0; i <= m; i++) { const x = -B + 0.12 + (i / m) * (h.b - 0.24); t.blok(x - 0.09, el - 0.2, -0.05, x + 0.09, el, spring + 0.1); if (dicht === 2 && spring > 0.3 && i % 2 === 0) t.balk([x, el - 0.85, 0.05], [x, el - 0.12, spring - 0.02], 0.12, 0.12, false); } t.verf(balkhout, H.ligger).blok(-B - 0.02, el - 0.02, spring - 0.06, B + 0.02, el + 0.2, spring + 0.06); }
  if (el < e) { // de verdieping die naar voren springt
    const ramen: (Gat & { wat: 'luik' | 'kruis' | 'gat' })[] = []; const m = h.b > 5 ? 2 : 1; for (let i = 0; i < m; i++) { const x = m === 1 ? 0 : (i ? 1 : -1) * B * 0.46; ramen.push({ x0: x - 0.42, x1: x + 0.42, y0: el + 0.55, y1: Math.min(e - 0.15, el + 1.5), wat: r() < 0.7 ? 'luik' : 'gat' }); }
    t.verf(...boven).wand(-B, B, el, e, spring, ramen, 0.16).vlak([B, el, spring], [B, el, 0], [B, e, 0], [B, e, spring]).vlak([-B, el, 0], [-B, el, spring], [-B, e, spring], [-B, e, 0]); t.even(0, 0, spring, 0, () => { for (const g of ramen) vulGat(t, g, r, hout, verfje, balkhout, dicht === 2); });
  }
  // de punt helt een klein beetje naar voren
  const vz = spring, hel = 0.1; t.verf(...boven); t.kantel(0, e, vz, hel / Math.max(1, n - e), () => t.punt(B, 0, n - e, 0, wolf)); const top = Math.min(1.05, (n - e) * 0.34), zl = e + (n - e) * 0.16;
  if (n - e > 1.8) { t.verf(balkhout, H.balk).blok(-0.52, zl - 0.08, vz, 0.52, zl + top + 0.08, vz + 0.1, 'o'); if (r() < 0.4) { t.verf(DONKER, 0).blok(-0.42, zl, vz + 0.02, 0.42, zl + top, vz + 0.11, 'o'); t.verf(tint(hout, 0.8), H.plank).even(-0.42, 0, vz + 0.1, -1.9, () => t.blok(0, zl, -0.03, 0.82, zl + top, 0.03)); } else t.verf(tint(verfje, 1.05), H.plank).blok(-0.42, zl, vz + 0.04, 0.42, zl + top, vz + 0.13, 'o'); if (n - e > 3) t.verf(DONKER, 0).blok(-0.11, n - 0.95 - wolf, vz + 0.08, 0.11, n - 0.68 - wolf, vz + 0.12, 'o'); }
  // windveren langs de schuine kanten
  const k = (n - e) / B, xe = B + 0.28, ye = e - k * 0.28, zv = 0.38, wx = wolf / k, wy = n - wolf; t.verf(tint(balkhout, 1.12), H.ligger); for (const s of [-1, 1]) t.balk([s * xe, ye - 0.04, zv], [s * wx, wy - 0.02, zv], 0.24, 0.05); if (!wolf && r() < 0.35) t.verf(balkhout, H.balk).blok(-0.06, n - 0.5, zv - 0.04, 0.06, n + 0.55, zv + 0.05);
  if (vak) { // stijlen, regels en schoren
    t.verf(balkhout, H.balk); const st = new Set([-B + 0.1, B - 0.1, ...gaten.flatMap(g => [g.x0 - 0.1, g.x1 + 0.1])]); for (const x of st) t.blok(x - 0.1, 0.38, 0, x + 0.1, el, 0.06, 'oba'); t.verf(balkhout, H.ligger).blok(-B, 2.42, 0, B, 2.6, 0.065, 'a').blok(-B, el - 0.2, 0, B, el, 0.08, 'a').blok(-B, 0.32, 0, B, 0.5, 0.07, 'a'); const m = Math.max(2, Math.round(h.b / 1.3)); t.verf(balkhout, H.balk); for (let i = 1; i < m; i++) t.blok(-B + (i / m) * h.b - 0.08, 2.6, 0, -B + (i / m) * h.b + 0.08, el - 0.2, 0.055, 'oba'); for (const s of [-1, 1]) t.balk([s * (B - 0.2), el - 0.25, 0.03], [s * (B - 0.2 - 0.85), 2.62, 0.03], 0.15, 0.05, false);
  } else if (!steenOnder) { t.verf(balkhout, H.balk); for (const s of [-1, 1]) t.blok(s * B - 0.1, 0.3, -0.06, s * B + 0.1, el, 0.07, 'ob'); if (soort === 0 || soort === 7) t.verf(balkhout, H.ligger).blok(-B, e - 0.16, 0, B, e + 0.04, 0.12, 'a'); }
  if (soort === 9 || (dicht === 2 && r() < 0.16)) { // hijsbalk met een touw en een haak
    const y = n - wolf - 0.35; t.verf(EIK, H.ligger).balk([0, y, -0.4], [0, y, 1.35], 0.18, 0.2).verf([120, 100, 72], 0).staaf([0, y - 0.1, 1.2], [0, y - 2.6, 1.2], 0.022, 4).verf(IJZER, 0).staaf([0, y - 2.6, 1.2], [0, y - 2.85, 1.2], 0.045, 4);
  }
  if (dicht < 2) return gaten;
  // ---- los spul aan en voor de gevel
  if (r() < 0.3) { const s = -dl, z = -0.7 - 1.2 * r(); t.verf([150, 124, 88], H.balk); for (const q of [0, 0.42]) t.balk([s * (B + 0.42), 0.05, z - q], [s * (B + 0.12), 3.3, z - q], 0.07, 0.05); for (let i = 0; i < 7; i++) t.balk([s * (B + 0.4 - i * 0.042), 0.45 + i * 0.43, z], [s * (B + 0.4 - i * 0.042), 0.45 + i * 0.43, z - 0.42], 0.05, 0.05, false); } // ladder met zeven sporten, verplicht tegen brand
  if (r() < 0.42) t.verf([92, 66, 46], 0).ring(dx - dl * (db + 0.24), 0.16, 0.1, 0.13, 1.9, 2.14, 7).verf(IJZER, 0).staaf([dx - dl * (db + 0.24), 2.14, 0.16], [dx - dl * (db + 0.24), 2.34, 0.03], 0.012, 4); // leren brandemmer
  const q = r(); if (q < 0.26) { t.verf(tint(HOUT[1], 1), H.balk); const m = 1 + Math.floor(r() * 3); for (let i = 0; i < m; i++) t.ton(dl * (B - 2.1 - i * 0.72), 0, 0.5 + 0.12 * r(), 0.32, 0.86); }
  else if (q < 0.42) { t.verf(HOUT[3], H.lig).blok(-dl * B * 0.6 - 0.8, 0.4, 0.2, -dl * B * 0.6 + 0.8, 0.46, 0.55).verf(EIK, H.balk); for (const s of [-0.65, 0.65]) t.blok(-dl * B * 0.6 + s - 0.05, 0, 0.24, -dl * B * 0.6 + s + 0.05, 0.4, 0.5); }
  else if (q < 0.55) for (let i = 0; i < 9; i++) t.verf(tint([150, 122, 88], 0.8 + 0.4 * r()), H.balk).balk([-dl * B * 0.75, 0.12 + Math.floor(i / 3) * 0.2, 0.14 + (i % 3) * 0.2], [-dl * B * 0.75 + 0.95, 0.12 + Math.floor(i / 3) * 0.2, 0.14 + (i % 3) * 0.2], 0.17, 0.17); // gekloofd hout
  if (winkel && r() < 0.62) uithang(t, dx + dl * -(db + 0.12), Math.min(el - 0.25, 2.75), r, verfje);
  return gaten;
}

/** Wat er in een opening zit. De plaatselijke voorkant is z = 0. */
function vulGat(t: Timmer, g: Gat & { wat: string }, r: () => number, hout: Kleur, verfje: Kleur, balk: Kleur, fijn: boolean) {
  const { x0, x1, y0, y1 } = g, b = x1 - x0, hg = y1 - y0, achter = (z: number, k: Kleur = DONKER) => t.verf(k, H.kijk).vlak([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  t.verf(balk, H.balk).blok(x0 - 0.12, y0 - 0.02, -0.04, x0, y1 + 0.02, 0.05, 'oba').blok(x1, y0 - 0.02, -0.04, x1 + 0.12, y1 + 0.02, 0.05, 'oba').verf(balk, H.ligger).blok(x0 - 0.18, y1, -0.04, x1 + 0.18, y1 + 0.15, 0.07, 'a');
  if (g.wat === 'deur') {
    const half = r() < 0.4, open = r() < 0.3; t.verf([150, 142, 128], MAT.steen).blok(x0 - 0.1, 0, -0.1, x1 + 0.1, 0.13, 0.34, 'oa'); achter(-0.2); const k = tint(verfje, 0.95 + 0.2 * r());
    const blad = (a: number, c: number, wijd: number) => t.even(x0, 0, -0.1, wijd, () => { t.verf(k, H.plank).blok(0, a, -0.025, b, c, 0.025); if (fijn) t.verf(IJZER, 0).blok(0.02, a + 0.16, 0.02, b * 0.62, a + 0.21, 0.04, 'a').blok(0.02, c - 0.24, 0.02, b * 0.62, c - 0.19, 0.04, 'a'); });
    if (half) { blad(y0, y0 + hg * 0.52, 0); blad(y0 + hg * 0.54, y1, 1.9); } else blad(y0, y1, open ? 1.3 : 0);
  } else if (g.wat === 'winkel') { // de luifel klapt omhoog en de toonbank omlaag; verder dan 1,25 meter mocht hij niet uitsteken
    achter(-0.55, [40, 31, 25]); t.verf(tint(hout, 0.7), H.plank).vlak([x0, y0, -0.2], [x0, y0, -0.55], [x0, y1, -0.55], [x0, y1, -0.2]).vlak([x1, y0, -0.55], [x1, y0, -0.2], [x1, y1, -0.2], [x1, y1, -0.55]);
    const d = 0.62 + 0.25 * r(); t.verf(tint(hout, 1.08), H.lig).blok(x0 - 0.05, y0 - 0.07, -0.02, x1 + 0.05, y0, d).verf(balk, H.balk); for (const x of [x0 + 0.12, x1 - 0.12]) t.balk([x, y0 - 0.75, 0.04], [x, y0 - 0.08, d - 0.1], 0.06, 0.06, false);
    const zak = 0.32 + 0.2 * r(); t.verf(tint(hout, 0.98), H.lig).vlak([x0 - 0.08, y1 + 0.02, 0.06], [x0 - 0.08, y1 + 0.02 - zak * 0.55, 1.0], [x1 + 0.08, y1 + 0.02 - zak * 0.55, 1.0], [x1 + 0.08, y1 + 0.02, 0.06]).vlak([x0 - 0.08, y1 + 0.08 - zak * 0.55, 1.02], [x1 + 0.08, y1 + 0.08 - zak * 0.55, 1.02], [x1 + 0.08, y1 + 0.08, 0.06], [x0 - 0.08, y1 + 0.08, 0.06]).vlak([x0 - 0.08, y1 + 0.02 - zak * 0.55, 1.01], [x1 + 0.08, y1 + 0.02 - zak * 0.55, 1.01], [x1 + 0.08, y1 + 0.08 - zak * 0.55, 1.01], [x0 - 0.08, y1 + 0.08 - zak * 0.55, 1.01]);
    t.verf(balk, H.balk); for (const x of [x0, x1]) t.balk([x, y0, d - 0.06], [x, y1 - zak * 0.5, 0.94], 0.045, 0.045, false); waar(t, x0 + 0.12, x1 - 0.12, y0, d - 0.12, r, fijn);
  } else if (g.wat === 'kruis') { // boven glas in lood, onder luiken
    achter(-0.18); const m = (x0 + x1) / 2, y = y0 + hg * 0.55; t.verf([150, 164, 150], MAT.ruit).vlak([x0, y, -0.12], [x1, y, -0.12], [x1, y1, -0.12], [x0, y1, -0.12]).verf(balk, H.balk).blok(m - 0.06, y0, -0.16, m + 0.06, y1, 0.02, 'ob').blok(x0, y - 0.06, -0.16, x1, y + 0.06, 0.02, 'lr');
    for (const s of [-1, 1]) t.even(s < 0 ? x0 : x1, 0, 0.03, s < 0 ? -2.7 - 0.2 * r() : 2.7 + 0.2 * r(), () => t.verf(verfje, H.plank).blok(s < 0 ? 0 : -b / 2, y0, -0.02, s < 0 ? b / 2 : 0, y - 0.05, 0.02));
  } else if (g.wat === 'luik') { achter(-0.16); const dichtte = r(); for (const s of [-1, 1]) { const open = dichtte < 0.45 ? 2.75 : dichtte < 0.7 && s > 0 ? 1.7 : 0; t.even(s < 0 ? x0 : x1, 0, 0.03, s < 0 ? -open : open, () => { t.verf(tint(verfje, 1.05), H.plank).blok(s < 0 ? 0 : -b / 2, y0, -0.02, s < 0 ? b / 2 : 0, y1, 0.02); if (fijn) t.verf(IJZER, 0).blok(s < 0 ? 0 : -b * 0.36, y0 + 0.14, 0.015, s < 0 ? b * 0.36 : 0, y0 + 0.18, 0.035, 'a'); }); } if (fijn) { t.verf(balk, H.balk); for (let i = 1; i < 4; i++) t.blok(x0 + (b * i) / 4 - 0.02, y0, -0.12, x0 + (b * i) / 4 + 0.02, y1, -0.08, 'ob'); } }
  else achter(-0.14);
}

/** Koopwaar op de plank: broden, kazen, rollen laken, potten, schoenen of touw. */
function waar(t: Timmer, x0: number, x1: number, y: number, d: number, r: () => number, fijn: boolean) {
  const soort = Math.floor(r() * 6), n = Math.max(2, Math.round((x1 - x0) / 0.36)), rij = fijn ? 2 : 1;
  for (let j = 0; j < rij; j++) for (let i = 0; i < n; i++) {
    if (r() < 0.14) continue; const x = x0 + ((i + 0.5) / n) * (x1 - x0), z = (0.16 + j * 0.3) * (d / 0.6), v = 0.85 + 0.3 * r();
    if (soort === 0) t.verf(tint([176, 118, 62], v), MAT.doek).romp([[y, 0.1, 0.09, z, x], [y + 0.07, 0.14, 0.12, z, x], [y + 0.14, 0.04, 0.04, z, x]], 7);
    else if (soort === 1) t.verf(tint([206, 164, 82], v), 0).ring(x, z, 0.13, 0.13, y, y + 0.11, 9).schijf(x, y + 0.11, z, 0.13, 9);
    else if (soort === 2) t.verf([[104, 60, 52], [66, 82, 106], [92, 100, 76], [186, 170, 140], [72, 60, 58]][Math.floor(r() * 5)] as unknown as Kleur, MAT.doek).even(x, y + 0.09, z, 0, () => t.balk([-0.13, 0, 0], [0.13, 0, 0], 0.17, 0.17));
    else if (soort === 3) t.verf(tint([150, 84, 56], v), 0).romp([[y, 0.06, 0.06, z, x], [y + 0.1, 0.11, 0.11, z, x], [y + 0.2, 0.06, 0.06, z, x], [y + 0.24, 0.075, 0.075, z, x]], 8);
    else if (soort === 4) t.verf(tint([84, 58, 40], v), 0).blok(x - 0.045, y, z - 0.12, x + 0.045, y + 0.06, z + 0.12, 'o').blok(x - 0.04, y, z - 0.12, x + 0.04, y + 0.13, z - 0.02, 'o');
    else t.verf(tint([178, 152, 104], v), MAT.doek).ring(x, z, 0.12, 0.13, y, y + 0.06, 9).ring(x, z, 0.13, 0.05, y + 0.06, y + 0.09, 9);
  }
}
/** Een uithangbord zonder letters: bijna niemand kon lezen. */
function uithang(t: Timmer, x: number, y: number, r: () => number, k: Kleur) {
  t.verf(IJZER, 0).staaf([x, y, 0], [x, y, 0.95], 0.02, 4).staaf([x, y - 0.4, 0.02], [x, y, 0.5], 0.014, 4); const s = Math.floor(r() * 5), z = 0.62;
  t.verf(tint(k, 1.25), H.plank).blok(x - 0.03, y - 0.62, z - 0.25, x + 0.03, y - 0.06, z + 0.25).verf([222, 190, 120], 0); const p = x + 0.035;
  for (const q of [p, x - 0.035]) { const v = (a: number, b: number, c: number, d: number) => t.blok(Math.min(q, x), y - 0.34 + b, z + a, Math.max(q, x), y - 0.34 + d, z + c); if (s === 0) { v(-0.03, -0.18, 0.03, 0.14); v(-0.1, 0.08, 0.1, 0.18); v(0.03, -0.17, 0.12, -0.08); } else if (s === 1) { v(-0.1, -0.16, 0, 0.16); v(-0.1, -0.16, 0.15, -0.05); } else if (s === 2) { v(-0.09, -0.12, 0.09, 0.12); v(-0.12, -0.02, 0.12, 0.03); } else if (s === 3) { v(-0.14, -0.03, 0.14, 0.03); v(-0.03, -0.15, 0.03, 0.15); } else { v(-0.12, -0.14, 0.12, -0.05); v(-0.07, -0.05, 0.07, 0.12); } }
}

/** Wat er achter de huizen op het erf staat: een schuur, een hooiberg of een schutting. */
export function bouwErf(w: Werk, h: Huis) {
  if (h.erf < 26) return; const { vast: t, vorm } = w, r = dobbel(h.zaad + 7777), dicht = h.af < 60; const q = h.diep + 5 + r() * 5, X = (s: number, z: number): [number, number] => [h.x + h.ux * s - h.uy * z, h.y + h.uy * s + h.ux * z];
  if (r() < 0.62) {
    const B = Math.min(h.b * 0.36, 2.6), L = 4.5 + 3 * r(), e = 2.3, n = e + B * 1.05, riet = r() < 0.55, k = tint(HOUT[Math.floor(r() * HOUT.length)], 0.95), [x, y] = X(q, (r() - 0.5) * (h.b - B * 2)); if (h.erf < q + L + 1) return;
    vorm.voor(x, y, 0, h.ux, h.uy); vorm.nr = nrVan(ZIE.hout); vorm.blok(-B, 0, -L, B, e, 0, 'bo').punt(B, e, n, 0).punt(B, e, n, -L, 0, true).zadel(B, L, e, n, { dik: 0 });
    t.voor(x, y, 0, h.ux, h.uy).verf(k, H.lig).blok(-B, 0, -L, B, e, 0, 'bo').verf(k, H.plank).punt(B, e, n, 0).punt(B, e, n, -L, 0, true).verf(riet ? RIET : tint(DAK[2], 1), riet ? H.riet : H.tegel).zadel(B, L, e, n, { dik: riet ? 0.24 : 0.07, kil: dicht }); if (dicht) t.verf(tint(k, 0.7), H.plank).blok(-0.6, 0, 0, 0.6, 1.9, 0.05, 'oa');
  }
  if (h.erf > 34 && r() < 0.16) { const [x, y] = X(q + 12, 0); if (h.erf > q + 15) hooiberg(w, x, y, 1.9 + r() * 0.5); }
  if (dicht && h.erf > h.diep + 6) { const s = r() < 0.5 ? -1 : 1, van = h.diep + 1, tot = Math.min(h.erf - 1, van + 14), [x, y] = X(van, (s * h.b) / 2 + s * 0.2); t.langs(x, y, 0, Math.atan2(h.uy, h.ux)); vlecht(t, tot - van, r); }
}
/** Een schutting van gevlochten wilgentenen, langs plaatselijk x. */
export function vlecht(t: Timmer, l: number, r: () => number) { t.verf([138, 116, 88], H.lig).blok(0, 0.1, -0.03, l, 1.05, 0.03, 'olr').verf([112, 92, 70], H.balk); for (let x = 0; x <= l + 0.01; x += 0.95) t.blok(x - 0.035, 0, -0.06, x + 0.035, 1.12 + 0.16 * r(), 0.06, 'o'); }
/** Vier roeden met een kap die mee omhoog gaat. */
export function hooiberg(w: Werk, x: number, y: number, s: number) {
  const t = w.vast; t.zet(x, 0, -y, x).verf([112, 90, 66], H.balk); for (const a of [-1, 1]) for (const b of [-1, 1]) t.blok(a * s - 0.07, 0, b * s - 0.07, a * s + 0.07, 5.4, b * s + 0.07, 'o'); t.verf([186, 166, 98], H.riet).romp([[0, s * 0.92, s * 0.92], [2.2, s * 1.02, s * 1.02], [3.3, s * 0.8, s * 0.8]], 9).verf(tint(RIET, 0.8), H.riet).ring(0, 0, s * 1.75, 0.1, 3.4, 5.6, 4, 0.5);
  w.vorm.zet(x, 0, -y, x).nr = nrVan(ZIE.riet); w.vorm.blok(-s, 0, -s, s, 3.4, s, 'o').ring(0, 0, s * 1.75, 0.1, 3.4, 5.6, 4, 0.5);
}
export { WIT };
