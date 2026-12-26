// Het spoor door Waddinxveen: ballast, dwarsliggers en rails, de spoordijk met het viaduct over de Oude Dreef, het eilandperron, de bovenleiding en de overweg in de Kerkweg-West. Waar het loopt staat in spoorlijn.ts.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { tekst } from '../../stad/letters';
import { bijSpoorY, NAARNOORD, NAARZUID, opSpoor, OVERWEG_Y, spoorHoogte, VIADUCT, type Spoor } from './spoorlijn';
import { SPOOR, WEG } from './steen';

type P = [number, number, number];
type Hoek = [x: number, y: number, h: number];
const BETON: Kleur = [168, 162, 150], DONKERBETON: Kleur = [128, 122, 114], STAAL: Kleur = [150, 156, 158], GROEN: Kleur = [52, 78, 70], WIT: Kleur = [228, 228, 222], ROOD: Kleur = [186, 34, 30], ZWART: Kleur = [32, 33, 36], BLAUW: Kleur = [22, 44, 104], GEEL: Kleur = [230, 184, 40];
/** Zo ver ligt de bovenkant van de dijk onder de rails, zo breed is hij naast het spoor, en zoveel meter opzij per meter omlaag gaat het talud. */
const BED = 0.2, SCHOUDER = 2.35, TALUD = 1.55;
/** Waar de twee sporen liggen bij deze hoogte op de kaart: van west naar oost. */
export const sporenBij = (y: number): [number, number] => [opSpoor(NAARZUID, NAARZUID.x, bijSpoorY(NAARZUID, y)), opSpoor(NAARNOORD, NAARNOORD.x, bijSpoorY(NAARNOORD, y))];
/** De doorsnede van de dijk: teen en kruin aan de westkant, kruin en teen aan de oostkant, en de hoogte. */
export function dijkBij(y: number): [number, number, number, number, number] { const [w, o] = sporenBij(y), h = Math.max(0, spoorHoogte(y) - BED), a = Math.min(w, o) - SCHOUDER, b = Math.max(w, o) + SCHOUDER; return [a - h * TALUD, a, b, b + h * TALUD, h]; }

/** De dijk als grond, in dezelfde vorm als de hellingen bij de hefbrug: per stuk een talud, de kruin en nog een talud. */
export function spoordijk(): Hoek[][] {
  const uit: Hoek[][] = [], stukken: [number, number, number][] = [[-37, VIADUCT.van, 9], [VIADUCT.tot, -940, 16]];
  for (const [van, tot, stap] of stukken) { const n = Math.ceil((van - tot) / stap); for (let i = 0; i < n; i++) { const y0 = van + ((tot - van) * i) / n, y1 = van + ((tot - van) * (i + 1)) / n, p = dijkBij(y0), q = dijkBij(y1), H = (d: number[], y: number, k: number): Hoek => [d[k], y, k === 0 || k === 3 ? -0.03 : d[4]]; for (let k = 0; k < 3; k++) uit.push([H(p, y0, k), H(q, y1, k), H(q, y1, k + 1), H(p, y0, k + 1)]); } }
  return uit;
}
/** Hoe hoog de spoordijk op deze plek is, voor wat eroverheen vliegt. */
export function opDijk(x: number, y: number): number { if (y > -37 || (y < VIADUCT.van && y > VIADUCT.tot)) return 0; const [a, b, c, d, h] = dijkBij(y); return x <= a || x >= d ? 0 : x < b ? (h * (x - a)) / (b - a) : x > c ? (h * (d - x)) / (d - c) : h; }

/** Een punt naast het spoor: `o` meter naar het oosten en `h` meter boven de rails. */
function naast(l: Spoor, s: number, o: number, h: number): P { const a = Math.max(0, Math.min(l.lang - 1, s)), x = opSpoor(l, l.x, a), y = opSpoor(l, l.y, a), dx = opSpoor(l, l.x, a + 1) - x, dy = opSpoor(l, l.y, a + 1) - y, r = Math.hypot(dx, dy) || 1, k = Math.sign(dy); return [x + (Math.abs(dy) / r) * o, h + opSpoor(l, l.h, a), -(y - ((dx * k) / r) * o)]; }

