// Kijkt één keer recht van boven op de stad en rekent daaruit uit hoe hoog de zonneschaduw op elke plek reikt.
// Een nieuwe zonnestand kost dertien kleine stappen, verdeeld over dertien beelden. Zo kan de zon tijdens een take zakken.
import * as THREE from 'three';
import { PLAATS } from '../plaats';
import { Vlakvuller } from './vlakvuller';

const STAPPEN = 13;
export const REGIO = PLAATS.regio;

const boven = (uit: string, extra = '') => ({
  vertexShader: `${extra} varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float; varying vec3 vP; void main(){ gl_FragColor=${uit}; }`,
});

export class Kaartlaag {
  readonly kaart: THREE.WebGLRenderTarget; private readonly diep: THREE.WebGLRenderTarget; // r hoogte, g boomkruin, b pandnummer
  private readonly gl: THREE.WebGLRenderer; private readonly vul: Vlakvuller; private readonly maat: number;
  private doelen: THREE.WebGLRenderTarget[];
  private bezig = STAPPEN + 1;
  private readonly zon = new THREE.Vector3();
  private readonly veeg: THREE.ShaderMaterial; private readonly glad: THREE.ShaderMaterial;

  constructor(gl: THREE.WebGLRenderer, vul: Vlakvuller, maat: number) {
    this.gl = gl; this.vul = vul; this.maat = maat;
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping } as const;
    this.kaart = new THREE.WebGLRenderTarget(maat, maat, { ...o, format: THREE.RGBAFormat }); this.diep = new THREE.WebGLRenderTarget(maat, maat, { ...o, format: THREE.RGBAFormat, depthBuffer: true });
    this.doelen = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(maat, maat, { ...o, format: THREE.RGFormat }));
    this.veeg = vul.materiaal(`uniform sampler2D uBron; uniform vec3 uStap; varying vec2 vUv;
      void main(){ vec2 a=texture(uBron,vUv).rg, q=vUv+uStap.xy; vec2 b=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?vec2(0.):texture(uBron,q).rg-uStap.z; gl_FragColor=vec4(max(a,b),0.,1.); }`,
      { uBron: { value: null }, uStap: { value: new THREE.Vector3() } });
    // De kaart heeft blokjes, dus een dakrand werpt een getande schaduw. Dwars op de zon middelen maakt die glad; een buur die veel hoger is, telt niet mee.
    this.glad = vul.materiaal(`uniform sampler2D uBron; uniform vec3 uStap; varying vec2 vUv;
      void main(){ vec2 a=texture(uBron,vUv).rg, som=a, w=vec2(1.); for(int i=1;i<5;i++) for(int k=0;k<2;k++){ vec2 b=texture(uBron,vUv+uStap.xy*float(k==0?i:-i)).rg, g=smoothstep(vec2(1.5),vec2(.4),abs(b-a))*(1.-float(i)*.17); som+=b*g; w+=g; } gl_FragColor=vec4(som/w,0.,1.); }`,
      { uBron: { value: null }, uStap: { value: new THREE.Vector3() } });
  }

  get schaduw() { return this.doelen[0].texture; }

  /** Tekent de vaste stad en de bomen van bovenaf. Dat kan maar één keer: daarna is de diepte erbij weer weg, want die kost veel geheugen. */
  teken(stad: THREE.BufferGeometry[], bomen: THREE.BufferGeometry | null, boomVertex = '') {
    const cam = new THREE.OrthographicCamera(-REGIO.half, REGIO.half, REGIO.half, -REGIO.half, 0, 200), s = new THREE.Scene();
    cam.position.set(REGIO.x, 150, -REGIO.y); cam.up.set(0, 0, -1); cam.lookAt(REGIO.x, 0, -REGIO.y); cam.updateMatrixWorld();
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec2 aPand; varying vec2 vQ; void main(){ vQ=vec2(position.y,aPand.y<-.5?-1.-mod(-aPand.y-1.,32.):aPand.x); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; varying vec2 vQ; void main(){ gl_FragColor=vec4(max(vQ.x,0.),0.,floor(vQ.y+.5),1.); }' });
    for (const g of stad) { const x = new THREE.Mesh(g, m); x.frustumCulled = false; s.add(x); }
    const oud = this.gl.getRenderTarget(), kleur = this.gl.getClearColor(new THREE.Color()), alfa = this.gl.getClearAlpha();
    this.gl.setClearColor(0, 0); this.gl.setRenderTarget(this.diep); this.gl.clear(); this.gl.render(s, cam);
    if (bomen) {
      const b = new THREE.ShaderMaterial({ ...boven('vec4(0.,vP.y,0.,0.)'), vertexShader: boomVertex, side: THREE.DoubleSide, depthTest: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uTijd: { value: 0 } } });
      const x = new THREE.Mesh(bomen, b), t = new THREE.Scene(); x.frustumCulled = false; t.add(x);
      const auto = this.gl.autoClear; this.gl.autoClear = false; this.gl.render(t, cam); this.gl.autoClear = auto; b.dispose();
    }
    this.gl.setRenderTarget(oud); this.gl.setClearColor(kleur, alfa); m.dispose();
    const over = this.vul.materiaal('uniform sampler2D uBron; void main(){ gl_FragColor=texelFetch(uBron,ivec2(gl_FragCoord.xy),0); }', { uBron: { value: this.diep.texture } }); this.vul.teken(over, this.kaart); over.dispose(); this.diep.dispose();
  }

  /** Geeft `false` als de vorige zonnestand nog niet af is. */
  zetZon(richting: THREE.Vector3, meteen = false) {
    if (this.bezig <= STAPPEN && !meteen) return false;
    this.zon.copy(richting); this.bezig = 0;
    if (meteen) while (this.bezig <= STAPPEN) this.stap();
    return true;
  }

  /** Eén stap per beeld. De oude schaduw blijft staan tot de nieuwe af is. */
  stap() {
    if (this.bezig > STAPPEN) return;
    const n = this.bezig++, plat = Math.hypot(this.zon.x, this.zon.z), u = this.veeg.uniforms, texel = (REGIO.half * 2) / this.maat;
    if (n === STAPPEN) { const [a, b, c] = this.doelen; this.doelen = [b, a, c]; return; } // stap 12 schreef in de tweede
    if (n === STAPPEN - 1) { const g = this.glad.uniforms, t = 1 / this.maat; g.uBron.value = this.doelen[2].texture; (g.uStap.value as THREE.Vector3).set((this.zon.z / plat) * t, (this.zon.x / plat) * t, 0); this.vul.teken(this.glad, this.doelen[1]); return; }
    const ver = n === 0 ? 0 : texel * 2 ** (n - 1);
    u.uBron.value = n === 0 ? this.kaart.texture : (n % 2 ? this.doelen[1] : this.doelen[2]).texture;
    (u.uStap.value as THREE.Vector3).set((this.zon.x / plat) * ver / (REGIO.half * 2), (-this.zon.z / plat) * ver / (REGIO.half * 2), (this.zon.y / plat) * ver);
    this.vul.teken(this.veeg, n % 2 ? this.doelen[2] : this.doelen[1]);
  }
}
