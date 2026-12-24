// Het handgebouwde figuur waar de piloot van gemaakt is (piloot.ts): acht soorten kleren, met een echt gezicht, handen, plooien en verschillende kleren. Kleuren krijgen per persoon een eigen tint in de shader.
// Benen, armen en het hoofd draaien daar ook; hier staat iedereen rechtop en kijkt naar +z.
import type { BufferGeometry } from 'three';
import { Bouwer, MAT, type Bult, type Kleur, type Schijf } from '../../stad/bouwer';
import type { Vorm } from '../../stad/mensen';

/** Een kleurseintje: rood zegt welk kledingstuk het is, groen hoe licht (0,8 is gewoon). De shader kiest er per persoon de kleur bij. */
const DEEL = { jas: 0, broek: 1, haar: 2, huid: 3, sjaal: 4, hemd: 5, schoen: 6, lip: 7, grijs: 8, zool: 9, laars: 10 } as const;
const v = (deel: keyof typeof DEEL, licht = 0.8): Kleur => [DEEL[deel], Math.round(Math.min(1, Math.max(0, licht)) * 255), 255];
const ZWART: Kleur = [26, 22, 24], TAS: Kleur = [58, 60, 66], LEER: Kleur = [112, 74, 48], KNOOP: Kleur = [54, 44, 38];

export { POSE, VORMEN } from '../../stad/mensen';
/** `dichtbij` heeft een gezicht, vingers en plooien, `ver` is dezelfde figuur in weinig vlakken en `grof` is er alleen voor de slagschaduw. */
export type Fijn = 'dichtbij' | 'ver' | 'grof';
interface Keuze { fijn?: Fijn; armen?: boolean; haar?: boolean; extra?: (b: Bouwer) => void }

const rond = (n: number, draai = 0) => Array.from({ length: n }, (_, i) => -Math.PI + ((i + draai) / n) * Math.PI * 2), PI = Math.PI;
const GEZICHT = [-2.6, -2.0, -1.45, -0.98, -0.62, -0.36, -0.15, 0, 0.15, 0.36, 0.62, 0.98, 1.45, 2.0, 2.6, PI], HOOFD8 = [-2.4, -1.6, -0.8, -0.28, 0.28, 0.8, 1.6, 2.4];
const bij = (x: number, m: number, b: number) => Math.exp(-(((x - m) / b) ** 2));

// hoofd: hoogte, halve breedte, halve diepte, naar voren
const KOP: Schijf[] = [[1.43, 0.06, 0.062, -0.012], [1.5, 0.053, 0.057, -0.004], [1.536, 0.055, 0.066, 0.008], [1.549, 0.052, 0.081, 0.018], [1.566, 0.062, 0.088, 0.017], [1.581, 0.067, 0.091, 0.015], [1.592, 0.07, 0.092, 0.014], [1.606, 0.073, 0.093, 0.013], [1.617, 0.075, 0.094, 0.012], [1.633, 0.078, 0.095, 0.01], [1.656, 0.08, 0.096, 0.008], [1.679, 0.081, 0.1, 0.007], [1.712, 0.08, 0.101, 0.002], [1.746, 0.071, 0.092, -0.004], [1.768, 0.046, 0.062, -0.007], [1.778, 0.004, 0.005, -0.007]];
const kopMaat = (y: number): [number, number, number] => { const i = Math.min(KOP.length - 2, Math.max(0, KOP.findIndex((_, j) => j === KOP.length - 1 || KOP[j + 1][0] >= y))), [a, b] = [KOP[i], KOP[i + 1]], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(n => (a[n] ?? 0) + ((b[n] ?? 0) - (a[n] ?? 0)) * t) as [number, number, number]; };

class Mens extends Bouwer {
  readonly fijn: Fijn; readonly k: number; // k: hoe groot het hoofd is
  constructor(fijn: Fijn, k: number) { super(); this.fijn = fijn; this.k = k; }
  get dicht() { return this.fijn === 'dichtbij'; }
  get zijden() { return this.dicht ? 14 : this.fijn === 'ver' ? 8 : 5; }
  /** Minder doorsneden als je verder weg bent. */
  dun(s: Schijf[], om = 2) { return this.dicht ? s : s.filter((_, i) => i === 0 || i === s.length - 1 || i % om === 0); }
  /** Rond de hals groeit een kinderhoofd mee. */
  groei(s: Schijf[]): Schijf[] { const k = this.k; return s.map(([y, rx, rz, dz = 0, dx = 0]) => (y > 1.5 ? [1.5 + (y - 1.5) * k, rx * k, rz * k, dz * k, dx * k] : [y, rx, rz, dz, dx])); }
  op(x: number, y: number, z: number): [number, number, number] { const k = this.k; return [x * k, 1.5 + (y - 1.5) * k, z * k]; }

