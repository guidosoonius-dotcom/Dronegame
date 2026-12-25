// Het verkeer: de A9 rijdt door, in de straten houdt iedereen afstand, remt voor de bocht en stopt voor rood. Zuivere rekenkunde, los van three.js.
import verkeer from './data/verkeer.json';
import { licht, richting, STOPPEN, type P2 } from './kruisen';

export type Lak = readonly [number, number, number, number]; // kleur in licht, en hoeveel metaal erin zit; 2 is een bus: onder in kleur, boven wit
export const SOORT = { suv: 0, sedan: 1, station: 2, stad: 3, hatch: 4, bestel: 5, ambulance: 6, trekker: 7, lijnbus: 8, oplegger: 9 } as const;
/** Halve lengte per soort, zoals in tools/amstelveen/wagens.py. */
export const HALF = [2.48, 2.4, 2.45, 1.88, 2.13, 2.98, 2.98, 2.95, 5.35, 6.15];
export interface Wagen { soort: number; lak: Lak; plaat: number; x: number; h: number; z: number; w: number; helling: number; weg: number; stuur: number; vaart: number; rem: number; lampen: boolean; zwaai: boolean; knipper: number; droog?: boolean }

const kans = (n: number, k: number) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Wat er in Nederland rondrijdt: veel grijs, zwart en wit, af en toe een kleur. */
export const LAKKEN: Lak[] = [[0.74, 0.75, 0.75, 0], [0.74, 0.75, 0.75, 0], [0.4, 0.41, 0.43, 1], [0.4, 0.41, 0.43, 1], [0.13, 0.135, 0.145, 1], [0.13, 0.135, 0.145, 1], [0.05, 0.052, 0.058, 1], [0.012, 0.012, 0.014, 0], [0.012, 0.012, 0.014, 0], [0.016, 0.05, 0.15, 1], [0.03, 0.085, 0.2, 1], [0.3, 0.016, 0.018, 0], [0.028, 0.07, 0.05, 1], [0.4, 0.34, 0.25, 1], [0.09, 0.2, 0.28, 1], [0.46, 0.13, 0.015, 1]];
const NEUTRAAL: Lak = [0.62, 0.62, 0.62, 0], LIJN: Lak = [0.02, 0.13, 0.27, 2], BESTEL: Lak[] = [[0.74, 0.75, 0.75, 0], [0.74, 0.75, 0.75, 0], [0.4, 0.41, 0.43, 1], [0.05, 0.052, 0.058, 1], [0.016, 0.05, 0.15, 0], [0.42, 0.24, 0.02, 0]], TREKKER: Lak[] = [[0.7, 0.71, 0.72, 0], [0.02, 0.07, 0.22, 0], [0.34, 0.02, 0.02, 0], [0.03, 0.12, 0.09, 0], [0.45, 0.2, 0.02, 0]], ZEIL: Lak[] = [[0.7, 0.7, 0.68, 0], [0.62, 0.62, 0.6, 0], [0.05, 0.12, 0.3, 0], [0.36, 0.03, 0.03, 0], [0.12, 0.26, 0.16, 0], [0.55, 0.36, 0.04, 0]];
const personenwagen = (n: number) => { const k = kans(n, 5); return k < 0.24 ? SOORT.suv : k < 0.42 ? SOORT.sedan : k < 0.62 ? SOORT.station : k < 0.8 ? SOORT.stad : SOORT.hatch; };
/** Nummers vanaf 8 zijn gewone kentekens, in drie stukken door elkaar gehusseld; daaronder zitten de grapjes. */
export const maakWagen = (soort: number, n: number, meer: Partial<Wagen> = {}): Wagen => { const uit = (l: Lak[]) => l[Math.floor(kans(n, 1) * l.length)], s = soort === 0 ? personenwagen(n) : soort; return { soort: s, lak: s <= SOORT.hatch ? uit(LAKKEN) : s === SOORT.bestel ? uit(BESTEL) : s === SOORT.trekker ? uit(TREKKER) : s === SOORT.oplegger ? uit(ZEIL) : s === SOORT.lijnbus ? LIJN : NEUTRAAL, plaat: 8 + Math.floor(kans(n, 7) * 512), x: 0, h: 0, z: 0, w: 0, helling: 0, weg: kans(n, 9) * 90, stuur: 0, vaart: 0, rem: 0, lampen: false, zwaai: false, knipper: 0, ...meer }; };

