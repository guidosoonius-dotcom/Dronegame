// De bouwstoffen: elf foto's met reliëf. Ze komen als losse beelden binnen; de grafische chip legt ze op een stapel en rekent uit hoe het oppervlak golft.
import * as THREE from 'three';
import { beeldVan } from '../stad/halen';
import type { Stijl } from './sfeer';
import { HOOGTE, LIJST, SCHEMER, STIJLEN } from './stoffen';
import type { Vlakvuller } from './vlakvuller';
import { beeldLos, ruimOp } from './zuinig';

/** De maten voor de shaders: deel een plek in meters door STOFMAAT en je hebt de plek in het beeld. */
export const stofGlsl = `const vec2 STOFMAAT[${LIJST.length}]=vec2[${LIJST.length}](${LIJST.map(([, b, h]) => `vec2(${b.toFixed(3)},${h.toFixed(3)})`).join(',')});`;

/** Wat bij één stijl hoort: een lucht, een vel met takken, en 's winters ook de sneeuw. */
export interface Stijlbron { lucht: THREE.Texture; tak: THREE.Texture; sneeuw: THREE.Texture | null }
export interface Bronnen { stof: (THREE.Texture | null)[]; hoogte: THREE.Texture; schemer: THREE.Texture; stijl: Stijl; eigen: Stijlbron }

const T = 1024, R = 512, SNEEUW = STIJLEN.pijpaarde?.sneeuw;

async function beeld(url: string): Promise<THREE.Texture> {
  const t = new THREE.Texture(await beeldVan(url)); t.needsUpdate = true;
  t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; return t;
}

const metLucht = async (url: string) => { const t = await beeld(url); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const metStof = async (url: string) => { const t = await beeld(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; // sommige zijn kleiner bewaard; bij het vergroten lopen de randen zo netjes door

export async function laadStijl(s: Stijl): Promise<Stijlbron> {
  const bron = STIJLEN[s] ?? STIJLEN.goud, [lucht, tak, sneeuw] = await Promise.all([metLucht(bron.lucht), beeld(bron.tak), s === 'pijpaarde' && STIJLEN.pijpaarde ? metStof(STIJLEN.pijpaarde.sneeuw) : null]); return { lucht, tak, sneeuw };
}
/** Alles voor de stijl waarmee je begint; de rest komt later. */
export async function laadBronnen(stijl: Stijl): Promise<Bronnen> {
  const [h, schemer, eigen, ...stof] = await Promise.all([beeld(HOOGTE), metLucht(SCHEMER), laadStijl(stijl), ...LIJST.map(l => (l[0] === SNEEUW ? null : metStof(l[0])))]);
  return { stof, hoogte: h, schemer, stijl, eigen };
}

// Ruis, één keer voorgetekend: dat scheelt elk beeldpunt tientallen sommen. Rood: wolken in drie maten, 64 vakjes die aan de randen op elkaar aansluiten. Groen: een los getal per vakje.
const ruisGlsl = `varying vec2 vUv; float h(vec2 p){ vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
  float r(vec2 p, float n, float z){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec2 a=mod(i,n)+z, b=mod(i+1.,n)+z; return mix(mix(h(a),h(vec2(b.x,a.y)),f.x),mix(h(vec2(a.x,b.y)),h(b),f.x),f.y); }
  void main(){ vec2 p=vUv*64.; gl_FragColor=vec4(r(p,64.,7.)*.55+r(p*2.3125,148.,211.)*.3+r(p*5.09375,326.,503.)*.15,h(floor(gl_FragCoord.xy)+907.),0.,1.); }`;

/** Legt alles op zijn plek op de grafische chip en ruimt de losse beelden op. Met `leg` komt een stijl erbij; die geeft de lucht en de takken terug. */
export function legStof(vul: Vlakvuller, b: Bronnen) {
  const o = { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter } as const, n = LIJST.length;
  const stof = new THREE.WebGLArrayRenderTarget(T, T, n, { ...o, generateMipmaps: true, anisotropy: 4 }), golf = new THREE.WebGLArrayRenderTarget(R, R, n, { ...o, format: THREE.RGFormat, generateMipmaps: true, anisotropy: 2 });
  const bron = { uBron: { value: null as THREE.Texture | null }, uHoogte: { value: beeldLos(b.hoogte) }, uVak: { value: new THREE.Vector4() }, uSteil: { value: new THREE.Vector2() } };
  const hoog = `uniform sampler2D uBron, uHoogte; uniform vec4 uVak; uniform vec2 uSteil; varying vec2 vUv; float h(vec2 p){ return texture(uHoogte,(uVak.xy+clamp(fract(p),.5/${R}.,1.-.5/${R}.))*uVak.zw).r; }`;
  const kleur = vul.materiaal(`${hoog} void main(){ gl_FragColor=vec4(texture(uBron,vUv).rgb,h(vUv)); }`, bron);
  const helling = vul.materiaal(`${hoog} void main(){ float s=1./${R}.; vec2 d=vec2(h(vUv+vec2(s,0.))-h(vUv-vec2(s,0.)),h(vUv+vec2(0.,s))-h(vUv-vec2(0.,s))); gl_FragColor=vec4(clamp(vec2(-d.x,d.y)*uSteil*.25+.5,0.,1.),0.,1.); }`, bron);
  const wit = new THREE.DataTexture(new Uint8Array([205, 205, 205, 255]), 1, 1); wit.needsUpdate = true; // de sneeuw is effen wit tot de foto er is
  const laag = (i: number, foto: THREE.Texture | null, golft: boolean) => {
    const [, breed, hoogM, diep] = LIJST[i]; bron.uBron.value = foto ?? wit; bron.uVak.value.set(i % 4, Math.floor(i / 4), 1 / 4, 1 / 3); bron.uSteil.value.set((diep * R) / (2 * breed), (diep * R) / (2 * hoogM));
    vul.teken(kleur, stof, i); if (golft) vul.teken(helling, golf, i); if (foto) ruimOp(foto);
  };
  LIJST.forEach((_, i) => laag(i, b.stof[i], true)); helling.dispose();
  const ruis = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, type: THREE.HalfFloatType, format: THREE.RGFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }), maak = vul.materiaal(ruisGlsl, {});
  vul.teken(maak, ruis); maak.dispose();
  const tak = (t: THREE.Texture) => { // links de kleur, rechts de dekking
    const d = new THREE.WebGLRenderTarget(T, T, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }), m = vul.materiaal('uniform sampler2D uBron; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture(uBron,vUv*vec2(.5,1.)).rgb,texture(uBron,vUv*vec2(.5,1.)+vec2(.5,0.)).r); }', { uBron: { value: t } });
    vul.teken(m, d); m.dispose(); ruimOp(t); return d.texture;
  };
  const leg = (s: Stijlbron) => { if (s.sneeuw) laag(LIJST.findIndex(l => l[0] === SNEEUW), s.sneeuw, false); if (s.sneeuw || !SNEEUW) { kleur.dispose(); b.hoogte.dispose(); wit.dispose(); } return { lucht: beeldLos(s.lucht), tak: tak(s.tak) }; }; // na de sneeuw is alles er
  return { stof: stof.texture, golf: golf.texture, ruis: ruis.texture, leg };
}
