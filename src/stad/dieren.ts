// Duiven en meeuwen die opvliegen als je laag overkomt, eenden die opzij schieten, honden aan de lijn en luchtballonnen.
// Alles volgt uit de tijd en de plek van de drone, dus in de herhaling gebeurt hetzelfde. Zonder browser te testen.
import type { BufferAttribute } from 'three';
import type { Groep } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { kans } from './gevels';
import type { Kist } from './modellen';
import { BALLONNEN } from './plattegrond';
import { DING, type Ding } from './straat';
import { codeVan } from './tegels';

export const DIER = { schrik: 13, schrikHoog: 9.5, vlucht: 7, top: 5.4, eend: 6.5, eendOpzij: 0.95, zwem: 0.34 };
/** Deze draai komt bij de kijkrichting als een vogel zweeft in plaats van klapt. De shader herkent dat; de stand zelf verandert er niet door. */
export const ZWEEFT = Math.PI * 8;
const WEG = 1e5; // hier staat wie even niet in deze groep hoort

interface Vogel { d: Ding; duif: boolean; nr: number; r: number; begin: number; zin: number; start: number; duur: number; top: number }
interface Eend { d: Ding; nr: number; schrik: number; vx: number; vz: number }
export interface Wie { x: number; y: number; z: number }

/** Een vogel in de vlucht, met de vleugels gespreid. Wit krijgt de kleur van het dier; de vleugels klappen in de shader. */
function vlieger(): Bouwer {
  const b = new Bouwer().verf([255, 255, 255]), D: Kleur = [120, 116, 118], T: Kleur = [66, 66, 72], X: Kleur = [212, 146, 78];
  const lijf: [number, number, number, number][] = [[-0.17, 0.02, 0.016, 0], [-0.1, 0.045, 0.04, 0], [0.0, 0.062, 0.058, 0], [0.08, 0.05, 0.052, 0.006], [0.13, 0.03, 0.034, 0.02], [0.165, 0.03, 0.03, 0.024], [0.195, 0.012, 0.012, 0.018]], n = 6;
  for (let i = 0; i < lijf.length - 1; i++) for (let j = 0; j < n; j++) { const P = ([z, rx, ry, dy]: (typeof lijf)[0], k: number): [number, number, number] => { const a = (k / n) * Math.PI * 2; return [Math.cos(a) * rx, dy + Math.sin(a) * ry, z]; }; b.vlak(P(lijf[i], j), P(lijf[i], j + 1), P(lijf[i + 1], j + 1), P(lijf[i + 1], j)); }
  b.verf(X).drie([-0.01, 0.018, 0.19], [0.01, 0.018, 0.19], [0, 0.012, 0.225]).verf(D).vlak([-0.02, 0.004, -0.14], [0.02, 0.004, -0.14], [0.062, 0, -0.27], [-0.062, 0, -0.27]).verf(T).vlak([-0.062, 0, -0.27], [0.062, 0, -0.27], [0.066, 0, -0.295], [-0.066, 0, -0.295]);
  for (const s of [-1, 1]) { const p = (x: number, z: number): [number, number, number] => [s * x, 0.03, z]; b.verf([255, 255, 255], MAT.vleugel).vlak(p(0.04, 0.09), p(0.17, 0.115), p(0.17, -0.055), p(0.04, -0.09)).vlak(p(0.17, 0.115), p(0.3, 0.05), p(0.27, -0.07), p(0.17, -0.055)).verf(T, MAT.vleugel).vlak(p(0.3, 0.05), p(0.385, -0.06), p(0.33, -0.1), p(0.27, -0.07)); }
  return b;
}
/** Grove vorm voor de schaduw van een zittende duif. */
const duifschim = () => new Bouwer().romp([[0.03, 0.03, 0.04], [0.1, 0.06, 0.1, -0.02], [0.17, 0.05, 0.07, 0.03], [0.24, 0.03, 0.03, 0.07]], 5).vlak([-0.02, 0.09, -0.08], [0.02, 0.09, -0.08], [0.02, 0.06, -0.18], [-0.02, 0.06, -0.18]);

