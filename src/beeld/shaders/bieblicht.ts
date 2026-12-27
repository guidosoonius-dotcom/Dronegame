// Het licht in de bibliotheek van de Chocoladefabriek. Er is niets van gebakken: de rijen lampen, de lange ramen, de daglichtkap en de lage zon door het glas worden per beeldpunt uitgerekend, voor de kasten, de mensen en je eigen toestel hetzelfde.
import { BLOK, DEUREN, GAT, HOEK, KERN, NOORDSPANT, OORSPRONG, PLAFOND, RASTER, RUIT, STROOK, VIDE, VLOER } from '../../stad/bieb';
import { BLOKKEN, KRUIM, LAMPEN, LICHTLIJN } from '../../stad/biebspul';

const f = (v: number) => (Number.isInteger(v) ? `${v}.` : v.toFixed(4).replace(/0+$/, '')), C = f(Math.cos(HOEK)), S = f(Math.sin(HOEK)), rond = LAMPEN.filter(l => l[3] > 0.6), [L0, L1, L2] = LICHTLIJN.onder, in2 = (o: { u0: number; u1: number; v0: number; v1: number }) => `vec4(${f(o.u0)},${f(o.u1)},${f(o.v0)},${f(o.v1)})`;
const { luifel: { p: LP, onder: LO, top: LT }, zuidlampen: ZL, westlampen: WL, lampU, lampV, lamp } = KRUIM, LH = lamp + 0.13, BAR = BLOKKEN.bar.p;

