// Van de stad zelf tekent deze shader in 1450 alleen de kant van het water: een houten beschoeiing van staande planken, of een zachte oever. De huizen komen van de timmerman (src/gouda1450/stad/huizen.ts).
import { gedeeld } from '../../../beeld/shaders/gedeeld';

/** aMuur: hoe ver langs de kade, de lengte van het stuk. aPand: een nummer per stuk, en 0 voor hout of 1 voor modder. */
export const gebouw = {
  vertexShader: /* glsl */ `attribute vec4 aMuur; attribute vec2 aPand; varying vec3 vP,vN; varying vec4 vM; varying vec2 vS; void main(){ vP=position; vN=normal; vM=aMuur; vS=aPand; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP,vN; varying vec4 vM; varying vec2 vS;
void main(){ vec3 p=vP, n=normalize(vN), V=normalize(p-uCam); if(!gl_FrontFacing) n=-n; float nat=smoothstep(-.10,-.55,p.y+(wolk(p.xz*1.3)-.5)*.35), sh; vec2 sg; vec3 b, t=normalize(vec3(-n.z,0.,n.x)); float x=vM.x;
  if(vS.y<.5){ float plank=x/.27, i=floor(plank), f=fract(plank)-.5, eigen=h1(i*1.7+vS.x*13.); vec3 tx=stof(vec2(x+eigen*7.,-p.y+eigen*3.),9,sh,sg); b=mix(C(136.,112.,86.),C(98.,82.,66.),eigen)*tx; b*=1.-.75*smoothstep(.42,.49,abs(f)); n=normalize(n+t*(sg.x*.5+f*.35)); b=mix(b,b*vec3(.42,.46,.36),nat); b=mix(b,C(70.,84.,44.)*(.6+.6*sh),nat*smoothstep(.45,.7,wolk(vec2(x*1.1,p.y*2.)))*.6); }
  else { vec3 tx=stof(vec2(x,-p.y),6,sh,sg); b=mix(C(112.,92.,66.),C(66.,54.,40.),nat)*tx; float gras=smoothstep(-.50,-.05,p.y+(ruis(vec2(x*5.,1.))-.5)*.5); b=mix(b,C(98.,108.,52.)*(.7+.6*ruis(vec2(x*23.,p.y*4.))),gras); n=normalize(n+vec3(0.,.9,0.)+t*sg.x*.6); }
  vec3 v=volume(p+n*.8); float z=zonlicht(p,n,.1); vec3 k=b*schijn(n,p,v,z); vec3 r=reflect(V,n); k+=nat*(uZonK*z*pow(max(dot(r,uZon),0.),24.)*.35+hemelBasis(r)*.18*pow(1.-max(-dot(V,n),0.),3.)); gl_FragColor=af(mist(k,p),p); }`,
};
