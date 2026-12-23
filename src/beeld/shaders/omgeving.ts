import { muurGlsl } from '../../stad/stijlen';
import { gedeeld, KAART } from './gedeeld';

const vlakVertex = /* glsl */ `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;

export const STER = { x: 30.5, y: -25.5 }; // de ster in het plaveisel, voor het Stadhuis

export const grond = {
  vertexShader: vlakVertex,
  fragmentShader: gedeeld + /* glsl */ `
varying vec3 vP;
// klinkers in keperverband: x afstand tot de voeg, y nummer van de steen
vec2 keper(vec2 p){ vec2 i=floor(p), f=fract(p); float c=mod(i.x-i.y,4.); vec2 b=i; float d;
  if(c<.5) d=min(f.x,min(f.y,1.-f.y)); else if(c<1.5){ d=min(1.-f.x,min(f.y,1.-f.y)); b.x-=1.; } else if(c<2.5) d=min(1.-f.y,min(f.x,1.-f.x)); else { d=min(f.y,min(f.x,1.-f.x)); b.y+=1.; }
  return vec2(d,h2(b)); }
void main(){ vec3 p=vP; vec2 k=kaart(p); vec3 m=texture(uGrond,k).rgb; vec2 bk=abs(k-.5); if(max(bk.x,bk.y)>.499) m=vec3(0.,.6*step(.5,wolk(vP.xz*.013)),0.); if(m.r>.5) discard;
  vec3 naar=p-uCam; float ver=length(naar); vec3 V=naar/ver; vec2 e=vec2(p.x,-p.z); float px=fwidth(e.x)+fwidth(e.y), dicht=smoothstep(.11,.02,px), w=wolk(e*.09), wf=wolk(e*.7);
  float weg=smoothstep(.42,.58,m.b), groen=smoothstep(.45,.6,m.g), rand=smoothstep(.10,.03,abs(m.b-.5))*(1.-groen);
  vec2 s=keper(e*9.5), t=keper(mat2(.7071,.7071,-.7071,.7071)*e*8.); vec2 q=mix(t,s,weg);
  vec3 straat=mix(C(168.,140.,120.),C(152.,102.,84.),weg)*(.86+.28*w)*(.93+.14*wf);
  float plein=smoothstep(66.,58.,distance(e,vec2(36.,10.)))*(1.-weg*.6); straat=mix(straat,C(206.,184.,146.)*(.9+.2*w),plein*.85);
  vec2 r=e*mat2(.951,.309,-.309,.951); float band=plein*smoothstep(.45+px,.45-px,abs(fract(r.x/9.)*9.-4.5)*1.); straat=mix(straat,C(140.,118.,104.),band*.35);
  // de ster op de Markt
  vec2 z=e-vec2(${STER.x.toFixed(1)},${STER.y.toFixed(1)}); float rr=length(z), a=mod(atan(z.y,z.x)+.31,.7853982)-.3926991, punt=rr*cos(a)+rr*abs(sin(a))*2.1; float st=smoothstep(9.4+px*2.,9.4-px*2.,punt), rk=smoothstep(12.4+px,12.4-px,rr);
  straat=mix(straat,C(214.,188.,156.),rk*.7); straat=mix(straat,mix(C(192.,84.,58.),C(166.,62.,48.),step(0.,a)),st*.92); straat=mix(straat,C(120.,96.,84.),smoothstep(.28+px,.28-px*.5,abs(rr-12.4))*.7);
  straat*=mix(1.,(.80+.40*q.y)*mix(.52,1.,smoothstep(.02,.10,q.x)),dicht*(1.-groen)); straat=mix(straat,C(176.,170.,160.),rand*.75);
  vec3 gras=mix(C(92.,112.,44.),C(126.,130.,54.),wf)*(.8+.4*ruis(e*9.)*dicht);
  vec3 b=mix(straat,gras,groen); vec3 n=vec3(0,1,0); n=normalize(n+vec3(ruis(e*9.5)-.5,0.,ruis(e*9.5+7.)-.5)*.12*dicht+vec3(q.y-.5,0.,h1(q.y*9.)-.5)*.07*dicht);
  // gevallen blad, vooral onder de bomen
  float kr=texture(uKaart,regio(p)).g; float onder=smoothstep(.5,3.,kr); vec2 c=floor(e*5.), o=fract(e*5.)-.5; float hb=h2(c); vec2 oo=o-(vec2(h2(c+3.),h2(c+5.))-.5)*.6; float blad=step(hb,.05+.5*onder)*smoothstep(.17,.12,length(oo*vec2(1.,1.7+hb)))*smoothstep(.10,.03,px); blad=max(blad,onder*.38*(1.-smoothstep(.03,.10,px)*1.)*step(.10,px));
  b=mix(b,mix(C(214.,128.,36.),C(178.,76.,30.),h2(c+9.)),blad*(1.-uSneeuw));
  vec3 sn=mix(C(236.,240.,250.),C(214.,220.,236.),smoothstep(.45,.75,wolk(e*.8))*.8)*(1.-.10*weg*wf); b=mix(b,sn,uSneeuw*.96); n=normalize(mix(n,vec3(0,1,0),uSneeuw));
  vec3 v=volume(p+vec3(0.,1.,0.)); float zon=zonlicht(p,vec3(0.),.06); vec3 L=b*schijn(n,p,v,zon);
  // strijklicht: natte plekken en gladde klinkers spiegelen de lucht
  float nat=smoothstep(.60,.72,wolk(e*.16+2.))*(1.-groen)*(1.-uSneeuw), f=pow(1.-max(-V.y,0.),5.); vec3 rf=reflect(V,normalize(n+vec3(ruis(e*2.+uTijd*.2)-.5,0.,ruis(e*2.+9.)-.5)*.05));
  float open=clamp(v.x*1.5-.15,0.,1.); L+=hemelBasis(vec3(rf.x,abs(rf.y),rf.z))*f*mix(.16,.75,nat)*open*(1.-uSneeuw*.8); L+=uZonK*zon*pow(max(dot(rf,uZon),0.),mix(18.,160.,nat))*mix(.05,.5,nat)*(1.-uSneeuw);
  gl_FragColor=af(mist(L,p),p); }`,
};

export const water = {
  vertexShader: vlakVertex,
  fragmentShader: gedeeld + muurGlsl + /* glsl */ `
