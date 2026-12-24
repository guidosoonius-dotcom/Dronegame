// Wie er in Amstelveen rondloopt, staat te praten, oversteekt en fietst. Zuivere rekenkunde, los van three.js; src/amstelveen/beeld/volk.ts tekent ze.
import leven from './data/leven.json';
import { licht, OVERSTEKEN, type P2 } from './kruisen';

export const WIE = { pak: 0, blazer: 1, rugzak: 2, jas: 3, grijs: 4, hijab: 5, puffer: 6, jogger: 7, wegwerker: 8, zorg: 9, vest: 10, trui: 11 } as const;
export const KLIP = { wandel: 0, slenter: 1, loop: 2, app: 3, ren: 4, praat: 5, klets: 6, bel: 7, kijk: 8, zwaai: 9, dans: 10, zit: 11, fiets: 12, wacht: 13 } as const;
/** De kleur (in licht) die het bovenstuk krijgt; null is zoals hij gemaakt is. */
export type Stof = readonly [number, number, number] | null;
/** Iemand. `klok` is hoe ver hij in zijn beweging is: meters bij wie loopt, seconden bij wie staat. `mix`: hoeveel van de tweede beweging. `trap`: hoe ver iemand gefietst heeft, of -1 zonder fiets. */
export interface Mens { wie: number; stof: Stof; maat: number; x: number; h: number; z: number; w: number; klip: number; klok: number; klip2: number; klok2: number; mix: number; trap: number; lak: number }
/** Waar de drone hangt: daar kijken mensen naar op. */
export interface Kijker { x: number; y: number; z: number }

const kans = (n: number, k: number) => { const v = Math.sin(n * 91.7 + k * 217.3) * 43758.5453; return v - Math.floor(v); }, kwart = Math.PI / 2, kort = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const NET: Stof[] = [null, null, null, [0.012, 0.016, 0.03], [0.022, 0.022, 0.025], [0.07, 0.07, 0.075], [0.014, 0.028, 0.02], [0.05, 0.03, 0.018], [0.16, 0.15, 0.14]], VRIJ: Stof[] = [null, null, [0.34, 0.19, 0.03], [0.26, 0.035, 0.025], [0.02, 0.1, 0.13], [0.03, 0.075, 0.03], [0.5, 0.45, 0.36], [0.016, 0.017, 0.02], [0.13, 0.22, 0.34], [0.2, 0.13, 0.26], [0.34, 0.1, 0.09]];
const VAST = new Set<number>([WIE.hijab, WIE.wegwerker, WIE.zorg, WIE.vest]), NETJES = new Set<number>([WIE.pak, WIE.blazer, WIE.grijs]);
const stof = (wie: number, n: number): Stof => { if (VAST.has(wie)) return null; const l = NETJES.has(wie) ? NET : VRIJ; return l[Math.floor(kans(n, 3) * l.length)]; };
const iemand = (wie: number, n: number, meer: Partial<Mens> = {}): Mens => ({ wie, stof: stof(wie, n), maat: 0.955 + 0.09 * kans(n, 4), x: 0, h: 0, z: 0, w: 0, klip: KLIP.kijk, klok: 0, klip2: KLIP.kijk, klok2: kans(n, 5) * 30, mix: 0, trap: -1, lak: Math.floor(kans(n, 6) * 7), ...meer });
/** Hoe iemand loopt en hoe hij erbij staat als hij wacht. */
const LOOP: Record<number, number> = { [WIE.pak]: KLIP.slenter, [WIE.blazer]: KLIP.wandel, [WIE.rugzak]: KLIP.app, [WIE.jas]: KLIP.wandel, [WIE.grijs]: KLIP.slenter, [WIE.hijab]: KLIP.wandel, [WIE.puffer]: KLIP.loop, [WIE.jogger]: KLIP.ren, [WIE.zorg]: KLIP.wandel, [WIE.vest]: KLIP.slenter, [WIE.trui]: KLIP.loop, [WIE.wegwerker]: KLIP.loop };
const STRAAT = [WIE.pak, WIE.blazer, WIE.rugzak, WIE.jas, WIE.grijs, WIE.hijab, WIE.puffer, WIE.trui, WIE.vest, WIE.jas, WIE.puffer, WIE.rugzak], FIETSERS = [WIE.trui, WIE.puffer, WIE.rugzak, WIE.blazer, WIE.jas, WIE.pak, WIE.hijab];

