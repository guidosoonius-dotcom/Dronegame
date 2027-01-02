// Het water van 1670: houten beschoeiing waar geen muur staat, en de stadskraan op de kade voor het Gasthuis.
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, EIK, H, HOUT, tint, type Timmer, type Werk } from '../../gouda1450/stad/hout';
import { booglijn, boogvulling, NATUUR, type Boog } from '../../gouda1450/stad/metsel';
import { gotisch, stadskraan } from '../../gouda1450/stad/haven';
import { naastBaan } from '../baanlijn';

export { gotisch };
/** Spitsboogvenster in een bakstenen muur: een lijst van steen die de boog volgt, glas in lood en een eenvoudige tracering van kleine bogen. */
export function spitsraam(t: Timmer, x: number, y0: number, b: number, h: number, z: number, stijlen = 1, glas: Kleur = [126, 142, 134], steen = 0.9) {
  const g: Boog = { x, b, y0, ys: y0 + h, spits: true }, n = b > 2.4 ? 12 : 8, uit = booglijn({ ...g, b: b + 0.44 }, n), lijn = booglijn(g, n), k = tint(NATUUR, steen), v = z + 0.09; t.verf(glas, MAT.ruit); boogvulling(t, g, z, n);
  for (const s of [-1, 1]) { const a = x + (s * b) / 2, c = a + s * 0.22; t.verf(k, MAT.steen).blok(Math.min(a, c), y0, z - 0.03, Math.max(a, c), y0 + h, v, 'aob'); }
  for (let i = 1; i < lijn.length; i++) { const [p, q] = [lijn[i - 1], lijn[i]], [u, w] = [uit[i - 1], uit[i]]; t.verf(tint(k, i % 2 ? 1 : 0.93), MAT.steen).vlak([p[0], p[1], v], [q[0], q[1], v], [w[0], w[1], v], [u[0], u[1], v]).vlak([p[0], p[1], z], [q[0], q[1], z], [q[0], q[1], v], [p[0], p[1], v]).vlak([u[0], u[1], v], [w[0], w[1], v], [w[0], w[1], z - 0.03], [u[0], u[1], z - 0.03]); }
  t.verf(tint(k, 1.02), MAT.steen).blok(x - b / 2 - 0.3, y0 - 0.2, z - 0.03, x + b / 2 + 0.3, y0, z + 0.16, 'a'); const d = b / (stijlen + 1), s = 0.05 + b * 0.008; t.verf(tint(k, 0.96), MAT.steen);
  for (let i = 1; i <= stijlen; i++) { const p = x - b / 2 + i * d; t.blok(p - s, y0, z, p + s, y0 + h, z + 0.07, 'aob'); } t.blok(x - b / 2, y0 + h * 0.5 - s, z, x + b / 2, y0 + h * 0.5 + s, z + 0.065, 'alr');
  for (let i = 0; i <= stijlen; i++) { const klein = booglijn({ x: x - b / 2 + (i + 0.5) * d, b: d, y0: 0, ys: y0 + h, spits: true }, 6); for (let j = 1; j < klein.length; j++) t.staaf([klein[j - 1][0], klein[j - 1][1], z + 0.035], [klein[j][0], klein[j][1], z + 0.035], s * 0.9, 4); }
  if (stijlen > 1) { const r = b * 0.17, c = y0 + h + b * 0.5; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, e = ((i + 1) / 12) * Math.PI * 2; t.staaf([x + Math.cos(a) * r, c + Math.sin(a) * r, z + 0.035], [x + Math.cos(e) * r, c + Math.sin(e) * r, z + 0.035], s * 0.9, 4); } }
}
/** Midden van de stadskraan op de kaderand, en de punt van de arm boven het water. */
export const KRAAN = { x: 80.6, y: -174.8, hoek: 0.785, punt: [74.5, -180.3] as [number, number] };
/** De stadskraan: nummer 27 op de kaart van Blaeu, aan de kaderand recht voor het Gasthuis. Hij stond er in 1429 al en tilde in juni 1668 de stenen voor de Waag uit het schip, dus het is nog dezelfde hoge, dichte kast als in 1450, nu zwart van de teer. */
export const bouwHaven = (w: Werk) => stadskraan(w, KRAAN.x, KRAAN.y, KRAAN.hoek, 0.62, false);
/** Wat er aan de kraan hangt: een blok blauwe steen in een strop van touw. De haak zit op de oorsprong, de onderkant 1,65 meter lager. */
export const HAAK = 1.65;
export function steenlast(t: Timmer) {
  const touw: Kleur = [150, 126, 88], steen: Kleur = [118, 124, 130], a = 0.62, b = 0.4, o = -HAAK, h = 0.72; t.verf([58, 54, 52], MAT.glans).ring(0, 0, 0.05, 0.05, -0.12, 0.16, 6).staaf([0, -0.1, 0], [0.13, -0.24, 0], 0.03, 5).staaf([0.13, -0.24, 0], [0.02, -0.33, 0], 0.03, 5);
  t.verf(steen, 0).blok(-a, o, -b, a, o + h, b, ''); t.verf(tint(steen, 1.16), 0).blok(-a - 0.012, o + h - 0.06, -b - 0.012, a + 0.012, o + h + 0.01, b + 0.012, '').blok(-a - 0.012, o - 0.01, -b - 0.012, a + 0.012, o + 0.05, b + 0.012, '');
  t.verf(touw, 0); for (const x of [-0.34, 0.34]) { t.blok(x - 0.03, o - 0.035, -b - 0.035, x + 0.03, o + h + 0.035, b + 0.035, 't'); for (const z of [-b - 0.01, b + 0.01]) t.staaf([x, o + h, z], [0, -0.3, 0], 0.026, 5); } t.staaf([a, o + 0.2, 0.2], [a + 0.5, o - 1.1, 0.5], 0.014, 4); // en een lijntje om hem recht te houden
}

