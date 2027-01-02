// Eind mei valt er geen herfstblad: er drijft pluis van de populieren en wilgen op de oostenwind.
import { vlok as toen } from '../../../beeld/shaders/deeltjes';
import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { wissel } from '../../../gouda1450/beeld/shaders/wissel';
export * from '../../../beeld/shaders/deeltjes';

export const vlok = {
  vertexShader: wissel(toen.vertexShader, [
    ['vec3(1.5,-.75,.5)', 'vec3(-1.25,-.14,-.36)'], ['step(aV.x,.085)', 'step(aV.x,.15)'], ['mix(.13,.05,uSneeuw)', '.05'], ['mix(.07,.03,uSneeuw)', '.026'],
  ]),
  fragmentShader: gedeeld + /* glsl */ `varying float vA; varying vec3 vR; varying float vD;
void main(){ vec2 q=gl_PointCoord-.5; float c=cos(vR.x*.5), s=sin(vR.x*.5); q=mat2(c,s,-s,c)*q; float r=length(q)*2., h=atan(q.y,q.x), draad=.5+.5*sin(h*9.+vR.z*20.)*sin(h*5.-vR.z*11.); // een plukje: een dichte kern met losse haartjes eromheen
  float a=max(smoothstep(1.,.12,r)*(.28+.72*draad)*.62,smoothstep(.42,.12,r)*.9)*vA; if(a<.03) discard; vec4 u=af(vec3(.93,.92,.87)*(uHemel*.75+uZonK*.36),uCam); gl_FragColor=vec4(u.rgb,a); }`,
};