/** Op een dier blijft geen sneeuw liggen. */
const dier = (g: Groep['vorm']) => { const k = g.attributes.aKleur as BufferAttribute; for (let i = 0; i < k.count; i++) if (codeVan(k, i) === MAT.mat) k.setW(i, MAT.dier / (k.normalized ? 255 : 1)); return g; };
const leeg = (vorm: Groep['vorm'], n: number, tint: (i: number) => [Kleur, number], meer: Partial<Groep> = {}): Groep => ({ vorm, plek: new Float32Array(n * 4).fill(WEG), tint: Float32Array.from(Array.from({ length: n }, (_, i) => { const [k, m] = tint(i); return [...k.map(v => v / 255), m]; }).flat()), ...meer });
const VEREN: Kleur[] = [[150, 152, 162], [132, 134, 146], [176, 172, 172], [116, 112, 118]], WIT: Kleur = [255, 255, 255];

export class Dieren {
  readonly groepen: Groep[];
  private readonly vogels: Vogel[]; private readonly eenden: Eend[]; private laatst = -1;
  private readonly duif: Groep; private readonly meeuw: Groep; private readonly vlucht: Groep; readonly eend: Groep; private readonly hond: Groep; private readonly ballon: Groep;
  private readonly bazen: { g: Pick<Groep, 'plek' | 'beeld'>; i: number }[] = [];

  /** `mensen`: groepen waaruit een paar wandelaars een hond krijgen. `bazen`: wie er zeker een heeft. */
  constructor(k: Kist, dingen: Ding[], mensen: Groep[], bazen: { g: Pick<Groep, 'plek' | 'beeld'>; i: number }[] = []) {
    this.bazen.push(...bazen);
    this.vogels = dingen.filter(d => d.soort === DING.duif || d.soort === DING.meeuw).map((d, nr) => ({ d, nr, duif: d.soort === DING.duif, r: Math.hypot(d.x - d.a, d.y - d.b), begin: Math.atan2(d.y - d.b, d.x - d.a), zin: 1, start: -1, duur: 0, top: 0 }));
    this.eenden = dingen.filter(d => d.soort === DING.eend).map((d, nr) => ({ d, nr, schrik: 0, vx: 1, vz: 0 }));
    for (const g of mensen) for (let i = 0; g.loopt && i < g.loopt.length / 7; i++) if (g.loopt[i * 7 + 4] > 8 && this.bazen.length < 16 && kans(i, 60 + g.loopt.length) < 0.12) this.bazen.push({ g, i });
    const n = this.vogels.length, zit = (duif: boolean) => (i: number): [Kleur, number] => [WIT, duif === this.vogels[i].duif ? (duif ? 1.12 : 0.95) + 0.1 * kans(i, 1) : 1];
    this.duif = leeg(dier(k.vorm('duif')), n, zit(true), { schim: duifschim().bouw(), ver: 58, zacht: 10 }); this.meeuw = leeg(dier(k.vorm('meeuw')), n, zit(false), { schim: null, ver: 95, zacht: 15 });
    const v = vlieger(); this.vlucht = leeg(dier(v.bouw()), n, i => (this.vogels[i].duif ? [VEREN[Math.floor(kans(i, 2) * 4)], 1.12 + 0.1 * kans(i, 3)] : [[238, 240, 242], 1.72 + 0.12 * kans(i, 3)]), { ver: 130 });
    this.eend = leeg(dier(k.vorm('eend', { y: -0.25 })), this.eenden.length, i => (kans(i, 4) < 0.55 ? [[34, 92, 70], 1.02] : [[134, 104, 74], 0.94]), { schim: null, ver: 85, zacht: 15 });
    // de lijn zit aan de hond vast: de baas loopt er altijd even ver naast
    const h = k.giet('hond', new Bouwer(), { maat: 0.8 }).verf([150, 44, 40]).staaf([0, 0.5, 0.36], [-0.4, 0.86, 0], 0.009, 3);
    this.hond = leeg(dier(h.bouw()), this.bazen.length, i => [([[196, 132, 76], [120, 84, 60], [222, 204, 170]] as Kleur[])[i % 3], 0.9 + 0.16 * kans(i, 5)], { ver: 80, zacht: 15 });
    this.ballon = leeg(k.vorm('ballon', { maat: 8.5 }), 2, i => [i ? [232, 176, 62] : [206, 62, 48], 1], { schim: null, ver: 1300, stijl: 'goud' });
    this.groepen = [this.duif, this.meeuw, this.vlucht, this.eend, this.hond, this.ballon];
  }

