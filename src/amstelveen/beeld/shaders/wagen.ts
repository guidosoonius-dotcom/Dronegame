import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { EN } from '../../../taal';

/** Wat er in lak en glas weerspiegelt: de lucht, een grillige rij bomen en gebouwen, en de straat. De rij hangt vast aan de plek, dus hij glijdt over de auto als die rijdt. */
export const rondomGlsl = /* glsl */ `
vec3 rondom(vec3 p, vec3 r, vec3 v, float zon, float fijn){ vec2 h=normalize(r.xz+vec2(1e-4)), q=p.xz*.35+h*46.; float top=.03+.24*smoothstep(.32,.74,ruis(q*.11)*.65+ruis(q*.37)*.35);
  vec3 k=uitLucht(vec3(r.x,max(r.y,.02),r.z),fijn); if(uEffen>.5) return k; vec3 w=vec3(-h.x,.15,-h.y);
  k=mix(k,mix(C(74.,78.,50.),C(128.,112.,96.),ruis(q*.23+9.))*(omgeving(w)*v.x+uZonK*max(dot(w,uZon),0.)*.22+uKaats*v.y*.25)*(.6+.8*ruis(vec2(q.x*.9+q.y*.7,r.y*24.))),smoothstep(top+.03,top-.03,r.y)*(1.-.5*uSneeuw));
  return mix(k,mix(C(104.,102.,102.),C(214.,220.,232.),uSneeuw)*(uHemel*v.x*.9+uZonK*uZon.y*zon*.8),smoothstep(.01,-.07,r.y)); }`;

/** De lijnbus van binnen: door de zijramen zie je de passagiers en de ramen aan de overkant, voorin de chauffeur. l en d: waar je door het glas kijkt en je blik, gezien vanuit de bus; buiten: wat je door de andere ramen ziet. */
const busGlsl = /* glsl */ `
vec3 inBus(vec3 l, vec3 d, vec3 buiten, float dag, float nr, float opzij, float w){ vec3 licht=omgeving(vec3(0.,1.,0.))*dag*.30+C(255.,236.,206.)*(.02+.95*uLampen), k; float ty=d.y>0.?(2.70-l.y)/max(d.y,1e-3):(.42-l.y)/min(d.y,-1e-3);
  if(opzij>.5){ float dx=max(abs(d.x),.08), t3=2.30/dx; if(ty<t3){ float x=l.x+d.x*ty; k=d.y>0.?C(206.,208.,208.)*licht*.7+C(255.,240.,212.)*uLampen*2.6*smoothstep(.15,.09,abs(abs(x)-.46)):C(50.,54.,62.)*licht; } else { vec3 q=l+d*t3; float u=mod(q.z+5.04,1.42); k=mix(C(112.,116.,122.)*licht*.7,buiten*.62,step(.08,u)*step(u,1.34)*step(1.50,q.y)*step(q.y,2.60)); }
    for(int i=0;i<2;i++){ float a=(i==0?1.86:.44)/dx; if(a>min(ty,t3)) continue; vec3 h=l+d*a; float c=floor(h.z/.79), f=(h.z/.79-c-.5)*.79, lot=h2(vec2(c+nr*7.,float(i)*3.+sign(l.x))), kl=h1(lot*37.), y=h.y-.06*h1(lot*9.); k=mix(k,C(24.,58.,104.)*licht,smoothstep(w,-w,max(abs(f-.23)-.055,h.y-1.62)));
      if(lot<.52){ k=mix(k,(kl<.3?C(34.,38.,48.):kl<.55?C(116.,62.,48.):kl<.8?C(150.,142.,126.):C(48.,84.,82.))*licht,smoothstep(w,-w,length(vec2(f,(y-1.27)*.60))-.205)); float hd=length(vec2(f+.03,(y-1.70)*.82))-.105; k=mix(k,mix(mix(C(214.,168.,140.),C(120.,80.,58.),step(.7,h1(lot*51.))),mix(C(42.,32.,28.),C(150.,116.,74.),step(.75,h1(lot*77.))),smoothstep(-.015,.015,f+(y-1.70)*.9-.01))*licht,smoothstep(w,-w,hd)); } } }
  else { float dz=max(abs(d.z),.1), t3=8./dz; k=C(60.,64.,70.)*licht*.35; if(ty<t3){ float z=ty*dz; k=d.y>0.?C(190.,192.,194.)*licht*.55*exp(-z*.12)+C(255.,240.,212.)*uLampen*2.2*smoothstep(.15,.09,abs(abs(l.x+d.x*ty)-.46)):C(44.,48.,56.)*licht*exp(-z*.2); }
    vec3 h=l+d*(1.05/dz); vec2 q=vec2(h.x-.52,h.y); k=mix(k,C(30.,34.,42.)*licht,smoothstep(w,-w,max(abs(q.x)-.26,q.y-1.86))); k=mix(k,C(44.,78.,128.)*licht,smoothstep(w,-w,length(vec2(q.x,(q.y-1.42)*.62))-.27)); k=mix(k,mix(C(206.,160.,132.),C(48.,38.,34.),smoothstep(1.99,2.03,q.y))*licht,smoothstep(w,-w,length(vec2(q.x,(q.y-1.95)*.80))-.115));
    h=l+d*(.55/dz); q=vec2(h.x-.52,h.y); k=mix(k,C(16.,17.,19.)*licht,smoothstep(w,-w,abs(length(vec2(q.x,(q.y-1.36)*1.7))-.23)-.02)); k=mix(k,C(26.,28.,31.)*licht,smoothstep(w,-w,h.y-1.30)); }
  return k; }`;

