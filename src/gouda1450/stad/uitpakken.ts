// Bouwt Gouda in 1450. Anders dan in de andere steden komt alleen de kade uit een bestand; huizen, kasteel, muur, bruggen en kerk worden hier getimmerd.
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import { KAART } from '../kaart';
import type { Groep } from '../../stad/aankleding';
import type { Bouwer } from '../../stad/bouwer';
import { Dieren } from '../../stad/dieren';
import { Kist } from '../../stad/modellen';
import type { Stad } from '../../stad/uitpakken';
import { Werk } from './hout';
import { bouwErf, bouwHuis, leesHuizen } from './huizen';
import { bouwPalen } from './haven';
import { bezet, bouwWerken } from './werken';
export type { Stad };

export interface Bron { kade: Int16Array; huizen: Int16Array; modellen: ArrayBuffer }

/** De kant van het water als losse rechthoeken: van net boven de straat tot onder het laagste water. */
function bouwKade(k: Int16Array): BufferGeometry {
  const n = k.length / 5, pos = new Float32Array(n * 12), nor = new Int8Array(n * 16), muur = new Float32Array(n * 16), pand = new Float32Array(n * 8), idx = new Uint32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const [ax, ay, bx, by] = [0, 1, 2, 3].map(j => k[i * 5 + j] / 40), soort = k[i * 5 + 4], l = Math.hypot(bx - ax, by - ay) || 1, uit = soort ? 1.1 : 0, nx = (by - ay) / l, nz = (bx - ax) / l, v = i * 4;
    const hoek = [[ax, 0.02, -ay], [bx, 0.02, -by], [bx + nx * uit, -1.6, -by + nz * uit], [ax + nx * uit, -1.6, -ay + nz * uit]];
    hoek.forEach((p, j) => { pos.set(p, (v + j) * 3); nor.set([nx * 127, soort ? 60 : 0, nz * 127, 0], (v + j) * 4); muur.set([j === 1 || j === 2 ? l : 0, l, 0, 0], (v + j) * 4); pand.set([i % 97, soort], (v + j) * 2); }); idx.set([v, v + 1, v + 2, v, v + 2, v + 3], i * 6);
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
