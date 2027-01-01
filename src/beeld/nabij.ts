// De scherpe zonneschaduw om je heen, tot op het blad nauwkeurig. Een camera kijkt vanuit de zon en legt vast hoe ver alles ligt; wat daarachter zit, staat in de schaduw.
// Dat beeld is niet elke keer nieuw: pas na een paar meter vliegen, en dan in stukjes verdeeld over een paar beelden. Tot het af is blijft het vorige staan.
import * as THREE from 'three';

const MAAT = 2048, HALF = 48, HOOG = 40, VOORUIT = 20, PER_BEELD = 90000, WACHT = 1e9;
const op = new THREE.Vector3(), zij = new THREE.Vector3(), hart = new THREE.Vector3(), NUL_EEN = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export class Nabij {
  /** uNabijT: hoe ver de proefpunten uit elkaar liggen (x, y) en of er een kaart is (z). */
  readonly uniforms = { uNabij: { value: null as THREE.Texture | null }, uNabijM: { value: new THREE.Matrix4() }, uNabijT: { value: new THREE.Vector3(1.5 / MAAT, 1.5 / MAAT, 0) } };
  /** Vanaf waar de bomen gezien worden; hoort bij de kaart in de maak. */
  readonly oog = { value: new THREE.Vector3() };
  private readonly gl: THREE.WebGLRenderer; private readonly scene = new THREE.Scene(); private readonly cam = new THREE.OrthographicCamera(-HALF, HALF, 1, -1, 0, 1);
  private doelen: THREE.WebGLRenderTarget[]; private rij: THREE.Mesh[] = []; private bezig = false; private klaar = false;
  private readonly midden = new THREE.Vector3(WACHT, 0, 0); private readonly zon = new THREE.Vector3(); private readonly blik = new THREE.Frustum(); private readonly m = new THREE.Matrix4();
  private readonly steen = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2.2, polygonOffsetUnits: 4, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });

  constructor(gl: THREE.WebGLRenderer) {
    this.gl = gl; this.scene.matrixWorldAutoUpdate = false;
    this.doelen = [0, 1].map(() => { const d = new THREE.DepthTexture(MAAT, MAAT, THREE.UnsignedShortType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return new THREE.WebGLRenderTarget(MAAT, MAAT, { format: THREE.RedFormat, depthTexture: d, generateMipmaps: false }); });
  }

  /** Wat schaduw werpt. Zonder eigen materiaal is het een dichte vorm. */
  voeg(vormen: THREE.BufferGeometry[], m: THREE.Material = this.steen) { for (const v of vormen) { const x = new THREE.Mesh(v, m); x.frustumCulled = false; x.visible = false; x.matrixAutoUpdate = false; this.scene.add(x); } }

  /** Deze kaart is niet meer nodig. */
  weg() { for (const d of this.doelen) { d.depthTexture?.dispose(); d.dispose(); } }

  /** Alles is anders: begin bij het volgende beeld opnieuw, in één keer. */
  opnieuw() { this.klaar = this.bezig = false; }

  /** Elk beeld één keer. (vx, vz) is de kijkrichting over de grond. */
  stap(cam: THREE.Vector3, vx: number, vz: number, zon: THREE.Vector3) {
    this.uniforms.uNabijT.value.z = this.klaar ? THREE.MathUtils.smoothstep(75 - cam.y, 0, 25) : 0; if (cam.y > 75) return; // van hoog boven de stad is de grove schaduw genoeg
    hart.set(cam.x + vx * VOORUIT, 0, cam.z + vz * VOORUIT); const weg = Math.hypot(hart.x - this.midden.x, hart.z - this.midden.z), sprong = !this.klaar || weg > 42;
    if (sprong || (!this.bezig && (weg > 7 || this.zon.dot(zon) < 1 - 4e-7))) this.begin(cam, zon);
    if (!this.bezig) return;
    do this.deel(); while (sprong && this.rij.length);
    if (this.rij.length) return;
    this.doelen.reverse(); this.bezig = false; this.klaar = true; this.midden.copy(hart.set(this.cam.userData.x, 0, this.cam.userData.z)); const u = this.uniforms; u.uNabij.value = this.doelen[0].depthTexture; u.uNabijM.value.copy(this.m); u.uNabijT.value.z = 1;
  }

  private begin(oog: THREE.Vector3, zon: THREE.Vector3) {
    const c = this.cam, sin = zon.y, cos = Math.sqrt(1 - sin * sin), ver = Math.min((HOOG * cos) / sin, 300), laag = -HALF * sin - 1, hoog = HALF * sin + HOOG * cos, diep = (HALF + ver) * cos + HOOG * sin;
    c.userData.x = hart.x; c.userData.z = hart.z; this.zon.copy(zon); this.oog.value.copy(oog); this.bezig = true;
    zij.set(zon.z, 0, -zon.x).normalize(); op.crossVectors(zon, zij); // op hele punten zetten, anders gaan de randen kruipen als de kaart meeschuift
    for (const [as, punt] of [[zij, (HALF * 2) / MAAT], [op, (hoog - laag) / MAAT]] as const) { const v = hart.dot(as); hart.addScaledVector(as, Math.round(v / punt) * punt - v); }
    c.position.copy(hart).addScaledVector(zon, diep); c.up.copy(op); c.lookAt(hart); c.top = hoog; c.bottom = laag; c.far = diep + HALF * cos + 6; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.blik.setFromProjectionMatrix(this.m); this.m.premultiply(NUL_EEN);
    this.rij = (this.scene.children as THREE.Mesh[]).filter(x => (x.geometry as THREE.InstancedBufferGeometry).isInstancedBufferGeometry || !x.geometry.boundingSphere || this.blik.intersectsSphere(x.geometry.boundingSphere)); // de bol van de bomen gaat over één kruin, niet over waar ze staan
    const gl = this.gl, oud = gl.getRenderTarget(); gl.setRenderTarget(this.doelen[1]); gl.clear(true, true, false); gl.setRenderTarget(oud);
  }

  private deel() {
    const nu: THREE.Mesh[] = []; let som = 0; while (this.rij.length && som < PER_BEELD) { const x = this.rij.pop()!, g = x.geometry as THREE.InstancedBufferGeometry, n = Math.min(g.drawRange.count, g.index!.count) / 3; nu.push(x); som += g.isInstancedBufferGeometry ? n * g.instanceCount : n; x.visible = true; }
    const gl = this.gl, oud = gl.getRenderTarget(), auto = gl.autoClear; gl.autoClear = false; gl.setRenderTarget(this.doelen[1]); gl.render(this.scene, this.cam); gl.setRenderTarget(oud); gl.autoClear = auto; for (const x of nu) x.visible = false;
  }
}
