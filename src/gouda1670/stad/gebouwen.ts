// De andere grote gebouwen van 1670: het Catharina Gasthuis met zijn kapel, het Weeshuis, de Jeruzalemkapel, het Oudemannenhuis en de torens boven de daken.
// Plaats en maten komen van de kaartlagen van Gouda Tijdmachine. Zeker: de gevel van het Gasthuis uit 1665 en het Ruim van gele steen uit 1666. Eigen keuze: de voorgevel van de kapel (bouwjaar 1474), de tuinmuur en de top van de Onze-Lieve-Vrouwetoren.
import { MAT, type Kleur } from '../../stad/bouwer';
import { GASTDAK, GASTHUIS, gasthuis } from '../../stad/panden';
import { DONKER, EIK, H, IJZER, LEI, nrVan, tint, ZIE, type Werk } from '../../gouda1450/stad/hout';
import { BAK, boogvulling, boogwand, fijnheid, kruisraam, NATUUR, stenen, vierkant, type Boog } from '../../gouda1450/stad/metsel';
import { spitsraam } from './haven';

const PAN: Kleur = [152, 92, 74], GEEL: Kleur = [196, 170, 112], DONKERBAK: Kleur = [138, 88, 70], GLAS: Kleur = [126, 142, 134];
interface Zaal { naam: string; x: number; y: number; /** richting naar achteren */ ux: number; uy: number; b: number; l: number; goot: number; nok: number; k?: Kleur; dak?: 'lei' | 'pan'; ramen: 'spits' | 'kruis'; /** afstand tussen de ramen */ vak: number; raam?: [breed: number, hoog: number, onder: number]; koor?: boolean; beren?: boolean; /** hoogte van het torentje op de nok */ ruiter?: number }
export const KAPEL = { x: 77.74, y: -163.97, ux: 0.8537, uy: 0.5208, half: 5.3, goot: 9.2, nok: 17.6 };
const ZALEN: Zaal[] = [
  { naam: 'Gasthuiskapel', ...KAPEL, b: 10.6, l: 37, k: DONKERBAK, ramen: 'spits', vak: 4.6, raam: [2.1, 3.2, 2.8], koor: true, beren: true },
  { naam: 'Het Ruim', x: 99.2, y: -167.6, ux: 0.787, uy: 0.617, b: 7, l: 22, goot: 4.4, nok: 9.2, k: GEEL, dak: 'pan', ramen: 'kruis', vak: 3.1, raam: [1.2, 1.9, 1.3] },
  { naam: 'Weeshuis', x: 216.9, y: -105.6, ux: 0.994, uy: 0.106, b: 8, l: 36, goot: 9.6, nok: 17.4, dak: 'pan', ramen: 'kruis', vak: 3.6, raam: [1.4, 2.3, 1.5] },
  { naam: 'Weeshuis, achter', x: 250, y: -121.5, ux: 0.106, uy: 0.994, b: 7.4, l: 20, goot: 6.4, nok: 12.4, dak: 'pan', ramen: 'kruis', vak: 3.6, raam: [1.3, 2, 1.5] },
  { naam: 'Oudemannenhuis', x: 209.6, y: -112.4, ux: 0.187, uy: -0.982, b: 7.6, l: 50, goot: 4.8, nok: 10.2, dak: 'pan', ramen: 'kruis', vak: 4, raam: [1.3, 2, 1.4] },
  { naam: 'Oudemannenhuis, dwars', x: 189.4, y: -124.6, ux: 0.844, uy: 0.537, b: 6.6, l: 17, goot: 4.8, nok: 9.6, dak: 'pan', ramen: 'kruis', vak: 3.8, raam: [1.3, 2, 1.4] },
  { naam: 'Sint-Joostkapel', x: -195.5, y: -150, ux: 0.762, uy: 0.648, b: 8.8, l: 18, goot: 8.6, nok: 15, ramen: 'spits', vak: 3.4, raam: [1.4, 3, 3], koor: true, ruiter: 8 },
  { naam: 'Agnietenkapel', x: 78.2, y: 167.9, ux: 0.823, uy: 0.568, b: 10.3, l: 12.5, goot: 9.2, nok: 16.4, ramen: 'spits', vak: 4.1, raam: [1.7, 3.6, 2.8], koor: true, beren: true, ruiter: 5 },
  { naam: 'Elisabeth Gasthuis', x: 6.5, y: 246.6, ux: 0.94, uy: 0.342, b: 8.4, l: 42, goot: 6.8, nok: 13.2, dak: 'pan', ramen: 'kruis', vak: 4, raam: [1.4, 2.1, 1.6] },
];
/** Gewone huizen die op de plek van een groot gebouw staan: het midden van hun voorgevel. */
export const OPZIJ: [number, number][] = [[86.4, -179.6], [84.4, -175], [82.3, -170.3], [80.2, -165.7], [78.1, -161], [-194.2, -152.7], [-197.5, -149.2], [215.1, -95], [-118.4, 229.1], [9.6, -380.3], [91.1, 115.8]];