/** Ballast met dwarsliggers als een platte strook (de shader tekent ze) en daarop de twee rails. */
function baan(b: Bouwer, l: Spoor, van: number, tot: number, laag: number) {
  const n = Math.max(1, Math.round((tot - van) / 8)); b.zet(); const was = b.zweeft; b.zweeft = true;
  for (let i = 0; i < n; i++) {
    const s0 = van + ((tot - van) * i) / n, s1 = van + ((tot - van) * (i + 1)) / n, p = (s: number, o: number, h: number) => naast(l, s, o, h), a = p(s0, -1.7, -0.172 - laag), c = p(s1, 1.7, -0.172 - laag), schuin = Math.round(127.5 + (255 * (c[0] - 3.4 - a[0])) / (c[2] - a[2] || 1)), W: Kleur = [0, schuin, 0], O: Kleur = [255, schuin, 0];
    b.verf(W, SPOOR).drie(a, p(s0, 1.7, -0.172 - laag), c, [[0, 1, 0], [0, 1, 0], [0, 1, 0]], [W, O, O]).drie(a, c, p(s1, -1.7, -0.172 - laag), [[0, 1, 0], [0, 1, 0], [0, 1, 0]], [W, O, W]);
    for (const m of [-0.7525, 0.7525]) { b.verf([198, 194, 188], MAT.glans).vlak(p(s0, m - 0.036, 0), p(s0, m + 0.036, 0), p(s1, m + 0.036, 0), p(s1, m - 0.036, 0)); b.verf([104, 76, 58]); for (const k of [-0.036, 0.036]) b.vlak(p(s0, m + k, -0.17), p(s1, m + k, -0.17), p(s1, m + k, 0), p(s0, m + k, 0)); }
  }
  b.zweeft = was;
}

/** Een mast met zijn arm boven het spoor. `kant`: 1 aan de oostkant, -1 aan de westkant. */
function mast(k: Bouwer, los: Bouwer, l: Spoor, y: number, kant: number, nr: number) {
  const s = bijSpoorY(l, y), o = kant * 2.95, [x, h, z] = naast(l, s, o, 0), onder = Math.max(-0.05, h - 1.2); k.zet(x, 0, z, 0).verf(STAAL, MAT.glans).blok(-0.12, onder, -0.12, 0.12, h + 7.3, 0.12, 'o').verf(BETON, MAT.steen).blok(-0.3, onder, -0.3, 0.3, h - 0.12, 0.3, 'o'); k.zet();
  const p = (q: number, hh: number) => naast(l, s, q, hh); los.zet().verf(STAAL, MAT.glans).staaf(p(o, 7.0), p(0, 6.85), 0.035, 4).staaf(p(o, 5.7), p(kant * 0.4, 6.8), 0.03, 4).staaf(p(kant * 1.3, 5.75), p(-kant * 0.18, 5.46), 0.018, 3); los.verf([112, 66, 50], MAT.glans); for (const [q, hh] of [[0.93, 6.99], [0.92, 5.82]] as const) los.staaf(p(o * q, hh), p(o * q - kant * 0.26, hh + (hh > 6.5 ? -0.01 : 0.12)), 0.06, 6);
  los.zet(x, h, z, 0).verf(WIT).blok(-0.13, 2.0, -0.13, 0.13, 2.28, 0.13, 'bo'); los.zet(); void nr;
}
/** De rijdraad en de draagkabel erboven, die tussen twee masten doorhangt. */
function draden(b: Bouwer, l: Spoor, y0: number, y1: number, dichtbij: boolean) {
  const a = bijSpoorY(l, y0), c = bijSpoorY(l, y1), n = 6, p = (t: number, h: number) => naast(l, a + (c - a) * t, 0, h), kabel = (t: number) => 6.85 - 3.4 * t * (1 - t); b.zet().verf([44, 44, 46]); for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; b.staaf(p(t, kabel(t)), p(u, kabel(u)), 0.013, 3); if (i % 2 === 0) b.staaf(p(t, 5.45), p(t + 2 / n, 5.45), 0.014, 3); if (dichtbij && i) b.staaf(p(t, 5.45), p(t, kabel(t)), 0.007, 3); }
}

