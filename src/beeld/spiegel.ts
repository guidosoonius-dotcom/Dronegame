// De gracht als spiegel. De stad wordt nog een keer getekend, maar dan gezien van onder het water: precies wat er in een glad wateroppervlak te zien is.
// Dat gebeurt alleen voor water dat je echt ziet. Het water is verdeeld in tegels, en de grafische chip telt elk beeld of er van een tegel ook maar één punt zichtbaar is, of dat er een huis of een kademuur voor staat.
import * as THREE from 'three';
import { KAART } from './shaders/gedeeld';
import { Waterkaart } from './waterkaart';

export let PEIL = -1.1; // zo hoog staat het water
let onder = 0;
/** Voor een stad met eb en vloed: het peil van het water waar je nu bij vliegt. `diep`: zo ver onder het water loopt het spiegelbeeld door, zodat een rimpel langs een muur of deur niet de lucht erachter laat zien. */
export const zetPeil = (p: number, diep = 0) => { PEIL = p; onder = diep; };
/** Alles op deze laag is in het water te zien. */
export const LAAG = 1;
const N = Math.round(KAART.maat / 8), VAK = KAART.maat / N, TEGEL = 3, VER = 150, NUL_EEN = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
const vlak = new THREE.Plane(), knip = new THREE.Vector4(), q = new THREE.Vector4(), q3 = new THREE.Vector3(), boven = new THREE.Vector3(0, 1, 0), punt = new THREE.Vector3(), vp = new THREE.Matrix4(), uitsnede = new THREE.Matrix4();

/** Een paar vakken water bij elkaar. `vakken`: de middens (x, z). `gezien`: zoveel beelden lang geldt hij nog als zichtbaar. */
interface Tegel { nr: number; vakken: number[]; proef: THREE.Mesh; vraag: WebGLQuery | null; open: boolean; gezien: number; in: boolean }
/** Een rechthoek in beeld, van -1 tot 1: links, onder, rechts, boven. */
type Rand = [number, number, number, number];

/** Rekt `r` op tot het vierkant om (x, z) erin past, voor zover dat voor de camera ligt. */
function omlijst(E: ArrayLike<number>, x: number, z: number, half: number, r: Rand) {
  let ax = 0, ay = 0, aw = 0; const doe = (u: number, v: number, w: number) => { u /= w; v /= w; if (u < r[0]) r[0] = u; if (u > r[2]) r[2] = u; if (v < r[1]) r[1] = v; if (v > r[3]) r[3] = v; };
  for (let k = 0; k <= 4; k++) { const px = x + (k === 1 || k === 2 ? half : -half), pz = z + (k === 2 || k === 3 ? half : -half), W = E[3] * px + E[7] * PEIL + E[11] * pz + E[15] - 0.1, X = E[0] * px + E[4] * PEIL + E[8] * pz + E[12], Y = E[1] * px + E[5] * PEIL + E[9] * pz + E[13]; if (k && W > 0 !== aw > 0) { const t = aw / (aw - W); doe(ax + (X - ax) * t, ay + (Y - ay) * t, 0.1); } if (W > 0) doe(X, Y, W + 0.1); ax = X; ay = Y; aw = W; }
}

export class Spiegel {
  /** uSpiegelR: het stuk van de spiegel dat getekend is (links, onder, rechts, boven). */
  readonly uniforms = { uSpiegel: { value: null as THREE.Texture | null }, uSpiegelM: { value: new THREE.Matrix4() }, uSpiegelR: { value: new THREE.Vector4() }, uSpiegelAan: { value: 0 } };
  readonly cam = new THREE.PerspectiveCamera(); private readonly gl: THREE.WebGLRenderer; private doel: THREE.WebGLRenderTarget | null = null; private readonly tegels: Tegel[] = []; private readonly tegelVan = new Int16Array(N * N).fill(-1);
  private readonly kaart: Waterkaart; private stand = ''; private iets = false;

