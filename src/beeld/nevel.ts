// De lucht is een foto, en elk beeldpunt vraagt er twee vage stukjes van op: één voor de nevel en één voor wat een vlak weerkaatst. Dat is per punt een heel eind rekenen, voor een kleur die nauwelijks verspringt.
// Daarom staat de vage lucht in een kaartje van 256 bij 128 punten: links zoals hij in vlakken weerkaatst, rechts zoals hij in de nevel hangt. Het midden van elke helft is recht omhoog, de rand is de horizon.
import * as THREE from 'three';
import { gedeeld, STRAAL } from './shaders/gedeeld';
import type { Vlakvuller } from './vlakvuller';

/** `stap` tekent het kaartje opnieuw als het licht veranderd is. */
export interface Nevel { readonly kaart: THREE.Texture; stap(u: Record<string, THREE.IUniform>): void }

const MAAT = 128;

export function bouwNevel(vul: Vlakvuller, u: Record<string, THREE.IUniform>): Nevel {
  const doel = new THREE.WebGLRenderTarget(MAAT * 2, MAAT, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false }); let vorig = '';
  const stof = vul.materiaal(`${gedeeld} varying vec2 vUv;
    void main(){ float deel=step(.5,vUv.x); vec2 q=(vec2(vUv.x*2.-deel,vUv.y)-.5)/${STRAAL}; float r=dot(q,q); vec3 d=vec3(2.*q.x,max(1.-r,0.),2.*q.y)/(1.+r); gl_FragColor=vec4(deel<.5?uitLucht(d,4.):uitLucht(d,5.5)*.94,1.); }`, u);
  return {
    kaart: doel.texture,
    stap(u) {
      const nu = [u.uLuchtZ, u.uLuchtK, u.uZon, u.uSneeuw, u.uEffen, u.uBoven, u.uMidden, u.uOnder].flatMap(({ value: v }) => (typeof v === 'number' ? v : v.toArray())).map((v: number) => Math.round(v * 500)).join() + (u.uLucht.value as THREE.Texture).uuid;
      if (nu !== vorig) { vorig = nu; vul.teken(stof, doel); } // tijdens een vlucht zakt de zon: dan zijn het een paar kleine stapjes per seconde
    },
  };
}