export function bouwGebouwen(w: Werk) { for (const z of ZALEN) zaal(w, z); kapelgevel(w); voorhuis(w); jeruzalem(w); torens(w); tuinmuur(w); }

/** Een lange zaal met een zadeldak: ramen aan beide kanten, en als dat hoort steunberen, een koor en een torentje. */
function zaal(w: Werk, { x, y, ux, uy, b, l, goot, nok, k = BAK, dak = 'lei', ramen, vak, raam = [1.3, 2, 1.5], koor, beren, ruiter }: Zaal) {
  const { vast: t, vorm } = w, d = Math.max(fijnheid(x, y), fijnheid(x + ux * l, y + uy * l)), B = b / 2, kleur: Kleur = dak === 'lei' ? LEI : PAN, mat = dak === 'lei' ? MAT.lei : H.tegel, n = Math.max(1, Math.floor((l - 1.4) / vak)), [rb, rh, ro] = raam, begin = (l - (n - 1) * vak) / 2, hier = () => t.voor(x, y, 0, ux, uy);
  stenen(w, x, y, ux, uy, b, l, goot, nok, { k, dak: kleur, dakmat: mat, top: d > 0, voet: -0.3 }); hier();
  const spits = (bx: number, z: number) => { const g: Boog = { x: bx, b: rb, y0: ro, ys: ro + rh, spits: true }; if (d === 2) spitsraam(t, bx, ro, rb, rh, z, rb > 1.9 ? 2 : 1, GLAS); else t.verf(tint(NATUUR, 0.9), MAT.steen).blok(bx - rb / 2 - 0.16, ro - 0.18, z - 0.03, bx + rb / 2 + 0.16, ro, z + 0.07, 'a').verf(GLAS, MAT.ruit), boogvulling(t, g, z, 4); };
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z = -begin - i * vak; if (ramen === 'spits') t.even(s * B, 0, z, (s * Math.PI) / 2, () => spits(0, 0.03)); else if (d) kruisraam(t, s * (B + 0.01), ro, z, (s * Math.PI) / 2, rb, rh); else t.even(s * B, 0, z, (s * Math.PI) / 2, () => t.verf(tint(NATUUR, 0.86), MAT.steen).vlak([-rb / 2 - 0.14, ro - 0.14, 0.02], [rb / 2 + 0.14, ro - 0.14, 0.02], [rb / 2 + 0.14, ro + rh + 0.14, 0.02], [-rb / 2 - 0.14, ro + rh + 0.14, 0.02]).verf(GLAS, MAT.ruit).vlak([-rb / 2, ro, 0.04], [rb / 2, ro, 0.04], [rb / 2, ro + rh, 0.04], [-rb / 2, ro + rh, 0.04])); hier(); }
  const beer = (z: number) => { t.verf(tint(k, 0.95), MAT.baksteen).blok(-0.36, -0.3, z, 0.36, goot * 0.5, z + 1.15, 'ob').blok(-0.36, goot * 0.5, z, 0.36, goot - 1.1, z + 0.7, 'ob').verf(tint(NATUUR, 0.86), MAT.steen); for (const [y0, h, a] of [[goot * 0.5, 0.5, 1.2], [goot - 1.1, 0.6, 0.75]]) t.vlak([-0.42, y0 - 0.06, z + a], [0.42, y0 - 0.06, z + a], [0.42, y0 + h, z], [-0.42, y0 + h, z]).drie([0.42, y0 - 0.06, z + a], [0.42, y0 - 0.06, z], [0.42, y0 + h, z]).drie([-0.42, y0 - 0.06, z], [-0.42, y0 - 0.06, z + a], [-0.42, y0 + h, z]); };
  if (beren) for (const s of [-1, 1]) for (let i = 0; i <= n; i++) t.even(s * B, 0, Math.max(-l + 0.3, Math.min(-0.5, -begin + vak / 2 - i * vak)), (s * Math.PI) / 2, () => beer(0));
  if (ramen === 'spits') t.verf(tint(NATUUR, 0.84), MAT.steen).blok(-B - 0.12, ro - 0.5, -l, B + 0.12, ro - 0.3, -0.02, 'ab');
  t.verf(tint(k, 0.84), MAT.baksteen).blok(-B - 0.08, -0.3, -l - 0.08, B + 0.08, 0.55, 0.08, 'ob');
  if (koor) { const r = B / Math.cos(Math.PI / 8); vorm.voor(x, y, 0, ux, uy); vorm.nr = nrVan(ZIE.steen); vorm.ring(0, -l, r, r, -0.3, goot, 8); vorm.nr = nrVan(ZIE.lei); vorm.ring(0, -l, r + 0.3, 0.05, goot - 0.1, nok, 8); t.verf(k, MAT.baksteen).ring(0, -l, r, r, -0.3, goot, 8).verf(kleur, mat).ring(0, -l, r + 0.34, 0.04, goot - 0.16, nok + 0.06, 8).verf(tint(kleur, 0.6), 0).ring(0, -l, r + 0.3, r, goot - 0.18, goot - 0.2, 8); for (const a of [-1, 0, 1]) t.even(0, 0, -l, Math.PI + (a * Math.PI) / 4, () => spits(0, B + 0.03)); if (beren) for (const a of [-1.5, -0.5, 0.5, 1.5]) t.even(0, 0, -l, Math.PI + (a * Math.PI) / 4, () => beer(r - 0.06)); hier(); }
  if (ruiter) { const z = -l * 0.62, h = nok - 0.5; vorm.voor(x, y, 0, ux, uy); vorm.nr = nrVan(ZIE.lei); vorm.ring(0, z, 0.9, 0.9, h, h + ruiter * 0.34, 6).ring(0, z, 1.15, 0.04, h + ruiter * 0.34, h + ruiter, 6); t.verf(LEI, MAT.lei).ring(0, z, 0.95, 0.85, h, h + ruiter * 0.16, 6).verf(DONKER, 0).ring(0, z, 0.6, 0.6, h + ruiter * 0.16, h + ruiter * 0.34, 6).verf(tint(NATUUR, 0.8), MAT.steen); for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * Math.PI * 2; t.blok(Math.cos(a) * 0.8 - 0.08, h + ruiter * 0.16, z + Math.sin(a) * 0.8 - 0.08, Math.cos(a) * 0.8 + 0.08, h + ruiter * 0.34, z + Math.sin(a) * 0.8 + 0.08, 'ob'); } t.verf(LEI, MAT.lei).ring(0, z, 1.12, 0.5, h + ruiter * 0.34, h + ruiter * 0.46, 6).ring(0, z, 0.5, 0.03, h + ruiter * 0.46, h + ruiter, 6).verf(IJZER, MAT.glans).staaf([0, h + ruiter - 0.1, z], [0, h + ruiter + 1.1, z], 0.03, 4).staaf([-0.26, h + ruiter + 0.7, z], [0.26, h + ruiter + 0.7, z], 0.025, 4); }
  hier();
}

