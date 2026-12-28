// Hulpjes voor alles wat pas na het menu binnenkomt: plaatjes op hun lagen leggen en shaders klaarzetten, zonder dat het spel blijft hangen.
import * as THREE from 'three';
import type { Podium } from './levend';
import type { Vlakvuller } from './vlakvuller';
import { ruimOp } from './zuinig';

/** Geeft de browser even de ruimte. */
export const adem = () => new Promise<void>(r => setTimeout(r));

/** Maakt de shaders vast klaar terwijl het spel doorloopt. */
export async function warm(p: Podium, beelden: THREE.Mesh[]) { const s = new THREE.Scene(); for (const m of beelden) { const x = new THREE.Mesh(m.geometry, m.material); x.frustumCulled = false; s.add(x); } await p.gl.compileAsync(s, p.cam); }

/** De tegels met kleur en hun maskers liggen in één beeld; hier worden het lagen, met het masker in de alfa. */
export function stapel(vul: Vlakvuller, b: HTMLImageElement, lagen: number, vak: number, masker: (laag: number) => [x: number, y: number], hoog = vak) {
  const t = new THREE.Texture(b); t.needsUpdate = true; t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
  const doel = new THREE.WebGLArrayRenderTarget(vak, hoog, lagen, { depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4 }), u = { uBron: { value: t }, uVak: { value: new THREE.Vector4() }, uMaat: { value: new THREE.Vector2(b.naturalWidth, b.naturalHeight) } }, kol = b.naturalWidth / vak;
  const m = vul.materiaal(`uniform sampler2D uBron; uniform vec4 uVak; uniform vec2 uMaat; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture(uBron,(uVak.xy+vUv*vec2(${vak}.,${hoog}.))/uMaat).rgb,texture(uBron,(uVak.zw+clamp(vUv*${vak / 2}.,.5,${vak / 2 - 0.5}))/uMaat).g); }`, u);
  for (let i = 0; i < lagen; i++) { u.uVak.value.set((i % kol) * vak, Math.floor(i / kol) * hoog, ...masker(i)); vul.teken(m, doel, i); } m.dispose(); ruimOp(t); return doel.texture;
}
