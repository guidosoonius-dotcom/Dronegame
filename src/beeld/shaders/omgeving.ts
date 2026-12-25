import { muurGlsl } from '../../stad/stijlen';
import { gedeeld, KAART } from './gedeeld';

const vlakVertex = /* glsl */ `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;

export const STER = { x: 30.5, y: -25.5 }; // de ster in het plaveisel, voor het Stadhuis

// Wat er in een plas te zien is, en in de gracht als er geen echte spiegel is: loop over de kaart van bovenaf tot de straal een huis of boom raakt, met de kleur van dat pand.
const spiegelbeeld = muurGlsl + /* glsl */ `
vec3 spiegelbeeld(vec3 p, vec3 r, int stappen){ float st=.55, d=.5, soort=0., vd=0.; vec3 q=p; vec4 m=vec4(0.); vec2 vl=normalize(r.xz+1e-4), dw=vec2(-vl.y,vl.x);
  for(int i=0;i<stappen;i++){ q=p+r*d; vec2 uv=regio(q); if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) break; m=textureLod(uKaart,uv,0.); if(m.r>q.y&&m.r>1.){ soort=1.; break; } if(m.g>q.y&&q.y>2.8){ soort=2.; break; } vd=d; d+=st; st*=stappen>16?1.15:1.36; }
  vec3 lucht=hemel(r); if(soort<.5) return lucht;
  for(int i=0;i<6;i++){ float h=(vd+d)*.5; q=p+r*h; vec4 w=textureLod(uKaart,regio(q),0.); if(soort<1.5?w.r>q.y:w.g>q.y){ d=h; m=w; } else vd=h; } q=p+r*d; vec3 in_=vec3(vl.x,0.,vl.y);
  if(soort<1.5){ vec2 kg=vec2(textureSize(uKaart,0)); m=texelFetch(uKaart,ivec2(regio(q+in_*.9)*kg),0); } // halveer tot aan de gevel; het nummer van het pand mag niet worden gemengd, dat gaf korrel
  vec3 vo=volume(q-in_*1.8), nn=-in_; float langs=abs(in_.x)>abs(in_.z)?q.z:q.x, zo=verzon(q-in_*2.4,vec3(0.),.3), id=floor(m.b+.5);
  vec3 b=soort<1.5?(id<-.5?MUUR[int(-id-.5)&31]:steenkleur(id,1800.)):mix(mix(C(214.,140.,44.),C(188.,98.,36.),h2(floor(q.xz*.2))),C(150.,156.,176.),uSneeuw); if(soort>1.5) b*=.6+.7*ruis(q.xz*1.4+q.y*1.4);
  float raam=0.; if(soort<1.5){ vec2 c=vec2(langs/1.9,q.y/3.), cf=abs(fract(c)-.5); raam=step(cf.x,.27)*step(cf.y,.31)*step(q.y,m.r-1.); }
  vec3 beeld=b*schijn(nn,q,vo,zo*.75), ruit=mix(hemelBasis(vec3(-r.x,.3,-r.z))*.45,vec3(1.6,.64,.18),step(.5,h2(floor(vec2(langs/1.9,q.y/3.))+id))*uLampen); beeld=mist(mix(beeld,ruit,raam*.9),q); if(soort>1.5) beeld=mix(beeld,lucht,uSneeuw*(.25+.6*ruis(q.xz*2.6+q.y*3.1))); // door een kale kruin zie je de lucht
  if(soort<1.5){ vec3 a=q+in_*.95, z=vec3(dw.x,0.,dw.y)*.34; float dek=.5*(smoothstep(-.7,.7,textureLod(uKaart,regio(a+z),0.).r-q.y)+smoothstep(-.7,.7,textureLod(uKaart,regio(a-z),0.).r-q.y)); beeld=mix(lucht,beeld,smoothstep(.12,.88,dek)); } // zachte rand, de kaart heeft blokjes van 23 cm
  return beeld; }`;

export const grond = {
  vertexShader: vlakVertex,
  fragmentShader: gedeeld + spiegelbeeld + /* glsl */ `
