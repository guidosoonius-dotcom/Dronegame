// De Wokkels aan de Beijerincklaan, van Herman Makkink: twee gemetselde torens met een vierkante plattegrond die onder het klimmen driekwart slag draaien. Hoogte, plek en holle binnenkant komen uit de hoogtekaart, de kleuren van een foto: paarsrood met okergele banen die meedraaien.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import { Vak } from './bouwdoos';
import { SPIRAAL } from './steen';

/** Hoogte, halve zijde, en hoever de toren in totaal draait. */
export const WOKKEL = { hoog: 12.6, half: 1.62, draai: Math.PI * 1.5, binnen: 0.74, bodem: 3.4 };
export const WOKKELS = [[-726.8, -437.4], [-727, -450.6]] as const;
const PAARS: Kleur = [104, 68, 80], ROZE: Kleur = [130, 82, 84], OKER: Kleur = [156, 126, 84], ringen = 42, delen = 6;
const los1 = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const glad = (x: number, b: number) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return los1(i, b) * (1 - s) + los1(i + 1, b) * s; };
const meng = (a: Kleur, b: Kleur, t: number): Kleur => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Een punt op de wand: zijde `z` (0 tot 3), plek `s` langs de zijde (-1 tot 1) en hoogte `h`, met de stand van de wand erbij. */
function opWand(z: number, s: number, h: number, m = 1): { p: P; n: P } { const W = WOKKEL, a = (z * Math.PI) / 2 + (W.draai * h) / W.hoog, c = Math.cos(a), q = Math.sin(a), H = W.half * m, t = s * H, n1 = (W.draai / W.hoog) * t, L = Math.hypot(1, n1); return { p: [c * H - q * t, h, q * H + c * t], n: [c / L, n1 / L, q / L] }; }
function toren(k: Bouwer, los: Bouwer, x: number, y: number, zaad: number) {
  const W = WOKKEL, U = new Vak(x, y, 0); U.zet(k); U.zet(los); k.verf(PAARS, SPIRAAL);
  const tint = (z: number, s: number, h: number): Kleur => { const baan = Math.max(0, 1 - Math.abs(s + 0.12 + 0.3 * (glad(h * 0.55, z + zaad) - 0.5)) * 1.7), g = glad(h * 1.3 + s * 1.7, 9 * z + zaad); return meng(meng(PAARS, ROZE, glad(h * 0.7 + s, z * 3 + zaad + 5)), OKER, Math.min(1, baan * (0.45 + 0.95 * g))); };
  for (let i = 0; i < ringen; i++) for (let z = 0; z < 4; z++) for (let j = 0; j < delen; j++) { const h0 = (W.hoog * i) / ringen, h1 = (W.hoog * (i + 1)) / ringen, s0 = (j / delen) * 2 - 1, s1 = ((j + 1) / delen) * 2 - 1, A = opWand(z, s0, h0), B = opWand(z, s1, h0), C = opWand(z, s1, h1), D = opWand(z, s0, h1), [a, b, c, d] = [tint(z, s0, h0), tint(z, s1, h0), tint(z, s1, h1), tint(z, s0, h1)]; k.drie(B.p, A.p, D.p, [B.n, A.n, D.n], [b, a, d]).drie(B.p, D.p, C.p, [B.n, D.n, C.n], [b, d, c]); }
  // de rand, en de schacht waar je van boven in kunt kijken, met een stalen kruis erin
  const buiten = [0, 1, 2, 3].map(z => opWand(z, 1, W.hoog).p), in4 = (h: number) => [0, 1, 2, 3].map(z => opWand(z, 1, h, W.binnen).p); let boven = in4(W.hoog); k.verf([112, 76, 82], MAT.baksteen); for (let z = 0; z < 4; z++) { const y0 = (z + 3) % 4; k.vlak(buiten[y0], boven[y0], boven[z], buiten[z]); }
  k.verf([84, 60, 60], SPIRAAL); for (let i = 0; i < 6; i++) { const onder = in4(W.hoog - (W.bodem * (i + 1)) / 6); for (let z = 0; z < 4; z++) { const a = (z + 3) % 4; k.vlak(boven[a], onder[a], onder[z], boven[z]); } boven = onder; } k.verf([44, 40, 42], MAT.pleister).vlak(boven[3], boven[2], boven[1], boven[0]);
  k.verf([176, 182, 186], MAT.glans); const m = (z: number, h: number): P => opWand(z, 0, h, W.binnen).p; for (const z of [0, 1]) k.staaf(m(z, W.hoog - 0.12), m(z + 2, W.hoog - 0.12), 0.045, 4);
  // het plaatsje van klinkers eronder, met ronde hoeken
  los.zweeft = true; los.verf([168, 146, 126], MAT.steen); const r = 0.85, R = W.half + 0.42, rand: P[] = []; for (let z = 0; z < 4; z++) for (let i = 0; i <= 4; i++) { const a = ((z + i / 4) * Math.PI) / 2, cx = [1, -1, -1, 1][z] * (R - r), cz = [1, 1, -1, -1][z] * (R - r); rand.push([cx + Math.cos(a) * r, 0.035, cz + Math.sin(a) * r]); } for (let i = 1; i < rand.length - 1; i++) los.drie(rand[0], rand[i + 1], rand[i]); los.zweeft = false;
}
/** De picknicktafel in het gras, op de plek van de luchtfoto. */
export const TAFEL = { x: -731.2, y: -425.8, hoek: 0.1, h: 0.76 };
export function wokkels(k: Bouwer, los: Bouwer) {
  WOKKELS.forEach(([x, y], i) => toren(k, los, x, y, i * 31)); new Vak(TAFEL.x, TAFEL.y, TAFEL.hoek).zet(k); k.verf([138, 118, 94], MAT.steen).blok(-1.05, 0.7, -0.4, 1.05, TAFEL.h, 0.4).blok(-1.05, 0.43, -0.92, 1.05, 0.48, -0.62).blok(-1.05, 0.43, 0.62, 1.05, 0.48, 0.92); for (const u of [-0.72, 0.72]) for (const s of [1, -1]) k.staaf([u, 0, s * 0.78], [u, 0.72, s * 0.22], 0.05, 4); k.staaf([-0.72, 0.4, -0.75], [-0.72, 0.4, 0.75], 0.045, 4).staaf([0.72, 0.4, -0.75], [0.72, 0.4, 0.75], 0.045, 4);
  k.zet(); los.zet();
}
