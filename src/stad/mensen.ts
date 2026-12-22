// De mensen van Gouda: vijf silhouetten met ronde vormen. Kleding, haar en huid krijgen per persoon een eigen kleur in de shader.
// Benen, armen en knieën draaien daar ook; hier staat iedereen rechtop en kijkt naar +z.
import type { BufferGeometry } from 'three';
import { Bouwer, MAT, type Kleur, type Schijf } from './bouwer';

/** Deze kleuren zijn seintjes: de shader vervangt ze door de kleur die bij de persoon hoort. */
const JAS: Kleur = [255, 255, 255], BROEK: Kleur = [255, 0, 255], HAAR: Kleur = [0, 255, 255], HUID: Kleur = [255, 255, 0], SJAAL: Kleur = [0, 0, 255];
const SCHOEN: Kleur = [48, 36, 32], ZWART: Kleur = [28, 24, 26], HEMD: Kleur = [226, 218, 200], TAS: Kleur = [58, 60, 66], LEER: Kleur = [112, 74, 48];

/** Hoe iemand erbij staat; telt bij de maat op en wordt in de shader weer afgesplitst. */
export const POSE = { loopt: 0, staat: 2, zit: 4 } as const;
export const VORMEN = ['jas', 'jack', 'rok', 'pet', 'kind'] as const;
export type Vorm = (typeof VORMEN)[number];
interface Keuze { grof?: boolean; armen?: boolean; haar?: boolean; extra?: (b: Bouwer) => void }

const ROMP: Record<Vorm, Schijf[]> = {
  jas: [[0.47, 0.215, 0.185], [0.7, 0.19, 0.16], [0.93, 0.166, 0.132], [1.05, 0.158, 0.12], [1.25, 0.186, 0.13], [1.38, 0.176, 0.116], [1.45, 0.105, 0.082], [1.49, 0.06, 0.06]],
  jack: [[0.79, 0.165, 0.122], [0.92, 0.172, 0.128], [1.06, 0.174, 0.126], [1.26, 0.202, 0.137], [1.38, 0.19, 0.12], [1.45, 0.11, 0.084], [1.49, 0.06, 0.06]],
  rok: [[0.76, 0.184, 0.152], [0.94, 0.158, 0.122], [1.05, 0.148, 0.114], [1.24, 0.174, 0.134], [1.37, 0.166, 0.114], [1.45, 0.1, 0.08], [1.49, 0.056, 0.056]],
  pet: [[0.76, 0.178, 0.136], [0.92, 0.182, 0.142], [1.08, 0.186, 0.142], [1.26, 0.2, 0.14], [1.38, 0.188, 0.12], [1.45, 0.11, 0.084], [1.49, 0.06, 0.06]],
  kind: [[0.62, 0.226, 0.196], [0.85, 0.2, 0.168], [1.05, 0.186, 0.15], [1.25, 0.182, 0.14], [1.37, 0.166, 0.122], [1.44, 0.11, 0.092], [1.48, 0.07, 0.07]],
};

