import * as THREE from 'three';
import type { Geladen } from '../stad/laden';
import { tuning } from '../tuning';
import { boom, gebouw, grond, KAART, lichtje, lucht, sneeuw, water } from './shaders';

/** Alles wat de camera nodig heeft om één beeld te tekenen. */
export interface Oog { pos: THREE.Vector3; yaw: number; rol: number; klim: number; vaart: number; schok: number }
export interface Comfort { horizonVast: boolean; kleineHoek: boolean; geenSchok: boolean; rustigeRand: boolean }

const G = Math.PI / 180, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export class Beeld {
  readonly gl: THREE.WebGLRenderer;
  readonly cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.12, 1400);
  private readonly wereld = new THREE.Scene();
  private readonly slinger = new THREE.BufferGeometry();
  private readonly slingerBeeld: THREE.Points;
  private readonly u;
  private hoek = 100;
  private maatPx = 1;

  constructor(doek: HTMLCanvasElement, g: Geladen, lichtjes: THREE.Vector3[]) {
    this.gl = new THREE.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; // de shaders rekenen zelf naar schermkleur
    const az = 238 * G, el = 17 * G; // zonnestand waarmee de lichtkaart is gebakken
    this.u = {
      uLicht: { value: g.licht }, uGrond: { value: g.grond }, uCam: { value: new THREE.Vector3() }, uTijd: { value: 0 }, uPx: { value: 1000 },
      uZon: { value: new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)) },
    };
    const mat = (s: { vertexShader: string; fragmentShader: string }, extra: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ ...s, uniforms: this.u, ...extra });
    const zet = <T extends THREE.Object3D>(o: T, volgorde = 0) => { o.frustumCulled = false; o.renderOrder = volgorde; this.wereld.add(o); return o; };

    zet(new THREE.Mesh(g.stad.beeld, mat(gebouw, { side: THREE.DoubleSide })));
    zet(new THREE.Mesh(maakBomen(g.bomen), mat(boom, { side: THREE.DoubleSide })), 1);
    const vlak = (m: THREE.Material, y: number, maat: number) => zet(new THREE.Mesh(new THREE.PlaneGeometry(maat, maat, 24, 24).rotateX(-Math.PI / 2), m), 2).position.set(KAART.x + KAART.maat / 2, y, -(KAART.y + KAART.maat / 2));
    vlak(mat(grond), 0, 1700); vlak(mat(water), -1.1, KAART.maat);
    zet(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat(lucht, { side: THREE.BackSide, depthWrite: false })), 5);

    const vlokken = new THREE.BufferGeometry(), n = 1400;
    vlokken.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    vlokken.setAttribute('aV', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, Math.random), 3));
    zet(new THREE.Points(vlokken, mat(sneeuw, { transparent: true, depthWrite: false })), 7);

    this.slinger.setAttribute('position', new THREE.Float32BufferAttribute(lichtjes.flatMap(p => p.toArray()), 3));
    this.slinger.setAttribute('aStaat', new THREE.Float32BufferAttribute(lichtjes.flatMap(() => [1, 0]), 2));
    this.slingerBeeld = zet(new THREE.Points(this.slinger, mat(lichtje, { transparent: true, depthWrite: false })), 6);
  }

  zetLichtjes(aan: boolean[], zichtbaar: boolean) {
    this.slingerBeeld.visible = zichtbaar;
    const s = this.slinger.attributes.aStaat as THREE.BufferAttribute, laatst = aan.lastIndexOf(false);
    aan.forEach((a, i) => s.setXY(i, a ? 1 : 0, a && i === laatst + 1 ? 1 : 0));
    s.needsUpdate = true;
  }

  maat(breed: number, hoog: number, px: number) {
    if (!breed || !hoog) return;
    this.maatPx = px;
    this.gl.setPixelRatio(px); this.gl.setSize(breed, hoog, false);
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
    this.u.uCam.value.copy(cam.position); this.u.uTijd.value = tijd;
    this.gl.render(this.wereld, cam);
  }

  get cijfers() { const r = this.gl.info.render; return { oproepen: r.calls, driehoeken: r.triangles, px: this.maatPx }; }
}

function maakBomen(a: Int16Array): THREE.InstancedBufferGeometry {
  const n = a.length / 3, kruin = new THREE.IcosahedronGeometry(1, 1), stam = new THREE.CylinderGeometry(0.7, 1, 1, 5, 1, true).translate(0, 0.5, 0).toNonIndexed();
  const k = kruin.attributes.position.array, s = stam.attributes.position.array, g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...k, ...s], 3));
  g.setAttribute('aKruin', new THREE.Float32BufferAttribute([...Array(k.length / 3).fill(1), ...Array(s.length / 3).fill(0)], 1));
  g.setAttribute('aBoom', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 === 3 ? 0 : a[Math.floor(i / 4) * 3 + (i % 4)] / 40)), 4));
  g.instanceCount = n;
  return g;
}
