// De gracht als spiegel. De stad wordt nog een keer getekend, maar dan gezien van onder het water: precies wat er in een glad wateroppervlak te zien is.
// Dat gebeurt alleen als er water in beeld is, en alleen voor het stuk van het beeld waar dat water ligt.
import * as THREE from 'three';
import { KAART } from './shaders/gedeeld';
import { Waterkaart } from './waterkaart';

export const PEIL = -1.1; // zo hoog staat het water
/** Alles op deze laag is in het water te zien. */
export const LAAG = 1;
const VAK = 8, VER = 150, N = Math.round(KAART.maat / VAK), NUL_EEN = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
const vlak = new THREE.Plane(), knip = new THREE.Vector4(), q = new THREE.Vector4(), boven = new THREE.Vector3(0, 1, 0), punt = new THREE.Vector3(), vp = new THREE.Matrix4();

export class Spiegel {
  /** uSpiegelR: het stuk van de spiegel dat getekend is (links, onder, rechts, boven). */
  readonly uniforms = { uSpiegel: { value: null as THREE.Texture | null }, uSpiegelM: { value: new THREE.Matrix4() }, uSpiegelR: { value: new THREE.Vector4() }, uSpiegelAan: { value: 0 } };
  readonly cam = new THREE.PerspectiveCamera(); private readonly gl: THREE.WebGLRenderer; private doel: THREE.WebGLRenderTarget | null = null; private readonly water: number[] = [];
  private readonly kaart: Waterkaart;
  private vraag: WebGLQuery | null = null; private gevraagd = false; private gezien = 0; // was er in een van de laatste beelden echt water te zien, of stond er een huis voor?

  constructor(gl: THREE.WebGLRenderer, grond: THREE.Texture) {
    this.gl = gl; this.cam.matrixAutoUpdate = this.cam.matrixWorldAutoUpdate = false; this.cam.layers.set(LAAG);
    const d = document.createElement('canvas'); d.width = d.height = N; const c = d.getContext('2d', { willReadFrequently: true })!; c.drawImage(grond.image as CanvasImageSource, 0, 0, N, N); const b = c.getImageData(0, 0, N, N).data;
    for (let i = 0; i < N * N; i++) if (b[i * 4] > 20) this.water.push(KAART.x + ((i % N) + 0.5) * VAK, -(KAART.y + (Math.floor(i / N) + 0.5) * VAK));
    this.kaart = new Waterkaart(N, VAK, KAART.x, KAART.y, (x, y) => b[(y * N + x) * 4] > 20);
  }

  maat(b: number, h: number) { this.weg(); this.doel = new THREE.WebGLRenderTarget(Math.max(2, b >> 1), Math.max(2, h >> 1), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); }
  weg() { this.doel?.dispose(); this.doel = null; this.uniforms.uSpiegelAan.value = 0; }

  /** Of iets met deze omtrek en deze top in het water te zien kan zijn, gezien vanaf `oog`. */
  raakt(oog: THREE.Vector3, x0: number, z0: number, x1: number, z1: number, hoog: number) { return this.kaart.raakt(oog.x, oog.y - PEIL, oog.z, x0, z0, x1, z1, hoog - PEIL); }

  /** Hangt aan het water: telt of er ook maar één punt van te zien is. */
  let(m: THREE.Mesh) {
    const g = this.gl.getContext() as WebGL2RenderingContext; let loopt = false;
    m.onBeforeRender = () => { if (this.gevraagd && this.vraag && g.getQueryParameter(this.vraag, g.QUERY_RESULT_AVAILABLE)) { this.gezien = g.getQueryParameter(this.vraag, g.QUERY_RESULT) ? 12 : Math.max(0, this.gezien - 1); this.gevraagd = false; } if (this.gevraagd) return; this.vraag ??= g.createQuery(); if (this.vraag) { g.beginQuery(g.ANY_SAMPLES_PASSED_CONSERVATIVE, this.vraag); loopt = true; } };
    m.onAfterRender = () => { if (loopt) { g.endQuery(g.ANY_SAMPLES_PASSED_CONSERVATIVE); loopt = false; this.gevraagd = true; } };
  }