/** Het viaduct over de Oude Dreef: twee stalen liggers met dwarsribben, op betonnen landhoofden die de dijk tegenhouden. */
function viaduct(k: Bouwer, los: Bouwer) {
  const { van, tot, onder } = VIADUCT, x = (y: number) => sporenBij(y)[0], [x0, x1] = [x(van), x(tot)], P2 = (y: number, o: number, h: number): P => [x(y) + o, h, -y], half = 2.75, boven = spoorHoogte(tot) + 0.62; k.zet(); los.zet();
  for (const [y, naar] of [[van, 1], [tot, -1]] as const) { // het landhoofd, met vleugels die het talud volgen
    const [a, b, c, d, h] = dijkBij(y), dik = naar * 0.7, rand: [number, number][] = [[a - 0.3, 0], [b - 0.15, h + 0.12], [b - 0.15, h + 0.55], [c + 0.15, h + 0.55], [c + 0.15, h + 0.12], [d + 0.3, 0]], q = ([u, v]: [number, number], z: number): P => [u, v, -(y + z)], S: Kleur = [160, 154, 142];
    k.verf(S, MAT.pleister); for (let i = 1; i < rand.length - 1; i++) k.vlak(q(rand[0], 0), q(rand[i], 0), q(rand[i + 1], 0)); k.verf(BETON, MAT.steen); for (let i = 0; i < rand.length - 1; i++) k.vlak(q(rand[i], 0), q(rand[i + 1], 0), q(rand[i + 1], dik), q(rand[i], dik));
    los.verf(DONKERBETON, MAT.pleister); for (const u of [a + 1.9, x(y) - 1.9, x(y) + 1.9, d - 1.9]) los.vlak([u - 0.02, 0, -(y - naar * 0.012)], [u + 0.02, 0, -(y - naar * 0.012)], [u + 0.02, Math.min(4.6, dijkOp(rand, u) - 0.1), -(y - naar * 0.012)], [u - 0.02, Math.min(4.6, dijkOp(rand, u) - 0.1), -(y - naar * 0.012)]);
    for (const s of [-1, 1]) los.verf(ZWART).blok(x(y) + s * 2.45 - 0.3, onder - 0.16, -y - 0.35, x(y) + s * 2.45 + 0.3, onder, -y + 0.35);
  }
  // het dek
  k.verf([74, 84, 82], MAT.glans).vlak(P2(van, -half, onder), P2(van, half, onder), P2(tot, half, onder), P2(tot, -half, onder)); los.verf([122, 112, 98]).vlak(P2(van, -half, 5.2), P2(tot, -half, 5.2), P2(tot, half, 5.2), P2(van, half, 5.2));
  for (const s of [-1, 1]) { const g = (y: number, o: number, h: number) => P2(y, s * (half + o), h), t = van + 0.5, u = tot - 0.5; k.verf(GROEN, MAT.glans).vlak(g(t, 0, onder - 0.12), g(u, 0, onder - 0.12), g(u, 0, boven), g(t, 0, boven)).vlak(g(t, 0.32, onder - 0.12), g(u, 0.32, onder - 0.12), g(u, 0, onder - 0.12), g(t, 0, onder - 0.12)).vlak(g(t, 0.32, boven), g(u, 0.32, boven), g(u, -0.2, boven), g(t, -0.2, boven)).vlak(g(t, 0.32, boven - 0.07), g(u, 0.32, boven - 0.07), g(u, 0.32, boven), g(t, 0.32, boven)).vlak(g(t, 0.32, onder - 0.12), g(u, 0.32, onder - 0.12), g(u, 0.32, onder - 0.05), g(t, 0.32, onder - 0.05));
    const m = 14; for (let i = 0; i <= m; i++) { const y = t + ((u - t) * i) / m; los.verf([44, 68, 61], MAT.glans).vlak(g(y, 0, onder), g(y, 0.28, onder), g(y, 0.28, boven - 0.07), g(y, 0, boven - 0.07)); }
    los.verf(GEEL); for (let i = 0; i < 26; i++) { const y = t + ((u - t) * (i + 0.5)) / 26, w = 0.38; los.verf(i % 2 ? GEEL : ZWART).vlak(g(y - w, 0.33, onder - 0.12), g(y + w, 0.33, onder - 0.12), g(y + w, 0.33, onder + 0.1), g(y - w, 0.33, onder + 0.1)); } // zo zien vrachtwagens hem op tijd
    k.verf(STAAL, MAT.glans); for (let i = 0; i <= 8; i++) { const y = t + ((u - t) * i) / 8; los.verf(STAAL, MAT.glans).staaf(g(y, 0.2, boven), g(y, 0.2, boven + 1.0), 0.028, 4); } for (const h of [0.5, 1.0]) los.staaf(g(t, 0.2, boven + h), g(u, 0.2, boven + h), 0.026, 4); }
  for (let i = 0; i <= 12; i++) { const y = van - 0.8 + ((tot - van + 1.6) * i) / 12; los.verf([62, 72, 70], MAT.glans).vlak(P2(y - 0.09, -half, onder - 0.02), P2(y + 0.09, -half, onder - 0.02), P2(y + 0.09, half, onder - 0.02), P2(y - 0.09, half, onder - 0.02)); for (const e of [-0.09, 0.09]) los.vlak(P2(y + e, -half, onder), P2(y + e, half, onder), P2(y + e, half, onder - 0.02), P2(y + e, -half, onder - 0.02)); }
  void x0; void x1;
}
const dijkOp = (r: [number, number][], u: number) => { let i = 0; while (i < r.length - 2 && r[i + 1][0] <= u) i++; const [a, b] = [r[i], r[i + 1]]; return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); };

