// Het land buiten de kaart van 1670: waar de Hollandse IJssel en de Gouwe lopen, hoe groen de bomen eind mei zijn en waar de wind vandaan komt (oost, zodat alle rook en alle molens dezelfde kant op staan; eigen keuze).
export const BLAD = 'C(68.,104.,44.),C(106.,134.,56.)';
/** Waar de rook heen waait. */
export const WIND = 'vec3(-.96,0.,-.28)';
type P = readonly [oost: number, noord: number];
/** De rivier, de Gouwe en de vaart erachter, elk met een halve breedte. */
const WATER: [half: number, ruig: number, lijn: P[]][] = [
  [67, 20, [[1100, -470], [600, -531], [380, -549], [240, -575], [100, -624], [-60, -679], [-200, -734], [-420, -830], [-1000, -1120]]],
  [9, 3, [[-600, -95], [-640, -123], [-700, -166], [-790, -214], [-930, -262], [-1300, -330]]],
  [10, 3, [[-600, -192], [-640, -219], [-760, -300], [-1000, -470]]],
];
const af = (x: number, y: number, [ax, ay]: P, [bx, by]: P) => { const vx = bx - ax, vy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); return Math.hypot(x - ax - vx * t, y - ay - vy * t); };
/** Of een plek in het water ligt; dezelfde lijnen als in `rivier` hieronder. */
export const inRivier = (x: number, y: number, rand = 0): boolean => WATER.some(([half, ruig, l]) => l.some((q, i) => i > 0 && af(x, y, l[i - 1], q) < half + ruig / 2 + 2 + rand));

const f = (v: number) => v.toFixed(1), stukken = WATER.map(([half, ruig, l]) => l.slice(1).map((q, i) => `w=min(w,recht(e,vec2(${f(l[i][0])},${f(l[i][1])}),vec2(${f(q[0])},${f(q[1])}))-${f(half)}+b*${f(ruig)});`).join(' ')).join('\n  ');
/** 1 in het water, 0 in het weiland. */
export const rivier = /* glsl */ `float recht(vec2 p, vec2 a, vec2 b){ vec2 v=b-a, q=p-a; return length(q-v*clamp(dot(q,v)/dot(v,v),0.,1.)); }
float rivier(vec2 e){ float w=1e4, b=wolk(e*.03)-.5;
  ${stukken} return smoothstep(2.5,-2.5,w); }`;
