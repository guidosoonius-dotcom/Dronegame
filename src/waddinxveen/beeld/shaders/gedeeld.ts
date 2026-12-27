// Het gedeelde licht van de stad, met de schaduw van de rijdende treinen erbij. Een trein beweegt te hard voor de scherpe schaduwkaart; daarom rekent elk beeldpunt zelf uit of er een trein tussen hem en de zon zit. Is er geen trein in de buurt, dan kost dat niets.
import * as gewoon from '../../../beeld/shaders/gedeeld';
import { vervang } from '../../../amstelveen/vervang';
export * from '../../../beeld/shaders/gedeeld';

/** uTrein, twee per trein: (midden x, midden z, cos, sin) en (hoogte van de rails, halve lengte, helling, 0). Een halve lengte van nul: geen trein. */
export const treinGlsl = /* glsl */ `uniform vec4 uTrein[4];
float treinlicht(vec3 p){ float l=1.; for(int i=0;i<2;i++){ vec4 a=uTrein[i*2], b=uTrein[i*2+1]; if(b.y<=0.) continue; vec2 d=p.xz-a.xy; vec3 o=vec3(d.x*a.z-d.y*a.w,0.,d.x*a.w+d.y*a.z), r=vec3(uZon.x*a.z-uZon.z*a.w,0.,uZon.x*a.w+uZon.z*a.z); if(abs(o.z)>b.y+40.||abs(o.x)>26.) continue;
  o.y=p.y-b.x-b.z*o.z; r.y=uZon.y-b.z*r.z; r+=vec3(1e-5); vec3 lo=vec3(-1.36,.42,-b.y), hi=vec3(1.36,3.72,b.y), s=(lo-o)/r, t=(hi-o)/r, v=min(s,t), w=max(s,t); float in_=max(max(v.x,v.y),max(v.z,0.)), uit=min(w.x,min(w.y,w.z)); l*=1.-smoothstep(.0,.55,uit-in_); } return l; }
`;
/** Achter het Gouweplein ligt de straat drieënhalve meter lager. De schaduwkaart van de hele stad begint bij nul; daar beneden telt hij alsof je op straat staat. En de lantaarns staan er lager. */
const laag = vervang(vervang(vervang(gewoon.gedeeld, 'float a=smoothstep(-.14,.14,p.y+bias-z.r)', 'float hoogte=max(p.y,0.)+bias, a=smoothstep(-.14,.14,hoogte-z.r)'), 'smoothstep(-2.6,.9,p.y+bias-z.g)', 'smoothstep(-2.6,.9,hoogte-z.g)'), 'vec3 d=vec3(a.x,3.45,a.y)-p;', 'vec3 d=vec3(a.x,3.45-3.5*smoothstep(-.2,-1.2,p.y),a.y)-p;');
export const gedeeld = vervang(laag, 'float zonOp(vec3 p, vec3 n, vec3 pz, float bias){ float w, d=nabij(p+n*(.05+.07*(1.-abs(dot(n,uZon))))+uZon*.03,w); return w>=1.?d:mix(verzon(pz,n,bias),d,w); }',
  `${treinGlsl}float zonOp(vec3 p, vec3 n, vec3 pz, float bias){ float w, d=nabij(p+n*(.05+.07*(1.-abs(dot(n,uZon))))+uZon*.03,w); return (w>=1.?d:mix(verzon(pz,n,bias),d,w))*treinlicht(p); }`);
