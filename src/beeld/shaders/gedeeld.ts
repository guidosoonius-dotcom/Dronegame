// Wat alle shaders delen: ruis, stof, lucht, licht en nevel. Er wordt gerekend met echt licht (HDR); de nabewerking maakt er schermkleur van.
import { FIJN, KAART } from '../../kaart';
import { PLAATS } from '../../plaats';
import { KERSTBOOM } from '../../stad/markt';
import { REGIO } from '../kaartlaag';
import { stofGlsl } from '../stof';
import { binnenGlsl } from './binnenkant';

export { KAART };
/** Zoveel vakjes van het lichtvolume gaan er in een meter. */
const PER_METER = String(FIJN.licht / KAART.maat).replace(/^0/, '');
/** Hoe ver de horizon van het midden ligt op een helft van het nevelkaartje (src/beeld/nevel.ts). */
export const STRAAL = '.4921875';
const f = (v: number) => v.toFixed(3);

/** Van echt licht naar schermkleur, zoals een filmcamera het doet: fel licht loopt rustig uit naar wit en houdt zijn tint, donker klapt niet dicht. De kromme is AgX met iets meer contrast en kleur, half gemengd met een gewone filmkromme: die laat fel oranje naar goud lopen in plaats van naar roze. Het antwoord is klaar voor het scherm. */
export const toon = /* glsl */ `
vec3 toon(vec3 k){ vec3 f=max(k*uBel,0.)*.80; f=clamp(f*(2.51*f+.03)/(f*(2.43*f+.59)+.14),0.,1.); k=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*max(k*uBel,0.);
  k=mat3(.85662715,.13731897,.11189821,.09512124,.76124199,.07679942,.04825161,.10143904,.81130237)*k; k=clamp((log2(max(k,1e-7))+12.47393)/16.499999,0.,1.);
  vec3 a=k*k, b=a*a; k=15.5*b*a-40.14*b*k+31.96*b-6.868*a*k+.4298*a+.1191*k-.00232;
  k=pow(max(k,0.),vec3(uFilm.x)); float l=dot(k,vec3(.2126,.7152,.0722)); k=mix(vec3(l),k,uFilm.y);
  k=mat3(1.12710058,-.14132976,-.14132976,-.11060664,1.15782370,-.11060664,-.01649394,-.01649394,1.25193641)*k; k=pow(max(k,0.),vec3(2.2));
  k=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*k; return mix(pow(clamp(k,0.,1.),vec3(1./2.2)),pow(f,vec3(1./2.2)),.45); }`;

export const gedeeld = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2DArray;
uniform sampler2DArray uPlaat, uStof, uGolf;
uniform sampler2D uVolume, uSchaduw, uKaart, uGrond, uLucht, uLucht2; uniform highp sampler2D uRuis;
uniform vec3 uZon, uCam, uZonK, uBoven, uMidden, uOnder, uGloed, uLuchtK, uLuchtZ, uHemel, uHemelZ, uHemelW, uHemelS, uLaag, uKaats, uKaars, uLampK, uMist;
uniform vec2 uFilm;
uniform float uTijd, uSneeuw, uLampen, uBel, uDirect, uEffen;
uniform highp sampler2D uLampT; uniform highp sampler2DShadow uNabij; uniform mat4 uNabijM; uniform vec3 uNabijT;
#define C(r,g,b) pow(vec3(r,g,b)/255., vec3(2.2))
${stofGlsl}

float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
// Ruis staat voorgetekend klaar (src/beeld/stof.ts).
float ruis(vec2 p){ vec2 i=floor(p), f=p-i; return textureLod(uRuis,(i+f*f*(3.-2.*f)+.5)/1024.,0.).g; }
float wolk(vec2 p){ return textureLod(uRuis,p/64.,0.).r; }
vec3 uitFoto(vec3 c){ return c*(c*(c*.3053+.6822)+.0125); } // van foto naar licht: vrijwel gelijk aan tot de macht 2,2, maar veel sneller
// Aan een heel dunne rand rekent de grafische chip een kleur of getal uit voor een punt net naast de driehoek. Zo'n waarde kan ver buiten de grenzen liggen; hier komt hij er weer binnen.
vec3 binnen1(vec3 c){ return clamp(c,0.,1.); }

vec3 steenkleur(float z, float jaar){ float a=h1(z*1.7+.3), b=h1(z*3.1+7.);
  vec3 k = a<.20?C(176.,116.,94.): a<.36?C(154.,112.,98.): a<.48?C(190.,134.,106.): a<.57?C(164.,140.,124.): a<.66?C(190.,158.,118.): a<.84?C(232.,224.,208.): a<.92?C(220.,202.,166.): C(168.,172.,168.);
  return k*(.88+.24*b); }
float isSteen(float z){ return step(h1(z*1.7+.3),.66); }

