// Kleine lichtbronnen: lampjes, sterren, kerstballen en vuur. Een rondje is een vlakje dat altijd naar je toe gekeerd staat; de shader (src/beeld/shaders/model.ts) maakt er een bol of een vlam van.
import type { Bouwer, Kleur } from './bouwer';
import { MAT } from './bouwer';

type P = [number, number, number];

/** Een rondje dat altijd naar je toe gekeerd staat. De shader zet het op maat, dus het kost maar twee driehoeken. */
function rondje(b: Bouwer, [x, y, z]: P, blauw: number, mat: number) {
  const p: P = [x, y, z], n: P[] = [[0, 1, 0], [0, 1, 0], [0, 1, 0]], k = (u: number, w: number): Kleur => [u, w, blauw]; b.mat = mat; b.drie(p, p, p, n, [k(0, 0), k(255, 0), k(255, 255)]).drie(p, p, p, n, [k(0, 0), k(255, 255), k(0, 255)]);
}
/** Een lampje met een straal van `r` meter. */
export const lampje = (b: Bouwer, x: number, y: number, z: number, r = 0.05) => rondje(b, [x, y, z], Math.max(1, Math.min(255, Math.round(r * 500))), MAT.lampje);
/** Een spiegelende kerstbal: 0 rood, 1 goud, 2 zilver, 3 donkerrood. */
export const bal = (b: Bouwer, x: number, y: number, z: number, r: number, kleur: number) => rondje(b, [x, y, z], kleur * 64 + Math.min(63, Math.round(r * 200)), MAT.bal);

/** Een ster van licht, van alle kanten te zien. */
export function ster(b: Bouwer, [x, y, z]: P, r: number, kruis = false) {
  for (let q = 0; q < (kruis ? 2 : 1); q++) { const punt = (i: number): P => { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, s = i % 2 ? r * 0.42 : r; return [x + (q ? 0 : Math.cos(a) * s), y + Math.sin(a) * s, z + (q ? Math.cos(a) * s : 0)]; }, d = r * 0.16;
    b.verf([255, 214, 132], MAT.lamp); for (let i = 0; i < 10; i++) b.drie([x + (q ? d : 0), y, z + (q ? 0 : d)], punt(i), punt(i + 1)).drie([x - (q ? d : 0), y, z - (q ? 0 : d)], punt(i + 1), punt(i)); }
}

/** Een vlam die beweegt, `r` keer een meter hoog. */
export const vlam = (b: Bouwer, x: number, y: number, z: number, r = 1) => rondje(b, [x, y, z], Math.min(255, Math.round(r * 100)), MAT.vuur);
