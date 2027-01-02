// Hoe ver alles staat, gezien vanaf een opname van de Markt van nu. Daaraan ziet de sprong of die foto een plek echt laat zien, of dat er een huis voor staat. Zonder dat staat elk gebouw als een vage schim nog een keer op de lucht erachter.
import * as THREE from 'three';

export const VERTE = { breed: 960, hoog: 540, dichtbij: 0.1, ver: 400 } as const;
export class Verte {
  private readonly gl: THREE.WebGLRenderer; private readonly scene = new THREE.Scene(); private readonly cam = new THREE.Camera(); private readonly doelen: { doel: THREE.WebGLRenderTarget; van: number }[];
  private readonly stof = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });
  constructor(gl: THREE.WebGLRenderer, vorm: THREE.BufferGeometry) {
    this.gl = gl; const m = new THREE.Mesh(vorm, this.stof); m.frustumCulled = false; this.scene.add(m);
    this.doelen = [0, 1].map(() => { const d = new THREE.DepthTexture(VERTE.breed, VERTE.hoog, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; return { doel: new THREE.WebGLRenderTarget(VERTE.breed, VERTE.hoog, { format: THREE.RedFormat, depthTexture: d, generateMipmaps: false }), van: -1 }; });
  }
  /** De kaart bij opname i. Is die er nog niet, dan komt hij over de kaart heen die niet bij opname `houd` hoort. */
  kaart(i: number, houd: number, cams: readonly THREE.Matrix4[]): THREE.DepthTexture {
    let k = this.doelen.find(d => d.van === i); if (!k) { k = this.doelen.find(d => d.van !== houd)!; k.van = i; this.cam.projectionMatrix.copy(cams[i]); const gl = this.gl, oud = gl.getRenderTarget(), auto = gl.autoClear; gl.autoClear = false; gl.setRenderTarget(k.doel); gl.clear(true, true, false); gl.render(this.scene, this.cam); gl.setRenderTarget(oud); gl.autoClear = auto; }
    return k.doel.depthTexture!;
  }
  weg() { for (const { doel } of this.doelen) { doel.depthTexture?.dispose(); doel.dispose(); } this.stof.dispose(); }
}