/** Het eilandperron tussen de twee sporen, van zuid naar noord. Zo hoog als de vloer van de trein, met aan de noordkant een hellinkje naar het overpad. */
export const PERRON = { van: 73, tot: 249, hoog: 0.96, uit: 1.62, pad: 258.5 } as const;
export const perronBij = (y: number): [number, number] => { const [w, o] = sporenBij(y); return [w + PERRON.uit, o - PERRON.uit]; };
/** Zo hoog ligt het perron op deze plek; ernaast nul. */
export function opPerron(x: number, y: number): number { if (y < PERRON.van || y > PERRON.pad) return 0; const [a, b] = perronBij(y); return x < a || x > b ? 0 : y <= PERRON.tot ? PERRON.hoog : 0.2 + ((PERRON.hoog - 0.2) * (PERRON.pad - y)) / (PERRON.pad - PERRON.tot); }

function abri(k: Bouwer, los: Bouwer, y: number) { // een glazen wachthuisje met een bank erin
  const [a, b] = perronBij(y), x = (a + b) / 2, H = PERRON.hoog; k.zet(x, H, -y, 0); los.zet(x, H, -y, 0); k.verf([62, 68, 74], MAT.glans).blok(-1.05, 2.5, -3.2, 1.05, 2.62, 3.2); for (const s of [-1, 1]) for (const z of [-3, 0, 3]) k.blok(s * 0.86 - 0.04, 0, z - 0.04, s * 0.86 + 0.04, 2.5, z + 0.04, 'bo');
  k.verf([150, 168, 172], MAT.ruit); k.vlak([0, 0.12, -2.96], [0, 0.12, 2.96], [0, 2.44, 2.96], [0, 2.44, -2.96]); for (const z of [-3, 3]) k.vlak([-0.82, 0.12, z], [0.82, 0.12, z], [0.82, 2.44, z], [-0.82, 2.44, z]);
  los.verf([120, 84, 56]); for (const s of [-1, 1]) { los.blok(s * 0.36 - 0.2, 0.44, -2.3, s * 0.36 + 0.2, 0.5, 2.3); los.verf(STAAL, MAT.glans); for (const z of [-2, 0, 2]) los.blok(s * 0.36 - 0.03, 0, z - 0.03, s * 0.36 + 0.03, 0.44, z + 0.03, 'bo'); los.verf([120, 84, 56]); } los.verf([255, 240, 214], MAT.lamp).blok(-0.09, 2.47, -2.6, 0.09, 2.5, 2.6, 'b');
}
function bord(k: Bouwer, los: Bouwer, y: number) { // het naambord, aan beide kanten te lezen
  const [a, b] = perronBij(y), x = (a + b) / 2, H = PERRON.hoog; k.zet(x, H, -y, 0).verf(STAAL, MAT.glans); for (const z of [-1.75, 1.75]) k.blok(-0.045, 0, z - 0.045, 0.045, 2.75, z + 0.045, 'o'); k.verf(BLAUW, MAT.glans).blok(-0.05, 2.0, -1.9, 0.05, 2.72, 1.9); for (const s of [-1, 1]) { los.zet(x, H, -y, (s * Math.PI) / 2).verf([244, 244, 240]); tekst(los, 'WADDINXVEEN', 0, 2.23, 0.056, 0.27, 0.2, 0.15); } los.zet(); k.zet();
}
function perron(k: Bouwer, los: Bouwer) {
  const { van, tot, hoog: H, pad } = PERRON, n = 22, y = (i: number) => van + ((tot - van) * i) / n, vlak = (b: Bouwer, y0: number, y1: number, f: (p: [number, number]) => [number, number], h: number, h1 = h) => { const [a, c] = f(perronBij(y0)), [d, e] = f(perronBij(y1)); b.vlak([a, h, -y0], [c, h, -y0], [e, h1, -y1], [d, h1, -y1]); }; k.zet(); los.zet();
  for (let i = 0; i < n; i++) { const [y0, y1] = [y(i), y(i + 1)], [a, b] = perronBij(y0), [c, d] = perronBij(y1), t = 0.94 + 0.1 * ((i * 7) % 5) / 5; k.verf([150 * t, 143 * t, 134 * t], MAT.steen); vlak(k, y0, y1, p => p, H); k.verf(BETON, MAT.pleister).vlak([a, -0.05, -y0], [c, -0.05, -y1], [c, H, -y1], [a, H, -y0]).vlak([b, -0.05, -y0], [d, -0.05, -y1], [d, H, -y1], [b, H, -y0]);
    los.verf([206, 200, 188], MAT.steen); vlak(los, y0, y1, p => [p[0] + 0.02, p[0] + 0.5], H + 0.01); vlak(los, y0, y1, p => [p[1] - 0.5, p[1] - 0.02], H + 0.01); los.verf(WIT); vlak(los, y0, y1, p => [p[0] + 0.86, p[0] + 0.98], H + 0.012); vlak(los, y0, y1, p => [p[1] - 0.98, p[1] - 0.86], H + 0.012); }
  const [a, b] = perronBij(van); k.verf(BETON, MAT.pleister).vlak([a, -0.05, -van], [b, -0.05, -van], [b, H, -van], [a, H, -van]); los.verf(STAAL, MAT.glans); for (const h of [0.55, 1.1]) los.staaf([a + 0.1, H + h, -van - 0.1], [b - 0.1, H + h, -van - 0.1], 0.03, 4); for (let i = 0; i <= 4; i++) { const x = a + 0.1 + ((b - a - 0.2) * i) / 4; los.staaf([x, H, -van - 0.1], [x, H + 1.1, -van - 0.1], 0.03, 4); }
  k.verf([146, 138, 128], MAT.steen); vlak(k, tot, pad, p => p, H, 0.2); for (const s of [0, 1]) { const p = perronBij(tot)[s], q = perronBij(pad)[s]; k.verf(BETON, MAT.pleister).vlak([p, -0.05, -tot], [q, -0.05, -pad], [q, 0.2, -pad], [p, H, -tot]); los.verf(STAAL, MAT.glans).staaf([p, H + 1.0, -tot], [q, 1.2, -pad], 0.03, 4).staaf([p, H + 0.5, -tot], [q, 0.7, -pad], 0.022, 4); for (let i = 0; i <= 4; i++) { const t = i / 4, x = p + (q - p) * t, yy = tot + (pad - tot) * t, h = H + (0.2 - H) * t; los.staaf([x, h, -yy], [x, h + 1.0, -yy], 0.028, 4); } }
  // het overpad: betonplaten naast en tussen de rails, naar het Spoorpad en naar het Stationsplein
  const [w, o] = sporenBij(pad + 1.4); for (const x of [w, o]) for (const [p, q] of [[-2.6, -0.8], [-0.7, 0.7], [0.8, 2.6]]) los.verf(DONKERBETON, MAT.steen).vlak([x + p, 0.19, -pad], [x + q, 0.19, -pad], [x + q, 0.19, -pad - 2.8], [x + p, 0.19, -pad - 2.8]); k.verf([150, 143, 134], MAT.steen).vlak([w + 1.6, 0.2, -pad], [o - 1.6, 0.2, -pad], [o - 1.6, 0.2, -pad - 2.8], [w + 1.6, 0.2, -pad - 2.8]);
  for (const yy of [216, 160, 104]) abri(k, los, yy); for (const yy of [234, 188, 132, 84]) bord(k, los, yy);
  for (let i = 0; i < 8; i++) { const yy = 82 + i * 22.6, [p, q] = perronBij(yy), x = (p + q) / 2; k.zet(x, H, -yy, 0).verf([70, 76, 82], MAT.glans).staaf([0, 0, 0], [0, 4.5, 0], 0.055, 6); los.zet(x, H, -yy, 0).verf([70, 76, 82], MAT.glans); for (const s of [-1, 1]) los.blok(Math.min(0, s * 1.15), 4.42, -0.07, Math.max(0, s * 1.15), 4.5, 0.07); los.verf([255, 236, 204], MAT.lamp); for (const s of [-1, 1]) los.blok(s * 0.8 - 0.3, 4.395, -0.05, s * 0.8 + 0.3, 4.42, 0.05, 'bvarl'); } k.zet(); los.zet();
}

