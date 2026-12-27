// De hal van het Gouweplein. Aan de noordkant loop je vanaf het plein zo naar binnen; aan de zuidkant sta je drieënhalve meter lager, op het parkeerterrein. Twee roltrappen brengen je van de ene hoogte naar de andere.
// Glas aan weerszijden, een metalen dak, en op het zuiden de portiek van lichte tegels met de ronde klok. Overal: x naar het oosten, z naar het zuiden, y omhoog; het plein is hoogte nul.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { opGevel, plak, type P } from '../../stad/gevelhulp';
import { tekst } from '../../stad/letters';
import { DIEP, HAL, ONDER } from './laagte';
import { KNIK, ROL, rolHoogte } from './roltrap';
import { schijf } from './rondje';
import { BLAUW } from './steen';

const { x0, x1 } = HAL, N = -HAL.noord, Z = -HAL.zuid, V = -HAL.vide, L = -DIEP, GOOT = 5, NOK = 6.4, M = (x0 + x1) / 2, KOLOM = 0.32, VAK = (Z - N - KOLOM) / 10, GANG = -ONDER.gang[3];
const WIT: Kleur = [224, 220, 210], CREME: Kleur = [232, 222, 194], STAAL: Kleur = [170, 176, 180], ALU: Kleur = [146, 154, 154], BAND: Kleur = [112, 117, 118], ZWART: Kleur = [24, 25, 28], STEEN: Kleur = [120, 80, 71], LICHT: Kleur = [255, 236, 204];
/** Glas waar je van buiten doorheen kijkt, en het verlichte glas van een leuning. Het blauw van de verf zegt de shader welk van de twee het is. */
const RUIT: Kleur = [0, 0, 212], LEUNING: Kleur = [0, 0, 216];
/** Van waar tot waar de twee trappen samen lopen, van west naar oost, en waar de vier glazen leuningen staan. */
const WEST = ROL.af - ROL.half - 0.32, OOST = ROL.op + ROL.half + 0.35, GLAS = [WEST + 0.16, ROL.af + ROL.half + 0.12, ROL.op - ROL.half - 0.12, OOST - 0.17];
/** De twee lange zijden: waar ze staan, naar welke kant je naar buiten kijkt, vanaf waar de grond ernaast laag ligt, en vanaf waar het er onderin glas is. */
const ZIJDEN = [{ x: x0, s: -1, laag: 233.6, open: GANG }, { x: x1, s: 1, laag: 216.9, open: V }] as const;
type Zijde = (typeof ZIJDEN)[number];

/** Een staand vlak in de lengte van de hal, met de goede kant naar buiten. */
const wand = (b: Bouwer, x: number, s: number, z0: number, z1: number, y0: number, y1: number) => (s > 0 ? b.vlak([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]) : b.vlak([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]));
/** Een blok dat van de buitenkant van een zijde `d` meter naar binnen steekt. */
const blok = (b: Bouwer, { x, s }: Zijde, d: number, y0: number, z0: number, y1: number, z1: number, zonder = '') => b.blok(Math.min(x, x - s * d), y0, z0, Math.max(x, x - s * d), y1, z1, zonder);
/** Plat op de grond, van boven gezien. */
const vloer = (b: Bouwer, a: number, c: number, z0: number, z1: number, y: number) => b.vlak([a, y, z1], [c, y, z1], [c, y, z0], [a, y, z0]);

function dak(k: Bouwer, los: Bouwer) {
  for (const s of [1, -1]) {
    const e = s > 0 ? x1 + 0.5 : x0 - 0.5, p: P[] = [[e, GOOT - 0.1, Z + 0.1], [e, GOOT - 0.1, N - 0.9], [M, NOK, N - 0.9], [M, NOK, Z + 0.1]];
    k.verf(s > 0 ? [164, 173, 180] : [122, 132, 140], MAT.glans).vlak(...(s > 0 ? p : [...p].reverse())).verf([206, 202, 192], MAT.pleister).vlak(...(s > 0 ? [...p].reverse() : p).map(([a, b, c]): P => [a, b - 0.14, c]));
    k.verf([96, 102, 108]).blok(Math.min(e, e - s * 0.14), GOOT - 0.3, N - 0.9, Math.max(e, e - s * 0.14), GOOT - 0.06, Z + 0.1); los.verf(s > 0 ? [138, 148, 156] : [100, 110, 118]); for (let z = N - 0.6; z < Z; z += 0.68) los.staaf([e, GOOT - 0.07, z], [M, NOK + 0.03, z], 0.018, 3);
  }
  k.verf([108, 116, 124]).staaf([M, NOK, N - 0.9], [M, NOK, Z + 0.1], 0.07, 5);
}

