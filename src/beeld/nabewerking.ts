// Van gerekend licht naar filmbeeld: nagloed, zonnestralen door de straten, snelheidsvervaging, kleur en vignet.
import * as THREE from 'three';
import { REGIO } from './kaartlaag';
import type { Vlakvuller } from './vlakvuller';

const LAGEN = 5;

export class Nabewerking {
  private readonly gl: THREE.WebGLRenderer; private readonly vul: Vlakvuller;
  private hoofd: THREE.WebGLRenderTarget | null = null;
  private lagen: THREE.WebGLRenderTarget[] = [];
  private stralenDoel: THREE.WebGLRenderTarget | null = null;
  private readonly omlaag; private readonly omhoog; private readonly stralen; private readonly af;
  readonly u;

  constructor(gl: THREE.WebGLRenderer, vul: Vlakvuller, gedeeld: Record<string, THREE.IUniform>) {
    this.gl = gl; this.vul = vul;
    const t = () => ({ value: null as THREE.Texture | null }), v2 = () => ({ value: new THREE.Vector2() });
    this.omlaag = vul.materiaal(`uniform sampler2D uBron; uniform vec2 uTexel; uniform float uEerst; varying vec2 vUv;
      vec3 s(vec2 o){ vec3 c=min(texture(uBron,vUv+o*uTexel).rgb,vec3(24.)); if(uEerst>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.75,2.2,l); } return c; }
      void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; gl_FragColor=vec4(c,1.); }`,
      { uBron: t(), uTexel: v2(), uEerst: { value: 0 } });
    this.omhoog = vul.materiaal(`uniform sampler2D uBron, uGrof; uniform vec2 uTexel; varying vec2 vUv;
      vec3 s(vec2 o){ return texture(uGrof,vUv+o*uTexel).rgb; }
      void main(){ vec3 c=s(vec2(0.))*4.+(s(vec2(-1.,0.))+s(vec2(1.,0.))+s(vec2(0.,-1.))+s(vec2(0.,1.)))*2.+s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)); gl_FragColor=vec4(texture(uBron,vUv).rgb+c/16.*.85,1.); }`,
      { uBron: t(), uGrof: t(), uTexel: v2() });
    const half = REGIO.half * 2, x0 = REGIO.x - REGIO.half, y0 = REGIO.y - REGIO.half;
    // loop van de camera het beeld in en tel op waar de zon de lucht raakt
    this.stralen = vul.materiaal(`uniform sampler2D uHoofd, uSchaduw; uniform vec3 uCam, uZon, uX, uY, uZ; uniform float uTijd; varying vec2 vUv;
      void main(){ vec2 s=vUv*2.-1.; vec3 r=uZ+uX*s.x+uY*s.y; float l=length(r); r/=l; float ver=min(texture(uHoofd,vUv).a,130.); float ruis=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), som=0., stap=ver/16.;
        for(int i=0;i<16;i++){ vec3 p=uCam+r*stap*(float(i)+ruis); vec2 uv=(vec2(p.x,-p.z)-vec2(${x0.toFixed(1)},${y0.toFixed(1)}))/${half.toFixed(1)}; vec2 z=texture(uSchaduw,uv).rg; som+=smoothstep(-.2,.3,p.y-z.x)*(.35+.65*smoothstep(-2.,1.,p.y-z.y))*exp(-max(p.y,0.)*.035); }
        float hoek=max(dot(r,uZon),0.); gl_FragColor=vec4(som/16.*(1.-exp(-ver*.017))*(.10+.9*pow(hoek,4.)+1.2*pow(hoek,24.)),0.,0.,1.); }`,
      { uHoofd: t(), uSchaduw: t(), uCam: gedeeld.uCam, uZon: gedeeld.uZon, uTijd: gedeeld.uTijd, uX: { value: new THREE.Vector3() }, uY: { value: new THREE.Vector3() }, uZ: { value: new THREE.Vector3() } });
    this.af = vul.materiaal(`uniform sampler2D uHoofd, uGloedT, uStraalT; uniform vec2 uTexel, uDoel; uniform vec3 uZonK, uGloed; uniform float uStralen, uBel, uTijd, uSnel, uSneeuw, uVervaag, uFlits; varying vec2 vUv;
      vec3 schouder(vec3 x){ float h=max(x.r,max(x.g,x.b)); return h>.8?x*(.8+.62*log(h/.8+1e-6))/h:x; }
      vec3 film(vec3 x){ x*=uBel; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 c=vUv-uDoel; float r=dot(c,c); vec3 k=texture(uHoofd,vUv).rgb;
        if(uVervaag>.5&&uSnel>.01){ float kracht=uSnel*smoothstep(.05,.38,r)*.055; for(int i=1;i<6;i++) k+=min(texture(uHoofd,vUv-c*kracht*float(i)/5.).rgb,vec3(12.)); k/=6.; }
        vec2 t=uTexel; float s=(texture(uStraalT,vUv+vec2(t.x,t.y)).r+texture(uStraalT,vUv+vec2(-t.x,t.y)).r+texture(uStraalT,vUv+vec2(t.x,-t.y)).r+texture(uStraalT,vUv-t).r)*.25;
        k+=uZonK*s*uStralen*.55; k+=texture(uGloedT,vUv).rgb*mix(.10,.16,uSneeuw); k=mix(vec3(dot(k,vec3(.32,.5,.18))),k,mix(.89,.96,uSneeuw)); k=film(schouder(k*.72));
        // kleur: schaduwen iets naar blauwgroen, lichten naar goud
        float l=dot(k,vec3(.3,.6,.1)); vec3 g=mix(k*mix(vec3(.93,1.0,1.06),vec3(1.05,1.0,.94),smoothstep(.08,.7,l)),k,uSneeuw); g=mix(vec3(l),g,mix(1.14,1.04,uSneeuw)); 
        g*=1.-.34*smoothstep(.12,.62,dot(vUv-.5,vUv-.5)*1.25); g=pow(max(g,0.),vec3(1./2.2)); g+=(fract(sin(dot(gl_FragCoord.xy+uTijd,vec2(12.9898,78.233)))*43758.5453)-.5)*.014; g=mix(g,vec3(1.),uFlits);
        gl_FragColor=vec4(g,1.); }`,
      { uHoofd: t(), uGloedT: t(), uStraalT: t(), uTexel: v2(), uDoel: { value: new THREE.Vector2(0.5, 0.5) }, uSnel: { value: 0 }, uVervaag: { value: 1 }, uFlits: { value: 0 }, uZonK: gedeeld.uZonK, uGloed: gedeeld.uGloed, uStralen: gedeeld.uStralen, uBel: gedeeld.uBel, uTijd: gedeeld.uTijd, uSneeuw: gedeeld.uSneeuw });
    this.u = this.af.uniforms;
  }

