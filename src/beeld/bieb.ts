// De bibliotheek in de Chocoladefabriek. Ze wordt pas gemaakt als het menu er al staat, en alleen getekend als je binnen bent of er dichtbij genoeg voor staat om door de ruiten te kijken.
import * as THREE from 'three';
import { BLOK, kaart, KERN, KOLOMMEN, STROOK, terug, TRIBUNE, VLONDERS, waar } from '../stad/bieb';
import { BLOKKEN, KASTEN, TAFELS, type Blok } from '../stad/biebspul';
import { bouwBieb } from '../stad/biebwerk';
import type { Podium } from './levend';
import { bieb, biebglas } from './shaders/bieb';
import { beeldLos, vormLos } from './zuinig';

/** Tot hier zie je de zaal door de ruiten; daarna worden ze langzaam dicht. */
const VER = [46, 66] as const;

export class Bieb {
  /** Of je binnen bent. */
  binnen = false;
  private readonly p: Podium; private readonly zaal: THREE.Mesh; private readonly ruit: THREE.Mesh; private readonly dicht = { value: 1 }; private readonly doos: THREE.Box3; private klaar = false;

  constructor(p: Podium) {
    this.p = p; const { beeld, glas } = bouwBieb(); beeld.computeBoundingBox(); this.doos = beeld.boundingBox!.clone(); beeld.computeBoundingSphere(); glas.computeBoundingSphere(); vormLos(beeld, glas);
    this.zaal = p.zet(new THREE.Mesh(beeld, p.mat(bieb, { side: THREE.DoubleSide, uniforms: { ...p.u, uVoet: { value: beeldLos(voetbeeld()) } } })), 0.5);
    this.ruit = p.zet(new THREE.Mesh(glas, p.mat(biebglas, { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...p.u, uDicht: this.dicht } })), 5.5);
  }
  get beelden() { return [this.zaal, this.ruit]; }
  toon() { this.klaar = true; }

  /** Kijkt wat er vanuit deze camera te zien is. Doe dit na het verplaatsen van de camera en voor het tekenen. */
  stap(kegel: THREE.Frustum) {
    if (!this.klaar) { this.zaal.visible = this.ruit.visible = false; return; }
    const { x, y: h, z } = this.p.cam.position, [u, v] = terug(x, -z), wit = (this.p.u.uEffen.value as number) > 0.5, ziet = kegel.intersectsBox(this.doos), ver = Math.hypot(Math.max(-u, 0, u - STROOK.u1), Math.max(-v, 0, v - STROOK.v1), Math.max(h - BLOK.dak, 0));
    this.binnen = waar(x, -z, h) > 0; this.dicht.value = this.binnen ? 0 : wit ? 1 : THREE.MathUtils.smoothstep(ver, ...VER); this.zaal.visible = ziet && this.dicht.value < 1; this.ruit.visible = ziet; this.zaal.renderOrder = this.binnen ? -1 : 0.5; // van binnen eerst: wat erachter ligt hoeft dan niet meer
  }
}

/** Waar er iets op de vloer staat, per verdieping in een kleurlaag, zacht uitgesmeerd: vier beeldpunten per meter. */
function voetbeeld() {
  const B = 96, H = 256, laag = [0, 1, 2].map(() => new Float32Array(B * H)), vul = (l: number, u0: number, u1: number, v0: number, v1: number, d = 1) => { for (let j = Math.max(0, Math.floor(v0 * 4)); j < Math.min(H, v1 * 4); j++) for (let i = Math.max(0, Math.floor(u0 * 4)); i < Math.min(B, u1 * 4); i++) { const op = Math.min(1, u1 * 4 - i, i + 1 - u0 * 4) * Math.min(1, v1 * 4 - j, j + 1 - v0 * 4) * d, k = j * B + i; if (op > laag[l][k]) laag[l][k] = op; } };
  for (const k of [...KASTEN, ...Object.values(BLOKKEN) as Blok[]]) vul(k.l, k.p[0], k.p[1], k.p[2], k.p[3]); for (const [l, u, v, om] of TAFELS) { const [a, c] = om ? [0.8, 1.05] : [1.05, 0.8]; vul(l, u - a, u + a, v - c, v + c, 0.62); } KOLOMMEN.forEach((rij, l) => { for (const [u, v] of rij) vul(l, u - 0.22, u + 0.22, v - 0.22, v + 0.22); });
  for (let l = 0; l < 3; l++) vul(l, 0, KERN.u, KERN.v0, KERN.v1); vul(0, TRIBUNE.u0, TRIBUNE.u1, TRIBUNE.top, TRIBUNE.voet + 0.4); for (const q of VLONDERS) vul(1, q.u0, q.u1, q.v0, q.v1, 0.9); vul(1, 11.3, 14, 37.6, 42.3, 0.7);
  for (const a of laag) for (let keer = 0; keer < 2; keer++) for (const [s, n, m, r] of [[1, B, H, B], [B, H, B, 1]]) { const lijn = new Float32Array(n); for (let j = 0; j < m; j++) { for (let i = 0; i < n; i++) { let t = 0; for (let d = -1; d <= 1; d++) t += a[j * r + Math.min(n - 1, Math.max(0, i + d)) * s]; lijn[i] = t / 3; } for (let i = 0; i < n; i++) a[j * r + i * s] = lijn[i]; } }
  const px = new Uint8Array(B * H * 4); for (let i = 0; i < B * H; i++) { for (let l = 0; l < 3; l++) px[i * 4 + l] = laag[l][i] * 255; px[i * 4 + 3] = 255; } const t = new THREE.DataTexture(px, B, H); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
void kaart;