function zijden(k: Bouwer, los: Bouwer) {
  for (const zij of ZIJDEN) {
    const { x, s, laag, open } = zij; k.verf(WIT, MAT.pleister); blok(k, zij, 0.3, GOOT - 0.5, N, GOOT - 0.1, Z - 0.3); blok(k, zij, 0.3, -0.5, N, 0.12, Z - 0.3); for (let i = 0; i < 10; i++) blok(k, zij, KOLOM + 0.02, N + i * VAK + KOLOM / 2 < laag ? 0 : L, N + i * VAK, GOOT - 0.1, N + i * VAK + KOLOM, 'bo');
    k.verf([150, 148, 142], MAT.steen); blok(k, zij, 0.22, L, laag, L + 0.5, Z - 0.3, 'o'); k.verf(STEEN, MAT.baksteen); blok(k, zij, 0.2, L + 0.5, laag, -0.5, open, 'ob'); // waar binnen de vloer van het plein ligt is de onderkant dicht
    for (let i = 0; i < 10; i++) { const a = N + i * VAK + KOLOM, b = a + VAK - KOLOM; k.verf(ALU); for (let j = 1; j < 4; j++) { const z = a + ((b - a) * j) / 4; blok(k, zij, 0.12, 0.12, z - 0.03, GOOT - 0.5, z + 0.03, 'ob'); if (z > open) blok(k, zij, 0.12, L + 0.5, z - 0.03, -0.5, z + 0.03, 'ob'); }
      blok(k, zij, 0.1, 2.6, a, 2.66, b, 'va'); if (b > open) blok(k, zij, 0.1, -1.12, Math.max(a, open), -1.06, b, 'va'); los.verf(RUIT, MAT.plant); wand(los, x - s * 0.07, s, a, b, 0.12, GOOT - 0.5); if (b > open) wand(los, x - s * 0.07, s, Math.max(a, open), b, L + 0.5, -0.5);
      los.verf(LICHT, MAT.lamp).blok(x - s * 0.75 - 0.05, GOOT - 0.36, a + 0.5, x - s * 0.75 + 0.05, GOOT - 0.3, b - 0.5); }
  }
  for (let i = 0; i <= 10; i++) { const z = Math.min(N + i * VAK + KOLOM / 2, Z - 0.5); k.verf(WIT).staaf([x0 + 0.2, GOOT - 0.35, z], [M, NOK - 0.4, z], 0.07, 4).staaf([x1 - 0.2, GOOT - 0.35, z], [M, NOK - 0.4, z], 0.07, 4).staaf([x0 + 0.2, GOOT - 0.3, z], [x1 - 0.2, GOOT - 0.3, z], 0.035, 4); }
}

const kans = (i: number, j: number) => { const v = Math.sin(i * 91.7 + j * 47.3) * 43758.5453; return v - Math.floor(v); };
/** Bleke tegels met een donkere baan langs de wanden. */
function tegels(los: Bouwer, a: number, c: number, z0: number, z1: number, y: number, zaad: number) {
  const nx = Math.round((c - a) / 0.62), nz = Math.round((z1 - z0) / 0.62), dx = (c - a) / nx, dz = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = a + i * dx, z = z0 + j * dz, rand = x < x0 + 0.62 || x + dx > x1 - 0.62, t = 0.94 + 0.1 * kans(i + zaad, j); los.verf(rand ? [122 * t, 116 * t, 108 * t] : [204 * t, 198 * t, 184 * t]); vloer(los, x + 0.006, x + dx - 0.006, z + 0.006, z + dz - 0.006, y); }
}

