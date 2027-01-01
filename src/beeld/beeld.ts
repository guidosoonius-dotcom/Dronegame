import * as THREE from 'three';
import { LEEG, loop, rijd, zetStijl, type Groep } from '../stad/aankleding';
import { rijdRit } from '../stad/leven';
import { bouwPiloot } from '../stad/piloot';
import type { Dieren, Wie } from '../stad/dieren';
import { bouwDrone } from '../stad/drone';
import type { Gids } from '../spel/gids';
import { KLEUREN } from '../spel/kleuren';
import type { Houding } from '../spel/opname';
import type { Poort } from '../spel/race';
import type { Geladen } from '../stad/laden';
import { MAT } from '../stad/bouwer';
import { codeVan, knip, splits, vakken } from '../stad/tegels';
import { tuning } from '../tuning';
import { Bomen } from './bomen';
import { DOORZICHT } from './doorzicht';
import { kiesZichtbaar, type Blik } from './keuze';
import { grondvlak } from './grondvlak';
import { Kaartlaag } from './kaartlaag';
import { lampenkaart } from './lampen';
import { WINTERLICHT } from '../stad/markt';
import { bouwLevend, type Levend, type Podium } from './levend';
import { Lint } from './lint';
import { bouwRand } from './rand';
import { Nabewerking } from './nabewerking';
import { Nabij } from './nabij';
import { bouwNevel, type Nevel } from './nevel';
import { sfeerOp, sfeerUniforms, zetSfeer, type Sfeer, type Stijl } from './sfeer';
import { lichtje, poort, spoor, vlok, vogel } from './shaders/deeltjes';
import { KAART } from './shaders/gedeeld';
import { TEGELS } from '../kaart';
import { gebouw } from './shaders/gebouw';
import { boom, boomSchaduw, boomVormVertex } from './shaders/groen';
import { model, plak } from './shaders/model';
import { grond, lucht, water } from './shaders/omgeving';
import { LAAG, Spiegel } from './spiegel';
import { laadStijl, legStof, type Stijlbron } from './stof';
import { heeft } from './stoffen';
import { Vlakvuller } from './vlakvuller';
import { beeldLos, vormLos } from './zuinig';

/** Alles wat de camera nodig heeft om één beeld te tekenen. */
export interface Oog { pos: THREE.Vector3; yaw: number; rol: number; klim: number; vaart: number; schok: number }
/** Een vaste camera. `hoek` is de beeldhoek in de breedte; `schuif` en `hef` verschuiven het beeld naar rechts en omhoog, zonder dat muren scheef gaan staan. */
export interface Stand { pos: THREE.Vector3; yaw: number; neus: number; hoek: number; schuif: number; hef: number }
export interface Comfort { horizonVast: boolean; kleineHoek: boolean; geenSchok: boolean; rustigeRand: boolean }
interface Shader { vertexShader: string; fragmentShader: string }

/** Zoveel van het blad doet mee in de schaduw en in de spiegel. */
const SCHADUWBLAD = 0.42, SPIEGELBLAD = 0.36;
const G = Math.PI / 180, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** De draad begint bij jou en loopt zestig meter vooruit, net onder de lijn waar je vliegt. Om de zeven meter staat een pijl. */
const SPOOR = { draad: 44, stap: 1.45, pijlen: 9, om: 7.1, breed: 0.82, laag: 0.7 }, na = new THREE.Vector3(), voor = new THREE.Vector3(), punt = new THREE.Vector3(), zij = new THREE.Vector3(), op = new THREE.Vector3();

