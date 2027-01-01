// De mensen van 1450: dezelfde figuren, maar niemand heeft schone kleren. Modder aan de zoom, vlekken op de schort en grauw linnen.
import * as gewoon from '../../../beeld/shaders/mens';
import { wissel } from './wissel';
export const { mensSchaduw, voetvlek, fiets, fietsSchaduw } = gewoon;
export const mens = {
  vertexShader: gewoon.mens.vertexShader,
  fragmentShader: wissel(gewoon.mens.fragmentShader, [['b*=.94-.24*max(b.r,b.g);', /* glsl */ `b*=.94-.24*max(b.r,b.g); { float kleed=t.a*vStof.a, v1=wolk(vT.xy*17.+vStof.rg*9.), v2=ruis(vT.xy*61.+vStof.gb*7.), zoom=smoothstep(.62,.06,vH+(v1-.5)*.5)*max(kleed,.55);
  b=mix(b,C(70.,55.,39.)*(.7+.6*v2),zoom*.80); b=mix(b,b*vec3(.50,.45,.38),kleed*smoothstep(.56,.70,v1*.72+v2*.28)*.75); b=mix(b,vec3(dot(b,vec3(.3,.5,.2)))*vec3(1.04,.98,.86),kleed*.16); }`]]),
};