function binnen(k: Bouwer, los: Bouwer) {
  tegels(los, x0 + 0.02, x1 - 0.02, N - 0.3, V, ROL.dik, 0); tegels(los, x0 + 0.02, WEST, GANG, 247.2, L + ROL.dik, 50); tegels(los, x0 + 0.02, x1 - 0.02, 247.2, Z + 0.3, L + ROL.dik, 90); k.verf([84, 82, 78], MAT.pleister); vloer(k, x0, WEST, GANG, V + 0.1, L + 0.005);
  // de rand van de verdieping, met een glazen leuning; eronder een donkere gang met lampjes, de lift en de deur naar de garage
  k.verf(CREME, MAT.pleister).blok(x0 + 0.3, -0.55, V - 0.3, WEST, 0.012, V + 0.02, 'a').verf(WIT, MAT.pleister).vlak([x0, -0.55, GANG], [WEST - 0.18, -0.55, GANG], [WEST - 0.18, -0.55, V], [x0, -0.55, V]); k.verf([98, 93, 88], MAT.pleister).vlak([x0, L, GANG], [WEST - 0.18, L, GANG], [WEST - 0.18, -0.55, GANG], [x0, -0.55, GANG]); k.verf(WIT, MAT.pleister); wand(k, WEST - 0.18, -1, GANG, V, L, -0.55); k.vlak([WEST - 0.18, L, V - 0.02], [x1, L, V - 0.02], [x1, 0, V - 0.02], [WEST - 0.18, 0, V - 0.02]);
  for (const x of [-371.4, -370.1, -368.8]) for (const z of [237.4, 239.2, 241]) los.verf(LICHT, MAT.lamp).schijf(x, -0.56, z, 0.13, 10); k.verf(WIT, MAT.pleister).ring(-369.9, 241.3, 0.27, 0.27, L, -0.55, 18, 0, true);
  k.verf([176, 182, 186], MAT.glans).blok(-371.9, L, GANG, -370.3, L + 2.35, GANG + 0.06, 'oa'); los.verf([128, 134, 140], MAT.glans).blok(-371.75, L + 0.02, GANG + 0.06, -371.11, L + 2.2, GANG + 0.08, 'oa').blok(-371.09, L + 0.02, GANG + 0.06, -370.45, L + 2.2, GANG + 0.08, 'oa').verf([255, 186, 90], MAT.lamp).blok(-370.2, L + 1.15, GANG + 0.01, -370.1, L + 1.3, GANG + 0.05, 'oa'); k.verf([70, 92, 104]).blok(-369.5, L, GANG, -368.5, L + 2.15, GANG + 0.05, 'oa');
  opGevel(los, [x0, -GANG], [x1, -GANG]); los.verf([32, 84, 160]).blok(3.36, 2.36 + L, 0.02, 3.84, 2.84 + L, 0.06, 'oa').verf([242, 242, 238], MAT.glans); tekst(los, 'P', 3.6, 2.45 + L, 0.07, 0.3, 0.3, 0.09); los.zet();
  k.verf(STAAL, MAT.glans).staaf([x0 + 0.32, 1.1, V], [WEST, 1.1, V], 0.035, 6); for (const x of [x0 + 0.5, -371.1, -369.6, -368.4, WEST - 0.12]) k.staaf([x, 0, V], [x, 1.1, V], 0.022, 5); los.verf(LEUNING, MAT.plant).vlak([x0 + 0.32, 0.06, V], [WEST, 0.06, V], [WEST, 1.06, V], [x0 + 0.32, 1.06, V]);
}

/** Langs de baan van de trappen: de plekken waar de vorm knikt, met hun hoogte. */
const BAAN = [V - 1.05, V, KNIK[0] - 0.4, KNIK[0] - 0.13, KNIK[0] + 0.13, KNIK[0] + 0.4, (KNIK[0] + KNIK[1]) / 2, KNIK[1] - 0.4, KNIK[1] - 0.13, KNIK[1] + 0.13, KNIK[1] + 0.4, ROL.voet, ROL.voet + 1.05].map((z): [number, number] => [z, rolHoogte(z)]);
/** Een schuin vlak langs de baan: van x `a` tot `c`, `op` boven de treden. */
const strook = (b: Bouwer, a: number, c: number, op: number) => { for (let i = 1; i < BAAN.length; i++) { const [z0, h0] = BAAN[i - 1], [z1, h1] = BAAN[i]; b.vlak([a, h1 + op, z1], [c, h1 + op, z1], [c, h0 + op, z0], [a, h0 + op, z0]); } };
/** Een staand vlak langs de baan, van `laag` tot `hoog` boven de treden en nooit onder de vloer. */
const flank = (b: Bouwer, x: number, s: number, laag: number, hoog: number) => { for (let i = 1; i < BAAN.length; i++) { const [z0, h0] = BAAN[i - 1], [z1, h1] = BAAN[i], o0 = Math.max(h0 + laag, L), o1 = Math.max(h1 + laag, L), p: P[] = [[x, o0, z0], [x, o1, z1], [x, h1 + hoog, z1], [x, h0 + hoog, z0]]; b.vlak(...(s < 0 ? p : [p[1], p[0], p[3], p[2]])); } };

