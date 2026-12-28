// De Sint-Janskerk van binnen. Ze wordt pas gemaakt als het menu er al staat, en alleen getekend als je binnen bent of er dichtbij genoeg voor staat om door een open deur te kijken. Zit je binnen en is er geen open deur in beeld, dan blijft de hele stad buiten weg: dat scheelt de telefoon het meeste werk.
import * as THREE from 'three';
import { beeldVan, pakUit } from '../stad/halen';
import { DRAAI, KOOR, LAGEN, POORT, STAND, TOREN, WIJD, kaart, terug, waar } from '../stad/sintjan';
import { bouwInboedel, bouwKerst } from '../stad/sintjaninboedel';
import { bouwRuimte, Glaswerk } from '../stad/sintjanwerk';
import { STAP, Zaalbouwer } from '../stad/zaalbouwer';
import type { Podium } from './levend';
import { LAAG, overal } from './overal';
import glazenUrl from './later/glazen.webp?url';
import goudUrl from './later/kerk-goud.txt?url';
import winterUrl from './later/kerk-winter.txt?url';
import { sfeerOp, type Stijl } from './sfeer';
import { kerk, kerkdeur, kerkglas, kerkstralen, zondiepte, zonkleur } from './shaders/sintjan';
import { VOL, type KerkU } from './shaders/sintjanlicht';
import { adem, stapel, warm } from './stapel';
import { Vlakvuller } from './vlakvuller';
import { beeldLos, vormLos } from './zuinig';

/** Van buiten kijk je tot hier naar binnen; van binnen zie je tot daar de straat. Verder weg is de deur een donker of een licht vlak. */
const IN = [42, 56] as const, UIT = [17, 30] as const, KAART = [2048, 1088] as const, KLEUR = [1536, 816] as const;

/** De twee open deuren: waar ze staan, welke kant buiten is, en hoe groot. */
const punt = (u: number, v: number, h: number) => { const [x, y] = kaart(u, v); return new THREE.Vector3(x, h, -y); };
const DEUREN = [{ u: POORT.buiten + 0.35, v: POORT.v, b: POORT.b + 0.3, top: POORT.top + 0.15 }, { u: TOREN.buiten + 0.25, v: 0, b: TOREN.b + 0.4, top: TOREN.top + 0.15 }].map(d => ({ ...d, hart: punt(d.u, d.v, d.top / 2), doos: new THREE.Box3().setFromPoints([punt(d.u - 0.3, d.v - d.b / 2, 0), punt(d.u + 0.3, d.v + d.b / 2, d.top), punt(d.u - 0.3, d.v + d.b / 2, 0), punt(d.u + 0.3, d.v - d.b / 2, d.top)]) }));

/** Eén vorm over alle tegels heen, met dezelfde punten: voor de kaart vanuit de zon. */
const samen = (g: THREE.BufferGeometry) => { const h = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) h.setAttribute(n, a); h.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return h; };

export class Sintjan {
  /** Of je binnen bent, en of je dan geen open deur ziet. */
  binnen = false; dicht = false;
  /** Of je de zaal ziet, van binnen of door een open deur. */
  open = false;
  private readonly p: Podium; private readonly u: KerkU; private readonly schaal = STAND.clone().multiply(new THREE.Matrix4().makeScale(STAP, STAP, STAP)); private readonly masker: number; private tel = 0; private klaar = false; private stijl: Stijl; private wil: Stijl;
  private tegels: THREE.Mesh[] = []; private kerst: THREE.Mesh[] = []; private ruit!: THREE.Mesh; private readonly deuren: THREE.Mesh[] = []; private zonnekaart!: Zonnekaart; private stralen?: { aan: boolean };
  private readonly licht: Partial<Record<Stijl, { l: THREE.Data3DTexture; v: THREE.DataTexture }>> = {}; private readonly bezig = new Set<Stijl>(); private readonly eigen = { uKerkV: { value: null as THREE.Texture | null }, uGlas: { value: null as THREE.Texture | null }, uGlasK: { value: 1.35 }, uDeur: { value: new THREE.Vector4() } }; private steen!: THREE.ShaderMaterial;

  /** De deuren staan er meteen: zolang het binnen nog donker is, zie je van buiten twee donkere poorten en geen gaten in de kerk. */
  constructor(p: Podium, u: KerkU, stijl: Stijl) {
    this.p = p; this.u = u; this.stijl = this.wil = stijl; this.masker = p.cam.layers.mask; const b = overal(p), uniforms = { ...p.u, ...this.eigen };
    for (const [i, d] of DEUREN.entries()) { const m = b.zet(new THREE.Mesh(new THREE.PlaneGeometry(d.b, d.top), p.mat(kerkdeur, { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms, defines: { NR: i } })), 5.4); m.matrix.makeRotationY(DRAAI + Math.PI / 2).setPosition(d.hart); m.matrixWorldNeedsUpdate = true; m.visible = false; this.deuren.push(m); }
  }

