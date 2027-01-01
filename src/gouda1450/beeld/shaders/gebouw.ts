// Van de stad zelf tekent deze shader in 1450 alleen de kant van het water: een houten beschoeiing van staande planken, of een zachte oever. De huizen komen van de timmerman (src/gouda1450/stad/huizen.ts).
import { gedeeld } from '../../../beeld/shaders/gedeeld';

/** aMuur: hoe ver langs de kade, de lengte van het stuk. aPand: een nummer per stuk, en 0 voor hout of 1 voor modder. */
export const gebouw = {
  vertexShader: /* glsl */ `attribute vec4 aMuur; attribute vec2 aPand; varying vec3 vP,vN; varying vec4 vM; varying vec2 vS; void main(){ vP=position; vN=normal; vM=aMuur; vS=aPand; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP,vN; varying vec4 vM; varying vec2 vS;
void main(){ vec3 p=vP, n=normalize(vN), V=normalize(p-uCam); if(!gl_FrontFacing) n=-n; float nat=smoothstep(-.10,-.55,p.y+(wolk(p.xz*1.3)-.5)*.35), sh; vec2 sg; vec3 b, t=normalize(vec3(-n.z,0.,n.x)); float x=vM.x;
  if(vS.y<.5){ float plank=x/.31+(ruis(vec2(x*1.3+vS.x*5.,3.))-.5)*.9, i=floor(plank), f=fract(plank)-.5, eigen=h1(i*1.7+vS.x*13.), scheef=h1(i*3.1+vS.x*7.)-.5, top=.05-.16*h1(i*5.3+vS.x); vec3 tx=stof(vec2(x+eigen*7.,-p.y+eigen*3.),9,sh,sg); b=mix(C(122.,90.,60.),C(84.,62.,44.),eigen)*mix(tx,tx*tx,.35)*(.72+.5*wolk(vec2(x*7.,p.y*.7))); b*=1.-.86*smoothstep(.40,.485,abs(f)); b*=mix(1.,.45,smoothstep(top-.03,top+.03,p.y)); b*=1.-.6*smoothstep(.016,.008,length(vec2(f*.31,abs(p.y+.24)))); n=normalize(n+t*(sg.x*.7+scheef*.16+sign(f)*smoothstep(.36,.46,abs(f))*.5)+vec3(0.,sg.y*.4,0.)); // brede eiken planken, geen twee even breed of even recht
    b=mix(b,b*vec3(.38,.38,.32),nat); float slijm=smoothstep(-.02,-.34,p.y+(wolk(vec2(x*1.9,2.))-.5)*.42); b=mix(b,C(58.,68.,32.)*(.45+.8*sh),slijm*smoothstep(.34,.62,wolk(vec2(x*1.7,p.y*3.))*.6+ruis(vec2(x*9.,p.y*2.))*.4)*.72); } // zo hoog komt het tij
  else { vec3 tx=stof(vec2(x,-p.y),6,sh,sg); b=mix(C(112.,92.,66.),C(66.,54.,40.),nat)*tx; float gras=smoothstep(-.50,-.05,p.y+(ruis(vec2(x*5.,1.))-.5)*.5); b=mix(b,C(98.,108.,52.)*(.7+.6*ruis(vec2(x*23.,p.y*4.))),gras); n=normalize(n+vec3(0.,.9,0.)+t*sg.x*.6); }
  vec3 v=volume(p+n*.8); float z=zonlicht(p,n,.1); vec3 k=b*schijn(n,p,v,z); vec3 r=reflect(V,n); k+=nat*(uZonK*z*pow(max(dot(r,uZon),0.),24.)*.35+hemelBasis(r)*(vS.y<.5?.022:.18)*pow(1.-max(-dot(V,n),0.),3.)); gl_FragColor=af(mist(k,p),p); }`,
};
