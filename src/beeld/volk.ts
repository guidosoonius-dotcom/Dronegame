// Tekent alle mensen: elk figuur in drie vormen (en de verste nog eens voor in het water), die op de grafische chip bewegen. Per vorm gaan ze allemaal tegelijk, in één opdracht, en wat ze vasthouden ook. De bewegingen worden één keer bij het laden uitgerekend, voor ieders eigen bouw.
import * as THREE from 'three';
import { fietsvorm } from '../stad/fiets';
import { BIJ, KLIP, type Mens } from '../stad/mens';
import type { Gloed } from './gloed';
import type { Blik } from './keuze';
import type { Podium } from './levend';
import { PLAT, Rij, STEMPEL } from './rijen';
import { fiets, fietsSchaduw, mens, mensSchaduw, voetvlek } from './shaders/mens';
import { LAAG } from './spiegel';
import type { Pakket, Vorm } from './vormen';
import { beeldLos } from './zuinig';

/** `mond`: hoe ver boven en voor het hoofdgewricht zijn mond zit. `ouder`: waar elk bot aan vastzit, voor wie geen mens is: een paard heeft voorpoten en een staart. */
interface Figuur { naam: string; ouder?: number[]; hoog: number; laag?: number; mond?: [number, number]; rust: [number, number, number][]; stof: number[] | null; lod: number[][] }
/** `gang`: meters per rondje, of 0 voor wie blijft staan. `voet`: wie loopt of staat heeft altijd een voet aan de grond ('elk'); 'laagst' kan ook springen, 'gemiddeld' zit, 'geen' laat alles zoals het is. `mond`: wie drinkt brengt zijn pols naar `bij`, gezien vanaf zijn eigen mond; `mee`: per beeld hoe ver hij daarmee is. */
interface Klip { naam: string; n: number; duur: number; gang: number; heup: number; voet?: 'elk' | 'laagst' | 'gemiddeld' | 'geen'; mond?: { arm: number; bij: V; mee: number[] } }
/** `los`: wat iemand vasthoudt, gemaakt voor precies zijn handen; voorbij `ver` meter zie je het niet meer. */
export interface MensKop { wie: Figuur[]; klips: Klip[]; lagen: number; los?: { naam: string; wie: number; ver: number; vorm: number[] }[] }
const OUDER = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20], N = OUDER.length, TOT = [12, 42], PER = ['aPlek', 'aDans', 'aStof'], VOETEN = [[16, 17], [20, 21]];
const RIJEN = 2048, SPRINGT = new Set<number>([KLIP.ren, KLIP.dans, KLIP.zwaai]), bol = new THREE.Sphere(), LAK = [[0.03, 0.03, 0.035], [0.47, 0.05, 0.07], [0.1, 0.27, 0.45], [0.16, 0.36, 0.25], [0.82, 0.78, 0.7], [0.1, 0.1, 0.11], [0.86, 0.5, 0.1]];

