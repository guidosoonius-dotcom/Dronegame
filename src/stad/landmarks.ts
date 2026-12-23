// Muren met echte gaten, beelden en klokken voor de met de hand gebouwde panden, en de toren van de Sint-Jan. Het Stadhuis staat in stadhuis.ts.
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';

const LICHT: Kleur = [190, 182, 166], ROOD: Kleur = [178, 30, 44], WIT: Kleur = [246, 242, 234], GLAS: Kleur = [44, 50, 58], GOUD: Kleur = [236, 184, 74], DONKER: Kleur = [40, 38, 44], TUF: Kleur = [176, 154, 130], LOOD: Kleur = [112, 128, 146];
export interface Gat { x: number; b: number; onder: number; top: number; boog?: number; rond?: boolean; luik?: boolean; kruis?: boolean; galm?: boolean; leeg?: boolean; dicht?: Kleur }
type P = [number, number, number];

/** Bovenrand van een gat, `d` meter naar buiten geschoven: recht, spits of rond. */
export function boogLijn(g: Gat, n: number, d = 0): [number, number][] {
  const h = g.b / 2 + d, bg = g.boog ?? 0; return Array.from({ length: n + 1 }, (_, i) => { if (g.rond) { const a = Math.PI * (1 - i / n), s = Math.cos(a); return [g.x + s * h, g.top - bg + Math.sin(a) * (bg + d)]; } const s = (i / n) * 2 - 1; return [g.x + s * h, g.top + d - bg * Math.pow(Math.abs(s), 1.8)]; });
}