varying vec3 vP;
vec2 draai(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(c*p.x+s*p.y,c*p.y-s*p.x); }
void main(){ vec3 p=vP; vec2 k=kaart(p); vec3 m=texture(uGrond,k).rgb; vec2 bk=abs(k-.5); float zoom=max(bk.x,bk.y), buiten=smoothstep(.497,.503,zoom); if(zoom>.40){ float tuin=smoothstep(.40,.52,wolk(vP.xz*.055)); m.g=max(m.g,smoothstep(.40,.415,zoom)*smoothstep(.34,.46,wolk(vP.xz*.055))*(1.-smoothstep(.05,.3,m.r+m.b))); m=mix(m,vec3(0.,tuin,1.),buiten); } // aan de lege randen van de kaart liggen tuinen
  if(m.r>.5) discard;
  vec3 naar=p-uCam, OP=vec3(0.,1.,0.); float ver=length(naar); vec3 V=naar/ver; vec2 e=vec2(p.x,-p.z); float px=fwidth(e.x)+fwidth(e.y), dicht=smoothstep(.16,.03,px), w=wolk(e*.09), wf=wolk(e*.7);
  float weg=smoothstep(.42,.58,m.b), groen=smoothstep(.45,.6,m.g), naad=abs(m.b-.5), rand=smoothstep(.10,.03,naad)*(1.-groen);
  // de stof: klinkers in keperverband, op de stoep een halve slag gedraaid; gras waar het groen is
  float hoek=m.b>.5?0.:.7853982, ho, nr=.5; vec2 go, ed=draai(e,hoek); vec3 tx; if(groen>.5) tx=stof(vec2(ed.x,-ed.y),7,ho,go); else { tx=klinker(vec2(ed.x,-ed.y),ho,go,nr); tx=mix(vec3(dot(tx,vec3(.3,.5,.2))),tx,.72)*mix(1.,.80+.40*h1(nr*57.),dicht); } go=draai(go,-hoek);
  vec3 straat=mix(C(160.,140.,124.),C(146.,108.,92.),weg)*(.80+.40*w)*(.88+.24*wf);
  float plein=smoothstep(66.,58.,distance(e,vec2(36.,10.)))*(1.-weg*.6); straat=mix(straat,C(186.,168.,142.)*(.84+.32*w),plein*.85);
  vec2 r=e*mat2(.951,.309,-.309,.951); float band=plein*smoothstep(.45+px,.45-px,abs(fract(r.x/9.)*9.-4.5)); straat=mix(straat,C(128.,112.,102.),band*.45);
  // de ster op de Markt
  vec2 z=e-vec2(${STER.x.toFixed(1)},${STER.y.toFixed(1)}); float rr=length(z), a=mod(atan(z.y,z.x)+.31,.7853982)-.3926991, punt=rr*cos(a)+rr*abs(sin(a))*2.1; float st=smoothstep(9.4+px*2.,9.4-px*2.,punt), rk=smoothstep(12.4+px,12.4-px,rr);
  straat=mix(straat,C(206.,184.,158.),rk*.7); straat=mix(straat,mix(C(176.,84.,62.),C(148.,60.,50.),step(0.,a)),st*.92); straat=mix(straat,C(112.,92.,82.),smoothstep(.28+px,.28-px*.5,abs(rr-12.4))*.7);
  straat*=tx; straat=mix(straat,straat*vec3(.62,.80,.36),smoothstep(.50,.30,ho)*smoothstep(.52,.72,wolk(e*.31+5.))*.8); // mos in de voegen
  vec3 rx=C(176.,170.,160.)*mix(vec3(1.),tx,.25)*(.8+.35*wf); straat=mix(straat,rx,rand*.85); // hardstenen band
  vec3 gras=mix(C(86.,100.,42.),C(126.,122.,58.),smoothstep(.35,.7,wf*.6+w*.4))*tx*(.80+.4*w);
  vec3 b=mix(straat,gras,groen), n=normalize(vec3(go.x,1.15,-go.y)); n=normalize(mix(n,OP,rand*.7));
  // laagtes blijven nat; het water vult eerst de voegen
  float laag=wolk(e*.15+2.)*.78+ruis(e*1.1+7.)*.22, droog=max(groen,uSneeuw), vocht=smoothstep(.42,.70,laag)*(1.-droog), plas=smoothstep(0.,.05,laag-.655+(ruis(e*3.1)-.5)*.07+(.55-ho)*.13*dicht)*(1.-droog)*(1.-rand)*smoothstep(.55,.18,px);
  b*=1.-.42*vocht*(1.-plas*.4); n=normalize(mix(n,OP,plas));
  // gevallen blad: vooral onder de bomen en langs de stoeprand
  float kr=texture(uKaart,regio(p+vec3(ruis(e*.9)-.5,0.,ruis(e*.9+9.)-.5)*3.4)).g, onder=smoothstep(.5,3.,kr), veel=onder*.62+smoothstep(.32,.10,naad)*.16*(1.-groen)+smoothstep(.50,.75,wolk(e*.19+11.))*.42+.03, aan=smoothstep(0.,.14,veel-ruis(e*4.7)*.42-ruis(e*1.3+3.)*.40)*(1.-uSneeuw);
  vec4 bl=vec4(0.); if(aan>.01){ bl=texture(uStof,vec3(draai(e,.6)/1.7,10.)); if(onder>.3){ vec4 b2=texture(uStof,vec3(draai(e,2.3)/1.45+.37,10.)); bl=mix(bl,b2,smoothstep(.4,.6,b2.a)*(1.-smoothstep(.4,.6,bl.a))); } }
  float blad=smoothstep(.40,.60,bl.a)*aan; b*=1.-.35*smoothstep(.05,.45,bl.a)*aan*(1.-blad); b=mix(b,uitFoto(bl.rgb)*(.95+.4*h2(floor(e*3.))),blad); n=normalize(mix(n,normalize(vec3(ruis(e*11.)-.5,1.6,ruis(e*11.+5.)-.5)),blad*.8)); plas*=1.-blad; vocht*=1.-blad*.8;
  float glim=0.; if(uSneeuw>.5){ // sneeuw: vers op het gras, platgelopen in de straat, en in de voegen blijft hij het langst liggen
    float hs; vec2 gs; vec3 sx=stof(vec2(e.x,-e.y),9,hs,gs)*.8; float wz=(texture(uGrond,k+vec2(.0032,0.)).b+texture(uGrond,k-vec2(.0032,0.)).b+texture(uGrond,k+vec2(0.,.0032)).b+texture(uGrond,k-vec2(0.,.0032)).b)*.25; vec2 ew=e+(vec2(ruis(e*.8+3.),ruis(e*.8+17.))-.5)*2.6;
    float pad=uEffen>.5?0.:(1.-groen)*mix(.62,1.,wz)*smoothstep(.40,.68,wolk(ew*.24+4.)*.68+wolk(ew*.9)*.32), dek=smoothstep(-.10,.42,1.08-pad*1.16-(ho-.55)*2.1*pad*dicht);
    vec2 fc=e/.46, fl=fract(fc)-.5; float fh=h2(floor(fc)+3.1), stap=0.; if(fh<.10+pad*1.1&&groen<.5&&px<.05){ float fa=fh*47.; fl=vec2(cos(fa)*fl.x+sin(fa)*fl.y,cos(fa)*fl.y-sin(fa)*fl.x)*vec2(2.7,1.25); float fd=length(fl); stap=smoothstep(.42,.30,fd)*smoothstep(.05,.02,px); gs+=vec2(cos(fa)*fl.x-sin(fa)*fl.y,-sin(fa)*fl.x-cos(fa)*fl.y)*smoothstep(.24,.34,fd)*smoothstep(.46,.38,fd)*5.*smoothstep(.05,.02,px); } // voetstappen
    b=mix(b*.50,mix(C(240.,244.,252.),C(198.,202.,212.),pad)*mix(vec3(1.),sx,.85)*(1.-.20*stap),dek); n=normalize(mix(n,normalize(vec3(gs.x*.8,1.,-gs.y*.8)),dek)); glim=dek*(1.-uEffen); vocht=(1.-dek)*(1.-groen); }
  b*=1.-.45*buiten*smoothstep(.35,.6,wolk(e*.045+9.)); vec3 v=mix(volume(p+vec3(0.,1.,0.)),vec3(.6,.15,.08),buiten); float zon=zonlicht(p,vec3(0.),.06), open=clamp(v.x*1.5-.15,0.,1.); vec3 L=b*schijn(n,p,v,zon);
  // strijklicht op de stenen, een natte glans en de plassen, die alles weerkaatsen
  float f=pow(1.-max(-V.y,0.),5.); vec3 rf=reflect(V,normalize(mix(OP,n,.55))), h=normalize(uZon-V); rf.y=abs(rf.y);
  L+=uZonK*zon*(1.-uSneeuw)*(1.-groen*.8)*(pow(max(dot(n,h),0.),46.)*mix(.10,.55,vocht)*(.25+f)*(1.-plas)); L+=hemelBasis(rf)*f*mix(.10,.42,vocht)*open*(1.-uSneeuw*.8*glim)*(1.-groen*.7)*(1.-plas);
  if(gLamp.w>.0005){ float g=max(dot(rf,gLamp.xyz),0.); L+=uLampK*gLamp.w*(pow(g,14.)*.10+pow(g,70.)*.9)*(.03+.97*f)*mix(.35,2.6,vocht)*(1.-groen)*(1.-plas)*(1.-glim*.9); } // natte stenen glimmen onder de lantaarn
  if(plas>.02){ vec2 rl=vec2(ruis(e*3.+uTijd*.5)-.5,ruis(e*3.-uTijd*.4+9.)-.5)*.014; vec3 rp=reflect(V,normalize(vec3(rl.x,1.,rl.y))); rp.y=abs(rp.y)+.004; float fp=.04+.96*pow(1.-max(-V.y,0.),4.); L=mix(L,spiegelbeeld(p+OP*.02,normalize(rp),12)*1.02,min(fp*1.25,1.)*plas); L+=uZonK*zon*pow(max(dot(rp,uZon),0.),900.)*9.*plas; L+=uLampK*gLamp.w*pow(max(dot(rp,gLamp.xyz),0.),420.)*2.5*plas; }
  if(glim>.3){ vec2 c=floor(e*70.); float s=h2(c+floor(V.xz*26.)); L+=vec3(1.1,1.1,1.25)*step(.9965,s)*smoothstep(12.,3.,ver)*(uHemel*.9+uZonK*zon*2.); }
  gl_FragColor=af(mist(L,p),p); }`,
};

export const water = {
  vertexShader: vlakVertex,
  fragmentShader: gedeeld + spiegelbeeld + /* glsl */ `