/** Een rondje, om de anderhalve meter een punt. `h` is de hoogte, `mag` hoe hard je er mag gezien de bochten die komen. */
interface Baan { x: Float32Array; z: Float32Array; h: Float32Array; mag: Float32Array; n: number; stap: number; lang: number }
const STAP = 1.5, HARD = 12.8, DWARS = 2.3, AFREM = 1.7;

function maakBaan(p: number[], zij: number, glad: number, hoogte: (x: number, y: number) => number): Baan {
  const q: P2[] = []; for (let i = 0; i < p.length; i += 2) q.push([p[i] / 10, p[i + 1] / 10]); const s = [0]; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const lang = s[q.length], n = Math.round(lang / STAP), stap = lang / n; let x = new Float32Array(n), y = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++) { const d = i * stap; while (s[j + 1] < d) j++; const t = (d - s[j]) / Math.max(s[j + 1] - s[j], 1e-6), a = q[j % q.length], b = q[(j + 1) % q.length]; x[i] = a[0] + (b[0] - a[0]) * t; y[i] = a[1] + (b[1] - a[1]) * t; }
  for (let k = 0; k < glad; k++) { const u = new Float32Array(n), v = new Float32Array(n); for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n; u[i] = (x[a] + 2 * x[i] + x[b]) / 4; v[i] = (y[a] + 2 * y[i] + y[b]) / 4; } x = u; y = v; } // de knikken uit de kaart worden bochten
  const X = new Float32Array(n), Z = new Float32Array(n), h = new Float32Array(n), mag = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, dx = x[b] - x[a], dy = y[b] - y[a], l = Math.hypot(dx, dy) || 1; X[i] = x[i] - (dy / l) * zij; Z[i] = -(y[i] + (dx / l) * zij); h[i] = hoogte(X[i], -Z[i]); }
  for (let i = 0; i < n; i++) { const a = (i + n - 2) % n, b = (i + 2) % n, h0 = Math.atan2(X[i] - X[a], Z[i] - Z[a]), h1 = Math.atan2(X[b] - X[i], Z[b] - Z[i]), d = Math.abs(Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0))) / (2 * stap); mag[i] = Math.min(HARD, Math.max(3.2, Math.sqrt(DWARS / Math.max(d, 1e-4)))); }
  for (let k = 0; k < 2; k++) for (let i = n - 1; i >= 0; i--) mag[i] = Math.min(mag[i], Math.sqrt(mag[(i + 1) % n] ** 2 + 2 * AFREM * stap)); return { x: X, z: Z, h, mag, n, stap, lang };
}
const op = (b: Baan, r: Float32Array, s: number) => { const v = (((s % b.lang) + b.lang) % b.lang) / b.stap, i = Math.floor(v) % b.n, t = v - Math.floor(v), j = (i + 1) % b.n; return r[i] + (r[j] - r[i]) * t; };
/** Zet een wagen met beide assen op de baan: zo snijdt hij de bocht af zoals een echte. */
function zet(w: Wagen, b: Baan, s: number, as_ = HALF[w.soort] * 0.58) { const x0 = op(b, b.x, s - as_), z0 = op(b, b.z, s - as_), x1 = op(b, b.x, s + as_), z1 = op(b, b.z, s + as_), h0 = op(b, b.h, s - as_), h1 = op(b, b.h, s + as_); w.x = (x0 + x1) / 2; w.z = (z0 + z1) / 2; w.h = (h0 + h1) / 2; w.w = Math.atan2(x1 - x0, z1 - z0); w.helling = Math.atan2(h1 - h0, 2 * as_); const v = Math.atan2(op(b, b.x, s + as_ + 1.2) - x1, op(b, b.z, s + as_ + 1.2) - z1) - w.w; w.stuur = Math.max(-0.6, Math.min(0.6, Math.atan2(Math.sin(v), Math.cos(v)) * 1.3)); }

interface Rijder { w: Wagen; b: Baan; lijn: number; s: number; v: number; a: number; half: number; hard: number; halte: { s: number; kruis: number; fase: number }[]; ophang?: Wagen }
const TIK = 1 / 20, KINGPIN = 1.75, OPLEGGERAS = 7.7; // de oplegger hangt anderhalve meter achter het midden van de trekker en rijdt op zijn drie achterassen