type V = [number, number, number];
/** Waar het donker onder de voeten ligt, in meters naar voren: één vlek voor wie op twee benen loopt, twee voor wie er vier heeft. */
const TWEE = [0], VIER = [0.55, -0.55];
/** De fiets (src/stad/fiets.ts): waar de heup boven het zadel zit en waar de trappers om draaien (hoogte, naar voren), hoe lang een crank is, en waar de linkerpols boven het handvat hangt. */
const ZADEL = [1.045, -0.215], AS = [0.3, -0.12], CRANK = 0.165, STUUR: V = [0.268, 1.098, 0.1];
/** Waar de rechterpols van de schipper boven de helmstok hangt, vanaf de bodem van zijn sloep (hoe hoog hij daar zit: src/stad/volk.ts). Eerst de benen en dan pas de armen: zijn voeten zeggen hoe hoog zijn handen zijn. */
const HELM: V = [-0.27, 0.845, 0.355], VOLGORDE = [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11, 12, 13];
/** Buigt een arm of been zo dat het eind op zijn plek komt. `o`: waar de draai van het eerste bot staat; `van`, `lid1`, `lid2`: waar het begint, en de twee delen zoals ze in rust liggen; `heen`: de kant waar de elleboog of knie naartoe gaat. */
function buig(q: Float32Array, o: number, van: THREE.Vector3, lid1: THREE.Vector3, lid2: THREE.Vector3, doel: THREE.Vector3, heen: THREE.Vector3) {
  const a = lid1.length(), b = lid2.length(), d = doel.clone().sub(van), l = Math.min(d.length(), (a + b) * 0.999), t = (a * a - b * b + l * l) / (2 * l); d.normalize(); const knik = d.clone().multiplyScalar(t).addScaledVector(heen.clone().addScaledVector(d, -heen.dot(d)).normalize(), Math.sqrt(Math.max(a * a - t * t, 0))), rest = d.multiplyScalar(l).sub(knik);
  for (const [i, lid, naar] of [[o, lid1, knik], [o + 4, lid2, rest]] as const) { const r = new THREE.Quaternion().fromArray(q, i); new THREE.Quaternion().setFromUnitVectors(lid.clone().applyQuaternion(r).normalize(), naar.clone().normalize()).multiply(r).toArray(q, i); }
}
/** Haalt de bewegingen uit het pakket, na de lijven: per beeld en per bot een draai, en waar de heup is. */
export const dansen = (pak: Pakket<MensKop>) => pak.kop.klips.map(k => { const q = new Float32Array(k.n * N * 4), h = new Float32Array(k.n * 3); for (let j = 0; j < N * 4; j++) { const r = pak.twee(k.n); for (let f = 0; f < k.n; f++) q[f * N * 4 + j] = r[f] / 4000; } for (let j = 0; j < 3; j++) { const r = pak.twee(k.n); for (let f = 0; f < k.n; f++) h[f * 3 + j] = r[f] / 4000; } return { q, h }; });
/** Rekent voor één persoon één beweging uit: per beeld en per bot een draai en een verschuiving. `rij`: waar een beeld in `uit` begint. */
export function choreografie(k: Klip, soort: number, q: Float32Array, h: Float32Array, { rust, laag: bank = 0.365, mond = [0.045, 0.14], ouder }: Figuur, uit: Float32Array, rij: (r: number) => number) {
  const boom = ouder ?? OUDER, diep = (j: number): number => (j > 0 ? 1 + diep(boom[j]) : 0), orde = ouder ? [...VOLGORDE].sort((a, b) => diep(a) - diep(b)) : VOLGORDE;
  const s = rust[0][1] / k.heup, laag: number[] = [], P = new Float64Array(N * 3), d = [0, 0, 0], voet = k.voet ?? (soort === KLIP.fiets ? 'geen' : SPRINGT.has(soort) ? 'laagst' : soort === KLIP.zit ? 'gemiddeld' : 'elk');
  const draai = (o: number, x: number, y: number, z: number) => { const a = q[o], b = q[o + 1], c = q[o + 2], w = q[o + 3], u = b * z - c * y + w * x, v = c * x - a * z + w * y, t = a * y - b * x + w * z; d[0] = x + 2 * (b * t - c * v); d[1] = y + 2 * (c * u - a * t); d[2] = z + 2 * (a * v - b * u); };
  const rijdt = soort === KLIP.fiets, fietst = rijdt || soort === KLIP.wacht, stuurt = soort === KLIP.stuurt; if (fietst || stuurt || k.mond) q = q.slice(); // hoe lang iemand ook is: het zitvlak op het zadel, de handen om het stuur en de voeten op de trappers
  const zet = (Q: number, j: number, doel: V, heen: V) => { const v = (i: number, o: number) => new THREE.Vector3(...rust[i]).sub(new THREE.Vector3(...rust[o])); buig(q, Q + j * 4, new THREE.Vector3().fromArray(P, j * 3), v(j + 1, j), v(j + 2, j + 1), new THREE.Vector3(...doel), new THREE.Vector3(...heen)); };
  for (let f = 0; f < k.n; f++) {
    const Q = f * N * 4, R = rij(f); P[0] = h[f * 3] * s; P[1] = rust[0][1] + h[f * 3 + 1] * s; P[2] = (ouder ? rust[0][2] : 0) + h[f * 3 + 2] * s; if (rijdt) { P[0] = h[f * 3]; P[1] = ZADEL[0]; P[2] = ZADEL[1]; }
    let l = Infinity; for (const j of orde) { const r = rust[j]; if (j) { const o = boom[j], p = rust[o]; draai(Q + o * 4, r[0] - p[0], r[1] - p[1], r[2] - p[2]); for (let i = 0; i < 3; i++) P[j * 3 + i] = P[o * 3 + i] + d[i]; }
      if (fietst && (j === 7 || j === 11)) { const w = j === 7 ? 1 : -1; zet(Q, j, [w * STUUR[0], STUUR[1], STUUR[2]], [w * 0.75, -1, -0.3]); }
      if (fietst && (j === 14 || j === 18)) { const w = j === 14 ? 1 : -1, t = (f / k.n) * 2 * Math.PI, enkel = rust[j + 2][1]; if (rijdt) draai(Q + (j + 2) * 4, 0, enkel + 0.011, -0.115); zet(Q, j, rijdt ? [w * 0.115 + d[0], AS[0] + w * CRANK * Math.cos(t) + d[1], AS[1] + w * CRANK * Math.sin(t) + d[2]] : [w * 0.19, enkel, 0.02], [w * 0.12, 0.3, 1]); }
      if (j === 6) { for (const [e, t] of VOETEN) { draai(Q + e * 4, 0, -rust[e][1], -0.05); l = Math.min(l, P[e * 3 + 1] + d[1]); draai(Q + t * 4, 0, -rust[t][1], 0.03); l = Math.min(l, P[t * 3 + 1] + d[1]); } laag.push(l); }
      if (j === k.mond?.arm) { const { bij, mee } = k.mond, pols = [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]]; for (const i of [j, j + 1]) { const a = rust[i], b = rust[i + 1]; draai(Q + i * 4, b[0] - a[0], b[1] - a[1], b[2] - a[2]); for (let c = 0; c < 3; c++) pols[c] += d[c]; }
        draai(Q + 20, bij[0], mond[0] + bij[1], mond[1] + bij[2]); zet(Q, j, pols.map((p, c) => p + (P[15 + c] + d[c] - p) * mee[f]) as V, [j === 7 ? 0.7 : -0.7, -1, 0.1]); }
      if (stuurt && j === 11) zet(Q, j, [HELM[0], HELM[1] - Math.max(0.035, 0.4 - bank) + l, HELM[2]], [-0.8, -1, -0.3]);
      const a = R + j * 8, b = Q + j * 4; draai(b, r[0], r[1], r[2]); for (let i = 0; i < 4; i++) uit[a + i] = q[b + i]; for (let i = 0; i < 3; i++) uit[a + 4 + i] = P[j * 3 + i] - d[i]; }
  }
  if (voet === 'geen') return; const vast = voet === 'laagst' ? Math.min(...laag) : voet === 'gemiddeld' ? laag.reduce((a, b) => a + b) / k.n : 0;
  for (let f = 0; f < k.n; f++) for (let j = 0, o = rij(f) + 5; j < N; j++, o += 8) uit[o] -= voet === 'elk' ? laag[f] : vast;
}

