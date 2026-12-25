// De maker van het spel. Die duikt op elke route één keer op, altijd in hetzelfde pak: op een schaarlift, bij een landingsplaats voor drones, op een flamingo in de vaart, in een luchtballon, op een strandpost op het dak en in de glazen lift. Hier staat waar, wat eromheen staat, en hoe de maker op je drone let. Wat erbij verteld wordt staat in src/amstelveen/spel/vondsten.ts.
import type { Gloed } from '../../beeld/gloed';
import type { Groep } from '../../stad/aankleding';
import { Bouwer, MAT, type Kleur } from '../../stad/bouwer';
import { bouwDrone } from '../../stad/drone';
import { BIJ, KLIP, type Kijker, type Mens } from '../../stad/mens';
import { bol } from '../../stad/rond';
import { ballonBots } from './ballon';
import { PEIL } from './kpmg';
import { ATRIUM, verdieping, waar } from './ruimte';
import { WIE, type Volk } from './volk';

type P3 = [number, number, number];
interface Plek { x: number; y: number; h: number; w: number }
/** De bewegingen die alleen de maker heeft; ze staan achter de veertien van iedereen in het pak met mensen (tools/amstelveen/houdingen.py). */
export const DOET = { zeem: 14, drijf: 15, zender: 16, strand: 17, stijg: 18, groet: 19 } as const;
/** Van een richting op de kaart (graden, oost is nul) naar een draai zoals overal in three.js. */
const kijkt = (graden: number) => ((graden + 90) * Math.PI) / 180;
/** Hoe hoog het bordes van de schaarlift boven de oprit staat, en hoever de ballon stijgt als je aankomt. */
const BORDES = 6.7, SLAG = 1.8;
/** De strandpost staat op de zinken opbouw van het middelste dak; zo hoog zijn dat dak en de vloer van de post. */
const ZINK = 40.8, POST = 3.1, DEKVLOER = ZINK + POST;
/** Per route waar de voeten staan, in meters oost, noord en hoog. De zon staat laag in het westzuidwesten: wie daar ongeveer naartoe kijkt, heeft licht op het gezicht. */
export const PLEKKEN = {
  vinnen: { x: -88, y: 20.5, h: PEIL.oprit + BORDES, w: kijkt(-155) },
  laan: { x: 36.2, y: -116.6, h: 0.14, w: kijkt(-145) },
  tuinen: { x: 124.5, y: 42.5, h: -1.1, w: kijkt(-146) },
  snelweg: { x: 4, y: 200, h: 11.4, w: kijkt(180) },
  kernen: { x: 3.6, y: 36.3, h: DEKVLOER + 0.13, w: kijkt(-84) },
  garage: { x: ATRIUM.lift.x, y: ATRIUM.lift.y, h: 0.12, w: kijkt(90) },
} satisfies Record<string, Plek>;
export type Plaats = keyof typeof PLEKKEN;
const PAD = { x: 32.6, y: -116.8 }, WINDZAK = { x: 38.2, y: -114.6 }, DEK = { x: 3.6, y: 36.3, w: kijkt(-104) };