/** Hoeveel er in de straten bij komen, bovenop wie in verkeer.json staat: [rondje, opzij, hoeveel]. Zo staat er bij elk rood licht wel een rijtje. */
const ERBIJ: [number, number, number][] = [[1, 0, 32], [2, 0, 10], [4, 0, 34]];

export class Verkeer {
  readonly wagens: Wagen[] = [];
  private readonly snel: Rijder[] = []; private readonly stad: Rijder[] = [];
  private klok = 0; private rest = 0; private laatst = 0;

  /** `hoogte` geeft de hoogte van de weg; `staat` zijn de geparkeerde auto's. */
  constructor(hoogte: (x: number, y: number) => number, staat: Wagen[]) {
    const banen = new Map<string, Baan>(), baan = (l: number, zij: number) => { const k = `${l},${zij}`; let b = banen.get(k); if (!b) banen.set(k, (b = maakBaan(verkeer.lijnen[l], zij / 10, l ? 20 : 4, l ? () => 0.03 : (x, y) => hoogte(x, y) + 0.05))); return b; };
    (verkeer.wie as number[][]).forEach(([l, zij, start, soort], n) => {
      const w = maakWagen([0, SOORT.bestel, SOORT.trekker, SOORT.lijnbus][soort], n, { lampen: true }), b = baan(l, zij), r: Rijder = { w, b, lijn: l, s: start, v: l ? 8 : [29, 25.5, 22][zij < 0 ? 2 : zij > 0 ? 0 : 1], a: 0, half: HALF[w.soort], hard: 0.9 + 0.2 * kans(n, 11), halte: l ? this.haltes(b) : [] };
      if (l) while (this.bezet(b, r.s)) r.s += 12;
      if (l === 2 && !this.wagens.some(q => q.zwaai)) { Object.assign(w, maakWagen(SOORT.ambulance, n, { lampen: true, zwaai: true })); r.half = HALF[w.soort]; r.hard = 1.12; }
      if (soort === 3 && !this.wagens.some(q => q.soort === SOORT.lijnbus)) w.plaat = 4; // één bus rijdt lijn 87
      this.wagens.push(w); if (soort === 2) { r.ophang = maakWagen(SOORT.oplegger, n + 7, { lampen: true }); this.wagens.push(r.ophang); } (l ? this.stad : this.snel).push(r);
    });
    ERBIJ.forEach(([l, zij, aantal], k) => { const b = baan(l, zij); for (let i = 0, n = 0; n < aantal && i < 400; i++) { // op een plek waar niemand in de buurt rijdt
      const nr = 900 + k * 100 + n, s = (i * 0.61803 * b.lang) % b.lang; if (this.bezet(b, s)) continue;
      const w = maakWagen(kans(nr, 3) < 0.12 ? SOORT.bestel : 0, nr, { lampen: true }); this.wagens.push(w); this.stad.push({ w, b, lijn: l, s, v: 8, a: 0, half: HALF[w.soort], hard: 0.88 + 0.2 * kans(nr, 11), halte: this.haltes(b) }); n++; } });
    this.wagens.push(...staat); for (let i = 0; i < 500; i++) this.tik(); this.zetNeer(0);
  }

  /** Rijdt er op die plek al iemand? */
  private bezet(b: Baan, s: number) { const x = op(b, b.x, s), z = op(b, b.z, s); return this.stad.some(r => Math.hypot(op(r.b, r.b.x, r.s) - x, op(r.b, r.b.z, r.s) - z) < 17); }
  /** Waar op dit rondje een stopstreep ligt voor wie die kant op rijdt. */
  private haltes(b: Baan) {
    const uit: Rijder['halte'] = []; for (const q of STOPPEN) { const [rx, ry] = richting(q), [ax, ay] = q.a, [bx, by] = q.b, l = Math.hypot(bx - ax, by - ay);
      for (let i = 0; i < b.n; i++) { const j = (i + 1) % b.n, d0 = (b.x[i] - ax) * rx + (-b.z[i] - ay) * ry, d1 = (b.x[j] - ax) * rx + (-b.z[j] - ay) * ry; if (d0 > 0 || d1 <= 0) continue; const u = ((b.x[i] - ax) * (bx - ax) + (-b.z[i] - ay) * (by - ay)) / l; if (u > -1.5 && u < l + 1.5) uit.push({ s: (i + -d0 / (d1 - d0)) * b.stap, kruis: q.kruis, fase: q.fase }); } } return uit.sort((p, q) => p.s - q.s);
  }