varying vec3 vP; uniform sampler2D uSpiegel; uniform mat4 uSpiegelM; uniform vec4 uSpiegelR; uniform float uSpiegelAan;
vec3 inSpiegel(vec3 q){ vec4 c=uSpiegelM*vec4(q,1.); return textureLod(uSpiegel,clamp(c.xy/max(c.w,.01),uSpiegelR.xy,uSpiegelR.zw),0.).rgb; }
vec2 helling(vec2 e, float t, float ver){ // lange zachte deining, met hier en daar een windvlaag eroverheen
  vec2 g=vec2(ruis(e*.62+vec2(t,t*.6)),ruis(e*.62+vec2(-t*.7,t)+40.))-.5; g+=(vec2(ruis(e*1.9+vec2(t*1.4,-t)),ruis(e*1.9+vec2(t,t*1.2)+9.))-.5)*.75*smoothstep(90.,14.,ver); g+=(vec2(ruis(e*vec2(5.3,4.6)-t*2.1),ruis(e*vec2(4.7,5.6)+t*1.8))-.5)*.62*smoothstep(34.,5.,ver); g+=(vec2(ruis(e*vec2(13.,11.)+t*3.),ruis(e*vec2(11.,14.)-t*2.6))-.5)*.4*smoothstep(12.,2.,ver);
  return g*(.45+1.1*smoothstep(.42,.70,wolk(e*.05+t*.05))); }
