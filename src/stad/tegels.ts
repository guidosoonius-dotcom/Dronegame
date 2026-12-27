import { Box3, BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';

/** Knipt een geometrie in vierkante tegels die de hoekpunten delen, zodat alleen getekend wordt wat in beeld kan zijn. */
export function knip(g: BufferGeometry, maat = 90): BufferGeometry[] {
  const pos = g.attributes.position as BufferAttribute, idx = g.index!, vakken = new Map<string, number[]>();
  for (let i = 0; i < idx.count; i += 3) {
    const [a, b, c] = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)];
    const s = `${Math.floor((pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3 / maat)},${Math.floor((pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3 / maat)}`;
    let v = vakken.get(s); if (!v) vakken.set(s, (v = [])); v.push(a, b, c);
  }
  const min = new Vector3(), max = new Vector3(), p = new Vector3();
  return [...vakken.values()].map(v => {
    const t = new BufferGeometry(); for (const n in g.attributes) t.setAttribute(n, g.attributes[n]);
    t.setIndex(new BufferAttribute(new Uint32Array(v), 1)); min.setScalar(Infinity); max.setScalar(-Infinity);
    for (const i of v) { p.fromBufferAttribute(pos, i); min.min(p); max.max(p); }
    t.boundingSphere = new Sphere(min.clone().add(max).multiplyScalar(0.5), min.distanceTo(max) / 2); t.boundingBox = new Box3(min.clone(), max.clone());
    return t;
  });
}

/** Verdeelt een geometrie in tweeën, op materiaalcode en blauw in de verf: [wel, niet]. De hoekpunten blijven gedeeld. */
export function splits(g: BufferGeometry, hoort: (code: number, blauw: number) => boolean): [BufferGeometry, BufferGeometry] {
  const kl = g.attributes.aKleur as BufferAttribute, idx = g.index!, uit: [number[], number[]] = [[], []];
  for (let i = 0; i < idx.count; i += 3) uit[hoort(codeVan(kl, idx.getX(i)), Math.round(kl.getZ(idx.getX(i)) * (kl.normalized ? 255 : 1))) ? 0 : 1].push(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
  return uit.map(v => { const t = new BufferGeometry(); for (const n in g.attributes) t.setAttribute(n, g.attributes[n]); t.setIndex(new BufferAttribute(new Uint32Array(v), 1)); return t; }) as [BufferGeometry, BufferGeometry];
}

/** Welk materiaal een hoekpunt heeft (MAT in src/stad/bouwer.ts); dat staat in de alfa van zijn kleur. */
export const codeVan = (kleur: BufferAttribute, i: number) => Math.round(kleur.getW(i) * (kleur.normalized ? 255 : 1));

/** Eén groot vak met kleine onderdelen: `fijn` in tegels voor dichtbij, en `grof` voor veraf. */
export interface Vak { doos: Box3; fijn: BufferGeometry[]; grof: BufferGeometry }
/** Verdeelt een geometrie in vakken van `keer` bij `keer` tegels. In de grove uitgave zitten alleen de driehoeken van minstens `klein` vierkante meter, en alles wat hoger zit dan `hoog`: een toren van vakwerk blijft ook in de verte een toren van vakwerk. */
export function vakken(g: BufferGeometry, maat = 90, keer = 3, klein = 0.2, hoog = 14): Vak[] {
  const pos = g.attributes.position as BufferAttribute, a = new Vector3(), b = new Vector3(), c = new Vector3();
  return knip(g, maat * keer).map(v => {
    const idx = v.index!, over: number[] = []; for (let i = 0; i < idx.count; i += 3) { const [p, q, r] = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)]; a.fromBufferAttribute(pos, p); b.fromBufferAttribute(pos, q); c.fromBufferAttribute(pos, r); if ((a.y + b.y + c.y) / 3 > hoog || b.sub(a).cross(c.sub(a)).length() / 2 >= klein) over.push(p, q, r); }
    const grof = new BufferGeometry(); for (const n in v.attributes) grof.setAttribute(n, v.attributes[n]); grof.setIndex(new BufferAttribute(new Uint32Array(over), 1)); grof.boundingSphere = v.boundingSphere; grof.boundingBox = v.boundingBox; return { doos: v.boundingBox!, fijn: knip(v, maat), grof };
  });
}
