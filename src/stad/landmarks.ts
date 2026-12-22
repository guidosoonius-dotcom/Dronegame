// Het Stadhuis en de toren van de Sint-Jan, met de hand gebouwd op hun echte plek en maat.
import { Matrix4 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';

const ZAND: Kleur = [160, 151, 135], LICHT: Kleur = [190, 182, 166], LEI: Kleur = [74, 92, 114], ROOD: Kleur = [178, 30, 44], WIT: Kleur = [246, 242, 234], GLAS: Kleur = [44, 50, 58], GOUD: Kleur = [236, 184, 74], DONKER: Kleur = [40, 38, 44], TUF: Kleur = [176, 154, 130], LOOD: Kleur = [112, 128, 146];
export interface Gat { x: number; b: number; onder: number; top: number; boog?: number; rond?: boolean; luik?: boolean; kruis?: boolean; galm?: boolean }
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
      k.verf(g.galm ? DONKER : GLAS, g.galm ? MAT.mat : op.glas ? MAT.glas : op.lood ? MAT.lood : MAT.ruit); for (let i = 0; i < n; i++) k.vlak([rand[i][0], g.onder, -diep], [rand[i + 1][0], g.onder, -diep], [rand[i + 1][0], rand[i + 1][1], -diep], [rand[i][0], rand[i][1], -diep]);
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
const nisbeeld = (k: Bouwer, x: number, y: number, z: number, m = 1) => {
  k.verf(LICHT, MAT.steen).romp([[y - 0.42 * m, 0.03, 0.03, z, x], [y - 0.1 * m, 0.2 * m, 0.18 * m, z, x], [y, 0.24 * m, 0.22 * m, z, x]], 6).schijf(x, y, z, 0.23 * m, 6);
  k.verf([190, 180, 158], MAT.steen).romp([[y, 0.17 * m, 0.15 * m, z, x], [y + 0.55 * m, 0.13 * m, 0.12 * m, z, x], [y + 0.95 * m, 0.17 * m, 0.13 * m, z, x], [y + 1.12 * m, 0.07 * m, 0.07 * m, z, x], [y + 1.2 * m, 0.085 * m, 0.09 * m, z, x], [y + 1.32 * m, 0.08 * m, 0.08 * m, z, x], [y + 1.4 * m, 0.01, 0.01, z, x]], 6).staaf([x + 0.19 * m, y, z + 0.1 * m], [x + 0.19 * m, y + 1.3 * m, z + 0.1 * m], 0.022 * m, 4);
  k.verf(LICHT, MAT.steen).ring(x, z, 0.24 * m, 0.27 * m, y + 1.55 * m, y + 1.72 * m, 6).ring(x, z, 0.24 * m, 0.02, y + 1.72 * m, y + 2.5 * m, 6).ring(x, z, 0.07 * m, 0.01, y + 2.42 * m, y + 2.62 * m, 4);
};

/** Wijzerplaat met gouden cijfers, die naar +z kijkt. */
const klok = (k: Bouwer, y: number, z: number, r: number, plaat: Kleur) => {
  k.verf(GOUD, MAT.glans).rondel(0, y, z, r * 1.07, 24).verf(plaat).rondel(0, y, z + 0.03, r, 24).verf(GOUD, MAT.glans);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, w = r * (i % 3 ? 0.035 : 0.055), h = r * 0.1, c = [Math.sin(a) * r * 0.82, y + Math.cos(a) * r * 0.82]; k.blok(c[0] - w, c[1] - h, z + 0.03, c[0] + w, c[1] + h, z + 0.06, 'a'); }
  k.staaf([0, y, z + 0.07], [r * 0.32, y - r * 0.42, z + 0.07], r * 0.04).staaf([0, y, z + 0.07], [-r * 0.74, y, z + 0.07], r * 0.028); // kwart voor vijf: dan staat de zon eind oktober zo laag in het zuidwesten
};

