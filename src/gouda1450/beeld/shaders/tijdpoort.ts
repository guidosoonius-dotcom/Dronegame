// De ring van de tijdpoort met de Markt van nu erin, en de zuil van licht erboven die je van achter het stadhuis al ziet.
import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { TIJDPOORT } from '../../stad/toneel';

const R = TIJDPOORT.straal.toFixed(2);
export const raam = {
  vertexShader: /* glsl */ `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `${gedeeld}varying vec3 vP; uniform sampler2D uFoto; uniform vec3 uHart, uNaar; uniform float uOpen, uFlits;
void main(){ vec3 zij=normalize(vec3(-uNaar.z,0.,uNaar.x)), d=vP-uHart; vec2 q=vec2(dot(d,zij),d.y)/${R}; float h=atan(q.y,q.x), r=length(q), golf=ruis(vec2(h*1.6+uTijd*.5,r*3.-uTijd*.9))*.6+ruis(vec2(h*4.-uTijd*.8,uTijd*.4))*.4, rand=uOpen*(1.+.05*(golf-.5));
  if(r>rand*1.5) discard; vec3 v=normalize(vP-uCam); float voor=dot(v,uNaar), px=fwidth(r), in_=1.-smoothstep(rand-.02-px,rand,r);
  vec3 k=vec3(0.); if(in_>0.){ float ver=clamp((distance(uCam,uHart)-3.)/22.,0.,1.); vec2 o=q*${R}*mix(1.,3.6,ver)+vec2(0.,ver*5.)+vec2(dot(v,zij),v.y)/max(abs(voor),.25)*(voor>0.?30.:3.); o.y+=uHart.y; vec2 uv=vec2(.60+o.x/65.,(o.y+17.)/65.); float w=smoothstep(.74,1.,r/max(rand,.01)); uv+=w*.012*vec2(sin(r*26.-uTijd*3.+h*2.),cos(r*22.-uTijd*2.6));
    vec3 f=texture2D(uFoto,clamp(uv,.004,.996)).rgb; f=f*f; k=f/(1.06-f)*1.2*(voor>0.?1.:.35); k+=vec3(1.,.62,.22)*w*w*(1.1+1.4*golf); k+=vec3(1.,.86,.62)*uFlits*1.6; }
  float kern=exp(-pow((r-rand)/.022,2.)), krans=exp(-abs(r-rand)*9.)*smoothstep(1.5,1.1,r/max(rand,.01)), vonk=smoothstep(.80,.96,ruis(vec2(h*9.,r*16.-uTijd*3.2)))*exp(-abs(r-rand)*7.);
  vec3 licht=vec3(1.,.74,.34)*(kern*7.+krans*(1.1+1.1*golf)+vonk*3.)*(1.+uFlits); float dicht=smoothstep(.5,2.2,distance(uCam,vP)); k=(k*in_+licht*mix(.25,1.,dicht)); if(uDirect>.5) k=toon(k); gl_FragColor=vec4(k,in_*.97); }`,
};
export const lichtzuil = {
  vertexShader: /* glsl */ `uniform vec3 uHart, uCam; varying vec2 vU; void main(){ vec3 z=normalize(vec3(uHart.z-uCam.z,0.,uCam.x-uHart.x)); vU=vec2(position.x,position.y); gl_Position=projectionMatrix*viewMatrix*vec4(uHart+z*position.x*1.5+vec3(0.,position.y*46.-.5,0.),1.); }`,
  fragmentShader: /* glsl */ `precision highp float; uniform float uOpen, uTijd, uDirect; varying vec2 vU;
void main(){ float b=exp(-vU.x*vU.x*7.)*(1.-vU.x*vU.x), h=smoothstep(0.,.08,vU.y)*pow(1.-vU.y,1.6), g=.8+.2*sin(vU.y*38.-uTijd*3.); gl_FragColor=vec4(vec3(1.,.72,.34)*b*h*g*uOpen*(uDirect>.5?.3:.62),1.); }`,
};