/** Muur in het vlak z = 0 met echte gaten: glas ligt terug, dagkanten vangen licht. Gaten in één kolom hebben dezelfde breedte. */
export function wand(k: Bouwer, x0: number, x1: number, y0: number, y1: number, gaten: Gat[], steen: [Kleur, number], diep = 0.32, op: { hout?: Kleur; glas?: boolean; lood?: boolean } = {}) {
  const kol = new Map<number, Gat[]>(); for (const g of gaten) kol.set(g.x, [...(kol.get(g.x) ?? []), g]);
  let x = x0; const muur = () => k.verf(...steen);
  for (const [cx, rij] of [...kol].sort((a, b) => a[0] - b[0])) {
    const h = rij[0].b / 2, l = cx - h, r = cx + h; muur().vlak([x, y0, 0], [l, y0, 0], [l, y1, 0], [x, y1, 0]); x = r;
    let y = y0;
    for (const g of rij.sort((a, b) => a.onder - b.onder)) {
      muur().vlak([l, y, 0], [r, y, 0], [r, g.onder, 0], [l, g.onder, 0]);
      const bg = g.boog ?? 0, n = bg ? 8 : 1, rand = boogLijn(g, n);
      const boven = g.top + (bg ? 0.02 : 0);
      for (let i = 0; i < n; i++) { const [a, b] = [rand[i], rand[i + 1]]; if (bg) muur().vlak([a[0], a[1], 0], [b[0], b[1], 0], [b[0], boven, 0], [a[0], boven, 0]); muur().vlak([a[0], a[1], -diep], [b[0], b[1], -diep], [b[0], b[1], 0], [a[0], a[1], 0]); }
      muur().vlak([l, g.onder, -diep], [l, g.onder, 0], [l, rand[0][1], 0], [l, rand[0][1], -diep]).vlak([r, g.onder, 0], [r, g.onder, -diep], [r, rand[n][1], -diep], [r, rand[n][1], 0]).vlak([l, g.onder, 0], [r, g.onder, 0], [r, g.onder, -diep], [l, g.onder, -diep]);
      if (g.dicht) k.verf(g.dicht, MAT.steen); else k.verf(g.galm ? DONKER : GLAS, g.galm ? MAT.mat : op.glas ? MAT.glas : op.lood ? MAT.lood : MAT.ruit); if (!g.leeg) for (let i = 0; i < n; i++) k.vlak([rand[i][0], g.onder, -diep], [rand[i + 1][0], g.onder, -diep], [rand[i + 1][0], rand[i + 1][1], -diep], [rand[i][0], rand[i][1], -diep]);
      if (op.hout) k.verf(op.hout); else k.verf(LICHT, MAT.steen); const d = -diep + 0.07;
      if (g.galm) { // schuine borden in een galmgat
        k.verf([92, 88, 86], MAT.lei); for (let v = g.onder + 0.3; v < g.top - bg * 0.35; v += 0.52) { const m = h * (v < g.top - bg ? 1 : Math.pow((g.top - v) / bg, 0.55)); k.vlak([cx - m, v, -0.1], [cx + m, v, -0.1], [cx + m, v + 0.4, -diep + 0.04], [cx - m, v + 0.4, -diep + 0.04]).vlak([cx - m, v - 0.05, -0.1], [cx + m, v - 0.05, -0.1], [cx + m, v, -0.1], [cx - m, v, -0.1]); }
        k.verf(LICHT, MAT.steen).blok(cx - 0.09, g.onder, -0.2, cx + 0.09, g.top - 0.1, -0.02, 'ao');
      } else if (g.kruis !== false && g.rond) { // schuifraam met een waaier in de ronde top
        const y = g.top - bg, z = -diep + 0.05; k.blok(cx - 0.045, g.onder, -diep, cx + 0.045, y, d, 'a').blok(l, y - 0.05, -diep, r, y + 0.05, d, 'a').blok(l, (g.onder + y) / 2 - 0.035, -diep, r, (g.onder + y) / 2 + 0.035, d, 'a'); for (const a of [0.22, 0.5, 0.78]) k.staaf([cx, y, z], [cx + Math.cos(a * Math.PI) * h, y + Math.sin(a * Math.PI) * bg, z], 0.03, 3);
      } else if (g.kruis !== false && bg) { // twee spitse lichten met een rondje erboven
        const q = h / 2, voet = g.top - bg - 0.05, punt = g.top - bg * 0.42, z = -diep + 0.09, dik = 0.04; k.blok(cx - 0.05, g.onder, -diep, cx + 0.05, voet + 0.1, d, 'ao');
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const P = (t: number): P => [cx + s * q + (t * 2 - 1) * q, punt - (punt - voet) * Math.pow(Math.abs(t * 2 - 1), 1.8), z]; k.staaf(P(i / 6), P((i + 1) / 6), dik, 3); }
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2, r = bg * 0.27, y = g.top - bg * 0.34; k.staaf([cx + Math.cos(a) * r, y + Math.sin(a) * r, z], [cx + Math.cos(b) * r, y + Math.sin(b) * r, z], dik * 0.8, 3); }
        const dy = g.onder + (voet - g.onder) * 0.5; k.blok(l, dy - 0.045, -diep, r, dy + 0.045, d, 'alr');
      } else if (g.kruis !== false) { k.blok(cx - 0.05, g.onder, -diep, cx + 0.05, g.top - 0.05, d, 'ao'); const dy = g.onder + (g.top - bg - g.onder) * 0.62; k.blok(l, dy - 0.05, -diep, r, dy + 0.05, d, 'alr'); }
      if (op.hout) k.verf(LICHT, MAT.steen); k.blok(l - 0.1, g.onder - 0.14, 0, r + 0.1, g.onder, 0.12, 'a');
      if (g.luik) for (const s of [-1, 1]) { // rood met witte zandloper, het patroon van Gouda
        const a = s < 0 ? l - h - 0.06 : r + 0.06, e = s < 0 ? l - 0.06 : r + h + 0.06, b = g.onder, t = g.top - bg, m = (a + e) / 2, c = (b + t) / 2, z = 0.09;
        k.verf(ROOD).blok(a, b, 0, e, t, 0.07, 'a').verf(WIT).drie([a + 0.03, b + 0.05, z], [e - 0.03, b + 0.05, z], [m, c, z]).drie([e - 0.03, t - 0.05, z], [a + 0.03, t - 0.05, z], [m, c, z]);
      }
      y = boven;
    }
    muur().vlak([l, y, 0], [r, y, 0], [r, y1, 0], [l, y1, 0]);
  }
  muur().vlak([x, y0, 0], [x1, y0, 0], [x1, y1, 0], [x, y1, 0]);
}

const pinakel = (k: Bouwer, x: number, y: number, z: number, r: number, h: number) => { k.verf(LICHT, MAT.steen).ring(x, z, r, r * 0.9, y, y + h * 0.4, 4).ring(x, z, r * 1.35, r * 1.35, y + h * 0.4, y + h * 0.46, 4).ring(x, z, r * 0.95, 0.02, y + h * 0.46, y + h, 4); k.ring(x, z, r * 0.4, 0.01, y + h * 0.95, y + h * 1.12, 4); };

