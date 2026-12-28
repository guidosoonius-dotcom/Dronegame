// Het licht in de Sint-Janskerk, voor de muren, de mensen en je eigen toestel hetzelfde. Drie soorten: het zachte licht dat van tevoren is uitgerekend (tools/kerk/licht.mjs), de lage zon die door de gekleurde glazen valt, en de ramen die in de vloer en in het koper glanzen.
import { Color, Matrix4, Vector4, type Texture } from 'three';
import { DRAAI, DWARS, KOOR, OORSPRONG, POORT, SCHIP, SMAL, TOREN, WIJD } from '../../stad/sintjan';

const f = (v: number) => (Number.isInteger(v) ? `${v}.` : v.toFixed(4).replace(/0+$/, '')), C = f(Math.cos(DRAAI)), S = f(Math.sin(DRAAI));
/** Het blok met zacht licht: waar het begint, hoe groot een cel is en hoeveel er zijn (u, hoogte, v). Hoort bij tools/kerk/licht.mjs en pak.mjs. */
export const VOL = { o: [-4.4, 0, -24.4], s: [1.25, 1.17, 1.2], n: [100, 20, 40], top: 2.5, scheef: 1.25, vloer: [500, 192, 0.25] } as const;
const [O, M, N] = [VOL.o, VOL.s.map((s, i) => s * VOL.n[i]), VOL.n], v3 = (v: readonly number[]) => `vec3(${v.map(f).join(',')})`;

/** Wat iedereen nodig heeft die in de kerk kan komen: het blok met zacht licht, de twee kaarten vanuit de zon met hun plaatsing en maten, en hoe licht het nu is. Deze waarden moeten er al zijn voordat er iets getekend wordt, ook al komt de kerk zelf later (src/beeld/sintjan.ts). */
export const kerkUniforms = () => ({ uKerkL: { value: null as Texture | null }, uKerkD: { value: null as Texture | null }, uKerkG: { value: null as Texture | null }, uKerkM: { value: new Matrix4() }, uKerkT: { value: new Vector4(0.01, 0.02, 15, 0) }, uKerkK: { value: new Color(1, 1, 1) } });
export type KerkU = ReturnType<typeof kerkUniforms>;