// Plaatjes achter glas en langs het water (src/beeld/platen.ts).
vec3 plaat(vec2 uv, float l){ return uitFoto(texture(uPlaat,vec3(uv,l)).rgb); }
vec3 plaatFijn(vec2 uv, float l, float px){ return uitFoto(textureLod(uPlaat,vec3(uv,l),max(0.,log2(px*512.))).rgb); }
// Bouwstof (src/beeld/stof.ts): m in meters, naar rechts en naar beneden. Het gemiddelde is 1: de kleur komt van het pand. hoog: 0 voeg, 1 bovenop. golf: helling naar rechts en naar boven.
vec3 stof(vec2 m, int l, out float hoog, out vec2 golf){ vec3 u=vec3(m/STOFMAAT[l],float(l)); vec4 t=texture(uStof,u); hoog=t.a; golf=(texture(uGolf,u).rg-.5)*4.; return uitFoto(t.rgb)*2.; }

// Hetzelfde voor alles wat in rijen ligt. Een foto van twee meter muur zou zich herhalen; daarom schuift elke rij een eigen aantal hele stenen op.
// RIJ: rijen per foto (bij metselwerk per twee, vanwege het verband), stenen per rij, en waar de voeg ligt.
const vec3 RIJ[6]=vec3[6](vec3(20.,12.,.4375),vec3(9.,5.,.461),vec3(1.,1.,0.),vec3(5.,6.,.492),vec3(5.,6.,.0155),vec3(4.,5.,.031));
vec3 stofRij(vec2 m, int l, out float hoog, out vec2 golf){ vec2 u=m/STOFMAAT[l], dx=dFdx(u), dy=dFdy(u); vec3 R=RIJ[l]; u.x+=floor(h1(floor(u.y*R.x-R.z)*1.73+float(l)*9.+.5)*R.y)/R.y;
  vec3 w=vec3(u,float(l)); vec4 t=textureGrad(uStof,w,dx,dy); hoog=t.a; golf=(textureGrad(uGolf,w,dx,dy).rg-.5)*4.; return uitFoto(t.rgb)*2.; }
// Klinkers in keperverband, drie bij een. Elke steen kiest zijn eigen steen uit de foto. nr: een vast getal per steen.
vec3 klinker(vec2 m, out float hoog, out vec2 golf, out float nr){ vec2 u=m/STOFMAAT[6], dx=dFdx(u), dy=dFdy(u), v=u*12.-vec2(.984,.105), i=floor(v); float c=mod(i.x-i.y,6.); vec2 b=c<2.5?vec2(i.x-c,i.y):vec2(i.x,i.y-5.+c); nr=h2(b+.5);
  float s=floor(nr*23.99), k=floor(s*.5); u+=vec2(k+(s-k*2.)*6.,k)/12.; vec3 w=vec3(u,6.); vec4 t=textureGrad(uStof,w,dx,dy); hoog=t.a; golf=(textureGrad(uGolf,w,dx,dy).rg-.5)*4.; return uitFoto(t.rgb)*2.; }

// De hemel is een foto rondom. De zon staat in het midden van het beeld en zakt mee met de zon in het spel. De foto rekt alleen rond de zon uit, zodat het licht daar op zijn plek staat; aan de andere kant blijven de wolken laag en scherp, en is de nevel aan de horizon blauw in plaats van bruin.
float naarZon(vec3 d){ return smoothstep(-.1,.97,dot(d.xz,uZon.xz)*inversesqrt((dot(d.xz,d.xz)+1e-5)*(dot(uZon.xz,uZon.xz)+1e-5))); }
vec2 opKoepel(vec3 d){ return vec2((atan(d.x,-d.z)-uLuchtZ.x)*.15915494+.5,1.-pow(asin(clamp(d.y,0.,1.))*.63661977,mix(.82,uLuchtZ.y,naarZon(d)*naarZon(d)))); }
vec3 uitLucht(vec3 d, float fijn){ if(uEffen>.5){ float h=max(d.y,0.); vec3 c=mix(uOnder,uMidden,smoothstep(0.,.16,h)); return mix(c,uBoven,smoothstep(.10,.75,h)); }
  fijn=max(fijn,3.4*smoothstep(.10,.0,d.y)); vec2 uv=opKoepel(d); vec3 a=textureLod(uLucht,uv,fijn).rgb; if(uLuchtZ.z>.002) a=mix(a,textureLod(uLucht2,uv,fijn).rgb,uLuchtZ.z); a=uitFoto(a); float m=max(a.r,max(a.g,a.b)); m*=m; m*=m;
  float li=dot(a,vec3(.25,.6,.15)), nz=naarZon(d); a=max(mix(vec3(li),a,mix(1.28,${PLAATS.zonkleur.toFixed(2)},nz)),0.); a=mix(a,li*vec3(.90,1.,1.17)*1.15,(1.-nz)*(1.-uSneeuw)*smoothstep(.20,.0,d.y)*.8); return a*uLuchtK*(1.12-.12*nz+(3.2-1.2*nz*(1.-uSneeuw))*m*m); } // de foto is afgekapt bij wit; de felste plekken krijgen hun licht terug
