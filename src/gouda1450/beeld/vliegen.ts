// Vliegen boven alles wat stinkt. Eén tekenopdracht voor alle zwermen samen; de grafische chip laat ze zoemen, en van ver weg verdwijnen ze vanzelf.
import * as THREE from 'three';
import type { Podium } from '../../beeld/levend';
import { gedeeld } from '../../beeld/shaders/gedeeld';
import { vormLos } from '../../beeld/zuinig';

export const PER_HOOP = 9, VER = 34;
const vlieg = {
  vertexShader: /* glsl */ `
attribute vec3 aHoop; attribute float aZaad; uniform float uTijd; varying vec2 vU; varying float vA;
void main(){ float ver=distance(aHoop,cameraPosition), t=uTijd*(1.7+aZaad*1.3)+aZaad*91.; vec3 c=aHoop+vec3(sin(t*1.9)+.5*sin(t*4.7+1.),.55*sin(t*2.7+aZaad*9.)+.3*sin(t*6.1),cos(t*1.6+2.)+.5*sin(t*5.3))*vec3(.62,.5,.62)*(.5+aZaad);
  vA=smoothstep(${VER.toFixed(1)},${(VER * 0.5).toFixed(1)},ver); vU=position.xy; vec4 o=viewMatrix*vec4(c,1.); o.xy+=position.xy*max(.013,-o.z*.0011); gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*o; }`,
  fragmentShader: /* glsl */ `${gedeeld}varying vec2 vU; varying float vA; void main(){ float d=dot(vU,vU); if(d>1.) discard; gl_FragColor=vec4(vec3(.012,.011,.010),vA*(1.-d*.5)*.9); }`,
};
export class Vliegen {
  constructor(p: Podium, hopen: readonly (readonly [x: number, h: number, y: number])[]) {
    if (!hopen.length) return; const vlak = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(), n = hopen.length * PER_HOOP, a = new Float32Array(n * 3), z = new Float32Array(n);
    for (let i = 0; i < n; i++) { const [x, h, y] = hopen[Math.floor(i / PER_HOOP)]; a.set([x, h, -y], i * 3); z[i] = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; }
    g.setAttribute('position', vlak.attributes.position); g.setIndex(vlak.index); g.setAttribute('aHoop', new THREE.InstancedBufferAttribute(a, 3)); g.setAttribute('aZaad', new THREE.InstancedBufferAttribute(z, 1)); g.instanceCount = n; vormLos(g);
    p.zet(new THREE.Mesh(g, p.mat(vlieg, { transparent: true, depthWrite: false })), 5.6).frustumCulled = false;
  }
}