varying vec3 vP;
void main(){ vec3 p=vP, naar=p-uCam; float ver=length(naar); vec3 v=naar/ver; float t=uTijd*.45, fijn=smoothstep(60.,6.,ver); vec2 e=p.xz;
  vec2 g=vec2(ruis(e*.9+vec2(t,t*.6))-.5,ruis(e*.9+vec2(-t*.7,t)+40.)-.5)+fijn*.42*vec2(ruis(e*3.3+t*1.3)-.5,ruis(e*3.3-t+9.)-.5)+smoothstep(14.,3.,ver)*.12*vec2(ruis(e*9.1-t*2.)-.5,ruis(e*9.1+t*1.7)-.5);
  vec2 vl=normalize(v.xz), dw=vec2(-vl.y,vl.x); vec2 gg=vl*dot(g,vl)*.070+dw*dot(g,dw)*.016; vec3 n=normalize(vec3(gg.x,1.,gg.y)), r=reflect(v,n); r.y=abs(r.y)+.015; r=normalize(r);
  // spiegeling: loop over de kaart van bovenaf tot de straal een huis of boom raakt, met de kleur van dat pand
  float st=.55, d=.5, soort=0., vd=0.; vec3 q=p; vec4 m=vec4(0.);
  for(int i=0;i<24;i++){ q=p+r*d; vec2 uv=regio(q); if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) break; m=texture(uKaart,uv); if(m.r>q.y&&m.r>1.){ soort=1.; break; } if(m.g>q.y&&q.y>2.8){ soort=2.; break; } vd=d; d+=st; st*=1.15; }
  if(soort>.5) for(int i=0;i<6;i++){ float h=(vd+d)*.5; q=p+r*h; vec4 w=texture(uKaart,regio(q)); if(soort<1.5?w.r>q.y:w.g>q.y){ d=h; m=w; } else vd=h; } q=p+r*d; vec3 in_=vec3(vl.x,0.,vl.y); if(soort>.5&&soort<1.5){ vec2 kg=vec2(textureSize(uKaart,0)); ivec2 kp=ivec2(regio(q+in_*.9)*kg); m=texelFetch(uKaart,kp,0); } // halveer tot aan de gevel; het nummer van het pand mag niet worden gemengd, dat gaf korrel
  vec3 beeld=hemel(r);
  if(soort>.5){ vec3 vo=volume(q-in_*1.8); vec3 nn=-in_; float langs=abs(in_.x)>abs(in_.z)?q.z:q.x; float zo=zonlicht(q-in_*2.4,vec3(0.),.3); float id=floor(m.b+.5);
    vec3 b=soort<1.5?(id<-.5?MUUR[int(-id-.5)&31]:steenkleur(id,1800.)):mix(C(222.,140.,40.),C(196.,96.,34.),h2(floor(q.xz*.2))); if(soort>1.5) b*=.85+.3*ruis(q.xz*1.4+q.y*1.4);
    float raam=0.; if(soort<1.5){ vec2 c=vec2(langs/1.9,q.y/3.); vec2 cf=abs(fract(c)-.5); raam=step(cf.x,.27)*step(cf.y,.31)*step(q.y,m.r-1.); }
    b=mix(b,C(236.,236.,240.),uSneeuw*.8); beeld=b*schijn(nn,q,vo,zo*.75); vec3 ruit=mix(hemelBasis(vec3(-r.x,.3,-r.z))*.45,vec3(1.6,.64,.18),step(.5,h2(floor(vec2(langs/1.9,q.y/3.))+id))*uLampen); beeld=mix(beeld,ruit,raam*.9);
    beeld=mist(beeld,q);
    if(soort<1.5){ vec3 a=q+in_*.95, zij=vec3(dw.x,0.,dw.y)*.34; float dek=.5*(smoothstep(-.7,.7,texture(uKaart,regio(a+zij)).r-q.y)+smoothstep(-.7,.7,texture(uKaart,regio(a-zij)).r-q.y)); beeld=mix(hemel(r),beeld,smoothstep(.12,.88,dek)); } } // zachte rand, de kaart heeft blokjes van 23 cm
  float f=.06+.94*pow(1.-max(dot(-v,n),0.),3.6); vec3 vo=volume(p+vec3(0.,1.,0.)); float zon=zonlicht(p,vec3(0.),0.);
  vec3 diep=mix(C(44.,58.,40.),C(28.,40.,66.),uSneeuw)*(uHemel*vo.x+uZonK*zon*.16+uKaats*vo.y*.5); vec3 k=mix(diep,beeld,clamp(f*1.05+.10,0.,1.));
  k+=uZonK*zon*pow(max(dot(r,uZon),0.),420.)*5.;
  float kr=texture(uKaart,regio(p)).g; vec2 c=floor(e*3.4+vec2(t*.15,0.)), o=fract(e*3.4+vec2(t*.15,0.))-.5; float hb=h2(c); float blad=step(hb,.02+.2*smoothstep(.5,3.,kr))*smoothstep(.2,.14,length((o-(vec2(h2(c+3.),h2(c+5.))-.5)*.5)*vec2(1.,1.8)))*fijn;
  k=mix(k,mix(C(226.,140.,40.),C(186.,84.,34.),h2(c+9.))*(uHemel*vo.x+uZonK*zon*.35),blad*(1.-uSneeuw)); k=mix(k,C(190.,206.,232.)*.8,smoothstep(.62,.72,wolk(e*.22+3.))*.55*uSneeuw);
  // kroos en blad verzamelen zich langs de kademuur
  vec2 uk=kaart(p); float s=1.6/816., land=0.; for(int i=0;i<4;i++){ float a=float(i)*1.5708+.6; land+=1.-smoothstep(.3,.7,texture(uGrond,uk+vec2(cos(a),sin(a))*s).r); }
  float veld=smoothstep(.50,.72,wolk(e*.11+7.))*.55+min(land*.5,1.)*smoothstep(.30,.62,wolk(e*.23+2.)); vec2 drijf=vec2(t*.05,t*.03); vec3 kl=plaat((e+drijf)/3.4,4.); float kd=max(kl.r,max(kl.g,kl.b)), ligt=smoothstep(.05,.16,kd*1.15-(1.-clamp(veld,0.,1.))*.42)*smoothstep(150.,60.,ver)*(1.-uSneeuw);
  k=mix(k,kl*1.25*schijn(vec3(0.,1.,0.),p,vo,zon),ligt*.94);
  gl_FragColor=af(mist(k,p),p); }`,
};

export const lucht = {
  vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=q.xyww; }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vD; void main(){ vec3 d=normalize(vD), k=hemel(d); float z=dot(d,uZon);
  k+=uGloed*(1.-uSneeuw)*(smoothstep(.99925,.99962,z)*26.+pow(max(z,0.),900.)*5.); float ster=smoothstep(.9975,1.,h2(floor(opKoepel(d)*vec2(700.,240.))))*smoothstep(.25,.6,d.y)*max(uLampen-.75,0.)*3.; k+=ster;
  vec4 u=af(k,uCam+d*900.); gl_FragColor=vec4(u.rgb,uDirect>.5?1.:900.); }`,
};

