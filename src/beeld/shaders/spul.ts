import { gedeeld } from './gedeeld';
import { plak } from './model';

/** Voorwerpen met een eigen foto (src/beeld/spullen.ts). aLicht: hoe open het op dit punt ligt, en van welke kant het licht er komt. aPlek: x, hoogte, z en draai. aTint: de kleur van de verf, en de maat; is die onder nul, dan blijft er geen sneeuw op liggen. */
const staat = /* glsl */ `
attribute vec2 aUv; attribute vec4 aLicht, aPlek, aTint;
vec3 om(vec3 v){ float c=cos(aPlek.w), s=sin(aPlek.w); return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x); }`;

export const spul = {
  vertexShader: staat + /* glsl */ `
varying vec3 vP, vN, vB, vT; varying float vH; flat varying vec4 vVerf;
void main(){ vec3 b=vec3(aLicht.yz*2.-1.,0.); b.z=1.-abs(b.x)-abs(b.y); float t=max(-b.z,0.); b.xy+=vec2(b.x<0.?t:-t,b.y<0.?t:-t);
  vP=om(position*abs(aTint.a))+aPlek.xyz; vN=om(normal); vB=om(normalize(b)); vT=vec3(aUv,aLicht.x); vH=position.y; vVerf=vec4(aTint.rgb,step(0.,aTint.a)); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  // uSoort: vanaf welke hoogte het zeildoek is, hoe hard het glimt, hoe warm het van binnen gloeit, en hoeveel sneeuw erop blijft liggen
  fragmentShader: gedeeld + /* glsl */ `
uniform sampler2D uSpul; uniform vec4 uSoort; varying vec3 vP, vN, vB, vT; varying float vH; flat varying vec4 vVerf;
void main(){ vec3 p=vP, V=normalize(p-uCam), n=normalize(vN), B=normalize(vB), f=texture(uSpul,vT.xy).rgb; float o=clamp(vT.z,0.,1.), ruit=uSoort.y>.8?smoothstep(.12,.30,min(f.g,f.b)-f.r):0.; f=mix(clamp(f+max(min(f.r,f.b)-f.g,0.)*(vVerf.rgb-vec3(1.,0.,1.)),0.,1.),vec3(.10,.12,.13),ruit); vec3 b=uitFoto(f); // de verf ligt paars in de foto en krijgt hier zijn eigen kleur; blauwgroen is bij een auto een ruit
  if(uEffen>.5) b=mix(b,vec3(.70,.68,.67),.75); else b=mix(b,vec3(.86,.89,.96),uSneeuw*vVerf.a*uSoort.w*smoothstep(.55,.85,n.y+(ruis(p.xz*31.)-.5)*.4)*smoothstep(.35,.6,o*max(B.y,0.)));
  float c=sqrt(max(1.-o,0.)), z=zonlicht(p,n,.10)*max(smoothstep(c-.30,c+.20,dot(B,uZon)),smoothstep(.9,1.,o)); // onder een zeil komt de zon alleen binnen van de open kant
  vec3 v=volume(p+n*.5+vec3(0.,.3,0.)), a=max(vec3(o),((o*(2.0404*b-.3324)+.6417-4.7951*b)*o+2.7552*b+.6903)*o), k=b*(schijn(n,p,v,0.)*a+uZonK*max(dot(n,uZon),0.)*z); // in een lichte hoek kaatst het licht nog een paar keer rond
  if(vH>uSoort.x) k+=b*uZonK*max(-dot(n,uZon),0.)*zonlicht(p,-n,.05)*.45;
  if(uSoort.y>0.){ vec3 r=reflect(V,n); float g=1.-max(-dot(V,n),0.), s=max(dot(r,uZon),0.); g*=g; g*=g; s*=s; s*=s; s*=s; s*=s; s*=s; k=mix(k,ruit>.3?inRuit(p,r,2.):uitLucht(vec3(r.x,abs(r.y)+.02,r.z),2.5)*v.x*o,uSoort.y*(uSoort.y>.8?.08+.6*g:.03+.45*g)+ruit*(.06+.25*g))+uSoort.y*uZonK*z*s*(.6+2.*ruit); }
  k+=b*uSoort.z*uLampen*smoothstep(.33,.62,f.r-f.b); gl_FragColor=af(mist(k,p),p); }`,
};

/** De slagschaduw: hetzelfde voorwerp, platgelegd op de grond in de richting van de zon. */
export const spulSchaduw = {
  vertexShader: staat + /* glsl */ `
uniform vec3 uZon; varying vec3 vP; varying float vH;
void main(){ vec3 p=om(position*abs(aTint.a)); vH=max(p.y,0.); p.xz-=uZon.xz/max(uZon.y,.12)*vH; p.y=.02; p+=aPlek.xyz; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: plak.fragmentShader,
};

/** Het donker eronder en er vlak omheen. aTint: halve breedte, halve diepte, en hoe donker. */
export const spulVlek = {
  vertexShader: /* glsl */ `
attribute vec4 aPlek, aTint; varying vec2 vU; varying vec3 vP; flat varying vec3 vM;
void main(){ vM=aTint.xyz; vU=position.xy*(aTint.xy+.5); float c=cos(aPlek.w), s=sin(aPlek.w); vP=aPlek.xyz+vec3(c*vU.x+s*vU.y,.017,c*vU.y-s*vU.x); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: /* glsl */ `
uniform vec3 uCam; varying vec2 vU; varying vec3 vP; flat varying vec3 vM;
void main(){ vec2 q=abs(vU)-vM.xy; float a=vM.z*smoothstep(.5,-.45,length(max(q,0.))+min(max(q.x,q.y),0.))*smoothstep(95.,60.,distance(vP,uCam)); if(a<.02) discard; gl_FragColor=vec4(vec3(1.-a),1.); }`,
};