export const biebGlsl = /* glsl */ `
const vec3 WARM=vec3(1.,.86,.68), NWEST=vec3(-${C},0.,${S}); const vec4 VIDE=${in2(VIDE)}, GAT=${in2(GAT)};
const vec4 ROND[${rond.length}]=vec4[${rond.length}](${rond.map(l => `vec4(${l.map(f).join(',')})`).join(',')});
float kunst(){ return mix(.66,.92,uLampen); }
// Naar de maten van het gebouw: u (naar het oosten), v (naar het noorden) en hoogte.
vec3 bq(vec3 p){ vec2 d=vec2(p.x-${f(OORSPRONG[0])},-p.z-${f(OORSPRONG[1])}); return vec3(d.x*${C}+d.y*${S},d.y*${C}-d.x*${S},p.y); }
vec3 br(vec3 r){ return vec3(r.x*${C}-r.z*${S},-r.z*${C}-r.x*${S},r.y); }
vec3 uitbr(vec3 r){ return vec3(r.x*${C}-r.y*${S},r.z,-r.x*${S}-r.y*${C}); }
float verd(float h){ return h<4.3?0.:h<8.72?1.:2.; }
float band(float x, float a, float b, float s){ return smoothstep(a-s,a+s,x)*smoothstep(b+s,b-s,x); }
bool in4(vec2 e, vec4 g){ return e.x>g.x&&e.x<g.y&&e.y>g.z&&e.y<g.w; }
vec3 westlucht(){ return uHemelZ*.77+uHemelS*.23; }
vec3 oostlucht(){ return uHemelW*.77+uHemelS*.23; }
// Een lange strook ramen op afstand d, van a tot b boven het punt. nw: hoeveel het vlak ernaartoe wijst.
float strook(float d, float a, float b, float nw, float ny){ d=max(d,.3); float q=d*d; vec2 h=ny>0.?max(vec2(a,b),0.):min(vec2(a,b),0.); return max(.5*((b*inversesqrt(q+b*b)-a*inversesqrt(q+a*a))*nw+d*(inversesqrt(q+h.x*h.x)-inversesqrt(q+h.y*h.y))*ny),0.); }
vec3 biebdag(vec3 q, vec3 n){ float l=verd(q.z), achter=q.x>${f(KERN.u)}?band(q.y,${f(KERN.v0)},${f(KERN.v1)},.6+.45*(q.x-${f(KERN.u)})):0.; vec2 w=l<.5?vec2(.1,3.6):l<1.5?vec2(${f(RUIT[1][0])},${f(RUIT[1][1])}):vec2(${f(RUIT[2][0])},${f(RUIT[2][1])}), o=l<.5?vec2(.9,3.5):w; float oost=l<1.5?${f(STROOK.u1 - 0.3)}:${f(BLOK.u1 - 0.3)};
  vec3 k=westlucht()*strook(q.x-.2,w.x-q.z,w.y-q.z,-n.x,n.z)*(1.-.93*achter)+oostlucht()*strook(oost-q.x,o.x-q.z,o.y-q.z,n.x,n.z)*.8;
  if(l<.5&&in4(q.xy,VIDE)) k+=oostlucht()*strook(oost-q.x,${f(RUIT[1][0])}-q.z,${f(RUIT[1][1])}-q.z,n.x,n.z)*.8;
  if(l>1.5){ float d=${f(BLOK.v1)}-q.y; k+=(uHemelW*.25+uHemelS*.75)*strook(d,9.1-q.z,${f(DEUREN.hoog)}-q.z,n.y,n.z)*band(q.x,${f(DEUREN.u0)},${f(DEUREN.u1)},.4+d*.4)*1.1; }
  if(l>.5&&(l>1.5||in4(q.xy,GAT))){ vec3 m=vec3(12.7,40.35,12.95)-q; float s=dot(m,m), i=inversesqrt(s); k+=uHemel*1.15*max(dot(n,m)*i*.85+.15,0.)*max(m.z,0.)*i*12.4/(3.14*s+12.4); }
  return k; }
// Het café: onder de luifel komt het licht van de zaal minder, en geven de lampjes in hun kooien warm licht. Een rij lampjes telt als twee korte staven. Boven op de rand schijnt een strook licht tegen de naam aan.
float staaflicht(vec3 q, vec3 n, vec3 a, vec3 r, float lang){ float t=clamp(dot(q-a,r),0.,lang); vec3 d=a+r*t-q; float s=dot(d,d)+.05; return (max(dot(n,d)*inversesqrt(s),0.)*.8+.2)/(s+.18); }
vec3 kruimlicht(vec3 q, vec3 n, vec3 c){ vec2 h=max(max(vec2(${f(LP[0])},${f(LP[2])})-q.xy,q.xy-vec2(${f(LP[1])},${f(LP[3])})),vec2(0.)); float in_=1.-smoothstep(0.,1.3,length(h)), onder=step(q.z,${f(LO + 0.01)}); c*=mix(1.,.62,in_*onder); if(q.z>${f(LO + 0.15)}) return c+vec3(.96,1.,1.04)*1.15*exp(-max(q.z-${f(LO + 0.2)},0.)*2.6)*step(n.z,.5)*step(length(h),.02)*step(q.z,${f(LT + 0.02)});
  float k=staaflicht(q,n,vec3(${f(ZL[0])},${f(lampV)},${f(LH)}),vec3(1.,0.,0.),${f(ZL[ZL.length - 1] - ZL[0])})+staaflicht(q,n,vec3(${f(lampU)},${f(WL[0])},${f(LH)}),vec3(0.,1.,0.),${f(WL[WL.length - 1] - WL[0])}); return c+vec3(1.,.70,.40)*min(k,2.6)*.62*smoothstep(9.,12.,q.x)*smoothstep(49.5,53.5,q.y)+vec3(1.,.90,.76)*.30*in_*onder*(.55-.45*n.z*.5); }
vec3 bieblamp(vec3 q, vec3 n){ float l=verd(q.z), h=(l<.5?${f(L0)}:l<1.5?${f(L1)}:${f(L2)})-q.z, du=abs(mod(q.x-${f(LICHTLIJN.u0 - LICHTLIJN.stap / 2)},${f(LICHTLIJN.stap)})-${f(LICHTLIJN.stap / 2)}), dv=abs(mod(${f(NOORDSPANT)}-q.y,${f(RASTER)})-${f(RASTER / 2)});
  float k=.60+.30*n.z+.10*abs(n.y), bij=exp(-du*du*.9-max(dv-.8,0.)*1.3)*smoothstep(3.4,.2,h); k+=bij*(n.z<-.5?.10:.34); vec3 c=WARM*k;
  if(l<1.5) for(int i=0;i<${rond.length};i++){ vec3 m=vec3(ROND[i].x,ROND[i].y,ROND[i].z)-q; if(m.z<-.05) continue; float a=ROND[i].w*ROND[i].w, s=dot(m,m)+.02, j=inversesqrt(s); c+=vec3(1.,.93,.82)*7.5*max(dot(n,m)*j*.85+.15,0.)*max(m.z,.02)*j*a/(s+a); }
  if(l<.5&&q.x>9.&&q.y>49.5) c=kruimlicht(q,n,c); return c*kunst(); }
// Waar vloer, wand en plafond elkaar raken is het donkerder.
float biebhoek(vec3 q, vec3 n){ float l=verd(q.z), v=l<.5?0.:l<1.5?${f(VLOER[1])}:${f(VLOER[2])}, p=l<.5?${f(PLAFOND[0])}:l<1.5?${f(PLAFOND[1])}:${f(PLAFOND[2])}, s=1.-abs(n.z); return (1.-.42*s*exp(-max(q.z-v,0.)*3.2))*(1.-.38*s*exp(-max(p-q.z,0.)*2.2)); }
// Hoeveel van de lage zon hier door de ramen aan de westkant valt: de straal terug tot in de gevel, langs de kozijnen, de kern en de vloeren.
float biebzon(vec3 p, vec3 q, vec3 n){ if(uZonK.r<.3||q.x<.18||dot(n,uZon)<.01) return 0.; vec3 s=br(uZon); if(s.x>-.08) return 0.; float t=(q.x-.17)/-s.x, b=.010+t*.0045, l=verd(q.z); vec3 h=q+s*t; if(h.z>12.1||h.y<4.9||h.y>62.7||h.z<.05) return 0.;
  if(l<.5&&h.z>4.3&&!in4(q.xy+s.xy*(4.3-q.z)/s.z,VIDE)) return 0.; if(l<1.5&&h.z>8.72&&!in4(q.xy+s.xy*(8.72-q.z)/s.z,GAT)) return 0.;
  bool hal=q.x<4.75&&q.y>38.&&q.y<42.6; float naast=q.x>${f(KERN.u)}?q.y+s.y*(q.x-${f(KERN.u)})/-s.x:q.y, k=hal?1.:1.-smoothstep(${f(KERN.v1)}+b,${f(KERN.v1)}-b,min(h.y,naast))*smoothstep(${f(KERN.v0)}-b,${f(KERN.v0)}+b,max(h.y,naast)); if(k<.01) return 0.;
  float y=mod(${f(NOORDSPANT)}-h.y,${f(RASTER)}), i=floor((${f(NOORDSPANT)}-h.y)/${f(RASTER)}), st=.045+b, m=abs(i-2.)<.5?min(abs(y-1.687),abs(y-3.063)):abs(y-2.375);
  if(hal){ vec2 a=vec2(mod(42.5-h.y,1.483),mod(h.z-.1,1.5)); a=min(a,vec2(1.483,1.5)-a); k*=1.-.9*smoothstep(st,st-.03,min(a.x,a.y)); }
  else if(h.y>57.1) k*=h.z<4.3?band(h.y,57.4,62.6,b)*band(h.z,.15,3.6,b):band(h.y,58.3,62.2,b)*band(h.z,5.45,7.28,b);
  else if(h.z<4.3) k*=h.y>44.?band(h.y,44.1,55.5,b)*band(h.z,.08,3.65,b)*(1.-.85*smoothstep(st+.04,st,abs(abs(h.y-49.72)-2.05))):band(y,.36,4.4,b)*band(h.z,.15,3.45,b);
  else k*=band(y,.37,4.39,b)*(h.z<8.72?band(h.z,${f(RUIT[1][0] + 0.07)},${f(RUIT[1][1] - 0.07)},b)*(1.-.92*smoothstep(st,st-.03,abs(h.z-6.93))):band(h.z,${f(RUIT[2][0] + 0.07)},${f(RUIT[2][1] - 0.07)},b)*(1.-.92*smoothstep(st,st-.03,abs(h.z-11.25))))*(1.-.92*smoothstep(st,st-.03,m));
  return k<.01?0.:k*.90*mix(.30,1.,zonlicht(p+uZon*(t+.6),NWEST,.1)); } // tussen de bladeren van de bomen op het plein door komt altijd wel wat zon
vec3 bieblicht(vec3 q, vec3 n){ return (biebdag(q,n)*1.45+bieblamp(q,n))*biebhoek(q,n)+uZonK*.034*(.7-.3*n.z)*(verd(q.z)>.5?1.:.6); }
// Wat er in de vloer, het glas en het metaal weerspiegelt: de zaal als doos, met de balken, de lichtlijnen, de ronde lampen en de ramen.
vec3 zaalspiegel(vec3 q, vec3 r, float ruw){ float l=verd(q.z); bool open_=l<.5&&in4(q.xy,VIDE); vec3 A=vec3(.35,l<.5?${f(KERN.v0)}:l<1.5?.35:26.4,l<.5?0.:l<1.5?${f(VLOER[1])}:${f(VLOER[2])}), B=vec3(l<1.5?${f(STROOK.u1 - 0.35)}:${f(BLOK.u1 - 0.35)},l<1.5?63.05:56.75,open_||l>.5&&l<1.5?${f(PLAFOND[1])}:l<.5?${f(PLAFOND[0])}:${f(PLAFOND[2])});
  vec3 c=clamp(q,A+.02,B-.02), s=mix(vec3(-1.),vec3(1.),step(0.,r))*max(abs(r),1e-4), t3=max((A-c)/s,(B-c)/s), h; float t=min(t3.x,min(t3.y,t3.z)), b=.012+ruw*t; h=c+s*t; vec3 E=WARM*kunst()*.72+uHemelS*.12, k;
  if(t3.z<=t+1e-3){ if(r.z<0.) return C(184.,178.,166.)*E*1.05; k=C(118.,126.,120.)*E*.55*(1.-.45*smoothstep(.09+b,.07-b,abs(mod(${f(NOORDSPANT)}-h.y+.5875,1.175)-.5875)));
    float tl=(B.z-.6-c.z)/max(r.z,.02); vec2 e=c.xy+r.xy*tl; float bl=.02+ruw*tl; k=mix(k,vec3(.72,.70,.66)*E,.55*smoothstep(.12+b,.10-b,abs(mod(${f(NOORDSPANT)}-e.y,1.175)-.5875))*smoothstep(.62+b,.60-b,abs(mod(e.x-1.7,2.1)-1.05)));
    float d=abs(mod(e.x-${f(LICHTLIJN.u0 - LICHTLIJN.stap / 2)},${f(LICHTLIJN.stap)})-${f(LICHTLIJN.stap / 2)}), g=abs(mod(${f(NOORDSPANT)}-e.y,${f(RASTER)})-${f(RASTER / 2)}); if(!open_) k+=WARM*kunst()*13.*min(1.,.05/bl)*exp(-d*d/(bl*bl+.0012))*smoothstep(1.05+bl,1.05-bl,g);
    if(l<1.5&&(open_||l>.5)) for(int i=0;i<${rond.length};i++){ float ti=(ROND[i].z-c.z)/max(r.z,.02); if(ti<0.) continue; float w=.02+ruw*ti, a=length(c.xy+r.xy*ti-ROND[i].xy); k=mix(k,vec3(1.,.95,.86)*kunst()*4.6,smoothstep(ROND[i].w+w,ROND[i].w-w,a)); } return k; }
  k=C(214.,208.,196.)*E*.62; if(t3.x<=t+1e-3){ bool west=r.x<0.; float y=mod(${f(NOORDSPANT)}-h.y,${f(RASTER)}); vec2 z=l<.5?vec2(west?.1:.9,3.55):l<1.5||open_?vec2(${f(RUIT[1][0])},${f(RUIT[1][1])}):vec2(${f(RUIT[2][0])},${f(RUIT[2][1])}); if(west&&h.y>${f(KERN.v0)}&&h.y<${f(KERN.v1)}) return C(150.,128.,104.)*E*.8; vec3 rw=uitbr(r); float ra=band(y,.31,4.44,b)*(1.-.9*smoothstep(.05+b,.03,abs(y-2.375)))*band(h.z,z.x,z.y,b);
    k=mix(k,mix((west?westlucht():oostlucht())*.8,uitLucht(normalize(vec3(rw.x,abs(rw.y)+.02,rw.z)),clamp(log2(ruw*50.+1.),0.,5.)),.55)*(west?1.:.8),ra); }
  else if(l>1.5&&r.y>0.) k=mix(k,(oostlucht()*.5+uHemelS*.25)*vec3(.95,.8,.7),smoothstep(${f(DEUREN.hoog)}+b,${f(DEUREN.hoog)}-b,h.z)*band(h.x,${f(DEUREN.u0)},${f(DEUREN.u1)},b+.12)*.7); else k*=.8+.35*sin(h.x*2.7)*exp(-b*3.); return k; }
// En in de vloer beneden ook de bar en de luifel van het café, met de lampjes ertussen. De randen zijn zacht: wat verder weg staat wordt waziger.
vec3 rondomBieb(vec3 q, vec3 r, float ruw){ vec3 k=zaalspiegel(q,r,ruw); if(q.z>3.5||r.z<0.||q.x<1.||q.y<44.) return k; vec3 E=WARM*kunst()*.72+uHemelS*.12;
  for(int i=0;i<2;i++){ float af_=i<1?${f(BAR[2])}-q.y:${f(BAR[0])}-q.x, naar=i<1?r.y:r.x; if(af_<.02||naar<.02) continue; float t=af_/naar, b=.02+ruw*t*2.; vec3 h=q+r*t; float x=i<1?h.x:h.y, a=i<1?${f(BAR[0])}:${f(BAR[2])}, e=i<1?20.6:61.3, o=smoothstep(a-.1-b*4.,a+.1+b*4.,x)*smoothstep(e+.3+b*8.,e-.3-b*8.,x)*smoothstep(${f(LT)}+b,${f(LT)}-b,h.z); if(o<.01) continue;
    float st=i<1?${f((ZL[ZL.length - 1] - ZL[0]) / (ZL.length - 1))}:1., d=length(vec2((fract((x-(i<1?${f(ZL[0])}:${f(WL[0])}))/st+.5)-.5)*st,h.z-${f(LH)})); vec3 kk=mix(mix(C(22.,74.,52.)*E*1.2,C(104.,82.,62.)*E*.75,smoothstep(1.02-b,1.02+b,h.z)),C(236.,234.,228.)*E*1.05,smoothstep(${f(LO)}-b,${f(LO)}+b,h.z)); kk+=vec3(1.,.66,.34)*kunst()*2.4*min(1.,.004/(b*b))*exp(-d*d/(b*b+.0016)); k=mix(k,kk,o); }
  return k; }`;