function roltrappen(k: Bouwer, los: Bouwer) {
  k.verf(STAAL, MAT.glans); for (const [a, c] of [[WEST, ROL.af - ROL.half], [ROL.af + ROL.half, ROL.op - ROL.half], [ROL.op + ROL.half, OOST]]) strook(k, a, c, 0.06); flank(k, WEST, -1, -0.95, 0.06); flank(k, OOST, 1, -0.95, 0.06); k.verf([58, 62, 66]); for (const m of [ROL.af, ROL.op]) for (const s of [1, -1]) flank(k, m + s * ROL.half, -s, -0.26, 0.06);
  k.verf(WIT, MAT.pleister); for (const [x, s] of [[WEST + 0.02, -1], [OOST - 0.02, 1]] as const) for (let i = 2; i < BAAN.length; i++) { const [z0, h0] = BAAN[i - 1], [z1, h1] = BAAN[i], a = h0 - 0.95, b = h1 - 0.95; if (a <= L) break; const e = b < L ? z0 + ((z1 - z0) * (a - L)) / (a - b) : z1, p: P[] = [[x, L, z0], [x, L, e], [x, Math.max(b, L), e], [x, a, z0]]; k.vlak(...(s < 0 ? p : [p[1], p[0], p[3], p[2]])); }
  // de leuningen: groenig verlicht glas met een zwarte band erop, die aan de einden om de hoek gaat
  for (const x of GLAS) {
    los.verf(LEUNING, MAT.plant); flank(los, x, 1, 0.06, 0.94); los.verf([176, 255, 128], MAT.lamp); strook(los, x - 0.022, x + 0.022, 0.075); const lijn: P[] = BAAN.slice(1, -1).map(([z, h]) => [x, h + 0.98, z]), eind = (z: number, h: number, r: 1 | -1): P[] => [0, 1, 2, 3, 4].map((i): P => { const a = (i / 4) * Math.PI; return [x, h + 0.56 + Math.cos(a) * 0.42, z + r * Math.sin(a) * 0.42]; });
    const alles = [...eind(V - 0.6, ROL.dik, -1).reverse(), ...lijn, ...eind(ROL.voet + 0.6, L + ROL.dik, 1)]; k.verf(ZWART, MAT.glans); for (let i = 1; i < alles.length; i++) k.staaf(alles[i - 1], alles[i], 0.042, 5);
  }
  // de treden: het rood zegt waar op zijn tree een punt zit, het groen welke kant hij op rijdt; de shader schuift ze aan (roltrap.ts)
  los.verf(WIT, BLAUW); for (const [m, g] of [[ROL.op, 255], [ROL.af, 0]] as const) for (let i = -1; i <= Math.round((ROL.voet - ROL.boven) / ROL.stap); i++) {
    const z = ROL.boven + i * ROL.stap, h = (j: number) => rolHoogte(ROL.boven + (j + 0.5) * ROL.stap) - 0.01, a = m - ROL.half + 0.005, c = m + ROL.half - 0.005, e = z + ROL.stap, V0: Kleur = [0, g, 255], V1: Kleur = [255, g, 255], op: P = [0, 1, 0], voor: P = [0, 0, 1];
    los.drie([a, h(i), e], [c, h(i), e], [c, h(i), z], [op, op, op], [V1, V1, V0]).drie([a, h(i), e], [c, h(i), z], [a, h(i), z], [op, op, op], [V1, V0, V0]); los.drie([a, h(i + 1), e], [c, h(i + 1), e], [c, h(i), e], [voor, voor, voor], [V0, V0, V1]).drie([a, h(i + 1), e], [c, h(i), e], [a, h(i), e], [voor, voor, voor], [V0, V1, V1]);
  }
  for (const m of [ROL.op, ROL.af]) for (const [z0, z1, h, kam] of [[V - 1.05, V + 0.03, ROL.dik, V], [ROL.voet - 0.03, ROL.voet + 1.05, L + ROL.dik, ROL.voet - 0.03]]) { los.verf([140, 146, 150], MAT.glans); vloer(los, m - ROL.half, m + ROL.half, z0, z1, h + 0.012); los.verf([104, 110, 114]); for (let i = 1; i < 10; i++) vloer(los, m - ROL.half + i * 0.1 - 0.012, m - ROL.half + i * 0.1 + 0.012, z0 + 0.1, z1 - 0.1, h + 0.015); los.verf([214, 168, 44]); vloer(los, m - ROL.half, m + ROL.half, kam - 0.015, kam + 0.045, h + 0.018); }
}

