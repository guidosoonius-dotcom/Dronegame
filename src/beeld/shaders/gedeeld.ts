// Wat alle shaders delen: ruis, lucht, licht en mist. Er wordt gerekend met echt licht (HDR); de nabewerking maakt er schermkleur van.
// De alfa van elk beeldpunt bewaart de afstand tot de camera. Daar gebruikt de nabewerking het voor de zonnestralen.
import { REGIO } from '../kaartlaag';

export const KAART = { x: -396, y: -388, maat: 816 };
const f = (v: number) => v.toFixed(3);

/** Van echt licht naar schermkleur. De kromme werkt op de helderheid, zodat donkere steen zijn eigen kleur houdt en niet dieprood wordt. */
export const toon = /* glsl */ `
vec3 schouder(vec3 x){ float h=max(x.r,max(x.g,x.b)); return h>.55?x*(.55+.47*log(h/.55))/h:x; }
vec3 film(vec3 x){ return clamp((x*(2.51*x+.09))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 toon(vec3 k){ k=schouder(k*.72)*uBel; float m=max(k.r,max(k.g,k.b))+1e-5; vec3 a=k/m*film(vec3(m)); k=mix(a,film(k),mix(.42,.72,smoothstep(.45,1.2,m)));
  float l=dot(k,vec3(.25,.6,.15)); k*=1.+.5*smoothstep(.17,.0,l); float licht=smoothstep(.05,.6,l); k=mix(vec3(l),k,mix(mix(.80,1.06,licht),1.,uSneeuw)); // schaduw iets grijzer
  return mix(k*mix(vec3(.95,1.,1.08),vec3(1.04,1.,.94),licht)+vec3(.0022,.0034,.0068)*(1.-licht),k,uSneeuw); }`;

export const gedeeld = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2DArray;
uniform sampler2DArray uPlaat;
uniform sampler2D uVolume, uSchaduw, uKaart, uGrond, uWolken;
uniform vec3 uZon, uCam, uZonK, uBoven, uMidden, uOnder, uGloed, uWolk, uWolkS, uHemel, uLaag, uKaats, uKaars, uMist;
uniform float uTijd, uSneeuw, uLampen, uBel, uDirect, uZwaai;
#define C(r,g,b) pow(vec3(r,g,b)/255., vec3(2.2))