/** Eén mens. `grof` is een eenvoudige vorm voor de slagschaduw. */
export function mens(vorm: Vorm = 'jack', { grof = false, armen = true, haar = true, extra }: Keuze = {}): BufferGeometry {
  const b = new Bouwer(), L = MAT.lijf, uit = (s: Schijf[]) => (grof ? s.filter((_, i) => i % 2 === 0 || i === s.length - 1) : s), k = vorm === 'kind' ? 1.26 : 1;
  const hoofd = (s: Schijf[]) => s.map(([y, rx, rz, dz = 0, dx = 0]): Schijf => [1.5 + (y - 1.5) * k, rx * k, rz * k, dz * k, dx]);
  for (const [s, been, arm] of [[-1, MAT.beenL, MAT.armL], [1, MAT.beenR, MAT.armR]] as const) {
    b.verf(BROEK, been).romp(uit([[0.09, 0.052, 0.058, 0, s * 0.088], [0.28, 0.06, 0.067, -0.004, s * 0.088], [0.47, 0.064, 0.07, 0.004, s * 0.086], [0.68, 0.078, 0.086, 0, s * 0.084], [0.9, 0.086, 0.1, 0, s * 0.08]]), grof ? 4 : 6);
    if (!grof) b.verf(SCHOEN, been).romp([[0, 0.05, 0.118, 0.04, s * 0.09], [0.055, 0.052, 0.116, 0.036, s * 0.09], [0.12, 0.048, 0.062, 0.002, s * 0.088]], 7);
    if (!armen) continue;
    b.verf(JAS, arm).romp(uit([[0.92, 0.044, 0.047, 0.004, s * 0.248], [1.13, 0.05, 0.054, -0.006, s * 0.236], [1.28, 0.055, 0.06, 0, s * 0.218], [1.4, 0.05, 0.06, 0, s * 0.19], [1.435, 0.02, 0.03, 0, s * 0.165]]), grof ? 4 : 6);
    if (!grof) b.verf(HUID, arm).romp([[0.82, 0.012, 0.018, 0.012, s * 0.25], [0.86, 0.03, 0.04, 0.012, s * 0.25], [0.93, 0.03, 0.034, 0.006, s * 0.248]], 5);
  }
  if (vorm === 'rok') b.verf(BROEK, L).romp([[0.4, 0.205, 0.18], [0.66, 0.182, 0.158], [0.86, 0.15, 0.118]], grof ? 6 : 10);
  b.verf(JAS, L).romp(uit(ROMP[vorm]), grof ? 6 : 10);
  b.verf(HUID, L).romp(uit(hoofd([[1.47, 0.05, 0.052], [1.525, 0.054, 0.058, 0.006], [1.55, 0.078, 0.09, 0.014], [1.61, 0.1, 0.112, 0.014], [1.68, 0.106, 0.116, 0.006], [1.74, 0.088, 0.096], [1.775, 0.02, 0.02]])), grof ? 5 : 8);
  if (grof) { if (vorm === 'rok') b.romp([[1.4, 0.1, 0.06, -0.08], [1.74, 0.14, 0.14, -0.02]], 5); if (vorm === 'pet') b.blok(-0.14, 1.04, -0.28, 0.14, 1.42, -0.1); return b.bouw(); }
  const oog = 1.5 + 0.135 * k, voor = 0.123 * k; for (const s of [-1, 1]) b.verf(ZWART, L).blok(s * 0.038 * k - 0.008, oog - 0.011, voor - 0.012, s * 0.038 * k + 0.008, oog + 0.011, voor - 0.003, 'ao');
  b.verf(HUID, L).drie([-0.016, oog - 0.05 * k, voor], [0.016, oog - 0.05 * k, voor], [0, oog - 0.045 * k, voor + 0.028]).drie([-0.012, oog - 0.05 * k, voor], [0, oog - 0.045 * k, voor + 0.028], [0, oog - 0.004, voor - 0.004]).drie([0, oog - 0.045 * k, voor + 0.028], [0.012, oog - 0.05 * k, voor], [0, oog - 0.004, voor - 0.004]);
  if (haar) {
    b.verf(HAAR, L);
    if (vorm === 'rok') b.romp([[1.33, 0.07, 0.036, -0.09], [1.42, 0.112, 0.062, -0.078], [1.55, 0.124, 0.086, -0.052], [1.66, 0.124, 0.124, -0.014], [1.74, 0.106, 0.116, -0.006], [1.795, 0.03, 0.03]], 9);
    else if (vorm === 'jas') b.romp([[1.5, 0.074, 0.05, -0.076], [1.58, 0.112, 0.082, -0.042], [1.66, 0.12, 0.124, -0.012], [1.735, 0.106, 0.118, -0.006], [1.795, 0.03, 0.03]], 9).romp([[1.6, 0.02, 0.02, -0.14], [1.645, 0.05, 0.05, -0.145], [1.69, 0.02, 0.02, -0.14]], 6); // met een knot
    else b.romp(hoofd([[1.575, 0.098, 0.07, -0.044], [1.66, 0.116, 0.122, -0.014], [1.735, 0.108, 0.12, 0], [1.79, 0.062, 0.074, 0.006], [1.806, 0.01, 0.01]]), 9);
    if (vorm === 'rok') b.verf(SJAAL, L).romp([[1.722, 0.108, 0.112, -0.01], [1.745, 0.15, 0.146, -0.018, 0.012], [1.785, 0.14, 0.134, -0.02, 0.018], [1.812, 0.02, 0.02, -0.02, 0.02]], 10);
    if (vorm === 'pet') b.verf(SJAAL, L).romp([[1.695, 0.116, 0.124, -0.004], [1.75, 0.12, 0.134, 0.004], [1.8, 0.07, 0.08, 0.006], [1.812, 0.01, 0.01]], 9).blok(-0.07, 1.704, 0.1, 0.07, 1.718, 0.205);
  }
  if (vorm === 'jas' || vorm === 'rok') { b.verf(SJAAL, L).romp([[1.41, 0.112, 0.1, 0.012], [1.455, 0.112, 0.104, 0.014], [1.505, 0.078, 0.082, 0.008]], 8).blok(0.01, 1.1, 0.12, 0.078, 1.44, 0.15, 'a'); if (vorm === 'jas') b.verf(ZWART, L).romp([[1.0, 0.166, 0.13], [1.045, 0.164, 0.128]], 10); }
  if (vorm === 'jack') b.verf(HEMD, L).vlak([-0.03, 0.81, 0.132], [0.03, 0.81, 0.132], [0.04, 1.27, 0.146], [-0.04, 1.27, 0.146]).vlak([-0.04, 1.27, 0.146], [0.04, 1.27, 0.146], [0.046, 1.385, 0.13], [-0.046, 1.385, 0.13]).vlak([-0.046, 1.385, 0.13], [0.046, 1.385, 0.13], [0.04, 1.455, 0.092], [-0.04, 1.455, 0.092]);
  if (vorm === 'pet') { b.verf(TAS, L).romp([[1.02, 0.12, 0.05, -0.19], [1.08, 0.135, 0.075, -0.195], [1.34, 0.13, 0.072, -0.185], [1.43, 0.08, 0.03, -0.16]], 7); for (const s of [-1, 1]) b.vlak([s * 0.12 - 0.02, 1.08, 0.142], [s * 0.12 + 0.02, 1.08, 0.142], [s * 0.1 + 0.02, 1.41, 0.108], [s * 0.1 - 0.02, 1.41, 0.108]); }
  if (vorm === 'kind') b.verf(JAS, L).romp([[1.4, 0.13, 0.08, -0.08], [1.47, 0.15, 0.1, -0.075], [1.54, 0.11, 0.05, -0.1]], 8);
  if (vorm === 'jas') b.verf(LEER, MAT.armR).blok(0.215, 0.5, -0.12, 0.29, 0.78, 0.13).staaf([0.252, 0.78, -0.07], [0.252, 0.88, 0], 0.008, 3).staaf([0.252, 0.78, 0.07], [0.252, 0.88, 0], 0.008, 3);
  extra?.(b); return b.bouw();
}

