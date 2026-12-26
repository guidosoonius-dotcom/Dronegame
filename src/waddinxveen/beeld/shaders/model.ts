// De shader voor handgebouwde onderdelen van Delft, met vijf stoffen erbij: HEFSTAAL, GLAZUUR, PAN, VOEG en SPIRAAL uit src/waddinxveen/stad/steen.ts.
import { model as delfts } from '../../../delft/beeld/shaders/model';
import { vervang } from '../../../amstelveen/vervang';
export { plak } from '../../../delft/beeld/shaders/model';

let f = delfts.fragmentShader; const zet = (oud: string, nieuw: string) => { f = vervang(f, oud, nieuw); };
zet('extra=vec3(0.); float glans=0., bias=.2;', 'extra=vec3(0.); float glans=0., bias=.2; bool hef=m==22, glaz=m==23, voeg=m==25, spiraal=m==26; if(glaz||voeg) m=6; if(spiraal) m=19;');
zet('if(op.y<0.) op=-op;', 'if(op.y<0.) op=-op; if(spiraal) op=vec3(0.,1.,0.);'); // op een gedraaide wand blijven de lagen waterpas
zet('float mx=max(b.r,max(b.g,b.b)), vol=', `if(hef){ float vl=ruis(vec2(q.x*2.1,p.y*.31)+p.xz*.13), ro=smoothstep(.70,.92,ruis(vec2(p.x*1.9+p.z*1.3,p.y*1.4))*.6+vl*.4); b*=.86+.24*vl; b=mix(b,b*vec3(1.02,.74,.54),ro*.45); glans=.16;
    float op2=max(p.y-3.4,0.); extra+=vec3(.035,.13,1.)*smoothstep(.55,1.,uLampen)*(1.15*exp(-op2*.045)+.20)*(.55+.45*abs(n.x*.6+n.z*.8))*mix(1.,.0,uEffen); } // schijnwerpers aan de voet van de torens
  if(glaz){ glans=.75; b*=1.1; }
  float mx=max(b.r,max(b.g,b.b)), vol=`);
zet('stofRij(mt,m==3?4:m==6?0:3,sh,sg)', 'stofRij(mt,m==3?4:m==24?5:m==6?0:3,sh,sg)');
zet('if(m==3){ b*=tx*(.84+.3*wolk(q*.35)); n=nr; glans=.5; }', 'if(m==3){ b*=tx*(.84+.3*wolk(q*.35)); n=nr; glans=.5; } else if(m==24){ b*=tx*mix(.55,1.,smoothstep(.05,.55,sh))*(.84+.34*wolk(q*.35)); n=nr; glans=.22; }');
zet('*mix(.62,1.,smoothstep(.10,.60,sh)), n=nr;', '*mix(.62,1.,smoothstep(.10,.60,sh)), n=nr; if(voeg) b=mix(b,C(196.,186.,174.)*(.75+.35*wolk(q*2.)),smoothstep(.42,.15,sh)*.9);'); // lichte voegen
// heggen met echt blad uit de foto van de bouwstoffen, verkleind tot blaadjes van een paar centimeter
zet('b*=mix(.86,.34+1.05*bl,vr);', 'vec3 fp=fwidth(p), an=abs(n); vr=smoothstep(.5,.06,max(fp.x,max(fp.y,fp.z))); vec2 hv=an.y>max(an.x,an.z)?p.xz:an.x>an.z?p.zy:p.xy; float lh; vec2 lg; vec3 lf=stof(vec2(hv.x+p.y*.13,hv.y+(p.x+p.z)*.31)*3.1,10,lh,lg); b*=mix(1.05,(.45+1.25*bl)*(.45+.95*dot(lf,vec3(.33))),vr); n=normalize(n+(vec3(-n.z,0.,n.x)*lg.x+vec3(0.,1.,0.)*lg.y)*.9*vr);');
export const model = { vertexShader: delfts.vertexShader, fragmentShader: f };
