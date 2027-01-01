// De dieren van 1450. Duiven, meeuwen en eenden doen wat ze altijd al deden; erbij komen varkens met een bel, kippen, ganzen en trekpaarden. Zonder browser te testen.
// De varkens van het Sint-Antoniusgasthuis mochten los over straat; aan hun bel hoorde iedereen van wie ze waren (Bronnenboek, 'Dieren').
import type { BufferAttribute } from 'three';
import type { Groep } from '../../stad/aankleding';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { Dieren as Gewoon, type Wie } from '../../stad/dieren';
import { BASIS, groep, maakLijn, type Exemplaar } from '../../stad/leven';
import type { Kist } from '../../stad/modellen';
import { DING, type Ding } from '../../stad/straat';
import { codeVan } from '../../stad/tegels';
import { BEEN } from './been';
import { dobbel, HOUT, tint, Werk } from './hout';
import { karbak } from './spullen';
import { BIG, VERSTOPT as V } from './verstopt';

/** Zoveel telt er bij de maat op als een paard echt loopt; anders staat het stil en verzet het af en toe een been. */
const LOOPT = 2;
type P = [number, number, number];
const PI = Math.PI, r = dobbel(1450), ding = (soort: number, x: number, y: number, h = 0, a = x, b = y): Ding => ({ soort, x, y, h, hoek: r() * 6.28, a, b });

/** Karren die bespannen klaarstaan (haven.ts en marktveld.ts): plek en richting. Het paard staat tussen de bomen. */
export const SPAN: [x: number, y: number, a: number][] = [[199, -513, 0.4], [152, -523, 3.3], [33, -8.5, 0.8], [3.5, 62, 1.4], [55.5, 44, 2]];
/** Een voerman rijdt rondjes over de kade, tussen de opgestapelde vracht en de huizen door. */
export const KADEROND: [number, number][] = [[190, -509.8], [165, -510.3], [141, -511], [135, -512], [132.6, -514.6], [133.6, -517.8], [137, -519.2], [142, -518.4], [165, -516.7], [184, -516], [191.5, -515.4], [194.4, -513], [193.4, -510.6]];
/** Waar varkens scharrelen: begin, richting, meters, meters per seconde. */
export const VARKENS: [number, number, number, number, number][] = [[-62, -553.6, 0.42, 14, 0.5], [21, -523.5, 0.3, 12, 0.42], [173, -533.5, 0, 11, 0.5], [213.5, -392, 1.9, 16, 0.55], [V.bel.x, V.bel.y, V.bel.w, 13, 0.5], [31.6, 14, -1.8, 11, 0.45], [70, 48, 2.2, 14, 0.5], [16.4, -73, 1.55, 9, 0.4], [140, -292, -1.1, 12, 0.5], [-24, -536.5, 0.35, 12, 0.5], [84, -536, 0.1, 12, 0.45], [150, -536.5, 0.1, 12, 0.5], [209, -381, 1.85, 13, 0.5], [110, -249, 2.1, 13, 0.45], [57, 31, 0.9, 9, 0.5], [19.5, -108, 1.7, 9, 0.4], [60, 47, 2.8, 11, 0.5]];
export const KIPPEN: [number, number, number][] = [[-71, -546.6, 5], [-30, -539.5, 4], [7, -526.3, 4], [203.5, -412.1, 3], [23.8, -27.3, 5], [64, 58, 4], [116, -248.1, 3], [-52, -541, 5], [-14, -528, 4], [34.2, -514.9, 5], [100, -538, 5], [172, -513.5, 4], [176, -366, 4], [98, -226, 4], [194, -338, 4], [19.1, -97.7, 4], [50, 62, 5], [74, 20, 5]];
export const GANZEN: [number, number, number][] = [[37.5, -21.4, 6], [-92, -566, 5], [52, -534, 6], [158, -541, 6], [55.8, 48.8, 5]];
/** Losse honden; wie in 1450 een hond had, liet hem gewoon op straat. */
export const HONDEN: [x: number, y: number, w: number][] = [[30, -527, 1.2], [158, -520, -0.6], [-56, -547.5, 2.2], [44, 42, 0.4], [18.5, -94, 3], [215.3, -393.5, 1.1], [124, -262, -2], [96, -182, 0.7]];
const VOGELS: Ding[] = [
  ...[[38, -4], [40.4, -2.6], [36.8, -1.8], [66, 30], [68, 28.4], [67.4, 31.6], [28.6, 34], [30, 35.6], [20.4, -51], [152, -300], [33, 46], [34.2, 47.5], [35, 45.4], [58, 60], [59.4, 61.2], [62, -12], [18, -41], [130, -520], [131.6, -521], [96, -528], [-36, -537], [-34.6, -536]].map(([x, y]) => ding(DING.duif, x, y, x === 152 ? 1.35 : 0, x + 5, y + 4)),
  ...[[136, -534.5], [160, -536.2], [188, -524.6], [205, -520.4], [122, -520], [-40, -566], [148, -541], [172, -536], [214, -516], [228, -511], [196, -530], [240, -498], [110, -540], [90, -546], [218, -522]].map(([x, y]) => ding(DING.meeuw, x, y, 0, x + 6, y - 7)),
  ...[[151, -292.6], [148.6, -288], [97, -204], [60, -170], [57, -167.4], [226, -434], [222.6, -430], [30, -140]].map(([x, y], i) => ding(DING.eend, x, y, -1.18, i % 2 ? 1.4 : 0, r() * 6)),
];

