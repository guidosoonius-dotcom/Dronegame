// Het land buiten de kaart van 1450: waar de Hollandse IJssel loopt, welke kleur de bomen in oktober hebben en waar de wind vandaan komt. Elk tijdperk heeft hier zijn eigen versie van; rand.ts, rook.ts en shaders/omgeving.ts gebruiken hem.
/** Van groen naar geel: de bomen langs de sloten. */
export const BLAD = 'C(88.,98.,48.),C(168.,140.,58.)';
/** Waar de rook heen waait: de wind is zuidwest. */
export const WIND = 'vec3(.80,0.,-.60)';
/** Of een plek in de rivier ligt; dezelfde lijnen als in `rivier` hieronder. */
export function inRivier(x: number, y: number, rand = 0): boolean {
  const a = [x + 100, y + 690], b = [x - 600, y + 535], w = a[0] * -0.906 + a[1] * -0.423 > 0 ? Math.abs(a[0] * 0.423 - a[1] * 0.906) : Math.hypot(a[0], a[1]), o = b[0] * 0.9988 + b[1] * 0.05 > 0 ? Math.abs(b[0] * -0.05 + b[1] * 0.9988) : Math.hypot(b[0], b[1]); return Math.min(w, o) < 78 + rand;
}
/** Buiten de kaart loopt de Hollandse IJssel gewoon door: 1 in de rivier, 0 in het weiland. */
export const rivier = /* glsl */ `float rivier(vec2 e){ vec2 a=e-vec2(-100.,-690.), b=e-vec2(600.,-535.); float w=dot(a,vec2(-.906,-.423))>0.?abs(dot(a,vec2(.423,-.906))):length(a), o=dot(b,vec2(.9988,.05))>0.?abs(dot(b,vec2(-.05,.9988))):length(b); return smoothstep(69.,63.,min(w,o)+(wolk(e*.03)-.5)*22.); }`;
