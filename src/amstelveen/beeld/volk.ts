// Tekent alle mensen: twaalf figuren, elk in drie vormen (en de verste nog eens voor in het water), die op de grafische chip bewegen. Per vorm gaan ze allemaal tegelijk, in één opdracht. De bewegingen worden één keer bij het laden uitgerekend, voor ieders eigen bouw.
import * as THREE from 'three';
import type { Blik } from '../../beeld/keuze';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { KLIP, type Mens } from '../stad/volk';
import type { Gloed } from './gloed';
import { PLAT, Rij, STEMPEL } from './rijen';
import { fiets, fietsSchaduw, mens, mensSchaduw, voetvlek } from './shaders/mens';
import type { Pakket, Vorm } from './vormen';

interface Figuur { naam: string; hoog: number; rust: [number, number, number][]; stof: number[] | null; lod: number[][] }
interface Klip { naam: string; n: number; duur: number; gang: number; heup: number }
export interface MensKop { wie: Figuur[]; klips: Klip[]; lagen: number }
const OUDER = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20], N = OUDER.length, TOT = [12, 42], PER = ['aPlek', 'aDans', 'aStof'], VOETEN = [[16, 17], [20, 21]];
const bol = new THREE.Sphere(), LAK = [[0.03, 0.03, 0.035], [0.47, 0.05, 0.07], [0.1, 0.27, 0.45], [0.16, 0.36, 0.25], [0.82, 0.78, 0.7], [0.1, 0.1, 0.11], [0.86, 0.5, 0.1]];

type V = [number, number, number];
/** Draait v met de quaternion op plek o van q. */
const draai = (q: ArrayLike<number>, o: number, v: ArrayLike<number>): V => { const [x, y, z, w] = [q[o], q[o + 1], q[o + 2], q[o + 3]], a = y * v[2] - z * v[1] + w * v[0], b = z * v[0] - x * v[2] + w * v[1], c = x * v[1] - y * v[0] + w * v[2]; return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)]; };

/** Rekent voor één persoon één beweging uit: per beeld en per bot een draai en een verschuiving. */
export function choreografie(k: Klip, soort: number, q: Float32Array, h: Float32Array, rust: V[], uit: Float32Array, rij: number) {
  const s = rust[0][1] / k.heup, laag: number[] = [], P = Array.from({ length: N }, (): V => [0, 0, 0]);
  for (let f = 0; f < k.n; f++) {
    const Q = f * N * 4; for (let j = 0; j < N; j++) { if (!j) P[0] = [h[f * 3] * s, rust[0][1] + h[f * 3 + 1] * s, h[f * 3 + 2] * s]; else { const o = OUDER[j], d = draai(q, Q + o * 4, [rust[j][0] - rust[o][0], rust[j][1] - rust[o][1], rust[j][2] - rust[o][2]]); P[j] = [P[o][0] + d[0], P[o][1] + d[1], P[o][2] + d[2]]; }
      const r = draai(q, Q + j * 4, rust[j]), o = ((rij + f) * N * 2 + j * 2) * 4; uit.set(q.subarray(Q + j * 4, Q + j * 4 + 4), o); uit[o + 4] = P[j][0] - r[0]; uit[o + 5] = P[j][1] - r[1]; uit[o + 6] = P[j][2] - r[2]; }
    laag.push(Math.min(...VOETEN.flatMap(([e, t]) => [P[e][1] + draai(q, Q + e * 4, [0, -rust[e][1], -0.05])[1], P[t][1] + draai(q, Q + t * 4, [0, -rust[t][1], 0.03])[1]])));
  }
  if (soort === KLIP.fiets) return; const vast = soort === KLIP.ren || soort === KLIP.dans || soort === KLIP.zwaai ? Math.min(...laag) : soort === KLIP.zit ? laag.reduce((a, b) => a + b) / k.n : NaN; // wie loopt of staat heeft altijd een voet aan de grond
  for (let f = 0; f < k.n; f++) for (let j = 0; j < N; j++) uit[((rij + f) * N * 2 + j * 2) * 4 + 5] -= Number.isNaN(vast) ? laag[f] : vast;
}

