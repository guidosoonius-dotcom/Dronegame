// De scherpe schaduw om je heen, met erbij het beweegbare brugdek: dat hoort bij geen enkel stuk van de stad, want het staat niet stil.
import * as THREE from 'three';
import { Nabij as Gewoon } from '../../beeld/nabij';
import { Bouwer } from '../../stad/bouwer';
import { HOOG } from '../stad/helling';
import { BRUG, bouwVal } from '../stad/hefbrug';
import { HEF } from '../stad/hef';

export class Nabij extends Gewoon {
  private readonly hef = { value: 0 };
  constructor(gl: THREE.WebGLRenderer) {
    super(gl); const b = new Bouwer(); bouwVal(b); const v = new THREE.BufferGeometry(); v.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.punten), 3)); v.applyMatrix4(new THREE.Matrix4().makeRotationY(BRUG.hoek).setPosition(BRUG.x, HOOG, -BRUG.y)); v.setIndex(new THREE.BufferAttribute(Uint16Array.from({ length: b.punten.length / 3 }, (_, i) => i), 1)); v.boundingSphere = new THREE.Sphere(new THREE.Vector3(BRUG.x, 16, -BRUG.y), 34);
    this.voeg([v], new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2.2, polygonOffsetUnits: 4, uniforms: { uHef: this.hef }, vertexShader: 'uniform float uHef; void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position.x,position.y+uHef,position.z,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' }));
  }
  override stap(cam: THREE.Vector3, vx: number, vz: number, zon: THREE.Vector3) { this.hef.value = HEF.h; super.stap(cam, vx, vz, zon); }
}
