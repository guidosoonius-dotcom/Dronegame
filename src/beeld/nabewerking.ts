// Van gerekend licht naar filmbeeld: schaduw in hoeken en kieren, nagloed, zonnestralen door de straten, een oog dat went aan het licht, snelheidsvervaging, scherpte en kleur.
import * as THREE from 'three';
import { REGIO } from './kaartlaag';
import { toon } from './shaders/gedeeld';
import type { Vlakvuller } from './vlakvuller';

const LAGEN = 5;
// uDiep is de dieptekaart van het beeld; uKijk zijn de vier getallen uit de projectie waarmee een schermpunt weer een plek voor de camera wordt. Die plek hoort bij het midden
// van het beeldpunt waar de diepte vandaan komt: anders krijgt een muur waar je schuin langs kijkt ribbels.
const diepte = `uniform sampler2D uDiep; uniform vec4 uKijk; uniform vec2 uBereik; float ver(vec2 u){ return uBereik.x*uBereik.y/(uBereik.y-textureLod(uDiep,u,0.).r*(uBereik.y-uBereik.x)); } vec3 plek(vec2 u){ vec2 m=vec2(textureSize(uDiep,0)); u=(floor(u*m)+.5)/m; float d=ver(u); return vec3((u*2.-1.+uKijk.zw)*uKijk.xy*d,-d); }`;

export class Nabewerking {
  private readonly gl: THREE.WebGLRenderer; private readonly vul: Vlakvuller;
  private hoofd: THREE.WebGLRenderTarget | null = null;
  private lagen: THREE.WebGLRenderTarget[] = [];
  private stralenDoel: THREE.WebGLRenderTarget | null = null; private hoekDoel: THREE.WebGLRenderTarget[] = [];
  private readonly oog = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  private readonly blik; private eigen: THREE.ShaderMaterial | null = null; private readonly kleurig = { aan: false };
  private readonly omlaag; private readonly omhoog; private readonly stralen; private readonly hoeken; private readonly veeg; private readonly wen; private readonly af; private vorige = -9;
  readonly u;