/** Alle lijven in één beeld, hoekpunt voor hoekpunt: vier getallen van 32 bits. Binnen een soort (dichtbij, verderop, ver weg, en wat ze vasthouden) krijgt elk evenveel plek; wat niet nodig is blijft leeg. Terug: per soort het begin en de maat. */
function lijven(soorten: { vorm: Vorm; laag: number }[][]) {
  const maten = soorten.map(l => Math.max(0, ...l.map(v => v.vorm.ix.length))), begin: number[] = []; let som = 0; soorten.forEach((l, i) => { begin.push(som); som += maten[i] * l.length; }); const hoog = Math.ceil(som / 1024), a = new Uint32Array(hoog * 1024 * 4), vast = (v: number) => Math.round(((v + 1.5) / 4) * 65535);
  soorten.forEach((ls, l) => ls.forEach(({ vorm: v, laag }, nr) => { let o = (begin[l] + nr * maten[l]) * 4; const b = v.bot!; for (const i of v.ix) { const u = Math.round((v.uv[i * 2] / 65535) * 4095), w = Math.round((v.uv[i * 2 + 1] / 65535) * 4095); a[o++] = vast(v.plek[i * 3]) + vast(v.plek[i * 3 + 1]) * 65536; a[o++] = vast(v.plek[i * 3 + 2]) + u * 65536; a[o++] = w + b[i * 4] * 4096 + b[i * 4 + 1] * 131072 + b[i * 4 + 2] * 4194304; a[o++] = v.norm[i * 4] + 127 + (v.norm[i * 4 + 1] + 127) * 256 + (v.norm[i * 4 + 2] + 127) * 65536 + laag * 16777216; } }));
  const beeld = new THREE.DataTexture(a, 1024, hoog, THREE.RGBAIntegerFormat, THREE.UnsignedIntType); beeld.internalFormat = 'RGBA32UI'; beeld.needsUpdate = true; return { beeld: beeldLos(beeld), begin, maten };
}
/** Niets dan volgnummers: de rest haalt de shader uit het beeld met de lijven. */
const nummers = (n: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)); return g; };


