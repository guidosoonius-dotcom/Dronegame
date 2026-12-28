import { gedeeld } from './gedeeld';

/** Alle lijven staan in één beeld (uLijf: per hoekpunt vier getallen van 32 bits) en alle houdingen in een ander (uBot: per rij één moment van één beweging van één persoon, per bot een draai en een verschuiving; na 2048 rijen begint er ernaast een nieuwe kolom).
 *  Wat iemand vasthoudt staat er ook bij, als een eigen klein lijf dat met dezelfde botten meebeweegt.
 *  Zo gaan alle mensen samen in één opdracht naar de grafische chip. uVak: waar deze vorm begint, hoeveel hoekpunten elk lijf krijgt, en of het grof mag. aDans: twee rijen, hoeveel van de tweede, en hoe groot iemand is. aStof: de kleur, en wie het is (onder nul: zonder andere kleur). */
const botten = /* glsl */ `
uniform highp usampler2D uLijf; uniform highp sampler2D uBot; uniform vec3 uVak; attribute vec4 aPlek, aDans, aStof;
vec3 om(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
ivec2 vak(uint b, float rij){ int r=int(rij+.5); return ivec2(int(b)*2+(r>>11)*44,r&2047); }
void bot(uint b, float w, vec3 p0, vec3 n0, inout vec3 p, inout vec3 n){ ivec2 A=vak(b,aDans.x); vec4 r=texelFetch(uBot,A,0); vec3 t=texelFetch(uBot,A+ivec2(1,0),0).xyz;
  if(uVak.z<.5){ ivec2 B=vak(b,aDans.y); vec4 s=texelFetch(uBot,B,0); r=normalize(mix(r,dot(r,s)<0.?-s:s,aDans.z)); t=mix(t,texelFetch(uBot,B+ivec2(1,0),0).xyz,aDans.z); } p+=w*(om(r,p0)+t); n+=w*om(r,n0); }
void dans(out vec3 p, out vec3 n, out vec3 uv){ int i=int(uVak.x+(abs(aStof.w)-1.)*uVak.y+position.x+.5); uvec4 t=texelFetch(uLijf,ivec2(i&1023,i>>10),0); vec3 p0=vec3(t.r&65535u,t.r>>16,t.g&65535u)*(4./65535.)-1.5, n0=vec3(t.a&255u,(t.a>>8)&255u,(t.a>>16)&255u)/127.-1.;
  uv=vec3(float(t.g>>16)/4095.,float(t.b&4095u)/4095.,float(t.a>>24)); float w=float((t.b>>22)&255u)/255.; if(uVak.z>.5) w=step(.5,w); p=n=vec3(0.); if(w>.01) bot((t.b>>12)&31u,w,p0,n0,p,n); if(w<.99) bot((t.b>>17)&31u,1.-w,p0,n0,p,n);
  p*=aDans.w; float c=cos(aPlek.w), s=sin(aPlek.w); p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x); n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x); }`;

export const mens = {
  vertexShader: botten + /* glsl */ `
varying vec3 vP, vN, vT; varying float vH; flat varying vec4 vStof;
void main(){ vec3 p, n, uv; dans(p,n,uv); vH=p.y; p+=aPlek.xyz; vP=p; vN=n; vT=uv; vStof=vec4(aStof.rgb,step(0.,aStof.w)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
uniform sampler2DArray uVolk; varying vec3 vP, vN, vT; varying float vH; flat varying vec4 vStof;
void main(){ vec3 p=vP, V=normalize(p-uCam), n=normalize(vN); if(dot(n,V)>.35) n=-n; vec4 t=texture(uVolk,vT); vec3 b=uitFoto(t.rgb); b=mix(b,min(b*vStof.rgb,vec3(.8)),t.a*vStof.a); b*=.94-.24*max(b.r,b.g); if(uEffen>.5) b=vec3(.70,.68,.67);
  vec3 v=volume(p+n*.5+vec3(0.,.3,0.)); v.xy*=mix(.6,1.,smoothstep(0.,.9,vH)); float z=zonlicht(p,n,.12), nv=max(-dot(V,n),0.), fr=1.-nv; fr*=fr*fr; vec3 k=b*schijn(n,p,v,z);
  k+=(b*.55+.02)*fr*(omgeving(reflect(V,n))*v.x*.55+uZonK*z*max(dot(uZon,V),0.)*.35); // licht dat langs de rand van stof en haar strijkt
  gl_FragColor=af(mist(k,p),p); }`,
};