interface Halte { s: number; r: 1 | -1; kruis: number; fase: number; lang: number }
interface Loper { m: Mens; p: P2[]; af: number[]; lang: number; zij: number; s: number; r: 1 | -1; v: number; hard: number; weg: number; rust: number; keer: boolean; halte: Halte[]; n: number; hoog: Hoogte }
interface Staander { m: Mens; w: number; groet: number; klaar: number; schuw: number; vast: boolean }
interface Fietser { m: Mens; lijn: Lijn; s: number; v: number; hard: number; halte: Halte[]; hoog: Hoogte }
/** Hoe hoog het is langs een pad, elke halve meter, of null als het overal op straat ligt. Uitrekenen of iemand op het gebouw loopt kost te veel om elk beeld te doen. */
type Hoogte = Float32Array | null;
/** Een gesloten fietsroute, elke halve meter een punt. */
interface Lijn { x: Float32Array; y: Float32Array; n: number; lang: number }

function maakLijn(p: number[]): Lijn {
  const q: P2[] = []; for (let i = 0; i < p.length; i += 2) q.push([p[i] / 10, p[i + 1] / 10]); const s = [0]; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const lang = s[q.length], n = Math.round(lang / 0.5); let x = new Float32Array(n), y = new Float32Array(n); for (let i = 0, j = 0; i < n; i++) { const d = (i / n) * lang; while (s[j + 1] < d) j++; const t = (d - s[j]) / Math.max(s[j + 1] - s[j], 1e-6), a = q[j % q.length], b = q[(j + 1) % q.length]; x[i] = a[0] + (b[0] - a[0]) * t; y[i] = a[1] + (b[1] - a[1]) * t; }
  for (let k = 0; k < 12; k++) { const u = new Float32Array(n), v = new Float32Array(n); for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n; u[i] = (x[a] + 2 * x[i] + x[b]) / 4; v[i] = (y[a] + 2 * y[i] + y[b]) / 4; } x = u; y = v; } return { x, y, n, lang };
}
const op = (l: Lijn, r: Float32Array, s: number) => { const v = (((s % l.lang) + l.lang) % l.lang) * (l.n / l.lang), i = Math.floor(v) % l.n, j = (i + 1) % l.n; return r[i] + (r[j] - r[i]) * (v - Math.floor(v)); };

export class Volk {
  readonly mensen: Mens[] = [];
  /** Plek en draai van wie de hond uitlaat, voor src/stad/dieren.ts. */
  honden = new Float32Array(0); private uitlaters: Mens[] = [];
  private readonly lopers: Loper[] = []; private readonly staanders: Staander[] = []; private readonly fietsers: Fietser[] = []; private readonly vloer: (x: number, y: number) => number; private laatst = 0; private n = 0;

  /** `vloer`: hoe hoog je ergens staat. `eigen`: wandelaars die niet op de kaart staan (x, y, richting, lengte). `banken`: plekken om te zitten (x, y, hoogte erbij, waarheen je kijkt). */
  constructor(vloer: (x: number, y: number) => number, eigen: number[][], banken: number[][]) {
    this.vloer = vloer; const w = leven.wandelaars; for (let i = 0; i < w.length; i += 4) this.wandelaar(w[i] / 10, w[i + 1] / 10, w[i + 2] / 100, w[i + 3] / 10); for (const [x, y, hoek, lang] of eigen) this.wandelaar(x, y, hoek, lang);
    for (const o of OVERSTEKEN) this.overstekers(o); for (const [x, y, h, k] of banken) if (kans(this.n, 7) < 0.8) this.zet(iemand([WIE.trui, WIE.jas, WIE.puffer, WIE.hijab, WIE.grijs][this.n % 5], this.n, { x, h, z: -y, w: k, klip: KLIP.zit, klok: kans(this.n, 8) * 10 }));
    const lijnen = leven.fietslijnen.map(maakLijn), haltes = lijnen.map(l => this.haltes(l)), hoog = lijnen.map(l => this.profiel(l.x.map((x, i) => this.vloer(x, l.y[i])))); [...leven.rijders, ...leven.rijders.map(([l, s, v]) => [l, (s + 430) % 900, v * 0.94])].forEach(([l, start, vaart], i) => { const m = iemand(FIETSERS[i % FIETSERS.length], 500 + i, { klip: KLIP.fiets, klip2: KLIP.wacht, trap: 0 }); this.mensen.push(m); this.fietsers.push({ m, lijn: lijnen[l], s: (start / 900) * lijnen[l].lang, v: 4, hard: vaart / 10, halte: haltes[l], hoog: hoog[l] }); });
    for (let i = 0; i < 40; i++) this.tik(0.25, i * 0.25, null);
  }

