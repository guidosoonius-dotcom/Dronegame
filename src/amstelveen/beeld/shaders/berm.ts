// Riet en gras: foto's op rechtopstaande vlakken, die meebuigen met de wind en opgloeien als de zon erachter staat.
import { gedeeld } from '../../../beeld/shaders/gedeeld';

const bermOp = /* glsl */ `uniform sampler2DArray uBerm; uniform float uHard;
vec4 bermOp(vec2 u, float l, float ruim){ vec2 d=fwidth(u)*512.; float fijn=max(0.,log2(max(max(d.x,d.y),1e-4))); vec4 t=texture(uBerm,vec3(u,l)); t.a*=1.+fijn*ruim; t.a=uHard>.5?step(.42,t.a):clamp((t.a-.42)/max(fwidth(t.a),.02)+.5,0.,1.); return t; }`;
/** Vlakken die aan twee kanten licht vangen: gewoon zonlicht, en licht dat door het blad heen komt. */
const belicht = /* glsl */ `
vec3 halm(vec3 b, vec3 p, vec3 V, float hoog, float lot){ vec3 n=normalize(vec3(cos(lot*21.),1.5,sin(lot*21.))), v=volume(p+vec3(0.,.8,0.)); float zon=zonOp(p+uZon*.2+vec3(0.,.2,0.),vec3(0.),p+uZon*.6+vec3(0.,.3,0.),.1), tegen=max(dot(V,uZon),0.), diep=mix(.34,1.,hoog);
  return b*(uZonK*zon*(.16+.30*max(dot(n,uZon),0.))*diep+omgeving(n)*(v.x*1.05+.04)*diep+uKaats*v.y*.5*diep+uKaars*v.z*.4+lampOp(n,p))+b*vec3(1.2,1.02,.62)*uZonK*zon*(.05+.62*tegen*tegen*tegen)*mix(.2,1.,hoog); }`;