  hoofd(baard: boolean) {
    const d = this.dicht, huid = v('huid', 0.8);
    this.verf(huid, MAT.lijf).net(this.groei(d ? KOP : KOP.filter((_, i) => [0, 1, 3, 5, 8, 11, 13, 15].includes(i))), d ? GEZICHT : this.fijn === 'ver' ? HOOFD8 : rond(5), !d ? (this.fijn === 'ver' ? (h, y) => ({ r: bij(h, 0, 0.5) * bij(y, 1.5 + 0.117 * this.k, 0.02 * this.k) * 0.014, k: baard && y < 1.5 + 0.098 * this.k && y > 1.52 && Math.abs(h) < 1.7 ? v('grijs', 0.66) : huid }) : undefined) : (h, y0) => {
      const y = y0 > 1.5 ? 1.5 + (y0 - 1.5) / this.k : y0, a = Math.abs(h); let r = 0, k: Kleur = huid;
      r += 0.031 * bij(h, 0, 0.12) * bij(y, 1.617, 0.011) + 0.018 * bij(h, 0, 0.1) * bij(y, 1.64, 0.016); // neus
      r -= 0.0075 * bij(a, 0.36, 0.16) * bij(y, 1.656, 0.013); r += 0.004 * bij(a, 0.3, 0.3) * bij(y, 1.679, 0.009) + 0.005 * bij(a, 0.68, 0.25) * bij(y, 1.628, 0.018); // oogkas, wenkbrauwboog en jukbeen
      r += 0.004 * bij(h, 0, 0.2) * (bij(y, 1.581, 0.006) + bij(y, 1.592, 0.005)) + 0.005 * bij(h, 0, 0.3) * bij(y, 1.562, 0.008); // lippen en kin
      if (y < 1.545) k = v('huid', 0.6); else if (bij(a, 0.62, 0.3) * bij(y, 1.622, 0.02) > 0.5) k = v('huid', 0.86); else if (a > 0.2 && a < 0.5 && Math.abs(y - 1.656) < 0.004) k = v('huid', 0.68);
      if (baard && a < 1.75 && y > 1.52 && y < 1.6 + 0.045 * Math.min(1, Math.max(0, (a - 0.5) / 0.9)) && !(a < 0.2 && y > 1.576 && y < 1.597)) { r += 0.008; k = v('grijs', a < 0.3 && y > 1.59 ? 0.62 : 0.74); }
      return { r: r * this.k, k };
    });
    if (this.fijn === 'grof') return this;
    for (const s of [-1, 1]) {
      const P = (h: number, y: number, uit: number): [number, number, number] => { const [rx, rz, dz] = kopMaat(y); return this.op(Math.sin(h) * (rx + uit), y, dz + Math.cos(h) * (rz + uit)); };
      const strook = (h0: number, h1: number, y0: number, y1: number, uit: number, scheef = 0) => { const [a, b] = s > 0 ? [h0, h1] : [-h1, -h0], t = (h: number) => (Math.abs(h) - h0) * scheef; this.vlak(P(a, y0 + t(a), uit), P(b, y0 + t(b), uit), P(b, y1 + t(b), uit), P(a, y1 + t(a), uit)); };
      if (!d) { this.verf([70, 50, 44], MAT.lijf); strook(0.24, 0.5, 1.65, 1.663, 0.003); continue; }
      const L2 = (y: number, h: number, r: number): [number, number, number] => { const q = P(h, y, r); return s > 0 ? q : [-q[0], q[1], q[2]]; }, vier = (...q: [number, number, number][]) => this.vlak(...(s > 0 ? q : q.reverse()));
      this.verf(v('lip', 0.74), MAT.lijf); vier(L2(1.5865, 0, 0.0058), L2(1.5905, 0.31, 0.0022), L2(1.592, 0.13, 0.0068), L2(1.5905, 0, 0.0066)); this.verf(v('lip', 0.92), MAT.lijf); vier(L2(1.5795, 0, 0.0052), L2(1.5815, 0.16, 0.0052), L2(1.5905, 0.31, 0.0022), L2(1.5865, 0, 0.0058)); this.verf(v('huid', 0.5), MAT.lijf); vier(L2(1.6085, 0.02, 0.022), L2(1.6085, 0.085, 0.018), L2(1.6115, 0.075, 0.0215), L2(1.6115, 0.025, 0.0245)); // lippen en neusgat
      const oog = 1.654; this.verf([236, 230, 222], MAT.lijf); { const n = 0.0005, L = s > 0 ? 0.22 : -0.52, R = s > 0 ? 0.52 : -0.22, m = (L + R) / 2; this.vlak(P(L, oog, n), P(m, oog - 0.0065, n), P(R, oog + 0.001, n), P(m, oog + 0.007, n)); }
      this.verf([58, 42, 34], MAT.lijf); strook(0.3, 0.42, oog - 0.006, oog + 0.0065, 0.0014); this.verf([44, 32, 30], MAT.lijf); strook(0.2, 0.54, oog + 0.0055, oog + 0.0095, 0.0022, -0.001);
      this.verf(v(baard ? 'grijs' : 'haar', 0.6), MAT.lijf); strook(0.17, 0.36, 1.6755, 1.6825, 0.0055, 0.018); strook(0.36, 0.56, 1.679, 1.6835, 0.0045, -0.006);
      this.verf(v('huid', 0.76), MAT.lijf).net([[1.61, 0.004, 0.006, 0.002], [1.62, 0.008, 0.013, 0], [1.645, 0.011, 0.021, -0.006], [1.664, 0.01, 0.019, -0.008], [1.672, 0.003, 0.007, -0.008]].map(([y, rx, rz, dz]): Schijf => { const [X, Y, Z] = this.op(s * 0.083, y, dz); return [Y, rx * this.k, rz * this.k, Z, X]; }), rond(6), h => ({ k: v('huid', Math.sin(h) * s > 0.3 ? 0.62 : 0.8) }));
    }
    return this;
  }

  /** Haar of een muts: groeit van een rand (per hoek een eigen hoogte) naar de kruin. */
  kap(kleur: (h: number, t: number) => Kleur, rand: (h: number) => number, dik: (h: number, t: number) => number, top = 1.793, onder?: (y: number) => [number, number, number]) {
    const T = this.dicht ? [0, 0.1, 0.32, 0.55, 0.74, 0.88, 0.97, 1] : this.fijn === 'ver' ? [0, 0.4, 0.75, 1] : [0, 0.6, 1], H = this.dicht ? GEZICHT : this.fijn === 'ver' ? HOOFD8 : rond(5);
    this.mat = MAT.lijf; const S: Schijf[] = T.map((_, i) => [i, 0, 0]);
    return this.net(S, H, (h, i) => {
      const t = T[i], b = rand(h), y = b + (top - b) * t, bol = 1.7, [rx, rz, dz] = y < 1.6 && onder ? onder(y) : kopMaat(Math.min(bol, y)), w = y > bol ? Math.max(0.03, Math.sqrt(Math.max(0, 1 - ((y - bol) / (top - bol)) ** 2))) : 1, u = t === 0 ? 0.001 : dik(h, t); // boven de slapen loopt het rond toe
      const [px, py, pz] = this.op(Math.sin(h) * (rx + u) * w, y, dz - (y > bol ? 0.004 : 0) + Math.cos(h) * (rz + u) * w);
      return { dx: px, dy: py - i, dz: pz, k: kleur(h, t) };
    });
  }
}

const streng = (deel: 'haar' | 'grijs') => (h: number, t: number) => v(deel, (Math.round(h * 5) % 2 ? 0.66 : 0.86) - (t < 0.05 ? 0.2 : 0));
const plooi = (deel: 'jas' | 'broek' | 'hemd' | 'sjaal', basis = 0.8, diep = 0.14, slag = 5, hoog = 13) => (h: number, y: number): Bult => { const g = Math.sin(h * slag + y * hoog) * 0.5 + Math.sin(h * 2 - y * hoog * 1.7) * 0.5; return { r: g * 0.004, k: v(deel, basis + g * diep) }; };