  /** Waar in beeld het water ligt, van 0 tot 1. Geeft `false` als er geen water in de buurt is. */
  private zoek(cam: THREE.PerspectiveCamera, r: THREE.Vector4) {
    r.set(9, 9, -9, -9); const p = cam.position, w = this.water, E = vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
    for (let i = 0; i < w.length; i += 2) {
      if (Math.hypot(w[i] - p.x, w[i + 1] - p.z) > VER) continue; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, achter = 0;
      for (let k = 0; k < 4; k++) { const x = w[i] + (k & 1 ? VAK : -VAK) * 0.55, z = w[i + 1] + (k & 2 ? VAK : -VAK) * 0.55, W = E[3] * x + E[7] * PEIL + E[11] * z + E[15]; if (W < 0.2) { achter++; continue; } const X = (E[0] * x + E[4] * PEIL + E[8] * z + E[12]) / W, Y = (E[1] * x + E[5] * PEIL + E[9] * z + E[13]) / W; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      if (achter === 4) continue; if (achter) { x0 = y0 = -1; x1 = y1 = 1; } if (x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
      r.set(Math.min(r.x, x0), Math.min(r.y, y0), Math.max(r.z, x1), Math.max(r.w, y1));
    }
    if (r.z < r.x) return false; r.multiplyScalar(0.5).addScalar(0.5); return true;
  }

  /** Tekent zo nodig het spiegelbeeld. `vooraf` en `na` zetten de camera voor de shaders om en terug. */
  teken(scene: THREE.Scene, cam: THREE.PerspectiveCamera, vooraf: (plek: THREE.Vector3) => void, na: () => void) {
    const u = this.uniforms, d = this.doel, R = u.uSpiegelR.value; u.uSpiegelAan.value = 0; if (!d || cam.position.y < PEIL + 0.1 || !this.zoek(cam, R) || !this.gezien) return;
    const m = cam.matrixWorld.elements, c = this.cam, P = c.projectionMatrix.copy(cam.projectionMatrix).elements, y = 2 * PEIL - m[13]; P[8] *= -1; // de assen gespiegeld in het water en links en rechts omgedraaid: zo blijft het een gewone camera
    c.matrixWorld.set(-m[0], m[4], m[8], m[12], m[1], -m[5], -m[9], y, -m[2], m[6], m[10], m[14], 0, 0, 0, 1); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.near = cam.near; c.far = cam.far; punt.set(m[12], y, m[14]); c.position.copy(punt);
    u.uSpiegelM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).premultiply(NUL_EEN);
    // wat onder water ligt hoort niet in de spiegel: laat het beeld precies bij het water beginnen
    vlak.setFromNormalAndCoplanarPoint(boven, q3.set(0, PEIL, 0)).applyMatrix4(c.matrixWorldInverse); knip.set(vlak.normal.x, vlak.normal.y, vlak.normal.z, vlak.constant);
    q.set((Math.sign(knip.x) + P[8]) / P[0], (Math.sign(knip.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); knip.multiplyScalar(2 / knip.dot(q)); P[2] = knip.x; P[6] = knip.y; P[10] = knip.z + 1 - 0.0005; P[14] = knip.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    // de spiegel is links-rechts omgedraaid; met wat ruimte eromheen voor de rimpels
    const x0 = Math.max(0, 1 - R.z - 0.05), x1 = Math.min(1, 1 - R.x + 0.05), y0 = Math.max(0, R.y - 0.08), y1 = Math.min(1, R.w + 0.05), px = 1 / d.width, py = 1 / d.height; R.set(x0 + px, y0 + py, x1 - px, y1 - py);
    d.scissor.set(Math.floor(x0 * d.width), Math.floor(y0 * d.height), Math.ceil((x1 - x0) * d.width), Math.ceil((y1 - y0) * d.height)); d.scissorTest = true;
    vooraf(punt); const oud = this.gl.getRenderTarget(); this.gl.setRenderTarget(d); this.gl.render(scene, c); this.gl.setRenderTarget(oud); na(); u.uSpiegel.value = d.texture; u.uSpiegelAan.value = 1;
  }
}
const q3 = new THREE.Vector3();