  /** Haalt en bouwt alles. Tussen de stukken door krijgt de browser even de ruimte. */
  async haal() {
    const p = this.p, b = overal(p), k = new Zaalbouwer(), g = new Glaswerk(), beeld = beeldVan(glazenUrl); await this.haalLicht(this.stijl); await bouwRuimte(k, g, adem); await bouwInboedel(k, adem);
    const vakken = k.vakken(), heel = samen(vakken[0]); await adem();
    const uniforms = { ...p.u, ...this.eigen }; this.steen = p.mat(kerk, { side: THREE.FrontSide, uniforms }); this.tegels = this.leg(vakken);
    const glas = new THREE.BufferGeometry(); glas.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); glas.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3)); glas.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); glas.setAttribute('aLaag', new THREE.Float32BufferAttribute(g.laag, 1)); glas.computeBoundingSphere();
    this.ruit = b.zet(new THREE.Mesh(glas, p.mat(kerkglas, { side: THREE.FrontSide, uniforms })), 0.6); this.ruit.matrix.copy(STAND); this.ruit.matrixWorldNeedsUpdate = true;
    const vul = new Vlakvuller(p.gl); this.eigen.uGlas.value = stapel(vul, await beeld, LAGEN, 512, () => [0, 0], 1024); await adem();
    this.zonnekaart = new Zonnekaart(p, this.u, this.eigen, this.schaal, heel, glas); this.stralen = p.straal?.(kerkstralen, { ...this.u, uCam: p.u.uCam, uZon: p.u.uZon, uZonK: p.u.uZonK });
    await warm(p, [this.tegels[0], this.ruit, this.deuren[0]]); await this.zonnekaart.warm(); vormLos(...vakken, heel, glas); if (this.stijl === 'pijpaarde') this.maakKerst(); this.klaar = true;
  }
  private leg(vakken: THREE.BufferGeometry[]) { const b = overal(this.p); return vakken.map(g => { const m = b.zet(new THREE.Mesh(g, this.steen), 0.5); m.matrix.copy(this.schaal); m.matrixWorldNeedsUpdate = true; m.frustumCulled = true; m.visible = false; return m; }); }
  /** De kerstboom, de slingers en de honderden kaarsen: alleen 's winters. */
  private maakKerst() { if (this.kerst.length) return; const k = new Zaalbouwer(); bouwKerst(k); const v = k.vakken(24), heel = samen(v[0]); this.kerst = this.leg(v); this.zonnekaart.winter(heel); vormLos(...v, heel); }

  private async haalLicht(s: Stijl) {
    if (this.licht[s] || this.bezig.has(s)) return; this.bezig.add(s); const d = new Uint8Array(await pakUit(s === 'pijpaarde' ? winterUrl : goudUrl)), [a, h, b] = VOL.n, n = a * h * b, uit = new Uint8Array(n * 12); for (let i = 1; i < d.length; i++) d[i] = (d[i] + d[i - 1]) & 255;
    // elke kleur (rood, groen, blauw) krijgt een eigen verdieping met de kant waar het licht vandaan komt; de hoeveelheid licht staat op de onderste
    const PLEK = [0, 1, 2, 3, a * h * 4, a * h * 8, a * h * 4 + 3, a * h * 4 + 1, a * h * 8 + 1, a * h * 8 + 3, a * h * 4 + 2, a * h * 8 + 2]; for (let k = 0; k < 12; k++) for (let i = 0; i < n; i++) uit[i * 4 + Math.floor(i / (a * h)) * a * h * 8 + PLEK[k]] = d[k * n + i];
    const l = new THREE.Data3DTexture(uit, a, h * 3, b); l.minFilter = l.magFilter = THREE.LinearFilter; l.needsUpdate = true; const v = new THREE.DataTexture(d.slice(n * 12), VOL.vloer[0], VOL.vloer[1], THREE.RedFormat); v.unpackAlignment = 1; v.minFilter = v.magFilter = THREE.LinearFilter; v.needsUpdate = true; this.licht[s] = { l: beeldLos(l), v: beeldLos(v) }; if (s === this.stijl) this.zetLicht();
  }
  private zetLicht() { const l = this.licht[this.stijl]; if (l) { this.u.uKerkL.value = l.l; this.eigen.uKerkV.value = l.v; } }
  /** Onthoudt de stijl; pas als je in de buurt bent wordt gehaald en gebouwd wat daarvoor nodig is. */
  sfeer(stijl: Stijl) { this.wil = stijl; }
  private wissel() { const s = (this.stijl = this.wil); if (this.licht[s]) this.zetLicht(); else void this.haalLicht(s).catch(e => { console.warn('Het licht in de kerk bleef weg:', e); this.zonder = true; }); if (s === 'pijpaarde') this.maakKerst(); this.zonnekaart.opnieuw(); }

  private zonder = false;
  /** De zaal staat er, met het licht van deze stijl. Bleef dat licht weg, dan vlieg je met het andere. */
  get gereed() { return this.klaar && (!!this.licht[this.stijl] || this.zonder); }

  /** Kijkt wat er vanuit deze camera te zien is. Doe dit na het verplaatsen van de camera en voor het tekenen. */
  stap(kegel: THREE.Frustum) {
    const cam = this.p.cam, u = this.p.u, { x, y: h, z } = cam.position, wit = (u.uEffen.value as number) > 0.5, [a] = terug(x, -z); this.binnen = this.klaar && waar(x, -z, h) > 0; if (!wit && this.wil !== this.stijl && Math.hypot(x - 108, z - 80) < 160) this.wissel();
    let deur = 0, dicht = 1; const D = this.eigen.uDeur.value, [r0, r1] = this.binnen ? UIT : IN; for (const [i, d] of DEUREN.entries()) { const ver = cam.position.distanceTo(d.hart), buiten = a < d.u, ziet = kegel.intersectsBox(d.doos), k = this.klaar ? THREE.MathUtils.smoothstep(ver, r0, r1) : 1; D.setComponent(i, k); if (ziet && k < 1) { if (this.binnen) dicht = 0; else if (buiten) deur = 1; } this.deuren[i].visible = !wit && ziet && (k > 0) && (this.binnen || (buiten && ver < 150)); }
    if (!this.klaar) return;
    if (this.binnen && a < 1.5) dicht = 0; // op de drempel zie je altijd buiten
    const aan = (this.open = !wit && (this.binnen || deur > 0)), kerst = this.stijl === 'pijpaarde'; for (const m of this.tegels) { m.visible = aan; m.renderOrder = this.binnen ? -1 : 0.5; } for (const m of this.kerst) { m.visible = aan && kerst; m.renderOrder = this.binnen ? -1 : 0.5; } this.ruit.visible = aan; this.ruit.renderOrder = this.binnen ? -0.9 : 0.6;
    this.dicht = this.binnen && !wit && dicht > 0; if (this.stralen) this.stralen.aan = this.binnen && !wit;
    if (this.binnen && this.tel++ % 30 === 0) this.p.wereld.traverse(o => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if ((o.renderOrder >= 6 && o.renderOrder < 7) || (m?.defines && 'LOS' in m.defines)) o.layers.enable(LAAG); }); // je toestel, de lichtjes en de lijn gaan mee naar binnen
    if (!this.binnen) this.tel = 0; if (this.dicht) cam.layers.set(LAAG); else cam.layers.mask = this.masker;
    if (aan) { this.zonnekaart.stap(kerst); this.kleur(); }
  }

  /** Het zachte licht is gebakken voor half in de avond. Eerder is het feller, later zakt het weg met de lucht en de zon. */
  private kleur() { const u = this.p.u, k = this.u.uKerkK.value; if (this.stijl === 'pijpaarde') { k.setRGB(1, 1, 1); return; } const S = u.uHemelS.value as THREE.Color, Z = u.uZonK.value as THREE.Color, deel = (s: number, s0: number, z: number, z0: number) => 0.7 * (s / s0) + 0.3 * (z / z0); k.setRGB(deel(S.r, MIDDEN.hemelS[0], Z.r, MIDDEN.zon[0]), deel(S.g, MIDDEN.hemelS[1], Z.g, MIDDEN.zon[1]), deel(S.b, MIDDEN.hemelS[2], Z.b, MIDDEN.zon[2])); }
}
const MIDDEN = sfeerOp('goud', 0.5), op = new THREE.Vector3(), zij = new THREE.Vector3(), hart = new THREE.Vector3(), NUL_EEN = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