/** Tekent één keer een wolkenhemel van stapelwolken: r dekking, g belicht deel, b dunne rand. De kleur volgt later uit het tijdstip. */
export const wolken = /* glsl */ `
varying vec2 vUv; uniform vec3 uZon;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float h3(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float r3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); float a=mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); return a; }
void main(){ float az=(vUv.x-.5)*6.2831853, y=vUv.y*vUv.y, el=asin(clamp(y,0.,1.)), co=sqrt(max(0.,1.-y*y)); vec3 d=vec3(sin(az)*co,y,-cos(az)*co);
  float zaz=atan(uZon.x,-uZon.z), zel=asin(uZon.y); vec2 rim=vec2(r3(d*34.)-.5,r3(d*34.+9.)-.5)+.55*vec2(r3(d*80.)-.5,r3(d*80.+5.)-.5); float dek=0., licht=0., dun=0.;
  for(int c=0;c<26;c++){ float k=float(c), a=h1(k+.7), b=h1(k*3.1+2.), ce=.055+.40*b*b, s=(.05+.13*h1(k*5.3+1.))*(.55+ce*2.4), ca=(k+a*.9)*.2416609-3.1415926;
    float dx=az-ca; dx=(dx-6.2831853*floor(dx/6.2831853+.5))*cos(ce); if(abs(dx)>s*2.6||el<ce-s*.4||el>ce+s*2.) continue;
    float bz=-1., bq=0.; vec3 bn=vec3(0.);
    for(int i=0;i<18;i++){ float f=float(i), x=(f/17.)*2.-1.+(h1(f+k*7.)-.5)*.16, bult=1.-x*x*.85, v=h1(f*2.3+k*11.); float r=s*(.12+.40*bult*(.45+.65*v)); vec2 m=vec2(x*s*1.75,s*.16+bult*s*.62*h1(f*4.1+k)*step(.3,v)); 
      vec2 q=(vec2(dx,el-ce)-m)/r+rim*vec2(.34); float w=1.-dot(q,q); if(w>0.){ float z=sqrt(w)*r+.25*r; if(z>bz){ bz=z; bn=vec3(q,sqrt(w)); } bq=max(bq,w); } }
    float bodem=smoothstep(-.10,.10,(el-ce)/s+rim.y*.35+.02); float al=smoothstep(.0,.16,bq)*bodem; if(al<=0.) continue;
    vec3 L=normalize(vec3((zaz-az)*.55,(zel-el)*.4+.75,.42)); if(abs(zaz-az)>3.1415926) L.x=-L.x; L=normalize(L);
    float li=smoothstep(-.25,.95,dot(normalize(bn+vec3(rim*.55,0.)),L)); li*=.45+.55*smoothstep(-.05,.95,(el-ce)/s); licht=mix(licht,li,al); dun=mix(dun,smoothstep(.5,.0,bq)*al,al); dek=max(dek,al); }
  vec3 s=vec3(d.x*1.1,d.y*8.,d.z*1.1); float sluier=smoothstep(.52,.9,r3(s*1.6)*.55+r3(s*3.7)*.3+r3(s*9.)*.15)*smoothstep(.16,.5,y)*.32;
  gl_FragColor=vec4(max(dek,sluier),mix(.72,licht,dek),dun,1.); }`;

export const kaartGrootte = KAART.maat;
