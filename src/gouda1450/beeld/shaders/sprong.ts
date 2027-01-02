// Hoe de sprong eruitziet: de Markt van nu, vastgelegd vanaf het rondje dat je vliegt en weer op de huizen geprojecteerd, en het stadhuis waarvan de stenen in een werveling verdwijnen.
import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { LUCHT, MIDDEN } from '../../spel/sprongpad';
import { VERTE } from '../verte';
import { model } from './model';
import { wissel } from './wissel';

const f = (v: number) => v.toFixed(3), hart = `vec2(${f(MIDDEN.x)},${f(-MIDDEN.y)})`;
/** De golf van de tijd: hoe ver een plek nog van de rand is. Kleiner dan nul: hier is het al toen. */
const golf = /* glsl */ `uniform float uTijdgolf; float h3(vec3 c){ return h2(c.xy*1.7+c.z*vec2(7.3,3.1)); }
float rand(vec3 p){ vec3 c=floor(p/vec3(1.3,.62,1.3)); return length(p.xz-${hart})+p.y*.55+h3(c)*9.+ruis(p.xz*.16)*9.-uTijdgolf; }`;

/** `uMa` en `uMb`: van de wereld naar de twee dichtstbijzijnde opnamen; `uDeel`: waar je daartussen zit. Met VOORBIJ merkt dezelfde vorm alleen de punten waar de golf al geweest is. */
export const nu = {
  vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
  fragmentShader: `${gedeeld}${golf}
varying vec3 vP; uniform sampler2D uA, uB, uDa, uDb; uniform mat4 uMa, uMb; uniform float uDeel, uSterk, uDag, uSteenweg;
// hoe ver het dichtstbijzijnde staat dat de foto hier (of een punt ernaast) laat zien
float ver(sampler2D d, vec2 u){ vec2 e=vec2(${f(1.4 / VERTE.breed)},0.), g=vec2(0.,${f(1.4 / VERTE.hoog)}); float z=min(texture(d,u).r,min(min(texture(d,u+e).r,texture(d,u-e).r),min(texture(d,u+g).r,texture(d,u-g).r))); return ${f(VERTE.ver * VERTE.dichtbij)}/(${f(VERTE.ver)}-z*${f(VERTE.ver - VERTE.dichtbij)}); }
vec4 pak(sampler2D t, sampler2D d, mat4 m, vec3 p){ vec4 q=m*vec4(p,1.); vec2 u=q.xy/q.w*.5+.5, r=abs(u-.5)*2.; float w=q.w>0.?smoothstep(1.02,.94,max(r.x,r.y)):0., z=ver(d,u); w*=step(q.w,z*1.03+.25)+.002; vec3 c=texture(t,clamp(u,.002,.998)).rgb; c*=c; return vec4(c/max(1.-c,.02),w+1e-5); }
void main(){ float g=rand(vP);
#ifdef KOEPEL
  g=${f(LUCHT.van)}+max(vP.y,0.)*${f(LUCHT.hoog)}+ruis(vP.xy*.05+vP.z*.03)*${f(LUCHT.grillig)}-uTijdgolf*${f(LUCHT.vaart)}; // de lucht brandt van de horizon omhoog weg, tegelijk met de huizen dichtbij
#endif
#ifdef VOORBIJ
  if(g>=0.) discard; gl_FragColor=vec4(0.); return; // alleen een merk: hier is de golf al geweest
#endif
  g=max(g,0.); vec4 a=pak(uA,uDa,uMa,vP), b=pak(uB,uDb,uMb,vP); float wa=a.w*(1.-uDeel), wb=b.w*uDeel; vec3 k=(a.rgb*wa+b.rgb*wb)/(wa+wb)*uSterk;
#ifndef KOEPEL
  float w, s=nabij(vP,w); k*=mix(1.,mix(.50,1.,s),w*uSteenweg); // de schaduw van het stadhuis, die met de stenen verdwijnt
#endif
  k*=mix(vec3(1.),vec3(.16,.22,.42),uDag); // de dagen en nachten schieten voorbij
  float vuur=exp(-g*.55)*step(.01,uTijdgolf); k=mix(k,vec3(dot(k,vec3(.3,.5,.2)))*vec3(1.15,.95,.7),smoothstep(16.,2.,g)*.7)+vec3(3.2,1.7,.62)*vuur; gl_FragColor=af(k,vP); }`,
};