  /** Eén tel van een twintigste seconde voor iedereen in de straten. */
  private tik() {
    this.klok += TIK; const S = this.stad;
    for (const r of S) zet(r.w, r.b, r.s);
    for (const r of S) {
      const doel = op(r.b, r.b.mag, r.s + r.half) * r.hard, T = r.v; let gat = 1e3, dv = 0;
      for (const o of S) { if (o === r) continue; const dx = o.w.x - r.w.x, dz = o.w.z - r.w.z; if (dx * dx + dz * dz > 2500) continue; if (Math.cos(o.w.w - r.w.w) < -0.2) continue;
        for (let m = 3; m < 46; m += 4) { const px = op(r.b, r.b.x, r.s + m) - o.w.x, pz = op(r.b, r.b.z, r.s + m) - o.w.z, hx = Math.sin(o.w.w), hz = Math.cos(o.w.w), langs = px * hx + pz * hz, zij = Math.abs(px * hz - pz * hx); if (zij > 1.9 || Math.abs(langs) > o.half + 2) continue; const g = m - langs - r.half - o.half; if (g < gat && g > -3) { gat = g; dv = T - o.v * Math.max(0, Math.cos(o.w.w - r.w.w)); } break; } }
      if (!r.w.zwaai) for (const h of r.halte) { const d = (((h.s - r.s - r.half - 0.6) % r.b.lang) + r.b.lang) % r.b.lang; if (d > 60 || d >= gat) continue; const { kleur, rest } = licht(h.kruis, h.fase, this.klok); if (kleur === 2 || d < (T * T) / 6.4 || (kleur === 1 && d < T * rest * 0.85)) continue; gat = d + 1.9; dv = T; } // rood: de streep is een stilstaande auto
      const wil = 2 + T * 1.15 + (T * dv) / 4.4, a = 1.9 * (1 - (T / Math.max(doel, 0.5)) ** 4 - (Math.max(wil, 1.6) / Math.max(gat, 0.3)) ** 2); r.a = Math.max(-6, Math.min(1.9, a)); r.v = Math.max(0, T + r.a * TIK); r.s += r.v * TIK;
    }
  }

  /** Zet iedereen op zijn plek, `t` seconden na de laatste tel. */
  private zetNeer(t: number) {
    for (const r of this.stad) { zet(r.w, r.b, r.s + r.v * t); r.w.weg = r.s + r.v * t; r.w.vaart = r.v; r.w.rem = r.a < -0.5 || r.v < 0.15 ? 1 : 0; r.w.knipper = Math.abs(r.w.stuur) > 0.09 ? Math.sign(r.w.stuur) : 0; }
    for (const r of this.snel) { const s = r.s + r.v * (this.laatst % (r.b.lang / r.v)); zet(r.w, r.b, s); r.w.weg = s; r.w.vaart = r.v; const o = r.ophang; if (!o) continue;
      const sn = Math.sin(r.w.w), cs = Math.cos(r.w.w), kx = r.w.x - sn * KINGPIN, kz = r.w.z - cs * KINGPIN, ax = op(r.b, r.b.x, s - KINGPIN - OPLEGGERAS), az = op(r.b, r.b.z, s - KINGPIN - OPLEGGERAS), ah = op(r.b, r.b.h, s - KINGPIN - OPLEGGERAS); o.w = Math.atan2(kx - ax, kz - az); o.x = kx - Math.sin(o.w) * 5.15; o.z = kz - Math.cos(o.w) * 5.15; o.helling = Math.atan2(r.w.h - ah, OPLEGGERAS); o.h = r.w.h + (ah - r.w.h) * (5.15 / OPLEGGERAS); o.weg = s; o.vaart = r.v; }
  }

  /** Zet de klok op `tijd`. Loopt die terug of springt hij, dan gaat het verkeer gewoon door. */
  stap(tijd: number) { const dt = tijd - this.laatst; this.laatst = tijd; if (dt > 0 && dt < 60) { this.rest = Math.min(this.rest + dt, 0.3); while (this.rest >= TIK) { this.rest -= TIK; this.tik(); } } this.zetNeer(this.rest); }
  /** Zo laat is het voor de lichten. */
  get lichtklok() { return this.klok; }
}