/** De open noordkant, aan het plein. */
function noordkant(k: Bouwer, los: Bouwer) {
  const w = opGevel(k, [x1, -N], [x0, -N]); opGevel(los, [x1, -N], [x0, -N]); const c = w / 2; k.verf(WIT, MAT.pleister).blok(0, 3.95, -0.3, w, 4.55, 0.06); k.verf([172, 172, 164]); plak(k, [[0, 4.55], [w, 4.55], [w, GOOT - 0.15], [c, NOK - 0.12], [0, GOOT - 0.15]], -0.2, 0);
  for (const s of [-1, 1]) { const a = c + s * 3.4, b = c + s * (c - 0.3); k.verf(ALU).blok(a - 0.04, 0, -0.16, a + 0.04, 3.95, -0.04, 'ob').blok(Math.min(a, b), 2.6, -0.14, Math.max(a, b), 2.66, -0.05, 'lr'); los.verf(RUIT, MAT.plant).vlak([Math.min(a, b), 0.05, -0.1], [Math.max(a, b), 0.05, -0.1], [Math.max(a, b), 3.95, -0.1], [Math.min(a, b), 3.95, -0.1]); }
  los.verf([32, 84, 160]).blok(c - 0.75, 4, 0.06, c - 0.25, 4.5, 0.1, 'a').verf([242, 242, 238], MAT.glans); tekst(los, 'P', c - 0.5, 4.1, 0.11, 0.3, 0.3, 0.09); los.verf([32, 84, 160]).staaf([c + 0.15, 4.44, 0.1], [c + 0.15, 4.12, 0.1], 0.035, 4).staaf([c + 0.15, 4.08, 0.1], [c, 4.25, 0.1], 0.035, 4).staaf([c + 0.15, 4.08, 0.1], [c + 0.3, 4.25, 0.1], 0.035, 4); k.zet(); los.zet();
}

