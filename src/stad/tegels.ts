import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';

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
    t.boundingSphere = new Sphere(min.clone().add(max).multiplyScalar(0.5), min.distanceTo(max) / 2);
    return t;
  });
}