  constructor(gl: THREE.WebGLRenderer, grond: THREE.Texture) {
    this.gl = gl; this.cam.matrixAutoUpdate = this.cam.matrixWorldAutoUpdate = false; this.cam.layers.set(LAAG);
    const d = document.createElement('canvas'); d.width = d.height = N; const c = d.getContext('2d', { willReadFrequently: true })!; c.drawImage(grond.image as CanvasImageSource, 0, 0, N, N); const b = c.getImageData(0, 0, N, N).data, vorm = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), stof = new THREE.ShaderMaterial({ colorWrite: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }' }), bij = new Map<number, number>();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (b[(j * N + i) * 4] <= 20) continue; const k = Math.floor(j / TEGEL) * N + Math.floor(i / TEGEL); let nr = bij.get(k); if (nr === undefined) { bij.set(k, (nr = this.tegels.length)); this.tegels.push({ nr, vakken: [], proef: new THREE.Mesh(vorm, stof), vraag: null, open: false, gezien: 0, in: false }); } this.tegels[nr].vakken.push(KAART.x + (i + 0.5) * VAK, -(KAART.y + (j + 0.5) * VAK)); this.tegelVan[j * N + i] = nr; }
    for (const t of this.tegels) { const x = t.vakken.filter((_, i) => !(i % 2)), z = t.vakken.filter((_, i) => i % 2), x0 = Math.min(...x) - VAK * 0.55, x1 = Math.max(...x) + VAK * 0.55, z0 = Math.min(...z) - VAK * 0.55, z1 = Math.max(...z) + VAK * 0.55, m = t.proef; m.scale.set(x1 - x0, 1, z1 - z0); m.position.set((x0 + x1) / 2, PEIL + 0.02, (z0 + z1) / 2); m.visible = false; this.tel(t); }
    this.kaart = new Waterkaart(N, VAK, KAART.x, KAART.y, () => false);
  }

  /** Onzichtbare vlakken op het water, te tekenen na de grond en vóór het water: daaraan wordt geteld. */
  get proeven() { return this.tegels.map(t => t.proef); }
  private tel(t: Tegel) {
    const g = this.gl.getContext() as WebGL2RenderingContext; let loopt = false;
    t.proef.onBeforeRender = () => { if (t.open && t.vraag && g.getQueryParameter(t.vraag, g.QUERY_RESULT_AVAILABLE)) { t.gezien = g.getQueryParameter(t.vraag, g.QUERY_RESULT) ? 12 : Math.max(0, t.gezien - 1); t.open = false; } if (t.open) return; t.vraag ??= g.createQuery(); if (t.vraag) { g.beginQuery(g.ANY_SAMPLES_PASSED_CONSERVATIVE, t.vraag); loopt = true; } };
    t.proef.onAfterRender = () => { if (loopt) { g.endQuery(g.ANY_SAMPLES_PASSED_CONSERVATIVE); loopt = false; t.open = true; } };
  }

  maat(b: number, h: number) { this.weg(); this.doel = new THREE.WebGLRenderTarget(Math.max(2, b >> 1), Math.max(2, h >> 1), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); }
  weg() { this.doel?.dispose(); this.doel = null; this.uniforms.uSpiegelAan.value = 0; for (const t of this.tegels) { t.proef.visible = t.in = false; t.gezien = 0; } }

  /** Of iets met deze omtrek en deze top te zien kan zijn in water dat in beeld is, gezien vanaf `oog`. */
  raakt(oog: THREE.Vector3, x0: number, z0: number, x1: number, z1: number, hoog: number) { return this.iets && this.kaart.raakt(oog.x, oog.y - PEIL, oog.z, x0, z0, x1, z1, hoog - PEIL); }

