// Bomen in vier lagen, van dichtbij naar ver steeds minder driehoeken. De shader laat blad geleidelijk groeien en krimpen,
// zodat een boom aan beide kanten van een grens er hetzelfde uitziet: van laag wisselen is dan onzichtbaar.
import * as THREE from 'three';

const BOLLEN: [number, number, number, number][] = [[0, 0.05, 0, 0.74], [0.5, -0.12, 0.14, 0.5], [-0.42, -0.08, 0.36, 0.52], [-0.2, -0.16, -0.5, 0.5], [0.3, 0.34, -0.3, 0.46], [-0.3, 0.42, 0.06, 0.45], [0.12, 0.58, 0.16, 0.4], [0.22, -0.2, 0.52, 0.42]];

const BASIS = 110; // zoveel plukken blad houdt een boom halverwege; ze zijn dezelfde als de eerste van dichtbij

function vorm(detail: number, bollen: number, plukken: number): THREE.InstancedBufferGeometry {
  const p: number[] = [], nor: number[] = [], deel: number[] = [], v = new THREE.Vector3(), c = new THREE.Vector3();
  const hoeken = new THREE.IcosahedronGeometry(1, 0).attributes.position, hoekpunt = (w: THREE.Vector3) => { for (let i = 0; i < hoeken.count; i++) if (w.distanceToSquared(c.fromBufferAttribute(hoeken, i)) < 1e-4) return true; return false; };
  BOLLEN.slice(0, bollen).forEach(([x, y, z, r], nr) => { // deel: verdwijnt veraf, ligt midden op een ribbe, straal
    const g = new THREE.IcosahedronGeometry(1, detail).attributes.position;
    for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).normalize(); nor.push(...v.toArray()); deel.push(nr > 4 ? 1 : 0, hoekpunt(v) ? 0 : 1, r, 1); v.multiplyScalar(r); p.push(v.x + x, v.y + y, v.z + z); }
  });
  const tak = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, n: number) => { // in stammaten: x en z schalen met de dikte, y met de hoogte
    for (let i = 0; i < n; i++) { const q = (i / n) * 6.2832, w = ((i + 1) / n) * 6.2832, P = (s: THREE.Vector3, r: number, h: number) => [s.x + Math.cos(h) * r, s.y, s.z + Math.sin(h) * r]; const [A, B, C, D] = [P(a, r0, q), P(a, r0, w), P(b, r1, w), P(b, r1, q)]; for (const [k, h] of [[A, q], [C, w], [B, w], [A, q], [D, q], [C, w]] as [number[], number][]) { p.push(...k); nor.push(Math.cos(h), 0, Math.sin(h)); deel.push(0, 0, 0, 0); } }
  };
  const O = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), n = plukken ? 8 : 5;
  if (plukken) { tak(O(0, 0, 0), O(0, 0.08, 0), 1.7, 1.12, n); tak(O(0, 0.08, 0), O(0.1, 0.55, 0), 1.12, 0.85, n); tak(O(0.1, 0.55, 0), O(0, 0.95, 0.2), 0.85, 0.4, n); for (const [x, z, y] of [[4.6, 1.6, 0.74], [-4.2, 3.0, 0.72], [-1.8, -4.6, 0.7], [2.4, -3.4, 0.82], [-2.6, 0.8, 0.88]]) tak(O(0.1, 0.44 + 0.1 * Math.abs(Math.sin(x)), 0), O(x, y, z), 0.5, 0.2, 5); }
  else tak(O(0, 0, 0), O(0, 0.95, 0), 1.2, 0.7, n);
  let zaad = 7; const rnd = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < plukken; i++) { // elk vlak draagt een pluk van een stuk of acht blaadjes; de shader tekent ze
    const [x, y, z, r] = BOLLEN[i % BOLLEN.length]; c.set(rnd() - 0.5, rnd() - 0.44, rnd() - 0.5).normalize(); const op = c.clone().multiplyScalar(r * (0.72 + 0.36 * rnd())).add(v.set(x, y, z));
    const t = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(c).normalize(), s = new THREE.Vector3().crossVectors(c, t).addScaledVector(c, (rnd() - 0.5) * 1.8).normalize(), m = 0.13 + 0.06 * rnd(), k = rnd();
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(...op.clone().addScaledVector(t, a * m).addScaledVector(s, b * m).toArray()); nor.push(...c.toArray()); deel.push(a, b, k, i < BASIS ? 2 : 3); }
  }
  const blad = p.length / 3; zaad = 11; // lampjes voor de kerst, net buiten het blad, in elke laag op dezelfde plek; ze staan achteraan, zodat ze in het gouden uur gewoon worden overgeslagen
  for (let i = 0; i < (plukken ? 84 : 0); i++) for (let keer = 0; keer < 12; keer++) {
    const [x, y, z, r] = BOLLEN[Math.floor(rnd() * BOLLEN.length)]; c.set(rnd() - 0.5, rnd() - 0.46, rnd() - 0.5).normalize(); const op = c.clone().multiplyScalar(r * 1.07).add(v.set(x, y, z)); if (BOLLEN.some(([a, b, d, q]) => Math.hypot(op.x - a, op.y - b, op.z - d) < q)) continue;
    const k = rnd(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(...op.toArray()); nor.push(...c.toArray()); deel.push(a, b, k, 4); } break;
  }
  const g = new THREE.InstancedBufferGeometry(); g.userData = { blad, alles: p.length / 3 };
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aDeel', new THREE.Float32BufferAttribute(deel, 4));
  return g;
}

/** Vanaf deze afstanden is het verschil weg. Er zit een paar meter speling in, omdat de indeling pas na drie meter vliegen bijwerkt. */
const GRENS = [46, 122, 164, 460];

export class Bomen {
  /** Van dichtbij naar ver: steeds minder driehoeken. */
  readonly lagen: THREE.InstancedBufferGeometry[]; readonly alle: THREE.InstancedBufferGeometry;
  private readonly plek: Float32Array; private vorige = new THREE.Vector3(1e9, 0, 0);

  constructor(a: Int16Array) {
    const n = a.length / 3; this.plek = Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 === 3 ? 0 : a[Math.floor(i / 4) * 3 + (i % 4)] / 40));
    const zet = (g: THREE.InstancedBufferGeometry) => { g.setAttribute('aBoom', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0; return g; };
    this.lagen = [zet(vorm(1, 8, 900)), zet(vorm(1, 8, BASIS)), zet(vorm(1, 8, 0)), zet(vorm(0, 5, 0))]; this.alle = zet(vorm(1, 6, 0));
    (this.alle.attributes.aBoom.array as Float32Array).set(this.plek); this.alle.instanceCount = n;
  }

  /** Lampjes in de kruinen aan of uit. */
  kerst(aan: boolean) { for (const g of this.lagen) g.setDrawRange(0, aan ? g.userData.alles : g.userData.blad); }

  volg(cam: THREE.Vector3) {
    if (cam.distanceToSquared(this.vorige) < 9) return; this.vorige.copy(cam);
    const n = GRENS.map(() => 0);
    for (let i = 0; i < this.plek.length; i += 4) {
      const ver = Math.hypot(this.plek[i] - cam.x, -this.plek[i + 1] - cam.z), l = GRENS.findIndex(g => ver < g);
      if (l >= 0) (this.lagen[l].attributes.aBoom.array as Float32Array).set(this.plek.subarray(i, i + 4), n[l]++ * 4);
    }
    this.lagen.forEach((g, l) => { g.instanceCount = n[l]; g.attributes.aBoom.needsUpdate = true; });
  }
}