const { sin, cos, hypot, PI } = Math, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), kort = (a: number) => Math.atan2(sin(a), cos(a)), glad = (a: number, b: number, v: number) => { const t = klem((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Een plek ten opzichte van iemand: `dx` naar links, `dz` naar voren. */
const naast = (p: Plek, dx: number, hoger: number, dz: number): P3 => [p.x + cos(p.w) * dx + sin(p.w) * dz, p.h + hoger, -p.y - sin(p.w) * dx + cos(p.w) * dz];
/** Waar het gezicht is. Wie beweegt zet het elk beeld goed. */
export const GEZICHT = Object.fromEntries(Object.entries(PLEKKEN).map(([k, p]) => [k, k === 'kernen' ? naast(p, 0, 0.85, -0.46) : [p.x, p.h + (k === 'tuinen' ? 1.12 : 1.66), -p.y]])) as Record<Plaats, P3>;

const ORANJE: Kleur = [240, 134, 30], GRIJS: Kleur = [92, 98, 104], LICHT: Kleur = [208, 212, 214], ZWART: Kleur = [34, 36, 40], MARINE: Kleur = [28, 48, 104], WIT: Kleur = [240, 238, 230], ROZE: Kleur = [250, 132, 160], HOUT: Kleur = [176, 136, 92], GEEL: Kleur = [250, 200, 44];

/** Een schijf rechtop die naar voren (1) of naar achteren (-1) kijkt. */
function dop(b: Bouwer, x: number, y: number, z: number, r: number, kant: 1 | -1, n = 12) { for (let i = 0; i < n; i++) { const p = (i / n) * 2 * PI * kant, q = ((i + 1) / n) * 2 * PI * kant; b.drie([x, y, z], [x + cos(p) * r, y + sin(p) * r, z], [x + cos(q) * r, y + sin(q) * r, z]); } return b; }
/** Een platte ring die naar boven kijkt. */
function band(b: Bouwer, y: number, r0: number, r1: number, n = 28) { for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map(k => (k / n) * 2 * PI), P = (r: number, a: number): P3 => [cos(a) * r, y, sin(a) * r]; b.vlak(P(r0, p), P(r0, q), P(r1, q), P(r1, p)); } return b; }
/** Een gladde slang in het vlak recht vooruit: per punt hoogte, naar voren, halve breedte en halve dikte. */
function slang(b: Bouwer, l: [y: number, z: number, rx: number, ry?: number][], n = 12, x = 0) {
  const k = l.map(([y, z, rx, ry = rx], i): P3[] => { const a = l[Math.max(0, i - 1)], c = l[Math.min(l.length - 1, i + 1)], d = hypot(c[0] - a[0], c[1] - a[1]) || 1, ty = (c[0] - a[0]) / d, tz = (c[1] - a[1]) / d; return Array.from({ length: n }, (_, j) => { const h = (j / n) * 2 * PI; return [x + rx * cos(h), y + ry * sin(h) * tz, z - ry * sin(h) * ty]; }); });
  const N = k.map((r, i) => r.map((_, j): P3 => { const A = r[(j + 1) % n], B = r[(j + n - 1) % n], C = k[Math.min(k.length - 1, i + 1)][j], D = k[Math.max(0, i - 1)][j], u = A.map((v, c) => v - B[c]), v = C.map((w, c) => w - D[c]), q: P3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = hypot(...q); return m > 1e-9 ? [q[0] / m, q[1] / m, q[2] / m] : [0, 1, 0]; }));
  for (let i = 0; i < k.length - 1; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n; b.drie(k[i][j], k[i][e], k[i + 1][e], [N[i][j], N[i][e], N[i + 1][e]]).drie(k[i][j], k[i + 1][e], k[i + 1][j], [N[i][j], N[i + 1][e], N[i + 1][j]]); } return b;
}

/** De schaarlift: een onderstel op wielen, vijf paar scharen en een bordes met een reling. De maker staat op nul, 28 centimeter achter de voorste reling. */
function schaarlift(b: Bouwer, bots: Bouwer) {
  const F = BORDES, V = 0.3, A = -0.94, X = 1.3, n = 5, y0 = 0.95, stap = (F - 0.16 - y0) / n, L = 0.98;
  b.verf(ORANJE, MAT.glans).blok(-1.2, 0.36, A + 0.05, 1.2, 0.84, V - 0.05).verf(ZWART, MAT.glans).blok(-1.14, 0.2, A + 0.12, 1.14, 0.36, V - 0.12, 'b').verf(GRIJS, MAT.glans).blok(-1.05, 0.84, A + 0.12, 1.05, 0.95, V - 0.12, 'o').verf(ZWART).blok(-0.5, 0.46, V - 0.05, 0.42, 0.74, V - 0.035, 'a');
  for (const x of [-0.84, 0.84]) for (const k of [1, -1] as const) { const z = k > 0 ? V : A; b.verf(ZWART).staaf([x, 0.24, z - 0.2 * k], [x, 0.24, z], 0.24, 14); dop(b, x, 0.24, z, 0.24, k, 14); b.verf(LICHT, MAT.glans); dop(b, x, 0.24, z + 0.004 * k, 0.13, k, 10); }
  for (let i = 0; i < n; i++) for (const z of [A + 0.17, V - 0.17]) for (const r of [1, -1]) b.verf(r > 0 ? LICHT : [178, 184, 188], MAT.glans).staaf([-L * r, y0 + i * stap + 0.03, z + r * 0.03], [L * r, y0 + (i + 1) * stap - 0.03, z + r * 0.03], 0.055, 4);
  for (let i = 0; i <= n; i++) for (const x of [-L, L]) b.verf(GRIJS, MAT.glans).staaf([x, y0 + i * stap, A + 0.12], [x, y0 + i * stap, V - 0.12], 0.034, 4); b.verf([222, 226, 228], MAT.glans).staaf([-0.6, 1.1, -0.32], [0.42, y0 + stap * 1.72, -0.32], 0.06, 7);
  b.verf(GRIJS, MAT.glans).blok(-X, F - 0.16, A, X, F - 0.02, V, 'b').verf([126, 130, 130], MAT.steen).blok(-X, F - 0.02, A, X, F, V, 'o'); for (let i = 0; i < 16; i++) { const x = -X + (i / 16) * 2 * X, d = (2 * X) / 16; b.verf(i % 2 ? ZWART : GEEL); b.vlak([x, F - 0.14, V + 0.004], [x + d, F - 0.14, V + 0.004], [Math.min(X, x + d + 0.07), F - 0.035, V + 0.004], [Math.min(X, x + 0.07), F - 0.035, V + 0.004]); }
  const hoek: [number, number][] = [[-X + 0.02, A + 0.02], [X - 0.02, A + 0.02], [X - 0.02, V - 0.02], [-X + 0.02, V - 0.02]]; b.verf(ORANJE, MAT.glans); hoek.forEach(([x, z], i) => { const [p, q] = hoek[(i + 1) % 4]; b.staaf([x, F, z], [x, F + 1.05, z], 0.024, 5); for (const h of [0.55, 1.05]) b.staaf([x, F + h, z], [p, F + h, q], 0.022, 5); }); for (const x of [-0.62, 0.62]) for (const z of [A + 0.02, V - 0.02]) b.staaf([x, F, z], [x, F + 1.04, z], 0.02, 5);
  b.verf(ZWART, MAT.glans).blok(0.92, F + 0.78, A + 0.05, 1.18, F + 1.08, A + 0.2).verf([214, 44, 36], MAT.glans).ring(1.05, A + 0.125, 0.03, 0.03, F + 1.08, F + 1.11, 8).schijf(1.05, F + 1.11, A + 0.125, 0.03, 8).verf([255, 176, 60], MAT.lamp).ring(-X + 0.02, A + 0.02, 0.05, 0.04, F + 1.07, F + 1.17, 8).schijf(-X + 0.02, F + 1.17, A + 0.02, 0.04, 8); // de bediening en een zwaailicht
  b.verf([52, 118, 190], MAT.glans).ring(-0.72, -0.34, 0.115, 0.145, F, F + 0.27, 12, 0, true).verf([224, 236, 244]).schijf(-0.72, F + 0.25, -0.34, 0.14, 12); for (const [x, z, r] of [[-0.76, -0.3, 0.075], [-0.66, -0.37, 0.065], [-0.73, -0.42, 0.055], [-0.69, -0.27, 0.05]]) bol(b, x, F + 0.27, z, r, 8, 4); // een emmer sop
  bots.blok(-1.24, 0, A, 1.24, 0.95, V).blok(-1.05, 0.95, A + 0.1, 1.05, F - 0.16, V - 0.1).blok(-X - 0.05, F - 0.16, A - 0.05, X + 0.05, F + 1.05, V + 0.06, 'b');
}

/** Een ronde mat met een H, lampjes langs de rand, en ernaast een koffer en een windzak. */
function landingsplaats(b: Bouwer) {
  const D = MAT.dier; b.zet(PAD.x, 0, -PAD.y, PLEKKEN.laan.w); b.verf(ZWART).ring(0, 0, 1.25, 1.2, 0, 0.12, 28, 0, true).verf(WIT, D); band(b, 0.12, 1.04, 1.2); b.verf(MARINE, D); band(b, 0.12, 0.94, 1.04).schijf(0, 0.12, 0, 0.8, 28, 0).verf(ORANJE, D); band(b, 0.12, 0.8, 0.94).verf(WIT, D); // MAT.dier: de mat blijft schoon in de sneeuw
  for (const [x0, z0, x1, z1] of [[-0.33, -0.44, -0.17, 0.44], [0.17, -0.44, 0.33, 0.44], [-0.17, -0.08, 0.17, 0.08]]) b.vlak([x0, 0.124, z1], [x1, 0.124, z1], [x1, 0.124, z0], [x0, 0.124, z0]);
  for (let i = 0; i < 8; i++) { const [x, , z] = padlamp(i, false); b.verf([255, 214, 150], MAT.lamp).ring(x, z, 0.036, 0.024, 0.12, 0.16, 5).schijf(x, 0.16, z, 0.024, 5); }
  const P = PLEKKEN.laan; b.zet(P.x, 0, -P.y, P.w).verf([170, 168, 162], MAT.steen).blok(-1.15, 0, -0.8, 0.6, 0.14, 0.65, 'o').zet(P.x, 0.13, -P.y, P.w).verf(LICHT, MAT.glans).blok(-0.98, 0.02, -0.5, -0.42, 0.2, -0.1).verf(ZWART).blok(-0.95, 0.2, -0.47, -0.45, 0.203, -0.13, 'o').verf(LICHT, MAT.glans).vlak([-0.98, 0.2, -0.5], [-0.42, 0.2, -0.5], [-0.42, 0.56, -0.64], [-0.98, 0.56, -0.64]).verf(ZWART).vlak([-0.42, 0.2, -0.51], [-0.98, 0.2, -0.51], [-0.98, 0.56, -0.65], [-0.42, 0.56, -0.65]); // een open koffer
  b.zet(WINDZAK.x, 0, -WINDZAK.y, kijkt(84)).verf(WIT, MAT.glans).ring(0, 0, 0.035, 0.026, 0, 3.05, 7).verf(ZWART, MAT.glans).staaf([0, 3.0, 0], [0, 3.02, 0.2], 0.012, 4); const S = [[3.02, 0.2, 0.19], [3.0, 0.45, 0.175], [2.96, 0.7, 0.155], [2.9, 0.94, 0.135], [2.82, 1.17, 0.115], [2.72, 1.38, 0.095]] as [number, number, number][]; for (let i = 0; i < 5; i++) slang(b.verf(i % 2 ? WIT : ORANJE, MAT.doek), S.slice(i, i + 2), 10); b.zet();
}
/** De lampjes rond de mat; `wereld`: waar ze in de stad staan, anders ten opzichte van de mat. */
function padlamp(i: number, wereld = true): P3 { const a = (i / 8) * 2 * PI + 0.2, r = 1.12, x = cos(a) * r, z = sin(a) * r; return wereld ? naast({ ...PAD, h: 0, w: PLEKKEN.laan.w }, x, 0.16, z) : [x, 0.12, z]; }

/** Een reddingsboei rechtop, om de beurt rood en wit. */
function boei(b: Bouwer, x: number, y: number, z: number, R = 0.27, r = 0.062) {
  const n = 16, m = 6, P = (i: number, j: number): [P3, P3] => { const a = (i / n) * 2 * PI, c = (j / m) * 2 * PI, q = R + r * cos(c); return [[x + cos(a) * q, y + sin(a) * q, z + r * sin(c)], [cos(a) * cos(c), sin(a) * cos(c), sin(c)]]; };
  for (let i = 0; i < n; i++) { b.verf((i >> 1) % 2 ? [246, 244, 238] : [222, 52, 36], MAT.glans); for (let j = 0; j < m; j++) { const [p, q, s, t] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; b.drie(p[0], q[0], s[0], [p[1], q[1], s[1]]).drie(p[0], s[0], t[0], [p[1], s[1], t[1]]); } } return b;
}

/** Een strandpost op het dak: een vlonder op hoge poten, met een ligstoel, een drankje, een palm, een terrasverwarmer en een reddingsboei. */
function strandpost(b: Bouwer, bots: Bouwer) {
  const X = 1.78, Z = 1.25, T = 0.13; bots.zet(DEK.x, DEKVLOER, -DEK.y, DEK.w).blok(-X, -POST, -Z, X, T, Z, 'o'); b.zet(DEK.x, DEKVLOER, -DEK.y, DEK.w).verf([150, 112, 74]); const voet = (x: number, z: number, u: number): P3 => [x * (1.6 + 0.22 * u), -0.1 - (POST - 0.1) * u, z * (1.08 + 0.2 * u)];
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.staaf(voet(x, z, 0), voet(x, z, 1), 0.075, 4); b.verf([132, 98, 64]); for (const z of [-1, 1]) b.staaf(voet(-1, z, 0.08), voet(1, z, 0.92), 0.04, 4).staaf(voet(1, z, 0.08), voet(-1, z, 0.92), 0.04, 4).staaf(voet(-1, z, 0.95), voet(1, z, 0.95), 0.045, 4); for (const x of [-1, 1]) b.staaf(voet(x, -1, 0.1), voet(x, 1, 0.6), 0.04, 4).staaf(voet(x, -1, 0.95), voet(x, 1, 0.95), 0.045, 4);
  b.verf([190, 152, 106]); for (const s of [-0.24, 0.24]) b.staaf([X + 0.75, -POST, s - 0.35], [X - 0.04, T + 0.92, s - 0.35], 0.032, 4); for (let i = 1; i < 11; i++) { const u = i / 13.2; b.staaf([X + 0.75 - 0.79 * u, -POST + (POST + T + 0.92) * u, -0.61], [X + 0.75 - 0.79 * u, -POST + (POST + T + 0.92) * u, -0.09], 0.022, 4); } // een ladder
  b.verf([58, 46, 36]).blok(-X + 0.01, 0, -Z + 0.01, X - 0.01, T - 0.02, Z - 0.01, 'ovalr'); for (let k = 0; k < 11; k++) { const z = -Z + (k * 2 * Z) / 11, f = 0.9 + 0.2 * ((k * 0.618) % 1); b.verf([168 * f, 128 * f, 90 * f]).blok(-X, 0, z, X, T, z + (2 * Z) / 11 - 0.012, k === 0 ? 'ov' : k === 10 ? 'oa' : 'ova'); }
  const A = X - 0.05, B = Z - 0.06; b.verf(WIT); for (const [x, z] of [[-A, B], [-A / 3, B], [A / 3, B], [A, B], [-A, 0], [-A, -B], [0, -B], [A, -B], [A, 0.2]]) b.staaf([x, T, z], [x, T + 0.95, z], 0.028, 4); for (const [p, q] of [[[-A, B], [A, B]], [[-A, -B], [-A, B]], [[-A, -B], [A, -B]], [[A, 0.2], [A, B]]]) { b.staaf([p[0], T + 0.95, p[1]], [q[0], T + 0.95, q[1]], 0.032, 4); for (const h of [0.34, 0.64]) b.staaf([p[0], T + h, p[1]], [q[0], T + h, q[1]], 0.009, 3); } boei(b, -A * 0.66, T + 0.52, B + 0.09);
  b.verf(WIT).staaf([A, T + 0.9, -B], [A, T + 2.9, -B], 0.024, 5); for (let i = 0; i < 6; i++) { const P = (k: number, h: number): P3 => [A - 0.03 - k * 0.15, T + h - 0.012 * k * k, -B + 0.07 * sin(k * 1.15)]; for (const [k, l, h] of [[[228, 58, 40], 2.55, 2.85], [[250, 204, 60], 2.25, 2.55]] as [Kleur, number, number][]) b.verf(k, MAT.doek).vlak(P(i + 1, l), P(i, l), P(i, h), P(i + 1, h)); } // de vlag van de strandwacht
  b.verf([72, 78, 86], MAT.steen).ring(-1.38, -0.86, 0.17, 0.23, T, T + 0.42, 12, 0, true).verf([70, 52, 38]).schijf(-1.38, T + 0.4, -0.86, 0.22, 12); for (let i = 0; i < 4; i++) b.verf(i % 2 ? [124, 92, 60] : [146, 110, 74]).ring(-1.38 + i * 0.02, -0.86, 0.062 - i * 0.004, 0.05 - i * 0.004, T + 0.4 + i * 0.27, T + 0.67 + i * 0.27, 7); // een palm in een pot
  for (let i = 0; i < 9; i++) { const a = i * 0.72, hang = 0.62 + 0.16 * ((i * 0.618) % 1), P = (u: number, s: number): P3 => { const r = u * 0.95, q = s * 0.11 * sin(PI * Math.min(1, u * 0.86 + 0.1)); return [-1.32 + cos(a) * r - sin(a) * q, T + 1.46 + 0.52 * u - hang * 1.5 * u * u - Math.abs(s) * 0.05, -0.86 + sin(a) * r + cos(a) * q]; }; for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const u = k / 4, v = (k + 1) / 4; b.verf(k % 2 === (s > 0 ? 1 : 0) ? [64, 118, 52] : [78, 136, 62], MAT.doek).vlak(P(u, 0), P(u, s), P(v, s), P(v, 0)); } }
  b.verf(GRIJS, MAT.glans).ring(1.42, -0.9, 0.24, 0.22, T, T + 0.08, 14).schijf(1.42, T + 0.08, -0.9, 0.22, 14).ring(1.42, -0.9, 0.09, 0.09, T + 0.08, T + 0.7, 10).ring(1.42, -0.9, 0.028, 0.028, T + 0.7, T + 1.86, 6).ring(1.42, -0.9, 0.08, 0.1, T + 1.8, T + 1.86, 10).verf([255, 120, 40], MAT.lamp).ring(1.42, -0.9, 0.1, 0.12, T + 1.86, T + 2.06, 12).verf(LICHT, MAT.glans).ring(1.42, -0.9, 0.46, 0.12, T + 2.06, T + 2.2, 16).ring(1.42, -0.9, 0.12, 0.46, T + 2.2, T + 2.055, 16);
  const S: [number, number][] = [[0.36, 0.42], [0.285, 0.29], [0.24, 0.14], [0.232, 0], [0.262, -0.13], [0.36, -0.26], [0.53, -0.39], [0.73, -0.51], [0.94, -0.625]], p = PLEKKEN.kernen; b.zet(p.x, p.h, -p.y, p.w); // het doek hangt precies onder de rug
  for (let s = 0; s < 7; s++) { b.verf(s % 2 ? WIT : MARINE, MAT.doek); for (let i = 0; i < S.length - 1; i++) { const [y0, z0] = S[i], [y1, z1] = S[i + 1], x0 = -0.28 + s * 0.08, x1 = x0 + 0.08; b.vlak([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]); } }
  b.verf(HOUT); for (const s of [-1, 1]) b.staaf([s * 0.33, 0.01, 0.5], [s * 0.33, 0.97, -0.64], 0.024, 4).staaf([s * 0.295, 0.01, -0.68], [s * 0.295, 0.38, 0.45], 0.024, 4).staaf([s * 0.36, 0.72, -0.34], [s * 0.33, 0.1, -0.6], 0.016, 4); for (const [y, z] of [[0.37, 0.43], [0.95, -0.63], [0.04, 0.47], [0.04, -0.66]]) b.staaf([-0.34, y, z], [0.34, y, z], 0.02, 4);
  b.verf(WIT, MAT.glans).ring(-0.78, 0.06, 0.16, 0.15, 0, 0.03, 12).ring(-0.78, 0.06, 0.02, 0.02, 0.03, 0.42, 6).ring(-0.78, 0.06, 0.24, 0.24, 0.42, 0.45, 16).schijf(-0.78, 0.45, 0.06, 0.24, 16).verf([255, 150, 40], MAT.glans).ring(-0.84, 0.1, 0.03, 0.045, 0.45, 0.6, 9, 0, true).schijf(-0.84, 0.6, 0.1, 0.045, 9).verf([236, 70, 90]).staaf([-0.835, 0.52, 0.1], [-0.8, 0.72, 0.08], 0.006, 4).verf(ROZE, MAT.doek).ring(-0.8, 0.08, 0.11, 0.005, 0.7, 0.755, 8).verf(ZWART, MAT.glans).blok(-0.74, 0.45, -0.1, -0.6, 0.462, 0.08); b.zet(); // een drankje met een parasolletje
}

/** Een opblaasflamingo om op te zitten. Nul is het water, en het zitvlak is op 34 centimeter. */
function flamingo() {
  const b = new Bouwer().verf(ROZE, MAT.glans); slang(b, [[0.1, -0.87, 0.02], [0.09, -0.81, 0.17, 0.13], [0.07, -0.64, 0.29, 0.22], [0.05, -0.4, 0.37, 0.28], [0.04, -0.1, 0.4, 0.3], [0.04, 0.2, 0.385, 0.295], [0.06, 0.44, 0.31, 0.25], [0.1, 0.6, 0.2, 0.18], [0.12, 0.69, 0.03]], 16);
  slang(b, [[0.14, 0.48, 0.17], [0.3, 0.6, 0.135], [0.46, 0.63, 0.115], [0.62, 0.58, 0.1], [0.76, 0.48, 0.092], [0.88, 0.39, 0.086], [0.99, 0.35, 0.082], [1.08, 0.375, 0.086], [1.135, 0.44, 0.096], [1.145, 0.53, 0.098], [1.12, 0.61, 0.074], [1.1, 0.645, 0.05]], 12); slang(b, [[0.2, -0.7, 0.15], [0.33, -0.86, 0.11], [0.43, -0.95, 0.055], [0.47, -0.985, 0.01]], 10);
  b.verf([255, 158, 180], MAT.glans); for (const s of [-1, 1]) b.romp(Array.from({ length: 7 }, (_, i): [number, number, number, number, number] => { const a = (i / 6 - 0.5) * PI; return [0.25 + sin(a) * 0.17, Math.max(0.003, cos(a) * 0.085), Math.max(0.003, cos(a) * 0.33), -0.34 - sin(a) * 0.07, s * (0.335 + sin(a) * 0.03)]; }), 12);
  slang(b.verf([250, 240, 226], MAT.glans), [[1.115, 0.622, 0.062], [1.085, 0.675, 0.05], [1.045, 0.715, 0.044]], 10); slang(b.verf(ZWART, MAT.glans), [[1.045, 0.715, 0.044], [0.99, 0.742, 0.036], [0.94, 0.742, 0.022], [0.915, 0.735, 0.004]], 10); for (const s of [-1, 1]) { b.verf(WIT, MAT.glans); bol(b, s * 0.083, 1.165, 0.55, 0.024, 8, 5); b.verf(ZWART, MAT.glans); bol(b, s * 0.097, 1.167, 0.556, 0.015, 7, 4); } return b.bouw();
}
/** Waar de lampjes van de flamingo hangen: een krans om zijn lijf en een slinger langs zijn hals. */
const KRANS = [...Array.from({ length: 9 }, (_, i): P3 => { const a = ((i + 0.5) / 9) * 2 * PI; return [cos(a) * 0.4, 0.17, -0.08 + sin(a) * 0.62]; }), [0.1, 0.42, 0.66], [-0.1, 0.62, 0.62], [0.1, 0.8, 0.5]] as P3[];
/** Wit, rood, groen, goud: de lampjes in de winter. */
const SLINGER = [[1, 0.72, 0.36], [1, 0.1, 0.07], [0.12, 0.8, 0.2], [1, 0.5, 0.08]] as const;

/** Waar de glazen lift is als er niemand kijkt: hij doet drie verdiepingen aan en wacht daar even. */
export const rondje = (t: number) => { const u = ((t % 30) + 30) % 30; return verdieping(0) * glad(4, 7.5, u) + ATRIUM.laag * glad(12, 15.5, u) - verdieping(1) * glad(20, 26, u); };
const HOOGSTE = verdieping(1);

const persoon = (p: Plek, klip: number, meer: Partial<Mens> = {}): Mens => ({ wie: WIE.maker, stof: null, maat: 1, x: p.x, h: p.h, z: -p.y, w: p.w, klip, klok: 0, klip2: DOET.groet, klok2: 0, mix: 0, trap: -1, lak: 0, bij: BIJ.niets, ...meer });
/** Wat de maker in de ene en in de andere stijl bij zich heeft: 's winters komt er een kerstmuts bij. */
const BIJ_ZICH: Record<Plaats, [goud: number, winter: number]> = { vinnen: [BIJ.trekker, BIJ.trekkermuts], laan: [BIJ.zender, BIJ.zendermuts], tuinen: [BIJ.niets, BIJ.muts], snelweg: [BIJ.niets, BIJ.muts], kernen: [BIJ.krant, BIJ.krantmuts], garage: [BIJ.niets, BIJ.muts] };

/** Alles van de maker wat beweegt. Zet eenmalig neer wat stilstaat; `stap` doet de rest, elk beeld. */
export class Maker {
  readonly mens: Record<Plaats, Mens>; readonly groepen: Groep[];
  /** Hoe hoog de vloer van de glazen lift is. */
  kooi = 0; private vaart = 0;
  /** De ballon: waar de mand hangt, waarheen hij gedraaid is, en hoe hard de brander staat. */
  readonly ballon = { ...PLEKKEN.snelweg, vlam: 0 }; private stijging = 0; private hef = 0;
  private readonly vlot = new Float32Array(4); private readonly toestel = new Float32Array(4); private draai = 0; private laatst = 0; private winter = false;
  private readonly groet = { laan: [0, 0], garage: [0, 0] }; // hoe lang het zwaaien nog duurt, en hoe lang het daarna stil blijft

  /** `los` is wat je ziet, `bots` waar je tegenaan vliegt. */
  constructor(los: Bouwer, bots: Bouwer, volk: Volk) {
    const P = PLEKKEN, v = P.vinnen, s = P.snelweg; los.zet(v.x, PEIL.oprit, -v.y, v.w); bots.zet(v.x, PEIL.oprit, -v.y, v.w); schaarlift(los, bots); landingsplaats(los); strandpost(los, bots); bots.zet(s.x, s.h, -s.y, s.w); ballonBots(bots, SLAG); los.zet(); bots.zet();
    this.mens = { vinnen: persoon(P.vinnen, DOET.zeem, { zweeft: true }), laan: persoon(P.laan, DOET.zender), tuinen: persoon(P.tuinen, DOET.drijf, { zweeft: true }), snelweg: persoon(P.snelweg, DOET.stijg, { zweeft: true }), kernen: persoon(P.kernen, DOET.strand), garage: persoon(P.garage, KLIP.kijk, { zweeft: true, binnen: true }) }; volk.mensen.push(...Object.values(this.mens));
    const een = () => Float32Array.of(1, 1, 1, 1); this.groepen = [{ vorm: flamingo(), plek: this.vlot, tint: een(), schim: null, ver: 240, zacht: 40, straal: 1.5 }, { vorm: bouwDrone(ORANJE), plek: this.toestel, tint: een(), ver: 90, zacht: 20 }]; this.stap(0, null);
  }

  /** In de winter hoort er een kerstmuts bij. */
  sfeer(winter: boolean) { this.winter = winter; for (const k in this.mens) this.mens[k as Plaats].bij = BIJ_ZICH[k as Plaats][winter ? 1 : 0]; }

  /** Zwaaien zodra de drone dichtbij komt, en daarna even niet. */
  private zwaai(k: 'laan' | 'garage', dt: number, d: number, ver: number) { const g = this.groet[k], m = this.mens[k]; if (g[1] > 0) g[1] -= dt; else if (g[0] <= 0 && d < ver) { g[0] = 4.6; m.klok2 = 0; } if (g[0] > 0 && (g[0] -= dt) <= 0) g[1] = 8; m.klok2 += dt; m.mix = klem(m.mix + (g[0] > 0.45 ? dt : -dt) * 2.4, 0, 1); }

  /** Zet alles op zijn plek voor dit tijdstip. `oog` is waar de drone hangt. */
  stap(tijd: number, oog: Kijker | null) {
    const dt = klem(tijd - this.laatst, 0, 0.1), { mens: M } = this; this.laatst = tijd; const ver = (m: Mens) => (oog ? hypot(oog.x - m.x, oog.y - m.h - 1.2, oog.z - m.z) : 1e3), naar = (m: Mens) => Math.atan2(oog!.x - m.x, oog!.z - m.z), stil = (m: Mens, k: Plaats, d: number, tot: number) => { const doel = d < tot ? naar(m) : PLEKKEN[k].w; m.w += kort(doel - m.w) * (1 - Math.exp(-dt * 3)); };
    { const m = M.vinnen, p = PLEKKEN.vinnen, d = ver(m), doel = d < 34 ? p.w + klem(kort(naar(m) - p.w), -0.5, 0.5) : p.w; m.klok += dt; m.w += kort(doel - m.w) * (1 - Math.exp(-dt * 2.5)); }
    { const m = M.laan, d = ver(m), p = this.toestel, a = tijd * 0.55; m.klok += dt; stil(m, 'laan', d, 40); this.zwaai('laan', dt, d, 17); p[0] = PAD.x + 0.42 * cos(a); p[1] = 1.18 + 0.2 * sin(tijd * 0.9) + 0.05 * sin(tijd * 2.3); p[2] = -PAD.y + 0.42 * sin(a); p[3] = m.w + PI + 0.35 * sin(tijd * 0.7); } // de neus van een toestel wijst naar -z
    { const m = M.tuinen, p = PLEKKEN.tuinen, d = ver(m), doel = d < 62 ? naar(m) - 0.6 : p.w + 0.5 * sin(tijd * 0.12), u = (m.klok / 9) % 1; m.klok += dt * (d < 30 && (u > 0.68 || u < 0.05) ? 3 : 1); this.draai += klem(klem(kort(doel - m.w) * 0.9, -0.55, 0.55) - this.draai, -0.7 * dt, 0.7 * dt); m.w += this.draai * dt; m.x = p.x + 0.45 * sin(tijd * 0.11); m.z = -p.y + 0.4 * sin(tijd * 0.083 + 1); m.h = p.h + 0.022 * sin(tijd * 1.25) + 0.012 * sin(tijd * 2.1 + 1); this.vlot.set([m.x, m.h, m.z, m.w]); GEZICHT.tuinen[0] = m.x; GEZICHT.tuinen[2] = m.z; }
    { const m = M.snelweg, b = this.ballon, p = PLEKKEN.snelweg, d = ver(m), dicht = d < 52, doel = d < 110 ? naar(m) : p.w + 0.6 * sin(tijd * 0.05); m.klok += dt; this.hef += klem(klem(((dicht ? SLAG : 0) - this.stijging) * 0.9, -0.3, 0.55) - this.hef, -0.35 * dt, 0.45 * dt); this.stijging = klem(this.stijging + this.hef * dt, 0, SLAG); b.w += klem(kort(doel - b.w) * 0.8, -0.4, 0.4) * dt; b.h = p.h + this.stijging;
      const brandt = this.winter || (dicht && this.hef > 0.08) || tijd % 11 < 1.5; b.vlam += ((brandt ? 1 : 0) - b.vlam) * (1 - Math.exp(-dt * (brandt ? 9 : 4))); m.h = b.h; m.w = b.w; GEZICHT.snelweg[1] = b.h + 1.66; } // de brander gaat aan zodra je aankomt, en dan stijgt hij
    { const m = M.kernen, d = ver(m), u = (m.klok / 11) % 1; m.klok += dt * (d < 36 && (u < 0.5 || u > 0.94) ? 3 : 1); }
    { const m = M.garage, d = ver(m), mee = oog && waar(oog.x, -oog.z, oog.y) === 2, doel = mee ? klem(oog.y - 1.65, 0, HOOGSTE) : rondje(tijd), wens = klem((doel - this.kooi) * 1.8, -2.4, 2.4); this.vaart += klem(wens - this.vaart, -3 * dt, 3 * dt); this.kooi = klem(this.kooi + this.vaart * dt, 0, HOOGSTE); m.klok += dt; stil(m, 'garage', d, 34); this.zwaai('garage', dt, d, 23); m.h = PLEKKEN.garage.h + this.kooi; GEZICHT.garage[1] = m.h + 1.66; }
  }

  /** Een zacht licht op het gezicht zodra je er dichtbij komt, van de kant van je toestel: x, hoogte, z en hoe sterk. */
  bijlicht(cam: Kijker, donker: number, uit: { set(x: number, y: number, z: number, w: number): unknown }) {
    let best = 26, bij: P3 | null = null; for (const k in GEZICHT) { const q = GEZICHT[k as Plaats], d = hypot(cam.x - q[0], cam.y - q[1], cam.z - q[2]); if (d < best) { best = d; bij = q; } } if (!bij) { uit.set(0, -99, 0, 0); return; }
    const l = 1.25 / Math.max(best, 1.25); uit.set(bij[0] + (cam.x - bij[0]) * l, bij[1] + (cam.y - bij[1]) * l + 0.25, bij[2] + (cam.z - bij[2]) * l, glad(26, 13, best) * (0.85 + 0.35 * donker));
  }

  /** Hoe hard je de brander van de ballon hoort, van 0 tot 1. */
  geruis(cam: Kijker) { const b = this.ballon; return b.vlam * 0.6 * Math.min(1, 12 / hypot(cam.x - b.x, cam.y - b.h - 3, cam.z + b.y)) ** 1.4; }

  /** De lampen: het zwaailicht, de lampjes om de landingsplaats en op het toestel, de brander, de verwarmer op het dak, en in de winter de kerstlampjes. */
  lichten(g: Gloed, cam: Kijker, donker: number, tijd: number) {
    const bij = (p: { x: number; y: number }, m: number) => hypot(cam.x - p.x, cam.z + p.y) < m, k = 0.35 + donker, lampje = (q: P3, i: number, maat = 0.045) => { const [r, gr, b] = SLINGER[i % 4], f = (2.2 + 1.2 * sin(tijd * 1.7 + i * 2.1)) * donker; g.zet(...q, maat, r * f, gr * f, b * f, 0.22); }, P = PLEKKEN;
    if (bij(P.vinnen, 160)) { const f = (tijd % 1.2) / 1.2 < 0.14 ? 1 : 0; if (f) g.zet(...naast(P.vinnen, -1.28, 1.13, -0.92), 0.5, 3 * k, 1.35 * k, 0.2 * k, 0.6); if (this.winter && bij(P.vinnen, 90)) for (let i = 0; i < 12; i++) lampje(naast(P.vinnen, -1.2 + (i * 2.4) / 11, 1.0 - 0.06 * (i % 2), 0.31), i); }
    if (bij(PAD, 90)) { const [x, h, z, w] = this.toestel; for (let i = 0; i < 8; i++) { const f = (0.25 + 1.6 * Math.max(0, cos(tijd * 3 - i * (PI / 4))) ** 6) * k; g.zet(...padlamp(i), 0.13, 1.9 * f, 1.25 * f, 0.6 * f, 0.4); } if (tijd % 0.9 < 0.5) for (const s of [-1, 1]) g.zet(x + cos(w) * s * 0.16, h + 0.02, z - sin(w) * s * 0.16, 0.06, s < 0 ? 0.2 * k : 2.4 * k, s < 0 ? 2.2 * k : 0.2 * k, 0.15 * k, 0.4); }
    if (this.winter && bij(P.tuinen, 80)) { const [x, h, z, w] = this.vlot, q = { x, y: -z, h, w }; KRANS.forEach((c, i) => lampje(naast(q, ...c), i, 0.04)); }
    { const b = this.ballon; if (b.vlam > 0.03) { const f = b.vlam * (0.9 + 0.1 * sin(tijd * 31) * sin(tijd * 17)) * (0.35 + 1.1 * donker); g.zet(b.x, b.h + 3.05, -b.y, 1.5, 2.6 * f, 1.25 * f, 0.42 * f, 0.55); } }
    if (bij(P.kernen, 120)) { const f = donker * (1 + 0.06 * sin(tijd * 9)); g.zet(...naast({ ...DEK, h: DEKVLOER }, 1.42, 2.09, -0.9), 0.75, 2.2 * f, 0.72 * f, 0.18 * f, 0.5); if (this.winter && bij(P.kernen, 70)) for (let i = 0; i < 12; i++) lampje(naast({ ...DEK, h: DEKVLOER }, -1.7 + (i * 3.4) / 11, 1.05 - 0.05 * (i % 2), 1.21), i); }
  }
}
