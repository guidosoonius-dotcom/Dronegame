// De sprong naar toen, één keer per bezoek voor de eerste vlucht. Hij ligt als eigen laag over de stad: eerst zie je alleen de Markt van nu, en als de golf naar buiten loopt de stad van toen. In 1450 gaat het stadhuis daarbij steen voor steen uit elkaar en komt de bouwplaats eronder vandaan; in 1670 blijft alles heel.
import * as THREE from 'three';
import { Bouwer } from '../../stad/bouwer';
import type { Podium, Voorspel } from '../../beeld/levend';
import { Nabij } from '../../beeld/nabij';
import { adem, warm } from '../../beeld/stapel';
import { beeldLos } from '../../beeld/zuinig';
import { beeldVan, pakUit } from '../../stad/halen';
import { zeg } from '../../taal';
import { DATUM, golf, JAAR, jaar, kijk, MIDDEN, naarStart, SCHOTEN, schotTijd, STENEN, TIJD, tussen } from '../spel/sprongpad';
import { stadhuisVanNu } from '../stad/stadhuis';
import { bouwplaats, stenen } from '../stad/stenen';
import vormUrl from './later/nu.txt?url';
import { FOTO } from './nufotos';
import { nuVormen } from './nuvormen';
import { sfeerOp, sfeerUniforms, sfeerVanNu, zetSfeer } from './sfeer';
import { deksel, nu, plaats as plaatsStof, steen, vonk } from './shaders/sprong';
import { Verte } from './verte';
import './sprong.css';

const LAAG = 5, HEDEN = 128, MERK = { stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilRef: HEDEN, stencilZPass: THREE.ReplaceStencilOp } as const;
const glad = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b);

export class Sprong implements Voorspel {
  tijd = 0; gereed = false; private voorbij = false; private plaats: THREE.Object3D | null = null; private readonly grens: THREE.Object3D[] = []; private readonly p: Podium; private readonly site: THREE.BufferGeometry | null; private readonly beelden: THREE.Object3D[] = []; private fotos: (THREE.Texture | null)[] = []; private cams: THREE.Matrix4[] = []; private schaduw: Nabij | null = null; private verte: Verte | null = null;
  private readonly rustig = matchMedia('(prefers-reduced-motion: reduce)').matches; private vlak: HTMLElement | null = null; private cijfer: HTMLElement | null = null;
  private readonly u: Record<string, THREE.IUniform>;

  /** `detail`: de losse onderdelen van toen, zolang de punten nog in het geheugen staan. */
  constructor(p: Podium, detail: THREE.BufferGeometry) {
    this.p = p; this.site = STENEN ? bouwplaats(detail) : null; const licht = sfeerUniforms(), toen = sfeerOp('goud', 0.08), dag = sfeerVanNu('goud', 0.2); zetSfeer(licht, dag, 'goud'); const maat = dag.belichting / toen.belichting; for (const k of ['uZonK', 'uHemel', 'uHemelZ', 'uHemelW', 'uHemelS', 'uLaag', 'uKaats'] as const) licht[k].value.multiplyScalar(maat);
    this.u = { ...p.u, ...licht, uA: { value: null }, uB: { value: null }, uDa: { value: null }, uDb: { value: null }, uMa: { value: new THREE.Matrix4() }, uMb: { value: new THREE.Matrix4() }, uDeel: { value: 0 }, uSterk: { value: maat }, uDag: { value: 0 }, uTijdgolf: { value: 0 }, uSteen: { value: 0 }, uSteenweg: { value: STENEN ? 1 : 0 }, uPlaats: { value: 0 }, uVonk: { value: 0 } };
  }
  private stof(s: { vertexShader: string; fragmentShader: string }, extra: THREE.ShaderMaterialParameters = {}) { return new THREE.ShaderMaterial({ ...s, uniforms: this.u, side: THREE.DoubleSide, ...MERK, ...extra }); }
  private leg<T extends THREE.Object3D>(o: T, volgorde: number) { o.layers.set(LAAG); o.visible = false; this.beelden.push(this.p.zet(o, volgorde)); return o; }