/** De slagschaduw: dezelfde mens, platgelegd op de grond in de richting van de zon. */
export const mensSchaduw = {
  vertexShader: botten + /* glsl */ `
uniform vec3 uZon; varying vec3 vP; varying float vH;
void main(){ vec3 p, n, uv; dans(p,n,uv); vH=p.y; p.xz-=uZon.xz/max(uZon.y,.12)*max(p.y,0.); p.y=.022; p+=aPlek.xyz; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP; varying float vH;
void main(){ float ver=distance(vP,uCam), a=zonlicht(vP,vec3(0.),.06)*(1.-uSneeuw*.6)*smoothstep(95.,60.,ver)*mix(1.,.72,smoothstep(.4,1.8,vH)); if(a<.02) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.34,.36,.46),a),1.); }`,
};

/** Het donker onder iemands voeten: zonder dat lijkt iedereen in de schaduw te zweven. */
export const voetvlek = {
  vertexShader: /* glsl */ `
attribute vec4 aPlek; varying vec2 vU; varying vec3 vP;
void main(){ vU=position.xy; float c=cos(aPlek.w), s=sin(aPlek.w); vec2 q=position.xy*vec2(.40,.46); vec3 p=aPlek.xyz+vec3(c*q.x+s*q.y,.016,c*q.y-s*q.x); vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: /* glsl */ `
uniform vec3 uCam; varying vec2 vU; varying vec3 vP;
void main(){ float d=dot(vU,vU); if(d>1.) discard; d=1.-d; gl_FragColor=vec4(vec3(1.-.58*d*d*smoothstep(75.,45.,distance(vP,uCam))),1.); }`,
};

/** Een fiets met draaiende wielen en trappers. aDeel: waar iets omheen draait (hoogte en diepte) en hoe ver per meter; nul staat stil. aRit: hoe ver hij reed, de kleur van het frame. */
const rij = /* glsl */ `
attribute vec4 aKleur, aPlek, aRit; attribute vec3 aDeel;
void trap(inout vec3 p, inout vec3 n){ if(aDeel.z>0.){ float a=mod(aRit.x*aDeel.z,6.2831853), c=cos(a), s=sin(a); p.yz-=aDeel.xy; p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z)+aDeel.xy; n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z); }
  float c=cos(aPlek.w), s=sin(aPlek.w); p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x); n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x); }`;
export const fiets = {
  vertexShader: rij + /* glsl */ `
varying vec3 vP, vN; varying vec4 vK;
void main(){ vec3 p=position, n=normal; trap(p,n); p+=aPlek.xyz; vP=p; vN=n; float verf=step(.995,min(aKleur.r,min(aKleur.g,aKleur.b))); vK=vec4(mix(aKleur.rgb,aRit.yzw,verf),aKleur.a*255.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP, vN; varying vec4 vK;
void main(){ vec3 p=vP, V=normalize(p-uCam), n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 b=uitFoto(binnen1(vK.rgb)); if(uEffen>.5) b=vec3(.70,.68,.67); vec3 v=volume(p+n*.5+vec3(0.,.3,0.)), r=reflect(V,n); float z=zonlicht(p,n,.1), g=step(1.5,vK.a), F=g*(.07+.6*pow(1.-max(-dot(V,n),0.),5.)), s=max(dot(r,uZon),0.); s*=s; s*=s; s*=s; s*=s;
  vec3 k=mix(b*schijn(n,p,v,z),uitLucht(vec3(r.x,abs(r.y),r.z),2.5)*v.x,F)+g*uZonK*z*s*s*s*.5; if(vK.a>.5&&vK.a<1.5) k=b*(1.5+5.*uLampen); gl_FragColor=af(mist(k,p),p); }`,
};
export const fietsSchaduw = {
  vertexShader: rij + /* glsl */ `uniform vec3 uZon; varying vec3 vP; varying float vH;
void main(){ vec3 p=position, n=normal; trap(p,n); vH=p.y; p.xz-=uZon.xz/max(uZon.y,.12)*max(p.y,0.); p.y=.02; p+=aPlek.xyz; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: mensSchaduw.fragmentShader,
};