  constructor(gl: THREE.WebGLRenderer, vul: Vlakvuller, gedeeld: Record<string, THREE.IUniform>) {
    this.gl = gl; this.vul = vul;
    const t = () => ({ value: null as THREE.Texture | null }), v2 = () => ({ value: new THREE.Vector2() }), v3 = () => ({ value: new THREE.Vector3() }), blik = { uDiep: t(), uKijk: { value: new THREE.Vector4() }, uBereik: v2(), uZonS: v3() }; this.blik = blik;
    this.omlaag = vul.materiaal(`uniform sampler2D uBron; uniform vec2 uTexel; uniform float uEerst; varying vec2 vUv;
      vec3 s(vec2 o){ vec3 c=min(max(texture(uBron,vUv+o*uTexel).rgb,0.),vec3(14.)); if(uEerst>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.95,2.6,l); } return c; }
      void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; gl_FragColor=vec4(c,1.); }`,
      { uBron: t(), uTexel: v2(), uEerst: { value: 0 } });
    this.omhoog = vul.materiaal(`uniform sampler2D uBron, uGrof; uniform vec2 uTexel; varying vec2 vUv;
      vec3 s(vec2 o){ return texture(uGrof,vUv+o*uTexel).rgb; }
      void main(){ vec3 c=s(vec2(0.))*4.+(s(vec2(-1.,0.))+s(vec2(1.,0.))+s(vec2(0.,-1.))+s(vec2(0.,1.)))*2.+s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)); gl_FragColor=vec4(texture(uBron,vUv).rgb+c/16.*.85,1.); }`,
      { uBron: t(), uGrof: t(), uTexel: v2() });
    const half = REGIO.half * 2, x0 = REGIO.x - REGIO.half, y0 = REGIO.y - REGIO.half;
    // loop van de camera het beeld in en tel op waar de zon de lucht raakt
    this.stralen = vul.materiaal(`${diepte} uniform sampler2D uSchaduw; uniform vec3 uCam, uZon, uX, uY, uZ; uniform float uTijd; varying vec2 vUv;
      void main(){ vec2 s=vUv*2.-1.; vec3 r=uZ+uX*s.x+uY*s.y; float l=length(r); r/=l; float ver=min(ver(vUv)*l,150.); float ruis=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), som=0., stap=ver/16.;
        for(int i=0;i<16;i++){ vec3 p=uCam+r*stap*(float(i)+ruis); vec2 uv=(vec2(p.x,-p.z)-vec2(${x0.toFixed(1)},${y0.toFixed(1)}))/${half.toFixed(1)}; vec2 z=texture(uSchaduw,uv).rg; som+=smoothstep(-.2,.3,p.y-z.x)*(.35+.65*smoothstep(-2.,1.,p.y-z.y))*exp(-max(p.y,0.)*.035); }
        float hoek=max(dot(r,uZon),0.); gl_FragColor=vec4(som/16.*(1.-exp(-ver*.017))*(.03+.62*pow(hoek,6.)+1.5*pow(hoek,30.)),0.,0.,1.); }`,
      { ...blik, uSchaduw: t(), uCam: gedeeld.uCam, uZon: gedeeld.uZon, uTijd: gedeeld.uTijd, uX: v3(), uY: v3(), uZ: v3() });
    // hoe diep ligt dit punt tussen wat eromheen staat: zestien richtingen, verdeeld over blokjes van vier bij vier
    this.hoeken = vul.materiaal(`${diepte} uniform vec2 uTexel; varying vec2 vUv;
      void main(){ float d=ver(vUv); if(d>140.){ gl_FragColor=vec4(1.,d,0.,1.); return; } vec3 p=plek(vUv), l=p-plek(vUv-vec2(uTexel.x,0.)), r=plek(vUv+vec2(uTexel.x,0.))-p, o=p-plek(vUv-vec2(0.,uTexel.y)), b=plek(vUv+vec2(0.,uTexel.y))-p;
        vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(o.z)<abs(b.z)?o:b)); ivec2 k=ivec2(gl_FragCoord.xy)&3; float a=float((k.x*5+k.y*9+(k.x^k.y)*3)&15)*.3926991, som=0.; vec2 maat=min(vec2(1.15)/(uKijk.xy*2.*d),vec2(.16)); float eps=.008+d*.0014;
        for(int i=0;i<10;i++){ float s=(float(i)+.6)/10., h=a+float(i)*2.3999632; vec3 v=plek(vUv+vec2(cos(h),sin(h))*maat*s*sqrt(s))-p; float q=dot(v,v); som+=max(dot(v,n)-eps,0.)*inversesqrt(q+.012)*max(1.-q*.55,0.); }
        float ao=1.-min(som*.13,.72); gl_FragColor=vec4(mix(ao,1.,smoothstep(70.,140.,d)),d,0.,1.); }`,
      { ...blik, uTexel: v2() });
    // een vak van precies vier bij vier veegt het patroon weg; wat veel dichterbij of verder weg ligt telt niet mee
    this.veeg = vul.materiaal(`uniform sampler2D uBron; uniform vec2 uTexel; varying vec2 vUv;
      void main(){ float d=textureLod(uBron,vUv,0.).g, som=0., w=1e-4; for(int i=0;i<4;i++){ vec2 h=texture(uBron,vUv+vec2(i<2?-1.5:.5,(i&1)==0?-1.5:.5)*uTexel).rg; float g=1./(1.+abs(h.y-d)/d*30.); som+=h.x*g; w+=g; } gl_FragColor=vec4(som/w,d,0.,1.); }`,
      { uBron: t(), uTexel: v2() });
    // één beeldpunt dat onthoudt hoeveel van de zon te zien is en hoe licht het beeld is; het loopt achter, zoals een oog
    this.wen = vul.materiaal(`${diepte} uniform sampler2D uHoofd; uniform vec3 uZonS; uniform float uMeng, uBel, uEffen; varying vec2 vUv;
      void main(){ float z=0., l=0.; if(uZonS.z>0.) for(int i=0;i<16;i++){ float a=float(i)*2.3999632, r=sqrt((float(i)+.5)/16.)*.022; vec2 u=uZonS.xy+vec2(cos(a)*r*uKijk.y/uKijk.x,sin(a)*r); z+=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?0.:step(1000.,ver(u)); }
        for(int i=0;i<36;i++){ vec2 u=(vec2(float(i%6),float(i/6))+.5)/6.; vec3 c=min(max(textureLod(uHoofd,u,0.).rgb,0.),vec3(4.)); l+=log(dot(c,vec3(.25,.6,.15))*uBel+.02); }
        gl_FragColor=vec4(z/16.,uEffen>.5?1.:clamp(pow(.38/exp(l/36.),.30),.80,1.42),0.,uMeng); }`, // op de witte kaart ligt het licht vast
      { ...blik, uHoofd: t(), uMeng: { value: 1 }, uBel: gedeeld.uBel, uEffen: gedeeld.uEffen });
    Object.assign(this.wen, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.af = vul.materiaal(`uniform sampler2D uHoofd, uGloedT, uStraalT, uHoekT, uOog; uniform vec2 uTexel, uDoel, uPunt; uniform vec3 uZonK, uZonS; uniform float uHoekAan, uKleurig, uStralen, uBel, uTijd, uSnel, uSneeuw, uVervaag, uFlits, uScherp; uniform vec2 uFilm; varying vec2 vUv;
      ${diepte} ${toon}
      float vlek(vec2 p, float r){ return smoothstep(r,r*.72,length(p)); }
      void main(){ vec2 c=vUv-uDoel; float r=dot(c,c); vec3 k=texture(uHoofd,vUv).rgb; vec4 oog=texture(uOog,vec2(.5));
        vec3 b=(texture(uHoofd,vUv+vec2(uPunt.x,0.)).rgb+texture(uHoofd,vUv-vec2(uPunt.x,0.)).rgb+texture(uHoofd,vUv+vec2(0.,uPunt.y)).rgb+texture(uHoofd,vUv-vec2(0.,uPunt.y)).rgb)*.25; k=max(k+clamp((k-b)*uScherp,-k*.22,k*.30),0.);
        if(uVervaag>.5&&uSnel>.01){ float kracht=uSnel*smoothstep(.05,.38,r)*.055; if(kracht>.0005){ for(int i=1;i<6;i++) k+=min(texture(uHoofd,vUv-c*kracht*float(i)/5.).rgb,vec3(12.)); k/=6.; } }
        vec2 t=uTexel*.5; float d=ver(vUv); if(uHoekAan>.5){ float som=0., w=1e-4; for(int i=0;i<4;i++){ vec2 h=textureLod(uHoekT,vUv+vec2(i<2?-t.x:t.x,(i&1)==0?-t.y:t.y),0.).rg; float g=1./(1.+abs(h.y-d)/d*60.)+.001; som+=h.x*g; w+=g; } k*=mix(vec3(1.),pow(vec3(som/w),vec3(.94,1.,1.05)),.88); }
        t=uTexel*2.; vec3 s=(texture(uStraalT,vUv+vec2(t.x,t.y)).rgb+texture(uStraalT,vUv+vec2(-t.x,t.y)).rgb+texture(uStraalT,vUv+vec2(t.x,-t.y)).rgb+texture(uStraalT,vUv-t).rgb)*.25; if(uKleurig<.5) s=s.rrr;
        k+=uZonK*s*uStralen*.36; k+=texture(uGloedT,vUv).rgb*mix(.042,.15,uSneeuw);
        if(uZonS.z>0.&&oog.r>.004){ // de zon schijnt in de lens: een gloed, een zachte ring en een paar vlekken op de lijn door het midden
          vec2 m=vec2(uKijk.x/uKijk.y,1.), z=(uZonS.xy-.5)*m, p=(vUv-.5)*m; float l=length(p-z), a=atan(p.y-z.y,p.x-z.x), f=oog.r*uZonS.z*(1.-uSneeuw*.75); vec3 g=uZonK*(.012/(l*l*40.+.045)+.022*pow(max(1.-l*2.1,0.),3.)*(.6+.4*sin(a*9.+1.)*sin(a*5.)))*.5;
          g+=vec3(.55,.34,.16)*vlek(p+z*.36,.035)*.10+vec3(.20,.36,.30)*vlek(p+z*.62,.075)*.055+vec3(.40,.24,.36)*vlek(p+z*1.15,.12)*.045+vec3(.45,.30,.14)*smoothstep(.020,.0,abs(length(p+z*.20)-.21))*.030; k+=g*f; }
        k*=oog.g; vec3 g=toon(k); g*=1.-.20*smoothstep(.14,.66,dot(vUv-.5,vUv-.5)*1.25);
        float l=dot(g,vec3(.25,.6,.15)); g+=(1.-uSneeuw)*mix(vec3(-.006,.001,.008),vec3(.012,.003,-.016),smoothstep(.12,.72,l))*smoothstep(0.,.10,l)*smoothstep(1.,.8,l); // koele schaduw, warm licht
        g+=(fract(sin(dot(gl_FragCoord.xy+uTijd,vec2(12.9898,78.233)))*43758.5453)-.5)*.016; g=mix(g,vec3(1.),uFlits); gl_FragColor=vec4(g,1.); }`,
      { ...blik, uHoofd: t(), uGloedT: t(), uStraalT: t(), uHoekT: t(), uHoekAan: { value: 1 }, uKleurig: { value: 0 }, uOog: { value: this.oog.texture }, uTexel: v2(), uPunt: v2(), uDoel: { value: new THREE.Vector2(0.5, 0.5) }, uSnel: { value: 0 }, uVervaag: { value: 1 }, uFlits: { value: 0 }, uScherp: { value: 0.42 }, uZonK: gedeeld.uZonK, uStralen: gedeeld.uStralen, uBel: gedeeld.uBel, uFilm: gedeeld.uFilm, uTijd: gedeeld.uTijd, uSneeuw: gedeeld.uSneeuw });
    this.u = this.af.uniforms;
  }

  maat(b: number, h: number, monsters: number) {
    this.weg();
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false } as const, half = [Math.max(2, b >> 1), Math.max(2, h >> 1)] as const, kwart = [Math.max(2, b >> 2), Math.max(2, h >> 2)] as const;
    const diep = new THREE.DepthTexture(b, h, THREE.UnsignedInt248Type); diep.format = THREE.DepthStencilFormat;
    this.hoofd = new THREE.WebGLRenderTarget(b, h, { ...o, depthBuffer: true, stencilBuffer: true, samples: monsters, depthTexture: diep });
    for (let i = 1; i <= LAGEN; i++) for (let k = 0; k < (i < LAGEN ? 2 : 1); k++) this.lagen.push(new THREE.WebGLRenderTarget(Math.max(2, b >> i), Math.max(2, h >> i), o)); // per maat één voor omlaag en één voor omhoog
    this.stralenDoel = new THREE.WebGLRenderTarget(...kwart, { ...o, format: THREE.RedFormat }); this.hoekDoel = [0, 1].map(() => new THREE.WebGLRenderTarget(...half, { ...o, format: THREE.RGFormat })); this.vorige = -9;
  }
  weg() { this.hoofd?.depthTexture?.dispose(); this.hoofd?.dispose(); this.stralenDoel?.dispose(); this.hoekDoel.forEach(l => l.dispose()); this.lagen.forEach(l => l.dispose()); this.lagen = []; this.hoekDoel = []; this.hoofd = this.stralenDoel = null; }
  /** Stralen in kleur, voor een zaal met gebrandschilderd glas. De plek van de camera en de diepte van het beeld worden hier ingevuld. */
  voegStralen(glsl: string, uniforms: Record<string, THREE.IUniform>) { const { uX, uY, uZ } = this.stralen.uniforms; this.eigen = this.vul.materiaal(`${diepte} ${glsl}`, { ...this.blik, ...uniforms, uX, uY, uZ }); return this.kleurig; }
  /** Na een sprong van de camera went het oog meteen. */
  opnieuw() { this.vorige = -9; }