  async haal() {
    const platen = Promise.all(FOTO.map(beeldVan)); platen.catch(() => {}); const { pos, ix } = nuVormen(await pakUit(vormUrl), MIDDEN); await adem();
    const huizen = new THREE.BufferGeometry(); huizen.setAttribute('position', new THREE.BufferAttribute(pos, 3)); huizen.setIndex(new THREE.BufferAttribute(ix, 1));
    const vloer = new THREE.CircleGeometry(185, 64).rotateX(-Math.PI / 2).translate(MIDDEN.x, 0, -MIDDEN.y), koepel = new THREE.CylinderGeometry(180, 180, 20, 64, 1, true).translate(MIDDEN.x, 9, -MIDDEN.y), dak = new THREE.SphereGeometry(180, 64, 16, 0, Math.PI * 2, 0, Math.PI / 2).translate(MIDDEN.x, 18, -MIDDEN.y); await adem();
    if (this.site) await this.metStenen(this.site); const nuStof = this.stof(nu), hemel = this.stof(nu, { defines: { KOEPEL: 1 } });
    this.leg(new THREE.Mesh(huizen, nuStof), -58); this.leg(new THREE.Mesh(vloer, nuStof), -57); this.leg(new THREE.Mesh(koepel, hemel), -56); this.leg(new THREE.Mesh(dak, hemel), -55); /* van voor naar achter */
    // Dan de grens van de tijd. Het voorste vlak van nu beslist: is de golf daar geweest, dan is dat punt van toen, ook als er verderop nog iets van nu staat. Waar het heden nog is, komt de diepte helemaal vooraan te liggen; waar het voorbij is helemaal achteraan.
    const voorbij = (defines: Record<string, number>) => this.stof(nu, { defines: { VOORBIJ: 1, ...defines }, colorWrite: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, stencilRef: 0 }), nuWeg = voorbij({}), hemelWeg = voorbij({ KOEPEL: 1 }), vlak = (diep: string, stencilFunc: THREE.StencilFunc) => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.p.mat(deksel(diep), { side: THREE.DoubleSide, colorWrite: false, depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilFunc, stencilRef: HEDEN }));
    for (const [g, m] of [[huizen, nuWeg], [vloer, nuWeg], [koepel, hemelWeg], [dak, hemelWeg]] as const) this.grens.push(this.leg(new THREE.Mesh(g, m), -53)); this.grens.push(this.leg(vlak('-1.', THREE.EqualStencilFunc), -50), this.leg(vlak('1.', THREE.NotEqualStencilFunc), -49));
    const n = 900, v = new Float32Array(n * 4).map(() => Math.random()), vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); vg.setAttribute('aVonk', new THREE.BufferAttribute(v, 4)); this.leg(new THREE.Points(vg, this.stof(vonk, { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, stencilWrite: false })), 53);
    for (let i = 0; i < SCHOTEN.aantal; i++) { const c = new THREE.PerspectiveCamera(1, SCHOTEN.breed / SCHOTEN.hoog, 0.1, 400), q = kijk(schotTijd(i)); c.fov = (2 * Math.atan(Math.tan((SCHOTEN.hoek * Math.PI) / 360) / c.aspect) * 180) / Math.PI; c.position.copy(q.pos); c.lookAt(q.naar); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.cams.push(c.projectionMatrix.clone().multiply(c.matrixWorldInverse)); }
    this.verte = new Verte(this.p.gl, huizen); await warm(this.p, this.beelden as THREE.Mesh[]); this.fotos = FOTO.map(() => null); const echt = await platen; for (let i = 0; i < FOTO.length; i++) { const t = new THREE.Texture(echt[i]); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; if (this.voorbij) return; this.p.gl.initTexture(beeldLos(t)); this.fotos[i] = t; await adem(); }
    this.gereed = true;
  }
  /** Het stadhuis van nu in losse stenen, met zijn schaduw, en de bouwplaats die eronder vandaan komt. */
  private async metStenen(site: THREE.BufferGeometry) {
    const { bouwStadhuis } = await stadhuisVanNu(), a = new Bouwer(), b = new Bouwer(); bouwStadhuis(a, b, new Bouwer()); await adem(); const [s1, s2] = [stenen(a.bouw()), stenen(b.bouw())]; await adem();
    const S = (this.schaduw = new Nabij(this.p.gl)), vast = (g: THREE.BufferGeometry) => { const q = new THREE.BufferGeometry().setAttribute('position', g.attributes.position); return q.setIndex(Array.from({ length: g.userData.gevel as number }, (_, i) => i)); }; S.voeg([vast(s1)]); S.stap(new THREE.Vector3(MIDDEN.x, 0, -MIDDEN.y), 0, 0, this.u.uZon.value as THREE.Vector3); Object.assign(this.u, { uNabij: S.uniforms.uNabij, uNabijM: S.uniforms.uNabijM, uNabijT: S.uniforms.uNabijT }); S.uniforms.uNabijT.value.z = 1;
    const steenStof = this.stof(steen), plaats = new THREE.Mesh(site, this.p.mat(plaatsStof, { side: THREE.DoubleSide, ...MERK, uniforms: { ...this.p.u, uPlaats: this.u.uPlaats } }));
    for (const g of [s1, s2]) this.leg(new THREE.Mesh(g, steenStof), -60); this.plaats = this.leg(plaats, -59);
  }

  begin(pos: THREE.Vector3, yaw: number) {
    naarStart(pos, yaw); this.tijd = 0; for (const b of this.beelden) b.visible = true; this.p.cam.layers.set(LAAG);
    const v = (this.vlak = document.createElement('div')); v.id = 'sprong'; v.innerHTML = `<div><b></b><span></span></div><button type="button">${zeg('Overslaan', 'Skip')}</button>`; this.cijfer = v.querySelector('b'); v.querySelector('button')!.addEventListener('click', () => { this.tijd = TIJD.eind; }); document.getElementById('spel')?.append(v);
  }
  stap(dt: number) {
    const t = (this.tijd += dt), u = this.u, S = TIJD; if (t >= (this.rustig ? S.weg + 1.4 : S.eind)) { this.klaar(); return null; }
    const plek = this.rustig ? Math.min(t, 0) + 5.6 : t, [i, deel] = tussen(plek); u.uA.value = this.fotos[i]; u.uB.value = this.fotos[i + 1]; u.uMa.value.copy(this.cams[i]); u.uMb.value.copy(this.cams[i + 1]); u.uDeel.value = deel; u.uDa.value = this.verte!.kaart(i, i + 1, this.cams); u.uDb.value = this.verte!.kaart(i + 1, i, this.cams);
    u.uSteen.value = THREE.MathUtils.clamp((t - S.stenen) / (S.stenenAf - S.stenen), 0, 1); if (STENEN) u.uSteenweg.value = 1 - glad(0.25, 0.85, u.uSteen.value); u.uPlaats.value = glad(0.3, 0.78, u.uSteen.value); u.uVonk.value = glad(S.stenen, S.stenen + 1.2, t) * (1 - glad(S.golfAf - 1, S.golfAf + 0.6, t)); u.uTijdgolf.value = golf(t);
    u.uDag.value = this.rustig ? 0 : glad(S.stenen, S.stenen + 1, t) * (0.5 - 0.5 * Math.cos((t - S.stenen) * 4.4)) * 0.72; // nog geen anderhalve nacht per seconde: rustig genoeg voor wie slecht tegen flitsen kan
    if (this.plaats) this.plaats.visible = u.uPlaats.value > 0 && u.uTijdgolf.value < 46; for (const g of this.grens) g.visible = t > S.golf && t < S.golfAf + 0.5; if (t > S.golf) this.p.cam.layers.enable(0); if (t > S.golfAf + 0.5 && this.beelden[0].visible) for (const b of this.beelden) b.visible = false;
    if (!this.rustig) for (let j = 0; j < i - 1; j++) { this.fotos[j]?.dispose(); this.fotos[j] = null; }
    const j = jaar(t, new Date().getFullYear()), c = this.cijfer!; if (c.textContent !== String(j)) c.textContent = String(j); const v = this.vlak!; if (j === JAAR && !v.classList.contains('er')) { v.classList.add('er'); v.querySelector('span')!.textContent = zeg(...DATUM); } v.classList.toggle('weg', t > S.weg + 2);
    return kijk(plek);
  }
  /** Alles van nu mag weg: de vlucht begint, en dit komt niet terug. */
  private klaar() {
    this.voorbij = true; this.gereed = false; this.p.cam.layers.set(0); this.vlak?.remove(); for (const t of this.fotos) t?.dispose(); this.fotos = []; this.schaduw?.weg(); this.verte?.weg(); const stoffen = new Set<THREE.Material>();
    for (const b of this.beelden as THREE.Mesh[]) { this.p.wereld.remove(b); b.geometry.dispose(); stoffen.add(b.material as THREE.Material); } for (const s of stoffen) s.dispose(); this.beelden.length = 0;
  }
  get klaarMee() { return this.voorbij; }
}
