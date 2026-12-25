// De parkeergarage en het atrium van Langerhuize. Ze worden alleen getekend als je ze kunt zien. Zit je er middenin en is er geen opening in beeld, dan blijft de hele stad buiten weg: dat scheelt de telefoon het meeste werk.
import * as THREE from 'three';
import { vorm } from '../../beeld/bomen';
import type { Podium } from '../../beeld/levend';
import type { Vlakvuller } from '../../beeld/vlakvuller';
import { beeldLos, vormLos } from '../../beeld/zuinig';
import { VAKKEN } from '../stad/garage';
import { ATRIUM as A, GARAGE as G, INGANG, waar } from '../stad/ruimte';
import { maakWagen } from '../stad/verkeer';
import { atrium, garage, glas } from './shaders/binnen';
import { kamerboom, twijgen } from './shaders/kamerboom';

/** Wat er zonder browser van gebouwd is (src/amstelveen/stad/uitpakken.ts). */
export interface Binnenwerk { garage: THREE.BufferGeometry; atrium: THREE.BufferGeometry; glas: THREE.BufferGeometry }
/** Op deze laag staat alles wat je binnen ziet; laag 0 is alles. */
const LAAG = 2;

/** Hetzelfde podium voor wie zowel buiten als binnen kan staan: mensen en auto's. Hun shaders kennen dan ook het licht van binnen. */
export const overal = (p: Podium): Podium => ({ gl: p.gl, cam: p.cam, wereld: p.wereld, u: p.u, spiegelt: p.spiegelt, mat: (s, e = {}) => p.mat(s, { ...e, defines: { ...e.defines, BINNEN: 1 } }), zet: (o, orde) => { const x = p.zet(o, orde); x.layers.enable(LAAG); return x; } });

const doos = (x0: number, x1: number, y0: number, y1: number, h0: number, h1: number) => new THREE.Box3(new THREE.Vector3(x0, h0, -y1), new THREE.Vector3(x1, h1, -y0));
/** De openingen: de ingang, het glazen dak met het luik, de glaswand in het noorden, de deur ertussen en het donkere raam op de begane grond. */
const POORT = doos(INGANG.van[0], INGANG.tot[0], INGANG.tot[1], INGANG.van[1], 0, INGANG.hoog), DAK = doos(A.west - 1.5, A.oost + 1.5, A.zuid, A.noord, A.dak - 0.4, A.dak + 4), NOORD = doos(A.west, A.oost, A.noord - 0.3, A.noord, 5.9, A.dak + 1.8), DEUR = doos(A.deur.x0, A.deur.x1, A.noord, G.voorAtrium, 0, A.deur.hoog), RAAM = doos(A.vloer[4][0] - 0.1, A.vloer[4][0] + 0.1, A.raam.y0, A.raam.y1, A.raam.laag, A.raam.hoog);
const MIDDEN = POORT.getCenter(new THREE.Vector3()), IN = (() => { const [[a, b], [c, d]] = [INGANG.van, INGANG.tot], l = Math.hypot(c - a, d - b); return new THREE.Vector3((b - d) / l, 0, (a - c) / l); })(); // wijst naar binnen

export class Binnen {
  /** Of je binnen bent en geen opening ziet. */
  dicht = false;
  /** Of de garage in beeld kan zijn; anders hoeven de auto's daar ook niet mee. */
  garage = false; atrium = false;
  /** Hoe hoog de vloer van de glazen lift is; de maker (src/amstelveen/stad/maker.ts) rekent dat uit. */
  readonly kooi = { value: 0 };
  private readonly p: Podium; private readonly hal: THREE.Mesh[]; private readonly parkeer: THREE.Mesh; private readonly ruit: THREE.Mesh; private readonly dakdicht = { value: 0 }; private readonly masker: number; private tel = 0;

