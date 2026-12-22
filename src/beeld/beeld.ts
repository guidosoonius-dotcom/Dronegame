import * as THREE from 'three';
import { loop, type Groep } from '../stad/aankleding';
import type { Geladen } from '../stad/laden';
import { knip } from '../stad/tegels';
import { tuning } from '../tuning';
import { Bomen } from './bomen';
import { Kaartlaag } from './kaartlaag';
import { Nabewerking } from './nabewerking';
import { sfeerOp, sfeerUniforms, zetSfeer, type Stijl } from './sfeer';
import { lichtje, vlok, vogel } from './shaders/deeltjes';
import { KAART } from './shaders/gedeeld';
import { gebouw } from './shaders/gebouw';
import { boom, boomVormVertex } from './shaders/groen';
import { model, plak } from './shaders/model';
import { grond, lucht, water, wolken } from './shaders/omgeving';
import { Vlakvuller } from './vlakvuller';

/** Alles wat de camera nodig heeft om één beeld te tekenen. */
export interface Oog { pos: THREE.Vector3; yaw: number; rol: number; klim: number; vaart: number; schok: number }
export interface Comfort { horizonVast: boolean; kleineHoek: boolean; geenSchok: boolean; rustigeRand: boolean }
interface Shader { vertexShader: string; fragmentShader: string }

