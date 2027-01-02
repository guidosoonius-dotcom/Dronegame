// Het leven in 1670, en de sprong ernaartoe. De mensen komen pas binnen als het menu er al staat; tot die tijd is de stad even leeg.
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
import { STUKKEN, VUUR } from '../stad/toneelstukken';
import { ROEREND } from '../stad/verstopt';
import { Volk } from '../stad/volk';
import mensenFoto from './later/mensen.webp?url';
import mensenUrl from './later/mensen.txt?url';
import { Rook, type Schoorsteen } from '../../gouda1450/beeld/rook';
import { Sprong } from '../../gouda1450/beeld/sprong';
import { Tijdpoort } from '../../gouda1450/beeld/tijdpoort';
import { Vliegen } from '../../gouda1450/beeld/vliegen';
import { Getij } from './getij';
import { VUUR_VOL } from './sfeer';
import { vliegenplek } from '../stad/drukte';
export type { Levend, Podium };

class Leven1670 implements Levend {
  private volk: Volk | null = null; private beeld: Volkbeeld | null = null; private readonly gloed: Gloed; private readonly p: Podium; private readonly kegel = new THREE.Frustum(); private readonly kijk = new THREE.Matrix4(); private readonly raderen: Grapjes; private readonly getij: Getij; private readonly poort: Tijdpoort; private readonly sprong: Sprong;
  constructor(p: Podium, pijpen: readonly Schoorsteen[], detail: THREE.BufferGeometry) { this.p = p; this.getij = new Getij(p); new Rook(p, pijpen); new Vliegen(p, vliegenplek()); this.gloed = new Gloed(p); this.raderen = new Grapjes(p, [...ROEREND, ...STUKKEN]); this.poort = new Tijdpoort(p); this.sprong = new Sprong(p, detail); void this.haal().catch(e => console.warn('De mensen bleven weg:', e)).then(() => this.sprong.haal()).catch(e => { console.warn('De sprong bleef weg:', e); this.mis = true; }); }
  private async haal() {
    const [lijven, huid] = await Promise.all([pakUit(mensenUrl), beeldVan(mensenFoto)]); await adem(); const pak = new Pakket<MensKop>(lijven), n = pak.kop.lagen, vellen = stapel(new Vlakvuller(this.p.gl), huid, n, 512, i => [((n + (i >> 2)) % 4) * 512 + (i % 2) * 256, ((n + (i >> 2)) >> 2) * 512 + ((i % 4) >> 1) * 256]); await adem();
    const volk = new Volk(), beeld = new Volkbeeld(this.p, pak, vellen, volk.mensen, volk.paren); await warm(this.p, beeld.beelden); this.volk = volk; this.beeld = beeld;
  }
  stap(tijd: number, b: Blik, wie: Wie) {
    this.getij.stap(); this.poort.stap(); this.kegel.setFromProjectionMatrix(this.kijk.multiplyMatrices(this.p.cam.projectionMatrix, this.p.cam.matrixWorldInverse)); this.raderen.stap(this.p.cam.position, tijd, this.kegel); this.vuren(tijd); if (!this.volk || !this.beeld) return this.gloed.klaar();
    this.volk.stap(tijd, wie); this.beeld.stap(b, this.p.cam.position, this.p.u.uLampen.value as number, this.gloed, this.kegel); this.gloed.klaar();
  }
  /** De vuren flakkeren, elk op zijn eigen maat. */
  private vuren(tijd: number) {
    const sterk = (this.p.u.uLampen.value as number) / VUUR_VOL, c = this.p.cam.position; if (sterk < 0.02) return;
    VUUR.forEach(([x, h, y], i) => { if (Math.hypot(x - c.x, y + c.z) > 240) return; const f = sterk * (0.8 + 0.13 * Math.sin(tijd * 11 + i * 5) + 0.1 * Math.sin(tijd * 17.3 + i * 2.1)), w = 0.05 * Math.sin(tijd * 7 + i); this.gloed.zet(x + w, h + 0.12, -y, 0.3 + 0.05 * f, 5.2 * f, 2.1 * f, 0.5 * f, 0.5); this.gloed.zet(x - w, h + 0.3, -y, 1.5, 0.62 * f, 0.25 * f, 0.06 * f, 1); });
  }
  sfeer() {}
  private mis = false;
  get voorspel() { return this.mis || this.sprong.klaarMee ? null : this.sprong; }
  get bewoond() { return !!this.volk; }
}
export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Leven1670(p, s.levend as Schoorsteen[], s.detail);
