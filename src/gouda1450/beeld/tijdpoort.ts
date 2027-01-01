// De poort naar nu: een gouden ring voor het stadhuis in aanbouw, met daarin de Markt van vandaag. Gaat open als je rond bent en sluit als de klok twaalf slaat.
// Het beeld in de ring is vastgelegd in het Gouda van nu, vanaf precies deze plek; het schuift mee met waar je hangt, alsof je door een raam kijkt.
import * as THREE from 'three';
import type { Podium } from '../../beeld/levend';
import { beeldVan } from '../../stad/halen';
import { poortOpen, TIJDPOORT as P, TONEEL } from '../stad/toneel';
import foto from './later/poort.webp?url';
import { lichtzuil, raam } from './shaders/tijdpoort';

export class Tijdpoort {
  private readonly ring: THREE.Mesh; private readonly zuil: THREE.Mesh; private readonly u = { uFoto: { value: null as THREE.Texture | null }, uOpen: { value: 0 }, uFlits: { value: 0 }, uHart: { value: new THREE.Vector3(P.x, P.h, -P.y) }, uNaar: { value: new THREE.Vector3(P.naar[0], 0, -P.naar[1]).normalize() } }; private haalt = false;
  private readonly p: Podium;
  constructor(p: Podium) {
    this.p = p; const extra = { transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...p.u, ...this.u } }, m = P.straal * 1.5;
    const vlak = new THREE.PlaneGeometry(2 * m, 2 * m).rotateY(Math.atan2(-P.naar[0], P.naar[1])).translate(P.x, P.h, -P.y); this.ring = p.zet(new THREE.Mesh(vlak, p.mat(raam, { ...extra, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })), 6.5);
    this.zuil = p.zet(new THREE.Mesh(new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0), p.mat(lichtzuil, { ...extra, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })), 6.4); this.zuil.frustumCulled = false; this.ring.visible = this.zuil.visible = false;
  }
  private async haal() { this.haalt = true; try { const t = new THREE.Texture(await beeldVan(foto)); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.p.gl.initTexture(t); this.u.uFoto.value = t; } catch (e) { console.warn('Het beeld in de tijdpoort bleef weg:', e); } }
  stap() {
    if (TONEEL.aan && TONEEL.poort >= 0 && !this.haalt) void this.haal(); const o = poortOpen(); this.ring.visible = this.zuil.visible = o > 0.001; if (!this.ring.visible) return;
    this.u.uOpen.value = o; this.u.uFlits.value = Math.exp(-Math.max(0, TONEEL.open) * 1.1) + (TONEEL.twaalf >= 0 && TONEEL.dicht < 0 ? 0.8 * Math.exp(-(TONEEL.twaalf % 1) * 4) : 0) + (TONEEL.dicht >= 0 ? 1.2 * Math.exp(-TONEEL.dicht * 3) : 0);
  }
}