/** De overweg: het wegdek komt met een hellinkje op de hoogte van de rails. */
const OVER = { x: -470.6, half: 4.2, voet: 3.4, y0: 333.6, y1: 349.4 } as const;
export function opOverweg(x: number, y: number): number { if (y < OVER.y0 - 1 || y > OVER.y1 + 1) return 0; const d = Math.abs(x - OVER.x) - OVER.half; return d <= 0 ? 0.21 : d >= OVER.voet ? 0 : 0.21 * (1 - d / OVER.voet); }
/** De slagbomen: waar de mast staat, en naar welke kant de boom wijst (1 naar het noorden). Zo staan ze elk aan de rechterkant van de weg. */
export const BOMEN_OVERWEG: readonly { readonly x: number; readonly y: number; readonly kant: number }[] = [{ x: -479.4, y: 339.9, kant: 1 }, { x: -461.9, y: 344.3, kant: -1 }];
export const BOOMLENGTE = 4.7;
function overweg(k: Bouwer, los: Bouwer) {
  const { x, half, voet, y0, y1 } = OVER, n = 4; k.zet(); los.zet(); const q = (u: number, v: number): P => [x + u, opOverweg(x + u, OVERWEG_Y) + 0.012, -v]; for (let i = 0; i < n; i++) { const a = y0 + ((y1 - y0) * i) / n, b = y0 + ((y1 - y0) * (i + 1)) / n; k.verf([96, 94, 94], WEG); for (const [c, d] of [[-half - voet, -half], [-half, half], [half, half + voet]]) k.vlak(q(c, a), q(d, a), q(d, b), q(c, b)); }
  const l = NAARZUID, s = bijSpoorY(l, y1), e = bijSpoorY(l, y0), P = (t: number, o: number, h: number) => { const p = naast(l, t, o, 0); return [p[0], h, p[2]] as P; }; for (const [a, b, kl, m] of [[-1.6, -0.86, [132, 126, 118], MAT.steen], [-0.66, 0.66, [138, 132, 124], MAT.steen], [0.86, 1.6, [132, 126, 118], MAT.steen], [-0.86, -0.79, ZWART, MAT.mat], [0.79, 0.86, ZWART, MAT.mat], [-0.72, -0.66, ZWART, MAT.mat], [0.66, 0.72, ZWART, MAT.mat], [-0.79, -0.72, [200, 196, 190], MAT.glans], [0.72, 0.79, [200, 196, 190], MAT.glans]] as [number, number, Kleur, number][]) los.verf(kl, m).vlak(P(s, a, 0.232), P(e, a, 0.232), P(e, b, 0.232), P(s, b, 0.232));
  for (const b of BOMEN_OVERWEG) { // de paal met het andreaskruis en twee lampen, met het draaipunt van de boom
    k.zet(b.x, 0, -b.y, 0).verf(WIT, MAT.glans).staaf([0, 0, 0], [0, 3.0, 0], 0.06, 6).verf([170, 172, 172], MAT.glans).blok(-0.28, 0, -0.28, 0.28, 1.15, 0.28, 'o'); const r = b.x < x ? -Math.PI / 2 : Math.PI / 2; los.zet(b.x, 0, -b.y, r); los.verf(ZWART, MAT.glans).blok(-0.42, 2.0, 0.05, 0.42, 2.36, 0.12); for (const e2 of [-1, 1]) { const c = Math.cos(0.5), z = Math.sin(0.5) * e2, L = 0.55, w = 0.075, V = (t: number, d: number): P => [t * c - d * z, 2.72 + t * z + d * c, 0.1]; for (let i = 0; i < 4; i++) { const t0 = -L + (i * L) / 2, t1 = t0 + L / 2; los.verf(i % 3 ? WIT : ROOD).vlak(V(t0, -w), V(t1, -w), V(t1, w), V(t0, w)); } } }
  k.zet(); los.zet();
}
/** Een slagboom van de overweg: rood en wit, langs +x vanaf het draaipunt. */
export function bouwOverwegBoom(k: Bouwer) { const n = 8; for (let i = 0; i < n; i++) k.verf(i % 2 ? WIT : ROOD, MAT.glans).blok((BOOMLENGTE * i) / n, -0.06, -0.035, (BOOMLENGTE * (i + 1)) / n, 0.06, 0.035, i === n - 1 ? 'l' : 'lr'); k.verf([70, 72, 76], MAT.glans).blok(-0.85, -0.12, -0.09, 0, 0.12, 0.09); }

