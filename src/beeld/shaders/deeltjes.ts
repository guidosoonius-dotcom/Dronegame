import { droog } from './binnenkant';
import { gedeeld } from './gedeeld';

/** Sneeuw in pijpaarde, dwarrelend blad in het gouden uur. */
export const vlok = {
  vertexShader: /* glsl */ `
attribute vec3 aV; uniform vec3 uCam; uniform float uTijd,uPx,uSneeuw; varying float vA; varying vec3 vR; varying float vD;
void main(){ float B=mix(34.,26.,uSneeuw); vec3 val=mix(vec3(1.5,-.75,.5),vec3(.6,-1.6,.3),uSneeuw); vec3 p=aV*B+val*uTijd+sin(uTijd*(.6+aV.x)+aV.yzx*30.)*mix(1.1,.4,uSneeuw); p=uCam+mod(p-uCam+B*.5,B)-B*.5;
  vec4 v=viewMatrix*vec4(p,1.); float d=-v.z; vD=d; vA=smoothstep(.4,1.6,d)*smoothstep(B*.5,B*.25,d)*.95; vR=vec3(uTijd*(1.+aV.x*3.)+aV.y*40.,uTijd*(1.5+aV.z*2.)+aV.x*30.,aV.z);
  gl_Position=projectionMatrix*v; float weg=uSneeuw>.5?1.:step(aV.x,.085); ${droog}gl_PointSize=weg*min(uPx*mix(.13,.05,uSneeuw)/max(d,.3),uPx*mix(.07,.03,uSneeuw)); }`,
  fragmentShader: gedeeld + /* glsl */ `varying float vA; varying vec3 vR; varying float vD;
void main(){ vec2 q=gl_PointCoord-.5; if(uSneeuw>.5){ float a=smoothstep(.5,.25,length(q))*vA; if(a<.02) discard; gl_FragColor=vec4(vec3(uDirect>.5?1.:.95),a); return; }
  float c=cos(vR.x), s=sin(vR.x), kant=cos(vR.y); q=mat2(c,s,-s,c)*q*1.06; q.y/=max(abs(kant),.14); q.y+=q.x*q.x*.45-.04; float x=q.x+.5, w=fwidth(q.x)*1.2; if(x<0.||x>1.) discard; // een lindeblad: spits, met een steel, en krom getrokken
  float breed=.40*pow(sin(3.1416*pow(max(x-.14,0.)/.86,.72)),.85)*(1.+.05*sin(x*70.)), vorm=max(smoothstep(w,-w,abs(q.y)-breed),smoothstep(w,0.,abs(q.y)-.014)*step(x,.2)); if(vorm<.02) discard;
  float nerf=min(smoothstep(.0,.022,abs(q.y)),smoothstep(.0,.10,abs(fract((x-abs(q.y)*.8)*6.)-.5)));
  vec3 k=mix(C(232.,168.,44.),C(188.,84.,30.),vR.z)*(.62+.38*nerf)*(.85+.3*abs(q.y)/max(breed,.05))*(uHemel*.75+uZonK*(.16+.34*abs(kant))); vec4 u=af(k,uCam); gl_FragColor=vec4(u.rgb,vA*vorm); }`,
};

export const lichtje = {
  vertexShader: /* glsl */ `
attribute vec2 aStaat; uniform vec3 uCam; uniform float uTijd,uPx; varying float vA, vEerst;
void main(){ vec3 p=position; p.y+=sin(uTijd*1.7+p.x)*.08; vec4 v=viewMatrix*vec4(p,1.); float d=max(-v.z,.1); vEerst=aStaat.y;
  vA=aStaat.x*smoothstep(170.,60.,d); float maat=mix(1.5,1.9+.2*sin(uTijd*5.),aStaat.y);
  gl_Position=projectionMatrix*v; gl_PointSize=aStaat.x<.01?0.:clamp(uPx*maat*.62/d,uPx*.022,uPx*.5); }`,
  fragmentShader: /* glsl */ `precision highp float; uniform float uDirect; varying float vA, vEerst;
void main(){ float r=length(gl_PointCoord-.5)*2.; float kern=smoothstep(.26,.18,r), halo=pow(max(1.-r,0.),2.2);
  vec3 k=mix(vec3(1.,.56,.12),vec3(1.,.95,.76),kern); float a=(kern+halo*(.55+.25*vEerst))*vA; gl_FragColor=vec4(uDirect>.5?k:k*k*mix(1.6,7.,kern),a); }`,
};