/** Van elke steen: waar hij zit, wanneer hij loskomt en hoe hij wegwervelt. uSteen loopt van 0 naar 1. */
export const steen = {
  vertexShader: wissel(model.vertexShader, [['void main(){ vec3 p=position, n=normal;', /* glsl */ `attribute vec4 aSteen; uniform float uSteen; varying float vGloed;
float ht(vec3 c){ return fract(sin(dot(c,vec3(12.9898,78.233,37.719)))*43758.5453); }
mat3 draaiing(vec3 a, float w){ float c=cos(w), s=sin(w), t=1.-c; return mat3(t*a.x*a.x+c,t*a.x*a.y+s*a.z,t*a.x*a.z-s*a.y, t*a.x*a.y-s*a.z,t*a.y*a.y+c,t*a.y*a.z+s*a.x, t*a.x*a.z+s*a.y,t*a.y*a.z-s*a.x,t*a.z*a.z+c); }
void main(){ vec3 p=position, n=normal; vGloed=0.; { vec3 c=aSteen.xyz; float los=mod(aSteen.w,2.), blok=step(1.5,aSteen.w), h=ht(floor(c*9.)), h2_=ht(floor(c*9.)+5.), q=clamp((uSteen-los*.70)/.30,0.,1.), straks=smoothstep(.06,0.,los*.70-uSteen)*step(q,0.);
  p+=straks*.03*sin(uTijd*60.+h*40.)*n; if(blok>.5&&q<=0.) p=c; if(q>0.){ float op=q*q*(3.-2.*q); vec2 m=c.xz-${hart}; float r=length(m), a=atan(m.y,m.x)+(1.2+2.1*h)*q*q*1.5; r=mix(r,11.+15.*h2_,op)*(1.-.35*q*q)+2.2*sin(3.1416*min(q*2.2,1.)); float hoog=mix(c.y,2.+9.*h,smoothstep(.15,1.,q))+2.6*sin(3.1416*min(q*1.5,1.))*(.4+h);
    vec3 as=normalize(vec3(h-.5,h2_-.5,fract(h*7.)-.5)+1e-3); mat3 D=draaiing(as,q*(4.+7.*h)); float maat=(1.-smoothstep(.55,1.,q))*mix(1.,.8,op)*(blok>.5?smoothstep(0.,.05,q):1.-smoothstep(.04,.20,q)); p=D*(p-c)*maat+vec3(${f(MIDDEN.x)}+cos(a)*r,hoog,${f(-MIDDEN.y)}+sin(a)*r); n=D*n; vGloed=.01+smoothstep(0.,.12,q)*(.25+.74*q); } }`]]),
  fragmentShader: wissel(model.fragmentShader, [
    ['void main(){ int m=int(vK.a*255.+.5);', /* glsl */ `varying float vGloed; void main(){ int m=int(vK.a*255.+.5);
  if(vGloed>.004){ vec3 s=vK.rgb*vK.rgb*(.82+.3*ruis(vP.xy*5.+vP.z*4.)), N=normalize(vN); vec3 l=schijn(N,vP,vec3(.50,.30,0.),0.)+uZonK*max(dot(N,uZon),0.)*.56; gl_FragColor=af(s*l+s*vec3(3.4,1.7,.6)*vGloed*vGloed*.5+vec3(1.3,.55,.14)*pow(vGloed,4.),vP); return; } // in de lucht is een steen klein en snel: eenvoudig licht is genoeg`],
    ['vec3 v=volume(p+n*1.1);', 'vec3 v=vec3(mix(.50,.86,smoothstep(0.,9.,p.y+n.y*3.)),.34,0.);'],
    ['gl_FragColor=af(mist(k,p),p); }', 'gl_FragColor=af(k,p); }'],
  ]),
};
/** De bouwplaats van 1450 verschijnt pas als de stenen wegvliegen, in gloeiende stukjes. */
export const plaats = {
  vertexShader: model.vertexShader,
  fragmentShader: wissel(model.fragmentShader, [
    ['void main(){ int m=int(vK.a*255.+.5);', 'uniform float uPlaats; void main(){ float er=uPlaats*1.25-h2(floor(vP.xz*2.2)+floor(vP.y*2.6)*vec2(3.7,9.1))-.2*fract(vP.y*.07); if(er<0.) discard; int m=int(vK.a*255.+.5);'],
    ['gl_FragColor=af(mist(k,p),p); }', 'gl_FragColor=af(mist(k+vec3(2.6,1.3,.45)*exp(-er*9.)*step(uPlaats,.999),p),p); }'],
  ]),
};
/** Een vlak over het hele beeld dat alleen de diepte zet: -1 is helemaal vooraan (daar wordt toen niet getekend), 1 helemaal achteraan. */
export const deksel = (diep: string) => ({ vertexShader: `void main(){ gl_Position=vec4(position.xy*2.,${diep},1.); }`, fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }' });
/** Vonken die met de stenen meewervelen. */
export const vonk = {
  vertexShader: `attribute vec4 aVonk; uniform float uTijd, uVonk, uPx; varying float vL; void main(){ float t=fract(aVonk.w+uTijd*(.10+.12*aVonk.x)), a=aVonk.y*6.2832+t*5.+uTijd*.35, r=6.+22.*aVonk.z*(1.-.5*t); vec3 p=vec3(${f(MIDDEN.x)}+cos(a)*r,.5+26.*t*t+3.*aVonk.x,${f(-MIDDEN.y)}+sin(a)*r); vL=sin(3.1416*t)*uVonk*(.6+.4*sin(uTijd*9.+aVonk.y*60.)); vec4 o=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*o; gl_PointSize=clamp(uPx*.11/-o.z,1.5,16.)*step(.01,vL); }`,
  fragmentShader: 'varying float vL; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(5.,2.5,.8)*vL*exp(-d*d*4.)*smoothstep(1.,.7,d),1.); }',
};
