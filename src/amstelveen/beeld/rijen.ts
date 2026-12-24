// Rijen exemplaren die elk beeld opnieuw gevuld worden: één blok getallen per exemplaar, in één keer naar de grafische chip.
import * as THREE from 'three';

export class Rij {
  readonly a: Float32Array; readonly buf: THREE.InstancedInterleavedBuffer; readonly maat: number; n = 0;
  constructor(plaats: number, maat: number) { this.a = new Float32Array(Math.max(1, plaats) * maat); this.maat = maat; this.buf = new THREE.InstancedInterleavedBuffer(this.a, maat); this.buf.setUsage(THREE.DynamicDrawUsage); }
  /** Een vorm die deze rij als exemplaren gebruikt; elke naam is een blokje van vier getallen. */
  hang(g: THREE.BufferGeometry, namen: string[]) { const v = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) v.setAttribute(k, g.attributes[k]); v.setIndex(g.index); namen.forEach((k, i) => v.setAttribute(k, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4))); return v; }
  klaar() { this.buf.clearUpdateRanges(); if (this.n) { this.buf.addUpdateRange(0, this.n * this.maat); this.buf.needsUpdate = true; } }
}
/** Vermenigvuldigen met wat er al staat, zonder iets in de diepte te schrijven: voor alles wat plat op de grond donker maakt. Met `stempel` telt elke plek maar één keer. */
export const PLAT = { side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;
export const STEMPEL = { stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp } as const;
