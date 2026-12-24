// Verzamelt elk beeld alle brandende lampen en tekent ze in één keer.
import * as THREE from 'three';
import type { Podium } from '../../beeld/levend';
import { gloed } from './shaders/wagen';

const MAX = 1200;
export class Gloed {
  private readonly a = new Float32Array(MAX * 8); private readonly buf = new THREE.InstancedInterleavedBuffer(this.a, 8); private readonly vorm = new THREE.InstancedBufferGeometry(); readonly beeld: THREE.Mesh; private n = 0;
  constructor(p: Podium) {
    this.buf.setUsage(THREE.DynamicDrawUsage); const v = new THREE.PlaneGeometry(2, 2); this.vorm.setAttribute('position', v.attributes.position); this.vorm.setIndex(v.index); this.vorm.setAttribute('aLicht', new THREE.InterleavedBufferAttribute(this.buf, 4, 0)); this.vorm.setAttribute('aKleur', new THREE.InterleavedBufferAttribute(this.buf, 4, 4));
    this.beeld = p.zet(new THREE.Mesh(this.vorm, p.mat(gloed, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })), 6);
  }
  /** `krans`: hoe sterk de zachte rand is naast de kern. */
  zet(x: number, y: number, z: number, maat: number, r: number, g: number, b: number, krans: number) { if (this.n >= MAX) return; const o = this.n++ * 8, a = this.a; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = maat; a[o + 4] = r; a[o + 5] = g; a[o + 6] = b; a[o + 7] = krans; }
  klaar() { this.buf.clearUpdateRanges(); if (this.n) { this.buf.addUpdateRange(0, this.n * 8); this.buf.needsUpdate = true; } this.vorm.instanceCount = this.n; this.beeld.visible = this.n > 0; this.n = 0; }
}
