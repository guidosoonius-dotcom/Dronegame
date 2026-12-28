// De bibliotheek van binnen: per stof (BM in src/stad/biebstof.ts) een eigen stukje. Het licht staat in bieblicht.ts.
import { VLOER } from '../../stad/bieb';
import { BM, GM } from '../../stad/biebstof';
import { biebGlsl } from './bieblicht';
import { gedeeld } from './gedeeld';

const codes = (o: Record<string, number>, voor: string) => Object.entries(o).map(([n, v]) => `const int ${voor}_${n.toUpperCase()}=${v};`).join(' '), f = (v: number) => (Number.isInteger(v) ? `${v}.` : `${v}`);
const hulp = /* glsl */ `
float lijn(float d, float dik, float w){ return (1.-smoothstep(dik-w*.6,dik+w*.6+1e-4,abs(d)))*min(1.,dik*2.2/w); }
float raster(float u, float maat, float dik, float w){ return lijn((fract(u/maat+.5)-.5)*maat,dik,w); }
float vak(vec2 q, vec2 h, float w){ vec2 d=abs(q)-h; return 1.-smoothstep(-w,w,max(d.x,d.y)); }`;

/** Alles wat dicht is. uVoet: per verdieping (rood, groen, blauw) waar iets op de vloer staat, iets uitgesmeerd: daar is het donkerder. */
export const bieb = {
  vertexShader: /* glsl */ `attribute vec4 aKleur; varying vec3 vP, vN; varying vec4 vK; void main(){ vP=position; vN=normal; vK=aKleur; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + biebGlsl + hulp + codes(BM, 'B') + /* glsl */ `
varying vec3 vP, vN; varying vec4 vK; uniform sampler2D uVoet;
// De rug van een boek: een kleur per boek, met een paar tinten die vaker voorkomen
vec3 band_(float l){ float a=fract(l*7.31), b=fract(l*3.17); vec3 k=a<.26?vec3(.62,.59,.52):a<.38?vec3(.030,.034,.045):a<.50?vec3(.32,.028,.022):a<.61?vec3(.030,.095,.23):a<.70?vec3(.035,.15,.075):a<.78?vec3(.58,.36,.045):a<.86?vec3(.13,.26,.33):a<.92?vec3(.40,.13,.030):vec3(.16,.045,.13); return k*(.65+.6*b); }
vec3 boeken(vec2 z, float rij, float w){ float groep=floor(z.x/.42), lot=h2(vec2(groep,rij)), dik=mix(.024,.040,lot), x=z.x/dik+lot*9., c=floor(x), l=h2(vec2(c,rij+lot*3.)), fx=fract(x); if(l<.30){ c-=mod(c,2.); l=h2(vec2(c+.5,rij)); fx=(x-c)*.5; }
  float top=.205+.085*h1(lot*13.+rij)+.030*h1(l*17.), ver=smoothstep(.010,.034,w); vec3 k=band_(l); k=mix(k,vec3(.70,.66,.56),step(.5,h1(l*5.))*(smoothstep(.012,.0,abs(z.y-top*.78)-.006)+smoothstep(.03,.0,abs(z.y-top*.5)-.03)*step(abs(fx-.5),.18)*.8)*(1.-ver)); k*=mix(1.,.45+.55*smoothstep(.0,.22,min(fx,1.-fx)*2.),1.-ver);
  k=mix(k,band_(lot)*.35+vec3(.135,.115,.090),ver*.75); float leeg=step(.90,h1(lot*29.+rij*3.)); float op=smoothstep(top+w,top-w,z.y)*(1.-leeg); return mix(vec3(.055,.052,.048),k,op)*mix(1.,.72,smoothstep(.0,-.12,z.y-top)*0.); }
// Boeken met de voorkant naar je toe
vec3 omslagen(vec2 z, float rij, float w){ float x=z.x/.205, c=floor(x), l=h2(vec2(c,rij+5.)), fx=(fract(x)-.5)*.205; vec3 a=band_(l), b=band_(fract(l*5.3+.31)); float h=.25-.03*h1(l*7.); vec2 q=vec2(fx,z.y-h*.5-.01); vec3 k=mix(a*1.25,b*1.2,smoothstep(-.01,.01,q.y-(h1(l*11.)-.5)*.12)); k=mix(k,vec3(.72,.70,.64),vak(q-vec2(0.,.06),vec2(.055,.014),w)*.9); k=mix(k,b*1.5+.03,smoothstep(.052,.048,length(q+vec2(0.,.035)))*step(.45,h1(l*3.))); k=mix(k,vec3(.72,.70,.64),vak(q+vec2(0.,.095),vec2(.035,.005),w)*.7); return mix(vec3(.12,.11,.10),k,vak(q,vec2(.088,h*.5),w)); }
// Flessen en glazen op een plank: z.y is de hoogte erboven, lot kiest wat er staat (laag: glaswerk en kopjes)
vec3 flessen(vec2 z, float lot, float w){ float glaswerk=step(lot,.42), maat=mix(.082,.074,glaswerk), x=z.x/maat, c=floor(x), l=h2(vec2(c,lot*97.)), groep=h2(vec2(floor(c/7.),lot*31.)), fx=(fract(x)-.5)*maat, h, br_; vec3 k, achter=vec3(.016,.017,.019)*(.8+.5*step(.5,fract(z.y/.11)));
  if(glaswerk>.5){ h=.10+.07*step(.5,groep); br_=mix(.024,.031,clamp(z.y/h,0.,1.)); float rand_=smoothstep(.45,1.,abs(fx)/br_); k=mix(vec3(.10,.115,.12),vec3(.62,.66,.66),rand_*.8+.35*smoothstep(.006,.0,abs(fx+.010)))+step(.72,groep)*vec3(.35,.34,.31); }
  else { h=.235+.03*step(.5,groep); br_=mix(.033,.0105,smoothstep(h*.56,h*.78,z.y)); k=groep<.40?vec3(.012,.035,.012):groep<.58?vec3(.05,.020,.006):groep<.80?vec3(.34,.38,.36):vec3(.05,.11,.055); vec3 et=l<.3?vec3(.62,.58,.48):l<.55?vec3(.50,.10,.06):l<.8?vec3(.68,.66,.60):vec3(.10,.22,.13); k=mix(k,et,step(h*.16,z.y)*step(z.y,h*.44)*step(abs(fx),br_*.92)); k=mix(k,et*.5,step(h*.86,z.y)); k+=vec3(.42,.44,.42)*smoothstep(.0045,.0,abs(fx+br_*.45))*step(h*.44,z.y+.0)*.7; k*=.55+.45*(1.-pow(abs(fx)/br_,3.)); }
  float in_=smoothstep(br_+w*.6,br_-w*.6,abs(fx))*smoothstep(h+w,h-w,z.y)*step(.06,h1(l*41.+lot)); return mix(mix(achter,k,in_),mix(vec3(.05,.06,.055),vec3(.14,.15,.145),glaswerk),smoothstep(.016,.05,w)); }
// Krabbels met krijt: regels handschrift en hier en daar een streep of een tekeningetje; q is de plek op het bord
float krabbels(vec2 z, vec2 q, float soort, float w){ float rh=.046+.018*h1(soort*3.1), r=floor(z.y/rh), y=fract(z.y/rh), h=h1(r*7.7+soort*1.3), x=z.x/rh+h*19., pen=.062+w/rh*.45, a1=x*9.3+h*6., a2=x*4.1+h*17., a3=x*17.7+h*3., yc=.40+.15*sin(a1)+.14*sin(a2)+.05*sin(a3), sch=1.40*cos(a1)+.57*cos(a2)+.89*cos(a3), wl=fract(x*.31+h*3.7), k=smoothstep(pen,pen*.4,abs(y-yc)*inversesqrt(1.+sch*sch))*step(.20,wl); k*=step(.10,q.x)*step(q.x,.52+.38*h1(h*31.))*step(.09,q.y)*step(q.y,.91)*step(.12,h);
  vec2 m=vec2(q.x-.5,q.y-.22); if(h1(soort*.77)>.55){ k*=step(.42,q.y); k=max(k,smoothstep(.05,.02,abs(length(m*vec2(1.,1.6))-.17))*step(m.y,.03)); k=max(k,smoothstep(.03,.01,abs(m.y-.03))*step(abs(m.x),.18)); } return mix(k,.16,smoothstep(.008,.026,w)); }
void main(){ int m=int(vK.a*255.+.5); vec3 p=vP, n=normalize(vN), V=p-uCam, k, extra=vec3(0.); float ver=length(V); V/=ver; if(!gl_FrontFacing) n=-n; float nv=max(-dot(V,n),0.), fr=1.-nv, w=max(ver*.0011/max(nv,.14),.0008), sh, F=0., ruw=.2, ao=1.; fr*=fr*fr*fr*fr;
  vec3 q=bq(p), N=br(n), b=uitFoto(binnen1(vK.rgb)), R=br(reflect(V,n)), tx; vec2 e=q.xy, sg; float ligt=abs(N.z), u=abs(N.x)>abs(N.y)?q.y:q.x, dicht=smoothstep(24.,4.,ver), l=verd(q.z), hy=q.z-(l<.5?0.:l<1.5?${f(VLOER[1])}:${f(VLOER[2])}); vec2 vl=ligt>.6?e:vec2(u,q.z);
  if(m==B_LAMP){ gl_FragColor=af(uEffen>.5?vec3(.9):b*vec3(1.,.95,.87)*kunst()*(N.z<-.5||ligt<.5?7.5:2.),p); return; }
  if(m==B_BUITEN){ gl_FragColor=af(uEffen>.5?vec3(.9):(uHemel*1.5+uitLucht(vec3(.1,.99,.1),3.)*.4)*(1.-.75*max(raster(e.x-11.35,.9,.03,w),raster(e.y-38.05,1.15,.03,w))),p); return; }
  vec3 E=bieblicht(q,N); float zon=biebzon(p,q,n); if(zon>0.) E+=uZonK*max(dot(n,uZon),0.)*zon; if(uEffen>.5){ gl_FragColor=af(vec3(.70,.68,.67)*schijn(n,p,vec3(1.,.1,.2),0.),p); return; }
  if(m==B_VLOER){ // gladde gietvloer, met vegen en de weerschijn van ramen en lampen
    tx=stof(e*.6,2,sh,sg); float wo=wolk(e*.35), veeg=ruis(e*vec2(1.1,3.)+7.); b*=(.90+.16*wo)*mix(vec3(1.),tx,.22)*(.96+.08*veeg); vec4 vt=texture2D(uVoet,vec2(q.x/24.,q.y/64.)); ao=1.-.72*(l<.5?vt.r:l<1.5?vt.g:vt.b); vec3 nn=normalize(vec3((ruis(e*1.7)-.5)*.010+sg.x*.02*dicht,(ruis(e*1.7+31.)-.5)*.010+sg.y*.02*dicht,1.)), r=br(reflect(V,normalize(uitbr(nn)))); r.z=max(abs(r.z),.004); ruw=.018+.026*wo;
    vec3 s=rondomBieb(q,r,ruw); gl_FragColor=af(mix(b*E*ao,s*mix(ao,1.,.45),clamp(.055+.80*fr,0.,1.)),p); return; }
  if(m==B_BOEK||m==B_OMSLAG){ float y=hy-.12, rij=floor(y/.36); vec2 z=vec2(u,y-rij*.36); rij+=floor(vK.r*255.+.5)*.37+floor(vK.g*255.+.5); b=m==B_BOEK?boeken(z,rij,w):omslagen(z,rij,w); E*=.52+.48*smoothstep(.34,.16,z.y); k=b*E; k+=b*pow(1.-nv,3.)*.10*E; gl_FragColor=af(k,p); return; }
  if(m==B_FLES){ vec2 z=vec2(u,q.z-floor(vK.g*255.+.5)*.02); k=flessen(z,floor(vK.r*255.+.5)*.0039,w)*E*(.55+.45*smoothstep(.30,.12,z.y)); gl_FragColor=af(k+vec3(1.,.8,.55)*kunst()*.02*fr,p); return; }
  if(m==B_KRIJT){ float s=vK.b*255.; b=mix(vec3(.020,.021,.023)*(.85+.3*wolk(vl*5.)),vec3(.70,.69,.65),s<.5?0.:krabbels(vl,vK.rg,floor(s+.5),w)*.85); gl_FragColor=af(b*E,p); return; }
  if(m==B_MUUR){ tx=stof(vl,2,sh,sg); b*=mix(vec3(1.),tx,.30)*(.95+.08*wolk(vl*.4)); b=mix(b*.5,b,smoothstep(.075,.075+w,hy)); }
  else if(m==B_PLAFOND||m==B_BALK){ tx=stof(vl*.8,2,sh,sg); b*=mix(vec3(1.),tx,.55)*(.78+.40*wolk(vl*.6+3.)); if(m==B_PLAFOND) b*=1.-.3*raster(e.x,2.4,.008,w); }
  else if(m==B_KOLOM){ tx=stof(vl,2,sh,sg); b*=mix(vec3(1.),tx,.2); F=.03+.3*fr; ruw=.12; if(hy>.08) b*=1.; else b*=.55; }
  else if(m==B_EIKEN){ // planken met nerf; op de treden lopen ze over de breedte
    vec2 z=ligt>.6?e:vec2(u,q.z*1.); float pl=floor(z.y/.142), lot=h1(pl*3.7+floor(z.x/2.3+h1(pl)*5.)*1.3), nerf=ruis(vec2(z.x*1.6+lot*40.,z.y*46.)), jaar=ruis(vec2(z.x*.55+lot*17.,z.y*13.)); b*=(.78+.34*lot)*(.80+.28*nerf+.24*(jaar-.5)); if(ligt>.6) b*=1.-.35*raster(z.y+.071,.142,.0022,w); b=mix(b,b*b*1.6,.25*smoothstep(.6,.8,jaar)); F=.035+.38*fr; ruw=.14; }
  else if(m==B_STAAL){ F=.045+.55*fr; ruw=.10; float bout=0.; if(ligt<.3&&abs(q.z-${f(VLOER[1])}+.30)<.30){ vec2 z=vec2(mod(u,.6)-.3,abs(q.z-${f(VLOER[1])}+.29)-.17); bout=1.-smoothstep(.018,.018+w,length(z)); } b*=1.+1.6*bout; }
  else if(m==B_ZINK){ float ba=raster(q.y,.16,.006,w); b*=.55*(1.-.35*ba)*(.85+.3*ruis(vec2(q.y*3.,atan(N.x,N.z)*4.))); F=.36+.5*fr; ruw=.16; }
  else if(m==B_STOF){ b*=(.88+.20*ruis(vec2(u+q.x*.3,q.z+q.y*.7)*90.)*dicht+.10*(1.-dicht)); extra=b*pow(1.-nv,3.)*.40*E; }
  else if(m==B_TEGEL){ vec2 c=floor(vl/.105), z=fract(vl/.105); float lot=h2(c+l*7.), g=min(min(z.x,1.-z.x),min(z.y,1.-z.y))*.105, voeg=1.-smoothstep(.0025,.0035+w,g); b*=(.55+.95*lot)*mix(vec3(1.),vec3(.8,1.25,1.),h1(lot*9.)); b=mix(b,vec3(.10,.11,.10),voeg*smoothstep(.03,.008,w)); vec3 nn=normalize(N+vec3((lot-.5)*.12,(lot-.5)*.12,(h1(lot*5.)-.5)*.12)); R=reflect(br(V),nn); F=(.06+.75*fr)*(1.-voeg); ruw=.05; }
  else if(m==B_OSB){ vec2 z=vl*9.; float a=0.; for(int i=0;i<2;i++){ vec2 c=floor(z); float lo=h2(c+float(i)*17.); float t=lo*3.14; vec2 d=fract(z)-.5; d=vec2(d.x*cos(t)+d.y*sin(t),d.y*cos(t)-d.x*sin(t)); a=max(a,smoothstep(.5,.35,abs(d.x))*smoothstep(.22,.14,abs(d.y))*(.5+.5*lo)); z=z*1.63+vec2(3.7,1.9); } b*=.74+.46*a*dicht+.2*(1.-dicht); F=.03+.2*fr; ruw=.25; }
  else if(m==B_CONTAINER){ float x=mod(u,.28)/.28, hell=smoothstep(.0,.06,x)*smoothstep(.31,.25,x)-smoothstep(.5,.56,x)*smoothstep(.81,.75,x); vec3 T=abs(N.x)>abs(N.y)?vec3(0.,1.,0.):vec3(1.,0.,0.); vec3 nn=normalize(N+T*hell*.75*smoothstep(.09,.02,w)); E=bieblicht(q,nn); if(zon>0.) E+=uZonK*max(dot(nn,br(uZon)),0.)*zon; b*=(.8+.3*ruis(vl*vec2(1.,3.)))*(1.-.35*step(.55,x)*step(x,.75)); R=reflect(br(V),nn); F=.05+.5*fr; ruw=.12; }
  else if(m==B_BROOD){ float korst=ruis(vec2(u*21.+q.x*9.,q.z*17.+q.y*7.)), snee=smoothstep(.22,.05,abs(fract((u*.8+q.z*1.7+q.x*.4)*8.5)-.5))*max(N.z*.6+.5,0.); b*=.62+.75*korst; b=mix(b,vec3(.62,.46,.27),snee*.55*dicht); b=mix(b,vec3(.72,.62,.47),smoothstep(.55,.85,ruis(vec2(u*33.,q.z*33.+q.x*20.)))*.4*max(N.z+.2,0.)*dicht); extra=b*pow(1.-nv,3.)*.15*E; }
  else if(m==B_VILT){ b*=.90+.14*ruis(vl*31.)*dicht; E*=1.06; }
  else if(m==B_BORD) b*=.8+.5*ruis(vl*3.);
  else if(m==B_BLAD){ b*=.7+.6*ruis(vl*9.); extra=b*vec3(1.1,1.2,.5)*E*.25; }
  else { tx=stof(vl,2,sh,sg); b*=mix(vec3(1.),tx,.12); F=.03+.22*fr; ruw=.2; }
  k=b*E*ao+extra; if(F>.032) k=mix(k,rondomBieb(q+N*.05,R,ruw),F); gl_FragColor=af(k,p); }`,
};

/** De ruiten. Van buiten zie je de zaal er echt achter, met de straat erin weerspiegeld; van ver weg is het glas dicht en wordt de zaal niet getekend (uDicht). */
export const biebglas = {
  vertexShader: /* glsl */ `attribute vec4 aKleur; varying vec3 vP, vN; varying float vM; void main(){ vP=position; vN=normal; vM=aKleur.a*255.; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + biebGlsl + hulp + codes(GM, 'G') + /* glsl */ `
varying vec3 vP, vN; varying float vM; uniform float uDicht;
void main(){ int m=int(vM+.5); vec3 p=vP, n=normalize(vN), V=p-uCam, s, tint; float ver=length(V); V/=ver; bool buiten=dot(n,V)<0.; if(!buiten) n=-n; float nv=max(-dot(V,n),0.), fr=pow(1.-nv,5.), F, a; vec3 q=bq(p), R=reflect(V,n); if(uEffen>.5){ gl_FragColor=vec4(af(vec3(.52),p).rgb,m==G_RUIT?mix(.35,1.,uDicht):.15); return; }
  if(m==G_RUIT){ vec2 z=vec2(abs(br(n).x)>.5?q.y:q.x,q.z); vec3 nn=normalize(n+uitbr(vec3(h2(floor(z/vec2(2.05,1.4)))-.5,h2(floor(z/vec2(2.05,1.4))+7.)-.5,0.)).xyz*.012); R=reflect(V,nn);
    if(buiten){ F=.075+.90*fr; s=inRuit(p,R,.6); a=mix(.13,1.,uDicht); float vk=h2(floor(vec2(z.x/4.7,z.y/4.45))+3.); tint=mix(vec3(.018,.022,.026),WARM*kunst()*(.20+.22*vk)*(.55+.9*smoothstep(.2,.9,ruis(z*vec2(1.7,2.9)+vk*9.))),mix(.25,1.,uDicht)); vec3 k=(s*F+tint*a*(1.-F))/max(F+a*(1.-F),.01); gl_FragColor=vec4(af(mist(k,p),p).rgb,F+a*(1.-F)); return; }
    F=.05+.75*fr; s=rondomBieb(q+br(n)*.1,br(R),.004); a=.05; tint=vec3(.08,.09,.09)*uHemelS; }
  else if(m==G_KAMER){ // een zaaltje achter glas: een tafel, stoelen en een lamp erboven
    vec3 d=br(V); bool west=abs(br(n).x)>.5; vec3 z=west?vec3(q.y,q.z-${f(VLOER[2])},0.):vec3(q.x,q.z-${f(VLOER[2])},0.), o=west?vec3(d.y,d.z,abs(d.x)):vec3(d.x,d.z,abs(d.y)); float diep=3.6, t=min(diep/max(o.z,.03),min((o.y>0.?3.2-z.y:z.y)/max(abs(o.y),.01),40.)); vec3 h=z+o*t; vec3 b=h.z>diep-.01?mix(vec3(.52,.50,.45),vec3(.50,.20,.05),step(.6,h1(floor(h.x/2.35)*3.1))*step(h.y,2.2)):o.y>0.?vec3(.5)+vec3(1.,.9,.75)*6.*smoothstep(.3,.25,length(vec2(mod(h.x,2.35)-1.17,h.z-1.8))):vec3(.30,.28,.25);
    float tb=1.5/max(o.z,.03); if(tb<t){ vec3 g=z+o*tb; if(g.y<.78){ float x=mod(g.x,2.35)-1.17; if(abs(x)<.95) b=g.y>.72?vec3(.42,.26,.12):mix(b*.5,vec3(.05,.06,.07),step(.5,fract(x*2.1))*step(.35,g.y)); } } s=rondomBieb(q+br(n)*.05,br(R),.01); F=.06+.75*fr; gl_FragColor=vec4(af(mix(b*WARM*kunst()*.62,s,F),p).rgb,1.); return; }
  else { F=.045+.70*fr; s=rondomBieb(q+br(n)*.05,br(R),.006); a=.035; tint=vec3(.25,.32,.30)*kunst(); }
  float al=F+a*(1.-F); gl_FragColor=vec4(af((s*F+tint*a*(1.-F))/max(al,.01),p).rgb,al); }`,
};