/** Alle lijven in één beeld, hoekpunt voor hoekpunt: vier getallen van 32 bits. Per vorm krijgt iedereen evenveel plek; wat iemand niet nodig heeft blijft leeg. Terug: per vorm het begin en de maat. */
function lijven(vormen: Vorm[][], lagen: number[][]) {
  const maten = vormen[0].map((_, l) => Math.max(...vormen.map(v => v[l].ix.length))), begin: number[] = []; let som = 0; for (const m of maten) { begin.push(som); som += m * vormen.length; } const hoog = Math.ceil(som / 1024), a = new Uint32Array(hoog * 1024 * 4), vast = (v: number) => Math.round(((v + 1.5) / 4) * 65535);
  vormen.forEach((ls, wie) => ls.forEach((v, l) => { let o = (begin[l] + wie * maten[l]) * 4; for (const i of v.ix) { const b = v.bot!, u = Math.round((v.uv[i * 2] / 65535) * 4095), w = Math.round((v.uv[i * 2 + 1] / 65535) * 4095); a[o++] = vast(v.plek[i * 3]) + vast(v.plek[i * 3 + 1]) * 65536; a[o++] = vast(v.plek[i * 3 + 2]) + u * 65536; a[o++] = w + b[i * 4] * 4096 + b[i * 4 + 1] * 131072 + b[i * 4 + 2] * 4194304; a[o++] = v.norm[i * 4] + 127 + (v.norm[i * 4 + 1] + 127) * 256 + (v.norm[i * 4 + 2] + 127) * 65536 + lagen[wie][l] * 16777216; } }));
  const beeld = new THREE.DataTexture(a, 1024, hoog, THREE.RGBAIntegerFormat, THREE.UnsignedIntType); beeld.internalFormat = 'RGBA32UI'; beeld.needsUpdate = true; return { beeld, begin, maten };
}
/** Niets dan volgnummers: de rest haalt de shader uit het beeld met de lijven. */
const nummers = (n: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)); return g; };

