// De Goudse shader voor handgebouwde onderdelen, met zeven stoffen erbij: cortenstaal, vliesgevels, heggen, wegdek, rond metselwerk, blauw glas en de ruiten van de tram (CORTEN, PANEEL, HAAG, WEG, ROND, BLAUW en RUIT in src/delft/stad/steen.ts).
import { model as gouds } from '../../../beeld/shaders/model';
import { vervang } from '../../../amstelveen/vervang';
export { plak } from '../../../beeld/shaders/model';

let f = gouds.fragmentShader; const zet = (oud: string, nieuw: string) => { f = vervang(f, oud, nieuw); };
// cassettes van roestig staal: elk net anders van kleur, met strepen waar het regenwater langs liep en een donkere naad ertussen
zet('else if(m==2) glans=.5; else if(m==40) glans=.8;', `else if(m==15){ vec2 cs=vec2(q.x/1.22,p.y/1.46), ci=floor(cs), cf=abs(fract(cs)-.5); float kl=h2(ci*1.7+3.), ver2=max(fw.x,fw.y), na=max(smoothstep(.482-fw.x*.5,.497,cf.x),smoothstep(.486-fw.y*.5,.497,cf.y))*smoothstep(.22,.03,ver2), ro=ruis(vec2(q.x*.8,p.y*.17)+kl*2.), fijn=ruis(vec2(q.x*8.,p.y*2.6));
    b*=(.66+.56*ro+.16*fijn)*(.88+.24*kl); b=mix(b,b*vec3(1.16,.84,.62),smoothstep(.45,.80,ro+.2*fijn)*.6); b*=1.-.60*na; glans=.10; }
  else if(m==17){ vec3 hq=p*2.7; float bl=ruis(hq.xz+hq.y*1.7)*.5+ruis(vec2(hq.x-hq.z,hq.y)*2.9)*.3+ruis(vec2(hq.x+hq.z,hq.y*1.3)*7.)*.2, vr=smoothstep(.5,.06,max(fw.x,fw.y)); b*=mix(.86,.34+1.05*bl,vr); n=normalize(n+vec3(ruis(p.zy*7.+3.)-.5,ruis(p.xz*7.)-.35,ruis(p.xy*7.+7.)-.5)*1.5*vr); } // een heg: plukjes blad met donkere gaten ertussen
  else if(m==18){ b*=(.80+.32*wolk(p.xz*.33))*(.90+.20*ruis(p.xz*8.)); glans=.05; }
  else if(m==2) glans=.5; else if(m==40) glans=.8;`);
zet('else if(m!=1&&m!=5&&m!=9', 'else if(m!=1&&m!=16&&m!=20&&m!=21&&m!=5&&m!=9');
// blauw glas: je kijkt erdoorheen, het licht op tegen de zon en brandt 's winters van binnen
zet('if(m==5||m==9||m==13){', `if(m==20){ float fb=.07+.93*pow(1.-max(-dot(V,n),0.),4.); vec3 door=b*(.62+.5*z+2.2*pow(max(dot(V,uZon),0.),5.)+4.5*uLampen); k=mix(door,inRuit(p,r,1.5),clamp(fb,0.,1.)*.85); k+=uGloed*pow(max(dot(r,uZon),0.),140.)*5.*z; }
  if(m==21){ float fr=.07+.93*pow(1.-max(-dot(V,n),0.),4.); k=mix(b*(.05+.85*uLampen*uLampen+.12*uLampen),inRuit(p,r,1.5),clamp(fr+.10*(1.-uLampen),0.,1.)); k+=uGloed*pow(max(dot(r,uZon),0.),140.)*6.*z; } // de ruit van een tram: 's avonds zie je binnen licht branden en wie er zit
  if(m==5||m==9||m==13||m==16){`);
// een vliesgevel: stijlen om de 1,35 meter en een regel per verdieping, en bedrukt glas dat zelf wat licht vangt
zet('*4.*z; } // glas in lood', '*4.*z; } // glas in lood');
zet('gl_FragColor=af(mist(k,p),p); }', `if(m==16){ vec2 sg2=vec2(abs(fract(q.x/1.35)-.5)*1.35,abs(fract((p.y-.9)/3.3)-.5)*3.3); float st=max(smoothstep(.635-fw.x,.645,sg2.x),smoothstep(1.555-fw.y,1.575,sg2.y))*mix(1.,.45,smoothstep(.03,.3,max(fw.x,fw.y))); k=mix(k,b*schijn(n,p,v,z),.30); k=mix(k,C(34.,38.,44.)*schijn(n,p,v,z),st); }
  gl_FragColor=af(mist(k,p),p); }`);
zet('float sn=uSneeuw*smoothstep(.3,.7,n.y);','float sn=uSneeuw*smoothstep(.3,.7,n.y); if(m==18) sn*=.30+.70*smoothstep(.30,.72,wolk(p.xz*.42)); // op de weg blijft de sneeuw in vegen liggen');
// de vierde plek op de plantenplaat is leeg: daar komen de hangende twijgen van de treurwilg bij de Oostpoort
zet('float w=floor(vK.b*2.55+.5); if(w<.5&&uSneeuw>.5) discard;', `float w=floor(vK.b*2.55+.5); if(w>2.5){ float ux=vK.r*11., c=floor(ux), zd=h2(vec2(c,floor(p.x*1.3)+floor(p.z*1.3)*7.)), eind=.30*zd*step(.05,vK.g), s=fract(ux)-.5+.20*sin(vK.g*6.+c*2.3), br=(.16+.30*smoothstep(eind,eind+.45,vK.g))*(.60+.40*abs(sin(vK.g*52.+c*4.1))), wv=smoothstep(30.,160.,ver); if(abs(s)>mix(br,.42,wv)||vK.g<eind) discard; vec3 k=mix(C(62.,78.,34.),C(150.,142.,62.),smoothstep(.2,.9,zd*.6+.5*vK.g*ruis(p.xy*2.+p.z)))*(.62+.5*smoothstep(.5,.0,abs(s))); k=mix(k,vec3(.80,.84,.92),uSneeuw*.7*smoothstep(.35,.8,ruis(p.xz*5.+p.y*3.)));
    n=normalize(n*.4+vec3(0.,.7,0.)); vec3 v=volume(p+n*.6); float z=zonlicht(p,n,.35); k=k*(schijn(n,p,v,z)+uZonK*z*.30); gl_FragColor=af(mist(k,p),p); return; } if(w<.5&&uSneeuw>.5) discard;`);
// op een ronde toren draait de richting van de muur per beeldpunt en smeren de stenen uit: laat haar daarom in stappen van een twintigste cirkel lopen
zet('vec3 t=abs(n.y)>.97?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)),', 'bool rond=m==19; if(rond) m=6; float hoek=floor(atan(n.z,n.x)/.3141593+.5)*.3141593; vec3 t=rond?vec3(-sin(hoek),0.,cos(hoek)):abs(n.y)>.97?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)),');
export const model = { vertexShader: gouds.vertexShader, fragmentShader: f };