export const kerkGlsl = /* glsl */ `
uniform highp sampler3D uKerkL; uniform highp sampler2DShadow uKerkD; uniform sampler2D uKerkG; uniform mat4 uKerkM; uniform vec4 uKerkT; uniform vec3 uKerkK;
// Naar de maten van de kerk: u (naar het koor), hoogte, en v (naar het zuiden).
vec3 kq(vec3 p){ vec2 d=vec2(p.x-${f(OORSPRONG[0])},p.z-${f(OORSPRONG[1])}); return vec3(d.x*${C}-d.y*${S},p.y,d.x*${S}+d.y*${C}); }
vec3 kr(vec3 r){ return vec3(r.x*${C}-r.z*${S},r.y,r.x*${S}+r.z*${C}); }
vec3 uitkr(vec3 r){ return vec3(r.x*${C}+r.z*${S},r.y,r.z*${C}-r.x*${S}); }
// Het zachte licht op een vlak met normaal n (in de maten van de kerk). Per kleur is bekend hoeveel er is en van welke kant het vooral komt.
vec3 kerklicht(vec3 q, vec3 n){ vec3 t=(q-${v3(O)})/${v3(M)}; t=clamp(t,${v3(N.map(n => 0.5 / n))},${v3(N.map(n => 1 - 0.5 / n))}); t.y*=.33333333; vec4 a=texture(uKerkL,t), b=texture(uKerkL,t+vec3(0.,.33333333,0.)), c=texture(uKerkL,t+vec3(0.,.66666667,0.));
  return a.rgb*a.rgb*uKerkK*${f(VOL.top)}*max(1.+${f(VOL.scheef * 2)}*vec3(a.a*n.x+b.a*n.y+c.a*n.z,dot(b.rgb,n),dot(c.rgb,n))-${f(VOL.scheef)}*(n.x+n.y+n.z),vec3(.14)); }
// Hoeveel zon hier komt, en in welke kleur: op de kaart vanuit de zon staat hoe ver je kunt kijken (uKerkD) en welk glas ervoor zit (uKerkG). Hoe verder van het raam, hoe zachter de randen.
vec3 kerkzon(vec3 p, vec3 q, vec3 n){ if(dot(n,uZon)<=.004||uKerkT.w<.5) return vec3(0.); vec3 s=(uKerkM*vec4(p+n*.05+uZon*.03,1.)).xyz; if(min(s.x,s.y)<0.||max(s.x,s.y)>1.) return vec3(0.);
  vec3 z=kr(uZon); float d=clamp(min((${f(WIJD.z + 0.4)}-q.z)/max(z.z,.05),(q.x+4.)/max(-z.x,.05)),1.,70.), b=d*.0085; vec2 r=max(b*uKerkT.xy,uKerkT.xy*.06); float lod=max(log2(b*.75*uKerkT.z),0.);
  vec3 k=textureLod(uKerkG,s.xy,lod+.6).rgb; if(max(k.r,max(k.g,k.b))<.003) return vec3(0.);
  vec2 e=vec2(.62,.25)*r, g=vec2(-.25,.62)*r; k=(textureLod(uKerkG,s.xy+e,lod).rgb+textureLod(uKerkG,s.xy-e,lod).rgb+textureLod(uKerkG,s.xy+g,lod).rgb+textureLod(uKerkG,s.xy-g,lod).rgb)*.25;
  e*=1.25; g*=1.25; return k*(texture(uKerkD,s)*.2+(texture(uKerkD,s+vec3(e,0.))+texture(uKerkD,s-vec3(e,0.))+texture(uKerkD,s+vec3(g,0.))+texture(uKerkD,s-vec3(g,0.)))*.2); }
// Zo fel als de zon binnen lijkt: het oog is er aan het halfduister gewend. Bij de twee deuren loopt dat terug naar gewoon.
float kzon(vec3 q){ return mix(1.,2.6,smoothstep(-3.,6.,q.x)); }
vec3 kerkschijn(vec3 p, vec3 q, vec3 n, vec3 wn){ return kerklicht(q+n*.55,n)+uZonK*kzon(q)*max(dot(wn,uZon),0.)*kerkzon(p,q,wn); }`;

/** Waar het licht van de kerk geldt in plaats van dat van de stad, van 0 tot 1; bij de twee deuren loopt het in elkaar over. */
export const inKerkGlsl = /* glsl */ `
float gKerk=-1.;
float inKerk(vec3 p){ if(gKerk>=0.) return gKerk; gKerk=0.; if(p.y>${f(24)}||abs(p.x-108.)>66.||abs(p.z-80.)>34.) return 0.; vec3 q=kq(p); float a=abs(q.z), z=step(0.,q.z);
  if(q.x<${f(SCHIP.u0)}&&a<${f(TOREN.v + 0.4)}){ if(q.y<${f(TOREN.y)}) gKerk=smoothstep(${f(TOREN.buiten - 0.4)},${f(TOREN.buiten + 3.6)},q.x); return gKerk; }
  float in_=q.x<${f(SCHIP.u0)}?step(${f(SCHIP.uit - 0.6)},a)*step(a,${f(SMAL.z + 0.3)}):q.x<${f(WIJD.wz)}?step(a,${f(SMAL.z + 0.3)}):q.x<${f(DWARS.u1 + 0.8)}?step(a,${f(WIJD.z + 0.6)}):q.x<${f(KOOR.u1)}?step(a,15.9):step(length(vec2(q.x-104.2,q.z)),15.9);
  float deur=mix(1.5,smoothstep(${f(POORT.buiten - 0.5)},${f(POORT.buiten + 3.4)},q.x),z*step(abs(q.z-${f(POORT.v)}),2.2)*step(q.y,4.6)); gKerk=in_*step(${f(POORT.buiten - 0.5)},q.x)*min(deur,1.)*step(q.y,a<6.||(q.x>${f(DWARS.u0)}&&q.x<${f(DWARS.u1)})?24.:16.6); return gKerk; }`;
