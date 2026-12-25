import { describe, expect, it } from 'vitest';
import { BoxGeometry, DataTexture, InstancedBufferAttribute, InstancedBufferGeometry, type BufferAttribute } from 'three';
import { beeldLos, ruimOp, vormLos } from '../src/beeld/zuinig';

/** Doet wat three doet zodra een blok getallen op de grafische chip staat. */
const opDeChip = (g: { attributes: object; index: BufferAttribute | null }) => { for (const a of [...Object.values(g.attributes), g.index] as BufferAttribute[]) a.onUploadCallback(); };

describe('zuinig met werkgeheugen', () => {
  it('laat vaste hoekpunten los, en houdt wat elk beeld verandert', () => {
    const doos = new BoxGeometry(2, 2, 2), g = new InstancedBufferGeometry(), plek = new InstancedBufferAttribute(new Float32Array(12), 4); for (const n in doos.attributes) g.setAttribute(n, doos.attributes[n]); g.setIndex(doos.index); g.setAttribute('aPlek', plek);
    const tweede = new InstancedBufferGeometry(); for (const n in doos.attributes) tweede.setAttribute(n, doos.attributes[n]); // een andere vorm met dezelfde hoekpunten
    vormLos(g, tweede); opDeChip(g);
    expect(g.attributes.position.array.length).toBe(0); expect(g.attributes.position.array).toBeInstanceOf(Float32Array); expect(g.attributes.position.count).toBe(24); expect(g.index!.count).toBe(36); expect(g.index!.array.length).toBe(0);
    expect(plek.array.length).toBe(12); for (const v of [g, tweede]) expect(v.boundingSphere!.radius).toBeCloseTo(Math.sqrt(3), 5); // de omhullende bol was al bekend
  });
  it('laat ook plaatjes los, maar pas als ze op de chip staan', () => {
    const t = beeldLos(new DataTexture(new Uint8Array(4), 1, 1)); expect(t.image).not.toBeNull(); t.onUpdate!(t); expect(t.image).toBeNull(); expect(t.onUpdate).toBeNull();
    const w = new DataTexture(new Uint8Array(4), 1, 1); let weg = 0; w.addEventListener('dispose', () => weg++); ruimOp(w); expect(weg).toBe(1); expect(w.image).toBeNull();
  });
});