  maat(b: number, h: number, monsters: number) {
    this.weg();
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false } as const;
    this.hoofd = new THREE.WebGLRenderTarget(b, h, { ...o, depthBuffer: true, stencilBuffer: true, samples: monsters });
    for (let i = 1; i <= LAGEN; i++) for (let k = 0; k < (i < LAGEN ? 2 : 1); k++) this.lagen.push(new THREE.WebGLRenderTarget(Math.max(2, b >> i), Math.max(2, h >> i), o)); // per maat één voor omlaag en één voor omhoog
    this.stralenDoel = new THREE.WebGLRenderTarget(Math.max(2, b >> 2), Math.max(2, h >> 2), { ...o, format: THREE.RedFormat });
  }
  weg() { this.hoofd?.dispose(); this.stralenDoel?.dispose(); this.lagen.forEach(l => l.dispose()); this.lagen = []; this.hoofd = this.stralenDoel = null; }

  teken(scene: THREE.Scene, cam: THREE.PerspectiveCamera, schaduw: THREE.Texture, uit: THREE.WebGLRenderTarget | null = null) {
    const h = this.hoofd!, gl = this.gl, vul = this.vul, L = this.lagen, S = this.stralenDoel!;
    gl.setRenderTarget(h); gl.render(scene, cam); gl.setRenderTarget(uit);
    const o = this.omlaag.uniforms, p = this.omhoog.uniforms;
    let bron = h as THREE.WebGLRenderTarget;
    for (let i = 0; i < LAGEN; i++) { const doel = L[i * 2]; o.uBron.value = bron.texture; o.uTexel.value.set(1 / bron.width, 1 / bron.height); o.uEerst.value = i ? 0 : 1; vul.teken(this.omlaag, doel); bron = doel; }
    for (let i = LAGEN - 2; i >= 0; i--) { p.uBron.value = L[i * 2].texture; p.uGrof.value = bron.texture; p.uTexel.value.set(1 / bron.width, 1 / bron.height); vul.teken(this.omhoog, L[i * 2 + 1]); bron = L[i * 2 + 1]; }
    const s = this.stralen.uniforms, m = cam.matrixWorld.elements, ty = Math.tan((cam.fov * Math.PI) / 360), tx = ty * cam.aspect;
    s.uHoofd.value = h.texture; s.uSchaduw.value = schaduw; s.uX.value.set(m[0], m[1], m[2]).multiplyScalar(tx); s.uY.value.set(m[4], m[5], m[6]).multiplyScalar(ty); s.uZ.value.set(-m[8], -m[9], -m[10]); if (cam.view?.enabled) s.uZ.value.addScaledVector(s.uX.value, (2 * cam.view.offsetX) / cam.view.width);
    vul.teken(this.stralen, S);
    const a = this.af.uniforms; a.uHoofd.value = h.texture; a.uGloedT.value = bron.texture; a.uStraalT.value = S.texture; a.uTexel.value.set(1 / S.width, 1 / S.height);
    vul.teken(this.af, uit);
  }
}