const G = Math.PI / 180, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export class Beeld {
  readonly gl: THREE.WebGLRenderer;
  readonly cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.12, 1500);
  readonly wereld = new THREE.Scene();
  private readonly slinger = new THREE.BufferGeometry();
  private readonly slingerBeeld: THREE.Points;
  private readonly bomen: Bomen;
  private lopers: { g: Groep; plek: THREE.InstancedBufferAttribute } | null = null;
  private readonly laag: Kaartlaag;
  private readonly na: Nabewerking;
  private readonly u;
  private hoek = 100;
  private px = 1;
  private mooi = true;
  private stijl: Stijl = 'goud';
  private avond = 0;
  private opKaart = -9;
  private maten = { breed: 0, hoog: 0 };
  private telling = { oproepen: 0, driehoeken: 0 };

  constructor(doek: HTMLCanvasElement, g: Geladen, lichtjes: THREE.Vector3[]) {
    this.gl = new THREE.WebGLRenderer({ canvas: doek, antialias: false, stencil: true, powerPreference: 'high-performance' });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; // de shaders rekenen zelf naar schermkleur
    this.gl.info.autoReset = false;
    const vul = new Vlakvuller(this.gl), vak = (v: unknown) => ({ value: v as never });
    this.u = {
      ...sfeerUniforms(), uVolume: vak(g.volume), uGrond: vak(g.grond), uSchaduw: vak(null), uKaart: vak(null), uWolken: vak(null),
      uCam: { value: new THREE.Vector3() }, uTijd: { value: 0 }, uPx: { value: 1000 }, uDirect: { value: 0 },
    };
    this.laag = new Kaartlaag(this.gl, vul, 2048);
    this.na = new Nabewerking(this.gl, vul, this.u);
    this.bomen = new Bomen(g.bomen);

    const steen = this.mat(gebouw, { side: THREE.DoubleSide });
    for (const t of [...knip(g.stad.beeld), ...knip(g.stad.muren)]) this.wereld.add(new THREE.Mesh(t, steen));
    const detail = this.mat(model, { side: THREE.DoubleSide });
    for (const t of knip(g.stad.detail)) this.wereld.add(new THREE.Mesh(t, detail));
    this.groepen(g.stad.groepen);
    this.laag.teken([g.stad.beeld, ...g.stad.schaduw], this.bomen.alle, boomVormVertex);
    this.u.uKaart.value = this.laag.kaart.texture as never;

    const groen = this.mat(boom, { side: THREE.DoubleSide });
    for (const b of this.bomen.lagen) this.zet(new THREE.Mesh(b, groen), 1);
    const vlak = (s: Shader, y: number, maat: number) => this.zet(new THREE.Mesh(new THREE.PlaneGeometry(maat, maat, 24, 24).rotateX(-Math.PI / 2), this.mat(s)), 2).position.set(KAART.x + KAART.maat / 2, y, -(KAART.y + KAART.maat / 2));
    vlak(grond, 0, 1900); vlak(water, -1.1, KAART.maat);
    this.zet(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), this.mat(lucht, { side: THREE.BackSide, depthWrite: false })), 5);

    const zwerm = new THREE.InstancedBufferGeometry(), nVogel = 70;
    zwerm.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.5, 0, 0, -0.4, 0.9, 0, -0.1, 0, 0, 0.5, -0.9, 0, -0.1, 0, 0, -0.4], 3));
    zwerm.setAttribute('aVogel', new THREE.InstancedBufferAttribute(Float32Array.from({ length: nVogel * 4 }, (_, i) => (i % 4 === 3 ? 0 : Math.random())), 4)); zwerm.instanceCount = nVogel;
    this.zet(new THREE.Mesh(zwerm, this.mat(vogel, { side: THREE.DoubleSide })), 1);

    const vlokken = new THREE.BufferGeometry(), n = 1400;
    vlokken.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    vlokken.setAttribute('aV', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, Math.random), 3));
    this.zet(new THREE.Points(vlokken, this.mat(vlok, this.door)), 7);

    this.slinger.setAttribute('position', new THREE.Float32BufferAttribute(lichtjes.flatMap(p => p.toArray()), 3));
    this.slinger.setAttribute('aStaat', new THREE.Float32BufferAttribute(lichtjes.flatMap(() => [1, 0]), 2));
    this.slingerBeeld = this.zet(new THREE.Points(this.slinger, this.mat(lichtje, this.door)), 6);

    this.zetSfeer('goud', 0);
    const wolk = new THREE.WebGLRenderTarget(2048, 512, { depthBuffer: false, wrapS: THREE.RepeatWrapping, generateMipmaps: false, minFilter: THREE.LinearFilter });
    const wm = vul.materiaal(wolken, { uZon: this.u.uZon }); vul.teken(wm, wolk); wm.dispose(); this.u.uWolken.value = wolk.texture as never;
  }

  /** Mensen, lantaarns en fietsen: elk soort is één tekenopdracht, plus één voor hun lange schaduwen op straat. */
  private groepen(lijst: Groep[]) {
    const m = this.mat(model, { side: THREE.DoubleSide, defines: { INSTANTIE: 1 } });
    const s = this.mat(plak, { side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp });
    lijst.forEach((g, i) => {
      const v = new THREE.InstancedBufferGeometry(); for (const n in g.vorm.attributes) v.setAttribute(n, g.vorm.attributes[n]);
      const plek = new THREE.InstancedBufferAttribute(g.plek, 4); v.setAttribute('aPlek', plek); v.setAttribute('aTint', new THREE.InstancedBufferAttribute(g.tint, 4)); v.instanceCount = g.plek.length / 4;
      if (g.loopt) { plek.setUsage(THREE.DynamicDrawUsage); this.lopers = { g, plek }; }
      this.zet(new THREE.Mesh(v, m), 1); if (i !== 3) this.zet(new THREE.Mesh(v, s), 3); // sloepen liggen in het water
    });
  }

  // doorzichtige dingen laten de afstand in de alfa met rust
  private get door(): THREE.ShaderMaterialParameters { return { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; }
  mat(s: Shader, extra: THREE.ShaderMaterialParameters = {}) { return new THREE.ShaderMaterial({ ...s, uniforms: this.u, ...extra }); }
  zet<T extends THREE.Object3D>(o: T, volgorde = 0) { o.frustumCulled = false; o.renderOrder = volgorde; this.wereld.add(o); return o; }

  /** Stijl en tijdstip. De zon zakt vloeiend; de schaduw volgt in kleine stappen. */
  zetSfeer(stijl: Stijl, avond: number) {
    const anders = stijl !== this.stijl || this.opKaart < -1;
    this.stijl = stijl; this.avond = avond; zetSfeer(this.u, sfeerOp(stijl, avond), stijl);
    if (anders || Math.abs(avond - this.opKaart) > 0.12) { this.laag.zetZon(this.u.uZon.value, true); this.opKaart = avond; }
    this.u.uSchaduw.value = this.laag.schaduw as never;
  }

  zetLichtjes(aan: boolean[], zichtbaar: boolean) {
    this.slingerBeeld.visible = zichtbaar;
    const s = this.slinger.attributes.aStaat as THREE.BufferAttribute, laatst = aan.lastIndexOf(false);
    aan.forEach((a, i) => s.setXY(i, a ? 1 : 0, a && i === laatst + 1 ? 1 : 0));
    s.needsUpdate = true;
  }

  maat(breed: number, hoog: number, px: number, mooi = true) {
    if (!breed || !hoog) return;
    this.px = px; this.mooi = mooi; this.maten = { breed: Math.round(breed * px), hoog: Math.round(hoog * px) };
    this.gl.setPixelRatio(px); this.gl.setSize(breed, hoog, false);
    if (mooi) this.na.maat(this.maten.breed, this.maten.hoog, 4); else this.na.weg();
    this.cam.aspect = breed / hoog; this.u.uPx.value = hoog * px;
  }

  teken(oog: Oog, tijd: number, dt: number, c: Comfort) {
    const K = tuning.camera, cam = this.cam;
    const snel = klem((oog.vaart - tuning.vlucht.kruis) / (tuning.vlucht.top - tuning.vlucht.kruis), 0, 1);
    const doel = c.kleineHoek ? K.hoekRustig : K.hoek + (K.hoekSnel - K.hoek) * snel;
    this.hoek += (doel - this.hoek) * (1 - Math.exp(-4 * dt));
    cam.fov = klem((2 * Math.atan(Math.tan((this.hoek * G) / 2) / Math.max(cam.aspect, 1.15))) / G, 40, 88);
    cam.updateProjectionMatrix();
    cam.position.copy(oog.pos);
    if (oog.schok > 0 && !c.geenSchok) cam.position.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(oog.schok * 0.12));
    // Helt het toestel rechtsom, dan draait de camera mee en blijft de horizon in de kamer waterpas.
    cam.rotation.set(oog.klim * K.neus - 0.06, oog.yaw, c.horizonVast ? 0 : -oog.rol, 'YXZ');
    cam.updateMatrixWorld();
    this.schets(tijd, c.kleineHoek ? 0 : snel);
  }

  /** Tekent wat de camera nu ziet. */
  schets(tijd: number, snel = 0, uit: THREE.WebGLRenderTarget | null = null) {
    this.gl.info.reset();
    this.u.uCam.value.copy(this.cam.position); this.u.uTijd.value = tijd;
    this.bomen.volg(this.cam.position);
    if (this.lopers) { loop(this.lopers.g, tijd); this.lopers.plek.needsUpdate = true; }
    if (Math.abs(this.avond - this.opKaart) > 0.004 && this.laag.zetZon(this.u.uZon.value)) this.opKaart = this.avond;
    this.laag.stap(); this.u.uSchaduw.value = this.laag.schaduw as never;
    this.u.uDirect.value = this.mooi ? 0 : 1;
    if (this.mooi) { this.na.u.uSnel.value = snel; this.na.teken(this.wereld, this.cam, this.laag.schaduw, uit); }
    else this.gl.render(this.wereld, this.cam);
    this.telling = { oproepen: this.gl.info.render.calls, driehoeken: this.gl.info.render.triangles };
  }

  get cijfers() { return { ...this.telling, px: this.px, mooi: this.mooi }; }
}