export const riet = {
  vertexShader: /* glsl */ `attribute vec4 aRiet; varying vec3 vP; varying vec2 vK; flat varying float vLot; uniform float uTijd, uEffen;
void main(){ float lot=aRiet.w, a=lot*3.14159+position.z*1.5, m=aRiet.z*step(uEffen,.5), h=uv.y, hoog=2.05*m, w=uTijd*1.25+aRiet.x*.31-aRiet.y*.22, vlaag=sin(w)+.45*sin(w*2.3+lot*6.)+.22*sin(w*5.1+position.x*4.+lot*9.);
  vec3 p=vec3(aRiet.x,-1.18,-aRiet.y)+vec3(cos(a),0.,sin(a))*position.x*2.42*m+vec3(0.,h*hoog,0.); p.xz+=vec2(.83,-.55)*(.09+.06*vlaag)*h*h*hoog; vP=p; vLot=lot; vK=vec2(fract(lot*7.)>.5?uv.x:1.-uv.x,1.-h); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + bermOp + belicht + /* glsl */ `varying vec3 vP; varying vec2 vK; flat varying float vLot;
void main(){ vec3 p=vP, V=normalize(p-uCam), vlak=normalize(cross(dFdx(p),dFdy(p))); vec4 t=bermOp(vK,0.,.42); t.a*=smoothstep(.06,.30,abs(dot(vlak,V))); if(t.a<.03) discard; else { float hoog=1.-vK.y; // tussen de halmen door hoeft er niets uitgerekend te worden
  vec3 b=uitFoto(t.rgb)*mix(vec3(1.10,.98,.70),vec3(.74,1.,.62),smoothstep(.45,.95,h1(vLot*31.))*(1.-smoothstep(.55,.85,hoog)))*(.82+.34*h1(vLot*17.)); if(uSneeuw>.5) b=mix(mix(vec3(dot(b,vec3(.33))),b,.6)*1.1,vec3(.86,.89,.96),smoothstep(.55,.95,hoog+(t.g-.5)*.5)*.75);
  gl_FragColor=vec4(af(mist(halm(b,p,V,smoothstep(.0,.62,hoog),vLot),p),p).rgb,uHard>.5?1.:t.a); } }`,
};

/** De pollen gras lopen met de camera mee. Elke pol zoekt zelf op of er op zijn plek gras ligt, hoe hoog de grond daar is, en of het gemaaid is of ruig. */
export const VELD = { rij: 54, stap: 0.74, voor: 13 };
const VER = (VELD.rij / 2 - 1) * VELD.stap;
export const gras = {
  vertexShader: gedeeld.replace(/vec3 stof\([\s\S]*?(?=\n\/\/ De hemel is een foto)/, '') + /* glsl */ `attribute vec2 aCel; varying vec3 vP; varying vec2 vK; flat varying vec4 vPol; uniform vec2 uVeld;
void main(){ vec2 c=floor(uVeld/${VELD.stap.toFixed(2)})+aCel, lot=vec2(h2(c),h2(c+71.3)), e=(c+lot)*${VELD.stap.toFixed(2)}; vec3 q=vec3(e.x,0.,e.y); vec2 k=kaart(q), noord=vec2(e.x,-e.y); vec3 g=textureLod(uGrond,k,0.).rgb;
  vec3 kk=textureLod(uKaart,regio(q),0.).rgb; float h=kk.r, dh=max(abs(textureLod(uKaart,regio(q+vec3(.6,0.,0.)),0.).r-h),abs(textureLod(uKaart,regio(q+vec3(0.,0.,.6)),0.).r-h)), nat=max(max(textureLod(uGrond,kaart(q+vec3(1.3,0.,0.)),0.).r,textureLod(uGrond,kaart(q-vec3(1.3,0.,0.)),0.).r),max(textureLod(uGrond,kaart(q+vec3(0.,0.,1.3)),0.).r,textureLod(uGrond,kaart(q-vec3(0.,0.,1.3)),0.).r));
  float ruig=max(max(smoothstep(.55,.68,wolk(noord*.045+3.)),smoothstep(.4,.6,nat)),smoothstep(.4,1.2,h)*.8*smoothstep(.30,.5,wolk(noord*.11+8.))), kan=max(step(kk.b,.5),step(h,.1))*step(.25,ruig)*step(.47,wolk(noord*.62+5.))*step(.62,g.g)*step(g.r,.2)*step(dh,.36)*step(h,7.6)*step(max(abs(k.x-.5),abs(k.y-.5)),.495)*(1.-step(.5,uEffen))*(1.-uSneeuw*step(.45,lot.y));
  float maat=(.12+.36*ruig)*(.55+.80*lot.x*lot.x)*kan*smoothstep(${VER.toFixed(1)},${(VER * 0.6).toFixed(1)},distance(e,uVeld))*smoothstep(.55,1.5,distance(vec3(e.x,h,e.y),uCam)), a=lot.y*6.2832+position.z*1.5, w=uTijd*1.7+e.x*.6+e.y*.4;
  vec3 p=vec3(e.x,max(h,0.)-.015,e.y)+vec3(cos(a),0.,sin(a))*position.x*maat*1.55+vec3(0.,uv.y*maat,0.); p.xz+=vec2(.83,-.55)*(.10+.10*sin(w)+.05*sin(w*2.7+lot.x*9.))*uv.y*uv.y*maat; vP=p; vK=vec2(lot.x>.5?uv.x:1.-uv.x,1.-uv.y); vPol=vec4(lot,ruig,maat); gl_Position=maat<.02?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + bermOp + belicht + /* glsl */ `varying vec3 vP; varying vec2 vK; flat varying vec4 vPol;
void main(){ vec3 p=vP, V=normalize(p-uCam); vec4 t=bermOp(vK,1.,.24); if(t.a<.03) discard; else { float hoog=1.-vK.y; vec2 e=vec2(p.x,-p.z); float w=wolk(e*.09), wf=wolk(e*.7);
  vec3 grond=mix(C(88.,108.,44.),C(126.,126.,60.),smoothstep(.35,.7,wf*.6+w*.4))*(.80+.4*w), b=uitFoto(t.rgb), eigen=mix(b*vec3(.46,.52,.24)*(.7+.6*vPol.x),b*vec3(.95,.72,.34),step(.66,vPol.y)*vPol.z); b=mix(grond*(.45+1.5*dot(b,vec3(.3,.6,.1))),eigen,.7*vPol.z*smoothstep(.06,.5,hoog)); if(uSneeuw>.5) b=mix(b*vec3(1.2,1.,.9),vec3(.86,.89,.96),smoothstep(.2,.8,hoog)*.7);
  gl_FragColor=vec4(af(mist(halm(b,p,V,smoothstep(-.35,.7,hoog),vPol.x),p),p).rgb,uHard>.5?1.:t.a); } }`,
};
