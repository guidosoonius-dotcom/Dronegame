// Het leven in Gouda: iedereen op de Markt, in de straten, in de bootjes en op het ijs. De figuren komen pas binnen als het menu er al staat; tot die tijd zijn de straten even leeg.
import * as THREE from 'three';
import type { Groep, Pak } from '../stad/aankleding';
import type { Wie } from '../stad/dieren';
import { beeldVan, pakUit } from '../stad/halen';
import type { Stad } from '../stad/uitpakken';
import { Volk } from '../stad/volk';
import { Gloed } from './gloed';
import type { Blik } from './keuze';
import mensenFoto from './later/mensen.webp?url';
import mensenUrl from './later/mensen.txt?url';
import type { Stijl } from './sfeer';
import { Spullen } from './spullen';
import { adem, stapel, warm } from './stapel';
import { Vlakvuller } from './vlakvuller';
import { Volkbeeld, type MensKop } from './volk';
import { Pakket } from './vormen';

/** Wat er nodig is om zelf iets in de wereld te zetten. */
export interface Podium { gl: THREE.WebGLRenderer; cam: THREE.PerspectiveCamera; wereld: THREE.Scene; u: Record<string, THREE.IUniform>; mat(s: { vertexShader: string; fragmentShader: string }, extra?: THREE.ShaderMaterialParameters): THREE.ShaderMaterial; zet<T extends THREE.Object3D>(o: T, volgorde?: number): T;
  /** Of iets met deze omtrek en deze top in het water te zien kan zijn (altijd nee als er geen spiegel is). */
  spiegelt(x0: number, z0: number, x1: number, z1: number, hoog: number): boolean }
/** Mensen en verkeer die een stad zelf tekent, naast de groepen die overal hetzelfde werken. `dicht`: je bent ergens binnen en ziet niets van buiten. `gerommel`: hoe hard je een vliegtuig hoort, van 0 tot 1. `bewoond`: of de mensen er al zijn. `heeft`: of dit pakket met echte modellen er al is; dan wijken de eenvoudige vormen. */
export interface Levend { stap(tijd: number, b: Blik, wie: Wie): void; sfeer(stijl: Stijl): void; heeft?(pak: Pak): boolean; readonly gerommel?: number; readonly bewoond?: boolean; readonly dicht?: boolean }

export class Stadsleven implements Levend {
  protected readonly p: Podium; private readonly groepen: Groep[]; private readonly gloed: Gloed; protected readonly spullen: Spullen; private volk: Volk | null = null; private beeld: Volkbeeld | null = null; private stijl: Stijl = 'goud';
  protected readonly kegel = new THREE.Frustum(); private readonly kijk = new THREE.Matrix4();
  /** `autos`: of de geparkeerde auto's van Gouda meekomen. */
  constructor(p: Podium, groepen: Groep[], autos = true) { this.p = p; this.groepen = groepen; this.gloed = new Gloed(p); this.spullen = new Spullen(p, groepen); void this.spullen.haal('beide').then(() => (autos ? this.spullen.haal('autos') : undefined)); void this.haal().catch(e => console.warn('De mensen bleven weg:', e)); }

  private async haal() {
    const [lijven, huid] = await Promise.all([pakUit(mensenUrl), beeldVan(mensenFoto)]); await adem(); const pak = new Pakket<MensKop>(lijven), n = pak.kop.lagen, vellen = stapel(new Vlakvuller(this.p.gl), huid, n, 512, i => [((n + (i >> 2)) % 4) * 512 + (i % 2) * 256, ((n + (i >> 2)) >> 2) * 512 + ((i % 4) >> 1) * 256]); await adem();
    const volk = new Volk(this.groepen, pak.kop.wie, this.stijl), beeld = new Volkbeeld(this.p, pak, vellen, volk.mensen, volk.paren); await warm(this.p, beeld.beelden); volk.sfeer(this.stijl); this.volk = volk; this.beeld = beeld;
  }

  stap(tijd: number, b: Blik, wie: Wie) {
    const g = this.gloed; this.kegel.setFromProjectionMatrix(this.kijk.multiplyMatrices(this.p.cam.projectionMatrix, this.p.cam.matrixWorldInverse)); this.spullen.stap(b, this.p.cam.position, this.kegel, this.stijl); this.erbij(tijd, b, wie, g); if (!this.volk || !this.beeld) return g.klaar();
    this.volk.stap(tijd, wie, b); this.beeld.stap(b, this.p.cam.position, this.p.u.uLampen.value as number, g, this.kegel); g.klaar();
  }
  /** Wat een stad zelf nog laat bewegen of oplichten, voordat de lichtjes klaargezet worden. */
  protected erbij(_tijd: number, _b: Blik, _wie: Wie, _g: Gloed) {}
  sfeer(stijl: Stijl) { this.stijl = stijl; void this.spullen.haal(stijl); this.volk?.sfeer(stijl); }
  heeft(pak: Pak) { return this.spullen.heeft(pak); }
  get bewoond() { return !!this.volk; }
}

export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Stadsleven(p, s.groepen);
