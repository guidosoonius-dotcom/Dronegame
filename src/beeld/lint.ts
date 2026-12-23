// Eén rode lijn als lint in de stad: het menu hangt eraan en op de uitslag is het je eigen vlucht.
import * as THREE from 'three';
import { gedeeld } from './shaders/gedeeld';

const vorm = /* glsl */ `varying vec3 vP,vN; varying float vU; uniform float uDeel; uniform vec2 uDik;
void main(){ float u=uv.x, d=distance(position,cameraPosition), r=(uDik.x+d*uDik.y)*smoothstep(0.,.06,u)*smoothstep(-.0005,.012,uDeel-u); vP=position-normal*(1.-r); vN=normal; vU=u; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const kleur = (uit: string) => /* glsl */ `${gedeeld} varying vec3 vP,vN; varying float vU; uniform float uDeel,uDicht;
void main(){ if(vU>uDeel) discard; float l=.72+.38*max(0.,dot(normalize(vN),normalize(uZon+vec3(0.,.8,0.)))); vec3 k=mix(vec3(1.2,.012,.025),vec3(.66,.01,.025),uSneeuw)*l; ${uit} }`;

type Mat = (s: { vertexShader: string; fragmentShader: string }, extra?: THREE.ShaderMaterialParameters) => THREE.ShaderMaterial;

export class Lint {
  /** Het lint zelf, en een zwakke versie voor de stukken achter een gevel. Op de witte kaart blijft hij ook achter boomkruinen goed leesbaar. */
  readonly beelden: [THREE.Mesh, THREE.Mesh];
  private lijn: THREE.CatmullRomCurve3 | null = null;
  private readonly u = { uDeel: { value: 1 }, uDik: { value: new THREE.Vector2(0.07, 0.002) }, uDicht: { value: 0.34 } };

  constructor(mat: Mat, gedeeldeU: Record<string, THREE.IUniform>, door: THREE.ShaderMaterialParameters) {
    const uniforms = { ...gedeeldeU, ...this.u }, leeg = new THREE.BufferGeometry();
    this.beelden = [
      new THREE.Mesh(leeg, mat({ vertexShader: vorm, fragmentShader: kleur('gl_FragColor=af(mix(k,mist(k,vP),.18),vP);') }, { uniforms, side: THREE.DoubleSide })),
      new THREE.Mesh(leeg, mat({ vertexShader: vorm, fragmentShader: kleur('gl_FragColor=vec4(af(k,vP).rgb,uEffen>.5?.72:uDicht);') }, { ...door, uniforms, depthFunc: THREE.GreaterDepth })),
    ];
    this.toon(false);
  }

  /** `dik` in meters, `ver` komt er per meter afstand bij zodat de lijn ook ver weg leesbaar blijft. */
  leg(punten: THREE.Vector3[], dik: number, ver: number) {
    this.lijn = new THREE.CatmullRomCurve3(punten, false, 'centripetal'); this.lijn.arcLengthDivisions = Math.max(400, punten.length * 4);
    this.beelden[0].geometry.dispose(); const g = new THREE.TubeGeometry(this.lijn, Math.min(1400, Math.max(500, punten.length * 5)), 1, 8, false); for (const b of this.beelden) b.geometry = g;
    this.u.uDik.value.set(dik, ver); this.toon(true);
  }
  toon(aan: boolean) { for (const b of this.beelden) b.visible = aan; }
  /** Tot waar de lijn getekend is, van 0 tot 1. */
  set deel(v: number) { this.u.uDeel.value = v >= 1 ? 1.02 : v; }
  op(u: number, uit: THREE.Vector3) { return this.lijn ? this.lijn.getPointAt(Math.min(1, Math.max(0, u)), uit) : uit; }
  richting(u: number, uit: THREE.Vector3) { return this.lijn ? this.lijn.getTangentAt(Math.min(1, Math.max(0, u)), uit) : uit; }
}