/** Been met een knie, een kuit en een zoom, plus een schoen of laars. */
function benen(b: Mens, deel: 'broek' | 'huid' | 'laars', wijd = 1) {
  for (const [s, mat] of [[-1, MAT.beenL], [1, MAT.beenR]] as const) {
    const w = (n: number) => n * wijd, kaal = deel !== 'broek', H = rond(b.dicht ? 9 : b.fijn === 'ver' ? 5 : 4, 0.5);
    b.verf(v('broek', kaal ? 0.62 : 0.8), mat).net(b.dun(kaal ? [[0.08, 0.036, 0.04, -0.008, s * 0.088], [0.2, 0.042, 0.05, -0.016, s * 0.088], [0.34, 0.052, 0.06, -0.014, s * 0.087], [0.47, 0.05, 0.056, 0.002, s * 0.086], [0.62, 0.062, 0.068, 0.004, s * 0.083], [0.92, 0.07, 0.084, 0, s * 0.07]]
      : [[0.055, w(0.061), w(0.074), -0.002, s * 0.09], [0.1, w(0.058), w(0.068), -0.006, s * 0.09], [0.2, w(0.056), w(0.062), -0.012, s * 0.089], [0.34, w(0.061), w(0.068), -0.012, s * 0.088], [0.45, w(0.059), w(0.066), 0.002, s * 0.087], [0.53, w(0.064), w(0.071), 0.006, s * 0.086], [0.68, w(0.076), w(0.084), 0.004, s * 0.084], [0.84, w(0.078), w(0.09), 0, s * 0.077], [0.94, 0.07, 0.084, -0.004, s * 0.068]]), H, b.dicht && !kaal ? (h, y) => { const zoom = y < 0.13 ? 0.1 : 0, knie = bij(y, 0.47, 0.07) * (Math.cos(h) < 0 ? -0.2 : 0.06), g = Math.sin(h * 3 + y * 22); return { r: g * (0.003 + zoom * 0.03), k: v('broek', 0.8 + g * (0.05 + zoom) + knie - (Math.sin(h) * s < -0.6 ? 0.12 : 0)) }; } : undefined);
    if (b.fijn === 'grof') continue;
    if (deel === 'laars') { b.verf(v('laars', 0.8), mat).net(b.dun([[0.0, 0.045, 0.125, 0.036, s * 0.089], [0.05, 0.047, 0.122, 0.034, s * 0.089], [0.1, 0.045, 0.075, 0.004, s * 0.088], [0.2, 0.05, 0.058, -0.012, s * 0.088], [0.33, 0.06, 0.068, -0.012, s * 0.087], [0.35, 0.058, 0.066, -0.012, s * 0.087]]), rond(b.dicht ? 9 : 6, 0.5), (h, y) => ({ k: v('laars', y < 0.02 ? 0.5 : 0.8 + 0.08 * Math.sin(h * 3 + y * 40)) })); continue; }
    b.verf(v('zool'), mat).net([[0, 0.046, 0.128, 0.04, s * 0.09], [0.024, 0.049, 0.132, 0.04, s * 0.09]], rond(b.dicht ? 9 : 6, 0.5), undefined, { hoekig: 2.5 });
    b.verf(v('schoen'), mat).net(b.dicht ? [[0.024, 0.047, 0.128, 0.039, s * 0.09], [0.052, 0.046, 0.12, 0.034, s * 0.09], [0.078, 0.043, 0.094, 0.018, s * 0.089], [0.1, 0.044, 0.062, -0.004, s * 0.088]] : [[0.024, 0.047, 0.125, 0.037, s * 0.09], [0.1, 0.042, 0.06, -0.002, s * 0.088]], rond(b.dicht ? 9 : 6, 0.5), (h, y) => ({ k: v('schoen', Math.cos(h) > 0.7 && y > 0.06 ? 0.95 : 0.76) }), { hoekig: 2.4 });
    if (b.dicht) b.verf(v('zool', 0.9), mat).vlak([s * 0.09 - 0.016, 0.076, 0.112], [s * 0.09 + 0.016, 0.076, 0.112], [s * 0.09 + 0.018, 0.1, 0.066], [s * 0.09 - 0.018, 0.1, 0.066]); // veters
  }
}

/** Arm die licht gebogen hangt, met een manchet, een hand en een duim. */
function arm(b: Mens, s: 1 | -1, dik = 1, bol = false) {
  const mat = s < 0 ? MAT.armL : MAT.armR, d = (n: number) => n * dik, H = rond(b.dicht ? 9 : b.fijn === 'ver' ? 5 : 4, 0.5);
  const S: Schijf[] = [[0.9, d(0.036), d(0.041), 0.022, s * 0.243], [0.93, d(0.04), d(0.045), 0.019, s * 0.243], [1.0, d(0.041), d(0.047), 0.01, s * 0.242], [1.08, d(0.045), d(0.051), 0.0, s * 0.239], [1.14, d(0.046), d(0.053), -0.004, s * 0.234], [1.21, d(0.049), d(0.056), -0.004, s * 0.226], [1.29, d(0.054), d(0.061), -0.002, s * 0.211], [1.35, d(0.053), d(0.061), 0, s * 0.199], [1.395, d(0.045), d(0.054), 0, s * 0.18], [1.42, d(0.026), d(0.036), 0, s * 0.156]];
  b.verf(v('jas'), mat).net(b.dun(S), H, b.dicht ? (h, y) => { if (bol) { const g = Math.sin(y * 62); return { r: g * 0.007, k: v('jas', 0.8 + g * 0.14) }; } const g = Math.sin(h * 2 * s + y * 38) * bij(y, 1.13, 0.09), z = Math.sin(h * 3 + y * 20) * 0.3; return { r: (g + z) * 0.004, k: v('jas', y < 0.915 ? 0.62 : 0.8 + g * 0.14 + z * 0.12 - (Math.sin(h) * s < -0.6 ? 0.16 : 0)) }; } : undefined);
  if (b.fijn === 'grof') return;
  if (!b.dicht) { b.verf(v('huid'), mat).net([[0.79, 0.012, 0.022, 0.034, s * 0.243], [0.85, 0.017, 0.036, 0.03, s * 0.243], [0.91, 0.024, 0.028, 0.022, s * 0.243]], rond(5)); return; }
  b.verf(v('huid'), mat).net([[0.758, 0.007, 0.016, 0.047, s * 0.238], [0.772, 0.011, 0.028, 0.045, s * 0.239], [0.805, 0.013, 0.034, 0.038, s * 0.243], [0.84, 0.016, 0.037, 0.032, s * 0.245], [0.872, 0.018, 0.031, 0.027, s * 0.245], [0.91, 0.022, 0.026, 0.022, s * 0.243]], [-2.4, -1.5, -0.7, 0, 0.7, 1.5, 2.4, PI], (h, y) => ({ k: v('huid', y < 0.81 ? (Math.abs(Math.cos(h)) > 0.55 ? 0.82 : 0.66) : 0.78) }));
  b.net([[0.79, 0.005, 0.006, 0.076, s * 0.236], [0.812, 0.009, 0.01, 0.075, s * 0.237], [0.845, 0.01, 0.012, 0.064, s * 0.24], [0.868, 0.006, 0.01, 0.05, s * 0.243]], rond(5));
}