  /** Iemand die blijft waar hij is. `vast`: draait zich niet om naar de drone. */
  zet(m: Mens, vast = m.klip === KLIP.zit) { this.mensen.push(m); this.staanders.push({ m, w: m.w, groet: 0, klaar: 0, schuw: kans(this.n++, 9), vast }); return m; }
  /** Een groepje in een kring, met de gezichten naar elkaar. `wie` kiest wie erbij staan. */
  kring(x: number, y: number, wie: number[], straal = 0.62, h = this.vloer(x, y), klips: number[] = [KLIP.praat, KLIP.klets, KLIP.kijk, KLIP.klets]) { const a0 = kans(this.n, 10) * 6; wie.forEach((p, i) => { const a = a0 + (i / wie.length) * 2 * Math.PI + 0.35 * (kans(this.n, 11) - 0.5), r = straal * (0.9 + 0.25 * kans(this.n, 12)); this.zet(iemand(p, 700 + this.n, { x: x + Math.cos(a) * r, z: -(y + Math.sin(a) * r), h, w: Math.atan2(-Math.cos(a), Math.sin(a)), klip: klips[i % klips.length], klok: kans(this.n, 13) * 12 })); }); }
  /** Losse mensen met een vaste houding. */
  los(wie: number, x: number, y: number, w: number, klip: number, meer: Partial<Mens> = {}, vast = false) { return this.zet(iemand(wie, 800 + this.n, { x, z: -y, h: this.vloer(x, y), w, klip, klok: kans(this.n, 14) * 9, ...meer }), vast); }

