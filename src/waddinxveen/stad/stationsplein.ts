// Het oorlogsmonument De poort der bevrijding van Hendrik Sutterland uit 1947, onder de hoge bomen bij het Stationsplein: een lichte zuil op een rond plateau, twee schalen, en een lage gebogen muur met de tekst. Hier staat met opzet geen enkel grapje.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { tekst } from '../../stad/letters';
import { Vak } from './bouwdoos';
import { BUXUS, haag, struik } from './groen';

export const POORT = new Vak(-425, 309.6, -2.69);
const STEEN: Kleur = [206, 200, 184], ROOD: Kleur = [132, 78, 62], LETTER: Kleur = [66, 66, 66];
export function poort(k: Bouwer, los: Bouwer) {
  const P = POORT, rond = (r: number, y0: number, y1: number, kleur: Kleur, mat: number, top: Kleur) => k.verf(kleur, mat).ring(0, 0, r, r, y0, y1, 26, 0).verf(top, MAT.steen).schijf(0, y1, 0, r, 26); P.zet(k); P.zet(los);
  rond(3.6, 0, 0.16, ROOD, MAT.baksteen, [138, 104, 88]); rond(2.5, 0.16, 0.32, ROOD, MAT.baksteen, [146, 112, 94]); rond(1.25, 0.32, 0.5, STEEN, MAT.steen, [190, 184, 170]);
  // de zuil, naar boven toe iets slanker, met 1945 boven 1940
  const zuil: [number, number][] = [[0.5, 0.62], [0.78, 0.62], [0.78, 0.5], [4.9, 0.42], [4.9, 0.5], [5.08, 0.5], [5.08, 0.42], [5.42, 0.05]]; for (let i = 0; i < zuil.length - 1; i++) { const [y0, a] = zuil[i], [y1, b] = zuil[i + 1]; for (let s = 0; s < 4; s++) { const c = Math.cos((s * Math.PI) / 2), q = Math.sin((s * Math.PI) / 2), p = (x: number, y: number, h: number): [number, number, number] => [x * c + h * q, y, -x * q + h * c]; k.verf(STEEN, MAT.pleister).vlak(p(-a, y0, a), p(a, y0, a), p(b, y1, b), p(-b, y1, b)); } }
  los.verf(LETTER); tekst(los, '1945', 0, 3.6, 0.452, 0.25, 0.28, 0.13); tekst(los, '1940', 0, 3.1, 0.464, 0.25, 0.28, 0.13);
  for (const s of [-1, 1]) { k.verf(STEEN, MAT.pleister).ring(s * 1.95, -0.5, 0.26, 0.2, 0.32, 0.86, 10).romp([[0.86, 0.2, 0.2, -0.5, s * 1.95], [1.0, 0.42, 0.42, -0.5, s * 1.95], [1.2, 0.58, 0.58, -0.5, s * 1.95], [1.26, 0.56, 0.56, -0.5, s * 1.95]], 14); struik(k, s * 1.95, -0.5, 0.34, [150, 62, 56]); }
  // de gebogen muur: per woord een recht stukje, zodat elke letter naar het midden kijkt
  const woorden = ['', 'VOOR', 'HEN', 'DIE', 'VIELEN', '', 'VAN', 'HEN', 'DIE', 'BLEVEN', ''], R = 4.75, op = (i: number): [number, number] => { const t = ((i / woorden.length) * 2 - 1) * 1.36; return [R * Math.sin(t), -R * Math.cos(t)]; };
  woorden.forEach((woord, i) => { const a = op(i), b = op(i + 1), w = P.muur(k, ...a, ...b); P.muur(los, ...a, ...b); k.verf(ROOD, MAT.baksteen).blok(0, 0, -0.32, w, 0.96, 0, 'o').verf([188, 182, 168], MAT.steen).blok(-0.03, 0.96, -0.38, w + 0.03, 1.05, 0.06, 'o'); if (woord) { los.verf([228, 222, 206]); tekst(los, woord, w / 2, 0.62, 0.02, 0.2, 0.3, 0.12); } });
  P.zet(k); P.zet(los); for (let i = 0; i < 9; i++) { const t = ((i + 0.5) / 9) * 2 - 1, x = 4.12 * Math.sin(t * 1.3), z = -4.12 * Math.cos(t * 1.3); struik(k, x, z, 0.27, ([[176, 74, 66], [196, 168, 80], [150, 96, 120]] as Kleur[])[i % 3]); }
  k.verf([232, 232, 228]).staaf([-5.6, 0, -1.4], [-5.6, 7.4, -1.4], 0.055, 6).romp([[7.4, 0.08, 0.08, -1.4, -5.6], [7.5, 0.1, 0.1, -1.4, -5.6], [7.6, 0.02, 0.02, -1.4, -5.6]], 6); haag(k, -6.6, -4.2, -6.1, 2.2, 0.8, BUXUS); haag(k, 6.1, -4.2, 6.6, 2.2, 0.8, BUXUS); k.zet(); los.zet();
}