/** Midden van de voorgevel van het Stadhuis, op de kaart. */
export const STADHUIS = { x: 38.6, y: -0.6 };
/** Lampjes voor de kerst langs de dakrand, de trapgevels en de toren: x, hoogte, z en maat, ten opzichte van STADHUIS. */
export function stadhuisRanden(): [number, number, number, number][] {
  const l = Math.hypot(13, 40), a = [13 / l, 40 / l], uit: [number, number, number, number][] = [], zet = (x: number, y: number, z: number, r = 0.055) => uit.push([x * a[1] - z * a[0], y, x * a[0] + z * a[1], r]); // zelfde draai als in bouwStadhuis
  const W = 5.2, L = 41, E = 11, R = 18.5, n = 6, X = (i: number) => W - ((W - 1.7) * i) / n, Y = (i: number) => E + 1.1 + ((R + 0.7 - E - 1.1) * i) / (n - 1);
  for (const s of [-1, 1]) for (let i = 0, z = -1.1; z > -L + 1; z -= 0.46, i++) for (let j = 0; j <= [2, 0, 1, 0, 3, 1][i % 6]; j++) zet(s * (W + 0.4), E - 0.42 - j * 0.2, z, 0.045); // ijspegels onder de goot
  for (const z of [0.14, -L - 0.14]) for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const y0 = i ? Y(i - 1) : E + 0.3, y1 = Y(i); for (let y = y0 + 0.1; y < y1; y += 0.42) zet(s * X(i), y, z); for (let x = X(i) - 0.35; x > (i < n - 1 ? X(i + 1) : 0); x -= 0.42) zet(s * x, y1 + 0.22, z); }
  for (const s of [-1, 1]) for (const t of [0, -3.44]) for (let y = 11; y < 21.2; y += 0.55) zet(s * 1.96, y, 1.15 + 0.22 + t - (t ? 0.44 : 0)); // hoeken van de toren
  for (let k = 0; k < 5; k++) for (let i = 0; i < 12 - 2 * k; i++) { const b = (i / (12 - 2 * k)) * Math.PI * 2, r = [1.5, 0.98, 0.72, 0.5, 0.3][k]; zet(Math.cos(b) * r, [25.7, 27.4, 28.8, 30.3, 31.9][k], -0.57 + Math.sin(b) * r); }
  return uit;
}