/** Palen en een ligger langs de houten kanten: het Bolwerk, het Verlaat, de IJssel en de smalle sloten. */
export function bouwPalen(w: Werk, kade: Int16Array) {
  const t = w.vast; let s = 0, vx = NaN, vy = NaN, stuk = 0, r = dobbel(1), k: Kleur = EIK, hoog = 0.4, stap = 2.1;
  for (let i = 0; i < kade.length; i += 5) {
    const [ax, ay, bx, by] = [0, 1, 2, 3].map(j => kade[i + j] / 40), l = Math.hypot(bx - ax, by - ay); if (kade[i + 4] !== 3 || l < 0.01) continue; if (naastBaan(ax, ay) > 46) { vx = NaN; continue; }
    if (Math.hypot(ax - vx, ay - vy) > 0.3) { s = 0; stuk = 0; } vx = bx; vy = by; if (stuk <= 0) { r = dobbel(i + 3); stuk = 6 + r() * 9; k = tint(HOUT[Math.floor(r() * HOUT.length)], 0.62 + 0.2 * r()); hoog = 0.12 + r() * 0.5; stap = 1.7 + r() * 1.1; } stuk -= l;
    t.langs(ax, ay, 0, Math.atan2(by - ay, bx - ax)).verf(tint(k, 0.95), H.ligger).blok(-0.02, -0.12, -0.06, l + 0.02, 0.14, 0.2, 'lr'); s += l; if (s < stap) continue; s = 0;
    t.verf(tint(k, 0.8 + 0.3 * r()), H.nat).even(l / 2, 0, 0.26, (r() - 0.5) * 0.3, () => t.blok(-0.15, -2.2, -0.15, 0.15, hoog, 0.15, 'o')); if (r() < 0.1) t.verf([116, 98, 70], 0).ring(l / 2, 0.26, 0.2, 0.2, hoog * 0.4, hoog * 0.4 + 0.12, 7);
  }
}