vec3 hemel(vec3 d){ return uitLucht(d,0.); }
// De vage lucht staat voorgetekend klaar in een kaartje (src/beeld/nevel.ts): links zoals hij in vlakken weerkaatst, rechts zoals hij in de nevel hangt.
uniform sampler2D uNevel;
vec3 vaag(vec2 q, float deel){ return textureLod(uNevel,vec2((q.x*${STRAAL}+.5+deel)*.5,q.y*${STRAAL}+.5),0.).rgb; }
vec3 hemelBasis(vec3 d){ return vaag(d.xz*(d.y<.03?.97044*inversesqrt(dot(d.xz,d.xz)+1e-6):1./(1.+d.y)),0.); }
vec3 nevelkleur(vec3 v){ vec3 w=vec3(v.x,max(v.y,0.)+.05,v.z); w*=inversesqrt(dot(w,w)); return vaag(w.xz/(1.+w.y),1.); }

vec3 volLaag(vec2 g, float k){ return texture(uVolume,(vec2(mod(k,4.),floor(k*.25+.01))*${FIJN.licht}.+clamp(g,.5,${FIJN.licht - 0.5}))/${FIJN.licht * 4}.).rgb; }
// x open lucht, y weerkaatste zon, z kaarslicht; vooraf berekend door tools/stad/licht.py
vec3 volume(vec3 p){ vec2 g=vec2(p.x-(${KAART.x}.),-p.z-(${KAART.y}.))*${PER_METER}; float k=clamp((-.7+sqrt(.49+.4*max(p.y,0.)))/.2,0.,14.999), i=floor(k);
  vec3 v=mix(volLaag(g,i),volLaag(g,i+1.),k-i); v*=v*vec3(1.023,.25,1.05); v.x=v.x*.93+.07; return v; }

vec2 kaart(vec3 p){ return vec2(p.x-(${KAART.x}.), -p.z-(${KAART.y}.))/${KAART.maat}.; }
vec2 regio(vec3 p){ return (vec2(p.x,-p.z)-vec2(${f(REGIO.x - REGIO.half)},${f(REGIO.y - REGIO.half)}))/${f(REGIO.half * 2)}; }
// Zonneschaduw van de kaart van bovenaf: grof, maar voor de hele stad.
float verzon(vec3 p, vec3 n, float bias){ vec3 q=p+n*.6; vec2 uv=regio(q), r=abs(uv-.5)*2.; float rand=smoothstep(1.,.94,max(r.x,r.y)); if(rand<=0.) return 1.;
  vec2 z=texture(uSchaduw,uv).rg; float a=smoothstep(-.14,.14,p.y+bias-z.r), b=smoothstep(-2.6,.9,p.y+bias-z.g);
  float blad=smoothstep(.30,.62,ruis(p.xz*1.7+p.y)*.6+ruis(p.xz*4.3-p.y*2.)*.4); b=mix(b,1.,(1.-b)*blad*.75);
  return mix(1.,a*b,rand); }
// En de scherpe schaduw dichtbij (src/beeld/nabij.ts). w: hoever deze plek op die kaart staat.
float nabij(vec3 p, out float w){ vec3 q=(uNabijM*vec4(p,1.)).xyz; vec2 r=abs(q.xy-.5)*2., t=uNabijT.xy; w=uNabijT.z*smoothstep(1.,.86,max(r.x,r.y)); if(w<=0.) return 1.;
  return texture(uNabij,q)*.24+(texture(uNabij,q+vec3(t.x*.8,t.y*1.9,0.))+texture(uNabij,q+vec3(-t.x*1.9,t.y*.8,0.))+texture(uNabij,q+vec3(-t.x*.8,-t.y*1.9,0.))+texture(uNabij,q+vec3(t.x*1.9,-t.y*.8,0.)))*.19; }
// p ligt op het vlak zelf, pz mag ervoor liggen: de grove kaart heeft blokjes en ziet een lijst anders als muur.
float zonOp(vec3 p, vec3 n, vec3 pz, float bias){ float w, d=nabij(p+n*(.05+.07*(1.-abs(dot(n,uZon))))+uZon*.03,w); return w>=1.?d:mix(verzon(pz,n,bias),d,w); }
float zonlicht(vec3 p, vec3 n, float bias){ return zonOp(p,n,p,bias); }