  /** Zet iedereen op zijn plek voor dit tijdstip. Geeft terug hoeveel vogels er net zijn opgevlogen. */
  stap(tijd: number, wie: Wie): number {
    const dt = tijd - this.laatst; let op = 0; this.laatst = tijd; if (dt < -0.5) for (const v of this.vogels) v.start = -1; // de tijd sprong terug
    this.vogels.forEach((v, i) => {
      const { d } = v, zit = v.duif ? this.duif : this.meeuw, dx = d.x - wie.x, dz = -d.y - wie.z, dy = wie.y - d.h;
      if (v.start >= 0 && tijd > v.start + v.duur) v.start = -1;
      if (v.start < 0 && dx * dx + dz * dz < DIER.schrik ** 2 && Math.abs(dy) < DIER.schrikHoog) {
        const af = Math.hypot(dx, dz); v.start = tijd + 0.022 * af + 0.35 * kans(i, Math.floor(tijd)); v.duur = DIER.vlucht * (0.9 + 0.3 * kans(i, 7)); v.top = DIER.top * (0.75 + 0.5 * kans(i, 8)); op++;
        v.zin = -Math.sin(v.begin) * dx - Math.cos(v.begin) * dz > 0 ? 1 : -1; // van de drone af
      }
      const s = v.start < 0 ? 0 : (tijd - v.start) / v.duur;
      if (s <= 0) { zit.plek.set([d.x, d.h, -d.y, d.hoek + (v.duif ? 0.7 * Math.sin(tijd * 0.4 + i * 2.1) : 0.4 * Math.sin(tijd * 0.21 + i))], i * 4); this.vlucht.plek[i * 4] = WEG; return; }
      const p = this.baan(v, s, tijd), q = this.baan(v, Math.min(1, s + 0.012), tijd); zit.plek[i * 4] = WEG;
      this.vlucht.plek.set([p[0], p[1], p[2], Math.atan2(q[0] - p[0], q[2] - p[2]) + (s > 0.62 && s < 0.93 ? ZWEEFT : 0)], i * 4);
    });
    for (const [i, e] of this.eenden.entries()) {
      const { d } = e, r = d.a, a = d.b + (r ? (tijd * DIER.zwem) / r : 0), x = d.x + Math.cos(a) * r, z = -d.y + Math.sin(a) * r, dx = x - wie.x, dz = z - wie.z, af = Math.hypot(dx, dz), bang = af < DIER.eend && wie.y < 6;
      if (bang && e.schrik < 0.05) { e.vx = dx / (af || 1); e.vz = dz / (af || 1); } const stap = Math.max(0, Math.min(0.1, dt)); e.schrik = bang ? Math.min(1, e.schrik + stap * 2.6) : Math.max(0, e.schrik - stap * 0.35);
      const w = e.schrik * e.schrik * (3 - 2 * e.schrik) * DIER.eendOpzij, h = Math.atan2(-Math.sin(a), Math.cos(a)), g = Math.min(1, e.schrik * 3), hx = Math.sin(h) * (1 - g) + e.vx * g, hz = Math.cos(h) * (1 - g) + e.vz * g;
      this.eend.plek.set([x + e.vx * w, d.h + (r ? 0.012 * Math.sin(tijd * 2.3 + i) : 0), z + e.vz * w, Math.atan2(hx, hz)], i * 4);
    }
    this.bazen.forEach(({ g, i }, j) => { const [x, y, z, h] = (g.beeld ?? g.plek).subarray(i * 4, i * 4 + 4), c = Math.cos(h), s = Math.sin(h); this.hond.plek.set([x + c * 0.62 + s * 0.3, y, z - s * 0.62 + c * 0.3, h], j * 4); });
    for (const i of [0, 1]) this.ballon.plek.set([BALLONNEN[i][0], BALLONNEN[i][1] + 3 * Math.sin(tijd * 0.05 + i * 2), -BALLONNEN[i][2], tijd * 0.03 + i], i * 4), this.ballon.plek[i * 4] += 30 * Math.sin(tijd * 0.012 + i);
    return op;
  }

  /** Eén rondje om het vaste midden, dat begint en eindigt waar de vogel zat. */
  private baan({ d, r, begin, zin, top, nr, duif }: Vogel, s: number, tijd: number): [number, number, number] {
    const u = s * s * (3 - 2 * s) * 0.65 + s * 0.35, a = begin + zin * u * Math.PI * 2, hoog = Math.sin(Math.PI * s) ** 0.62, R = r * (1 + 0.14 * hoog * Math.sin(nr * 2.4 + tijd * 0.9));
    return [d.a + Math.cos(a) * R, d.h + (duif ? top : top * 0.8) * hoog + 0.25 * hoog * Math.sin(tijd * 2.1 + nr * 1.7), -(d.b + Math.sin(a) * R)];
  }
}