/** Een open of dichte jas om de romp; `open` is hoe ver hij openvalt. */
function jas(b: Mens, s: Schijf[], open: number, f: (h: number, y: number) => Bult, kraag: 'revers' | 'staand' | 'capuchon' | 'geen') {
  const n = b.zijden, H = open ? Array.from({ length: n }, (_, i) => open + (i / (n - 1)) * (PI * 2 - open * 2)) : rond(n, 0.5), L = MAT.lijf, uit = b.dun(s);
  b.verf(v('jas'), L).net(uit, H, (h, y) => { const o = open && (h < open + 0.01 || h > PI * 2 - open - 0.01), q = f(h, y); return { ...q, r: (q.r ?? 0) + (o ? 0.006 : 0), k: o ? v('jas', 0.95) : q.k }; }, { hoekig: 2.3, open: !!open });
  if (!b.dicht) { if (kraag === 'capuchon' && b.fijn === 'ver') b.net([[1.38, 0.13, 0.06, -0.085], [1.47, 0.115, 0.07, -0.08], [1.52, 0.07, 0.03, -0.09]], rond(6)); return; }
  const V = (h: number, y: number, r: number): [number, number, number] => { const i = Math.max(0, s.findIndex((_, j) => j === s.length - 2 || s[j + 1][0] >= y)), t = Math.min(1, Math.max(0, (y - s[i][0]) / (s[i + 1][0] - s[i][0]))), M = (k: number) => (s[i][k] ?? 0) + ((s[i + 1][k] ?? 0) - (s[i][k] ?? 0)) * t, e = 2 / 2.3; return [Math.sign(Math.sin(h)) * Math.abs(Math.sin(h)) ** e * (M(1) + r), y, M(3) + Math.sign(Math.cos(h)) * Math.abs(Math.cos(h)) ** e * (M(2) + r)]; };
  for (const z of [-1, 1]) {
    const o = Math.max(open, 0.04), q = (...p: [number, number, number][]) => (z > 0 ? b.vlak(...p) : b.vlak(...p.map((x): [number, number, number] => [-x[0], x[1], x[2]]).reverse()));
    if (kraag === 'revers') { b.verf(v('jas', 0.98), L); q(V(o * 0.6, 1.2, 0.012), V(o + 0.42, 1.36, 0.014), V(o + 0.2, 1.4, 0.015), V(o + 0.12, 1.44, 0.016)); b.verf(v('jas', 0.9), L); q(V(o + 0.2, 1.4, 0.016), V(o + 0.62, 1.385, 0.016), V(1.2, 1.462, 0.014), V(o + 0.12, 1.452, 0.012)); }
    b.verf(v('jas', 0.58), L); q(V(0.66, 0.985, 0.0065), V(1.06, 0.998, 0.0065), V(1.06, 1.01, 0.0065), V(0.66, 0.997, 0.0065)); // zak
  }
  if (kraag === 'staand') b.verf(v('jas', 0.86), L).net([[1.42, 0.092, 0.084, 0.0], [1.46, 0.079, 0.082, 0.004], [1.505, 0.076, 0.083, 0.006], [1.508, 0.068, 0.074, 0.006]], Array.from({ length: 10 }, (_, i) => 0.22 + (i / 9) * (PI * 2 - 0.44)), undefined, { open: true });
  if (kraag === 'capuchon') b.verf(v('jas', 0.84), L).net([[1.33, 0.09, 0.03, -0.115], [1.37, 0.128, 0.056, -0.098], [1.43, 0.134, 0.082, -0.07], [1.485, 0.112, 0.088, -0.05], [1.515, 0.088, 0.066, -0.05], [1.5, 0.066, 0.045, -0.045]], rond(10, 0.5), h => ({ k: v('jas', 0.8 + 0.1 * Math.sin(h * 4)) })).verf(v('jas', 0.7), L).net([[1.4, 0.112, 0.094, 0.004], [1.45, 0.088, 0.088, 0.008], [1.48, 0.074, 0.078, 0.004]], rond(9));
  if (!open) b.verf(v('jas', 0.52), L).vlak(V(-0.03, s[0][0] + 0.02, 0.011), V(0.03, s[0][0] + 0.02, 0.011), V(0.03, 1.05, 0.011), V(-0.03, 1.05, 0.011)).vlak(V(-0.03, 1.05, 0.011), V(0.03, 1.05, 0.011), V(0.03, 1.26, 0.011), V(-0.03, 1.26, 0.011)).vlak(V(-0.03, 1.26, 0.011), V(0.03, 1.26, 0.011), V(0.03, 1.4, 0.012), V(-0.03, 1.4, 0.012)); // rits of sluiting
}

const ROMP: Record<'jas' | 'jack' | 'rok' | 'trui' | 'colbert' | 'winter' | 'kind', Schijf[]> = {
  jas: [[0.42, 0.212, 0.186, -0.004], [0.44, 0.216, 0.19, -0.004], [0.62, 0.196, 0.168], [0.8, 0.178, 0.148], [0.95, 0.163, 0.13], [1.04, 0.152, 0.12], [1.14, 0.16, 0.128, 0.004], [1.25, 0.176, 0.136, 0.006], [1.34, 0.182, 0.124], [1.4, 0.164, 0.108], [1.445, 0.112, 0.086, -0.004], [1.48, 0.066, 0.064, -0.004]],
  jack: [[0.79, 0.182, 0.142], [0.81, 0.188, 0.148], [0.9, 0.182, 0.14], [1.0, 0.168, 0.126], [1.1, 0.176, 0.13], [1.22, 0.194, 0.138, 0.004], [1.32, 0.2, 0.13, 0.002], [1.39, 0.18, 0.112], [1.44, 0.122, 0.09, -0.004], [1.48, 0.07, 0.066, -0.004]],
  rok: [[0.8, 0.186, 0.148], [0.82, 0.19, 0.152], [0.93, 0.16, 0.124], [1.03, 0.146, 0.114], [1.13, 0.154, 0.124, 0.004], [1.24, 0.17, 0.136, 0.008], [1.33, 0.176, 0.122, 0.002], [1.4, 0.156, 0.104], [1.445, 0.106, 0.084, -0.004], [1.48, 0.064, 0.062, -0.004]],
  trui: [[0.83, 0.172, 0.132], [0.85, 0.182, 0.142], [0.95, 0.168, 0.13], [1.05, 0.158, 0.122], [1.14, 0.162, 0.128, 0.004], [1.24, 0.174, 0.136, 0.007], [1.33, 0.182, 0.124, 0.002], [1.4, 0.162, 0.106], [1.445, 0.11, 0.086, -0.004], [1.48, 0.066, 0.064, -0.004]],
  colbert: [[0.74, 0.198, 0.164, 0.004], [0.76, 0.202, 0.168, 0.004], [0.9, 0.19, 0.152, 0.008], [1.02, 0.18, 0.15, 0.01], [1.14, 0.188, 0.152, 0.008], [1.25, 0.204, 0.148, 0.004], [1.34, 0.21, 0.132], [1.4, 0.186, 0.112], [1.445, 0.122, 0.09, -0.004], [1.485, 0.07, 0.066, -0.004]],
  winter: [[0.76, 0.186, 0.154], [0.775, 0.204, 0.174], [0.85, 0.206, 0.172], [0.92, 0.2, 0.166], [0.99, 0.198, 0.164], [1.06, 0.2, 0.166], [1.13, 0.204, 0.168], [1.2, 0.208, 0.168], [1.27, 0.21, 0.162], [1.34, 0.206, 0.148], [1.4, 0.182, 0.126], [1.45, 0.124, 0.1], [1.49, 0.082, 0.082]],
  kind: [[0.6, 0.232, 0.2], [0.62, 0.236, 0.204], [0.82, 0.208, 0.176], [1.0, 0.19, 0.156], [1.15, 0.184, 0.148, 0.004], [1.28, 0.184, 0.14, 0.002], [1.37, 0.166, 0.12], [1.44, 0.112, 0.092], [1.485, 0.072, 0.07]],
};

