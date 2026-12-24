// Het vliegtuig, de eenden, de kabouter en de opschriften: modellen met een eigen foto, in het licht van de plek waar ze staan.
import { gedeeld } from '../../../beeld/shaders/gedeeld';

/** aPlek: x, hoogte, z en draai. aStand: neus omhoog, maat, en 1 voor wat hoog in de lucht hangt. */
export const beeld = {
  vertexShader: /* glsl */ `
attribute vec2 aUv; attribute vec4 aPlek, aStand; varying vec3 vP, vN; varying vec2 vT; flat varying float vHoog;
void main(){ vec3 p=position*aStand.y, n=normal; float c=cos(aStand.x), s=sin(aStand.x); p.yz=vec2(c*p.y+s*p.z,c*p.z-s*p.y); n.yz=vec2(c*n.y+s*n.z,c*n.z-s*n.y); c=cos(aPlek.w); s=sin(aPlek.w); p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x); n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x);
  p+=aPlek.xyz; vP=p; vN=n; vT=aUv; vHoog=aStand.z; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
uniform sampler2D uBeelden; varying vec3 vP, vN; varying vec2 vT; flat varying float vHoog;
void main(){ vec3 p=vP, V=normalize(p-uCam), n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 b=uitFoto(texture(uBeelden,vT).rgb); if(uEffen>.5) b=mix(b,vec3(.70,.68,.67),.75);
  bool hoog=vHoog>.5; b=mix(b,vec3(.86,.89,.96),uSneeuw*(1.-uEffen)*(hoog?0.:1.)*smoothstep(.55,.85,n.y+(ruis(p.xz*31.)-.5)*.4)*step(-.6,p.y));
  vec3 v=hoog?vec3(1.,.28,0.):volume(p+n*.5+vec3(0.,.3,0.)); float z=hoog?smoothstep(-.05,.2,dot(n,uZon)):zonlicht(p,n,.10); vec3 k=b*schijn(n,p,v,z), r=reflect(V,n); float fr=1.-max(-dot(V,n),0.), s=max(dot(r,uZon),0.); fr*=fr; fr*=fr*(1.-max(-dot(V,n),0.));
  if(hoog) k=mix(k,uitLucht(vec3(r.x,abs(r.y)+.02,r.z),2.),.05+.5*fr)+uZonK*z*pow(s,40.)*.5; gl_FragColor=af(mist(k,p),p); }`,
};

/** Letters die op een dak zijn geschilderd: wit, met de slijtage van een paar winters. */
export const opschrift = {
  vertexShader: /* glsl */ `attribute vec2 aUv; varying vec3 vP; varying vec2 vT; void main(){ vP=position; vT=aUv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `uniform sampler2D uBeelden; varying vec3 vP; varying vec2 vT;
void main(){ vec3 p=vP, n=vec3(0.,1.,0.); vec2 e=vec2(p.x,-p.z); float a=smoothstep(.35,.65,texture(uBeelden,vT).g); a*=1.-.60*smoothstep(.54,.76,ruis(e*2.3)*.55+ruis(e*9.)*.45); a*=1.-uSneeuw*(1.-uEffen)*.55*smoothstep(.3,.6,wolk(e*.6)); if(a<.02) discard;
  vec3 k=mix(C(250.,250.,246.)*1.12,vec3(.8),step(.5,uEffen))*schijn(n,p,volume(p+n*1.2),zonlicht(p,n,.12)); gl_FragColor=vec4(af(mist(k,p),p).rgb,a); }`,
};
