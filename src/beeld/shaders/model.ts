import { mensGlsl } from '../../stad/mensen';
import { HANGT } from '../../stad/straat';
import { gedeeld } from './gedeeld';

// Handgebouwde onderdelen: kleur per hoekpunt, en in de alfa welk materiaal het is (zie MAT in src/stad/bouwer.ts).
export const model = {
  vertexShader: /* glsl */ `
attribute vec4 aKleur; varying vec3 vP,vN; varying vec4 vK;
#ifdef INSTANTIE
attribute vec4 aPlek, aTint;
${mensGlsl}
#endif
uniform float uTijd; uniform vec3 uCam;
void main(){ vec3 p=position, n=normal; vK=aKleur; float code=aKleur.a*255.;
  if(code>37.5&&code<39.5){ float d=clamp((code<38.5?${HANGT.was}:${HANGT.vlag})-p.y,0.,1.2); p.xz+=vec2(sin(uTijd*1.7+p.x*.9+p.z*.6),cos(uTijd*1.3+p.x*.7-p.z*1.1))*d*.13; } // was en vlaggetjes wapperen
#ifdef INSTANTIE
  float c=cos(aPlek.w), s=sin(aPlek.w); mat2 R=mat2(c,-s,s,c); float maat=aTint.a, m=code; beweeg(p,n,m,aPlek,maat,uTijd,uCam); p*=maat; p.xz=R*p.xz; n.xz=R*n.xz; p+=aPlek.xyz; vK.rgb=kleedAan(aKleur.rgb,m,maat,aTint.rgb);
#endif
#ifdef LOS
  p=(modelMatrix*vec4(p,1.)).xyz; n=mat3(modelMatrix)*n;
#endif
  vP=p; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP,vN; varying vec4 vK;
void main(){ vec3 p=vP, n=normalize(vN), V=normalize(p-uCam); if(!gl_FrontFacing) n=-n; float ver=distance(p,uCam); int m=int(vK.a*255.+.5); vec3 b=pow(vK.rgb,vec3(2.2)), extra=vec3(0.); float glans=0., bias=.2;
  vec3 t=abs(n.y)>.97?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)), op=cross(n,t); if(op.y<0.) op=-op; vec2 q=vec2(dot(p,t),dot(p,op)), fw=max(fwidth(q),vec2(.003)); float dicht=smoothstep(.12,.02,max(fw.x,fw.y));
  if(m==8){ // plant: uitgeknipt plaatje, zacht belicht en een beetje doorschijnend
    float w=floor(vK.b*2.55+.5); if(w<.5&&uSneeuw>.5) discard; // geen geraniums in de winter: daar hangen dan slingers
    vec4 g=texture(uPlaat,vec3((vec2(mod(w,2.),floor(w*.5))*256.+4.+vK.rg*248.)/512.,14.)); if(g.a<mix(.5,.22,smoothstep(6.,50.,ver))) discard; vec3 k=pow(g.rgb,vec3(2.2)); k=mix(k,vec3(dot(k,vec3(.3,.5,.2))*.4+.45),uSneeuw*.75);
    n=normalize(n*.5+vec3(0.,.8,0.)); vec3 v=volume(p+vec3(0.,.6,0.)+n*.6); float z=zonlicht(p,n,.35); k=k*(schijn(n,p,v,z)+uZonK*z*.22); gl_FragColor=af(mist(k,p),p); return; }
  float lg=m==3?3.:m==6?0.:m==11?1.:2.; vec3 tx=plaat(vec2(q.x,-q.y)/(m==3?4.1:m==6?2.4:2.7)+floor(p.xz*.02).x*.37,lg)*2.; float txl=dot(tx,vec3(.3,.5,.2));
  if(m==3){ b*=tx*(.84+.3*wolk(q*.35)); n=normalize(n+(op+t*.5)*(txl-1.)*.18*dicht); glans=.35; }
  else if(m==4){ b*=mix(vec3(1.),tx,.85)*(.78+.40*wolk(q*.45+3.))*(.8+.3*wolk(vec2(q.x*1.9,q.y*.14)+9.)); n=normalize(n+(op+t)*(txl-1.)*.14*dicht); }
  else if(m==11) b*=mix(vec3(1.),tx,.8)*(.84+.26*wolk(q*.4+5.))*(.86+.22*wolk(vec2(q.x*2.3,q.y*.13)));
  else if(m==6) b*=tx*(.82+.34*wolk(q*.5));
  else if(m==2) glans=.5; else if(m==40) glans=.8;
  else if(m==7||m==38||m==39) extra=b*uZonK*max(-dot(n,uZon),0.)*zonlicht(p,-n,.05)*.45; // doek laat licht door
  float sn=uSneeuw*smoothstep(.3,.7,n.y);
#ifdef LOS
  sn=0.; // een toestel in de lucht blijft vrij van sneeuw, anders valt het weg tegen de witte stad
#else
  if(m==40) b*=.86+.3*wolk(p.xz*vec2(1.7,.6)); else if(m!=1&&m!=5&&m!=9&&m!=10&&m!=12&&m!=13) b=mix(mix(b,vec3(dot(b,vec3(.3,.5,.2))*.6+.35),uSneeuw*(m==41?.12:m>=30&&m<=34?.2:.5)),C(250.,252.,255.),m==41?sn*.45:m>=30&&m<=34?sn*.55:sn); // de kerstboom blijft groen onder de sneeuw
#endif
  vec3 v=volume(p+n*1.1);
#if defined(INSTANTIE) || defined(LOS)
  float z=zonlicht(p,n,bias);
#else
  float z=zonlicht(abs(n.y)<.5&&m!=2?p+n*.6:p,n,bias); // lijsten steken uit; kijk daar voorbij, anders krijgt de schaduw tandjes
#endif
  vec3 k=b*schijn(n,p,v,z)+extra; vec3 r=reflect(V,n);
  k+=glans*(uZonK*z*pow(max(dot(r,uZon),0.),28.)*.6+hemelBasis(r)*.3*pow(1.-max(-dot(V,n),0.),3.));
  if(m>=30&&m<=34) k+=b*(uZonK*z*.5+v)*pow(1.-max(-dot(V,n),0.),3.)*.35; // stof en haar vangen licht langs de rand
  if(m==40) k=mix(k,hemelBasis(r),.10+.55*pow(1.-max(-dot(V,n),0.),3.)); // ijs spiegelt de lucht
  if(m==1) k=b*(.35+5.*uLampen);
  if(m==10){ vec2 kq=vec2(q.x,-q.y)*.17+h2(floor(p.xz*.2)); vec3 g=plaatFijn(kq,12.+step(.5,h2(floor(p.xz*.1))),fw.x*.17); float f=.05+.6*pow(1.-max(-dot(V,n),0.),4.); k=mix(g*(.16+2.1*uLampen),hemelBasis(vec3(r.x,abs(r.y)+.02,r.z)),f); k+=uGloed*pow(max(dot(r,uZon),0.),140.)*4.*z; } // glas in lood
  if(m==12){ float f=.05+.9*pow(1.-max(-dot(V,n),0.),4.5); vec2 kq=(q+dot(q,vec2(.13,.07)))*vec2(.36,-.36); kq.y=clamp(-(p.y-.35)/2.9,-.98,-.02); vec3 g=plaatFijn(kq,floor(vK.b*255.+.5),fw.x*.36)*(.40+2.4*uLampen)*vec3(1.1,.95,.76); k=mix(g,hemelBasis(vec3(r.x,abs(r.y)+.02,r.z))*clamp(v.x*1.6,.2,1.),clamp(f,0.,1.)*.9); } // etalage: verlicht, met de waren erin
  if(m==5||m==9||m==13){ float f=.06+.94*pow(1.-max(-dot(V,n),0.),4.); vec2 kq=q*vec2(.23,-.23)+(m==13?vK.r*3.:h2(floor(p.xz*.4))*3.); vec3 bin=plaatFijn(kq,11.,fw.x*.23)*(m==13?.07+1.9*uLampen*vK.g:.16+1.9*uLampen); vec2 rt=abs(fract(vec2(q.x*1.35+q.y,q.x*1.35-q.y)*3.1)-.5); float lood=smoothstep(.055,.02,min(rt.x,rt.y))*smoothstep(.03,.008,fw.x); if(m==5) bin*=1.-.75*lood; k=mix(bin,hemelBasis(vec3(r.x,abs(r.y)+.02,r.z))*clamp(v.x*1.6,0.2,1.),clamp(f+.12*(1.-uLampen),0.,1.)); k+=uGloed*pow(max(dot(r,uZon),0.),140.)*6.*z; }
  gl_FragColor=af(mist(k,p),p); }`,
};

/** Dezelfde vorm, plat op straat gelegd langs de zonnestralen: de lange schaduw. */
export const plak = {
  vertexShader: /* glsl */ `
attribute vec4 aKleur, aPlek, aTint; uniform float uTijd; uniform vec3 uZon; varying vec3 vP; varying float vH;
${mensGlsl}
void main(){ vec3 p=position, n=vec3(0.,1.,0.); float c=cos(aPlek.w), s=sin(aPlek.w), maat=aTint.a; beweeg(p,n,aKleur.a*255.,aPlek,maat,uTijd,vec3(1e4)); p*=maat; p.xz=mat2(c,-s,s,c)*p.xz; p+=aPlek.xyz;
  vH=max(p.y,0.); p.xz-=uZon.xz/max(uZon.y,.12)*vH; p.y=.02; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP; varying float vH;
void main(){ float a=zonlicht(vP,vec3(0.),.06)*(1.-uSneeuw*.6)*smoothstep(7.,1.5,vH)*exp(-pow(distance(vP,uCam)*uMist.x,uMist.y)); if(a<.03) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.34,.36,.46),a),1.); }`,
};