float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float ruis(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float wolk(vec2 p){ return ruis(p)*.55+ruis(p*2.3)*.3+ruis(p*5.1)*.15; }

vec3 steenkleur(float z, float jaar){ float a=h1(z*1.7+.3), b=h1(z*3.1+7.);
  vec3 k = a<.20?C(176.,116.,94.): a<.36?C(154.,112.,98.): a<.48?C(190.,134.,106.): a<.57?C(164.,140.,124.): a<.66?C(190.,158.,118.): a<.84?C(232.,224.,208.): a<.92?C(220.,202.,166.): C(168.,172.,168.);
  return k*(.88+.24*b); }
float isSteen(float z){ return step(h1(z*1.7+.3),.66); }

// Geschilderde texturen (src/beeld/platen.ts). Muren en daken zijn zo gemaakt dat hun gemiddelde 1 is: de kleur komt van het pand.
vec3 plaat(vec2 uv, float l){ return pow(texture(uPlaat,vec3(uv,l)).rgb,vec3(2.2)); }
vec3 plaatFijn(vec2 uv, float l, float px){ return pow(textureLod(uPlaat,vec3(uv,l),max(0.,log2(px*512.))).rgb,vec3(2.2)); }

vec3 hemelBasis(vec3 d){ float h=max(d.y,0.), z=max(dot(d,uZon),0.);
  vec3 c=mix(uOnder,uMidden,smoothstep(0.,.16,h)); c=mix(c,uBoven,smoothstep(.10,.75,h));
  return c+uGloed*(pow(z,5.)*.16+pow(z,40.)*.40); }
vec2 opKoepel(vec3 d){ return vec2(atan(d.x,-d.z)/6.2831853+.5, sqrt(clamp(d.y,0.,1.))); }
vec3 hemel(vec3 d){ vec3 c=hemelBasis(d); vec4 w=texture(uWolken,opKoepel(d)); float z=max(dot(d,uZon),0.);
  vec3 k=mix(uWolkS,uWolk*(1.+.35*pow(z,4.)),w.g); k=mix(k,c,.10+.42*smoothstep(.16,.0,d.y)); k+=uGloed*w.b*pow(z,5.)*.8;
  return mix(c,k,w.r*smoothstep(.0,.06,d.y)); }

vec3 volLaag(vec2 g, float k){ return texture(uVolume,(vec2(mod(k,4.),floor(k*.25+.01))*408.+clamp(g,.5,407.5))/1632.).rgb; }
// x open lucht, y weerkaatste zon, z kaarslicht; vooraf berekend door tools/stad/licht.py
vec3 volume(vec3 p){ vec2 g=vec2(p.x-(${KAART.x}.),-p.z-(${KAART.y}.))*.5; float k=clamp((-.7+sqrt(.49+.4*max(p.y,0.)))/.2,0.,14.999), i=floor(k);
  vec3 v=mix(volLaag(g,i),volLaag(g,i+1.),k-i); return v*v*vec3(.66,.25,1.05)*vec3(1.55,1.,1.); }

vec2 kaart(vec3 p){ return vec2(p.x-(${KAART.x}.), -p.z-(${KAART.y}.))/${KAART.maat}.; }
vec2 regio(vec3 p){ return (vec2(p.x,-p.z)-vec2(${f(REGIO.x - REGIO.half)},${f(REGIO.y - REGIO.half)}))/${f(REGIO.half * 2)}; }
float zonlicht(vec3 p, vec3 n, float bias){ vec3 q=p+n*.6; vec2 uv=regio(q), r=abs(uv-.5)*2.; float rand=smoothstep(1.,.94,max(r.x,r.y)); if(rand<=0.) return 1.;
  vec2 z=texture(uSchaduw,uv).rg; float a=smoothstep(-.14,.14,p.y+bias-z.r), b=smoothstep(-2.6,.9,p.y+bias-z.g);
  float blad=smoothstep(.30,.62,ruis(p.xz*1.7+p.y)*.6+ruis(p.xz*4.3-p.y*2.)*.4); b=mix(b,1.,(1.-b)*blad*.75);
  return mix(1.,a*b,rand); }

// v: uitkomst van volume() iets voor het vlak
vec3 schijn(vec3 n, vec3 p, vec3 v, float zon){ float z=max(dot(n,uZon),0.);
  vec3 amb=mix(uLaag,uHemel,n.y*.5+.5)*v.x*(.72+.28*n.y+.0);
  float tegen=.62+.38*dot(n,normalize(vec3(-uZon.x,.15,-uZon.z))); // weerkaatst licht komt vooral van de zonkant terug
  vec3 k=uZonK*z*zon + amb + uKaats*v.y*tegen + uKaars*v.z*.55;
  if(uZwaai>.001){ vec2 r=p.xz-uCam.xz; float d=length(r), a=atan(r.y,r.x); float w=pow(max(cos(a-uTijd*7.),0.),10.)+pow(max(cos(a-uTijd*7.+2.6),0.),10.); k+=vec3(.05,.22,1.6)*uZwaai*w*exp(-d*.028)*(.35+.65*max(-dot(n.xz,r/max(d,.1)),0.)); }
  return k; }
vec3 belicht(vec3 basis, vec3 n, vec3 p){ return basis*schijn(n,p,volume(p+n*1.3),zonlicht(p,n,.05)); }

vec3 mist(vec3 k, vec3 p){ vec3 v=p-uCam; float d=length(v); v/=d; float laag=exp(-max(p.y*.5+uCam.y*.5,0.)*uMist.z);
  float f=1.-exp(-pow(d*uMist.x,uMist.y)*laag), z=max(dot(v,uZon),0.);
  vec3 h=mix(uOnder,uMidden,.45)*.86+uGloed*(pow(z,5.)*.26+pow(z,24.)*.28); return mix(k,h,clamp(f,0.,.97)); }

${toon}
vec4 af(vec3 k, vec3 p){ if(uDirect>.5) return vec4(pow(toon(k),vec3(1./2.2)),1.); return vec4(min(k,vec3(40.)),distance(p,uCam)); }
`;
