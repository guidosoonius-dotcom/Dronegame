// Bouwt Gouda in 1670. Net als in 1450 komt alleen de kade uit een bestand; huizen, muur, bruggen, Waag en kerk worden hier gemaakt.
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import { KAART } from '../kaart';
import type { Groep } from '../../stad/aankleding';
import type { Bouwer } from '../../stad/bouwer';
import { Dieren } from '../../stad/dieren';
import { Kist } from '../../stad/modellen';
import type { Stad } from '../../stad/uitpakken';
import { Werk } from '../../gouda1450/stad/hout';
import { bouwErf, bouwHuis, leesHuizen } from './huizen';
import { bouwPalen } from './haven';
import { bezet, bouwWerken } from './werken';
export type { Stad };

export interface Bron { kade: Int16Array; huizen: Int16Array; modellen: ArrayBuffer }

/** De kant van het water als losse rechthoeken: van net boven de straat tot onder het laagste water. */
function bouwKade(k: Int16Array): BufferGeometry {
  const n = k.length / 5, pos = new Float32Array(n * 12), nor = new Int8Array(n * 16), muur = new Float32Array(n * 16), pand = new Float32Array(n * 8), idx = new Uint32Array(n * 6);
  // een zachte oever loopt schuin af; waar twee stukken elkaar raken delen ze één richting, zodat er geen kier valt
  const richting = new Map<number, [number, number]>(), sleutel = (x: number, y: number) => (x + 40000) * 80000 + y + 40000; for (let i = 0; i < n; i++) { const [a, b, c, e, s] = k.subarray(i * 5, i * 5 + 5), l = Math.hypot(c - a, e - b) || 1; if (s === 1) for (const q of [sleutel(a, b), sleutel(c, e)]) { const r = richting.get(q) ?? [0, 0]; r[0] += (e - b) / l; r[1] += (c - a) / l; richting.set(q, r); } }
  const schuin = (x: number, y: number, nx: number, nz: number): [number, number] => { const r = richting.get(sleutel(x, y)); if (!r) return [nx, nz]; const l = Math.hypot(r[0], r[1]); if (l < 0.3) return [nx, nz]; const f = Math.min(1.6, 1 / Math.max(0.3, (r[0] * nx + r[1] * nz) / l)) / l; return [r[0] * f, r[1] * f]; };
  for (let i = 0; i < n; i++) {
    const [ax, ay, bx, by] = [0, 1, 2, 3].map(j => k[i * 5 + j] / 40), soort = k[i * 5 + 4], l = Math.hypot(bx - ax, by - ay) || 1, uit = soort === 1 ? 1.1 : 0, diep = soort === 4 ? -3.3 : soort === 2 ? -2.4 : -1.7, nx = (by - ay) / l, nz = (bx - ax) / l, v = i * 4, [px, pz] = soort === 1 ? schuin(k[i * 5], k[i * 5 + 1], nx, nz) : [nx, nz], [qx, qz] = soort === 1 ? schuin(k[i * 5 + 2], k[i * 5 + 3], nx, nz) : [nx, nz];
    const hoek = [[ax, 0.02, -ay], [bx, 0.02, -by], [bx + qx * uit, diep, -by + qz * uit], [ax + px * uit, diep, -ay + pz * uit]];
    hoek.forEach((p, j) => { pos.set(p, (v + j) * 3); const e = j === 1 || j === 2; nor.set([(e ? qx : px) * 78, soort === 1 ? 60 : 0, (e ? qz : pz) * 78, 0], (v + j) * 4); muur.set([j === 1 || j === 2 ? l : 0, l, 0, 0], (v + j) * 4); pand.set([i % 97, soort], (v + j) * 2); }); idx.set([v, v + 1, v + 2, v, v + 2, v + 3], i * 6);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 4, true)); g.setAttribute('aMuur', new BufferAttribute(muur, 4)); g.setAttribute('aPand', new BufferAttribute(pand, 2)); g.setIndex(new BufferAttribute(idx, 1));
  g.boundingSphere = new Sphere(new Vector3(KAART.x + KAART.maat / 2, 0, -(KAART.y + KAART.maat / 2)), KAART.maat * 0.76); return g;
}
/** Voegt bouwers samen tot één vorm. */
function samen(delen: Bouwer[]): BufferGeometry {
  const g = delen.map(d => d.bouw()), n = g.reduce((s, x) => s + x.attributes.position.count, 0), uit = new BufferGeometry();
  const plak = <T extends Float32Array | Int8Array | Uint8Array>(naam: string, a: T, stap: number, norm: boolean) => { let o = 0; for (const x of g) { a.set(x.attributes[naam].array as T, o); o += x.attributes[naam].array.length; } uit.setAttribute(naam, new BufferAttribute(a, stap, norm)); };
  plak('position', new Float32Array(n * 3), 3, false); plak('normal', new Int8Array(n * 4), 4, true); plak('aKleur', new Uint8Array(n * 4), 4, true);
  uit.setIndex(new BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1)); return uit;
}
const leeg = (): BufferGeometry => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(0), 3)); g.setIndex(new BufferAttribute(new Uint32Array(0), 1)); return g; };
const los = (p: Float32Array): BufferGeometry => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setIndex(new BufferAttribute(Uint32Array.from({ length: p.length / 3 }, (_, i) => i), 1)); return g; };

export function bouwStad(b: Bron): Stad {
  const w = new Werk(), huizen = leesHuizen(b.huizen, bezet); for (const h of huizen) { bouwHuis(w, h); bouwErf(w, h); } bouwWerken(w); bouwPalen(w, b.kade);
  const [punten, nummers] = w.vorm.schim(), schim = new BufferGeometry(); schim.setAttribute('position', new BufferAttribute(punten, 3)); const p = new Float32Array((punten.length / 3) * 2); for (let i = 0; i < p.length; i += 2) p[i + 1] = Math.min(-1, nummers[i]); schim.setAttribute('aPand', new BufferAttribute(p, 2));
  const groepen: Groep[] = [], dieren = new Dieren(new Kist(b.modellen), [], []), detail = samen([w.vast, w.groen]); groepen.push(...dieren.groepen);
  return { beeld: bouwKade(b.kade), bots: los(Float32Array.from(w.vorm.punten)), botsStijl: { goud: leeg(), pijpaarde: leeg() }, dieren, muren: leegMuren(), detail, schaduw: [schim], groepen, levend: w.rook, panden: huizen.length, driehoeken: detail.index!.count / 3 };
}
/** De losse muren van de andere steden zitten hier in het timmerwerk. */
function leegMuren(): BufferGeometry { const g = new BufferGeometry(); for (const [n, s] of [['position', 3], ['aMuur', 4], ['aPand', 2]] as const) g.setAttribute(n, new BufferAttribute(new Float32Array(0), s)); g.setAttribute('normal', new BufferAttribute(new Int8Array(0), 4, true)); g.setIndex(new BufferAttribute(new Uint32Array(0), 1)); return g; }