// Licht uit de hemel, per kant: warm van de zonkant, koel van de andere kant, van onderen wat de straat teruggeeft.
vec3 omgeving(vec3 n){ vec3 q=n*n; float a=dot(n.xz,normalize(uZon.xz)), b=a*a; return (a>0.?uHemelZ:uHemelW)*b+uHemelS*max(q.x+q.z-b,0.)+(n.y>0.?uHemel:uLaag)*q.y; }
// De dichtstbijzijnde lantaarn (src/beeld/lampen.ts). xyz: de kant waar hij staat, w: hoe fel hij hier is. Naar boven schijnt hij minder: daar zit de kap.
vec4 lantaarn(vec3 p){ if(uLampK.r<.02||p.y>13.) return vec4(0.,1.,0.,0.); vec2 a=textureLod(uLampT,kaart(p),0.).rg; vec3 d=vec3(a.x,3.45,a.y)-p; float q=dot(d,d), r=max(1.-q/225.,0.); d*=inversesqrt(q)*r*r/(q+8.)*mix(.35,1.,smoothstep(1.6,-.3,-d.y));
  if(uSneeuw>.5){ vec3 b=vec3(${f(KERSTBOOM.x)},4.2,${f(-KERSTBOOM.y)})-p; float s=dot(b,b), k=max(1.-s/1500.,0.); d+=b*inversesqrt(s+1.)*k*k*2.4/(s+16.)*smoothstep(3.,6.5,length(b.xz)); } // de kerstboom op de Markt
  float w=length(d); return vec4(d/max(w,1e-5),w); }
vec4 gLamp=vec4(-9.); // per beeldpunt één keer opzoeken
vec3 lampOp(vec3 n, vec3 p){ if(gLamp.x<-8.) gLamp=lantaarn(p); return uLampK*gLamp.w*max(dot(n,gLamp.xyz)*.85+.15,0.); }
// v: uitkomst van volume() iets voor het vlak
vec3 schijn(vec3 n, vec3 p, vec3 v, float zon){ float z=max(dot(n,uZon),0.);
  float tegen=.62+.38*dot(n,normalize(vec3(-uZon.x,.15,-uZon.z))); // weerkaatst licht komt vooral van de zonkant terug
  return uZonK*z*zon+omgeving(n)*v.x*(.86+.14*n.y)+uKaats*v.y*tegen+uKaars*v.z*.55+lampOp(n,p); }
// Wat er in een ruit weerkaatst: de hemel, met daaronder de huizen en bomen aan de overkant.
vec3 inRuit(vec3 p, vec3 r, float fijn){ r=normalize(vec3(r.x,abs(r.y)+.012,r.z)); vec3 lucht=uitLucht(r,fijn); if(uEffen>.5) return lucht; float d=3., a=0.; vec3 q, h=p;
  for(int i=0;i<5;i++){ q=p+r*d; vec2 uv=regio(q); if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) break; vec2 m=textureLod(uKaart,uv,0.).rg; float b=max(smoothstep(-.7,.7,m.r-q.y),smoothstep(-.8,1.2,m.g-q.y)*step(3.,q.y)*.85*(1.-uSneeuw*.6)); if(b>a){ a=b; h=q; } if(a>.95) break; d*=1.75; }
  if(a<.01) return lucht; vec3 v=volume(h-r*1.6); return mix(lucht,C(126.,100.,84.)*(.7+.5*ruis(h.xz*.35+h.y*.4))*(omgeving(-r)*v.x+uKaats*v.y*.6+uZonK*max(dot(-r,uZon),0.)*.35)+uKaars*v.z*.2,a*.9); }
vec3 belicht(vec3 basis, vec3 n, vec3 p){ return basis*schijn(n,p,volume(p+n*1.3),zonlicht(p,n,.05)); }

// Nevel heeft de kleur van de lucht waar je naar kijkt: goud onder de zon, blauw aan de andere kant.
vec3 mist(vec3 k, vec3 p){ vec3 v=p-uCam; float d=length(v); v/=d; float laag=exp(-max(p.y*.5+uCam.y*.5,0.)*uMist.z);
  float f=1.-exp(-pow(d*uMist.x,uMist.y)*laag); if(f<.004) return k; float z=max(dot(v,uZon),0.); z*=z; z*=z; z*=z; float z2=z*z; return mix(k,nevelkleur(v)+uGloed*(z*.06+z2*z2*z*.14),min(f,.97)); }

${toon}
// Licht is er nooit minder dan niets. Eén punt met te weinig rood en te veel blauw werd anders door de nagloed uitgesmeerd tot een blauw vierkant.
vec4 af(vec3 k, vec3 p){ if(uDirect>.5) return vec4(toon(k),1.); return vec4(min(max(k,0.),vec3(40.)),1.); }
${binnenGlsl && `#if defined(BINNEN) || defined(LOS)\n${binnenGlsl}\n#endif\n`}`;
