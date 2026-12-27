// De stad uit de kaart, met wat er in Waddinxveen aan grond bij komt: de grazige kanten van honderden sloten, de hellingen rond de hefbrug, de spoordijk, en de lage kant van het Gouweplein. Wat daar staat zakt mee.
import { BufferAttribute, BufferGeometry, ShapeUtils, Sphere, Vector2, Vector3 } from 'three';
import { KAART } from '../kaart';
import type { Groep } from '../../stad/aankleding';
import { bouwStad as gewoon, type Stad } from '../../stad/uitpakken';
import type { Extra } from '../../stad/verrijk';
import dektuin from './data/dektuin.json';
import { HELLING } from './helling';
import { VERF } from './icoon';
import { bodem, BOVEN, hoogte, RAND, schuin, STOEP, trede, TREDEN, type XY } from './laagte';
import { spoordijk } from './spoor';
import { metStraatbeeld } from './straatbeeld';
export type { Stad };

/** Zo ver ligt de voet van de slootkant in het water, en zo ver begint hij erboven in het gras. */
const VOET = 0.85, KRUIN = 0.3;
/** De grond die niet vlak is. Het eerste getal van aPand zegt wat het is: 1 een helling, 2 een slootkant. */
class Grond {
  readonly p: number[] = []; readonly s: number[] = [];
  vlak(soort: number, ...h: [number, number, number][]) { for (const i of [0, 1, 2, 0, 2, 3]) { const [x, y, z] = h[i]; this.p.push(x, z, -y); this.s.push(soort, 0); } }
  /** Een plat stuk grond op hoogte `z`, zoals de daktuinen van het Gouweplein. */
  plat(rand: number[][], z: number) { const v = rand.map(([x, y]) => new Vector2(x, y)); for (const d of ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = d.map(i => rand[i]), om = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0; for (const [x, y] of om ? [a, c, b] : [a, b, c]) { this.p.push(x, z, -y); this.s.push(1, 0); } } }
  /** Een punt van de kuil: soort 1, met erbij hoe schuin het daar ligt. Zo kleurt een glooiing vloeiend in plaats van per driehoek (beeld/shaders/omgeving.ts). */
  punt(x: number, y: number, z: number, [oost, noord]: readonly [number, number]) { const klem = (v: number) => Math.max(-1.9, Math.min(1.9, v)); this.p.push(x, z, -y); this.s.push(1, 1 + Math.round((klem(oost) + 2) * 64) + (2 - klem(noord)) / 4); }
  bouw() { const g = new BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('aPand', new BufferAttribute(new Float32Array(this.s), 2)); g.setIndex(new BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1)); g.computeVertexNormals(); g.boundingSphere = new Sphere(new Vector3(), KAART.maat * 0.76); return g; }
}

/** De kanten staan achter elkaar in het bestand, met het water rechts. Waar er twee op elkaar aansluiten, delen ze een hoek. */
function kanten(g: Grond, q: Int16Array) {
  const n = q.length / 4, haaks = (i: number): [number, number] => { const [a, b, c, d] = q.subarray(i * 4, i * 4 + 4), l = Math.hypot(c - a, d - b) || 1; return [(d - b) / l, (a - c) / l]; }, vast = (i: number, j: number) => i >= 0 && j < n && q[i * 4 + 2] === q[j * 4] && q[i * 4 + 3] === q[j * 4 + 1];
  const knik = (i: number, j: number, ik: number): [number, number] => { const a = haaks(ik); if (!vast(i, j)) return a; const b = haaks(ik === i ? j : i), k = 1 + a[0] * b[0] + a[1] * b[1]; return k < 0.5 ? a : [(a[0] + b[0]) / k, (a[1] + b[1]) / k]; };
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [0, 1, 2, 3].map(k => q[i * 4 + k] / 40), m = knik(i - 1, i, i), e = knik(i, i + 1, i); g.vlak(2, [a - m[0] * KRUIN, b - m[1] * KRUIN, 0.015], [a + m[0] * VOET, b + m[1] * VOET, -1.35], [c + e[0] * VOET, d + e[1] * VOET, -1.35], [c - e[0] * KRUIN, d - e[1] * KRUIN, 0.015]); }
}