/** Een beeld in een nis: console, mantel, hoofd en een baldakijn met spitsje. Kijkt naar +z. */
export const nisbeeld = (k: Bouwer, x: number, y: number, z: number, m = 1) => {
  k.verf(LICHT, MAT.steen).romp([[y - 0.34 * m, 0.07 * m, 0.06 * m, z - 0.1 * m, x], [y - 0.2 * m, 0.15 * m, 0.13 * m, z - 0.06 * m, x], [y - 0.1 * m, 0.24 * m, 0.22 * m, z, x], [y, 0.25 * m, 0.23 * m, z, x]], 6).schijf(x, y, z, 0.23 * m, 6);
  k.verf([142, 126, 104]).romp([[y, 0.21 * m, 0.17 * m, z, x], [y + 0.5 * m, 0.15 * m, 0.13 * m, z, x], [y + 0.72 * m, 0.13 * m, 0.12 * m, z, x], [y + 0.96 * m, 0.21 * m, 0.13 * m, z, x], [y + 1.06 * m, 0.12 * m, 0.1 * m, z, x], [y + 1.1 * m, 0.055 * m, 0.055 * m, z, x]], 7).romp([[y + 1.09 * m, 0.05 * m, 0.05 * m, z + 0.01, x], [y + 1.2 * m, 0.095 * m, 0.1 * m, z + 0.01, x], [y + 1.33 * m, 0.09 * m, 0.095 * m, z + 0.01, x], [y + 1.38 * m, 0.11 * m, 0.11 * m, z + 0.01, x], [y + 1.44 * m, 0.02, 0.02, z + 0.01, x]], 7).staaf([x - 0.17 * m, y + 0.94 * m, z + 0.04 * m], [x - 0.04 * m, y + 0.68 * m, z + 0.2 * m], 0.05 * m, 5).staaf([x + 0.19 * m, y, z + 0.1 * m], [x + 0.19 * m, y + 1.3 * m, z + 0.1 * m], 0.022 * m, 4);
  k.verf(LICHT, MAT.steen).ring(x, z, 0.24 * m, 0.27 * m, y + 1.55 * m, y + 1.72 * m, 6).ring(x, z, 0.24 * m, 0.02, y + 1.72 * m, y + 2.5 * m, 6).ring(x, z, 0.07 * m, 0.01, y + 2.42 * m, y + 2.62 * m, 4);
};

/** Wijzerplaat met gouden cijfers, die naar +z kijkt. */
export const klok = (k: Bouwer, y: number, z: number, r: number, plaat: Kleur) => {
  k.verf(GOUD, MAT.glans).rondel(0, y, z, r * 1.07, 24).verf(plaat).rondel(0, y, z + 0.03, r, 24).verf(GOUD, MAT.glans);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, w = r * (i % 3 ? 0.035 : 0.055), h = r * 0.1, c = [Math.sin(a) * r * 0.82, y + Math.cos(a) * r * 0.82]; k.blok(c[0] - w, c[1] - h, z + 0.03, c[0] + w, c[1] + h, z + 0.06, 'a'); }
  k.staaf([0, y, z + 0.07], [r * 0.32, y - r * 0.42, z + 0.07], r * 0.04).staaf([0, y, z + 0.07], [-r * 0.74, y, z + 0.07], r * 0.028); // kwart voor vijf: dan staat de zon eind oktober zo laag in het zuidwesten
};

