// De onderdelen van 1450: dezelfde verf als in het Gouda van nu, met erbij wat toen het meeste was. Hout met een nerf, platte tegels, riet en leem (codes in src/gouda1450/stad/hout.ts).
import { model as gewoon, plak as gewonePlak } from '../../../beeld/shaders/model';
import { HANGT } from '../../../stad/straat';
import { WASLIJN } from '../../stad/drukte';
import { BEEN } from '../../stad/been';
import { H } from '../../stad/hout';
import { wissel } from './wissel';

const hout = `m==${H.plank}||m==${H.lig}||m==${H.balk}||m==${H.ligger}||m==${H.nat}`;
/** Trekpaarden zwaaien hun lange benen vanaf de heup en een karrenwiel rolt; wie stilstaat, verzet af en toe een been. */
const beweeg = (bron: string) => wissel(bron, [['maat-=floor(maat*.5)*2.; if(m<34.5||m>37.5) return;', /* glsl */ `float loopt=step(1.99,maat); maat-=floor(maat*.5)*2.;
  if(m>${BEEN.a - 0.5}&&m<${BEEN.wiel + 0.5}){ if(m>${BEEN.wiel - 0.5}) draai(p,n,.66,-tijd*1.15/.66); else if(p.y<1.02){ float s=m>${BEEN.b - 0.5}?3.1416:0., g=tijd*4.1+s, u=smoothstep(1.02,.86,p.y); float a=loopt>.5?sin(g)*.36:.16*smoothstep(.93,1.,sin(tijd*.37+plek.x+s)); vec3 q=p, r=n; draai(q,r,1.02,a); if(loopt>.5&&q.y<.5) q.z-=max(cos(g),0.)*.16*(1.-q.y/.5); p=mix(p,q,u); n=r; } return; }
  if(m<34.5||m>37.5) return;`]]);