export class Beeld {
  readonly gl: THREE.WebGLRenderer;
  readonly cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.12, 1500);
  readonly wereld = new THREE.Scene();
  private readonly slinger = new THREE.BufferGeometry();
  private readonly slingerBeeld: THREE.Points;
  private readonly bomen: Bomen;
  private readonly drones: THREE.Mesh[] = []; private readonly anderen: (THREE.Mesh | undefined)[] = [];
  private los!: THREE.Material;
  private readonly poortVorm = new THREE.InstancedBufferGeometry();
  private readonly poortBeeld: THREE.Mesh;
  private readonly spoorVorm = new THREE.BufferGeometry(); private readonly spoorBeeld: THREE.Mesh;
  private readonly losse: { g: Groep; plek?: THREE.InstancedBufferAttribute; tint?: THREE.InstancedBufferAttribute; vormen: THREE.InstancedBufferGeometry[]; beelden: THREE.Mesh[] }[] = [];
  private readonly dieren: Dieren; private wie: Wie | null = null; // wie de dieren laat schrikken; zonder drone in beeld is dat de camera
  /** Hoeveel vogels er in dit beeld opvlogen. */
  opgevlogen = 0;
  /** De rode lijn van het menu en de uitslag. */
  readonly lint: Lint;
  private readonly laag: Kaartlaag;
  private readonly na: Nabewerking;
  private readonly nabij: Nabij; private readonly spiegel: Spiegel; private readonly fijn = new Set<THREE.Mesh>(); private readonly brokken: THREE.Mesh[] = []; private readonly vakken: { doos: THREE.Box3; fijn: THREE.Mesh[]; grof?: THREE.Mesh }[] = []; private readonly rand: THREE.Mesh[];
  readonly u; private readonly levend: Levend | null; private readonly nevel: Nevel;
  private hoek = 100;
  private px = 1;
  private mooi = true; private rijk = true;
  private stijl: Stijl = 'goud';
  private avond = 0;
  private opKaart = -9; private readonly kaartZon = new THREE.Vector3();
  private readonly eigen: Partial<Record<Stijl, { lucht: THREE.Texture; tak: THREE.Texture }>> = {}; private readonly leg: (s: Stijlbron) => { lucht: THREE.Texture; tak: THREE.Texture }; private vult = false; private licht?: Sfeer; private readonly lampen: Record<Stijl, THREE.Texture>;
  /** Schuift het midden van het beeld naar rechts, om plaats te maken voor de uitslag. */
  schuif = 0;
  /** En omhoog. */
  private hef = 0;
  private maten = { breed: 0, hoog: 0 };
  private telling = { oproepen: 0, driehoeken: 0 };

  constructor(doek: HTMLCanvasElement, g: Geladen, lichtjes: THREE.Vector3[]) {
    this.gl = new THREE.WebGLRenderer({ canvas: doek, antialias: false, stencil: true, powerPreference: 'high-performance' });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; // de shaders rekenen zelf naar schermkleur
    this.gl.info.autoReset = false;
    (this.gl.getContext().getExtension('WEBGL_provoking_vertex') as { provokingVertexWEBGL(eerste: number): void } | null)?.provokingVertexWEBGL(0x8e4d); // voor `flat` telt het eerste hoekpunt; anders moet een iPhone elke driehoek eerst omrekenen
    const vul = new Vlakvuller(this.gl), vak = (v: unknown) => ({ value: v as never }), stof = legStof(vul, g.bronnen), hier = this.eigen[g.bronnen.stijl] = stof.leg(g.bronnen.eigen); this.leg = stof.leg;
    const palen = g.stad.groepen.filter(x => x.lamp).flatMap(x => [...x.plek]); this.lampen = { goud: lampenkaart(palen), pijpaarde: lampenkaart([...palen, ...WINTERLICHT.flatMap(([x, y]) => [x, 0, -y, 0])]) };
    this.nabij = new Nabij(this.gl); this.spiegel = new Spiegel(this.gl, g.grond); for (const t of [g.volume, g.grond, g.platen, g.bronnen.schemer]) beeldLos(t);
    this.u = {
      ...sfeerUniforms(), ...this.nabij.uniforms, ...this.spiegel.uniforms, uVolume: vak(g.volume), uGrond: vak(g.grond), uPlaat: vak(g.platen), uSchaduw: vak(null), uKaart: vak(null), uStof: vak(stof.stof), uGolf: vak(stof.golf), uRuis: vak(stof.ruis), uTak: vak(hier.tak), uHard: { value: 0 }, uDun: { value: 1 }, uLampT: vak(this.lampen.goud), uLucht: vak(hier.lucht), uLucht2: vak(g.bronnen.schemer), uNevel: vak(null),
      uCam: { value: new THREE.Vector3() }, uTijd: { value: 0 }, uPx: { value: 1000 }, uDirect: { value: 0 },
    };
    this.nevel = bouwNevel(vul, this.u); this.u.uNevel.value = this.nevel.kaart as never;
    this.laag = new Kaartlaag(this.gl, vul, 2048);
    this.na = new Nabewerking(this.gl, vul, this.u);
    this.bomen = new Bomen(g.bomen); this.dieren = g.stad.dieren;

    this.wereld.matrixAutoUpdate = false; const steen = this.mat(gebouw, { side: THREE.DoubleSide });
    const huizen = [...knip(g.stad.beeld, TEGELS.huis), ...knip(g.stad.muren, TEGELS.huis)], [ruiten, stukken] = DOORZICHT ? splits(g.stad.detail, (c, b) => c === MAT.plant && b >= DOORZICHT![0] && b <= DOORZICHT![1]) : [null, g.stad.detail], [blad, dicht] = splits(stukken, c => c === MAT.plant), groot = TEGELS.ver ? vakken(dicht) : [], onderdelen = TEGELS.ver ? groot.flatMap(v => [v.grof, ...v.fijn]) : knip(dicht), planten = knip(blad, 180), ookInWater = (m: THREE.Mesh) => { m.layers.enable(LAAG); m.matrixAutoUpdate = false; this.wereld.add(m); if (m.geometry.boundingBox) this.brokken.push(m); };
    for (const t of huizen) ookInWater(new THREE.Mesh(t, steen));
    const detail = this.mat(model, { side: THREE.DoubleSide }), plant = this.mat(model, { side: THREE.DoubleSide, defines: { GAT: 1 } });
    for (const [lijst, m] of [[onderdelen, detail], [planten, plant]] as const) for (const t of lijst) { const x = new THREE.Mesh(t, m); this.fijn.add(x); ookInWater(x); }
    if (groot.length) { const van = new Map(this.brokken.map(m => [m.geometry, m])); for (const v of groot) this.vakken.push({ doos: v.doos, fijn: v.fijn.map(f => van.get(f)!), grof: van.get(v.grof)! }); for (const p of planten) this.vakken.push({ doos: p.boundingBox!, fijn: [van.get(p)!] }); }
    if (ruiten) { const m = this.mat(model, { ...this.door, side: THREE.DoubleSide, defines: { GAT: 1, DOORZICHT: 1 } }); for (const t of knip(ruiten)) this.zet(new THREE.Mesh(t, m), 5.5).frustumCulled = true; } // na de lucht, dus over alles heen wat erachter staat
    this.groepen(g.stad.groepen, true); this.groepen(bouwPiloot());
    const los = this.mat(model, { side: THREE.DoubleSide, defines: { LOS: 1 } }); // eigen toestel, je vorige zelf en de rivaal
    this.los = los; for (const k of [[240, 128, 40], [255, 211, 77], [220, 44, 60]] as const) { const m = this.zet(new THREE.Mesh(bouwDrone(k), los), 1); m.visible = false; m.matrixAutoUpdate = true; this.drones.push(m); }
    const ring = new THREE.TorusGeometry(1, 0.045, 8, 48); for (const n of ['position', 'normal']) this.poortVorm.setAttribute(n, ring.attributes[n]); this.poortVorm.setIndex(ring.index);
    this.poortBeeld = this.zet(new THREE.Mesh(this.poortVorm, this.mat(poort, this.door)), 6); this.poortBeeld.visible = false;
    const { dijk } = g.stad; vormLos(g.stad.beeld, ...g.stad.schaduw, ...huizen, ...onderdelen, ...planten, ...this.bomen.lagen, ...(dijk ? [dijk] : [])); this.laag.teken([g.stad.beeld, ...g.stad.schaduw, ...(dijk ? [dijk] : [])], this.bomen.alle, boomVormVertex);
    this.u.uKaart.value = this.laag.kaart.texture as never;

    const groen = this.mat(boom, { side: THREE.DoubleSide, alphaToCoverage: true });
    for (const b of this.bomen.lagen) this.zet(new THREE.Mesh(b, groen), 1.5).layers.enable(LAAG);
    this.nabij.voeg(huizen); this.nabij.voeg(onderdelen); // wat een scherpe schaduw werpt: huizen, onderdelen en de bomen tot 122 meter
    this.nabij.voeg(this.bomen.lagen.slice(0, 2), new THREE.ShaderMaterial({ ...boomSchaduw, side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4, uniforms: { uTijd: { value: 0 }, uHard: { value: 1 }, uDun: { value: SCHADUWBLAD }, uCam: this.nabij.oog, uSneeuw: this.u.uSneeuw, uTak: this.u.uTak } }));
    const vlak = (s: Shader, y: number, maat: number) => { const m = this.zet(new THREE.Mesh(grondvlak(maat), this.mat(s)), 2); m.position.set(KAART.x + KAART.maat / 2, y, -(KAART.y + KAART.maat / 2)); m.updateMatrix(); return m; };
    vlak(grond, 0, 1900); if (dijk) { ookInWater(new THREE.Mesh(dijk, this.mat(grond))); this.nabij.voeg([dijk]); } vlak(water, -1.1, TEGELS.water ?? KAART.maat).renderOrder = 2.2; for (const t of this.spiegel.proeven) this.zet(t, 2.1);
    this.zet(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), this.mat(lucht, { side: THREE.BackSide, depthWrite: false })), 5).layers.enable(LAAG);

    this.rand = bouwRand((s, e) => this.mat(s, e)).map(m => this.zet(m, 2)); for (const m of this.rand) m.frustumCulled = true;

    const zwerm = new THREE.InstancedBufferGeometry(), nVogel = 70;
    zwerm.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.5, 0, 0, -0.4, 0.9, 0, -0.1, 0, 0, 0.5, -0.9, 0, -0.1, 0, 0, -0.4], 3));
    zwerm.setAttribute('aVogel', new THREE.InstancedBufferAttribute(Float32Array.from({ length: nVogel * 4 }, (_, i) => (i % 4 === 3 ? 0 : Math.random())), 4)); zwerm.instanceCount = nVogel;
    this.zet(new THREE.Mesh(zwerm, this.mat(vogel, { side: THREE.DoubleSide })), 1);

    const vlokken = new THREE.BufferGeometry(), n = 1400;
    vlokken.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    vlokken.setAttribute('aV', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, Math.random), 3));
    this.zet(new THREE.Points(vlokken, this.mat(vlok, this.door)), 7);

    this.hangSlinger(lichtjes);
    this.slingerBeeld = this.zet(new THREE.Points(this.slinger, this.mat(lichtje, this.door)), 6);

    const nS = SPOOR.draad + SPOOR.pijlen, plat: number[] = []; for (let i = 0; i < SPOOR.draad - 1; i++) { const a = i * 2; plat.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    for (let i = 0; i < SPOOR.pijlen; i++) { const a = SPOOR.draad * 2 + i * 4; plat.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    for (const [n, m] of [['position', 3], ['aLijn', 4]] as const) this.spoorVorm.setAttribute(n, new THREE.BufferAttribute(new Float32Array(nS * 4 * m), m).setUsage(THREE.DynamicDrawUsage)); this.spoorVorm.setIndex(plat);
    this.spoorBeeld = this.zet(new THREE.Mesh(this.spoorVorm, this.mat(spoor, { ...this.door, side: THREE.DoubleSide })), 6); this.spoorBeeld.visible = false;

    this.lint = new Lint((s, e) => this.mat(s, e), this.u, this.door); this.zet(this.lint.beelden[0], 1); this.zet(this.lint.beelden[1], 6);

    this.levend = bouwLevend(this, g.stad); this.zetSfeer(g.bronnen.stijl, 0);
  }

  /** Lantaarns, kramen en dieren: elk soort is één tekenopdracht, plus één voor hun lange schaduwen op straat. Van mensen houden we hier alleen bij waar ze zijn; src/beeld/volk.ts tekent ze. */
  private groepen(lijst: Groep[], kies = false) {
    const vol = this.mat(model, { side: THREE.DoubleSide, defines: { INSTANTIE: 1 } }), gat = this.mat(model, { side: THREE.DoubleSide, defines: { INSTANTIE: 1, GAT: 1 }, alphaToCoverage: true }), uitgeknipt = (k: THREE.BufferAttribute) => { for (let i = 0; i < k.count; i++) { const c = codeVan(k, i); if (c === MAT.plant || c >= MAT.tak) return true; } return false; };
    const s = this.mat(plak, { side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp });
    for (const g of lijst) {
      if (g.volk || g.vorm === LEEG) { this.losse.push({ g, vormen: [], beelden: [] }); continue; } const v = new THREE.InstancedBufferGeometry(); for (const n in g.vorm.attributes) v.setAttribute(n, g.vorm.attributes[n]);
      const plek = new THREE.InstancedBufferAttribute(kies ? g.plek.slice() : g.plek, 4), tint = new THREE.InstancedBufferAttribute(kies ? g.tint.slice() : g.tint, 4); v.setAttribute('aPlek', plek); v.setAttribute('aTint', tint); v.instanceCount = g.plek.length / 4; vormLos(v);
      const los = { g, plek, tint, vormen: [v], beelden: g.enkelSchim ? [] : [this.zet(new THREE.Mesh(v, uitgeknipt(g.vorm.attributes.aKleur as THREE.BufferAttribute) ? gat : vol), 1)] }; if (g.schim === null || !g.schim || (g.ver ?? 280) >= 170) los.beelden[0]?.layers.enable(LAAG); if (g.spiegel) los.beelden[0]?.layers.set(g.spiegel === 'alleen' ? LAAG : 0); if (kies) { plek.setUsage(THREE.DynamicDrawUsage); tint.setUsage(THREE.DynamicDrawUsage); this.losse.push(los); }
      if (g.schim === null) continue; // sloepen liggen in het water
      const w = g.schim ? v.clone() : v; if (g.schim) { for (const n in g.schim.attributes) w.setAttribute(n, g.schim.attributes[n]); w.setAttribute('aPlek', plek); w.setAttribute('aTint', tint); w.instanceCount = v.instanceCount; w.boundingSphere = null; vormLos(w); los.vormen.push(w); } los.beelden.push(this.zet(new THREE.Mesh(w, s), 3));
    }
  }

  // doorzichtige dingen laten de afstand in de alfa met rust
  private get door(): THREE.ShaderMaterialParameters { return { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; }
  mat(s: Shader, extra: THREE.ShaderMaterialParameters = {}) { return new THREE.ShaderMaterial({ ...s, uniforms: this.u, ...extra }); }
  /** Zet iets in de stad. Het staat stil, dus three hoeft zijn plek niet elk beeld opnieuw uit te rekenen; wat wel beweegt krijgt `matrixAutoUpdate`. */
  zet<T extends THREE.Object3D>(o: T, volgorde = 0) { o.frustumCulled = false; o.renderOrder = volgorde; o.updateMatrix(); o.matrixAutoUpdate = false; this.wereld.add(o); return o; }

  /** Zet alle shaders klaar, ook van dingen die nu nog niet in beeld zijn. Anders hapert het spel zodra je voor het eerst boven de daken komt of een poort ziet. */
  klaar(): Promise<unknown> { return this.gl.compileAsync(this.wereld, this.cam); }

  /** Stijl en tijdstip. De zon zakt vloeiend; de schaduw volgt in kleine stappen. */
  zetSfeer(stijl: Stijl, avond: number, affiche?: Sfeer) {
    const licht = affiche ?? sfeerOp(stijl, avond), anders = stijl !== this.stijl || this.opKaart < -1, { goud, pijpaarde } = this.eigen, kaal = !goud || (stijl === 'pijpaarde' && !licht.effen && !!pijpaarde), hier = (kaal ? pijpaarde : goud)!; this.licht = affiche; // op de witte kaart staan de bomen vol in blad: ronde bollen van klei
    if (anders) for (const o of this.losse) zetStijl(o.g, stijl); this.bomen.winter(kaal); this.u.uTak.value = hier.tak as never; if (!this.eigen[stijl]) void this.vulAan();
    this.u.uLampT.value = this.lampen[stijl] as never; this.stijl = stijl; this.avond = avond; zetSfeer(this.u, licht, stijl); if (anders) this.levend?.sfeer(stijl); this.u.uLucht.value = (this.eigen[stijl] ?? hier).lucht as never; if (anders) { this.na.opnieuw(); this.nabij.opnieuw(); }
    if (anders || this.kaartZon.angleTo(this.u.uZon.value) > 0.032) { this.laag.zetZon(this.u.uZon.value, true); this.kaartZon.copy(this.u.uZon.value); this.opKaart = avond; }
    this.u.uSchaduw.value = this.laag.schaduw as never;
  }

  /** Wat alleen de andere stijl nodig heeft komt binnen als het menu er al staat. Wissel je eerder, dan zie je die stijl nog heel even met de takken en de lucht van deze. */
  async vulAan() {
    const s: Stijl = this.eigen.goud ? 'pijpaarde' : 'goud'; if (this.vult || this.eigen[s] || !heeft(s)) return; this.vult = true;
    try { this.eigen[s] = this.leg(await laadStijl(s)); if (this.stijl === s) this.opKaart = -9; this.zetSfeer(this.stijl, this.avond, this.licht); } catch (e) { console.warn('De andere stijl bleef weg:', e); } this.vult = false;
  }

  /** De lichtjes van een route; een andere route hangt een nieuwe slinger op. */
  hangSlinger(lichtjes: THREE.Vector3[]) {
    const G = this.slinger; G.dispose(); G.boundingSphere = null;
    G.setAttribute('position', new THREE.Float32BufferAttribute(lichtjes.flatMap(p => p.toArray()), 3)); G.setAttribute('aStaat', new THREE.Float32BufferAttribute(lichtjes.flatMap(() => [1, 0]), 2));
  }
  zetLichtjes(aan: boolean[], zichtbaar: boolean) {
    this.slingerBeeld.visible = zichtbaar;
    const s = this.slinger.attributes.aStaat as THREE.BufferAttribute, laatst = aan.lastIndexOf(false);
    aan.forEach((a, i) => s.setXY(i, a ? 1 : 0, a && i === laatst + 1 ? 1 : 0));
    s.needsUpdate = true;
  }

  /** Het lichtspoor voor je uit, of `null` om het weg te halen. */
  zetSpoor(g: Gids | null) {
    this.spoorBeeld.visible = !!g; if (!g) return;
    const P = this.spoorVorm.attributes.position as THREE.BufferAttribute, L = this.spoorVorm.attributes.aLijn as THREE.BufferAttribute; let n = 0;
    const kader = (s: number) => { g.op(s - 0.8, na); g.op(s + 0.8, voor).sub(na).normalize(); g.op(s, punt).y -= SPOOR.laag; zij.set(-voor.z, 0, voor.x).normalize(); };
    const hoek = (x: number, y: number, s: number, pijl: number) => { L.setXYZW(n, x, y, s, pijl); P.setXYZ(n++, punt.x + zij.x * x * maatX + op.x * y * maatY, punt.y + zij.y * x * maatX + op.y * y * maatY, punt.z + zij.z * x * maatX + op.z * y * maatY); };
    let maatX = 0.13, maatY = 0; for (let i = 0; i < SPOOR.draad; i++) { const s = g.s + i * SPOOR.stap; kader(s); hoek(-1, 0, s, 0); hoek(1, 0, s, 0); }
    maatX = SPOOR.breed; maatY = SPOOR.breed * 0.86; const om = g.lengte / Math.round(g.lengte / SPOOR.om), eerste = Math.ceil((g.s + 1) / om); // een heel aantal pijlen per ronde, dan sluit hij aan
    for (let i = 0; i < SPOOR.pijlen; i++) { // elke pijl staat vast op zijn plek langs de route, schuin overeind, en helt mee in de bocht
      const s = (eerste + i) * om; g.op(s + 7, na).sub(g.op(s, punt)); g.op(s + 0.8, voor).sub(punt); const bocht = Math.atan2(voor.x * na.z - voor.z * na.x, voor.x * na.x + voor.z * na.z);
      kader(s); op.crossVectors(zij, voor); const c = Math.cos(klem(bocht * 1.3, -0.75, 0.75)), z = Math.sin(klem(bocht * 1.3, -0.75, 0.75)); na.copy(zij).multiplyScalar(c).addScaledVector(op, -z); op.multiplyScalar(c).addScaledVector(zij, z); zij.copy(na);
      op.multiplyScalar(0.8).addScaledVector(voor, 0.6); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) hoek(x, y, s, 1);
    }
    P.needsUpdate = L.needsUpdate = true;
  }

  /** Zet een toestel in beeld: 0 jijzelf in de herhaling, 1 je vorige vlucht, 2 de rivaal. */
  zetDrone(i: number, h: Houding | null, maat = 1) {
    const m = this.drones[i]; m.visible = !!h; if (!h) return;
    m.position.copy(h.pos); m.rotation.set(h.klim * 0.35 - 0.16, h.yaw, -h.rol, 'YXZ'); m.scale.setScalar(maat);
  }

  /** De drone van een andere speler, in zijn eigen kleur. Pas gebouwd als er iemand met die kleur meevliegt. */
  zetAnder(kleur: number, h: Houding | null, maat = 1) {
    let m = this.anderen[kleur]; if (!m) { if (!h) return; m = this.anderen[kleur] = this.zet(new THREE.Mesh(bouwDrone(KLEUREN[kleur]), this.los), 1); m.matrixAutoUpdate = true; } m.visible = !!h; if (!h) return;
    m.position.copy(h.pos); m.rotation.set(h.klim * 0.35 - 0.16, h.yaw, -h.rol, 'YXZ'); m.scale.setScalar(maat);
  }

  zetPoorten(p: Poort[] | null, bij = 0) {
    this.poortBeeld.visible = !!p; if (!p) return;
    if (this.poortVorm.instanceCount !== p.length || bij === 0) { this.poortVorm.setAttribute('aPlek', new THREE.InstancedBufferAttribute(Float32Array.from(p.flatMap(q => [...q.pos.toArray(), q.yaw])), 4)); this.poortVorm.setAttribute('aStaat', new THREE.InstancedBufferAttribute(new Float32Array(p.length * 2), 2)); this.poortVorm.instanceCount = p.length; }
    const s = this.poortVorm.attributes.aStaat as THREE.InstancedBufferAttribute; p.forEach((q, i) => s.setXY(i, q.straal, i < bij ? 0 : i === bij ? 1 : i === bij + 1 ? 0.45 : 0.16)); s.needsUpdate = true;
  }

  /** Filmcamera voor de herhaling: staat ergens en kijkt naar een punt. */
  film(pos: THREE.Vector3, naar: THREE.Vector3, hoek: number, rol: number, tijd: number) {
    const cam = this.cam; this.hef = 0; cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(naar); cam.rotateZ(rol);
    cam.fov = klem((2 * Math.atan(Math.tan((hoek * G) / 2) / Math.max(cam.aspect, 1.15))) / G, 8, 88); this.diepte(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); this.wie = this.drones[0].visible ? this.drones[0].position : pos; this.schets(tijd, 0);
  }
  /** Een stilstaande camera, voor het menu en de kaart van je vlucht. */
  kijk(s: Stand, tijd: number) {
    const cam = this.cam; this.richt(s); this.schuif = s.schuif; this.hef = s.hef; this.wie = this.drones[0].visible ? this.drones[0].position : cam.position; this.schets(tijd, 0);
  }
  /** Heel hoog hangt alleen de kaart van een lange route; daarna moet je weer zien wat vlak voor je staat. */
  private diepte(hoog = false) { this.cam.near = hoog ? 6 : 0.12; this.cam.far = hoog ? 4200 : 1500; }
  private richt(s: Stand) { const cam = this.cam; this.diepte(s.pos.y > 620); if (cam.view?.enabled) cam.clearViewOffset(); cam.position.copy(s.pos); cam.rotation.set(s.neus, s.yaw, 0, 'YXZ'); cam.fov = (2 * Math.atan(Math.tan(s.hoek / 2) / cam.aspect)) / G; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  /** De plek in de stad die vanuit deze camera op punt (x, y) van het scherm ligt, `diep` meter ver. x en y lopen van 0 tot 1. */
  uitScherm(s: Stand, x: number, y: number, diep: number) { this.richt(s); return new THREE.Vector3((x - s.schuif) * 2 - 1, 1 - (y + s.hef) * 2, 0.5).unproject(this.cam).sub(s.pos).normalize().multiplyScalar(diep).add(s.pos); }

  /** 0 niets, 1 helemaal wit. */
  flits(v: number) { this.na.u.uFlits.value = v; }

  /** `rijk`: met een echte spiegel in de gracht en schaduw in de hoeken. */
  maat(breed: number, hoog: number, px: number, mooi = true, rijk = mooi) {
    if (!breed || !hoog) return;
    this.px = px; this.mooi = mooi; this.rijk = rijk; this.maten = { breed: Math.round(breed * px), hoog: Math.round(hoog * px) };
    this.gl.setPixelRatio(px); this.gl.setSize(breed, hoog, false);
    if (rijk) this.spiegel.maat(this.maten.breed, this.maten.hoog); else this.spiegel.weg();
    if (mooi) this.na.maat(this.maten.breed, this.maten.hoog, 4); else { this.na.weg(); this.nabij.opnieuw(); this.nabij.uniforms.uNabijT.value.z = 0; }
    this.cam.aspect = breed / hoog; this.u.uPx.value = hoog * px;
  }

  teken(oog: Oog, tijd: number, dt: number, c: Comfort) {
    this.hef = 0;
    const K = tuning.camera, cam = this.cam;
    const snel = klem((oog.vaart - tuning.vlucht.kruis) / (tuning.vlucht.top - tuning.vlucht.kruis), 0, 1);
    const doel = c.kleineHoek ? K.hoekRustig : K.hoek + (K.hoekSnel - K.hoek) * snel;
    this.hoek += (doel - this.hoek) * (1 - Math.exp(-4 * dt));
    cam.fov = klem((2 * Math.atan(Math.tan((this.hoek * G) / 2) / Math.max(cam.aspect, 1.15))) / G, 40, 88);
    this.diepte(); cam.updateProjectionMatrix();
    cam.position.copy(oog.pos);
    if (oog.schok > 0 && !c.geenSchok) cam.position.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(oog.schok * 0.12));
    // Helt het toestel rechtsom, dan draait de camera mee en blijft de horizon in de kamer waterpas.
    cam.rotation.set(oog.klim * K.neus - 0.06, oog.yaw, c.horizonVast ? 0 : -oog.rol, 'YXZ');
    cam.updateMatrixWorld();
    this.wie = oog.pos; this.schets(tijd, c.kleineHoek ? 0 : snel);
  }

  readonly straal = (glsl: string, uniforms: Record<string, THREE.IUniform>) => this.na.voegStralen(glsl, uniforms);
  readonly spiegelt: Podium['spiegelt'] = (x0, z0, x1, z1, hoog) => this.mooi && this.rijk && this.spiegel.raakt(this.cam.position, x0, z0, x1, z1, hoog);
  /** Laat de mensen lopen en houd alleen over wat in beeld kan komen, met ruimte voor de lange schaduwen. */
  private kies(tijd: number) {
    const m = this.cam.matrixWorld.elements, l = Math.hypot(m[8], m[10]), d = l > 0.3 ? 1 / l : 0, zon = this.u.uZon.value, b: Blik = { x: this.cam.position.x, z: this.cam.position.z, vx: -m[8] * d, vz: -m[10] * d, breed: Math.tan((this.cam.fov * G) / 2) * this.cam.aspect * 1.45, marge: d ? Math.min(60, 8 + 3.6 / Math.max(zon.y, 0.06)) : 400 };
    this.bomen.volg(this.cam.position, d && !this.schuif ? b : undefined, this.spiegelt);
    for (const { g } of this.losse) { if (g.stijl && g.stijl !== this.stijl) continue; if (g.loopt) loop(g, tijd); else if (g.rond) rijd(g, tijd); if (g.rit) rijdRit(g, tijd); }
    this.opgevlogen = this.dieren.stap(tijd, this.wie ?? this.cam.position); this.levend?.stap(tijd, b, this.wie ?? this.cam.position); this.wie = null;
    for (const o of this.losse) {
      if (!o.plek || !o.tint) continue; const n = (o.g.stijl && o.g.stijl !== this.stijl) || (o.g.wijkt && this.levend?.heeft?.(o.g.wijkt)) ? 0 : kiesZichtbaar(o.g.beeld ?? o.g.plek, o.g.tint, o.plek.array as Float32Array, o.tint.array as Float32Array, b, o.g.ver ?? 280, o.g.zacht, o.g.straal, o.g.vanaf);
      if (n) o.plek.needsUpdate = o.tint.needsUpdate = true; for (const v of o.vormen) v.instanceCount = n; for (const x of o.beelden) x.visible = n > 0;
    }
  }

  /** Dichtbij de kleine onderdelen, verder weg hun grove uitgave. */
  private verdeel() { const c = this.cam.position; for (const v of this.vakken) { const { min, max } = v.doos, dicht = Math.hypot(Math.max(min.x - c.x, 0, c.x - max.x), Math.max(min.z - c.z, 0, c.z - max.z)) < TEGELS.ver; if (v.grof) v.grof.visible = !dicht; for (const f of v.fijn) f.visible = dicht; } }

  /** Tekent wat de camera nu ziet. */
  schets(tijd: number, snel = 0, uit: THREE.WebGLRenderTarget | null = null) {
    this.gl.info.reset();
    if (this.schuif || this.hef) this.cam.setViewOffset(1000, 1000 / this.cam.aspect, -1000 * this.schuif, (1000 * this.hef) / this.cam.aspect, 1000, 1000 / this.cam.aspect); else if (this.cam.view?.enabled) this.cam.clearViewOffset();
    this.u.uCam.value.copy(this.cam.position); this.u.uTijd.value = tijd;
    if (this.mooi && this.rijk) this.spiegel.zoek(this.cam, this.levend?.dicht); this.kies(tijd); this.verdeel(); for (const r of this.rand) r.visible = this.cam.position.y > 9 || !!r.userData.laag?.(this.cam.position); // laag tussen de huizen zie je niet zo ver, op een enkele zichtlijn na
    if (Math.abs(this.avond - this.opKaart) > 0.004 && this.laag.zetZon(this.u.uZon.value)) { this.opKaart = this.avond; this.kaartZon.copy(this.u.uZon.value); }
    this.laag.stap(); this.u.uSchaduw.value = this.laag.schaduw as never;
    this.nevel.stap(this.u); this.u.uDirect.value = this.u.uHard.value = this.mooi ? 0 : 1;
    if (this.mooi) {
      const m = this.cam.matrixWorld.elements, l = Math.max(Math.hypot(m[8], m[10]), 0.05), u = this.u, plek = this.cam.position;
      if (!this.levend?.dicht) { this.bomen.dun(SCHADUWBLAD, 'alles'); this.nabij.stap(plek, -m[8] / l, -m[10] / l, u.uZon.value); this.bomen.dun(1); }
      this.spiegel.teken(this.wereld, this.cam, p => { u.uCam.value.copy(p); u.uPx.value *= 0.5; u.uHard.value = 1; u.uDun.value = SPIEGELBLAD; this.bomen.dun(SPIEGELBLAD, 'water'); for (const m of this.brokken) { const { center: c } = m.geometry.boundingSphere!, { min, max } = m.geometry.boundingBox!; m.visible = (!this.fijn.has(m) || (Math.hypot(c.x - plek.x, c.z - plek.z) < 84 && (!this.vakken.length || m.visible))) && this.spiegelt(min.x, min.z, max.x, max.z, max.y); } }, // kleine onderdelen ver weg zie je in het water niet terug
        () => { u.uCam.value.copy(plek); u.uPx.value *= 2; u.uHard.value = 0; u.uDun.value = 1; this.bomen.dun(1); for (const m of this.brokken) m.visible = true; this.verdeel(); });
      this.na.u.uSnel.value = snel; this.na.teken(this.wereld, this.cam, this.laag.schaduw, this.u.uZon.value, tijd, uit, this.rijk); }
    else this.gl.render(this.wereld, this.cam);
    this.telling = { oproepen: this.gl.info.render.calls, driehoeken: this.gl.info.render.triangles };
  }

  /** Hoe hard je een vliegtuig hoort, van 0 tot 1. */
  get gerommel() { return this.levend?.gerommel ?? 0; }
  /** Of de mensen er al zijn: tot die tijd kun je ook niemand raken. */
  get bewoond() { return this.levend?.bewoond ?? true; }
  /** Hoe het klinkt waar je bent, als dat anders is dan gewoon buiten. */
  get klinkt() { return this.levend?.klinkt ?? null; }
  /** De stijl die er nu staat, en of een stijl al helemaal binnen is. */
  get stijlNu() { return this.stijl; }
  compleet(stijl: Stijl) { return !!this.eigen[stijl]; }
  /** Of de zalen waar deze route doorheen gaat al binnen zijn. */
  gereed(route: string) { return this.levend?.gereed?.(route) ?? true; }
  /** Wat er voor de eerste vlucht te zien is, zolang dat nog niet geweest is. */
  get voorspel() { return this.levend?.voorspel ?? null; }
  get cijfers() { return { ...this.telling, px: this.px, mooi: this.mooi }; }
}