/** De lage grond achter het Gouweplein, in vakken van twee meter; langs de rand op maat gesneden. */
const VAK = 2;
/** Het stuk van een veelhoek aan één kant van een lijn: `as` 0 is oost, 1 is noord. */
const snij = (v: XY[], as: 0 | 1, grens: number, groter: boolean): XY[] => { const uit: XY[] = []; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], in_ = (p: XY) => (groter ? p[as] >= grens : p[as] <= grens); if (in_(a)) uit.push(a); if (in_(a) !== in_(b)) { const t = (grens - a[as]) / (b[as] - a[as]), q: XY = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[as] = grens; uit.push(q); } } return uit; };
function kuil(g: Grond) {
  const weet = new Map<string, [number, readonly [number, number]]>(), zet = ([x, y]: XY) => { const k = `${x},${y}`; let v = weet.get(k); if (!v) weet.set(k, (v = [bodem(x, y), schuin(x, y)])); g.punt(x, y, v[0], v[1]); };
  const xs = RAND.map(p => p[0]), ys = RAND.map(p => p[1]), vloer = (l: number[]) => Math.floor(Math.min(...l) / VAK) * VAK;
  for (let y = vloer(ys); y < Math.max(...ys); y += VAK) { const rij = snij(snij(RAND, 1, y, true), 1, y + VAK, false);
    for (let x = vloer(xs); x < Math.max(...xs); x += VAK) { const v = snij(snij(rij, 0, x, true), 0, x + VAK, false).filter((p, i, l) => { const q = l[(i + 1) % l.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; }); if (v.length < 3) continue;
      for (const d of ShapeUtils.triangulateShape(v.map(p => new Vector2(...p)), [])) { const [a, b, c] = d.map(i => v[i]), o = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(o) > 1e-7) for (const p of o > 0 ? [a, b, c] : [a, c, b]) zet(p); } } }
  // een smalle strook onder de rand van de straat: de hoekpunten van de twee vlakken passen daar niet precies op elkaar
  for (let i = 0; i < BOVEN.length - 1; i++) { const [a, b] = [BOVEN[i], BOVEN[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (a[1] - b[1]) / l, ny = (b[0] - a[0]) / l, op = (p: XY, d: number): [number, number, number] => [p[0] + nx * d, p[1] + ny * d, -0.04]; g.vlak(1, op(a, -0.25), op(b, -0.25), op(b, 0.4), op(a, 0.4)); }
  // de treden van de brede trap zijn van dezelfde klinkers als het plein; de randen ertussen staan in zuidplein.ts
  g.plat(STOEP, -0.004); for (const { h, rand } of TREDEN) g.plat(rand, h);
}
/** Alles wat in de kuil staat, zakt naar de grond. `plek` is per ding x, hoogte, z en draai; wie over een lijn rent, volgt de grond. */
function verlaag(groepen: Groep[]) {
  const gehad = new Set<Float32Array>(); // een rek en de fietsen erin delen soms dezelfde lijst
  for (const g of groepen) {
    const rijdt = new Set(g.rit?.map(r => r.i)); if (!gehad.has(g.plek)) for (let i = 0; i < g.plek.length / 4; i++) if (!rijdt.has(i)) g.plek[i * 4 + 1] += hoogte(g.plek[i * 4], -g.plek[i * 4 + 2], trede); gehad.add(g.plek);
    g.rit = g.rit?.map(r => { const { p, h } = r.lijn, laag = Float32Array.from({ length: p.length / 2 }, (_, i) => hoogte(p[i * 2], -p[i * 2 + 1])); return h || !laag.some(v => v) ? r : { ...r, lijn: { ...r.lijn, h: laag } }; });
  }
}

export function bouwStad(stad: ArrayBuffer, kadeBuf: ArrayBuffer, extra: Extra): Stad {
  const q = new Int16Array(kadeBuf), nMuur = q[0], s = gewoon(stad, q.slice(4, 4 + nMuur * 4).buffer, metStraatbeeld(extra)), g = new Grond();
  // op de begane grond van het Gouweplein zitten overal winkels; het deel achter de komma van het jaar verklapt dat aan de shader
  const muur = s.beeld.getAttribute('aMuur').array as Float32Array, pand = s.beeld.getAttribute('aPand').array as Float32Array; for (let i = 0; i < pand.length / 2; i++) if (pand[i * 2 + 1] >= VERF.rood && pand[i * 2 + 1] <= VERF.wit) muur[i * 4 + 3] += 0.46;
  kanten(g, q.subarray(4 + nMuur * 4)); for (const v of dektuin.vlak) g.plat(v, dektuin.hoog + 0.07); kuil(g); const af = g.p.length / 3; for (const [a, b, c, d] of [...HELLING, ...spoordijk()]) g.vlak(1, a, b, c, d); const dijk = g.bouw();
  const oud = s.bots.getAttribute('position').array as Float32Array, idx = s.bots.getIndex()!.array as Uint32Array, erbij = Float32Array.from(g.p.slice(af * 3)), p = new Float32Array(oud.length + erbij.length), i = new Uint32Array(idx.length + erbij.length / 3);
  p.set(oud); p.set(erbij, oud.length); i.set(idx); for (let j = 0; j < erbij.length / 3; j++) i[idx.length + j] = oud.length / 3 + j; const bots = new BufferGeometry(); bots.setAttribute('position', new BufferAttribute(p, 3)); bots.setIndex(new BufferAttribute(i, 1));
  verlaag(s.groepen); return { ...s, bots, dijk };
}