export const plak = { ...gewonePlak, vertexShader: beweeg(gewonePlak.vertexShader) };
export const model = {
  vertexShader: wissel(beweeg(gewoon.vertexShader), [[`(code<38.5?${HANGT.was}:`, `(code<38.5?${WASLIJN}:`]]),
  fragmentShader: wissel(gewoon.fragmentShader, [
    ['if(m>=30&&m<=34) lijf(m,b,n,t,op,glans,ao,huid,sneeuw);', ''], // hier zijn 30 tot en met 32 paardenbenen en wielen
    ['if(m>=30&&m<=34) sn=uSneeuw*sneeuw;', ''],
    ['  if(m==40) k=mix(k,inRuit(', `  if(m==3||m==6||m==${H.tegel}){ float g=dot(k,vec3(.30,.52,.18)); k=mix(mix(vec3(g),k,.70)*1.08,k,z); } // gebakken klei wordt in de schaduw valer, niet dieper rood
  if(m==40) k=mix(k,inRuit(`],
    ['  float mx=max(b.r,max(b.g,b.b))', /* glsl */ `#ifndef LOS
#ifndef INSTANTIE
  if(m!=1&&m!=2&&m!=5&&m!=9&&m!=10&&m!=12&&m!=13&&m!=40&&uEffen<.5){ float staat=1.-smoothstep(.35,.75,abs(n.y)), opz=abs(n.x)>abs(n.z)?p.z:p.x, v1=wolk(vec2(opz*.9,p.y*.35)+17.), v2=ruis(vec2(opz*5.3,p.y*.6)); // langs de muur gemeten, zodat het ook op een ronde toren klopt
    float spat=staat*smoothstep(1.55,.05,p.y+(v1-.5)*1.5+(v2-.5)*.5)*smoothstep(-.3,.02,p.y); b=mix(b,C(74.,59.,42.)*(.55+.9*sh),spat*.72); // opgespatte modder langs de voet
    float streep=staat*smoothstep(.56,.74,ruis(vec2(opz*3.1,p.y*.22+3.))*.62+v1*.38)*smoothstep(.4,2.,p.y); b*=1.-.44*streep; // lekstrepen onder dak en balk
    float roet=smoothstep(.46,.70,wolk(vec2(p.x+p.z,p.y*.8)*.19+50.)); b=mix(b,b*vec3(.56,.54,.53),roet*(staat*.55+(1.-staat)*.42)); // roet van al die vuren
    if(m==7||m==38) b=mix(b*.80,b*vec3(.56,.47,.34),smoothstep(.44,.66,wolk(vec2(opz*1.3,p.y*.9)+n.x*3.)*.75+v2*.25)*.85); // linnen met vlekken die er niet meer uit gaan
    b=mix(b,C(70.,82.,42.)*(.5+.8*sh),smoothstep(.60,.78,wolk(vec2(opz,p.y)*.43+9.)*.7+v2*.3)*staat*.28*smoothstep(3.,.2,p.y)); } // groene aanslag onderaan de muur; wat er op de daken groeit, staat bij de tegels
#endif
#endif
  float mx=max(b.r,max(b.g,b.b))`],
    ['  float sh; vec2 sg; vec2 mt=', /* glsl */ `  float bocht=length(fwidth(n.xz))/max(length(fwidth(p.xz)),1e-4); if(bocht>.08&&bocht<1.&&abs(n.y)<.5&&(m==4||m==6||m==11||m==${H.leem})) q.x=atan(n.x,n.z)*3.4; else if(bocht>.08&&(m==${H.riet}||m==${H.leem})) q=vec2(p.x*.8+p.z*.6,p.z*.8-p.x*.6+p.y*.7); // op een ronde toren loopt de steen met de muur mee in plaats van uit te rekken
  float sh; vec2 sg; vec2 mt=`],
    ['if(m==11) tx=stof(mt,2,sh,sg); else tx=stofRij(mt,m==3?4:m==6?0:3,sh,sg);', /* glsl */ `if(m==11||m==${H.leem}) tx=stof(mt,2,sh,sg); else if(m==${H.tegel}) tx=stof(mt,5,sh,sg); else if(m==${H.riet}) tx=stof(mt,0,sh,sg); else if(m==${H.balk}||m==${H.ligger}||m==${H.nat}){ vec2 bm=m==${H.ligger}?vec2(-mt.y,mt.x):mt; bm.x=.085+.105*abs(fract(bm.x*2.9)*2.-1.)+.275*floor(h1(floor(p.x*.11)+floor(p.z*.11)*3.)*8.); tx=stof(bm,9,sh,sg); if(m==${H.ligger}) sg=vec2(-sg.y,sg.x); if(abs(n.y)>.9){ tx=mix(vec3(1.),tx,.35); sg*=.3; } } // een massieve balk: alleen het midden van een plank, zonder naden en spijkers
  else if(m==${H.lig}){ tx=stof(vec2(-mt.y,mt.x)+floor(q.y*.43)*1.7,9,sh,sg); sg=vec2(-sg.y,sg.x); } else if(m==${H.plank}) tx=stof(mt,9,sh,sg); else tx=stofRij(mt,m==3?4:m==6?1:3,sh,sg);`],
    ['  if(m==3){ b*=tx', /* glsl */ `  if(${hout}){ // hout: planken met een naad, balken alleen met hun nerf; onderaan bemost en nat
    bool vlak=m==${H.plank}||m==${H.lig}; vec2 g=m==${H.lig}||m==${H.ligger}?q.yx:q; float eigen=vlak?h1(floor(g.x/.275)+floor(p.x*.13)+floor(p.z*.13)*3.):.5; vec3 grijs=vec3(dot(tx,vec3(.3,.5,.2))); if(vlak) b*=mix(tx,grijs,.35)*(.80+.36*eigen); else { b*=mix(vec3(1.),mix(tx,grijs,.5),.62)*(.70+.46*wolk(vec2(g.x*11.,g.y*.45)))*(1.-.30*smoothstep(.62,.80,ruis(vec2(g.x*34.,g.y*.9)))*dicht*step(abs(n.y),.9)); sg*=.6; }
    b*=.80+.40*wolk(q*vec2(.35,.22)+7.); n=normalize(n+t*sg.x+op*sg.y); if(m==${H.nat}){ float nat=smoothstep(.15,-.45,p.y+(wolk(p.xz*2.)-.5)*.5); b=mix(b,b*vec3(.40,.43,.34),nat); b=mix(b,C(64.,80.,40.)*(.5+.7*sh),nat*smoothstep(.46,.66,wolk(q*vec2(2.1,1.3)))*.7); glans=nat*.5; } }
  else if(m==${H.tegel}){ float w1=wolk(q*.33+floor(p.xz*.07)*3.), w2=h2(floor(vec2(mt.x/.18,mt.y/.18)+.5)+floor(p.xz*.05)); b*=tx*(.76+.42*w1)*mix(1.,.80+.40*w2,dicht); float mos=smoothstep(.56,.80,ruis(q*.37+31.)*.38+ruis(q*1.5+7.)*.34+ruis(q*6.1)*.28+(.5-sh)*.16)*(.45+.55*smoothstep(.2,-.5,-n.z)); b=mix(b,C(78.,78.,48.)*(.5+.8*sh),mos*.66); n=nr; } // platte tegels: elke tegel een eigen vuur, met korstmos op de oude plekken
  else if(m==${H.riet}){ b*=tx*(.74+.5*wolk(q*.4)); b=mix(b,C(96.,102.,56.)*(.5+.8*sh),smoothstep(.54,.74,wolk(q*.29+11.))*.6); n=nr; }
  else if(m==${H.leem}){ b*=mix(vec3(1.),tx,.9)*(.80+.34*wolk(q*.45+5.))*(.86+.24*wolk(vec2(q.x*2.1,q.y*.17))); b=mix(b,b*vec3(.60,.52,.42),smoothstep(.9,.0,p.y+(wolk(p.xz*1.7)-.5)*1.1)*.7); n=nr; } // opspattende modder langs de voet
  else if(m==${H.kijk}) b*=.55+.5*wolk(q*1.3);
  else if(m==3){ b*=tx`],
  ]),
};