const dier = (g: Groep['vorm'], been?: boolean) => { const k = g.attributes.aKleur as BufferAttribute, maal = k.normalized ? 255 : 1; for (let i = 0; i < k.count; i++) { const c = codeVan(k, i); if (c === MAT.mat) k.setW(i, MAT.dier / maal); else if (been && (c === MAT.pootA || c === MAT.pootB)) k.setW(i, (c === MAT.pootA ? BEEN.a : BEEN.b) / maal); } return g; };
/** Wat het meest voorkomt in een model wordt wit: daarop komt de kleur van dit ene dier. */
const bleek = (g: Groep['vorm']) => { const k = g.attributes.aKleur as BufferAttribute, a = k.array as Uint8Array, s = k.itemSize, tel = new Map<number, number>(), sl = (i: number) => a[i * s] * 65536 + a[i * s + 1] * 256 + a[i * s + 2]; for (let i = 0; i < k.count; i++) tel.set(sl(i), (tel.get(sl(i)) ?? 0) + 1); const m = [...tel].sort((x, y) => y[1] - x[1])[0][0]; for (let i = 0; i < k.count; i++) if (sl(i) === m) a.set([255, 255, 255], i * s); return g; };
/** Tuig: een band over de rug en strengen naar de bomen. Het haam om de hals zit al aan het model. */
const tuig = (b: Bouwer) => {
  for (const s of [-1, 1]) b.verf([84, 56, 36]).staaf([s * 0.25, 1.24, 0.84], [s * 0.42, 0.98, -0.9], 0.035).staaf([s * 0.4, 0.92, 0.1], [s * 0.27, 1.5, 0.04], 0.05); return b.staaf([-0.27, 1.5, 0.04], [0, 1.585, 0.04], 0.05).staaf([0, 1.585, 0.04], [0.27, 1.5, 0.04], 0.05);
};
/** Een gans, of met `zwaan` een zwaan die op het water ligt: wit lijf, lange hals. Neus naar +z, net als alle dieren. */
function gans(zwaan = false): Bouwer {
  if (zwaan) { const b = new Bouwer().verf([250, 248, 242], MAT.dier).romp([[0, 0.2, 0.42, 0], [0.14, 0.29, 0.6, 0], [0.32, 0.25, 0.54, -0.06], [0.46, 0.13, 0.36, -0.14], [0.52, 0.03, 0.14, -0.24]], 9).romp([[0.18, 0.1, 0.13, 0.46], [0.36, 0.07, 0.08, 0.6], [0.56, 0.052, 0.056, 0.55], [0.74, 0.05, 0.056, 0.5], [0.86, 0.06, 0.085, 0.55], [0.93, 0.055, 0.09, 0.6], [0.98, 0.02, 0.04, 0.58]], 7).vlak([-0.12, 0.34, -0.5], [0.12, 0.34, -0.5], [0.04, 0.44, -0.82], [-0.04, 0.44, -0.82]).vlak([-0.04, 0.44, -0.82], [0.04, 0.44, -0.82], [0.12, 0.2, -0.46], [-0.12, 0.2, -0.46]); return b.verf([214, 96, 30]).romp([[0.8, 0.012, 0.04, 0.74], [0.84, 0.026, 0.09, 0.73], [0.875, 0.02, 0.06, 0.7]], 5).verf([24, 22, 22]).romp([[0.86, 0.03, 0.03, 0.66], [0.895, 0.034, 0.034, 0.665], [0.92, 0.01, 0.01, 0.66]], 5); }
  const b = new Bouwer().verf([255, 255, 255], MAT.dier).romp([[0.14, 0.05, 0.12, 0], [0.2, 0.13, 0.25, 0], [0.32, 0.15, 0.3, -0.03], [0.41, 0.1, 0.22, -0.05], [0.46, 0.03, 0.1, -0.08]], 8).romp([[0.3, 0.085, 0.09, 0.21], [0.42, 0.055, 0.06, 0.27], [0.58, 0.042, 0.046, 0.27], [0.66, 0.05, 0.075, 0.3], [0.72, 0.05, 0.085, 0.315], [0.76, 0.02, 0.04, 0.3]], 6);
  b.vlak([-0.09, 0.36, -0.27], [0.09, 0.36, -0.27], [0.04, 0.44, -0.46], [-0.04, 0.44, -0.46]).vlak([-0.04, 0.44, -0.46], [0.04, 0.44, -0.46], [0.09, 0.3, -0.25], [-0.09, 0.3, -0.25]).verf([222, 118, 40]).romp([[0.655, 0.015, 0.04, 0.4], [0.68, 0.026, 0.07, 0.4], [0.71, 0.014, 0.04, 0.385]], 5); for (const s of [-1, 1]) b.verf([222, 118, 40], s > 0 ? MAT.pootA : MAT.pootB).staaf([s * 0.06, 0, 0.02], [s * 0.06, 0.2, -0.02], 0.022, 3).vlak([s * 0.06 - 0.05, 0.012, 0.1], [s * 0.06 + 0.05, 0.012, 0.1], [s * 0.06 + 0.012, 0.012, -0.02], [s * 0.06 - 0.012, 0.012, -0.02]); return b;
}
/** Een varken van toen: klein, mager en borstelig, met een kam over de rug, een lange snuit en een bel aan de hals. */
function varken(): Bouwer {
  const b = new Bouwer(), N = 10, wit: Kleur = [255, 255, 255], donker: Kleur = [150, 132, 122];
  const lijf: [z: number, y: number, rx: number, ry: number][] = [[-0.52, 0.47, 0.01, 0.01], [-0.5, 0.465, 0.07, 0.09], [-0.44, 0.455, 0.125, 0.165], [-0.3, 0.45, 0.16, 0.2], [-0.08, 0.445, 0.168, 0.2], [0.14, 0.46, 0.165, 0.215], [0.28, 0.465, 0.14, 0.2], [0.4, 0.43, 0.115, 0.155], [0.5, 0.385, 0.1, 0.122], [0.6, 0.33, 0.072, 0.085], [0.7, 0.28, 0.05, 0.057], [0.76, 0.255, 0.048, 0.052], [0.765, 0.255, 0.004, 0.004]];
  const punt = (i: number, k: number): P => { const [z, y, rx, ry] = lijf[i], a = (k / N) * 2 * PI, s = Math.sin(a), c = Math.cos(a); return [1.28 * rx * s * (c > 0 ? 1 - 0.2 * c * c : 1), y + ry * c, z]; };
  const naar = (i: number, k: number): P => { const [, , rx, ry] = lijf[i], a = (k / N) * 2 * PI, v = lijf[Math.max(0, i - 1)], n = lijf[Math.min(lijf.length - 1, i + 1)], x = Math.sin(a) / Math.max(rx, 0.02), y = Math.cos(a) / Math.max(ry, 0.02), l = Math.hypot(x, y), z = (v[2] + v[3] - n[2] - n[3]) / 2 / Math.max(0.02, n[0] - v[0]), m = Math.hypot(1, z); return [x / l / m, y / l / m, z / m]; };
  for (let i = 0; i < lijf.length - 1; i++) for (let k = 0; k < N; k++) { b.verf(i > 9 ? donker : wit, MAT.dier); const a = punt(i, k), c = punt(i, k + 1), d = punt(i + 1, k + 1), e = punt(i + 1, k), na = naar(i, k), nc = naar(i, k + 1), nd = naar(i + 1, k + 1), ne = naar(i + 1, k); b.drie(a, e, d, [na, ne, nd]).drie(a, d, c, [na, nd, nc]); }
  b.verf([96, 80, 72], MAT.dier); for (let i = 2; i < 7; i++) { const a = lijf[i], c = lijf[i + 1], h = (q: typeof a, o: number): P => [0, q[1] + q[3] + o, q[0]]; for (const s of [-1, 1]) { const u: P = [s * 0.022, a[1] + a[3] - 0.01, a[0]], v: P = [s * 0.022, c[1] + c[3] - 0.01, c[0]]; if (s > 0) b.vlak(u, h(a, 0.022), h(c, 0.032), v); else b.vlak(v, h(c, 0.032), h(a, 0.022), u); } } // borstels
  for (const s of [-1, 1]) { const o: P[] = [[s * 0.045, 0.49, 0.45], [s * 0.1, 0.46, 0.43], [s * 0.1, 0.5, 0.56]]; b.verf(donker, MAT.dier).drie(o[0], o[1], o[2]).drie(o[2], o[1], o[0]); for (const [z, m] of [[0.24, s > 0 ? MAT.pootA : MAT.pootB], [-0.36, s > 0 ? MAT.pootB : MAT.pootA]]) b.verf(wit, m).staaf([s * 0.1, 0.18, z], [s * 0.1, 0.4, z - 0.01], 0.085, 5).staaf([s * 0.1, 0.05, z + 0.01], [s * 0.1, 0.2, z], 0.05, 5).verf([70, 58, 52], m).staaf([s * 0.1, 0, z + 0.015], [s * 0.1, 0.055, z + 0.01], 0.056, 5); }
  return b.verf(donker, MAT.dier).staaf([0, 0.5, -0.5], [0.03, 0.42, -0.58], 0.018, 3).staaf([0.03, 0.42, -0.58], [-0.01, 0.36, -0.56], 0.014, 3).verf([176, 138, 60], MAT.glans).romp([[0.19, 0.045, 0.045, 0.4], [0.25, 0.035, 0.035, 0.4], [0.28, 0.012, 0.012, 0.4]], 6);
}
/** De rijdende kar: dezelfde bak als de karren die stilstaan, met wielen die draaien. */
function kar(): Groep['vorm'] {
  const w = new Werk(), t = w.vast; t.even(0, 0, 0, -PI / 2, () => karbak(t, 'zak', true, dobbel(7))); t.even(0, 0, 0, -PI / 2, () => { t.verf(tint(HOUT[1], 0.82), BEEN.wiel); for (const s of [-1, 1]) t.wiel(0, 0.66, s * 0.84, 0.66, 0.09, 8); });
  return t.bouw();
}

