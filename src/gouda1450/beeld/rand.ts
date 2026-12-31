// Buiten de kaart ligt in 1450 de polder: rijen populieren en knotwilgen langs de sloten, en hier en daar een boerderij onder riet. Alleen beeld, je kunt er niet komen.
import * as THREE from 'three';
import { gedeeld, KAART } from '../../beeld/shaders/gedeeld';
import { dobbel } from '../stad/hout';

const M = KAART.maat / 2, MX = KAART.x + M, MY = KAART.y + M, TAART = 8;
/** Of een plek in de rivier ligt; dezelfde lijnen als in de shader van de grond (src/gouda1450/beeld/shaders/omgeving.ts). */
export function inRivier(x: number, y: number, rand = 0): boolean {
  const a = [x + 100, y + 690], b = [x - 600, y + 535], w = a[0] * -0.906 + a[1] * -0.423 > 0 ? Math.abs(a[0] * 0.423 - a[1] * 0.906) : Math.hypot(a[0], a[1]), o = b[0] * 0.9988 + b[1] * 0.05 > 0 ? Math.abs(b[0] * -0.05 + b[1] * 0.9988) : Math.hypot(b[0], b[1]); return Math.min(w, o) < 78 + rand;
}
const bol = (): THREE.InstancedBufferGeometry => {
  const b = new THREE.IcosahedronGeometry(1, 1).attributes.position, g = new THREE.InstancedBufferGeometry(), v = new THREE.Vector3(), p: number[] = [];
  for (let i = 0; i < b.count; i++) { v.fromBufferAttribute(b, i); v.multiplyScalar(0.84 + 0.24 * Math.sin(v.x * 7 + v.y * 5) * Math.cos(v.z * 6 - v.y * 3)); p.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
};
const boom = {
  vertexShader: /* glsl */ `attribute vec4 aPlek; attribute float aBreed; varying vec3 vP, vN; flat varying float vS; void main(){ vN=position; vS=aPlek.w; float h=aPlek.z; vP=position*vec3(h*aBreed,h*.5,h*aBreed)+vec3(aPlek.x,h*.56,aPlek.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP, vN; flat varying float vS;
void main(){ vec3 n=normalize(vN+(vec3(ruis(vP.xz*.9+vP.y),ruis(vP.xy*1.1),ruis(vP.zy*.8+5.))-.5)*1.4), b=mix(C(88.,98.,48.),C(168.,140.,58.),vS); b*=.72+.5*ruis(vP.xz*1.7+vP.y*1.9); gl_FragColor=af(mist(b*schijn(n,vP,vec3(.62,.12,.0),.9),vP),vP); }`,
};
const boerderij = (): THREE.InstancedBufferGeometry => {
  const p: number[] = [], n: number[] = [], d: number[] = [], vlak = (h: number[][], dak: number) => { const [a, b, c] = h.map(v => new THREE.Vector3(...(v as [number, number, number]))), k = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); for (let i = 1; i + 1 < h.length; i++) for (const v of [h[0], h[i], h[i + 1]]) { p.push(...v); n.push(k.x, k.y, k.z); d.push(dak); } };
  for (const s of [-1, 1]) { vlak([[-9 * s, 0, 4.5 * s], [9 * s, 0, 4.5 * s], [9 * s, 2.2, 4.5 * s], [-9 * s, 2.2, 4.5 * s]], 0); vlak([[-9.6 * s, 1.9, 5 * s], [9.6 * s, 1.9, 5 * s], [6.5 * s, 8.6, 0], [-6.5 * s, 8.6, 0]], 1); vlak([[9 * s, 0, 4.5 * s], [9 * s, 0, -4.5 * s], [9 * s, 2.2, -4.5 * s], [9 * s, 2.2, 4.5 * s]], 0); vlak([[9.6 * s, 1.9, 5 * s], [9.6 * s, 1.9, -5 * s], [6.5 * s, 8.6, 0]], 1); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aDak', new THREE.Float32BufferAttribute(d, 1)); return g;
};
const hoeve = {
  vertexShader: /* glsl */ `attribute vec4 aPlek; attribute float aDak; varying vec3 vP, vN; varying float vD; void main(){ float c=cos(aPlek.w), s=sin(aPlek.w); mat2 R=mat2(c,s,-s,c); vec3 p=position*aPlek.z, n=normal; p.xz=R*p.xz; n.xz=R*n.xz; vD=aDak; vP=p+vec3(aPlek.x,0.,aPlek.y); vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP, vN; varying float vD; void main(){ vec3 n=normalize(vN), b=mix(C(150.,122.,92.),C(142.,122.,86.)*(.8+.4*wolk(vP.xz*.6)),step(.5,vD)); gl_FragColor=af(mist(b*schijn(n,vP,vec3(.8,.12,.0),.95),vP),vP); }`,
};

type Mat = (s: { vertexShader: string; fragmentShader: string }, extra?: THREE.ShaderMaterialParameters) => THREE.ShaderMaterial;
export function bouwRand(mat: Mat): THREE.Mesh[] {
  const r = dobbel(50), bomen: number[][][] = Array.from({ length: TAART }, () => []), hoeven: number[] = [], stuk = (x: number, y: number) => Math.min(TAART - 1, Math.floor(((Math.atan2(y - MY, x - MX) + Math.PI) / (2 * Math.PI)) * TAART)), ver = (x: number, y: number) => Math.max(Math.abs(x - MX), Math.abs(y - MY));
  for (let rij = 0; rij < 150; rij++) { // rijen langs de sloten: hoge populieren of lage knotwilgen
    const a = r() * 6.28, s = M + 12 + r() * r() * 560, k = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), x0 = MX + Math.cos(a) * s * k, y0 = MY + Math.sin(a) * s * k, hoek = 0.42 + (r() < 0.5 ? 0 : Math.PI / 2), n = 3 + Math.floor(r() * 12), hoog = r() < 0.32, stap = hoog ? 7 : 9;
    for (let i = 0; i < n; i++) { const x = x0 + Math.cos(hoek) * i * stap + r() * 2, y = y0 + Math.sin(hoek) * i * stap + r() * 2; if (ver(x, y) < M + 6 || inRivier(x, y) || r() < 0.12) continue; bomen[stuk(x, y)].push([x, -y, (hoog ? 15 : 6) * (0.8 + r() * 0.45), r() * r(), hoog ? 0.17 : 0.42]); }
  }
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, s = M + 40 + r() * 460, k = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), x = MX + Math.cos(a) * s * k, y = MY + Math.sin(a) * s * k; if (!inRivier(x, y, 14)) hoeven.push(x, -y, 0.85 + r() * 0.35, r() * 6.28); }
  const uit: THREE.Mesh[] = [], kleed = mat(boom), vast = (g: THREE.InstancedBufferGeometry, plek: Float32Array) => { let [x0, x1, z0, z1] = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < plek.length; i += 4) { x0 = Math.min(x0, plek[i]); x1 = Math.max(x1, plek[i]); z0 = Math.min(z0, plek[i + 1]); z1 = Math.max(z1, plek[i + 1]); } g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, 6, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0) / 2 + 20); };
  for (const b of bomen) if (b.length) { const g = bol(), plek = Float32Array.from(b.flatMap(v => v.slice(0, 4))); g.setAttribute('aPlek', new THREE.InstancedBufferAttribute(plek, 4)); g.setAttribute('aBreed', new THREE.InstancedBufferAttribute(Float32Array.from(b, v => v[4]), 1)); g.instanceCount = b.length; vast(g, plek); uit.push(new THREE.Mesh(g, kleed)); }
  const g = boerderij(), plek = Float32Array.from(hoeven); g.setAttribute('aPlek', new THREE.InstancedBufferAttribute(plek, 4)); g.instanceCount = hoeven.length / 4; vast(g, plek); uit.push(new THREE.Mesh(g, mat(hoeve, { side: THREE.DoubleSide }))); return uit;
}