export class Volkbeeld {
  private readonly mensen: Mens[]; private readonly klips: Klip[]; private readonly eerste = new Map<number, number>(); private readonly stoffen: (readonly number[])[]; readonly beelden: THREE.Mesh[] = [];
  /** Zoveel meter steekt iemand om zijn midden heen uit: een paard is langer dan een mens. */
  private readonly ruim: number[];
  private readonly alle: Rij[]; private readonly schaal: Float32Array[]; private readonly rijen: Rij[]; private readonly spiegelt: Podium['spiegelt']; private readonly vlekken: Rij; private readonly schimmen: Rij; private readonly scherp: Rij; private readonly fietsen: Rij[]; private readonly bakken: Rij[]; private readonly aan: { rij: Rij; vorm: THREE.InstancedBufferGeometry; beeld: THREE.Mesh }[] = [];
  /** Wat iemand vasthoudt: waar het in zijn soort staat, tot hoe ver je het ziet, en in welke rij het komt; `schim` is de rij van de schaduwen. */
  private readonly los: ({ nr: number; ver: number; rij: Rij; schim: Rij; groot: boolean } | undefined)[] = [];

  /** `paren`: wie nog meer welke beweging kan maken (wie, KLIP), voor als mensen onderweg iets anders gaan doen. */
  constructor(p: Podium, pak: Pakket<MensKop>, foto: THREE.Texture, mensen: Mens[], paren: (readonly [wie: number, klip: number])[] = []) {
    const { wie, klips, los = [] } = pak.kop, lijf = wie.map(w => w.lod.map(([laag, ...m]) => ({ laag, vorm: pak.vorm(m, true) }))); this.mensen = mensen; this.klips = klips; this.stoffen = wie.map(w => w.stof ?? [1, 1, 1]); this.ruim = wie.map(w => (w.ouder ? 2.1 : 1.4)); this.schaal = wie.map(w => Float32Array.from(klips, k => w.rust[0][1] / k.heup)); // wie langere benen heeft, neemt grotere stappen
    const dans = dansen(pak);
    const dingen = los.map(({ vorm: [laag, ...m] }) => ({ laag, vorm: pak.vorm(m, true) })), groot = dingen.map(d => d.vorm.ix.length > 330), { beeld, begin, maten } = lijven([...[0, 1, 2].map(l => lijf.map(w => w[l])), dingen.filter((_, i) => !groot[i]), dingen.filter((_, i) => groot[i])]);
    let rij = 0; const nodig: [wie: number, klip: number, rij: number][] = [], neem = (w: number, k: number) => { if (this.eerste.has(w * 64 + k)) return; this.eerste.set(w * 64 + k, rij); nodig.push([w, k, rij]); rij += klips[k].n; }; for (const m of mensen) for (const k of [m.klip, m.klip2, ...(m.trap < 0 && !klips[m.klip].gang && !wie[m.wie].ouder ? [KLIP.zwaai] : [])]) neem(m.wie, k); for (const [w, k] of paren) neem(w, k);
    const kolommen = Math.ceil(rij / RIJEN), breed = N * 2 * kolommen, hoog = Math.min(rij, RIJEN), b = new Float32Array(breed * hoog * 4); for (const [w, k, r] of nodig) choreografie(klips[k], k, dans[k].q, dans[k].h, wie[w], b, f => { const i = r + f; return ((i % RIJEN) * breed + Math.floor(i / RIJEN) * N * 2) * 4; }); const bot = new THREE.DataTexture(b, breed, hoog, THREE.RGBAFormat, THREE.FloatType); bot.needsUpdate = true; beeldLos(bot);
    const mat = (s: typeof mens, l: number, meer: object) => p.mat(s, { ...meer, uniforms: { ...p.u, uVolk: { value: foto }, uBot: { value: bot }, uLijf: { value: beeld }, uVak: { value: new THREE.Vector3(begin[l], maten[l], l === 2 ? 1 : 0) } } }), vol = [0, 1, 2].map(l => mat(mens, l, { side: THREE.DoubleSide })), plat = [1, 2].map(l => mat(mensSchaduw, l, { ...PLAT, ...STEMPEL })), nr = maten.map(nummers);
    const zet = (rij: Rij, g: THREE.BufferGeometry, namen: string[], mat: THREE.Material, orde: number, inWater = false) => { const v = rij.hang(g, namen); v.boundingSphere = new THREE.Sphere(); const o = p.zet(new THREE.Mesh(v, mat), orde); o.visible = false; if (inWater) o.layers.set(LAAG); this.beelden.push(o); this.aan.push({ rij, vorm: v, beeld: o }); }, n = mensen.length;
    this.spiegelt = p.spiegelt; this.rijen = [0, 1, 2, 2].map((l, i) => { const r = new Rij(n, 12); zet(r, nr[l], PER, vol[l], 1, i > 2); return r; });
    this.schimmen = new Rij(n, 12); this.scherp = new Rij(n, 12); zet(this.scherp, nr[1], PER, plat[0], 3); zet(this.schimmen, nr[2], PER, plat[1], 3); this.vlekken = new Rij(n + mensen.filter(m => wie[m.wie].ouder).length, 4); zet(this.vlekken, new THREE.PlaneGeometry(2, 2), ['aPlek'], p.mat(voetvlek, PLAT), 3);
    for (const g of [false, true]) { const l = g ? 4 : 3; if (!maten[l]) continue; const houdt = mensen.filter(m => m.bij !== undefined).length || n, r = new Rij(houdt, 12), rs = new Rij(houdt, 12); let nr0 = 0; zet(r, nr[l], PER, mat(mens, l, { side: THREE.DoubleSide }), 1); zet(rs, nr[l], PER, mat(mensSchaduw, l, { ...PLAT, ...STEMPEL }), 3); los.forEach((d, i) => { if (groot[i] === g) this.los[BIJ[d.naam as keyof typeof BIJ] * 64 + d.wie] = { nr: nr0++, ver: d.ver, rij: r, schim: rs, groot: g }; }); }
    const fm = p.mat(fiets, { side: THREE.DoubleSide }), fs = p.mat(fietsSchaduw, { ...PLAT, ...STEMPEL }), rit = ['aPlek', 'aRit'], [stads, bak] = [false, true].map(bak => { const rijders = mensen.filter(q => q.trap >= 0 && !!q.bak === bak).length; if (!rijders) return []; const dicht = fietsvorm(true, bak), ver = fietsvorm(false, bak); return [dicht, ver, ver, ver].map((v, i) => { const r = new Rij(rijders, 8); if (i < 3) zet(r, v, rit, fm, 1, i > 1); else zet(r, v, rit, fs, 3); return r; }); }); this.fietsen = stads; this.bakken = bak; this.alle = [...new Set(this.aan.map(x => x.rij))]; // dichtbij, ver weg, in het water en de schaduw
  }