/** Een stadsfiets: voorwiel naar +z. In de verte zonder spaken en kleine dingen. */
export function fietsvorm(dicht: boolean) {
  const WIT: Kleur = [255, 255, 255], ZWART: Kleur = [24, 24, 26], CHROOM: Kleur = [186, 190, 194], delen: Bouwer[] = [0, 1, 2, 3].map(() => new Bouwer()), [f, a, v, t] = delen, m = dicht ? 18 : 10;
  for (const [b, z] of [[a, -0.54], [v, 0.54]] as const) { const P = (h: number, r: number, x: number): V => [x, 0.34 + Math.sin(h) * r, z + Math.cos(h) * r];
    for (let i = 0; i < m; i++) { const p = (i / m) * 2 * Math.PI, q = ((i + 1) / m) * 2 * Math.PI, ring = (r0: number, x0: number, r1: number, x1: number) => b.vlak(P(p, r0, x0), P(p, r1, x1), P(q, r1, x1), P(q, r0, x0)); b.verf(ZWART); ring(0.318, 0.018, 0.34, 0); ring(0.34, 0, 0.318, -0.018); if (dicht) { b.verf(CHROOM, MAT.glans); ring(0.3, 0.012, 0.318, 0.018); ring(0.318, -0.018, 0.3, -0.012); ring(0.3, -0.012, 0.3, 0.012); } else { b.verf([90, 92, 96]); ring(0.3, 0, 0.318, 0.016); } }
    const n = dicht ? 14 : 0; b.verf(CHROOM, MAT.glans); for (let i = 0; i < n; i++) { const h = (i / n) * 2 * Math.PI, d = 0.0022; b.vlak(P(h - 0.12, 0.02, i % 2 ? 0.03 : -0.03), P(h - d / 0.3, 0.3, 0), P(h + d / 0.3, 0.3, 0), P(h - 0.02, 0.02, i % 2 ? 0.03 : -0.03)); } if (dicht) b.staaf([-0.045, 0.34, z], [0.045, 0.34, z], 0.018, 6); }
  const z = dicht ? 6 : 3; f.verf(WIT, MAT.glans).staaf([0, 0.3, -0.12], [0, 0.86, -0.2], 0.017, z).staaf([0, 0.33, -0.1], [0, 0.5, 0.24], 0.02, z).staaf([0, 0.5, 0.24], [0, 0.8, 0.37], 0.02, z).staaf([0, 0.68, 0.42], [0, 0.98, 0.33], 0.018, z);
  for (const s of dicht ? [-1, 1] : [0]) f.staaf([s * 0.05, 0.34, -0.54], [s * 0.02, 0.3, -0.12], 0.009, 4).staaf([s * 0.05, 0.34, -0.54], [s * 0.02, 0.72, -0.18], 0.008, 4).staaf([s * 0.05, 0.34, 0.54], [s * 0.03, 0.68, 0.42], 0.011, 4);
  f.verf(ZWART); const boog = (zz: number, h0: number, h1: number) => { const n = dicht ? 7 : 3; for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map(j => h0 + ((h1 - h0) * j) / n), P = (h: number, x: number): V => [x, 0.34 + Math.sin(h) * 0.368, zz + Math.cos(h) * 0.368]; f.vlak(P(p, -0.026), P(p, 0.026), P(q, 0.026), P(q, -0.026)).vlak(P(q, -0.026), P(q, 0.026), P(p, 0.026), P(p, -0.026)); } }; boog(-0.54, 0.55, 3.0); boog(0.54, 0.9, 2.45); // spatborden
  f.staaf([0, 0.98, 0.33], [0, 1.06, 0.31], 0.013, 4).verf(CHROOM, MAT.glans); for (const s of [-1, 1]) f.staaf([0, 1.06, 0.33], [s * 0.2, 1.09, 0.36], 0.011, dicht ? 5 : 3).staaf([s * 0.2, 1.09, 0.36], [s * 0.27, 1.05, 0.2], 0.012, dicht ? 5 : 3);
  f.verf([52, 34, 24]).blok(-0.075, 0.9, -0.34, 0.075, 0.965, -0.2).blok(-0.03, 0.905, -0.2, 0.03, 0.955, -0.07); if (dicht) { for (const s of [-1, 1]) f.staaf([s * 0.255, 1.062, 0.24], [s * 0.272, 1.045, 0.13], 0.018, 6); f.verf(ZWART, MAT.glans).vlak([0.045, 0.24, -0.2], [0.045, 0.24, -0.02], [0.045, 0.39, -0.02], [0.045, 0.42, -0.5], [0.045, 0.27, -0.56]).staaf([-0.06, 0.74, -0.76], [-0.06, 0.74, -0.3], 0.007, 3).staaf([0.06, 0.74, -0.76], [0.06, 0.74, -0.3], 0.007, 3).staaf([-0.06, 0.74, -0.74], [0.06, 0.74, -0.74], 0.007, 3).staaf([0.055, 0.74, -0.72], [0.05, 0.34, -0.55], 0.006, 3).staaf([-0.055, 0.74, -0.72], [-0.05, 0.34, -0.55], 0.006, 3); }
  f.verf(ZWART).blok(-0.024, 0.79, 0.37, 0.024, 0.85, 0.43).verf([255, 244, 214], MAT.lamp).blok(-0.024, 0.795, 0.43, 0.024, 0.845, 0.445).verf([220, 30, 26], MAT.lamp).blok(-0.03, 0.62, -0.94, 0.03, 0.66, -0.915);
  t.verf(CHROOM, MAT.glans); for (const s of [-1, 1]) t.staaf([s * 0.055, 0.3, -0.12], [s * 0.065, 0.3 + s * 0.165, -0.12], 0.011, 4).verf(ZWART).blok(s > 0 ? 0.065 : -0.165, 0.3 + s * 0.165 - 0.011, -0.165, s > 0 ? 0.165 : -0.065, 0.3 + s * 0.165 + 0.011, -0.075).verf(CHROOM, MAT.glans);
  const g = delen.map(b => b.bouw()), uit = new THREE.BufferGeometry(), tel = g.map(x => x.attributes.position.count), som = tel.reduce((x, y) => x + y); for (const [naam, Soort, maat, vol] of [['position', Float32Array, 3, false], ['normal', Int8Array, 4, true], ['aKleur', Uint8Array, 4, true]] as const) { const r = new Soort(som * maat); let o = 0; for (const x of g) { r.set(x.attributes[naam].array as never, o); o += x.attributes[naam].array.length; } uit.setAttribute(naam, new THREE.BufferAttribute(r, maat, vol)); }
  uit.setAttribute('aDeel', new THREE.BufferAttribute(Float32Array.from(tel.flatMap((n, i) => Array(n).fill(i) as number[])), 1)); uit.setIndex(new THREE.BufferAttribute(Uint16Array.from({ length: som }, (_, i) => i), 1)); return uit;
}

export class Volkbeeld {
  private readonly mensen: Mens[]; private readonly klips: Klip[]; private readonly eerste = new Map<number, number>(); private readonly stoffen: (readonly number[])[]; readonly beelden: THREE.Mesh[] = [];
  private readonly rijen: Rij[]; private readonly spiegelt: Podium['spiegelt']; private readonly vlekken: Rij; private readonly schimmen: Rij; private readonly scherp: Rij; private readonly fietsen: Rij[]; private readonly aan: { rij: Rij; vorm: THREE.InstancedBufferGeometry; beeld: THREE.Mesh }[] = [];