/** Eén tekenopdracht per soort voertuig: carrosserie, draaiende wielen en kentekens in één vorm. aSoort: laag + 32 x deel, dan de as (z, x) en de straal in centimeters; onder nul stuurt dat wiel mee. Bij de lijnbus staat er een 1 waar anders de as staat. */
export const wagen = {
  vertexShader: /* glsl */ `
attribute vec2 aUv; attribute vec4 aSoort, aPlek, aLak, aRij, aLamp; varying vec3 vP, vN, vL, vT; flat varying vec4 vLak, vLamp, vW;
void main(){ vec3 p=position, n=normal; float deel=floor(aSoort.x/32.+.01); vT=vec3(aUv,aSoort.x-deel*32.); vW=vec4(0.); vL=p; vLak=aLak; vLamp=aLamp;
  if(deel>.5&&deel<1.5){ float r=abs(aSoort.w)*.01, a=mod(aRij.x/r,6.2831853), c=cos(a), s=sin(a); vec3 m=vec3(aSoort.z*.01,r,aSoort.y*.01); p-=m; p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z); n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);
    if(aSoort.w<0.){ c=cos(aRij.y); s=sin(aRij.y); p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x); n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x); } p+=m; vW=vec4((floor(aUv*4.)+.5)*.25,min(abs(aRij.z)/r*.016,.62),1.); }
  else if(deel>1.5){ vW.w=-1.; vT.xy=aUv; }
  else p.y-=p.z*aLamp.x*.008; // remmen: de neus duikt iets
  float c=cos(aRij.w), s=sin(aRij.w); p.yz=vec2(c*p.y+s*p.z,c*p.z-s*p.y); n.yz=vec2(c*n.y+s*n.z,c*n.z-s*n.y); c=cos(aPlek.w); s=sin(aPlek.w); if(deel<.5&&aSoort.y>.5) vW=vec4(-2.,c,s,0.); p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x); n.xz=vec2(c*n.x+s*n.z,c*n.z-s*n.x);
  p+=aPlek.xyz; vP=p; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + rondomGlsl + busGlsl + /* glsl */ `
uniform sampler2DArray uWagen; uniform sampler2D uBeelden; varying vec3 vP, vN, vL, vT; flat varying vec4 vLak, vLamp, vW;
void main(){ vec3 p=vP, V=normalize(p-uCam), n=normalize(vN); if(!gl_FrontFacing){ gl_FragColor=af(mist(vec3(.006),p),p); return; } // binnenin is het donker
  vec4 t; vec2 dx=dFdx(vT.xy), dy=dFdy(vT.xy); if(vW.w<-.5){ float i=floor(vLamp.w+.5), j=i-8.; if(j>-.5) i=8.+(vT.x<.39?mod(j,8.):vT.x<.72?mod(floor(j/8.),8.):floor(j/64.)); vec2 vak=i<7.5?vec2(mod(i,4.),12.+floor(i*.25)):i<11.5?vec2(i-8.,15.):vec2(3.,i-4.); t=textureGrad(uWagen,vec3((vak+vT.xy)*vec2(.25,.0625),vT.z),dx*vec2(.25,.0625),dy*vec2(.25,.0625)); }
  else if(vW.w>.5&&vW.z>.03){ t=vec4(0.); vec2 d=vT.xy-vW.xy; for(int i=0;i<6;i++){ float a=(float(i)*.2-.5)*vW.z, c=cos(a), s=sin(a); t+=textureGrad(uWagen,vec3(vW.xy+mat2(c,s,-s,c)*d,vT.z),dx,dy)*.1666667; } } else t=textureGrad(uWagen,vT,dx,dy);
  float glas=smoothstep(.68,.95,t.a), half_=smoothstep(.16,.42,t.a)*(1.-smoothstep(.62,.85,t.a)), w=max(vW.w,0.), hel=max(t.r,max(t.g,t.b)), dof=hel-min(t.r,min(t.g,t.b)), rand=smoothstep(.36,.56,hel)*smoothstep(.20,.10,dof)*smoothstep(.03,.12,t.a)*(1.-smoothstep(.93,.99,t.a)), lak=max(half_,rand)*(1.-w), velg=half_*w, nv=max(-dot(V,n),0.), fr=1.-nv; fr=fr*fr*fr*fr*fr; vec3 b=uitFoto(t.rgb); glas*=1.-rand; b*=1.-.38*velg; vec3 verf=vLak.a>1.5?mix(vLak.rgb,vec3(.66),smoothstep(1.16,1.19,vL.y+vL.z*.03)):vLak.rgb; float metaal=vLak.a>1.5?0.:vLak.a;
  b=mix(b,b*verf*1.613*mix(1.,.55+.75*nv*nv,metaal),lak); if(uEffen>.5) b=mix(b,vec3(.70,.68,.67),.75);
  float sn=uSneeuw*(1.-uEffen)*vLamp.z*(1.-w)*smoothstep(.45,.85,n.y+(ruis(p.xz*5.)-.5)*.35); b=mix(b,vec3(.80,.84,.92),sn); lak*=1.-sn; glas*=1.-sn;
  float bus=0., opzij=0., ruit=0., krant=0.; vec2 ku=vec2(0.); vec3 dL=fwidth(vL); if(vW.x<-1.&&uEffen<.5){ vec3 ln=vec3(vW.y*n.x-vW.z*n.z,n.y,vW.z*n.x+vW.y*n.z); opzij=step(.6,abs(ln.x))*smoothstep(1.42,1.45,vL.y)*smoothstep(2.86,2.83,vL.y)*step(-5.04,vL.z)*step(vL.z,4.92); float voor=step(.42,ln.z)*step(4.5,vL.z)*smoothstep(1.17,1.21,vL.y)*smoothstep(2.93,2.89,vL.y)*smoothstep(1.17,1.13,abs(vL.x)); bus=max(opzij,voor);
    if(bus>.01){ float u=mod(vL.z+5.04,1.42); ruit=opzij>.5?smoothstep(.04,.06,u)*smoothstep(1.38,1.36,u)*smoothstep(1.49,1.51,vL.y)*smoothstep(2.63,2.61,vL.y):smoothstep(2.50,2.48,vL.y); ln=opzij>.5?vec3(sign(ln.x),0.,0.):normalize(vec3(vL.x*.16,.15,1.)); n=normalize(mix(n,vec3(vW.y*ln.x+vW.z*ln.z,ln.y,vW.y*ln.z-vW.z*ln.x),bus)); nv=max(-dot(V,n),0.); fr=1.-nv; fr=fr*fr*fr*fr*fr; glas=mix(glas,1.,bus); lak*=1.-bus; b=mix(b,vec3(.010),bus); ku=vec2((vL.x+.88)/1.76,(2.85-vL.y)/.28); krant=opzij>.5?0.:step(0.,ku.x)*step(ku.x,1.)*step(0.,ku.y)*step(ku.y,1.); } }
  vec3 v=volume(p+n*.9+vec3(0.,.3,0.)); v.xy*=mix(.42,1.,smoothstep(.05,.75,vL.y+n.y*.45)); float z=zonlicht(p,n,.16); vec3 k=b*schijn(n,p,v,z), r=reflect(V,n); if(bus*ruit>.01) k=mix(k,inBus(vL,vec3(vW.y*V.x-vW.z*V.z,V.y,vW.z*V.x+vW.y*V.z),rondom(p+V*2.6,V,v,1.,3.),v.x,floor(vLamp.w*.37),opzij,.012+dL.y),bus*ruit);
  float F=lak*(.045+.75*fr)+glas*(.065+.88*fr)+velg*(.12+.3*fr), s=max(dot(r,uZon),0.); if(F>.004) k=mix(k,rondom(p,r,v,z,lak>.5?1.8:1.2)*mix(vec3(1.),b*1.4,velg),F);
  float s8=s*s; s8*=s8; s8*=s8; float s64=s8*s8; s64*=s64; s64*=s64; k+=uZonK*z*(s64*s64*s64*(lak*3.6+glas*7.)+s8*s8*s8*(lak*(.03+.16*metaal)*(verf+.10)*1.6+velg*.2)); // de zon zelf, en een zachte gloed in metaallak
  float fel=smoothstep(.70,.96,t.a)*(1.-w)*(1.-rand)*smoothstep(.36,.62,hel), rood=smoothstep(1.5,2.4,t.r/max(max(t.g,t.b),.02)); if(fel>.01){ k+=fel*(vL.z<0.?rood*vec3(1.,.035,.02)*(vLamp.y*(.25+2.2*uLampen)+vLamp.x*7.):(1.-rood)*vec3(1.,.95,.86)*b*vLamp.y*(1.6+9.*uLampen)); }
  if(krant>.5){ vec2 r0=vec2(112.,18.), cel=(floor(ku*r0)+.5)/r0; float grof=dL.x/1.76, fijn=smoothstep(.0085,.0030,grof); vec3 T=uitFoto(textureLod(uBeelden,(vec2(${EN ? 'vLamp.w<7.5?768.:512.,vLamp.w<7.5?640.:672.' : '512.,vLamp.w<7.5?640.:672.'})+mix(ku,cel,fijn)*vec2(256.,32.))/vec2(1024.,768.),mix(clamp(log2(grof*256.),0.,3.),0.,fijn)).rgb); k+=T*mix(.75,1.5*smoothstep(.50,.28,length(fract(ku*r0)-.5)),fijn)*(1.7+2.6*uLampen); } // de lichtkrant
  gl_FragColor=af(mist(k,p),p); }`,
};

/** De schaduw van een auto op straat: twee dozen, uitgesmeerd in de richting van de zon, met een rand die zachter wordt naarmate hij verder weg valt. DEEL 0: het donker onder de auto, 1: de kern, 2: de zachte rand. */
export const wagenSchaduw = {
  vertexShader: /* glsl */ `
attribute vec4 aPlek, aDoos, aKap; uniform vec3 uZon; varying vec3 vP; varying vec2 vQ; flat varying vec4 vD, vK; flat varying vec2 vS;
void main(){ float c=cos(aPlek.w), s=sin(aPlek.w); vec2 z=-uZon.xz/max(uZon.y,.12); vS=vec2(c*z.x-s*z.y,s*z.x+c*z.y); vD=aDoos; vK=aKap; float H=max(aDoos.z,aDoos.w);
#if DEEL == 0
  H=0.;
#endif
  vec2 lo=min(vS*H,0.)-aDoos.xy-.55, hi=max(vS*H,0.)+aDoos.xy+.55, q=mix(lo,hi,position.xy*.5+.5); vQ=q; vec3 p=vec3(c*q.x+s*q.y,.02+q.y*aKap.w,c*q.y-s*q.x)+aPlek.xyz; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP; varying vec2 vQ; flat varying vec4 vD, vK; flat varying vec2 vS;
float doos(vec2 q, vec2 h, vec2 e){ vec2 a=max(q-h-max(e,0.),-q-h+min(e,0.)), w=normalize(vec2(-e.y,e.x)+1e-5); return max(max(a.x,a.y),abs(dot(w,q))-dot(abs(w),h)); }
float zacht(vec2 q, vec2 h, vec2 e){ float t=clamp(dot(q,e)/max(dot(e,e),.01),0.,1.), w=mix(.03,.10+.035*length(e),t); return 1.-smoothstep(-w,w,doos(q,h,e)); }
void main(){ float ver=distance(vP,uCam), weg=smoothstep(190.,120.,ver);
#if DEEL == 0
  vec2 a=abs(vQ)-vD.xy+.28; float d=length(max(a,0.))+min(max(a.x,a.y),0.), ao=smoothstep(.62,-.25,d)*weg; if(ao<.02) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.20,.20,.23),ao*.92),1.);