  constructor(p: Podium, vul: Vlakvuller, w: Binnenwerk) {
    p.u.uKooi = this.kooi; this.p = p; this.masker = p.cam.layers.mask; const b = overal(p), vakken = beeldLos(vakkenbeeld()), zet = (g: THREE.BufferGeometry, m: THREE.Material, orde: number) => b.zet(new THREE.Mesh(g, m), orde); vormLos(w.garage, w.atrium, w.glas);
    this.parkeer = zet(w.garage, p.mat(garage, { uniforms: { ...p.u, uVakken: { value: vakken } } }), 0.5); this.hal = [zet(w.atrium, p.mat(atrium), 0.5), zet(bomen(), p.mat(kamerboom, { side: THREE.DoubleSide, alphaToCoverage: true, uniforms: { ...p.u, uTwijg: { value: twijgbeeld(vul) } } }), 0.6)];
    this.ruit = zet(w.glas, p.mat(glas, { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...p.u, uDakdicht: this.dakdicht } }), 5.5);
  }
  get beelden() { return [this.parkeer, ...this.hal, this.ruit]; }

  /** Kijkt wat er vanuit deze camera te zien is. Doe dit na het verplaatsen van de camera en voor het tekenen. */
  stap(kegel: THREE.Frustum) {
    const cam = this.p.cam, { x, y: h, z } = cam.position, y = -z, plek = waar(x, y, h), wit = (this.p.u.uEffen.value as number) > 0.5, ziet = (b: THREE.Box3) => kegel.intersectsBox(b), poort = ziet(POORT), dak = ziet(DAK), deur = ziet(DEUR), raam = ziet(RAAM), noord = plek === 2 && y < A.noord && ziet(NOORD), ver = Math.hypot(x - MIDDEN.x, z - MIDDEN.z), voor = (MIDDEN.x - x) * IN.x + (MIDDEN.z - z) * IN.z > Math.max(-0.5, (ver - 25) * 0.3), /* van ver en schuin opzij kijk je tegen de muur, niet naar binnen */ top = Math.hypot(x - A.x, h - A.dak, y - 26);
    this.garage = plek === 1 || (plek === 2 && h < 14 && (deur || raam)) || (plek === 0 && poort && voor && ver < 85 && h < 16);
    this.atrium = plek === 2 || (plek === 1 && ((deur && y > 42) || (raam && x < A.vloer[4][0] && y > 24))) || (plek === 0 && dak && h > A.dak - 1 && top < 105);
    this.dakdicht.value = plek ? 0 : THREE.MathUtils.smoothstep(top, 62, 96); this.dicht = !wit && (plek === 1 ? !(poort && x < 22) && !(deur && dak && y < 47) : plek === 2 && !dak && !noord);
    this.parkeer.visible = this.garage && !wit; for (const m of this.hal) m.visible = this.atrium && !wit; this.ruit.visible = this.atrium || this.garage || (plek === 0 && dak && h > 24);
    this.parkeer.renderOrder = plek === 1 ? -1 : 0.5; this.hal[0].renderOrder = plek === 2 ? -1 : 0.5; // van binnen eerst: wat erachter ligt hoeft dan niet meer
    if (plek && this.tel++ % 30 === 0) this.p.wereld.traverse(o => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if ((o.renderOrder >= 6 && o.renderOrder < 7) || (m?.defines && 'LOS' in m.defines)) o.layers.enable(LAAG); }); // je toestel, de lichtjes en de lijn gaan mee naar binnen
    if (!plek) this.tel = 0; if (this.dicht) cam.layers.set(LAAG); else cam.layers.mask = this.masker;
  }
}

/** Per parkeervak de kleur van de auto en of het bezet is; de vloer rekent er de spiegeling en het donker onder de auto's mee uit. */
function vakkenbeeld() {
  const a = new Uint8Array(51 * 8 * 4); for (const v of VAKKEN) { const g = Math.floor((v.x - G.x0) / G.stap), k = g * 3 + Math.round((v.x - G.x0 - 4 - g * G.stap) / 2.5) + 43, o = (Math.floor((v.y + 5) / 16) * 2 + (v.noord ? 1 : 0)) * 51 + k, lak = maakWagen(0, v.nr).lak; for (let i = 0; i < 3; i++) a[o * 4 + i] = Math.sqrt(lak[i]) * 255; a[o * 4 + 3] = v.bezet ? 255 : 128; }
  const t = new THREE.DataTexture(a, 51, 8); t.needsUpdate = true; return t;
}
/** Vier twijgen met fijne blaadjes, eenmalig getekend op de grafische chip. */
function twijgbeeld(vul: Vlakvuller) { const doel = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }), m = vul.materiaal(twijgen, {}); vul.teken(m, doel); m.dispose(); return doel.texture; }
function bomen() { const g = vorm(860, 0, 2, true); g.setAttribute('aBoom', new THREE.InstancedBufferAttribute(Float32Array.from(A.bomen.flat()), 4)); g.instanceCount = A.bomen.length; return g; }