export function bouwSintJan(k: Bouwer) {
  const x = 49.3, z = 84.9, dr = 0.03, S: [Kleur, number] = [TUF, MAT.steen], hier = (dx: number, dz: number, hoek: number) => k.matrix(new Matrix4().makeRotationY(dr).setPosition(x, 0, z).multiply(new Matrix4().makeRotationY(hoek).setPosition(dx, 0, dz)));
  const B = 4.15; // romp van de toren, met diepe spitse galmgaten
  for (let i = 0; i < 4; i++) { const h = (i * Math.PI) / 2; hier(Math.sin(h) * B, Math.cos(h) * B, h); wand(k, -B, B, 0, 32.4, [-1, 1].flatMap(s => [{ x: s * 1.6, b: 1.45, onder: 12.2, top: 19.4, boog: 1.3, galm: true }, { x: s * 1.6, b: 1.45, onder: 22.6, top: 30.2, boog: 1.3, galm: true }]), S, 0.6); }
  hier(0, 0, 0); k.verf(LICHT, MAT.steen); for (const y of [10.8, 21, 31.3]) k.blok(-B - 0.25, y, -B - 0.25, B + 0.25, y + 0.35, B + 0.25); k.blok(-B - 0.4, 32.3, -B - 0.4, B + 0.4, 32.6, B + 0.4);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { k.verf(...S).blok(s * B - 0.6, 0, t * B - 0.6, s * B + 0.6, 21, t * B + 0.6, 'o').blok(s * B - 0.42, 21, t * B - 0.42, s * B + 0.42, 32.4, t * B + 0.42, 'o'); k.verf(LICHT, MAT.steen); for (let y = 0.6; y < 32; y += 1.5) { const r = y < 21 ? 0.64 : 0.46; k.blok(s * B - r, y, t * B - r, s * B + r, y + 0.72, t * B + r); } pinakel(k, s * (B + 0.05), 32.6, t * (B + 0.05), 0.42, 3.6); }
  k.verf(LICHT, MAT.steen); for (let i = 0; i < 4; i++) { const h = (i * Math.PI) / 2; hier(Math.sin(h) * (B + 0.1), Math.cos(h) * (B + 0.1), h); k.verf(LICHT, MAT.steen); for (let j = -6; j <= 6; j++) k.ring(j * 0.58, 0, 0.1, 0.1, 32.6, 33.5, 4); k.blok(-B, 33.5, -0.14, B, 33.68, 0.14); }
  hier(0, 0, 0); // trommel met lood bekleed, met op vier kanten de klok
  k.verf(LOOD, MAT.lei).ring(0, 0, 3.75, 3.6, 32.6, 38.3, 8).verf(LICHT, MAT.steen).ring(0, 0, 3.95, 3.95, 38.3, 38.65, 8).schijf(0, 38.65, 0, 3.95); for (let i = 0; i < 8; i++) { const b = ((i + 0.5) / 8) * Math.PI * 2; k.verf(LICHT, MAT.steen).ring(Math.cos(b) * 3.68, Math.sin(b) * 3.68, 0.2, 0.18, 32.6, 38.3, 5); pinakel(k, Math.cos(b) * 3.7, 38.65, Math.sin(b) * 3.7, 0.18, 1.9); }
  for (let i = 0; i < 4; i++) { hier(0, 0, (i * Math.PI) / 2); klok(k, 35.7, 3.52, 1.32, [38, 52, 84]); k.verf(LOOD, MAT.lei).drie([-1.55, 37.25, 3.62], [1.55, 37.25, 3.62], [0, 38.2, 3.62]); }
  hier(0, 0, 0); k.verf(LOOD, MAT.lei).ring(0, 0, 2.95, 2.95, 38.65, 44.2, 8); // open lantaarn met het carillon
  for (let i = 0; i < 8; i++) { const a = ((i + 1) / 8) * Math.PI * 2, c = Math.cos(a), t = Math.sin(a), q = 2.76, p = (u: number, y: number, r = 0): P => [c * (q + r) - t * u, y, t * (q + r) + c * u]; k.verf([24, 26, 32]).vlak(p(0.76, 39.4), p(-0.76, 39.4), p(-0.76, 42.4), p(0, 43.6), p(0.76, 42.4)); k.verf([190, 150, 80], MAT.glans); for (const [u, y, r] of [[0, 40.4, 0.4], [-0.4, 41.6, 0.24], [0.4, 41.6, 0.24]]) { const m = p(u, y, 0.04); k.ring(m[0], m[2], r, r * 0.45, y, y + r * 2, 7); } const b = ((i + 0.5) / 8) * Math.PI * 2; k.verf(LICHT, MAT.steen).ring(Math.cos(b) * 2.98, Math.sin(b) * 2.98, 0.2, 0.2, 38.65, 44.2, 5); pinakel(k, Math.cos(b) * 3.05, 44.5, Math.sin(b) * 3.05, 0.17, 1.7); }
  k.verf(LICHT, MAT.steen).ring(0, 0, 3.35, 3.35, 44.2, 44.5, 8).schijf(0, 44.5, 0, 3.35);
  k.verf(LOOD, MAT.lei).ring(0, 0, 2.9, 2.5, 44.5, 45.6, 8).ring(0, 0, 2.5, 1.35, 45.6, 47.2, 8).ring(0, 0, 1.35, 1.1, 47.2, 47.6, 8); k.verf([210, 200, 180], MAT.steen).ring(0, 0, 1.0, 1.0, 47.6, 49.8, 8).ring(0, 0, 1.25, 1.25, 49.8, 50, 8).schijf(0, 50, 0, 1.25); k.verf(LOOD, MAT.lei).ring(0, 0, 1.2, 0.7, 50, 51, 8).ring(0, 0, 0.7, 0.05, 51, 55.5, 8); k.verf(GOUD, MAT.glans).ring(0, 0, 0.06, 0.32, 55.3, 55.65, 8).ring(0, 0, 0.32, 0.06, 55.65, 56, 8).staaf([0, 55.8, 0], [0, 58, 0], 0.05).staaf([-0.5, 57.1, 0], [0.5, 57.1, 0], 0.04);
}