/** De portiek op het zuiden: lichte tegels, een laag fronton van metaal met de klok, een groot raam en daaronder de schuifdeuren, die openstaan. Hier is y nul de vloer beneden. */
function portiek(k: Bouwer, los: Bouwer) {
  const A = [x0 - 0.35, HAL.zuid] as const, B = [x1 + 0.35, HAL.zuid] as const, w = opGevel(k, A, B), c = w / 2, H = (y: number) => y + L; opGevel(los, A, B);
  const pijler = (x: number) => { k.verf(CREME, MAT.pleister).blok(x, H(1.8), -0.5, x + 0.8, H(7), 0.3, 'o').verf([150, 147, 140], MAT.steen).blok(x - 0.03, L, -0.53, x + 0.83, H(1.8), 0.33, 'o'); los.verf([204, 194, 168]); for (let y = 2.4; y < 7; y += 0.62) los.vlak([x, H(y), 0.303], [x + 0.8, H(y), 0.303], [x + 0.8, H(y) + 0.014, 0.303], [x, H(y) + 0.014, 0.303]); }; pijler(0); pijler(w - 0.8);
  k.verf(CREME, MAT.pleister).blok(0.8, H(6.4), -0.4, w - 0.8, H(7), 0.24).blok(-0.2, H(7), -0.5, w + 0.2, H(7.75), 0.5).verf([74, 78, 80]).blok(0, H(7.75), -0.45, w, H(8.12), 0.12); k.verf([150, 152, 146]); for (let i = 0; i < 5; i++) k.blok(-0.02, H(7.79) + i * 0.066, 0.12, w + 0.02, H(7.82) + i * 0.066, 0.17, 'a');
  k.verf([184, 181, 170]); plak(k, [[-0.12, H(8.12)], [w + 0.12, H(8.12)], [w + 0.12, H(8.2)], [c, H(10.15)], [-0.12, H(8.2)]], -0.45, 0.2); los.verf([160, 157, 147]); for (let i = 1; i < 16; i++) { const x = (w * i) / 16, t = H(8.2) + 1.95 * (1 - Math.abs(x - c) / (c + 0.12)); los.vlak([x - 0.012, H(8.14), 0.204], [x + 0.012, H(8.14), 0.204], [x + 0.012, t - 0.04, 0.204], [x - 0.012, t - 0.04, 0.204]); }
  for (const s of [-1, 1]) k.verf([128, 130, 126]).staaf([c + s * (c + 0.2), H(8.2), 0.2], [c, H(10.2), 0.2], 0.06, 5);
  const ky = H(9.06); schijf(k, c, ky, 0.2, 0.36, 0.47, [240, 238, 230], [60, 62, 66]); los.verf([34, 36, 40]); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI, x = c + Math.sin(a) * 0.37, y = ky + Math.cos(a) * 0.37, d = i % 3 ? 0.013 : 0.022; los.vlak([x - d, y - 0.034, 0.366], [x + d, y - 0.034, 0.366], [x + d, y + 0.034, 0.366], [x - d, y + 0.034, 0.366]); } los.staaf([c, ky, 0.38], [c + 0.12, ky + 0.22, 0.38], 0.02, 3).staaf([c, ky, 0.385], [c - 0.29, ky + 0.12, 0.385], 0.014, 3);
  // het raam: acht banen glas met een regel bovenin, en eronder een grijze band
  k.verf(BAND).blok(0.8, H(3), -0.22, w - 0.8, H(3.55), 0.02).verf(ALU); for (let i = 1; i < 8; i++) { const x = 0.8 + ((w - 1.6) * i) / 8; k.blok(x - 0.03, H(3.55), -0.14, x + 0.03, H(6.4), 0.02, 'ob'); } k.blok(0.8, H(5.66), -0.12, w - 0.8, H(5.72), 0.01, 'lr'); los.verf(RUIT, MAT.plant).vlak([0.8, H(3.55), -0.04], [w - 0.8, H(3.55), -0.04], [w - 0.8, H(6.4), -0.04], [0.8, H(6.4), -0.04]);
  // de naam, op een witte plaat met een gele rand
  k.verf([196, 194, 188]).blok(c - 1.55, H(4.1), 0.015, c + 1.55, H(5.5), 0.03, 'v').verf([226, 178, 60]).blok(c - 1.55, H(4.1), 0.03, c + 1.55, H(5.5), 0.09, 'a').verf([246, 244, 238]).blok(c - 1.48, H(4.17), 0.09, c + 1.48, H(5.43), 0.115, 'a'); los.verf([78, 82, 86]); tekst(los, 'GOUWE', c, H(4.86), 0.12, 0.44, 0.3, 0.1); tekst(los, 'PLEIN', c, H(4.3), 0.12, 0.38, 0.3, 0.09);
  // de pui: vaste ramen links en rechts, met daarachter de opengeschoven deuren
  k.verf(BAND).blok(0.8, L, -0.2, 1.07, H(3), 0.01, 'o').blok(w - 1.07, L, -0.2, w - 0.8, H(3), 0.01, 'o'); const deur = [2.75, w - 2.75]; k.verf([192, 197, 200], MAT.glans).blok(1.07, H(2.88), -0.16, w - 1.07, H(3), 0.03); los.verf([44, 47, 52]).blok(c - 0.2, H(2.8), -0.02, c + 0.2, H(2.88), 0.06);
  for (const [a, b] of [[1.07, deur[0]], [deur[1], w - 1.07]]) { k.verf([192, 197, 200], MAT.glans); for (const x of [a, b - 0.07]) k.blok(x, L, -0.05, x + 0.07, H(2.88), 0.02, 'ob'); k.blok(a, L, -0.05, b, H(0.09), 0.02, 'o'); for (const x of [a + 0.12, b - 0.17]) k.blok(x, L, -0.15, x + 0.06, H(2.88), -0.09, 'ob'); los.verf(RUIT, MAT.plant).vlak([a + 0.07, H(0.09), -0.01], [b - 0.07, H(0.09), -0.01], [b - 0.07, H(2.88), -0.01], [a + 0.07, H(2.88), -0.01]); los.verf([222, 172, 78]).vlak([a + 0.07, H(0.14), 0.004], [b - 0.07, H(0.14), 0.004], [b - 0.07, H(0.42), 0.004], [a + 0.07, H(0.42), 0.004]); }
  { const x = 1.95, y = H(2.12); los.verf([92, 138, 74]).staaf([x + 0.02, y - 0.3, 0.004], [x - 0.12, H(0.42), 0.004], 0.022, 3); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * Math.PI, r = 0.5 + 0.06 * (i % 2), p = (h: number, q: number): P => [x + Math.cos(a + h) * q, y + Math.sin(a + h) * q, 0.008]; los.verf(i % 2 ? [244, 243, 236] : [232, 234, 226]).vlak(p(0, 0.1), p(-0.15, r * 0.7), p(0, r), p(0.15, r * 0.7)); } los.verf([236, 190, 62]).rondel(x, y, 0.014, 0.15, 14); } // een margriet
  { const x = deur[1] + 0.82, y = H(0.62); los.verf([206, 136, 106]).vlak([x - 0.42, y, 0.004], [x + 0.42, y, 0.004], [x + 0.42, y + 0.95, 0.004], [x - 0.42, y + 0.95, 0.004]).verf([188, 116, 90]).vlak([x - 0.48, y + 0.95, 0.006], [x + 0.48, y + 0.95, 0.006], [x + 0.48, y + 1.18, 0.006], [x - 0.48, y + 1.18, 0.006]).verf([240, 234, 220]).vlak([x - 0.07, y, 0.009], [x + 0.07, y, 0.009], [x + 0.07, y + 1.18, 0.009], [x - 0.07, y + 1.18, 0.009]); for (const s of [-1, 1]) los.drie([x, y + 1.18, 0.009], [x + (s > 0 ? 0.42 : -0.06), y + (s > 0 ? 1.22 : 1.58), 0.009], [x + (s > 0 ? 0.06 : -0.42), y + (s > 0 ? 1.58 : 1.22), 0.009]); } // een cadeau met een strik
  los.verf([244, 244, 240]); for (const [x, y, b, h] of [[1.3, 1.1, 0.3, 0.42], [2.36, 1.2, 0.21, 0.3], [deur[1] + 0.12, 1.2, 0.21, 0.3]]) los.vlak([x, H(y), 0.016], [x + b, H(y), 0.016], [x + b, H(y + h), 0.016], [x, H(y + h), 0.016]);
  // rechts een afvalbak, links een groene container
  k.verf([176, 176, 168], MAT.glans).ring(w + 0.42, 0.42, 0.2, 0.2, H(0.12), H(0.98), 12, 0, true).verf([120, 122, 118]).ring(w + 0.42, 0.42, 0.21, 0.05, H(0.98), H(1.08), 12); k.verf([74, 176, 92]).blok(-1.3, H(0.1), 0.1, -0.72, H(1), 0.72, 'o').verf([48, 150, 76]).blok(-1.34, H(1), 0.06, -0.68, H(1.07), 0.78); los.verf(ZWART); for (const x of [-1.26, -0.76]) los.staaf([x - 0.03, H(0.1), 0.16], [x + 0.03, H(0.1), 0.16], 0.1, 8); k.zet(); los.zet();
}