export function bouwStadhuis(k: Bouwer, doek: Bouwer) {
  // plaatselijk: x naar rechts als je voor het bordes staat, z naar je toe, de voorgevel op z = 0
  const o = [STADHUIS.x, STADHUIS.y], l = Math.hypot(13, 40), ax = [13 / l, 40 / l], sx = [ax[1], -ax[0]], M = new Matrix4().set(sx[0], 0, -ax[0], o[0], 0, 1, 0, 0, -sx[1], 0, ax[1], -o[1], 0, 0, 0, 1);
  const W = 5.2, L = 41, E = 11, R = 18.5, S: [Kleur, number] = [ZAND, MAT.steen], hier = (b: Bouwer, x: number, y: number, z: number, draai: number) => b.matrix(M.clone().multiply(new Matrix4().makeRotationY(draai).setPosition(x, y, z)));
  const kop = (z: number, draai: number, voor: boolean) => { // trapgevel met pinakels, voor en achter
    hier(k, 0, 0, z, draai); const n = 6, X = (i: number) => W - ((W - 1.7) * i) / n, Y = (i: number) => E + 1.1 + ((R + 0.7 - E - 1.1) * i) / (n - 1);
    const ramen: Gat[] = []; for (const x of [-3.45, 3.45]) for (const [a, b] of [[1.2, 3.3], [4.6, 7.0], [7.9, 9.9]]) ramen.push({ x, b: 1.35, onder: a, top: b, boog: 0.35 });
    if (!voor) for (const [a, b] of [[0.4, 3.0], [4.6, 7.0], [7.9, 9.9]]) ramen.push({ x: 0, b: 1.35, onder: a, top: b, boog: 0.35 });
    wand(k, -W, W, 0, E, ramen, S);
    for (let i = 0; i < n; i++) { const b = i ? Y(i - 1) : E, t = Y(i), x = X(i); for (const q of [0]) { void q; k.verf(...S).vlak([-x, b, 0], [x, b, 0], [x, t, 0], [-x, t, 0]).vlak([x, b, -0.7], [-x, b, -0.7], [-x, t, -0.7], [x, t, -0.7]).vlak([x, b, 0], [x, b, -0.7], [x, t, -0.7], [x, t, 0]).vlak([-x, b, -0.7], [-x, b, 0], [-x, t, 0], [-x, t, -0.7]); } k.verf(LICHT, MAT.steen).blok(-x - 0.08, t, -0.78, x + 0.08, t + 0.12, 0.08); for (const s of [-1, 1]) pinakel(k, s * (x - 0.28), t + 0.12, -0.35, 0.17, 1.35); }
    k.verf(LICHT, MAT.steen); for (const y of [3.95, 7.35, E - 0.1]) k.blok(-W, y, 0, W, y + 0.2, 0.16, 'a');
    for (const s of [-1, 1]) { for (const y of [4.95, 8.15]) nisbeeld(k, s * 2.28, y, 0.24, 0.86); if (voor) nisbeeld(k, s * 4.62, 8.15, 0.24, 0.7); } if (!voor) for (const x of [-1.7, 1.7]) nisbeeld(k, x, 11.7, 0.24, 0.9);
    for (const y of [10.3, 3.45]) for (let i = 0; i < 26; i++) { const x = -W + 0.2 + ((2 * W - 0.4) * i) / 26, h = (2 * W - 0.4) / 52; k.verf(LICHT, MAT.steen); for (const [p, q] of [[0, 1], [1, 2], [2, 3], [3, 4]]) { const B = (t: number): [number, number, number] => [x + h - Math.cos((t / 4) * Math.PI) * h, y + Math.sin((t / 4) * Math.PI) * h * 1.5, 0.05]; k.vlak([B(p)[0], y + h * 2, 0.05], B(p), B(q), [B(q)[0], y + h * 2, 0.05]); } }
    for (const s of [-1, 1]) for (const [x, y] of [[2.35, 12.1], [2.35, 14.4]]) { k.verf(DONKER, MAT.ruit).vlak([s * x - 0.4, y, 0.02], [s * x + 0.4, y, 0.02], [s * x + 0.4, y + 1.1, 0.02], [s * x, y + 1.55, 0.02], [s * x - 0.4, y + 1.1, 0.02]); k.verf(LICHT, MAT.steen).blok(s * x - 0.5, y - 0.15, 0, s * x + 0.5, y, 0.12, 'a'); }
  };
  kop(0, 0, true); kop(-L, Math.PI, false);
  // lange zijden: drie rijen ramen met luiken
  for (const s of [-1, 1]) {
    hier(k, s * W, 0, s > 0 ? 0 : -L, (s * Math.PI) / 2); const n = 11, g: Gat[] = [];
    for (let i = 0; i < n; i++) { const x = (L * (i + 0.5)) / n; g.push({ x, b: 1.1, onder: 0.9, top: 3.0 }, { x, b: 1.1, onder: 4.5, top: 7.0, luik: true }, { x, b: 1.1, onder: 8.0, top: 9.9, luik: true }); }
    wand(k, 0, L, 0, E, g, S); k.verf(LICHT, MAT.steen).blok(0, 3.8, 0, L, 4.0, 0.14, 'a').blok(0, 7.45, 0, L, 7.6, 0.1, 'a').blok(0, E - 0.32, 0, L, E, 0.34, 'a');
    k.verf(ZAND, MAT.steen); for (let i = 0; i <= 30; i++) { const x = (L * i) / 30; k.blok(x - 0.1, E - 0.62, 0, x + 0.1, E - 0.32, 0.26, 'a'); }
    for (let i = 0; i <= n; i += 1) if (i % 2 === 0 || i === n) { const x = Math.min(L - 0.5, Math.max(0.5, (L * i) / n)); k.verf(ZAND, MAT.steen).blok(x - 0.22, 0, 0, x + 0.22, 8.6, 0.42, 'ao').vlak([x - 0.22, 8.6, 0.42], [x + 0.22, 8.6, 0.42], [x + 0.22, 9.5, 0], [x - 0.22, 9.5, 0]); }
    // dak en dakkapellen
    hier(k, 0, 0, 0, 0); const a: P = [s * (W + 0.25), E, -0.6], b: P = [s * (W + 0.25), E, -L + 0.6], c: P = [0, R, -L + 0.6], d: P = [0, R, -0.6]; k.verf(LEI, MAT.lei); if (s > 0) k.vlak(a, b, c, d); else k.vlak(b, a, d, c);
    for (const [rij, h, m] of [[[6, 13, 20.5, 28, 35], E + 1.0, 1], [[9.5, 17, 24.5, 31.5], E + 3.7, 0.72]] as [number[], number, number][]) for (const z of rij) {
      const x = W * (1 - (h - E) / (R - E)) + 0.15, w = 0.62 * m, t = 1.75 * m; hier(k, s * x, h, -z, (s * Math.PI) / 2);
      k.verf(WIT).blok(-w, 0, -t * 0.9, w, t, 0, 'ao').verf(GLAS, MAT.ruit).vlak([-w * 0.55, 0.15, 0.012], [w * 0.55, 0.15, 0.012], [w * 0.55, t - 0.15, 0.012], [-w * 0.55, t - 0.15, 0.012]);
      if (m === 1) k.verf(ROOD).blok(-w * 1.62, 0.1, -0.06, -w * 0.98, t - 0.1, 0.03, 'a').blok(w * 0.98, 0.1, -0.06, w * 1.62, t - 0.1, 0.03, 'a');
      k.verf(LEI, MAT.lei); const p = w + 0.14, n2: P = [0, t + 1.15 * m, -0.05]; k.drie([-p, t, 0.14], [p, t, 0.14], n2).vlak([p, t, 0.14], [p, t, -t * 0.95], [0, t + 1.15 * m, -t * 0.95], n2).vlak([-p, t, -t * 0.95], [-p, t, 0.14], n2, [0, t + 1.15 * m, -t * 0.95]); pinakel(k, 0, t + 1.1 * m, -0.05, 0.05, 0.5);
    }
  }
  hier(k, 0, 0, 0, 0); k.verf([150, 160, 172], MAT.glans).blok(-0.12, R - 0.08, -L + 0.7, 0.12, R + 0.12, -0.7); for (let i = 0; i < 26; i++) k.ring(0, -1.8 - i * 1.48, 0.09, 0.01, R + 0.12, R + 0.55, 4);
  for (const z of [-15.5, -29.5]) k.verf([164, 96, 72], MAT.baksteen).blok(-0.7, R - 1, z - 0.45, 0.7, R + 1.6, z + 0.45, 'o').verf(LICHT, MAT.steen).blok(-0.8, R + 1.6, z - 0.55, 0.8, R + 1.75, z + 0.55);
  // achtkantige hoektorens
  for (const [z, h, sp] of [[-0.1, E + 3, 4.4], [-L + 0.1, E + 2, 3.4]]) for (const s of [-1, 1]) {
    const x = s * W, r = z > -2 ? 0.85 : 0.62; k.verf(...S).ring(x, z, r, r, 0, h, 8); k.verf(LICHT, MAT.steen); for (const y of [3.95, 7.35, E - 0.1, h - 0.18]) k.ring(x, z, r + 0.12, r + 0.12, y, y + 0.2, 8).schijf(x, y + 0.2, z, r + 0.12);
    k.verf(DONKER, MAT.ruit); for (let i = 0; i < 8; i += 1) { const a = (i / 8) * Math.PI * 2 + Math.PI / 4 - Math.PI / 8 + 0.0, q = r * 0.925 + 0.02, c = Math.cos(a), t = Math.sin(a); for (const y of [5.2, 8.6, h - 1.9]) k.vlak([x + c * q + t * 0.12, y, z + t * q - c * 0.12], [x + c * q - t * 0.12, y, z + t * q + c * 0.12], [x + c * q - t * 0.12, y + 1.3, z + t * q + c * 0.12], [x + c * q + t * 0.12, y + 1.3, z + t * q - c * 0.12]); }
    k.verf(LEI, MAT.lei).ring(x, z, r + 0.2, 0.03, h, h + sp, 8); k.verf(GOUD, MAT.glans).ring(x, z, 0.13, 0.13, h + sp - 0.05, h + sp + 0.2, 6).ring(x, z, 0.03, 0.01, h + sp + 0.2, h + sp + 0.9, 4);
  }
  // middentoren met klok, galmgaten en spits
  const T = 1.72, voor = 1.15; hier(k, 0, 0, voor, 0);
  for (const s of [-1, 1]) for (const y of [6.6, 11.6]) nisbeeld(k, s * 1.32, y, 0.26, 0.82);
  wand(k, -T, T, 0, 21.4, [{ x: 0, b: 1.7, onder: 2.35, top: 5.0, boog: 0.7, kruis: false }, { x: 0, b: 1.7, onder: 6.3, top: 9.6, boog: 0.8 }, { x: 0, b: 1.7, onder: 11.4, top: 14.2, boog: 0.8 }], S, 0.5);
  for (const s of [-1, 1]) { hier(k, s * T, 0, voor, (s * Math.PI) / 2); const a = s > 0 ? 0 : -3.4; wand(k, a, a + 3.4, 0, 21.4, [{ x: a + 1.7, b: 1.1, onder: 18.2, top: 20.4, boog: 0.5 }], S, 0.4); }
  hier(k, 0, 0, voor - 3.4, Math.PI); wand(k, -T, T, 14, 21.4, [{ x: 0, b: 1.1, onder: 18.2, top: 20.4, boog: 0.5 }], S, 0.4);
  hier(k, 0, 0, voor - T, 0); k.verf(LICHT, MAT.steen);
  for (const y of [5.7, 10.4, 15.2, 17.4, 21.3]) k.blok(-T - 0.16, y, -T - 0.16, T + 0.16, y + 0.24, T + 0.16);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { k.verf(LICHT, MAT.steen).blok(s * T - 0.2, 0, t * T - 0.2, s * T + 0.2, 21.4, t * T + 0.2, 'o'); for (const y of [9.4, 14.6]) pinakel(k, s * (T + 0.12), y, t * (T + 0.12), 0.16, 1.9); pinakel(k, s * T, 21.55, t * T, 0.27, 3.2); }
  klok(k, 16.45, T + 0.06, 0.92, [34, 44, 66]);
  for (let i = 0; i < 4; i++) for (let j = -2; j <= 2; j++) { const a = (i * Math.PI) / 2, c = Math.cos(a), t = Math.sin(a), u = j * 0.62, q = T + 0.05; k.verf(LICHT, MAT.steen).ring(c * q - t * u, t * q + c * u, 0.08, 0.08, 21.55, 22.25, 4); if (j === 0) k.blok(c * q - Math.abs(t) * T - 0.07, 22.25, t * q - Math.abs(c) * T - 0.07, c * q + Math.abs(t) * T + 0.07, 22.4, t * q + Math.abs(c) * T + 0.07); }
  k.verf(ZAND, MAT.steen).ring(0, 0, 1.22, 1.22, 21.4, 25.4, 8); k.verf(DONKER, MAT.ruit); for (let i = 0; i < 8; i++) { const a = ((i + 1) / 8) * Math.PI * 2, c = Math.cos(a), t = Math.sin(a), q = 1.14; const p = (u: number, y: number): P => [c * q - t * u, y, t * q + c * u]; k.vlak(p(0.27, 22.4), p(-0.27, 22.4), p(-0.27, 24.3), p(0, 24.85), p(0.27, 24.3)); }
  k.verf(LICHT, MAT.steen).ring(0, 0, 1.42, 1.42, 25.3, 25.55, 8).schijf(0, 25.55, 0, 1.42); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; pinakel(k, Math.cos(a) * 1.32, 25.55, Math.sin(a) * 1.32, 0.1, 1.5); }
  k.verf(LEI, MAT.lei).ring(0, 0, 1.2, 0.66, 25.55, 28.4, 8).ring(0, 0, 0.66, 0.05, 28.4, 34.2, 8); k.verf(GOUD, MAT.glans).ring(0, 0, 0.05, 0.26, 34.0, 34.25, 8).ring(0, 0, 0.26, 0.05, 34.25, 34.5, 8).staaf([0, 34.4, 0], [0, 35.9, 0], 0.035).vlak([0, 35.5, 0], [0.75, 35.35, 0], [0.75, 35.75, 0], [0, 35.8, 0]);
  // bordes: dubbele trap met leuning en een baldakijn boven de deur
  hier(k, 0, 0, 0, 0); const H = 2.2, zv = 3.5, z0 = 1.15; k.verf(...S).blok(-1.75, 0, z0, 1.75, H, zv, 'oa'); k.verf(DONKER, MAT.ruit).vlak([-0.55, 0.05, zv + 0.012], [0.55, 0.05, zv + 0.012], [0.55, 1.2, zv + 0.012], [0, 1.65, zv + 0.012], [-0.55, 1.2, zv + 0.012]);
  for (const s of [-1, 1]) { const n = 10; for (let i = 0; i < n; i++) { const a = 1.75 + i * 0.34, h = H - (i + 1) * (H / (n + 1)); k.verf([204, 190, 164], MAT.steen); if (s > 0) k.blok(a, 0, z0 + 0.35, a + 0.34, h, zv, 'ol'); else k.blok(-a - 0.34, 0, z0 + 0.35, -a, h, zv, 'or'); if (i % 2 === 1) k.verf(LICHT, MAT.steen).ring(s * (a + 0.17), zv - 0.1, 0.06, 0.06, h, h + 0.85, 5); }
    k.verf(LICHT, MAT.steen).staaf([s * 1.75, H + 0.95, zv - 0.1], [s * 5.15, 0.95, zv - 0.1], 0.09); for (const [x, y] of [[1.75, H], [5.2, 0]]) k.blok(s * x - 0.17, y, zv - 0.27, s * x + 0.17, y + 1.15, zv + 0.07).ring(s * x, zv - 0.1, 0.17, 0.05, y + 1.15, y + 1.55, 6);
    k.ring(s * 1.2, zv - 0.25, 0.13, 0.11, H, H + 2.7, 8, 0, true); }
  k.verf(LICHT, MAT.steen); for (let i = -3; i <= 3; i++) k.ring(i * 0.44, zv - 0.1, 0.055, 0.055, H, H + 0.85, 5); k.blok(-1.75, H + 0.85, zv - 0.2, 1.75, H + 0.97, zv).blok(-1.6, H + 2.7, z0, 1.6, H + 3.0, zv + 0.05); k.verf(LEI, MAT.lei).vlak([-1.7, H + 3, zv + 0.15], [1.7, H + 3, zv + 0.15], [0.5, H + 4.3, z0 + 0.4], [-0.5, H + 4.3, z0 + 0.4]).vlak([1.7, H + 3, zv + 0.15], [1.7, H + 3, z0], [0.5, H + 4.3, z0], [0.5, H + 4.3, z0 + 0.4]).vlak([-1.7, H + 3, z0], [-1.7, H + 3, zv + 0.15], [-0.5, H + 4.3, z0 + 0.4], [-0.5, H + 4.3, z0]); for (const s of [-1, 1]) pinakel(k, s * 1.55, H + 3, zv, 0.11, 1.2);
  // lantaarns op het bordes en vlaggen in de kleuren van de stad
  for (const s of [-1, 1]) { k.verf(DONKER, MAT.glans).ring(s * 5.2, zv - 0.1, 0.05, 0.05, 1.5, 2.6, 6).verf([255, 224, 160], MAT.lamp).ring(s * 5.2, zv - 0.1, 0.14, 0.2, 2.6, 3.05, 6).verf(DONKER, MAT.glans).ring(s * 5.2, zv - 0.1, 0.25, 0.02, 3.05, 3.35, 6); }
  for (const s of [-1, 1]) { hier(doek, s * 3.45, 10.6, 0.15, 0); doek.verf([230, 226, 218], MAT.glans).staaf([0, 0, 0], [0, 1.6, 2.1], 0.035); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const p = (a: number, b: number): P => [0.05 * Math.sin(a * 6 + b), 0.25 + a * 1.3 - b * 0.55, 0.35 + a * 1.7]; doek.verf(i === 1 ? WIT : ROOD, MAT.doek).vlak(p(j / 5, i + 1), p((j + 1) / 5, i + 1), p((j + 1) / 5, i), p(j / 5, i)); } }
}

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
