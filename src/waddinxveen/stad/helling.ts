// De hellingen rond de hefbrug: de oprit van de Kerkweg-Oost, die van de Brugweg, en de Henegouwerweg die ertussen omhoogkomt. Gemeten uit de hoogtekaart, en hier de enige grond die niet vlak is.
import hellingen from './data/hellingen.json';

type Hoek = [x: number, y: number, h: number];
const strook = (l: number[][], hoog: number[]): Hoek[][] => l.slice(1).flatMap((b, i) => hoog.slice(1).map((_, j) => [[l[i], j], [l[i], j + 1], [b, j + 1], [b, j]].map(([r, k]) => { const s = r as number[], n = k as number; return [s[n * 2], s[n * 2 + 1], s[s.length - 1] * hoog[n]] as Hoek; })));
/** Zo hoog ligt het wegdek van de brug boven de straat. */
export const HOOG = hellingen.hoog;
/** Alle vlakken: van de linkerkant naar de rechterkant, met de hoogte per hoek. */
export const HELLING: Hoek[][] = [...strook(hellingen.noordzuid, [0, 1, 1, 0]), ...strook(hellingen.oost.map(([a, b, c, d, h]) => [c, d, a, b, h]), [1, 1]), ...strook(hellingen.west, [1, 1])];

const RUIM = HELLING.map(v => [Math.min(...v.map(p => p[0])), Math.max(...v.map(p => p[0])), Math.min(...v.map(p => p[1])), Math.max(...v.map(p => p[1]))]);
const in3 = (a: Hoek, b: Hoek, c: Hoek, x: number, y: number) => { const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-6) return -1; const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; return u >= -0.001 && v >= -0.001 && u + v <= 1.001 ? a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]) : -1; };
/** Hoe hoog de grond op deze plek op de kaart ligt; buiten de hellingen nul. */
export function opHelling(x: number, y: number): number {
  let h = 0; HELLING.forEach(([a, b, c, d], i) => { const r = RUIM[i]; if (x < r[0] || x > r[1] || y < r[2] || y > r[3]) return; h = Math.max(h, in3(a, b, c, x, y), in3(a, c, d, x, y)); }); return h;
}
