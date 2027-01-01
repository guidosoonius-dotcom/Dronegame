// Het leven in 1450, en de sprong ernaartoe. De mensen komen pas binnen als het menu er al staat; tot die tijd is de stad even leeg.
import * as THREE from 'three';
import type { Blik } from '../../beeld/keuze';
import type { Levend, Podium } from '../../beeld/levend';
import { Gloed } from '../../beeld/gloed';
import { Grapjes } from '../../beeld/grapjes';
import { adem, stapel, warm } from '../../beeld/stapel';
import { Vlakvuller } from '../../beeld/vlakvuller';
import { Volkbeeld, type MensKop } from '../../beeld/volk';
import { Pakket } from '../../beeld/vormen';
import type { Wie } from '../../stad/dieren';
import { beeldVan, pakUit } from '../../stad/halen';
import type { Stad } from '../../stad/uitpakken';
import { ROEREND } from '../stad/verstopt';
import { Volk } from '../stad/volk';
import mensenFoto from './later/mensen.webp?url';
import mensenUrl from './later/mensen.txt?url';
import { Rook, type Schoorsteen } from './rook';
import { Sprong } from './sprong';
export type { Levend, Podium };

class Leven1450 implements Levend {
  private volk: Volk | null = null; private beeld: Volkbeeld | null = null; private readonly gloed: Gloed; private readonly p: Podium; private readonly kegel = new THREE.Frustum(); private readonly kijk = new THREE.Matrix4(); private readonly raderen: Grapjes; private readonly sprong: Sprong;
  constructor(p: Podium, pijpen: readonly Schoorsteen[], detail: THREE.BufferGeometry) { this.p = p; new Rook(p, pijpen); this.gloed = new Gloed(p); this.raderen = new Grapjes(p, ROEREND); this.sprong = new Sprong(p, detail); void this.haal().catch(e => console.warn('De mensen bleven weg:', e)).then(() => this.sprong.haal()).catch(e => { console.warn('De sprong bleef weg:', e); this.mis = true; }); }
  private async haal() {
    const [lijven, huid] = await Promise.all([pakUit(mensenUrl), beeldVan(mensenFoto)]); await adem(); const pak = new Pakket<MensKop>(lijven), n = pak.kop.lagen, vellen = stapel(new Vlakvuller(this.p.gl), huid, n, 512, i => [((n + (i >> 2)) % 4) * 512 + (i % 2) * 256, ((n + (i >> 2)) >> 2) * 512 + ((i % 4) >> 1) * 256]); await adem();
    const volk = new Volk(), beeld = new Volkbeeld(this.p, pak, vellen, volk.mensen, volk.paren); await warm(this.p, beeld.beelden); this.volk = volk; this.beeld = beeld;
  }
  stap(tijd: number, b: Blik, wie: Wie) {
    this.kegel.setFromProjectionMatrix(this.kijk.multiplyMatrices(this.p.cam.projectionMatrix, this.p.cam.matrixWorldInverse)); this.raderen.stap(this.p.cam.position, tijd, this.kegel); if (!this.volk || !this.beeld) return this.gloed.klaar();
    this.volk.stap(tijd, wie); this.beeld.stap(b, this.p.cam.position, this.p.u.uLampen.value as number, this.gloed, this.kegel); this.gloed.klaar();
  }
  sfeer() {}
  private mis = false;
  get voorspel() { return this.mis || this.sprong.klaarMee ? null : this.sprong; }
  get bewoond() { return !!this.volk; }
}
export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Leven1450(p, s.levend as Schoorsteen[], s.detail);