/** Een zwerm spreeuwen boven de daken: twee driehoeken per vogel, alles op de grafische chip. */
export const vogel = {
  vertexShader: /* glsl */ `
attribute vec4 aVogel; uniform float uTijd; varying vec3 vP;
void main(){ float t=uTijd*.11+aVogel.w*.35, z=aVogel.x*6.2831; vec3 hart=vec3(40.+95.*cos(t),33.+7.*sin(t*2.3),10.+85.*sin(t)); vec3 langs=normalize(vec3(-95.*sin(t),2.,85.*cos(t))), op=vec3(0,1,0), zij=normalize(cross(langs,op));
  vec3 o=(aVogel.xyz-.5)*vec3(22.,8.,15.); o+=vec3(sin(uTijd*.7+z),sin(uTijd*.9+z*2.)*.6,cos(uTijd*.6+z*3.))*2.; float klap=sin(uTijd*(9.+aVogel.y*3.)+z)*.5; vec3 q=position*.62; vec3 p=hart+o+langs*q.z+zij*q.x+op*(abs(q.x)*klap); vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP; void main(){ gl_FragColor=af(mist(uHemel*.05,vP),vP); }`,
};

/** Poorten in de race: de eerstvolgende gloeit, de rest wacht. */
export const poort = {
  vertexShader: /* glsl */ `
attribute vec4 aPlek; attribute vec2 aStaat; uniform float uTijd; varying float vA; varying vec3 vN,vP;
void main(){ float c=cos(aPlek.w), s=sin(aPlek.w); vec3 q=position; q.xy*=aStaat.x*(1.+.03*sin(uTijd*5.)*step(.9,aStaat.y)); q+=normal*(.0+.03*step(.9,aStaat.y)); mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c); vP=R*q+aPlek.xyz; vN=R*normal; vA=aStaat.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); if(aStaat.y<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
  fragmentShader: /* glsl */ `precision highp float; uniform vec3 uCam; uniform float uDirect; varying float vA; varying vec3 vN,vP;
void main(){ float r=pow(1.-abs(dot(normalize(vN),normalize(uCam-vP))),1.4), dicht=smoothstep(.6,3.,distance(uCam,vP)); vec3 k=mix(vec3(1.,.72,.16),vec3(1.,.95,.75),1.-r); gl_FragColor=vec4(uDirect>.5?k:k*k*mix(.8,4.2,step(.9,vA)),vA*dicht*(.6+.4*r)); }`,
};

/** Het lichtspoor: een dunne lichtdraad met pijlen erop. aLijn: x en y binnen het vlakje (-1 tot 1), meters langs de route, en 1 voor een pijl. */
export const spoor = {
  vertexShader: /* glsl */ `
attribute vec4 aLijn; varying vec3 vP; varying vec4 vL; void main(){ vP=position; vL=aLijn; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `precision highp float; uniform vec3 uCam; uniform float uDirect,uTijd,uSneeuw; varying vec3 vP; varying vec4 vL;
float streep(vec2 p,vec2 a,vec2 b){ vec2 q=p-a, r=b-a; return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.)); }
void main(){ float d=distance(uCam,vP), golf=pow(.5+.5*sin(vL.z*.42-uTijd*6.),4.), kern, gloed, schim=0.;
  if(vL.w>.5){ vec2 p=vec2(abs(vL.x),vL.y); float r=streep(p,vec2(0.,.52),vec2(.74,-.42)), w=max(fwidth(r),.004); kern=1.-smoothstep(.125-w,.125+w,r); schim=(1.-smoothstep(.15,.27,r))*(1.-kern); gloed=pow(max(1.-r/.42,0.),2.)*.5; }
  else { float r=abs(vL.x), w=max(fwidth(r),.01); kern=(1.-smoothstep(.22-w,.22+w,r))*.62; gloed=pow(1.-r,2.)*.3; }
  float zicht=smoothstep(vL.w>.5?4.:6.,vL.w>.5?9.:14.,d)*(1.-smoothstep(40.,60.,d)), a=max(max(kern,gloed),schim*.55)*zicht; if(a<.008) discard;
  vec3 k=mix(mix(vec3(1.,.62,.14),vec3(1.,.50,.08),uSneeuw),vec3(1.,.95,.74),kern); k=uDirect>.5?k:k*k*(1.5+1.6*golf+kern); k*=1.-.82*schim; gl_FragColor=vec4(k,a*(.84+.16*golf)); } // het donkere randje houdt de pijl leesbaar voor een zonnige gevel`,
};
