// De bouwstoffen: elf foto's met reliëf. Ze komen als losse beelden binnen; de grafische chip legt ze op een stapel en rekent uit hoe het oppervlak golft.
import * as THREE from 'three';
import blad from './data/stof_blad.webp?url';
import baksteen from './data/stof_baksteen.webp?url';
import dakpan from './data/stof_dakpan.webp?url';
import gras from './data/stof_gras.webp?url';
import handvorm from './data/stof_handvorm.webp?url';
import hoogte from './data/hoogte.webp?url';
import klinker from './data/stof_klinker.webp?url';
import lei from './data/stof_lei.webp?url';
import luchtGoud from './data/lucht_goud.webp?url';
import luchtSchemer from './data/lucht_schemer.webp?url';
import luchtWinter from './data/lucht_winter.webp?url';
import pleister from './data/stof_pleister.webp?url';
import schors from './data/stof_schors.webp?url';
import sneeuw from './data/stof_sneeuw.webp?url';
import takBlad from './data/tak_blad.webp?url';
import takKaal from './data/tak_kaal.webp?url';
import zandsteen from './data/stof_zandsteen.webp?url';
import { beeldVan } from '../stad/halen';
import type { Vlakvuller } from './vlakvuller';

/** Per stof het beeld, hoe breed en hoog het in meters is, en hoe diep het reliëf. De volgorde hoort bij VOLGORDE in tools/stad/stof.py. */
const LIJST: [url: string, breed: number, hoog: number, diep: number][] = [
  [baksteen, 2.5, 2.5, 0.013], [handvorm, 1.1, 1.12, 0.012], [pleister, 3.2, 3.2, 0.004], [zandsteen, 3.5, 3.3, 0.02], [lei, 1.7, 2, 0.022], [dakpan, 1.1, 1.16, 0.07],
  [klinker, 0.84, 0.84, 0.010], [gras, 2.1, 2.1, 0.03], [schors, 0.9, 0.9, 0.035], [sneeuw, 2.9, 2.9, 0.07], [blad, 1.7, 1.7, 0.012],
];
/** Welke laag wat is. */
export const STOF = { baksteen: 0, handvorm: 1, pleister: 2, zandsteen: 3, lei: 4, dakpan: 5, klinker: 6, gras: 7, schors: 8, sneeuw: 9, blad: 10 } as const;
/** De maten voor de shaders: deel een plek in meters door STOFMAAT en je hebt de plek in het beeld. */
export const stofGlsl = `const vec2 STOFMAAT[${LIJST.length}]=vec2[${LIJST.length}](${LIJST.map(([, b, h]) => `vec2(${b.toFixed(3)},${h.toFixed(3)})`).join(',')});`;

export interface Bronnen { stof: THREE.Texture[]; hoogte: THREE.Texture; lucht: { goud: THREE.Texture; schemer: THREE.Texture; winter: THREE.Texture }; takBlad: THREE.Texture; takKaal: THREE.Texture }

const T = 1024, R = 512;

async function beeld(url: string): Promise<THREE.Texture> {
  const t = new THREE.Texture(await beeldVan(url)); t.needsUpdate = true;
  t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; return t;
}

export async function laadBronnen(): Promise<Bronnen> {
  const [h, g, s, w, tb, tk, ...stof] = await Promise.all([hoogte, luchtGoud, luchtSchemer, luchtWinter, takBlad, takKaal, ...LIJST.map(l => l[0])].map(beeld));
  for (const t of [g, s, w]) { t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  for (const t of stof) t.wrapS = t.wrapT = THREE.RepeatWrapping; // sommige zijn kleiner bewaard; bij het vergroten lopen de randen zo netjes door
  return { stof, hoogte: h, lucht: { goud: g, schemer: s, winter: w }, takBlad: tb, takKaal: tk };
}

// Ruis, één keer voorgetekend: dat scheelt elk beeldpunt tientallen sommen. Rood: wolken in drie maten, 64 vakjes die aan de randen op elkaar aansluiten. Groen: een los getal per vakje.
const ruisGlsl = `varying vec2 vUv; float h(vec2 p){ vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
  float r(vec2 p, float n, float z){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec2 a=mod(i,n)+z, b=mod(i+1.,n)+z; return mix(mix(h(a),h(vec2(b.x,a.y)),f.x),mix(h(vec2(a.x,b.y)),h(b),f.x),f.y); }
  void main(){ vec2 p=vUv*64.; gl_FragColor=vec4(r(p,64.,7.)*.55+r(p*2.3125,148.,211.)*.3+r(p*5.09375,326.,503.)*.15,h(floor(gl_FragCoord.xy)+907.),0.,1.); }`;

/** Legt alles op zijn plek op de grafische chip en ruimt de losse beelden op. */
export function legStof(vul: Vlakvuller, b: Bronnen) {
  const o = { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter } as const, n = LIJST.length;
  const stof = new THREE.WebGLArrayRenderTarget(T, T, n, { ...o, generateMipmaps: true, anisotropy: 4 }), golf = new THREE.WebGLArrayRenderTarget(R, R, n, { ...o, format: THREE.RGFormat, generateMipmaps: true, anisotropy: 2 });
  const bron = { uBron: { value: null as THREE.Texture | null }, uHoogte: { value: b.hoogte }, uVak: { value: new THREE.Vector4() }, uSteil: { value: new THREE.Vector2() } };
  const hoog = `uniform sampler2D uBron, uHoogte; uniform vec4 uVak; uniform vec2 uSteil; varying vec2 vUv; float h(vec2 p){ return texture(uHoogte,(uVak.xy+clamp(fract(p),.5/${R}.,1.-.5/${R}.))*uVak.zw).r; }`;
  const kleur = vul.materiaal(`${hoog} void main(){ gl_FragColor=vec4(texture(uBron,vUv).rgb,h(vUv)); }`, bron);
  const helling = vul.materiaal(`${hoog} void main(){ float s=1./${R}.; vec2 d=vec2(h(vUv+vec2(s,0.))-h(vUv-vec2(s,0.)),h(vUv+vec2(0.,s))-h(vUv-vec2(0.,s))); gl_FragColor=vec4(clamp(vec2(-d.x,d.y)*uSteil*.25+.5,0.,1.),0.,1.); }`, bron);
  LIJST.forEach(([, breed, hoogM, diep], i) => {
    bron.uBron.value = b.stof[i]; bron.uVak.value.set(i % 4, Math.floor(i / 4), 1 / 4, 1 / 3); bron.uSteil.value.set((diep * R) / (2 * breed), (diep * R) / (2 * hoogM));
    vul.teken(kleur, stof, i); vul.teken(helling, golf, i); b.stof[i].dispose();
  });
  const ruis = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, type: THREE.HalfFloatType, format: THREE.RGFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }), maak = vul.materiaal(ruisGlsl, {});
  vul.teken(maak, ruis); maak.dispose();
  const tak = (t: THREE.Texture) => { // links de kleur, rechts de dekking
    const d = new THREE.WebGLRenderTarget(T, T, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }), m = vul.materiaal('uniform sampler2D uBron; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture(uBron,vUv*vec2(.5,1.)).rgb,texture(uBron,vUv*vec2(.5,1.)+vec2(.5,0.)).r); }', { uBron: { value: t } });
    vul.teken(m, d); m.dispose(); t.dispose(); return d.texture;
  };
  const uit = { stof: stof.texture, golf: golf.texture, ruis: ruis.texture, takBlad: tak(b.takBlad), takKaal: tak(b.takKaal) }; kleur.dispose(); helling.dispose(); b.hoogte.dispose(); return uit;
}
