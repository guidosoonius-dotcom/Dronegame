// Riet langs de sloten en gras in de bermen. Het riet staat op vaste plekken (tools/amstelveen/oever.py); het gras is een tapijt van pollen dat met de camera meeloopt. Samen twee tekenopdrachten.
import * as THREE from 'three';
import type { Blik } from '../../beeld/keuze';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import type { Vlakvuller } from '../../beeld/vlakvuller';
import { Rij } from '../../beeld/rijen';
import { gras, riet, VELD } from './shaders/berm';

const VER = 170, HOOG = 13;

/** Twee vlakken kruislings op elkaar, met de voet op de grond. `position.z` zegt welk van de twee het is. */
function kruis(): THREE.BufferGeometry { const p: number[] = [], uv: number[] = [], ix: number[] = []; for (const z of [0, 1]) { for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { p.push(x - 0.5, y, z); uv.push(x, y); } const b = z * 4; ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; }

/** Links in het beeld staat de kleur, rechts de dekking; van elk twee vakken naast elkaar: riet en gras. */
function plaatjes(vul: Vlakvuller, b: HTMLImageElement): THREE.Texture {
  const t = new THREE.Texture(b); t.needsUpdate = true; t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
  const d = new THREE.WebGLArrayRenderTarget(512, 512, 2, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 2 }), u = { uBron: { value: t }, uVak: { value: 0 } }, m = vul.materiaal('uniform sampler2D uBron; uniform float uVak; varying vec2 vUv; void main(){ vec2 p=vec2((clamp(vUv.x,.001,.999)+uVak)*.25,vUv.y); gl_FragColor=vec4(texture(uBron,p).rgb,texture(uBron,p+vec2(.5,0.)).r); }', u);
  for (let i = 0; i < 2; i++) { u.uVak.value = i; vul.teken(m, d, i); } m.dispose(); t.dispose(); return d.texture;
}

export class Berm {
  readonly beelden: THREE.Mesh[]; private readonly plek: Int16Array; private readonly rij: Rij; private readonly vorm: THREE.InstancedBufferGeometry; private readonly p: Podium; private readonly midden = new THREE.Vector2(); // van het tapijt: een stuk voor de camera, want wat achter je ligt zie je niet
  constructor(p: Podium, vul: Vlakvuller, plek: Int16Array, foto: HTMLImageElement) {
    this.p = p; this.plek = plek; this.rij = new Rij(plek.length / 3, 4); p.u.uBerm = { value: plaatjes(vul, foto) }; p.u.uVeld = { value: this.midden }; const g = kruis(); this.vorm = this.rij.hang(g, ['aRiet']); const o = { side: THREE.DoubleSide, alphaToCoverage: true };
    const veld = new THREE.InstancedBufferGeometry(); for (const n in g.attributes) veld.setAttribute(n, g.attributes[n]); veld.setIndex(g.index); const n = VELD.rij; veld.setAttribute('aCel', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * n * 2 }, (_, i) => (i % 2 ? Math.floor(i / 2 / n) : (i >> 1) % n) - n / 2), 2)); veld.instanceCount = n * n;
    for (const v of [this.vorm, veld]) v.boundingSphere = new THREE.Sphere();
    this.beelden = [new THREE.Mesh(this.vorm, p.mat(riet, o)), new THREE.Mesh(veld, p.mat(gras, o))];
  }
  /** Zet het in de wereld, als de shaders klaar zijn. */
  toon() { for (const m of this.beelden) this.p.zet(m, 1.5); this.beelden[0].layers.enable(LAAG); }
  stap(b: Blik, cam: THREE.Vector3) {
    const { plek, rij } = this, a = rij.a; let n = 0;
    for (let i = 0; i < plek.length; i += 3) {
      const x = plek[i] / 40, z = -plek[i + 1] / 40, dx = x - b.x, dz = z - b.z, q = dx * dx + dz * dz; if (q > VER * VER) continue; const diep = dx * b.vx + dz * b.vz; if (diep < -4 || Math.abs(dx * b.vz - dz * b.vx) > Math.max(diep, 0) * b.breed + 4) continue;
      const o = n++ * 4; a[o] = x; a[o + 1] = -z; a[o + 2] = (plek[i + 2] / 1000) * Math.min(1, (VER - Math.sqrt(q)) / 30); a[o + 3] = (i * 0.61803) % 1;
    }
    rij.n = n; rij.klaar(); this.vorm.instanceCount = n; this.beelden[0].visible = n > 0; this.beelden[1].visible = cam.y < HOOG; this.midden.set(b.x + b.vx * VELD.voor, b.z + b.vz * VELD.voor);
  }
}