  constructor(p: Podium, pak: Pakket<MensKop>, foto: THREE.Texture, mensen: Mens[]) {
    const { wie, klips } = pak.kop, { beeld, begin, maten } = lijven(wie.map(w => w.lod.map(([, ...m]) => pak.vorm(m, true))), wie.map(w => w.lod.map(l => l[0]))); this.mensen = mensen; this.klips = klips; this.stoffen = wie.map(w => w.stof ?? [1, 1, 1]);
    const dans = klips.map(k => { const q = new Float32Array(k.n * N * 4), h = new Float32Array(k.n * 3); for (let j = 0; j < N * 4; j++) { const r = pak.twee(k.n); for (let f = 0; f < k.n; f++) q[f * N * 4 + j] = r[f] / 4000; } for (let j = 0; j < 3; j++) { const r = pak.twee(k.n); for (let f = 0; f < k.n; f++) h[f * 3 + j] = r[f] / 4000; } return { q, h }; });
    let rij = 0; const nodig: [wie: number, klip: number, rij: number][] = []; for (const m of mensen) for (const k of [m.klip, m.klip2, ...(m.trap < 0 && !klips[m.klip].gang ? [KLIP.zwaai] : [])]) if (!this.eerste.has(m.wie * 64 + k)) { this.eerste.set(m.wie * 64 + k, rij); nodig.push([m.wie, k, rij]); rij += klips[k].n; }
    const b = new Float32Array(rij * N * 2 * 4); for (const [w, k, r] of nodig) choreografie(klips[k], k, dans[k].q, dans[k].h, wie[w].rust, b, r); const bot = new THREE.DataTexture(b, N * 2, rij, THREE.RGBAFormat, THREE.FloatType); bot.needsUpdate = true;
    const mat = (s: typeof mens, l: number, meer: object) => p.mat(s, { ...meer, uniforms: { ...p.u, uVolk: { value: foto }, uBot: { value: bot }, uLijf: { value: beeld }, uVak: { value: new THREE.Vector3(begin[l], maten[l], l > 1 ? 1 : 0) } } }), vol = [0, 1, 2].map(l => mat(mens, l, { side: THREE.DoubleSide })), plat = [1, 2].map(l => mat(mensSchaduw, l, { ...PLAT, ...STEMPEL })), nr = maten.map(nummers);
    const zet = (rij: Rij, g: THREE.BufferGeometry, namen: string[], mat: THREE.Material, orde: number, inWater = false) => { const v = rij.hang(g, namen); v.boundingSphere = new THREE.Sphere(); const o = p.zet(new THREE.Mesh(v, mat), orde); o.visible = false; if (inWater) o.layers.set(LAAG); this.beelden.push(o); this.aan.push({ rij, vorm: v, beeld: o }); }, n = mensen.length;
    this.spiegelt = p.spiegelt; this.rijen = [0, 1, 2, 2].map((l, i) => { const r = new Rij(n, 12); zet(r, nr[l], PER, vol[l], 1, i > 2); return r; });
    this.schimmen = new Rij(n, 12); this.scherp = new Rij(n, 12); zet(this.scherp, nr[1], PER, plat[0], 3); zet(this.schimmen, nr[2], PER, plat[1], 3); this.vlekken = new Rij(n, 4); zet(this.vlekken, new THREE.PlaneGeometry(2, 2), ['aPlek'], p.mat(voetvlek, PLAT), 3);
    const rijders = mensen.filter(q => q.trap >= 0).length, fm = p.mat(fiets, { side: THREE.DoubleSide }), fs = p.mat(fietsSchaduw, { ...PLAT, ...STEMPEL }), dicht = fietsvorm(true), ver = fietsvorm(false), rit = ['aPlek', 'aRit']; this.fietsen = [dicht, ver, ver, ver].map((v, i) => { const r = new Rij(rijders, 8); if (i < 3) zet(r, v, rit, fm, 1, i > 1); else zet(r, v, rit, fs, 3); return r; }); // dichtbij, ver weg, in het water en de schaduw
  }