/** Een open fietsenstalling met een licht dak: `x0..x1` en `y0..y1` op de kaart, met de palen in het midden of langs de rand. */
function stalling(k: Bouwer, los: Bouwer, x0: number, x1: number, y0: number, y1: number) {
  const n = Math.round((y1 - y0) / 5.4), m = (x0 + x1) / 2, half = (x1 - x0) / 2; k.zet(); los.zet(); for (const s of [-1, 1]) k.verf([196, 200, 200], MAT.glans).vlak([m, 2.52, -y0], [m + s * half, 2.84, -y0], [m + s * half, 2.84, -y1], [m, 2.52, -y1]); k.verf([88, 96, 100], MAT.glans); for (const s of [-1, 1]) k.vlak([m + s * half, 2.74, -y0], [m + s * half, 2.74, -y1], [m + s * half, 2.92, -y1], [m + s * half, 2.92, -y0]);
  for (let i = 0; i <= n; i++) { const y = y0 + 0.3 + ((y1 - y0 - 0.6) * i) / n; k.verf([88, 96, 100], MAT.glans).staaf([m, 0, -y], [m, 2.5, -y], 0.06, 6); los.verf([88, 96, 100], MAT.glans); for (const s of [-1, 1]) los.staaf([m, 1.9, -y], [m + s * half * 0.82, 2.7, -y], 0.035, 4); }
}
export const STALLINGEN: readonly (readonly [number, number, number, number])[] = [[-487.6, -482.8, 264, 304], [-462.6, -458.2, 272, 304], [-459.4, -454.6, 216, 239]];