/** De voorgevel van de kapel aan de Haven: één groot spitsboogvenster boven een stenen poort. Sinds 1624 was dit de Waalse kerk. */
function kapelgevel(w: Werk) {
  const t = w.vast, { x, y, ux, uy, half: B } = KAPEL; t.voor(x, y, 0, ux, uy); spitsraam(t, 0, 5.5, 3.6, 3.4, 0.03, 3, GLAS);
  const p: Boog = { x: 0, b: 1.9, y0: 0.1, ys: 2.1, spits: true }; t.verf(tint(NATUUR, 0.92), MAT.steen); boogwand(t, -1.45, 1.45, 0, 4.5, 0.26, [p], 0.24, 10); t.blok(-1.45, 0, 0, -1.449, 4.5, 0.26, 'avrbo').blok(1.449, 0, 0, 1.45, 4.5, 0.26, 'avlbo').blok(-1.65, 4.5, 0, 1.65, 4.72, 0.4, 'a').blok(-1.35, 0, 0, 1.35, 0.12, 0.85, 'ao').verf([74, 52, 40], H.plank); boogvulling(t, p, 0.05, 10); t.verf(IJZER, 0); for (const s of [-1, 1]) for (const h of [0.7, 2]) t.blok(s > 0 ? 0.1 : -0.86, h, 0.05, s > 0 ? 0.86 : -0.1, h + 0.07, 0.075, 'a'); t.blok(-0.015, 0.1, 0.05, 0.015, 3.3, 0.07, 'a');
  for (const s of [-1, 1]) { const g: Boog = { x: s * 3.55, b: 1.3, y0: 2.2, ys: 6.1, spits: true }; t.verf(tint(DONKERBAK, 0.72), MAT.baksteen); boogvulling(t, g, 0.012, 8); t.verf(tint(DONKERBAK, 1.1), MAT.baksteen); boogwand(t, s * 3.55 - 0.86, s * 3.55 + 0.86, 2, 7.6, 0.1, [g], 0.09, 8); for (const [y0, a] of [[4.2, 0.85], [7.9, 0.5]]) t.verf(tint(DONKERBAK, 0.95), MAT.baksteen).blok(s * (B - 0.42) - 0.42, y0 === 4.2 ? 0 : 4.2, 0, s * (B - 0.42) + 0.42, y0, a, 'ao').verf(tint(NATUUR, 0.86), MAT.steen).vlak([s * (B - 0.42) - 0.46, y0 - 0.02, a + 0.05], [s * (B - 0.42) + 0.46, y0 - 0.02, a + 0.05], [s * (B - 0.42) + 0.46, y0 + 0.5, 0], [s * (B - 0.42) - 0.46, y0 + 0.5, 0]); }
  t.verf(tint(NATUUR, 0.86), MAT.steen).blok(-B + 0.9, 5, 0, B - 0.9, 5.2, 0.13, 'a'); { const g: Boog = { x: 0, b: 0.9, y0: 12.4, ys: 13.3, spits: true }; t.verf(DONKER, 0); boogvulling(t, g, 0.02, 6); t.verf(tint(NATUUR, 0.9), MAT.steen); boogwand(t, -0.62, 0.62, 12.25, 14.3, 0.08, [g], 0.06, 6); }
}