  stap(b: Blik, cam: THREE.Vector3, donker: number, g: Gloed, kegel: THREE.Frustum) {
    for (const r of [...this.rijen, ...this.fietsen, this.vlekken, this.schimmen, this.scherp]) r.n = 0; const { vlekken: V, schimmen: S, scherp, fietsen: F, klips } = this, zoom = (b.breed / 1.45) * 0.84;
    for (const m of this.mensen) {
      const dx = m.x - b.x, dz = m.z - b.z, d2 = dx * dx + dz * dz; if (d2 > 44100) continue; const marge = b.marge + 2.5, diep = dx * b.vx + dz * b.vz; if (diep < -marge || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + marge) continue;
      const d = Math.hypot(d2 ** 0.5, m.h + 1 - cam.y), e = d * zoom, lod = e < TOT[0] ? 0 : e < TOT[1] ? 1 : 2, klein = d > 170 ? Math.max(0, (210 - d) / 40) : 1, eerst = m.mix < 0.985, k1 = klips[eerst ? m.klip : m.klip2], t1 = eerst ? m.klok : m.klok2, f1 = ((t1 / (k1.gang || k1.duur)) % 1) * k1.n, i1 = Math.floor(f1);
      const zet = (r: Rij) => { const o = r.n++ * 12, a = r.a, r1 = this.eerste.get(m.wie * 64 + (eerst ? m.klip : m.klip2))!; a[o] = m.x; a[o + 1] = m.h; a[o + 2] = m.z; a[o + 3] = m.w; if (eerst && m.mix > 0.015) { const k2 = klips[m.klip2]; a[o + 4] = r1 + (Math.round(f1) % k1.n); a[o + 5] = this.eerste.get(m.wie * 64 + m.klip2)! + (Math.round(((m.klok2 / (k2.gang || k2.duur)) % 1) * k2.n) % k2.n); a[o + 6] = m.mix * m.mix * (3 - 2 * m.mix); } else { a[o + 4] = r1 + i1; a[o + 5] = r1 + ((i1 + 1) % k1.n); a[o + 6] = f1 - i1; } a[o + 7] = m.maat * klein; const s = m.stof, q = this.stoffen[m.wie]; a[o + 8] = s ? Math.min(s[0] / Math.max(q[0], 0.012), 9) : 1; a[o + 9] = s ? Math.min(s[1] / Math.max(q[1], 0.012), 9) : 1; a[o + 10] = s ? Math.min(s[2] / Math.max(q[2], 0.012), 9) : 1; a[o + 11] = s ? m.wie + 1 : -m.wie - 1; };
      bol.center.set(m.x, m.h + 0.95, m.z); bol.radius = 1.4; const zicht = kegel.intersectsSphere(bol), nat = zicht && d < 110 && this.spiegelt(m.x - 0.5, m.z - 0.5, m.x + 0.5, m.z + 0.5, m.h + 1.9); // wie net buiten beeld staat werpt alleen nog zijn schaduw erin
      if (zicht) zet(this.rijen[lod]); if (nat) zet(this.rijen[3]); if (d < 95) zet(lod ? S : scherp); if (d < 75 && m.trap < 0) { const o = V.n++ * 4; V.a[o] = m.x; V.a[o + 1] = m.h; V.a[o + 2] = m.z; V.a[o + 3] = m.w; }
      if (m.trap >= 0) { const l = LAK[m.lak % LAK.length], rijd = (r: Rij) => { const o = r.n++ * 8; r.a[o] = m.x; r.a[o + 1] = m.h; r.a[o + 2] = m.z; r.a[o + 3] = m.w; r.a[o + 4] = m.trap % 10000; r.a[o + 5] = l[0]; r.a[o + 6] = l[1]; r.a[o + 7] = l[2]; }; if (zicht) rijd(F[lod ? 1 : 0]); if (nat) rijd(F[2]); if (d < 150) rijd(F[3]);
        const sn = Math.sin(m.w), cs = Math.cos(m.w), voor = -(dx * sn + dz * cs) / Math.max(d, 0.1); if (Math.abs(voor) > 0.1) { const k = Math.abs(voor) * (0.2 + 1.3 * donker), zz = voor > 0 ? 0.5 : -0.95; g.zet(m.x + sn * zz, m.h + (voor > 0 ? 0.83 : 0.64), m.z + cs * zz, 0.12 + 0.14 * donker, k, voor > 0 ? k * 0.92 : k * 0.05, voor > 0 ? k * 0.75 : k * 0.04, 0.3); } }
    }
    for (const r of new Set(this.aan.map(x => x.rij))) r.klaar(); for (const x of this.aan) { x.vorm.instanceCount = x.rij.n; x.beeld.visible = x.rij.n > 0; }
  }
}