/** Eén mens. */
export function mens(vorm: Vorm = 'jack', { fijn = 'dichtbij', armen = true, haar = true, extra }: Keuze = {}): BufferGeometry {
  const b = new Mens(fijn, vorm === 'kind' ? 1.24 : 1), L = MAT.lijf, d = b.dicht, grof = fijn === 'grof', ruit = Math.PI * 2;
  benen(b, vorm === 'rok' || vorm === 'kind' ? 'laars' : 'broek', vorm === 'trui' ? 0.88 : vorm === 'colbert' || vorm === 'pet' ? 1.1 : 1);
  if (armen) for (const s of [-1, 1] as const) arm(b, s, vorm === 'winter' ? 1.26 : vorm === 'colbert' ? 1.1 : vorm === 'rok' || vorm === 'trui' ? 0.92 : 1.02, vorm === 'winter');
  b.hoofd(vorm === 'colbert');

  const romp = (deel: 'hemd' | 'broek', s: Schijf[]) => { if (!grof) b.verf(v(deel), L).net(b.dun(s), rond(d ? 10 : 6, 0.5), d ? plooi(deel, 0.8, 0.08) : undefined, { hoekig: 2.2 }); };
  if (vorm === 'jack') { romp('broek', [[0.78, 0.15, 0.108], [0.86, 0.158, 0.114], [0.95, 0.152, 0.11]]); romp('hemd', [[0.9, 0.156, 0.114], [1.04, 0.152, 0.116], [1.22, 0.168, 0.126], [1.36, 0.16, 0.11], [1.44, 0.09, 0.076], [1.475, 0.062, 0.064, -0.002]]); jas(b, ROMP.jack, 0.34, plooi('jas'), 'staand'); }
  else if (vorm === 'colbert') {
    romp('broek', [[0.76, 0.16, 0.12], [0.88, 0.168, 0.13], [0.98, 0.162, 0.13]]); romp('hemd', [[0.92, 0.166, 0.138, 0.004], [1.05, 0.166, 0.142, 0.008], [1.22, 0.176, 0.138, 0.004], [1.38, 0.16, 0.108], [1.45, 0.078, 0.076], [1.5, 0.064, 0.068]]); jas(b, ROMP.colbert, 0.2, plooi('jas', 0.8, 0.09), 'revers');
    if (d) { b.verf(v('sjaal', 0.8), L).vlak([-0.018, 1.41, 0.1], [0.018, 1.41, 0.1], [0.012, 1.445, 0.082], [-0.012, 1.445, 0.082]).vlak([-0.028, 1.06, 0.157], [0.028, 1.06, 0.157], [0.018, 1.41, 0.1], [-0.018, 1.41, 0.1]).verf(KNOOP, L).blok(0.03, 1.09, 0.156, 0.046, 1.106, 0.164, 'a').blok(0.034, 0.98, 0.158, 0.05, 0.996, 0.166, 'a'); }
  } else if (vorm === 'jas') {
    jas(b, ROMP.jas, 0, (h, y) => { const p = plooi('jas', 0.8, 0.08)(h, y), wijd = Math.max(0, (0.95 - y) / 0.5), g = Math.sin(h * 6); return { r: (p.r ?? 0) + g * 0.008 * wijd, k: v('jas', 0.8 + g * 0.1 * wijd - bij(y, 1.04, 0.03) * 0.12) }; }, 'revers');
    if (!grof) { b.verf(v('jas', 0.6), L).net([[1.02, 0.159, 0.127], [1.062, 0.158, 0.126]], rond(d ? 14 : 8, 0.5), undefined, { hoekig: 2.3 }); if (d) { b.verf([170, 140, 90], MAT.lijf).blok(-0.022, 1.018, 0.12, 0.022, 1.064, 0.136, 'a').verf(KNOOP, L); for (const y of [1.14, 1.24]) for (const x of [-0.045, 0.045]) b.rondel(x, y, 0.15, 0.011, 6); } }
  } else if (vorm === 'rok') { b.verf(v('broek'), L).net(b.dun([[0.42, 0.226, 0.2], [0.44, 0.228, 0.202], [0.6, 0.198, 0.172], [0.76, 0.172, 0.14], [0.88, 0.15, 0.116]]), rond(b.zijden, 0.5), (h, y) => { const g = Math.sin(h * 7), w = (0.9 - y) / 0.48; return { r: g * 0.012 * w, k: v('broek', 0.86 + g * 0.18 * w) }; }); jas(b, ROMP.rok, 0, plooi('jas', 0.8, 0.09), 'geen'); }
  else if (vorm === 'pet') { romp('broek', [[0.8, 0.156, 0.114], [0.9, 0.16, 0.118]]); jas(b, ROMP.jack, 0, plooi('jas', 0.8, 0.12), 'staand'); }
  else if (vorm === 'trui') { romp('broek', [[0.8, 0.152, 0.116], [0.9, 0.158, 0.12]]); jas(b, ROMP.trui, 0, (h, y) => (y < 0.87 ? { k: v('jas', 0.62) } : plooi('jas', 0.8, 0.13, 4, 11)(h, y)), 'capuchon'); if (d) { b.verf(v('jas', 0.68), L).vlak([-0.1, 0.92, 0.12], [0.1, 0.92, 0.12], [0.1, 0.99, 0.118], [0.07, 1.06, 0.124]).vlak([-0.1, 0.92, 0.12], [0.07, 1.06, 0.124], [-0.07, 1.06, 0.124], [-0.1, 0.99, 0.118]).verf([232, 226, 214], L); for (const s of [-1, 1]) b.staaf([s * 0.03, 1.42, 0.1], [s * 0.036, 1.29, 0.142], 0.004, 3); } }
  else if (vorm === 'winter') { romp('broek', [[0.74, 0.16, 0.12], [0.84, 0.166, 0.13]]); jas(b, ROMP.winter, 0, (_, y) => { const g = Math.cos(((y - 0.775) / 0.0705) * PI); return { r: 0.008 * g, k: v('jas', 0.82 + 0.16 * g) }; }, 'geen'); if (!grof) b.verf(v('jas', 0.7), L).net([[1.41, 0.168, 0.13, 0.002], [1.45, 0.128, 0.116, 0.004], [1.5, 0.104, 0.106, 0.006], [1.545, 0.096, 0.103, 0.004], [1.55, 0.082, 0.088, 0.004]], rond(d ? 10 : 6)); }
  else jas(b, ROMP.kind, 0, (h, y) => { const g = Math.sin(h * 5) * Math.max(0, (1.1 - y) / 0.5); return { r: g * 0.008, k: v('jas', 0.82 + g * 0.1) }; }, 'geen');

  // haar en hoofddeksels
  if (haar) {
    if (vorm === 'jack') b.kap(streng('haar'), h => { const a = Math.abs(h); return a < 0.5 ? 1.728 : a < 0.8 ? 1.712 : a < 1.2 ? 1.668 : a < 1.7 ? 1.662 : 1.572; }, (h, t) => 0.01 + 0.012 * Math.max(0, Math.cos(h)) * t + (Math.abs(h) > 1.7 ? 0.004 : 0), 1.803);
    else if (vorm === 'colbert') b.kap(streng('grijs'), h => { const a = Math.abs(h); return a < 0.5 ? 1.745 : a < 0.8 ? 1.722 : a < 1.2 ? 1.676 : a < 1.7 ? 1.66 : 1.585; }, () => 0.008, 1.79);
    else if (vorm === 'jas') { b.kap(streng('haar'), h => { const a = Math.abs(h); return a < 0.5 ? 1.724 : a < 0.8 ? 1.7 : a < 1.2 ? 1.65 : a < 1.7 ? 1.63 : 1.56; }, h => 0.012 + (Math.cos(h) < -0.5 ? 0.006 : 0), 1.796); if (!grof) b.verf(v('haar', 0.72), L).net([[1.66, 0.012, 0.012, -0.12], [1.675, 0.036, 0.034, -0.126], [1.705, 0.045, 0.042, -0.13], [1.735, 0.034, 0.032, -0.128], [1.75, 0.006, 0.006, -0.126]], rond(d ? 9 : 5), h => ({ k: v('haar', 0.72 + 0.14 * Math.sin(h * 3)) })); } // met een knot
    else if (vorm === 'trui') { b.kap(streng('haar'), h => { const a = Math.abs(h); return a < 0.5 ? 1.726 : a < 0.8 ? 1.704 : a < 1.2 ? 1.655 : a < 1.7 ? 1.64 : 1.585; }, () => 0.01, 1.798); if (!grof) b.verf(v('haar', 0.78), L).net(b.dun([[1.36, 0.004, 0.006, -0.156], [1.42, 0.022, 0.02, -0.158], [1.52, 0.032, 0.03, -0.156], [1.62, 0.034, 0.03, -0.142], [1.68, 0.026, 0.026, -0.12], [1.71, 0.012, 0.012, -0.1]]), rond(d ? 8 : 5), h => ({ k: v('haar', 0.76 + 0.16 * Math.sin(h * 3)) })); } // paardenstaart
    else if (vorm === 'rok') {
      b.kap(streng('haar'), h => { const a = Math.abs(h); return a < 0.5 ? 1.73 : a < 0.75 ? 1.7 : a < 1.1 ? 1.44 : 1.37; }, (h, t) => 0.016 + 0.01 * Math.sin(t * 9 + h * 2) * (t < 0.6 ? 1 : 0), 1.8, y => { const t = (1.6 - y) / 0.24; return [0.076 + 0.026 * t, 0.092 - 0.004 * t, 0.012 - 0.052 * t]; });
      b.kap((_, t) => v('sjaal', t < 0.2 ? 0.62 : 0.84), h => 1.716 + 0.012 * Math.cos(h), (h, t) => (t < 0.15 ? 0.014 : 0.05 * Math.sin(Math.min(1, t * 1.5) * PI) + 0.016 + 0.016 * Math.sin(h)), 1.822); // baret
    } else if (vorm === 'pet') {
      b.kap(streng('haar'), h => { const a = Math.abs(h); return a < 0.8 ? 1.715 : a < 1.7 ? 1.655 : 1.58; }, () => 0.007, 1.784); b.kap((h, t) => v('sjaal', t < 0.12 ? 0.62 : Math.abs(Math.sin(h * 1.5)) < 0.2 ? 0.68 : 0.82), h => 1.703 - 0.012 * Math.cos(h), () => 0.015, 1.808);
      if (!grof) { b.verf(v('sjaal', 0.72), L); const n = d ? 6 : 3; for (let i = 0; i < n; i++) { const [p, q] = [-0.75 + (1.5 * i) / n, -0.75 + (1.5 * (i + 1)) / n], P = (h: number, uit: number): [number, number, number] => [Math.sin(h) * (0.094 + uit * 0.2), 1.7 - uit * 0.16 - 0.012 * Math.sin(Math.abs(h)) * uit * 8, 0.004 + Math.cos(h) * (0.112 + uit)]; b.vlak(P(p, 0), P(p, 0.075), P(q, 0.075), P(q, 0)); } }
    } else if (vorm === 'winter') {
      b.kap(streng('haar'), h => (Math.abs(h) < 0.9 ? 1.71 : 1.56), () => 0.01, 1.78); b.kap((h, t) => v('sjaal', t < 0.35 ? (Math.round(h * 6) % 2 ? 0.66 : 0.8) : 0.84 + 0.08 * Math.sin(h * 6)), h => 1.692 - (Math.abs(h) > 1.2 ? 0.03 : 0), (_, t) => (t < 0.35 ? 0.024 : 0.017), 1.832); if (!grof) b.verf(v('sjaal', 0.95), L).net([[1.82, 0.012, 0.012], [1.845, 0.034, 0.034], [1.875, 0.028, 0.028], [1.888, 0.004, 0.004]], rond(d ? 8 : 5), h => ({ r: 0.004 * Math.sin(h * 4) })); // muts met een pompon
    } else { b.kap(streng('haar'), h => { const a = Math.abs(h); return a < 0.8 ? 1.712 : a < 1.7 ? 1.64 : 1.56; }, () => 0.014, 1.796); if (!grof) b.verf(v('jas', 0.74), L).net(b.dun([[1.36, 0.1, 0.03, -0.12], [1.41, 0.142, 0.07, -0.1], [1.48, 0.15, 0.1, -0.08], [1.535, 0.12, 0.08, -0.085], [1.55, 0.09, 0.05, -0.09]]), rond(d ? 10 : 6)); }
  }
  if (!grof) {
    if (vorm === 'jas' || vorm === 'rok') b.verf(v('sjaal'), L).net(b.dun([[1.4, 0.106, 0.096, 0.012], [1.425, 0.12, 0.11, 0.014], [1.46, 0.116, 0.11, 0.014], [1.495, 0.096, 0.098, 0.01], [1.52, 0.078, 0.084, 0.008], [1.515, 0.062, 0.066, 0.006]]), rond(d ? 12 : 7, 0.5), (h, y) => { const g = Math.sin(h * 2 + y * 70); return { r: g * 0.007, k: v('sjaal', 0.8 + g * 0.16) }; }).net([[1.1, 0.034, 0.012, 0.15, 0.052], [1.13, 0.036, 0.014, 0.151, 0.052], [1.3, 0.034, 0.016, 0.148, 0.046], [1.44, 0.03, 0.02, 0.116, 0.034]], rond(6), (_, y) => ({ k: v('sjaal', y < 1.11 ? 0.6 : Math.sin(y * 60) > 0.3 ? 0.68 : 0.86) }));
    if (vorm === 'pet') { b.verf(TAS, L).net(b.dun([[0.99, 0.11, 0.05, -0.19], [1.02, 0.135, 0.075, -0.195], [1.14, 0.14, 0.086, -0.198], [1.3, 0.136, 0.078, -0.192], [1.4, 0.11, 0.05, -0.175], [1.43, 0.06, 0.02, -0.16]]), rond(d ? 10 : 6), (h, y) => ({ k: [58 + 16 * Math.sin(h * 3 + y * 9), 60 + 16 * Math.sin(h * 3 + y * 9), 66 + 16 * Math.sin(h * 3 + y * 9)].map(Math.round) as unknown as Kleur }), { hoekig: 2.8 }); if (d) { b.verf([84, 86, 92], L).blok(-0.09, 1.04, -0.3, 0.09, 1.2, -0.27, 'v'); for (const s of [-1, 1]) for (const [y0, z0, y1, z1, x0, x1] of [[1.06, 0.142, 1.24, 0.15, 0.128, 0.122], [1.24, 0.15, 1.36, 0.138, 0.122, 0.11], [1.36, 0.138, 1.45, 0.06, 0.11, 0.1]] as const) b.vlak([s * x0 - 0.018, y0, z0], [s * x0 + 0.018, y0, z0], [s * x1 + 0.018, y1, z1], [s * x1 - 0.018, y1, z1]); } }
    if (vorm === 'jas') b.verf(LEER, MAT.armR).blok(0.215, 0.44, -0.12, 0.29, 0.68, 0.15).staaf([0.252, 0.68, -0.05], [0.246, 0.8, 0.03], 0.007, 3).staaf([0.252, 0.68, 0.09], [0.246, 0.8, 0.05], 0.007, 3);
    if (vorm === 'colbert' && d) { b.verf(ZWART, L); for (const s of [-1, 1]) { const m: [number, number, number] = [s * 0.036, 1.654, 0.112]; for (let i = 0; i < 8; i++) { const p = (i / 8) * ruit, q = ((i + 1) / 8) * ruit, P = (h: number, r: number): [number, number, number] => [m[0] + Math.cos(h) * r * 1.1, m[1] + Math.sin(h) * r, m[2] - Math.abs(m[0] + Math.cos(h) * r) * 0.22]; b.vlak(P(p, 0.018), P(p, 0.0215), P(q, 0.0215), P(q, 0.018)); } b.staaf([s * 0.06, 1.66, 0.1], [s * 0.086, 1.655, 0], 0.0025, 3); } b.staaf([-0.014, 1.658, 0.11], [0.014, 1.658, 0.11], 0.0025, 3); } // bril
  }
  extra?.(b); return b.bouw();
}

