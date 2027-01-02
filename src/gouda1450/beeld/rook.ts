// Rook uit de schoorstenen: het is ochtend, in elk huis brandt het vuur. Alle pluimen zijn samen één tekenopdracht, en het rekenwerk zit in de grafische chip.
import * as THREE from 'three';
import type { Podium } from '../../beeld/levend';
import { gedeeld } from '../../beeld/shaders/gedeeld';
import { vormLos } from '../../beeld/zuinig';
import { WIND } from './land';

/** Een schoorsteen: plek op de kaart (oost, hoogte, noord) en hoe hard hij rookt. */
export type Schoorsteen = readonly [x: number, h: number, y: number, kracht: number];
/** Wolkjes per pluim, en van hoe ver je ze nog ziet. */
export const WOLKJES = 12, VER = 190;
const rook = {
  vertexShader: /* glsl */ `
attribute vec4 aPijp; attribute vec2 aWolk; uniform float uTijd; varying vec2 vU; varying vec3 vP; varying vec3 vK;
void main(){ float ver=distance(aPijp.xyz,cameraPosition), t=fract(uTijd*.075+aWolk.x), k=aPijp.w, w=sin(uTijd*.23+aPijp.x*.05)*.5+sin(uTijd*.61+aPijp.z*.11)*.25;
  vec3 c=aPijp.xyz+${WIND}*pow(t,1.6)*(6.+1.6*w)*k+vec3(0.,(1.-(1.-t)*(1.-t))*4.4*k,0.)+vec3(sin(aWolk.y*6.28+t*5.),0.,cos(aWolk.y*6.28+t*4.))*.35*t;
  float r=(.26+1.9*pow(t,.85))*k, a=smoothstep(0.,.10,t)*(1.-t)*(1.-t)*smoothstep(${VER.toFixed(1)},${(VER * 0.6).toFixed(1)},ver)*smoothstep(1.5,7.,ver);
  float d=aWolk.y*6.28+t*1.4; vU=mat2(cos(d),-sin(d),sin(d),cos(d))*position.xy; vP=c; vK=vec3(a,aWolk.y,t); vec4 o=viewMatrix*vec4(c,1.); o.xy+=position.xy*r; gl_Position=a<.004?vec4(2.,2.,2.,1.):projectionMatrix*o; }`,
  fragmentShader: /* glsl */ `${gedeeld}varying vec2 vU; varying vec3 vP; varying vec3 vK;
void main(){ float d=dot(vU,vU); if(d>1.) discard; float w=wolk(vU*1.6+vK.y*19.), a=vK.x*(1.-d)*(1.-d)*smoothstep(.18,.72,w+.25*(1.-d)); if(a<.01) discard; vec3 v=normalize(vP-uCam);
  float tegen=pow(max(dot(v,uZon),0.),6.); vec3 k=C(206.,200.,192.)*(uHemel*.55+uHemelS*.45+uZonK*(.075+.16*tegen)); gl_FragColor=vec4(af(mist(k,vP),vP).rgb,a*.74); }`,
};

export class Rook {
  readonly beeld: THREE.Mesh | null = null;
  constructor(p: Podium, pijpen: readonly Schoorsteen[]) {
    if (!pijpen.length) return; const vlak = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(), n = pijpen.length * WOLKJES, a = new Float32Array(n * 4), b = new Float32Array(n * 2);
    pijpen.forEach((q, i) => { for (let j = 0; j < WOLKJES; j++) { const o = i * WOLKJES + j, eigen = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1; a.set([q[0], q[1], -q[2], q[3]], o * 4); b[o * 2] = (j + eigen * 0.5) / WOLKJES + i * 0.137; b[o * 2 + 1] = eigen; } });
    g.setAttribute('position', vlak.attributes.position); g.setIndex(vlak.index); g.setAttribute('aPijp', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aWolk', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n; vormLos(g);
    this.beeld = p.zet(new THREE.Mesh(g, p.mat(rook, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })), 5.5); this.beeld.frustumCulled = false;
  }
}
