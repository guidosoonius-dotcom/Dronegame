// Het leven in Gouda: iedereen op de Markt, in de straten, in de bootjes en op het ijs. De figuren komen pas binnen als het menu er al staat; tot die tijd zijn de straten even leeg.
import * as THREE from 'three';
import type { Groep, Pak } from '../stad/aankleding';
import type { Wie } from '../stad/dieren';
import { beeldVan, pakUit } from '../stad/halen';
import type { Klinkt } from '../orgel';
import { klinkt } from '../stad/sintjan';
import type { Stad } from '../stad/uitpakken';
import { ROEREND } from '../stad/verstopt';
import { Volk } from '../stad/volk';
import type { Bieb } from './bieb';
import { Gloed } from './gloed';
import { Grapjes } from './grapjes';
import type { Blik } from './keuze';
import mensenFoto from './later/mensen.webp?url';
import mensenUrl from './later/mensen.txt?url';
import { overal } from './overal';
import type { Stijl } from './sfeer';
import { kerkUniforms, type KerkU } from './shaders/sintjanlicht';
import type { Sintjan } from './sintjan';
import { Spullen } from './spullen';
import { adem, stapel, warm } from './stapel';
import { Vlakvuller } from './vlakvuller';
import { Volkbeeld, type MensKop } from './volk';
import { Pakket } from './vormen';

/** Wat er nodig is om zelf iets in de wereld te zetten. */
export interface Podium { gl: THREE.WebGLRenderer; cam: THREE.PerspectiveCamera; wereld: THREE.Scene; u: Record<string, THREE.IUniform>; mat(s: { vertexShader: string; fragmentShader: string }, extra?: THREE.ShaderMaterialParameters): THREE.ShaderMaterial; zet<T extends THREE.Object3D>(o: T, volgorde?: number): T;
  /** Of iets met deze omtrek en deze top in het water te zien kan zijn (altijd nee als er geen spiegel is). */
  spiegelt(x0: number, z0: number, x1: number, z1: number, hoog: number): boolean;
  /** Een zaal met gekleurd licht tekent zijn zonnestralen zelf (src/beeld/nabewerking.ts). `aan`: of ze nu gelden. */
  straal?(glsl: string, uniforms: Record<string, THREE.IUniform>): { aan: boolean } }
/** Mensen en verkeer die een stad zelf tekent, naast de groepen die overal hetzelfde werken. `dicht`: je bent ergens binnen en ziet niets van buiten. `gerommel`: hoe hard je een vliegtuig hoort, van 0 tot 1. `bewoond`: of de mensen er al zijn. `heeft`: of dit pakket met echte modellen er al is; dan wijken de eenvoudige vormen. */
export interface Levend { stap(tijd: number, b: Blik, wie: Wie): void; sfeer(stijl: Stijl): void; heeft?(pak: Pak): boolean; readonly gerommel?: number; readonly bewoond?: boolean; readonly dicht?: boolean; gereed?(route: string): boolean; readonly klinkt?: Klinkt | null; readonly voorspel?: Voorspel | null }
/** Een filmpje voor de eerste vlucht, met een eigen camera. `stap` geeft waar die is, of niets als het voorbij is. */
export interface Voorspel { readonly gereed: boolean; readonly tijd: number; begin(pos: THREE.Vector3, yaw: number): void; stap(dt: number): { pos: THREE.Vector3; naar: THREE.Vector3; hoek: number; rol: number } | null }

export class Stadsleven implements Levend {
  protected readonly p: Podium; private readonly groepen: Groep[]; private readonly gloed: Gloed; protected readonly spullen: Spullen; private volk: Volk | null = null; private beeld: Volkbeeld | null = null; private stijl: Stijl = 'goud';
  protected readonly kegel = new THREE.Frustum(); private readonly kijk = new THREE.Matrix4();
  /** `autos`: of de geparkeerde auto's van Gouda meekomen. */
  constructor(p: Podium, groepen: Groep[], autos = true) { this.p = p; this.groepen = groepen; this.gloed = new Gloed(p); this.spullen = new Spullen(p, groepen); void this.spullen.haal('beide').then(() => (autos ? this.spullen.haal('autos') : undefined)); void this.haal().catch(e => console.warn('De mensen bleven weg:', e)); }