  /** Zoekt uit welk water in beeld is en waar het ligt. Doe dit elk beeld eerst: `raakt` rekent ermee. */
  zoek(cam: THREE.PerspectiveCamera, dicht = false) {
    this.iets = false; if (!this.doel || dicht || cam.position.y < PEIL + 0.1) return; cam.updateMatrixWorld(); const p = cam.position, E = vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, r: Rand = [9, 9, -9, -9], binnen = (r: Rand) => r[2] > -1 && r[0] < 1 && r[3] > -1 && r[1] < 1; let stand = '';
    for (const t of this.tegels) {
      const m = t.proef, half = Math.max(m.scale.x, m.scale.z) / 2, h: Rand = [9, 9, -9, -9]; let in_ = Math.hypot(m.position.x - p.x, m.position.z - p.z) < VER + half; if (in_) { omlijst(E, m.position.x, m.position.z, half, h); in_ = binnen(h); }
      if (in_ && !t.in) t.gezien = Math.max(t.gezien, 6); else if (!in_) t.gezien = 0; t.in = m.visible = in_; if (!t.gezien) continue; // wat net in beeld komt telt mee tot de chip het tegendeel meldt
      let telt = false; for (let i = 0; i < t.vakken.length; i += 2) { const v: Rand = [9, 9, -9, -9]; omlijst(E, t.vakken[i], t.vakken[i + 1], VAK * 0.55, v); if (!binnen(v)) continue; telt = true; r[0] = Math.min(r[0], v[0]); r[1] = Math.min(r[1], v[1]); r[2] = Math.max(r[2], v[2]); r[3] = Math.max(r[3], v[3]); } if (telt) stand += t.nr + ' ';
    }
    if (stand !== this.stand) { this.stand = stand; const mee = new Set(stand.split(' ').filter(Boolean).map(Number)); this.kaart.hertel((x, y) => mee.has(this.tegelVan[y * N + x])); }
    if (!stand) return; this.iets = true; this.uniforms.uSpiegelR.value.set(...r).clampScalar(-1, 1).multiplyScalar(0.5).addScalar(0.5);
  }

  /** Tekent zo nodig het spiegelbeeld. `vooraf` en `na` zetten de camera voor de shaders om en terug. */
  teken(scene: THREE.Scene, cam: THREE.PerspectiveCamera, vooraf: (plek: THREE.Vector3) => void, na: () => void) {
    const u = this.uniforms, d = this.doel, R = u.uSpiegelR.value; u.uSpiegelAan.value = 0; if (!d || !this.iets) return;
    const m = cam.matrixWorld.elements, c = this.cam, P = c.projectionMatrix.copy(cam.projectionMatrix).elements, y = 2 * PEIL - m[13]; P[8] *= -1; // de assen gespiegeld in het water en links en rechts omgedraaid: zo blijft het een gewone camera
    c.matrixWorld.set(-m[0], m[4], m[8], m[12], m[1], -m[5], -m[9], y, -m[2], m[6], m[10], m[14], 0, 0, 0, 1); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.near = cam.near; c.far = cam.far; punt.set(m[12], y, m[14]); c.position.copy(punt);
    u.uSpiegelM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).premultiply(NUL_EEN);
    // wat onder water ligt hoort niet in de spiegel: laat het beeld precies bij het water beginnen
    vlak.setFromNormalAndCoplanarPoint(boven, q3.set(0, PEIL - onder, 0)).applyMatrix4(c.matrixWorldInverse); knip.set(vlak.normal.x, vlak.normal.y, vlak.normal.z, vlak.constant);
    q.set((Math.sign(knip.x) + P[8]) / P[0], (Math.sign(knip.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); knip.multiplyScalar(2 / knip.dot(q)); P[2] = knip.x; P[6] = knip.y; P[10] = knip.z + 1 - 0.0005; P[14] = knip.w;
    // de spiegel is links-rechts omgedraaid; met wat ruimte eromheen voor de rimpels. Alleen dat stuk wordt getekend, en wat erbuiten valt gaat niet eens naar de chip
    const x0 = Math.max(0, 1 - R.z - 0.05), x1 = Math.min(1, 1 - R.x + 0.05), y0 = Math.max(0, R.y - 0.08), y1 = Math.min(1, R.w + 0.05), px = 1 / d.width, py = 1 / d.height; R.set(x0 + px, y0 + py, x1 - px, y1 - py);
    const l = Math.floor(x0 * d.width), o = Math.floor(y0 * d.height), b = Math.min(d.width - l, Math.ceil((x1 - x0) * d.width) + 1), h = Math.min(d.height - o, Math.ceil((y1 - y0) * d.height) + 1), sx = d.width / b, sy = d.height / h; d.viewport.set(l, o, b, h); d.scissor.set(l, o, b, h); d.scissorTest = true;
    c.projectionMatrix.premultiply(uitsnede.set(sx, 0, 0, sx * (1 - (2 * l) / d.width) - 1, 0, sy, 0, sy * (1 - (2 * o) / d.height) - 1, 0, 0, 1, 0, 0, 0, 0, 1)); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    vooraf(punt); const oud = this.gl.getRenderTarget(); this.gl.setRenderTarget(d); this.gl.render(scene, c); this.gl.setRenderTarget(oud); na(); u.uSpiegel.value = d.texture; u.uSpiegelAan.value = 1;
  }
}
