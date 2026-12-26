// Waar het spoor door Waddinxveen loopt, en hoe hoog. Nagemeten op de luchtfoto: van het noorden komt één spoor, bij het station zijn het er twee met een perron ertussen, en naar het zuiden is het er weer één. Zuivere rekenkunde, los van three.js.
// Echt blijft het spoor vlak en zakt het land naar het zuiden weg. Hier is het land vlak: daarom klimt de spoordijk rustig omhoog tot hij over de Oude Dreef heen kan.

type P = readonly [x: number, y: number];
const NOORD: P[] = [[-512, 960], [-503.6, 860], [-496.4, 792], [-494.4, 771.7], [-490.2, 730], [-484.2, 670], [-480.2, 630], [-476.4, 590], [-473.1, 550], [-469.7, 490], [-468.5, 430], [-469.1, 390], [-470.2, 350], [-470.8, 331.3]];
const WEST: P[] = [[-471.6, 310], [-473.1, 270], [-474.6, 230], [-476.1, 190], [-477.6, 150], [-479.2, 110], [-480.6, 70], [-482.1, 30], [-483.6, -10], [-485.1, -50], [-486.7, -90], [-488.2, -130], [-489.7, -170], [-491.2, -210]];
const OOST: P[] = [[-470.2, 310], [-468, 270], [-466.8, 230], [-466.6, 210], [-466.8, 190], [-468.3, 150], [-469.8, 110], [-471.4, 70], [-472.9, 30], [-474.5, -10], [-476.4, -50], [-479.1, -90], [-482.3, -130], [-486.3, -170], [-490, -210]];
const ZUID: P[] = [[-492.2, -239], [-493.6, -283.1], [-494.3, -300.5], [-497.6, -390], [-500.6, -470], [-505.1, -590], [-508.2, -672.5], [-512.5, -790], [-516.5, -900], [-520.1, -1000]];

/** Zo hoog ligt de bovenkant van de rails op het viaduct, en tussen welke plekken de dijk omhoogklimt. */
export const TOP = 5.4, KLIM = [-36, -262] as const;
/** De bovenkant van de rails bij deze plek op de kaart. */
export function spoorHoogte(y: number) { const t = Math.min(1, Math.max(0, (y - KLIM[0]) / (KLIM[1] - KLIM[0]))); return 0.2 + (TOP - 0.2) * t * t * (3 - 2 * t); }
/** Het viaduct over de Oude Dreef: van de noordelijke tot de zuidelijke muur. Onder het dek blijft bijna vijf meter vrij. */
export const VIADUCT = { van: -281.4, tot: -301.6, x: -493.95, onder: 4.72 } as const;
/** De overweg in de Kerkweg-West. */
export const OVERWEG_Y = 341;

/** Een spoor om de twee meter een punt, in de rijrichting. */
export interface Spoor { x: Float32Array; y: Float32Array; h: Float32Array; n: number; stap: number; lang: number }
function maak(p: P[]): Spoor {
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const lang = s[s.length - 1], n = Math.round(lang / 2) + 1, stap = lang / (n - 1); let x = new Float32Array(n), y = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++) { const d = i * stap; while (j < p.length - 2 && s[j + 1] < d) j++; const t = (d - s[j]) / (s[j + 1] - s[j]); x[i] = p[j][0] + (p[j + 1][0] - p[j][0]) * t; y[i] = p[j][1] + (p[j + 1][1] - p[j][1]) * t; }
  for (let k = 0; k < 40; k++) { const u = x.slice(), v = y.slice(); for (let i = 1; i < n - 1; i++) { u[i] = (x[i - 1] + 2 * x[i] + x[i + 1]) / 4; v[i] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4; } x = u; y = v; } // wissels en bogen zonder knik
  return { x, y, h: Float32Array.from(y, spoorHoogte), n, stap, lang };
}
/** Naar het zuiden gaat het over het westelijke spoor, naar het noorden over het oostelijke: treinen rijden hier rechts. */
export const NAARZUID = maak([...NOORD, ...WEST, ...ZUID]), NAARNOORD = maak([...NOORD, ...OOST, ...ZUID].reverse());
export const opSpoor = (l: Spoor, r: Float32Array, s: number) => { const v = Math.min(l.n - 1.001, Math.max(0, s / l.stap)), i = Math.floor(v); return r[i] + (r[i + 1] - r[i]) * (v - i); };
/** Hoe ver je op een spoor bent bij deze hoogte op de kaart: sporen lopen hier alleen maar naar het zuiden of alleen maar naar het noorden. */
export function bijSpoorY(l: Spoor, y: number) { const af = l.y[0] > l.y[l.n - 1] ? -1 : 1; let a = 0, b = l.n - 1; while (b - a > 1) { const m = (a + b) >> 1; if ((l.y[m] - y) * af < 0) a = m; else b = m; } return (a + (y - l.y[a]) / (l.y[b] - l.y[a] || 1)) * l.stap; }
/** Hoe ver deze plek van het hart van het dichtstbijzijnde spoor ligt. */
export function totSpoor(x: number, y: number) { let m = 1e9; for (const l of [NAARZUID, NAARNOORD]) { const s = bijSpoorY(l, y); m = Math.min(m, Math.abs(opSpoor(l, l.x, s) - x)); } return m; }