  /** Bij welk beeldje van zijn beweging iemand is. */
  private beeldje(m: Mens, soort: number, klok: number) { const k = this.klips[soort], r = (klok / (k.gang ? k.gang * m.maat * this.schaal[m.wie][soort] : k.duur)) % 1; return (r < 0 ? r + 1 : r) * k.n; }

  stap(b: Blik, cam: THREE.Vector3, donker: number, g: Gloed, kegel: THREE.Frustum, buiten = true, binnen = true) {
    for (const x of this.aan) x.rij.n = 0; const { vlekken: V, schimmen: S, scherp, klips } = this, zoom = (b.breed / 1.45) * 0.84;
    for (const m of this.mensen) {
      if (m.weg || !(m.binnen ? binnen : buiten)) continue; const dx = m.x - b.x, dz = m.z - b.z, d2 = dx * dx + dz * dz; if (d2 > 44100) continue; const marge = b.marge + 2.5, diep = dx * b.vx + dz * b.vz; if (diep < -marge || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + marge) continue;
      const d = Math.hypot(d2 ** 0.5, m.h + 1 - cam.y), e = d * zoom, lod = e < TOT[0] ? 0 : e < TOT[1] ? 1 : 2, klein = d > 170 ? Math.max(0, (210 - d) / 40) : 1, eerst = m.mix < 0.985, k1 = klips[eerst ? m.klip : m.klip2], f1 = eerst ? this.beeldje(m, m.klip, m.klok) : this.beeldje(m, m.klip2, m.klok2), i1 = Math.min(Math.floor(f1), k1.n - 1);
      const zet = (r: Rij) => { const o = r.n++ * 12, a = r.a, r1 = this.eerste.get(m.wie * 64 + (eerst ? m.klip : m.klip2))!; a[o] = m.x; a[o + 1] = m.h; a[o + 2] = m.z; a[o + 3] = m.w; if (eerst && m.mix > 0.015) { const k2 = klips[m.klip2]; a[o + 4] = r1 + (Math.round(f1) % k1.n); a[o + 5] = this.eerste.get(m.wie * 64 + m.klip2)! + (Math.round(this.beeldje(m, m.klip2, m.klok2)) % k2.n); a[o + 6] = m.mix * m.mix * (3 - 2 * m.mix); } else { a[o + 4] = r1 + i1; a[o + 5] = r1 + ((i1 + 1) % k1.n); a[o + 6] = f1 - i1; } a[o + 7] = m.maat * klein; const s = m.stof, q = this.stoffen[m.wie]; a[o + 8] = s ? Math.min(s[0] / Math.max(q[0], 0.012), 9) : 1; a[o + 9] = s ? Math.min(s[1] / Math.max(q[1], 0.012), 9) : 1; a[o + 10] = s ? Math.min(s[2] / Math.max(q[2], 0.012), 9) : 1; a[o + 11] = s ? m.wie + 1 : -m.wie - 1; };
      const ruim = this.ruim[m.wie], rand = ruim - 0.9; bol.center.set(m.x, m.h + 0.95, m.z); bol.radius = ruim; const zicht = kegel.intersectsSphere(bol), nat = zicht && d < 110 && this.spiegelt(m.x - rand, m.z - rand, m.x + rand, m.z + rand, m.h + 1.9); // wie net buiten beeld staat werpt alleen nog zijn schaduw erin
      const ding = m.bij === undefined ? undefined : this.los[m.bij * 64 + m.wie]; if (ding && d < ding.ver && (zicht || (ding.groot && d < 40))) for (const r of m.zweeft ? [ding.rij] : [ding.rij, ding.schim]) { zet(r); r.a[r.n * 12 - 1] = -ding.nr - 1; }
      if (zicht) zet(this.rijen[lod]); if (nat) zet(this.rijen[3]); if (d < 95 && !m.zweeft) zet(lod ? S : scherp); if (d < 75 && m.trap < 0 && !m.zweeft) for (const u of ruim > 2 ? VIER : TWEE) { const o = V.n++ * 4; V.a[o] = m.x + Math.sin(m.w) * u; V.a[o + 1] = m.h; V.a[o + 2] = m.z + Math.cos(m.w) * u; V.a[o + 3] = m.w; }
      if (m.trap >= 0) { const F = m.bak ? this.bakken : this.fietsen, l = LAK[m.lak % LAK.length], rijd = (r: Rij) => { const o = r.n++ * 8; r.a[o] = m.x; r.a[o + 1] = m.h; r.a[o + 2] = m.z; r.a[o + 3] = m.w; r.a[o + 4] = m.trap % 10000; r.a[o + 5] = l[0]; r.a[o + 6] = l[1]; r.a[o + 7] = l[2]; }; if (zicht) rijd(F[lod ? 1 : 0]); if (nat) rijd(F[2]); if (d < 150) rijd(F[3]);
        const sn = Math.sin(m.w), cs = Math.cos(m.w), voor = -(dx * sn + dz * cs) / Math.max(d, 0.1); if (Math.abs(voor) > 0.1) { const k = Math.abs(voor) * (0.2 + 1.3 * donker), zz = voor > 0 ? (m.bak ? 1.52 : 0.5) : -0.95; g.zet(m.x + sn * zz, m.h + (voor > 0 ? (m.bak ? 0.69 : 0.83) : 0.64), m.z + cs * zz, 0.12 + 0.14 * donker, k, voor > 0 ? k * 0.92 : k * 0.05, voor > 0 ? k * 0.75 : k * 0.04, 0.3); } }
    }
    for (const r of this.alle) r.klaar(); for (const x of this.aan) { x.vorm.instanceCount = x.rij.n; x.beeld.visible = x.rij.n > 0; }
  }
}
