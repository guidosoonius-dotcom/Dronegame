// De shader voor handgebouwde onderdelen van Delft, met zes stoffen erbij: HEFSTAAL, GLAZUUR, PAN, VOEG, SPIRAAL en SPOOR uit src/waddinxveen/stad/steen.ts.
import { model as delfts } from '../../../delft/beeld/shaders/model';
import { vervang } from '../../../amstelveen/vervang';
export { plak } from '../../../delft/beeld/shaders/model';

let f = delfts.fragmentShader; const zet = (oud: string, nieuw: string) => { f = vervang(f, oud, nieuw); };
zet('extra=vec3(0.); float glans=0., bias=.2;', 'extra=vec3(0.); float glans=0., bias=.2; bool hef=m==22, glaz=m==23, voeg=m==25, spiraal=m==26; if(glaz||voeg) m=6; if(spiraal) m=19;');
zet('if(op.y<0.) op=-op;', 'if(op.y<0.) op=-op; if(spiraal) op=vec3(0.,1.,0.);'); // op een gedraaide wand blijven de lagen waterpas
zet('float mx=max(b.r,max(b.g,b.b)), vol=', `if(m==27){ // ballast met betonnen dwarsliggers: rood is de plek dwars op het spoor, groen hoe schuin het loopt
    float u=(vK.r-.5)*3.4, l=(p.z+(p.x+480.)*(vK.g-.5))/.6, fl=fwidth(l), f=abs(fract(l)-.5)*.6, kl=h2(vec2(floor(l),3.)), st=ruis(p.xz*9.)*.45+ruis(p.xz*23.)*.55, vd=smoothstep(.55,.12,fl), st2=mix(.5,st,smoothstep(.09,.02,fwidth(p.x)+fwidth(p.z)));
    b=mix(C(116.,98.,82.),C(150.,136.,120.),smoothstep(.55,1.45,abs(u))*.8+.2*wolk(p.xz*.8))*(.45+1.05*st2); float bi=smoothstep(.142,.118,f)*smoothstep(1.32,1.27,abs(u)); b=mix(b,C(166.,158.,146.)*(.78+.30*kl)*(.92+.16*st2)*mix(1.,.80,smoothstep(.30,.0,abs(abs(u)-.75))),mix(.40*smoothstep(1.34,1.2,abs(u)),bi,vd)); }
  if(hef){ float vl=ruis(vec2(q.x*2.1,p.y*.31)+p.xz*.13), ro=smoothstep(.70,.92,ruis(vec2(p.x*1.9+p.z*1.3,p.y*1.4))*.6+vl*.4); b*=.86+.24*vl; b=mix(b,b*vec3(1.02,.74,.54),ro*.45); glans=.16;
    float op2=max(p.y-3.4,0.); extra+=vec3(.035,.13,1.)*smoothstep(.55,1.,uLampen)*(1.15*exp(-op2*.045)+.20)*(.55+.45*abs(n.x*.6+n.z*.8))*mix(1.,.0,uEffen); } // schijnwerpers aan de voet van de torens
  if(glaz){ glans=.75; b*=1.1; }
  float mx=max(b.r,max(b.g,b.b)), vol=`);
zet('stofRij(mt,m==3?4:m==6?0:3,sh,sg)', 'stofRij(mt,m==3?4:m==24?5:m==6?0:3,sh,sg)');
zet('if(m==3){ b*=tx*(.84+.3*wolk(q*.35)); n=nr; glans=.5; }', 'if(m==3){ b*=tx*(.84+.3*wolk(q*.35)); n=nr; glans=.5; } else if(m==24){ b*=tx*mix(.55,1.,smoothstep(.05,.55,sh))*(.84+.34*wolk(q*.35)); n=nr; glans=.22; }');
zet('*mix(.62,1.,smoothstep(.10,.60,sh)), n=nr;', '*mix(.62,1.,smoothstep(.10,.60,sh)), n=nr; if(voeg) b=mix(b,C(196.,186.,174.)*(.75+.35*wolk(q*2.)),smoothstep(.42,.15,sh)*.9);'); // lichte voegen
// heggen met echt blad uit de foto van de bouwstoffen, verkleind tot blaadjes van een paar centimeter
zet('b*=mix(.86,.34+1.05*bl,vr);', 'vec3 fp=fwidth(p), an=abs(n); vr=smoothstep(.5,.06,max(fp.x,max(fp.y,fp.z))); vec2 hv=an.y>max(an.x,an.z)?p.xz:an.x>an.z?p.zy:p.xy; float lh; vec2 lg; vec3 lf=stof(vec2(hv.x+p.y*.13,hv.y+(p.x+p.z)*.31)*3.1,10,lh,lg); b*=mix(1.05,(.45+1.25*bl)*(.45+.95*dot(lf,vec3(.33))),vr); n=normalize(n+(vec3(-n.z,0.,n.x)*lg.x+vec3(0.,1.,0.)*lg.y)*.9*vr);');
zet('float sn=uSneeuw*smoothstep(.3,.7,n.y);','float sn=uSneeuw*smoothstep(.3,.7,n.y); if(m==27) sn*=.35+.5*smoothstep(.3,.7,wolk(p.xz*.7)); if(m==17){ vec3 hs=p*vec3(4.3,6.1,4.3); sn=uSneeuw*max(smoothstep(.55,.9,normalize(vN).y),smoothstep(.60,.74,ruis(hs.xz+hs.y*1.3)*.55+ruis(vec2(hs.x-hs.z,hs.y)*2.1)*.45)*.8); }'); // tussen de rails blijft minder sneeuw liggen; op een heg ligt hij bovenop en in plukjes tegen de zijkant
export const model = { vertexShader: delfts.vertexShader, fragmentShader: f };