/** Het voorhuis van het Gasthuis met de nieuwe gevel van 1665. Het gebouw van nu, want de gevel is gebleven. */
function voorhuis(w: Werk) {
  const { vast: t, vorm } = w, [A, C] = GASTHUIS, L = Math.hypot(C[0] - A[0], C[1] - A[1]), hoek = Math.atan2(C[1] - A[1], C[0] - A[0]), D = 10.6, { goot: g, nok, in: i, diep } = GASTDAK, m = -diep / 2; gasthuis(t);
  vorm.langs(A[0], A[1], 0, hoek); vorm.nr = nrVan(ZIE.steen); vorm.blok(0, -0.2, -D, L, g, 0, 'ob'); vorm.nr = nrVan(ZIE.lei); vorm.vlak([-0.4, g, 0.4], [L + 0.4, g, 0.4], [L - i, nok, m], [i, nok, m]).drie([L + 0.4, g, 0.4], [L + 0.4, g, -D], [L - i, nok, m]).vlak([L + 0.4, g, -D], [-0.4, g, -D], [i, nok, m], [L - i, nok, m]).drie([-0.4, g, -D], [-0.4, g, 0.4], [i, nok, m]);
  t.langs(A[0], A[1], 0, hoek).verf([118, 80, 66], MAT.baksteen).vlak([L, -0.2, -diep], [0, -0.2, -diep], [0, 8.1, -diep], [L, 8.1, -diep]); for (let n = 0; n < 4; n++) for (const h of [1.6, 6.9]) kruisraam(t, 1.9 + n * ((L - 3.8) / 3), h, -diep - 0.02, Math.PI, 1.3, 2.3);
}

/** De Jeruzalemkapel: twaalf zijden onder een hoog leien dak, met het kleine koor ernaast. In 1670 deelden de aalmoezeniers er geld en brood uit. */
function jeruzalem(w: Werk) {
  const { vast: t, vorm } = w, x = 219.3, y = -94.4, r = 4.35; stenen(w, 222, -94.7, 0.994, 0.105, 5.4, 7.4, 5.4, 9.6, { dak: LEI, top: false }); t.langs(x, y, 0, 0).verf(BAK, MAT.baksteen).ring(0, 0, r, r, -0.2, 8.1, 12).verf(NATUUR, MAT.steen).ring(0, 0, r + 0.1, r + 0.34, 7.7, 8.1, 12).verf(LEI, MAT.lei).ring(0, 0, r + 0.5, r * 0.8, 8.06, 9.5, 12).ring(0, 0, r * 0.8, 0.3, 9.5, 14.3, 12).verf(NATUUR, MAT.steen).ring(0, 0, 0.45, 0.1, 14.2, 14.8, 8).verf(IJZER, MAT.glans).staaf([0, 14.6, 0], [0, 16.4, 0], 0.04);
  for (let i = 0; i < 12; i++) t.even(0, 0, 0, (i / 12) * Math.PI * 2, () => { const g: Boog = { x: 0, b: 1.1, y0: 1.8, ys: 4.8, spits: true }; t.verf(GLAS, MAT.ruit); boogvulling(t, g, r * Math.cos(Math.PI / 12) + 0.03, 4); }); vorm.langs(x, y, 0, 0); vorm.nr = nrVan(ZIE.steen); vorm.ring(0, 0, r, r, -0.2, 8.1, 8); vorm.nr = nrVan(ZIE.lei); vorm.ring(0, 0, r + 0.4, 0.2, 8.1, 14.3, 8);
}