  /** Waar de mensen getekend worden: een stad waar je ook naar binnen kunt geeft ze daar het licht van binnen. */
  protected plek(p: Podium): Podium { return p; }
  private async haal() {
    const [lijven, huid] = await Promise.all([pakUit(mensenUrl), beeldVan(mensenFoto)]); await adem(); const pak = new Pakket<MensKop>(lijven), n = pak.kop.lagen, vellen = stapel(new Vlakvuller(this.p.gl), huid, n, 512, i => [((n + (i >> 2)) % 4) * 512 + (i % 2) * 256, ((n + (i >> 2)) >> 2) * 512 + ((i % 4) >> 1) * 256]); await adem();
    const volk = new Volk(this.groepen, pak.kop.wie, this.stijl), beeld = new Volkbeeld(this.plek(this.p), pak, vellen, volk.mensen, volk.paren); await warm(this.p, beeld.beelden); volk.sfeer(this.stijl); this.volk = volk; this.beeld = beeld;
  }

  stap(tijd: number, b: Blik, wie: Wie) {
    const g = this.gloed; this.kegel.setFromProjectionMatrix(this.kijk.multiplyMatrices(this.p.cam.projectionMatrix, this.p.cam.matrixWorldInverse)); this.spullen.stap(b, this.p.cam.position, this.kegel, this.stijl); this.erbij(tijd, b, wie, g); if (!this.volk || !this.beeld) return g.klaar();
    this.volk.stap(tijd, wie, b); this.beeld.stap(b, this.p.cam.position, this.p.u.uLampen.value as number, g, this.kegel, !this.dicht, this.open); g.klaar();
  }
  /** Of je ergens binnen bent en niets van buiten ziet, en of je de mensen in de zaal kunt zien. */
  get dicht() { return false; }
  protected get open() { return true; }
  /** Wat een stad zelf nog laat bewegen of oplichten, voordat de lichtjes klaargezet worden. */
  protected erbij(_tijd: number, _b: Blik, _wie: Wie, _g: Gloed) {}
  sfeer(stijl: Stijl) { this.stijl = stijl; void this.spullen.haal(stijl); this.volk?.sfeer(stijl); }
  heeft(pak: Pak) { return this.spullen.heeft(pak); }
  get bewoond() { return !!this.volk; }
}

/** Gouda zelf: met de verstopte grapjes die bewegen, en met de bibliotheek in de Chocoladefabriek en de Sint-Janskerk, die pas komen als het menu er al staat. */
class Goudsleven extends Stadsleven {
  private bieb: Bieb | null = null; private kerk: Sintjan | null = null; private readonly grapjes: Grapjes; private readonly mis = new Set<string>(); private mode: Stijl = 'goud';
  constructor(p: Podium, groepen: Groep[]) { const licht = kerkUniforms(); Object.assign(p.u, licht); super(p, groepen); this.grapjes = new Grapjes(p, ROEREND); void this.haalKerk(p, licht).then(() => this.haalBieb(p)); }
  /** Eerst de kerk, want die staat open aan straat en er zijn twee routes die erlangs komen; daarna de bibliotheek. Lukt een van de twee niet, dan vlieg je gewoon door. */
  private async haalKerk(p: Podium, licht: KerkU) { try { const m = await import('./sintjan'); await adem(); const k = (this.kerk = new m.Sintjan(p, licht, this.mode)); await k.haal(); k.sfeer(this.mode); } catch (e) { console.warn('De kerk bleef dicht:', e); this.mis.add('sintjan'); } }
  private async haalBieb(p: Podium) { try { const m = await import('./bieb'); await adem(); const b = new m.Bieb(p); await warm(p, b.beelden); b.toon(); this.bieb = b; } catch (e) { console.warn('De bibliotheek bleef dicht:', e); this.mis.add('chocola'); } }
  /** De galm en het orgel van de kerk, op de plek waar je nu bent. */
  get klinkt() { const { x, y, z } = this.p.cam.position; return Math.abs(x - 100) < 90 && Math.abs(z - 82) < 60 ? klinkt(x, -z, y) : null; }
  /** Of alles er is waar deze route doorheen vliegt. */
  gereed(route: string) { return this.mis.has(route) || (route === 'sintjan' ? !!this.kerk?.gereed : route === 'chocola' ? !!this.bieb : true); }
  protected override plek(p: Podium): Podium { return overal(p); }
  /** Of je in de kerk bent zonder een open deur in beeld: dan hoeft er buiten niets getekend te worden. */
  override get dicht() { return !!this.kerk?.dicht; }
  protected override get open() { return !!this.kerk?.open; }
  protected override erbij(tijd: number) { this.bieb?.stap(this.kegel); this.kerk?.stap(this.kegel); this.grapjes.stap(this.p.cam.position, tijd, this.kegel); }
  override sfeer(stijl: Stijl) { super.sfeer(stijl); this.mode = stijl; this.grapjes.sfeer(stijl); this.kerk?.sfeer(stijl); }
}

export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Goudsleven(p, s.groepen);
