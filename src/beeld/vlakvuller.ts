import * as THREE from 'three';

/** Tekent een shader over een heel vlak. Alles wat geen 3D is, loopt hierlangs. */
export class Vlakvuller {
  private readonly gl: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly cam = new THREE.Camera();
  private readonly vlak: THREE.Mesh;

  constructor(gl: THREE.WebGLRenderer) {
    this.gl = gl;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.vlak = new THREE.Mesh(g); this.vlak.frustumCulled = false; this.scene.add(this.vlak);
  }

  materiaal(fragment: string, uniforms: Record<string, THREE.IUniform>) {
    return new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float;\n${fragment}` });
  }

  /** `laag` kiest een beeld uit een stapel. */
  teken(m: THREE.ShaderMaterial, doel: THREE.WebGLRenderTarget | null, laag = 0) {
    this.vlak.material = m;
    const oud = this.gl.getRenderTarget(), auto = this.gl.autoClear;
    this.gl.autoClear = false; this.gl.setRenderTarget(doel, laag); this.gl.render(this.scene, this.cam);
    this.gl.setRenderTarget(oud); this.gl.autoClear = auto;
  }
}
