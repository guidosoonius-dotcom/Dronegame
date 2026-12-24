// Het leven in Amstelveen: het verkeer met zijn lampen, de verkeerslichten, en de mensen. De modellen komen pas binnen als het menu er al staat; tot die tijd zijn de straten even leeg.
import * as THREE from 'three';
import type { Blik } from '../../beeld/keuze';
import type { Levend, Podium } from '../../beeld/levend';
import type { Stijl } from '../../beeld/sfeer';
import { Vlakvuller } from '../../beeld/vlakvuller';
import { beeldVan, pakUit } from '../../stad/halen';
import type { Wie } from '../../stad/dieren';
import type { Stad } from '../../stad/uitpakken';
import { licht } from '../stad/kruisen';
import type { Verkeer } from '../stad/verkeer';
import type { Volk } from '../stad/volk';
import { LENZEN } from '../stad/wegdek';
import mensenFoto from './data/mensen.webp?url';
import mensenUrl from './data/mensen.txt?url';
import wagensFoto from './data/wagens.webp?url';
import wagensUrl from './data/wagens.txt?url';
import { Gloed } from './gloed';
import { Volkbeeld, type MensKop } from './volk';
import { Pakket } from './vormen';
import { Wagenpark, type WagenKop } from './wagenpark';

/** Wat src/amstelveen/stad/inrichting.ts meegeeft. */
export interface Inwoners { verkeer: Verkeer; volk: Volk }

const LAMP = [[9, 0.45, 0.2], [9, 4, 0.25], [0.4, 7, 3]] as const, adem = () => new Promise<void>(r => setTimeout(r));

/** De tegels met kleur en hun maskers liggen in één beeld; hier worden het lagen, met het masker in de alfa. */
export function stapel(vul: Vlakvuller, b: HTMLImageElement, lagen: number, vak: number, masker: (laag: number) => [x: number, y: number]) {
  const t = new THREE.Texture(b); t.needsUpdate = true; t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
  const doel = new THREE.WebGLArrayRenderTarget(vak, vak, lagen, { depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4 }), u = { uBron: { value: t }, uVak: { value: new THREE.Vector4() }, uMaat: { value: new THREE.Vector2(b.naturalWidth, b.naturalHeight) } }, kol = b.naturalWidth / vak;
  const m = vul.materiaal(`uniform sampler2D uBron; uniform vec4 uVak; uniform vec2 uMaat; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture(uBron,(uVak.xy+vUv*${vak}.)/uMaat).rgb,texture(uBron,(uVak.zw+clamp(vUv*${vak / 2}.,.5,${vak / 2 - 0.5}))/uMaat).g); }`, u);
  for (let i = 0; i < lagen; i++) { u.uVak.value.set((i % kol) * vak, Math.floor(i / kol) * vak, ...masker(i)); vul.teken(m, doel, i); } m.dispose(); t.dispose(); return doel.texture;
}

class Straatleven implements Levend {
  private readonly p: Podium; private readonly i: Inwoners; private readonly gloed: Gloed; private park: Wagenpark | null = null; private volk: Volkbeeld | null = null;
  constructor(p: Podium, i: Inwoners) { this.p = p; this.i = i; this.gloed = new Gloed(p); void this.haal().catch(e => console.warn('Het verkeer bleef weg:', e)); }

  private async haal() {
    const [rauw, foto] = await Promise.all([pakUit(wagensUrl), beeldVan(wagensFoto)]), vul = new Vlakvuller(this.p.gl); await adem();
    const lagen = stapel(vul, foto, 14, 512, i => (i < 8 ? [1024 + (i % 4) * 256, 1536 + (i >> 2) * 256] : [(i - 8) * 256, 2048])); await adem();
    const park = new Wagenpark(this.p, new Pakket<WagenKop>(rauw), lagen, this.i.verkeer.wagens); await this.klaar(park.beelden); this.park = park;
    const [lijven, huid] = await Promise.all([pakUit(mensenUrl), beeldVan(mensenFoto)]); await adem(); const pak = new Pakket<MensKop>(lijven), n = pak.kop.lagen, vellen = stapel(vul, huid, n, 512, i => [((n + (i >> 2)) % 4) * 512 + (i % 2) * 256, ((n + (i >> 2)) >> 2) * 512 + ((i % 4) >> 1) * 256]); await adem();
    const volk = new Volkbeeld(this.p, pak, vellen, this.i.volk.mensen); await this.klaar(volk.beelden); this.volk = volk;
  }

  /** Maakt de shaders vast klaar terwijl het spel doorloopt. */
  private async klaar(beelden: THREE.Mesh[]) { const s = new THREE.Scene(); for (const m of beelden) { const x = new THREE.Mesh(m.geometry, m.material); x.frustumCulled = false; s.add(x); } await this.p.gl.compileAsync(s, this.p.cam); }

  stap(tijd: number, b: Blik, wie: Wie) {
    const { verkeer } = this.i, g = this.gloed, cam = this.p.cam.position, donker = this.p.u.uLampen.value as number; verkeer.stap(tijd); const klok = verkeer.lichtklok;
    if (!(this.p.u.uEffen.value as number)) for (const l of LENZEN) {
      const dx = cam.x - l.x, dy = -cam.z - l.y, d = Math.hypot(dx, dy); if (d > 260) continue; const voor = (Math.cos(l.kijkt) * dx + Math.sin(l.kijkt) * dy) / Math.max(d, 0.1); if (voor < 0.12) continue; const { kleur, rest } = licht(l.kruis, l.fase, klok);
      if (l.loopt ? l.plek !== (kleur === 2 ? 2 : 0) || (kleur === 2 && rest < 4 && klok % 0.8 > 0.45) : l.plek !== kleur) continue; const [r, gr, bl] = LAMP[l.plek]; g.zet(l.x, l.h, -l.y, l.maat * 1.02, r, gr, bl, -1); const k = (0.10 + 0.32 * donker) * voor; g.zet(l.x, l.h, -l.y, l.maat * 6, r * k, gr * k, bl * k, 0.5);
    }
    this.park?.stap(b, cam, tijd, donker, g); if (this.volk) { this.i.volk.stap(tijd, klok, wie); this.volk.stap(b, cam, donker, g); } g.klaar();
  }
  sfeer(_stijl: Stijl) {}
}

export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Straatleven(p, s.levend as Inwoners);