/** Wat de shader nodig heeft: `beweeg` zet de pas, de armzwaai, de houding en het hoofd, `kleedAan` kiest de kleuren. `kijk` is waar de drone is: wie hem ziet aankomen, kijkt op. */
export const mensGlsl = /* glsl */ `
void draai(inout vec3 p, inout vec3 n, float h, float a){ float c=cos(a), s=sin(a), y=p.y-h; p.yz=vec2(h+y*c+p.z*s,p.z*c-y*s); n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s); }
void wend(inout vec3 p, inout vec3 n, float a){ float c=cos(a), s=sin(a); p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x); n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x); }
uniform float uSneeuw;
void beweeg(inout vec3 p, inout vec3 n, float m, vec4 plek, inout float maat, float tijd, vec3 kijk){
  float st=floor(maat*.5); maat-=st*2.; if(m<29.5||m>37.5) return; // ook een bril of zender heeft de gewone maat nodig
  if(m>36.5){ float w=tijd*(maat>1.5?17.:34.)+fract(maat*791.7)*6.28, a=plek.w>18.?.22:.12+.85*sin(w), x=abs(p.x); p.y+=x*sin(a)+max(x-.17,0.)*(plek.w>18.?-.12:.45*sin(w-1.1)); p.x*=cos(a); return; } // vleugels: klappen of zweven
  if(m>34.5){ if(p.y<.28) draai(p,n,.28,sin(dot(plek.xz,vec2(sin(plek.w),cos(plek.w)))*7./maat+(m>35.5?3.1416:0.))*.55); return; } // hondenpoten
  bool rent=st>5.5, fiets=st>2.5&&st<3.5, duwt=st>3.5&&st<4.5&&uSneeuw<.5; float wie=fract(maat*431.7), z=st<.5||(st>3.5&&st<4.5)||rent?1.:0., zit=st>1.5&&st<2.5?1.:0., f=rent?tijd*11.+wie*40.:dot(plek.xz,vec2(sin(plek.w),cos(plek.w)))*4.1/maat, sf=sin(f), doet=st>4.5&&!rent?sin(tijd*2.4+plek.x*3.):0.; // de pas volgt de afgelegde weg, zo schuiven voeten niet
  float rust=sin(tijd*1.3+plek.x*7.), hoog=p.y; if(p.y<1.47) p.x*=mix(.95,1.07,wie);
  if(m<31.5){ float h=f+(m>30.5?3.1416:0.), s=sin(h), c=cos(h), heup=(s*.43+.03)*z, knie=(.98*pow(max(c,0.),1.6)+.10*max(-c,0.))*z, voet=.34*max(s,0.)*max(s,0.)-.72*pow(max(-s,0.),3.)-.3*max(c,0.)*max(-s,0.); // zwaai, buig, en rol af van hiel naar teen
    if(rent){ heup*=1.35; knie*=1.25; } if(zit>.5){ heup=1.42; knie=1.46; } float enkel=z*(voet-heup+knie);
    if(fiets){ float w=tijd*4.6+wie*40.+(m>30.5?3.1416:0.); vec2 v=vec2(.02+.17*sin(w),-.605+.17*cos(w)); float d=min(length(v),.812); heup=atan(v.x,-v.y)+acos(clamp((.0042+d*d)/(.82*d),-1.,1.)); knie=3.1416-acos(clamp((.3321-d*d)/.3321,-1.,1.)); enkel=knie-heup+.12*sin(w); } // de voet blijft op de trapper
    if(hoog<.17) draai(p,n,.085,enkel*smoothstep(.16,.085,hoog)); draai(p,n,.49,-knie*smoothstep(.56,.42,hoog)); draai(p,n,.9,heup); p.z+=z*(m>30.5?-1.:1.)*sf*.02; }
  else if(m<33.5){ float s=sin(f+(m>32.5?0.:3.1416)), g=(s*.40-.02)*z+(1.-z)*rust*.03+zit*.5, elleboog=(.30+.26*max(s,0.))*z+(1.-z)*.22+zit*.75; if(rent){ g*=1.6; elleboog=1.5; } if(fiets){ g=.96; elleboog=.10; } if(duwt){ g=.42; elleboog=.80; } if(st>4.5&&!rent) g=elleboog=0.;
    float groet=0.; if(m<32.5&&zit+(st>.5&&st<1.5?1.:0.)>.5){ vec2 d=kijk.xz-plek.xz; float a=atan(d.x,d.y)-plek.w; a=mod(a+3.1416,6.2832)-3.1416; groet=step(maat<.8?.35:.72,wie)*smoothstep(19.,14.,length(d))*step(abs(a),1.7); g=mix(g,2.75,groet); elleboog=mix(elleboog,.25,groet); } // wie de drone ziet aankomen zwaait, kinderen het vaakst
    draai(p,n,1.14,elleboog*smoothstep(1.2,1.07,hoog)); draai(p,n,1.41,g); p.x-=groet*max(p.y-1.41,0.)*(.16+.34*sin(tijd*7.5+wie*40.)); wend(p,n,-sf*.12*z*(duwt?0.:1.)+doet*.30); }
  else { if(hoog<1.){ float r=smoothstep(1.,.45,hoog); p.z*=1.+z*r*.75*abs(sf); p.x*=1.+z*r*.08; p.z+=z*r*.12*sf*clamp(p.x*-8.,-1.,1.); } // jaspand en rok geven mee met de stap
    else wend(p,n,(-sf*.12*z*(duwt?0.:1.)+doet*.30)*smoothstep(1.,1.3,hoog));
    p.x+=(1.-z)*(1.-zit)*rust*.012*max(hoog-.9,0.);
    if(hoog>1.47){ vec2 d=kijk.xz-plek.xz; float l=length(d), a=atan(d.x,d.y)-plek.w; a=mod(a+3.1416,6.2832)-3.1416; float ziet=smoothstep(15.,8.,l)*step(abs(a),2.1), k=smoothstep(1.47,1.555,hoog), rond=sin(tijd*.37+plek.x*3.)*(.12+.38*(1.-z)); draai(p,n,1.52,k*(ziet*clamp(atan(kijk.y-plek.y-1.6,l),-.2,.55)+zit*(1.-ziet)*-.08)); wend(p,n,k*mix(rond,clamp(a,-1.05,1.05),ziet)); } }
  if(m>31.5) draai(p,n,.95,-.045*z-(fiets?.24:rent?.10:0.)); if(fiets) p.yz+=vec2(.09,-.20);
  p.y-=z*.036*sf*sf; p.x+=z*.012*cos(f)*smoothstep(0.,.9,hoog); p.y-=zit*.42; }
vec3 kleedAan(vec3 c, float m, float maat, vec3 jas){ if(c.r+c.g+c.b>2.99) return jas; if(m<29.5||m>34.5||c.b<.999||c.r>.05) return c;
  float a=fract(maat*791.7), b=fract(maat*1373.3), d=fract(maat*2957.1), e=fract(maat*613.9), i=floor(c.r*255.+.5); vec3 u;
  if(i<.5) u=jas*255.;
  else if(i<1.5) u=a<.38?vec3(62.,82.,118.):a<.6?vec3(46.,48.,58.):a<.76?vec3(98.,72.,56.):a<.9?vec3(92.,92.,70.):vec3(172.,152.,122.);
  else if(i<2.5) u=b<.26?vec3(58.,42.,34.):b<.46?vec3(108.,72.,44.):b<.62?vec3(196.,154.,96.):b<.74?vec3(158.,82.,46.):b<.84?vec3(176.,172.,166.):vec3(38.,33.,34.);
  else if(i<3.5||(i>6.5&&i<7.5)){ u=d<.34?vec3(234.,190.,162.):d<.62?vec3(222.,172.,140.):d<.78?vec3(186.,132.,98.):d<.92?vec3(130.,88.,64.):vec3(240.,202.,180.); if(i>4.) u*=vec3(.86,.6,.58); }
  else if(i<4.5) u=a<.3?vec3(156.,44.,48.):a<.55?vec3(208.,170.,100.):a<.78?vec3(78.,98.,122.):vec3(218.,208.,190.);
  else if(i<5.5) u=e<.36?vec3(232.,226.,212.):e<.55?vec3(64.,80.,104.):e<.72?vec3(150.,164.,146.):e<.86?vec3(196.,128.,92.):vec3(122.,52.,56.);
  else if(i<6.5) u=e<.34?vec3(50.,38.,34.):e<.58?vec3(112.,72.,46.):e<.8?vec3(222.,218.,210.):vec3(40.,42.,50.);
  else if(i<8.5) u=vec3(196.,192.,186.); else if(i>9.5) u=e<.4?vec3(44.,34.,32.):e<.75?vec3(104.,64.,42.):vec3(66.,44.,36.); else u=e<.34?vec3(40.,34.,32.):vec3(214.,206.,192.);
  return u*(c.g*1.25)/255.; }
`;
/** Kleding, huid en haar van dichtbij: een weefsel, plooien waar een lijf buigt, en donkere plekken onder een jas en tussen de benen. */
export const lijfGlsl = /* glsl */ `#define LIJF
float bij(float x, float m, float w){ x=(x-m)/w; return exp(-x*x); }
float kreuk(vec2 u){ float a=ruis(u); return .55-abs(a-.5)*2.2+(ruis(u*2.1+7.)-.5)*.35; } // een plooi is een smalle kam met een breed dal ernaast
// Hoe ver de stof opbolt, in meters: bij knie, enkel, elleboog en middel dwars, langs jaspanden en broekspijpen in lange plooien.
float vouw(int m, vec2 u, float y){
  if(m<32) return kreuk(vec2(u.x*13.+y*9.,y*19.))*(.010*bij(y,.47,.12)+.014*smoothstep(.26,.07,y))+kreuk(vec2(u.x*11.-y*6.,y*3.4))*.010*smoothstep(.08,.50,y);
  if(m<34) return kreuk(vec2(u.x*15.+y*13.,y*19.))*(.013*bij(y,1.13,.11)+.003)+kreuk(vec2(u.x*10.-y*15.,y*5.))*.009;
  return kreuk(vec2(u.x*7.+y*5.,y*15.))*.012*bij(y,1.05,.11)+kreuk(vec2(u.x*12.+ruis(u*5.)*1.2,y*2.1))*.020*smoothstep(1.06,.66,y)+kreuk(vec2(u.x*8.-y*12.,y*6.))*.009; }
// Kleding, huid en haar: een weefsel van dichtbij, plooien waar een lijf buigt, en donkere plekken onder een jas en tussen de benen. sneeuw: hoe goed die blijft liggen.
void lijf(int m, inout vec3 b, inout vec3 n, vec3 t, vec3 op, inout float glans, out float ao, out float huid, out float sneeuw){ vec3 l=vL.xyz; float d=vL.w, x=abs(l.x), y=l.y, as=m<32?.087:m<34?.235:0., h=atan(m<34?x-as:l.x,l.z), px=fwidth(l.y)+fwidth(l.x)+fwidth(l.z), fijn=smoothstep(.012,.002,px), grof=smoothstep(.05,.012,px); huid=0.; ao=1.; sneeuw=smoothstep(.35,.75,n.y)*.55;
  if(d<-.5||abs(d-floor(d+.5))>.01) return; int deel=int(d+.5); vec2 u=vec2(h*(m<32?.075:m<34?.05:.17),y)+float(m)*.31;
  if(m<32) ao=(1.-.42*smoothstep(.045,.0,x)*smoothstep(.30,.80,y))*(1.-.45*smoothstep(.62,.84,y))*mix(.72,1.,smoothstep(0.,.10,y)); else if(m<34) ao=1.-.30*smoothstep(1.24,1.38,y)*smoothstep(.0,-.05,x-as); else if(y<1.47) ao=1.-.34*bij(y,1.28,.11)*smoothstep(.13,.19,x);
  if(deel==3||deel==7){ huid=1.; sneeuw=0.; b*=vec3(.74,.70,.68)*(.93+.14*ruis(u*90.)); if(m==34&&y>1.5&&l.z>.03) b*=mix(vec3(1.),vec3(1.04,.74,.68),bij(x,.043,.020)*bij(y,1.615,.020)*.8+bij(x,0.,.016)*bij(y,1.612,.014)*.5)*(1.-.30*bij(x,.031,.017)*bij(y,1.662,.013))*(1.-.22*bij(y,1.572,.006)*bij(x,0.,.03)); return; }
  if(deel==2||deel==8&&y>1.6){ float s=ruis(vec2(h*34.,y*5.+h*2.)); b*=mix(1.,.55+.95*s*s+.25*ruis(vec2(h*80.,y*9.)),grof); glans=.10+.25*s; sneeuw*=.3; return; }
  if(deel==6||deel==10){ glans=.35; b*=.80+.30*ruis(u*40.); sneeuw*=.35; return; }
  if(deel==9) return;
  float w=0.; vec2 g=vec2(0.); if(deel==1){ w=ruis(vec2(u.x*520.,y*60.))-.5; b*=1.+.30*(bij(y,.62,.20)*max(cos(h),0.)-.35); } // spijkerstof, op de dijen lichter
  else if(deel==4){ vec2 k=u*150.; w=.6*sin(k.x*6.2832)+.5*(ruis(k*vec2(1.,2.))-.5); g.x=.9*cos(k.x*6.2832)*fijn; } // gebreid
  else w=(ruis(u*430.)-.5)*.8+(ruis(u*vec2(130.,170.))-.5)*.7;
  b*=(1.+.38*w*fijn)*(.90+.20*wolk(u*2.6+3.));
  if(deel!=4&&grof>.01){ const float e=.005; float a=vouw(m,u,y); g=vec2(vouw(m,u+vec2(e,0.),y)-a,vouw(m,u+vec2(0.,e),y+e)-a)/e*grof; ao*=mix(1.,clamp(.80+a*30.,.52,1.10),grof); }
  n=normalize(n+t*g.x-op*g.y); }
`;
