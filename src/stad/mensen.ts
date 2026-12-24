// Welke houdingen en kleren er in de groepen voorkomen, en hoe dieren bewegen. De mensen zelf komen uit src/beeld/later (zie volk.ts).

/** Wat iemand doet. Het getal wordt bij de maat in `tint` opgeteld. */
export const POSE = { loopt: 0, staat: 2, zit: 4, fietst: 6, duwt: 8, doet: 10, rent: 12 } as const;
export const VORMEN = ['jas', 'jack', 'rok', 'pet', 'trui', 'colbert', 'winter', 'kind'] as const;
export type Vorm = (typeof VORMEN)[number];

/** Wat de shader nodig heeft: `beweeg` laat vleugels en hondenpoten bewegen, `kleedAan` geeft wat wit is de kleur van dat ene exemplaar. */
export const mensGlsl = /* glsl */ `
void draai(inout vec3 p, inout vec3 n, float h, float a){ float c=cos(a), s=sin(a), y=p.y-h; p.yz=vec2(h+y*c+p.z*s,p.z*c-y*s); n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s); }
void beweeg(inout vec3 p, inout vec3 n, float m, vec4 plek, inout float maat, float tijd, vec3 kijk){
  maat-=floor(maat*.5)*2.; if(m<34.5||m>37.5) return;
  if(m>36.5){ float w=tijd*(maat>1.5?17.:34.)+fract(maat*791.7)*6.28, a=plek.w>18.?.22:.12+.85*sin(w), x=abs(p.x); p.y+=x*sin(a)+max(x-.17,0.)*(plek.w>18.?-.12:.45*sin(w-1.1)); p.x*=cos(a); return; } // vleugels: klappen of zweven
  if(p.y<.28) draai(p,n,.28,sin(dot(plek.xz,vec2(sin(plek.w),cos(plek.w)))*7./maat+(m>35.5?3.1416:0.))*.55); } // hondenpoten
vec3 kleedAan(vec3 c, float m, float maat, vec3 kleur){ return c.r+c.g+c.b>2.99?kleur:c; }
`;
/** Stof, huid en haar voor een figuur dat in een groep zelf staat; hier zijn die er niet. */
export const lijfGlsl: string = '';