/** Wat de shader nodig heeft: `beweeg` zet de pas, de armzwaai en de houding, `kleedAan` kiest de kleuren. */
export const mensGlsl = /* glsl */ `
void draai(inout vec3 p, inout vec3 n, float h, float a){ float c=cos(a), s=sin(a), y=p.y-h; p.yz=vec2(h+y*c+p.z*s,p.z*c-y*s); n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s); }
void beweeg(inout vec3 p, inout vec3 n, float m, vec4 plek, inout float maat, float tijd){
  float st=floor(maat*.5); maat-=st*2.; if(m<29.5||m>37.5) return; // ook een bril of zender heeft de gewone maat nodig
  if(m>36.5){ float w=tijd*(maat>1.5?17.:34.)+fract(maat*791.7)*6.28, a=plek.w>18.?.22:.12+.85*sin(w), x=abs(p.x); p.y+=x*sin(a)+max(x-.17,0.)*(plek.w>18.?-.12:.45*sin(w-1.1)); p.x*=cos(a); return; } // vleugels: klappen of zweven
  if(m>34.5){ if(p.y<.28) draai(p,n,.28,sin(dot(plek.xz,vec2(sin(plek.w),cos(plek.w)))*7./maat+(m>35.5?3.1416:0.))*.55); return; } // hondenpoten
  float z=st<.5?1.:0., f=dot(plek.xz,vec2(sin(plek.w),cos(plek.w)))*4.5/maat; // de pas volgt de afgelegde weg, zo schuiven voeten niet
  float rust=sin(tijd*1.3+plek.x*7.); p.y+=z*.02*abs(cos(f));
  if(m<31.5){ float k=m>30.5?3.1416:0., g=sin(f+k)*.46*z, b=max(0.,cos(f+k))*.8*z; if(st>1.5){ g=1.42; b=1.46; } if(p.y<.471) draai(p,n,.47,-b); draai(p,n,.88,g); }
  else if(m<33.5){ float k=m>32.5?0.:3.1416, g=sin(f+k)*.42*z+(1.-z)*rust*.03+(st>1.5?.5:0.); if(p.y<1.131) draai(p,n,1.13,.28+.18*z+(st>1.5?.75:0.)); draai(p,n,1.4,g); }
  else if(st>.5) p.x+=rust*.012*max(p.y-.9,0.);
  if(st>1.5) p.y-=.40; }
vec3 kleedAan(vec3 c, float m, float maat, vec3 jas){ if(c.r+c.g+c.b>2.99) return jas; if(m<29.5) return c;
  float a=fract(maat*791.7), b=fract(maat*1373.3), d=fract(maat*2957.1); vec3 u=c*255.;
  if(c.r>.99&&c.g<.01&&c.b>.99) u=a<.38?vec3(66.,86.,122.):a<.6?vec3(48.,50.,60.):a<.76?vec3(98.,72.,56.):a<.9?vec3(92.,92.,70.):vec3(172.,152.,122.);
  else if(c.r<.01&&c.g>.99&&c.b>.99) u=b<.26?vec3(58.,42.,34.):b<.46?vec3(108.,72.,44.):b<.62?vec3(204.,162.,102.):b<.74?vec3(168.,86.,46.):b<.88?vec3(196.,192.,186.):vec3(36.,32.,34.);
  else if(c.r>.99&&c.g>.99&&c.b<.01) u=d<.34?vec3(238.,196.,168.):d<.62?vec3(226.,176.,144.):d<.78?vec3(190.,136.,102.):d<.92?vec3(132.,90.,66.):vec3(244.,208.,186.);
  else if(c.r<.01&&c.g<.01&&c.b>.99) u=a<.3?vec3(156.,44.,48.):a<.55?vec3(208.,170.,100.):a<.78?vec3(78.,98.,122.):vec3(218.,208.,190.);
  return u/255.; }
`;