export function hal(k: Bouwer, los: Bouwer) { k.zet(); los.zet(); dak(k, los); zijden(k, los); binnen(k, los); roltrappen(k, los); noordkant(k, los); portiek(k, los); }

/** Waar je tegenaan vliegt terwijl je het niet ziet: glas, en de lopende treden. */
export function halBots(b: Bouwer) {
  b.zet(); for (const { x, s, open } of ZIJDEN) { wand(b, x - s * 0.07, s, N, Z, 0.12, GOOT - 0.5); wand(b, x - s * 0.07, s, open, Z, L + 0.5, -0.5); } b.vlak([x0, 0, V], [WEST, 0, V], [WEST, 1.1, V], [x0, 1.1, V]);
  for (const x of GLAS) flank(b, x, 1, 0.06, 0.98); for (const m of [ROL.op, ROL.af]) strook(b, m - ROL.half, m + ROL.half, 0);
  for (const [a, c, y0, y1] of [[x0 + 0.45, x1 - 0.45, L + 3.55, L + 6.4], [x0 + 0.72, x0 + 2.4, L, L + 2.88], [x1 - 2.4, x1 - 0.72, L, L + 2.88]]) b.vlak([a, y0, Z], [c, y0, Z], [c, y1, Z], [a, y1, Z]); for (const s of [-1, 1]) b.vlak([M + s * 3.4, 0, N], [M + s * 4.5, 0, N], [M + s * 4.5, 3.95, N], [M + s * 3.4, 3.95, N]);
}