export function spoor(k: Bouwer, los: Bouwer) {
  const laagste = bijSpoorY(NAARZUID, 900), eind = bijSpoorY(NAARZUID, -900); baan(los, NAARZUID, laagste, eind, 0); baan(los, NAARNOORD, bijSpoorY(NAARNOORD, -233), bijSpoorY(NAARNOORD, 329), 0.012); viaduct(k, los); perron(k, los); overweg(k, los); for (const s of STALLINGEN) stalling(k, los, ...s);
  const enkel = [844, 792, 742, 692, 642, 592, 544, 494, 444, 394, 356], dubbel = [322, 276, 226, 174, 122, 68, 18, -34, -84, -132, -178, -222], zuid = [-256, -276, -307, -350, -392, -430, -478, -530, -582, -634, -686, -738, -790, -842];
  enkel.forEach((y, i) => { mast(k, los, NAARZUID, y, i % 2 ? 1 : -1, i); if (i) draden(los, NAARZUID, enkel[i - 1], y, y < 520); }); dubbel.forEach((y, i) => { mast(k, los, NAARZUID, y, -1, i); mast(k, los, NAARNOORD, y, 1, i); draden(los, NAARZUID, i ? dubbel[i - 1] : 356, y, true); draden(los, NAARNOORD, i ? dubbel[i - 1] : 356, y, true); }); zuid.forEach((y, i) => { mast(k, los, NAARZUID, y, i % 2 ? 1 : -1, i); draden(los, NAARZUID, i ? zuid[i - 1] : -222, y, y > -540); });
  draden(los, NAARNOORD, -222, -256, true); k.zet(); los.zet();
}