void main(){ vec3 p=vP, naar=p-uCam; float ver=length(naar); vec3 v=naar/ver; float t=uTijd*.45; vec2 e=p.xz, g=helling(e,t,ver)*(1.-.55*uSneeuw), vl=normalize(v.xz), dw=vec2(-vl.y,vl.x); g=vl*dot(g,vl)*.034+dw*dot(g,dw)*.016;
  vec3 n=normalize(vec3(g.x,1.,g.y)), r=reflect(v,n); r.y=abs(r.y)+.01; r=normalize(r); vec3 vo=volume(p+vec3(0.,1.,0.)); float zon=zonlicht(p,vec3(0.),0.);
  // ijs: 's winters ligt er hier en daar een vlies op, met een laagje stuifsneeuw
  float ijs=uSneeuw*(1.-uEffen)*smoothstep(.505,.515,wolk(e*.12+3.)+(wolk(e*.9)-.5)*.16), stuif=ijs*smoothstep(.38,.62,wolk(e*.7+8.)*.7+wolk(e*3.1)*.3);
  vec3 beeld; if(uSpiegelAan>.5){ float D=mix(9.,20.,smoothstep(0.,60.,ver)); vec3 vlak=reflect(v,vec3(0.,1.,0.)), d1=r-vlak; float glad=1.-.8*ijs; beeld=inSpiegel(p+(vlak+d1*glad)*D)*.46+inSpiegel(p+(vlak+d1*glad*.45)*D)*.30+inSpiegel(p+(vlak+d1*glad*1.7)*D)*.24; }
  else { beeld=spiegelbeeld(p,r,24); beeld+=uZonK*zon*pow(max(dot(r,uZon),0.),420.)*5.; }
  float f=.07+.93*pow(1.-max(dot(-v,n),0.),3.3);
  vec3 diep=mix(C(48.,58.,40.),C(30.,42.,62.),uSneeuw)*(uHemel*vo.x*.9+uZonK*zon*.13+uKaats*vo.y*.45);
  // kroos en blad verzamelen zich langs de kademuur
  float kr=texture(uKaart,regio(p)).g; vec2 uk=kaart(p); float s=1.6/${KAART.maat}., land=0.; for(int i=0;i<4;i++){ float a=float(i)*1.5708+.6; land+=1.-smoothstep(.3,.7,texture(uGrond,uk+vec2(cos(a),sin(a))*s).r); }
  diep*=1.-.35*min(land*.4,1.); vec3 k=mix(mist(diep,p),beeld,clamp(f*1.05+.06,0.,1.)*mix(1.,.55,ijs));
  vec3 licht=schijn(vec3(0.,1.,0.),p,vo,zon);
  if(uSneeuw<.5){ vec2 drijf=vec2(t*.05,t*.03), be=e+drijf*2.; float veel=smoothstep(.5,3.,kr)*.36+min(land*.5,1.)*.30+smoothstep(.55,.75,wolk(be*.21+4.))*.25, aan=smoothstep(0.,.14,veel-ruis(be*3.7)*.45-ruis(be*1.1+3.)*.35); vec4 bl=texture(uStof,vec3(be/1.7,10.)); float blad=smoothstep(.42,.60,bl.a)*aan; k*=1.-.3*smoothstep(.05,.42,bl.a)*aan; k=mix(k,mist(uitFoto(bl.rgb)*1.15*licht,p),blad);
    float veld=smoothstep(.52,.74,wolk(e*.11+7.))*.55+min(land*.5,1.)*smoothstep(.34,.66,wolk(e*.23+2.)); vec3 kl=plaat((e+drijf)/3.4,4.); float kd=max(kl.r,max(kl.g,kl.b)), ligt=smoothstep(.05,.16,kd*1.15-(1.-clamp(veld,0.,1.))*.42)*smoothstep(150.,60.,ver)*(1.-blad); k=mix(k,mist(kl*1.25*licht,p),ligt*.94); }
  else if(ijs>.01){ float hs; vec2 gs; vec3 sx=stof(vec2(e.x,e.y),9,hs,gs)*.8; float barst=smoothstep(.030,.010,abs(wolk(e*.33+1.)-.5))*.5+smoothstep(.02,.006,abs(wolk(e*.8+20.)-.5))*.25; k=mix(k,k*.75+C(150.,176.,206.)*.20*licht,ijs); k+=C(214.,228.,244.)*licht*barst*ijs*.30; k=mix(k,mist(C(232.,238.,248.)*sx*schijn(normalize(vec3(gs.x*.7,1.,gs.y*.7)),p,vo,zon),p),stuif*.9); }
  gl_FragColor=af(k,p); }`,
};

export const lucht = {
  vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=q.xyww; }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vD; void main(){ vec3 d=normalize(vD), k=hemel(d); float z=max(dot(d,uZon),0.);
  k+=uGloed*(1.-uSneeuw)*(1.-uEffen)*(smoothstep(.99945,.99972,z)*16.+pow(z,2600.)*5.+pow(z,220.)*.7+pow(z,24.)*.10); k+=smoothstep(.9975,1.,h2(floor(opKoepel(d)*vec2(700.,240.))))*smoothstep(.25,.6,d.y)*max(uLampen-.75,0.)*(1.-uEffen)*2.;
  if(uEffen<.5&&d.y<.03){ float a=atan(d.x,-d.z)*57.2958, t=d.y*57.2958, h=.10+.42*ruis(vec2(a*.9,3.))*ruis(vec2(a*.13,9.))+.20*ruis(vec2(a*5.,1.)), c=floor(a*1.6), r=h1(c*1.7); if(r<.16) h=max(h,(.25+r*3.6)*step(abs(fract(a*1.6)-.5),.18+r)); float s=h1(floor(a/9.)*3.3), sa=abs(fract(a/9.)-.2-.6*s)*9.; h=max(h,(.95+.5*s)*(1.-smoothstep(0.,.16,sa))*step(s,.6));
    float ver=smoothstep(h+.035,h-.02,t); vec3 land=mix(mix(C(120.,96.,62.),C(196.,204.,220.),uSneeuw)*(uHemel+uHemelS)*.55,k,mix(.62,.88,uSneeuw)-.25*smoothstep(.0,-1.6,t)); k=mix(k,land,ver); }
  gl_FragColor=af(k,uCam); }`,
};

export const kaartGrootte = KAART.maat;