/** Kijkt vanuit de zon naar de kerk: hoe ver alles ligt, en door welk glas het licht daar valt. Daarna weten vloer, zuilen en mensen welke kleur er op ze schijnt. */
class Zonnekaart {
  private readonly p: Podium; private readonly u: KerkU; private readonly diep: THREE.WebGLRenderTarget; private readonly kleur: THREE.WebGLRenderTarget; private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private readonly dicht = new THREE.Scene(); private readonly ramen = new THREE.Scene(); private readonly zon = new THREE.Vector3(9, 9, 9); private readonly voor = { value: 0 }; private readonly schaal: THREE.Matrix4; private readonly m: { diep: THREE.ShaderMaterial; stijl: THREE.ShaderMaterial }; private kerst: THREE.Mesh | null = null; private readonly hoeken: THREE.Vector3[];
  constructor(p: Podium, u: KerkU, eigen: Record<string, THREE.IUniform>, schaal: THREE.Matrix4, heel: THREE.BufferGeometry, glas: THREE.BufferGeometry) {
    this.p = p; this.u = u; this.schaal = schaal; const d = new THREE.DepthTexture(...KAART, THREE.UnsignedShortType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.diep = new THREE.WebGLRenderTarget(...KAART, { format: THREE.RedFormat, depthTexture: d, generateMipmaps: false });
    this.kleur = new THREE.WebGLRenderTarget(...KLEUR, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, anisotropy: 1 }); const uniforms = { uKerkD: u.uKerkD, uGlas: eigen.uGlas, uGlasK: eigen.uGlasK, uVoor: this.voor };
    this.m = { diep: new THREE.ShaderMaterial({ ...zondiepte, side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 4 }), stijl: new THREE.ShaderMaterial({ ...zonkleur, side: THREE.DoubleSide, uniforms }) }; this.voeg(this.dicht, heel, this.m.diep, schaal); this.voeg(this.ramen, glas, new THREE.ShaderMaterial({ ...zonkleur, side: THREE.DoubleSide, uniforms, defines: { KLEUR: 1 } }), STAND); this.voeg(this.ramen, heel, this.m.stijl, schaal);
    const { n, z } = WIJD; this.hoeken = [-3.2, KOOR.u1 + 15].flatMap(u => [n - 0.7, z + 0.7].flatMap(v => [0, 23.3].map(h => punt(u, v, h))));
  }
  private voeg(s: THREE.Scene, g: THREE.BufferGeometry, m: THREE.Material, plek: THREE.Matrix4) { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.matrixAutoUpdate = false; x.matrix.copy(plek); s.add(x); return x; }
  winter(g: THREE.BufferGeometry) { this.kerst = this.voeg(this.dicht, g, this.m.diep, this.schaal); this.opnieuw(); }
  opnieuw() { this.zon.set(9, 9, 9); }
  async warm() { await this.p.gl.compileAsync(this.dicht, this.cam); await this.p.gl.compileAsync(this.ramen, this.cam); }