export class Dieren extends Gewoon {
  private readonly kleinvee: { g: Groep; i: number; x: number; z: number; w: number; bang: number; vx: number; vz: number; snel: number }[] = []; private vorig = -1; private readonly varken: Groep;
  constructor(k: Kist, dingen: Ding[] = [], _mensen: Groep[] = [], _bazen: { g: Pick<Groep, 'plek' | 'beeld'>; i: number }[] = []) {
    super(k, [...dingen, ...VOGELS], [], []);
    const biggen: Kleur[] = [[150, 122, 104], [92, 78, 70], [186, 158, 142]];
    const zwijn: Groep = { vorm: varken().bouw(), plek: new Float32Array(VARKENS.length * 4), tint: Float32Array.from(VARKENS.flatMap((_, i) => [...biggen[i % 3].map(v => v / 255), 0.92 + 0.16 * r()])), loopt: Float32Array.from(VARKENS.flatMap(([x, y, a, l, v]) => [x, -y, Math.cos(a), -Math.sin(a), l, v, r() * 40])), ver: 85, zacht: 12 };
    const vacht: Kleur[] = [[118, 78, 50], [66, 50, 42], [176, 160, 138], [92, 60, 40]], paard = (lijst: Exemplaar[]) => groep(dier(bleek(tuig(k.giet('paard', new Bouwer())).bouw()), true), lijst, { ver: 170, zacht: 20 }), lijn = maakLijn(KADEROND.map(([x, y]) => [x, -y]));
    const stil = SPAN.map(([x, y, a], i): Exemplaar => ({ x: x + Math.cos(a) * 3.15, y: y + Math.sin(a) * 3.15, w: a + PI / 2, tint: vacht[i % 4], maat: 0.95 + 0.06 * r() })), rit = { ...BASIS, lijn, start: 0, snel: 1.15, neus: 1.7 };
    const vee = (vorm: Groep['vorm'], plekken: [number, number, number][], kleuren: Kleur[], straal: number, maat: number, snel: number) => { const l: Exemplaar[] = plekken.flatMap(([x, y, n]) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + x, d = straal * Math.sqrt((i + 0.4) / n); return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, w: r() * 6.28, tint: kleuren[Math.floor(r() * kleuren.length)], maat: maat * (0.9 + 0.2 * r()) }; })), g = groep(vorm, l, { ver: 70, zacht: 12 }); l.forEach((e, i) => this.kleinvee.push({ g, i, x: e.x!, z: -e.y!, w: e.w!, bang: 0, vx: 0, vz: 1, snel })); return g; };
    const zwanen = groep(gans(true).bouw(), [0, 1].map(i => ({ rit: { ...BASIS, lijn: maakLijn(Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * PI * 2; return [V.zwaan.x + Math.cos(a) * 2.2, -V.zwaan.y + Math.sin(a) * 1.3] as [number, number]; })), start: i * 5.6, snel: 0.22, neus: 0.8, deint: 0.012, y: -1.24 }, maat: 1 - i * 0.06 })), { ver: 120, zacht: 14 });
    this.varken = zwijn; this.groepen.push(zwanen, groep(dier(k.vorm('hond')), [{ x: V.ring.x + 0.1, y: V.ring.y - 1.05, w: PI, tint: [176, 128, 84], maat: 1 }, ...HONDEN.map(([x, y, w], i): Exemplaar => ({ x, y, w, tint: vacht[i % 4], maat: 0.85 + 0.25 * r() }))], { ver: 90, zacht: 12 }), zwijn, paard([...stil, { rit: { ...rit, voor: 1.55 }, tint: vacht[0], maat: 1 + LOOPT }]), groep(kar(), [{ rit: { ...rit, voor: -1.6 } }], { ver: 170, zacht: 20 }),
      vee(dier(k.vorm('kip')), KIPPEN, [[190, 110, 56], [226, 214, 196], [96, 70, 56]], 1.5, 1, 2.1), vee(gans().bouw(), GANZEN, [[240, 238, 230], [176, 168, 158]], 1.7, 1, 1.5));
  }
  override stap(tijd: number, wie: Wie): number {
    const dt = Math.min(0.1, Math.max(0, tijd - this.vorig)); this.vorig = tijd;
    for (const d of this.kleinvee) { // scharrelen en pikken; komt de drone laag over, dan stuiven ze een paar meter opzij
      const dx = d.x - wie.x, dz = d.z - wie.z, af = Math.hypot(dx, dz), schrik = af < 7 && wie.y < 5; if (schrik && d.bang < 0.05) { d.vx = dx / (af || 1); d.vz = dz / (af || 1); } d.bang = schrik ? Math.min(1, d.bang + dt * d.snel) : Math.max(0, d.bang - dt * 0.18);
      const s = d.bang * d.bang * (3 - 2 * d.bang), n = d.i * 1.7 + d.x, x = d.x + 0.22 * Math.sin(tijd * 0.31 + n) + d.vx * s * 1.3, z = d.z + 0.22 * Math.cos(tijd * 0.27 + n * 1.3) + d.vz * s * 1.3; d.g.plek.set([x, 0.05 * Math.abs(Math.sin(tijd * 11 + n)) * (d.bang > 0.05 && d.bang < 0.95 ? 1 : 0), z, schrik ? Math.atan2(d.vx, d.vz) : d.w + 0.9 * Math.sin(tijd * 0.19 + n)], d.i * 4);
    }
    const p = this.varken.beeld ?? this.varken.plek; BIG[0] = p[16]; BIG[2] = p[18]; return super.stap(tijd, wie);
  }
}