/** De Barbaratoren met de spits van 1635, en de Onze-Lieve-Vrouwetoren van 1493. Die kreeg zijn open lantaarn pas in 1754. */
function torens(w: Werk) {
  const t = w.vast; vierkant(w, 5.4, -384.6, -0.69, 2.5, 2.5, 19, { dak: { h: 9.5 }, kraag: 0.3 }); t.langs(5.4, -384.6, 0, -0.69); for (let i = 0; i < 4; i++) t.even(0, 0, 0, (i * Math.PI) / 2, () => { t.verf([58, 74, 96], 0).rondel(0, 16.4, 2.53, 1, 16).verf([206, 172, 88], MAT.glans).ring(0, 2.52, 0.06, 0.06, 15.6, 17.2, 4).verf(DONKER, 0); const g: Boog = { x: 0, b: 1.3, y0: 11.4, ys: 13, spits: false }; boogvulling(t, g, 2.52, 6); });
  vierkant(w, -119.6, 221.6, 0.05, 3.3, 3.3, 24, { dak: { h: 15 }, kraag: 0.3 }); t.langs(-119.6, 221.6, 0, 0.05); for (let i = 0; i < 4; i++) t.even(0, 0, 0, (i * Math.PI) / 2, () => { for (const h of [8.2, 16.2]) t.verf(tint(NATUUR, 0.84), MAT.steen).blok(-3.42, h, 3.3, 3.42, h + 0.26, 3.44, 'a'); t.verf(DONKER, 0); for (const s of [-1, 1]) { const g: Boog = { x: s * 1.2, b: 1.2, y0: 17.6, ys: 20.8, spits: true }; boogvulling(t, g, 3.33, 6); } });
}

/** De tuin achter het Gasthuis, met een bakstenen muur langs het water van de Molenwerf. */
function tuinmuur(w: Werk) {
  const { vast: t, vorm } = w, L: [number, number][] = [[124.6, -124.4], [123.6, -131], [122.9, -140], [124.6, -147.6], [128.6, -155.2], [133.6, -161.8]], h = 1.75;
  for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), hoek = Math.atan2(b[1] - a[1], b[0] - a[0]); vorm.langs(a[0], a[1], 0, hoek); vorm.nr = nrVan(ZIE.steen); vorm.blok(-0.1, -0.3, -0.15, l + 0.1, h + 0.1, 0.15, 'o'); t.langs(a[0], a[1], 0, hoek).verf(tint(BAK, 0.9 + 0.06 * (i % 3)), MAT.baksteen).blok(-0.1, -0.3, -0.13, l + 0.1, h, 0.13, 'ob').verf(tint(PAN, 0.9), H.tegel).vlak([-0.1, h - 0.04, 0.26], [l + 0.1, h - 0.04, 0.26], [l + 0.1, h + 0.2, 0], [-0.1, h + 0.2, 0]).vlak([l + 0.1, h - 0.04, -0.26], [-0.1, h - 0.04, -0.26], [-0.1, h + 0.2, 0], [l + 0.1, h + 0.2, 0]).verf(tint(BAK, 0.84), MAT.baksteen); for (let u = 0; u < l; u += 3.4) t.blok(u - 0.2, -0.3, -0.24, u + 0.2, h + 0.06, 0.24, 'o'); }
  const [a, b] = [L[3], L[4]], hoek = Math.atan2(b[1] - a[1], b[0] - a[0]); t.langs((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, hoek).verf(tint(NATUUR, 0.88), MAT.steen).blok(-0.75, 0, -0.2, -0.55, 2.2, 0.2, 'o').blok(0.55, 0, -0.2, 0.75, 2.2, 0.2, 'o').blok(-0.85, 2.2, -0.26, 0.85, 2.44, 0.26).verf(tint(EIK, 0.9), H.plank).blok(-0.55, 0.06, -0.15, 0.55, 2.2, -0.08, 'o').blok(-0.55, 0.06, 0.13, 0.55, 2.2, 0.15, 'o');
}