  teken(scene: THREE.Scene, cam: THREE.PerspectiveCamera, schaduw: THREE.Texture, zon: THREE.Vector3, tijd: number, uit: THREE.WebGLRenderTarget | null = null, hoeken = true) {
    const kleur = this.kleurig.aan && !!this.eigen; if (kleur && this.stralenDoel!.texture.format === THREE.RedFormat) { const { width, height } = this.stralenDoel!; this.stralenDoel!.dispose(); this.stralenDoel = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false }); }
    const h = this.hoofd!, gl = this.gl, vul = this.vul, L = this.lagen, S = this.stralenDoel!, [H, G] = this.hoekDoel, a = this.af.uniforms, P = cam.projectionMatrix.elements;
    gl.setRenderTarget(h); gl.render(scene, cam); gl.setRenderTarget(uit);
    a.uDiep.value = h.depthTexture; a.uKijk.value.set(1 / P[0], 1 / P[5], P[8], P[9]); a.uBereik.value.set(cam.near, cam.far); // de andere stappen delen deze waarden
    const z = plekZon.copy(zon).transformDirection(cam.matrixWorldInverse), voor = -z.z; (a.uZonS.value as THREE.Vector3).set(voor > 0.05 ? ((z.x / voor) * P[0] - P[8]) * 0.5 + 0.5 : 9, voor > 0.05 ? ((z.y / voor) * P[5] - P[9]) * 0.5 + 0.5 : 9, 0);
    const zs = a.uZonS.value as THREE.Vector3, buiten = Math.max(Math.abs(zs.x - 0.5), Math.abs(zs.y - 0.5)); zs.z = buiten < 0.6 ? Math.min(1, (0.6 - buiten) * 8) : 0;
    const o = this.omlaag.uniforms, p = this.omhoog.uniforms;
    let bron = h as THREE.WebGLRenderTarget;
    for (let i = 0; i < LAGEN; i++) { const doel = L[i * 2]; o.uBron.value = bron.texture; o.uTexel.value.set(1 / bron.width, 1 / bron.height); o.uEerst.value = i ? 0 : 1; vul.teken(this.omlaag, doel); bron = doel; }
    for (let i = LAGEN - 2; i >= 0; i--) { p.uBron.value = L[i * 2].texture; p.uGrof.value = bron.texture; p.uTexel.value.set(1 / bron.width, 1 / bron.height); vul.teken(this.omhoog, L[i * 2 + 1]); bron = L[i * 2 + 1]; }
    const s = this.stralen.uniforms, m = cam.matrixWorld.elements, ty = 1 / P[5], tx = 1 / P[0];
    s.uSchaduw.value = schaduw; s.uX.value.set(m[0], m[1], m[2]).multiplyScalar(tx); s.uY.value.set(m[4], m[5], m[6]).multiplyScalar(ty); s.uZ.value.set(-m[8], -m[9], -m[10]).addScaledVector(s.uX.value, P[8]).addScaledVector(s.uY.value, P[9]);
    a.uKleurig.value = kleur ? 1 : 0; vul.teken(kleur ? this.eigen! : this.stralen, S);
    a.uHoekAan.value = hoeken ? 1 : 0; if (hoeken) { this.hoeken.uniforms.uTexel.value.set(1 / H.width, 1 / H.height); vul.teken(this.hoeken, G); this.veeg.uniforms.uBron.value = G.texture; this.veeg.uniforms.uTexel.value.set(1 / H.width, 1 / H.height); vul.teken(this.veeg, H); }
    const w = this.wen.uniforms, dt = tijd - this.vorige; w.uHoofd.value = h.texture; w.uMeng.value = dt < 0 || dt > 0.5 ? 1 : 1 - Math.exp(-dt * 3.2); this.vorige = tijd; vul.teken(this.wen, this.oog);
    a.uHoofd.value = h.texture; a.uGloedT.value = bron.texture; a.uStraalT.value = S.texture; a.uHoekT.value = H.texture; a.uTexel.value.set(1 / H.width, 1 / H.height); a.uPunt.value.set(1 / h.width, 1 / h.height);
    vul.teken(this.af, uit);
  }
}
const plekZon = new THREE.Vector3();