  stap(kerst: boolean) {
    const zon = this.p.u.uZon.value as THREE.Vector3; if (this.zon.distanceToSquared(zon) < 4e-7) return; this.zon.copy(zon); if (this.kerst) this.kerst.visible = kerst;
    const c = this.cam, gl = this.p.gl; zij.set(zon.z, 0, -zon.x).normalize(); op.crossVectors(zon, zij); const D = [zij, op, zon].map(as => { const v = this.hoeken.map(h => h.dot(as)); return [Math.min(...v), Math.max(...v)]; }), breed = D[0][1] - D[0][0], hoog = D[1][1] - D[1][0], diep = D[2][1] - D[2][0] + 4;
    hart.copy(zij).multiplyScalar((D[0][0] + D[0][1]) / 2).addScaledVector(op, (D[1][0] + D[1][1]) / 2).addScaledVector(zon, D[2][1] + 2); c.position.copy(hart); c.up.copy(op); c.lookAt(op.copy(hart).sub(zon)); c.left = -breed / 2; c.right = breed / 2; c.top = hoog / 2; c.bottom = -hoog / 2; c.near = 0; c.far = diep; c.updateProjectionMatrix(); c.updateMatrixWorld();
    const oud = gl.getRenderTarget(), auto = gl.autoClear, wis = gl.getClearColor(new THREE.Color()), alfa = gl.getClearAlpha(); gl.autoClear = true; gl.setClearColor(0x000000, 1); this.voor.value = 0.35 / diep; gl.setRenderTarget(this.diep); gl.render(this.dicht, c); this.u.uKerkD.value = this.diep.depthTexture; gl.setRenderTarget(this.kleur); gl.render(this.ramen, c); gl.setRenderTarget(oud); gl.autoClear = auto; gl.setClearColor(wis, alfa);
    this.u.uKerkG.value = this.kleur.texture; this.u.uKerkM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).premultiply(NUL_EEN); this.u.uKerkT.value.set(1 / breed, 1 / hoog, KLEUR[0] / breed, 1);
  }
}
