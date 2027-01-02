// De onderdelen van 1670: als in 1450, maar met donkere natte leien op de grote daken en ramen van kleine ruitjes in lood. Groot helder glas bestond nog niet.
import { model as toen, plak } from '../../../gouda1450/beeld/shaders/model';
import { wissel } from '../../../gouda1450/beeld/shaders/wissel';

export { plak };
export const model = {
  vertexShader: toen.vertexShader,
  fragmentShader: wissel(toen.fragmentShader, [
    ['else if(m==3){ b*=tx*(.84+.3*wolk(q*.35)); n=nr; glans=.5; }', /* glsl */ `else if(m==3){ float w1=wolk(q*.35), w2=h2(floor(vec2(mt.x/.22,mt.y/.16))+floor(p.xz*.05)); b*=tx*vec3(.50,.55,.66)*(.80+.34*w1)*mix(1.,.80+.40*w2,dicht); b=mix(b,C(92.,92.,62.)*(.5+.7*sh),smoothstep(.56,.76,ruis(q*.5+13.)*.5+ruis(q*2.1)*.5)*.34); n=nr; glans=.36; } // leien: elk een eigen tint, met korstmos`],
    ['b*=1.-.44*streep;', 'vec2 wa=p.xz-vec2(66.85,-87.25); float wu=abs(wa.x*.9505+wa.y*.3106), wv=wa.x*.3106-wa.y*.9505; if(wu<5.35&&wv>.25&&wv<12.9&&p.y<6.3) streep*=.1; b*=1.-.44*streep;'], // binnen in de Waag regent het niet
    ['clamp(f+.10*(1.-uLampen),0.,1.)); k+=', /* glsl */ `clamp(f+.10*(1.-uLampen),0.,1.)); if(m==5){ float grijs=dot(k,vec3(.3,.5,.2)), vlek=h2(floor(vec2(q.x*1.35+q.y,q.x*1.35-q.y)*3.1)+7.); k=mix(k,vec3(grijs)*vec3(.92,1.02,.90),.62)*(.62+.5*vlek); k=mix(k,C(40.,40.,38.)*.6,lood*.72); } k+=`], // elk ruitje hangt net anders in het lood
  ]),
};