  /** Geeft bij elke plek de dichtstbijzijnde wandelaar een hond mee: iemand die alleen loopt, op straat en niet te hard. */
  laatUit(plekken: P2[]) {
    const vrij = this.lopers.filter(l => l.lang > 22 && l.hard < 2 && !l.zij && !l.hoog && !l.halte.length && !this.lopers.some(o => o !== l && o.n === l.n));
    for (const [x, y] of plekken) { let best = -1, ver = 60; vrij.forEach((l, i) => { const a = l.p[0], b = l.p[l.p.length - 1], d = Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y); if (d < ver) { ver = d; best = i; } }); if (best >= 0) this.uitlaters.push(vrij.splice(best, 1)[0].m); }
    this.honden = new Float32Array(this.uitlaters.length * 4); this.zetHonden(); return this.uitlaters.map((_, i) => ({ g: { plek: this.honden }, i }));
  }
  private zetHonden() { this.uitlaters.forEach((m, i) => { const o = i * 4, h = this.honden; h[o] = m.x; h[o + 1] = m.h; h[o + 2] = m.z; h[o + 3] = m.w; }); }

  private wandelaar(x: number, y: number, hoek: number, lang: number) {
    const n = this.n++, wie: number = STRAAT[Math.floor(kans(n, 1) * STRAAT.length)]; if (lang < 3) { this.zet(iemand(wie, n, { x, z: -y, h: this.vloer(x, y), w: hoek + kwart, klip: [KLIP.bel, KLIP.kijk, KLIP.klets, KLIP.praat][Math.floor(kans(n, 2) * 4)], klok: kans(n, 8) * 9 })); return; }
    const ren = lang > 24 && kans(n, 15) < 0.07, p: P2[] = [[x, y], [x + Math.cos(hoek) * lang, y + Math.sin(hoek) * lang]], hard = ren ? 3.1 + 0.6 * kans(n, 16) : 1.05 + 0.35 * kans(n, 16), s = kans(n, 17) * lang, r = kans(n, 18) < 0.5 ? 1 : -1; this.loper(ren ? WIE.jogger : wie, n, p, 0, hard, s, r, []); if (!ren && kans(n, 19) < 0.24) this.loper(STRAAT[Math.floor(kans(n, 20) * STRAAT.length)], n, p, 0.56, hard, s, r, []);
  }
  private profiel(h: Float32Array): Hoogte { return h.some(v => v !== 0) ? h : null; }
  private loper(wie: number, n: number, p: P2[], zij: number, hard: number, s: number, r: 1 | -1, halte: Halte[]) {
    const af = [0]; for (let i = 1; i < p.length; i++) af.push(af[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const m = iemand(wie, n * 3 + (zij ? 1 : 0), { klip: LOOP[wie], klip2: [KLIP.kijk, KLIP.bel, KLIP.kijk][n % 3] }); this.mensen.push(m); const l: Loper = { m, p, af, lang: af[p.length - 1], zij, s, r, v: hard, hard, weg: kans(n, 21) * 20, rust: 0, keer: false, halte, n, hoog: null }; this.lopers.push(l);
    l.hoog = this.profiel(Float32Array.from({ length: Math.ceil(l.lang * 2) + 1 }, (_, i) => { l.s = Math.min(i / 2, l.lang); this.plaats(l, 1); return this.vloer(m.x, -m.z); })); l.s = s; this.plaats(l, 1);
  }
  /** Drie of vier voetgangers per oversteek: ze wachten op groen, ook in de middenberm, en komen later weer terug. */
  private overstekers({ kruis, fase, delen, fiets }: (typeof OVERSTEKEN)[number]) {
    const a = delen[0][0], b = delen[delen.length - 1][1], z = fiets ? 3.7 : 0, l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], P = (q: P2, u: number): P2 => { const v = (q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1] + u, w = -(q[0] - a[0]) * d[1] + (q[1] - a[1]) * d[0] + z; return [a[0] + d[0] * v - d[1] * w, a[1] + d[1] * v + d[0] * w]; }, p = [P(a, -5), ...delen.flatMap(([q, r]) => [P(q, 0), P(r, 0)]), P(b, 5)];
    const af = [0]; for (let i = 1; i < p.length; i++) af.push(af[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const halte: Halte[] = delen.flatMap((_, i) => { const u = af[1 + i * 2], v = af[2 + i * 2]; return [{ s: u - 0.7, r: 1 as const, kruis, fase, lang: v - u }, { s: v + 0.7, r: -1 as const, kruis, fase, lang: v - u }]; });
    for (let i = 0; i < 4; i++) { const n = this.n++, r = i % 2 ? 1 : -1; this.loper(STRAAT[Math.floor(kans(n, 1) * STRAAT.length)], n, p, (kans(n, 22) - 0.5) * (fiets ? 1.4 : 2), 1.25 + 0.25 * kans(n, 16), r > 0 ? kans(n, 23) * 4 : af[p.length - 1] - kans(n, 23) * 4, r, halte); }
  }
  /** Waar een fietsroute bij een oversteek komt: daar staat een stoplicht. */
  private haltes(l: Lijn) {
    const uit: Halte[] = []; for (const o of OVERSTEKEN) if (o.fiets) for (const [p, q] of o.delen) for (const [a, b] of [[p, q], [q, p]] as const) { const lang = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / lang, dy = (b[1] - a[1]) / lang; for (let i = 0; i < l.n; i++) { const j = (i + 1) % l.n, d0 = (l.x[i] - a[0]) * dx + (l.y[i] - a[1]) * dy, d1 = (l.x[j] - a[0]) * dx + (l.y[j] - a[1]) * dy; if (d0 > 0 || d1 <= 0 || Math.abs((l.x[i] - a[0]) * dy - (l.y[i] - a[1]) * dx) > 4.5) continue; uit.push({ s: (i / l.n) * l.lang - 1.3, r: 1, kruis: o.kruis, fase: o.fase, lang }); } } return uit;
  }

  /** Zet iemand die loopt op zijn plek; `t`: hoeveel hij in deze stap mag draaien (1 is meteen goed). */
  private plaats(l: Loper, t: number) {
    const { m, p, af } = l; let i = 0; while (i < p.length - 2 && af[i + 1] < l.s) i++; const u = klem((l.s - af[i]) / Math.max(af[i + 1] - af[i], 1e-6), 0, 1), dx = (p[i + 1][0] - p[i][0]) / Math.max(af[i + 1] - af[i], 1e-6), dy = (p[i + 1][1] - p[i][1]) / Math.max(af[i + 1] - af[i], 1e-6); m.x = p[i][0] + (p[i + 1][0] - p[i][0]) * u - dy * l.zij; const y = p[i][1] + (p[i + 1][1] - p[i][1]) * u + dx * l.zij; m.z = -y; m.h = l.hoog ? l.hoog[Math.round(l.s * 2)] : 0;
    const r = l.keer && l.rust < 1.1 ? -l.r : l.r, doel = Math.atan2(dx * r, -dy * r); m.w += kort(doel - m.w) * t; m.klok = l.weg; m.mix = klem(1 - l.v / 0.55, 0, 1);
  }

  private tik(dt: number, klok: number, oog: Kijker | null) {
    for (const l of this.lopers) { let doel = l.hard; l.m.klok2 += dt;
      if (l.rust > 0) { doel = 0; l.rust -= dt; if (l.rust <= 0 && l.keer) { l.r = l.r > 0 ? -1 : 1; l.keer = false; } }
      else { for (const h of l.halte) { if (h.r !== l.r) continue; const d = (h.s - l.s) * l.r; if (d < -0.15 || d > 0.35) continue; const q = licht(h.kruis, h.fase, klok); if (q.kleur !== 2 || q.rest < (h.lang / l.hard) * 0.75) doel = 0; } if (l.r > 0 ? l.s > l.lang - 0.3 : l.s < 0.3) { doel = 0; l.keer = true; l.rust = 2.5 + 7 * kans(l.n, Math.floor(l.weg)); } }
      l.v += klem(doel - l.v, -4.5 * dt, 2.6 * dt); l.s = klem(l.s + l.r * l.v * dt, 0, l.lang); l.weg += l.v * dt; this.plaats(l, 1 - Math.exp(-dt * 4.5)); }
    for (const s of this.staanders) { const m = s.m; m.klok += dt; if (s.vast || !oog) continue; const dx = oog.x - m.x, dz = oog.z - m.z, d = Math.hypot(dx, dz, oog.y - m.h - 1.6); // wie de drone ziet, draait zich om en zwaait
      if (s.klaar > 0) s.klaar -= dt; else if (d < 17 && s.schuw < 0.45 && !s.groet) { s.groet = 5.2; m.klip2 = KLIP.zwaai; m.klok2 = 0; }
      if (s.groet > 0) { s.groet -= dt; m.klok2 += dt; if (s.groet <= 0) { s.groet = 0; s.klaar = 20 + 30 * s.schuw; } } m.mix = klem(m.mix + (s.groet > 0.5 ? dt : -dt) * 2.2, 0, 1); m.w += kort((s.groet > 0.5 ? Math.atan2(dx, dz) : s.w) - m.w) * (1 - Math.exp(-dt * 3)); }
    for (const f of this.fietsers) { const { lijn: l, m } = f; let doel = f.hard; for (const o of this.fietsers) { if (o === f || o.lijn !== l) continue; const g = (((o.s - f.s) % l.lang) + l.lang) % l.lang; if (g < 14) doel = Math.min(doel, Math.max(0, (g - 2.2) * 0.8 + o.v * 0.3)); }
      for (const h of f.halte) { const d = (((h.s - f.s) % l.lang) + l.lang) % l.lang; if (d > 16 || d < 0.05) continue; const q = licht(h.kruis, h.fase, klok); if (q.kleur !== 2 && d > (f.v * f.v) / 7 - 0.6) doel = Math.min(doel, Math.sqrt(Math.max(0, d - 0.15) * 3.2)); }
      const bocht = Math.abs(kort(Math.atan2(op(l, l.x, f.s + 5) - op(l, l.x, f.s + 3), op(l, l.y, f.s + 5) - op(l, l.y, f.s + 3)) - Math.atan2(op(l, l.x, f.s + 1) - op(l, l.x, f.s - 1), op(l, l.y, f.s + 1) - op(l, l.y, f.s - 1)))); doel = Math.min(doel, f.hard / (1 + bocht * 0.9)); f.v = Math.max(0, f.v + klem(doel - f.v, -3.6 * dt, 1.1 * dt)); f.s += f.v * dt; m.trap = f.s; m.klok = f.s; m.klok2 = 0; m.mix = klem(1 - f.v / 0.9, 0, 1);
      const x0 = op(l, l.x, f.s - 0.54), y0 = op(l, l.y, f.s - 0.54), x1 = op(l, l.x, f.s + 0.54), y1 = op(l, l.y, f.s + 0.54); m.x = (x0 + x1) / 2; const y = (y0 + y1) / 2; m.z = -y; m.h = f.hoog ? f.hoog[Math.floor(((((f.s % l.lang) + l.lang) % l.lang) * l.n) / l.lang) % l.n] : 0; m.w = Math.atan2(x1 - x0, -(y1 - y0)); }
  }

  /** Zet iedereen op zijn plek voor dit tijdstip. `klok` is de klok van de verkeerslichten, `oog` waar de drone hangt. */
  stap(tijd: number, klok: number, oog: Kijker | null) { const dt = tijd - this.laatst; this.laatst = tijd; if (dt > 0) { this.tik(Math.min(dt, 0.2), klok, oog); this.zetHonden(); } }
}