#else
  float a=max(zacht(vQ,vD.xy-.06,vS*vD.z),zacht(vQ-vec2(0.,vK.x),vK.yz,vS*vD.w));
#if DEEL == 1
  if(a<.97) discard;
#else
  if(a<.02) discard;
#endif
  a*=zonlicht(vP,vec3(0.),.06)*(1.-uSneeuw*.6)*weg*exp(-pow(ver*uMist.x,uMist.y)); gl_FragColor=vec4(mix(vec3(1.),vec3(.34,.36,.46),a),1.);
#endif
}`,
};

/** Alle brandende lampen: van auto's, verkeerslichten en het vliegtuig. Een felle kern met een zachte krans, altijd naar je toe. */
export const gloed = {
  vertexShader: /* glsl */ `
attribute vec4 aLicht, aKleur; uniform float uPx; uniform vec3 uMist; varying vec2 vU; varying vec4 vK;
void main(){ vec4 o=viewMatrix*vec4(aLicht.xyz,1.); float ver=length(o.xyz); o.xyz*=1.-min(.30/ver,.3); float r=max(aLicht.w,-o.z*3.4/(uPx*projectionMatrix[1][1])); vU=position.xy; o.xy+=position.xy*r; vK=vec4(aKleur.rgb*exp(-pow(ver*uMist.x*.6,uMist.y)),aKleur.a); gl_Position=projectionMatrix*o; }`,
  fragmentShader: /* glsl */ `
uniform float uDirect; varying vec2 vU; varying vec4 vK;
void main(){ float d=dot(vU,vU); if(d>1.) discard; if(vK.a<0.){ gl_FragColor=vec4(uDirect>.5?min(vK.rgb,vec3(1.)):vK.rgb*(1.-.45*d),1.); return; } float k=1.-d; k=k*k*k*vK.a+exp(-d*34.)*1.6; vec3 l=vK.rgb*k; gl_FragColor=vec4(uDirect>.5?min(l*.35,vec3(1.)):l,1.); }`,
};
