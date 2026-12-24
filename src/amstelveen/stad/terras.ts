// Het dakterras achter het gebouw: vlonders met picknicktafels en parasols, een reuzenschaakbord en een tafeltennistafel. De route Tuinen vliegt er laag overheen.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { PEIL } from './kpmg';
import { KLIP, WIE, type Volk } from './volk';

interface Plek { x: number; y: number; h: number; w: number }
type P3 = [number, number, number];
const T = PEIL.tuin, LANGS = -0.29; // zo ligt de rand van het terras
export const TERRAS = {
  vlonder: [{ x: -7, y: 64.3, h: T, w: LANGS }, { x: -107, y: 91.6, h: T, w: -0.333 }] as Plek[],
  schaak: { x: 13.6, y: 60.8, h: T, w: LANGS } as Plek,
  tafeltennis: { x: -27, y: 65.4, h: T, w: LANGS + 0.5 } as Plek,
  banken: [{ x: 17.6, y: 65.9, h: T, w: LANGS }, { x: -12.2, y: 74.4, h: T, w: LANGS }, { x: -37.5, y: 81, h: T, w: LANGS }] as Plek[],
  tafel: { x: 86.9, y: 12.4, h: T, w: 0.12 } as Plek,
};
/** Hier mag niets groeien: x, y en hoe ver eromheen. */
export const TERRASRUIMTE = [[TERRAS.schaak.x, TERRAS.schaak.y, 5], [TERRAS.tafeltennis.x, TERRAS.tafeltennis.y, 3], ...TERRAS.vlonder.flatMap(v => [-4, 0, 4].map(u => [v.x + Math.cos(v.w) * u, v.y + Math.sin(v.w) * u, 3.4])), ...TERRAS.banken.map(b => [b.x, b.y, 1.6]), [TERRAS.tafel.x, TERRAS.tafel.y, 2]] as [number, number, number][];

const HOUT: Kleur[] = [[178, 142, 102], [166, 130, 92], [188, 152, 112], [158, 124, 88]], STAAL: Kleur = [62, 66, 72], WIT: Kleur = [240, 236, 226], BLAUW: Kleur = [0, 74, 160];

function picknicktafel(b: Bouwer) {
  b.verf(HOUT[2]).blok(-0.92, 0.72, -0.38, 0.92, 0.77, -0.14, 'o').blok(-0.92, 0.72, -0.12, 0.92, 0.77, 0.12, 'o').blok(-0.92, 0.72, 0.14, 0.92, 0.77, 0.38, 'o').verf(HOUT[0]); for (const s of [-1, 1]) b.blok(-0.92, 0.42, s * 0.68 - 0.15, 0.92, 0.47, s * 0.68 + 0.15);
  b.verf(STAAL, MAT.glans); for (const x of [-0.66, 0.66]) b.staaf([x, 0, 0.74], [x, 0.72, 0.2], 0.028, 3).staaf([x, 0, -0.74], [x, 0.72, -0.2], 0.028, 3).staaf([x, 0.41, -0.76], [x, 0.41, 0.76], 0.026, 3);
}
function parasol(b: Bouwer, doek: Kleur) {
  b.verf(STAAL, MAT.glans).ring(0, 0, 0.3, 0.26, 0, 0.08, 8).schijf(0, 0.08, 0, 0.26, 8).ring(0, 0, 0.028, 0.028, 0.05, 2.62, 5).verf(doek, MAT.doek).ring(0, 0, 1.62, 0.04, 2.12, 2.6, 8); const n = 8, P = (i: number, r: number, y: number): P3 => { const a = ((i + 0.5) / n) * 2 * Math.PI; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) b.drie(P(i, 1.6, 2.11), P(i + 1, 1.6, 2.11), [0, 2.56, 0]).vlak(P(i + 1, 1.62, 1.98), P(i, 1.62, 1.98), P(i, 1.62, 2.12), P(i + 1, 1.62, 2.12)); // de onderkant en een zoom
}
function bank(b: Bouwer) { b.verf([186, 182, 172], MAT.steen); for (const x of [-0.95, 0.95]) b.blok(x - 0.14, 0, -0.24, x + 0.14, 0.4, 0.24, 'o'); for (let i = 0; i < 4; i++) b.verf(HOUT[i]).blok(-1.3, 0.4, -0.27 + i * 0.14, 1.3, 0.46, -0.15 + i * 0.14); }

/** De slotstelling van Paul Morphy in de Parijse opera, 1858: zeventien zetten, en zwart staat mat. */
const WITTE = 'Kc1 Rd8 Bg5 a2 b2 c2 e4 f2 g2 h2', ZWARTE = 'Ke8 Qe6 Nb8 Rh8 Bf8 a7 e5 f7 g7 h7';
/** Hoogte en straal, van onder naar boven gedraaid zoals op een draaibank. */
const PROFIEL: Record<string, [number, number][]> = {
  P: [[0, 0.24], [0.08, 0.23], [0.13, 0.15], [0.3, 0.075], [0.35, 0.09], [0.44, 0.135], [0.53, 0.1], [0.57, 0.01]], R: [[0, 0.26], [0.09, 0.25], [0.15, 0.17], [0.46, 0.13], [0.52, 0.19], [0.68, 0.19]], N: [[0, 0.26], [0.09, 0.25], [0.15, 0.17], [0.36, 0.14], [0.4, 0.02]],
  B: [[0, 0.25], [0.09, 0.24], [0.15, 0.15], [0.5, 0.07], [0.56, 0.13], [0.68, 0.125], [0.8, 0.05], [0.86, 0.01]], Q: [[0, 0.27], [0.1, 0.26], [0.17, 0.17], [0.62, 0.08], [0.68, 0.13], [0.88, 0.19], [0.93, 0.08], [1.01, 0.01]], K: [[0, 0.27], [0.1, 0.26], [0.17, 0.17], [0.66, 0.085], [0.72, 0.14], [0.94, 0.17], [1.02, 0.02]],
};
function schaakbord(b: Bouwer) {
  const M = 0.8, R = 4 * M; b.verf(HOUT[1]); for (const [x0, z0, x1, z1] of [[-R - 0.2, -R - 0.2, R + 0.2, -R], [-R - 0.2, R, R + 0.2, R + 0.2], [-R - 0.2, -R, -R, R], [R, -R, R + 0.2, R]]) b.blok(x0, 0, z0, x1, 0.09, z1, 'o');
  for (let i = 0; i < 64; i++) { const k = i % 8, r = i >> 3, x = -R + k * M, z = R - r * M; b.verf((k + r) % 2 ? [204, 198, 184] : [62, 68, 78], MAT.dier).vlak([x, 0.05, z], [x + M, 0.05, z], [x + M, 0.05, z - M], [x, 0.05, z - M]); } // MAT.dier: hier blijft geen sneeuw liggen, want er wordt gespeeld
  for (const [stukken, kleur] of [[WITTE, [238, 234, 222]], [ZWARTE, [20, 40, 92]]] as [string, Kleur][]) for (const s of stukken.split(' ')) {
    const soort = s.length > 2 ? s[0] : 'P', x = -R + (s.charCodeAt(s.length - 2) - 96.5) * M, z = R - (Number(s[s.length - 1]) - 0.5) * M, [top] = PROFIEL[soort][PROFIEL[soort].length - 1];
    b.verf(kleur, MAT.glans).romp(PROFIEL[soort].map(([y, r]): [number, number, number, number, number] => [y + 0.05, r, r, z, x]), 8);
    if (soort === 'R') b.schijf(x, top + 0.05, z, 0.19, 8); if (soort === 'K') b.blok(x - 0.025, top, z - 0.025, x + 0.025, top + 0.24, z + 0.025, 'o').blok(x - 0.08, top + 0.11, z - 0.025, x + 0.08, top + 0.16, z + 0.025);
    if (soort === 'N') b.vlak([x + 0.08, 0.38, z + 0.13], [x + 0.08, 0.38, z - 0.1], [x + 0.08, 0.86, z - 0.04], [x + 0.08, 0.8, z + 0.14]).vlak([x - 0.08, 0.38, z - 0.1], [x - 0.08, 0.38, z + 0.13], [x - 0.08, 0.8, z + 0.14], [x - 0.08, 0.86, z - 0.04]).vlak([x - 0.08, 0.38, z + 0.13], [x + 0.08, 0.38, z + 0.13], [x + 0.08, 0.8, z + 0.14], [x - 0.08, 0.8, z + 0.14]).vlak([x + 0.08, 0.38, z - 0.1], [x - 0.08, 0.38, z - 0.1], [x - 0.08, 0.86, z - 0.04], [x + 0.08, 0.86, z - 0.04]).vlak([x - 0.08, 0.8, z + 0.14], [x + 0.08, 0.8, z + 0.14], [x + 0.08, 0.86, z - 0.04], [x - 0.08, 0.86, z - 0.04]).blok(x - 0.065, 0.6, z - 0.3, x + 0.065, 0.77, z - 0.05); // een paardenhoofd
  }
}
function tafeltennis(b: Bouwer) {
  const X = 1.37, Z = 0.76, Y = 0.76, lijn = (x0: number, z0: number, x1: number, z1: number) => b.vlak([x0, Y + 0.004, z1], [x1, Y + 0.004, z1], [x1, Y + 0.004, z0], [x0, Y + 0.004, z0]); b.verf([16, 78, 132], MAT.dier).blok(-X, Y - 0.05, -Z, X, Y, Z); b.verf([244, 246, 248], MAT.dier); lijn(-X, -Z, X, -Z + 0.03); lijn(-X, Z - 0.03, X, Z); lijn(-X, -Z, -X + 0.03, Z); lijn(X - 0.03, -Z, X, Z); lijn(-X, -0.008, X, 0.008);
  b.verf([232, 236, 238], MAT.doek).vlak([-0.005, Y, Z + 0.12], [-0.005, Y, -Z - 0.12], [-0.005, Y + 0.15, -Z - 0.12], [-0.005, Y + 0.15, Z + 0.12]).vlak([0.005, Y, -Z - 0.12], [0.005, Y, Z + 0.12], [0.005, Y + 0.15, Z + 0.12], [0.005, Y + 0.15, -Z - 0.12]).verf(STAAL, MAT.glans); for (const x of [-1, 1]) for (const z of [-0.6, 0.6]) b.staaf([x, 0, z], [x, Y - 0.04, z], 0.03, 4);
}

/** Zet alles neer, met de mensen die er pauze houden. `bots` is waar je tegenaan vliegt. */
export function terras(los: Bouwer, bots: Bouwer, volk: Volk) {
  const naar = (p: Plek, u: number, v: number): [number, number] => [p.x + Math.cos(p.w) * u + Math.sin(p.w) * v, p.y + Math.sin(p.w) * u - Math.cos(p.w) * v], zet = (b: Bouwer, p: Plek, u = 0, v = 0, w = 0, h = 0) => { const [x, y] = naar(p, u, v); return b.zet(x, p.h + h, -y, p.w + w); };
  const zit = (wie: number, p: Plek, u: number, v: number, w: number, h = 0) => { const [x, y] = naar(p, u, v); volk.los(wie, x, y, p.w + w, KLIP.zit, { h: p.h + h }, true); }, tafel = (p: Plek, u: number, v: number, h: number, wie: [number, number, number][]) => { picknicktafel(zet(los, p, u, v, 0, h)); zet(bots, p, u, v, 0, h).blok(-0.9, 0, -0.8, 0.9, 0.77, 0.8); for (const [k, du, kant] of wie) zit(k, p, u + du, v + kant * 0.7, kant > 0 ? Math.PI : 0, h - 0.04); }, scherm = (p: Plek, u: number, v: number, h: number, kleur: Kleur) => { parasol(zet(los, p, u, v, 0.3, h), kleur); zet(bots, p, u, v, 0, h).blok(-1.2, 2.0, -1.2, 1.2, 2.5, 1.2); };
  TERRAS.vlonder.forEach((p, i) => {
    const X = i ? 4.6 : 6.6, n = 24, toon = (k: number) => { const f = 0.9 + 0.17 * ((k * 0.61803) % 1); return [158 * f, 122 * f, 88 * f] as Kleur; }; zet(los, p).verf([58, 46, 36]).blok(-X + 0.01, 0, -2.69, X - 0.01, 0.115, 2.68, 'ovalr'); // smalle delen boven een donkere kier, elk met een naad op een andere plek
    for (let k = 0; k < n; k++) { const z = -2.7 + k * 0.225, naad = X * 1.3 * (((k * 0.38197) % 1) - 0.5), weg = k === 0 ? 'ov' : k === n - 1 ? 'oa' : 'ova'; los.verf(toon(k * 2)).blok(-X, 0, z, naad - 0.006, 0.13, z + 0.214, weg + 'r').verf(toon(k * 2 + 1)).blok(naad + 0.006, 0, z, X, 0.13, z + 0.214, weg + 'l'); }
    if (i) { tafel(p, -2.3, 0.2, 0.13, [[WIE.grijs, -0.4, -1], [WIE.blazer, 0.4, 1]]); tafel(p, 2.2, -0.2, 0.13, [[WIE.trui, 0.35, 1], [WIE.jas, -0.45, 1]]); scherm(p, 0, 0.2, 0.13, WIT); return; }
    tafel(p, -4.3, 0.1, 0.13, [[WIE.trui, -0.45, -1], [WIE.puffer, 0.4, -1], [WIE.jas, 0.05, 1]]); tafel(p, 0, -0.3, 0.13, [[WIE.hijab, -0.4, 1], [WIE.grijs, 0.45, -1]]); tafel(p, 4.3, 0.2, 0.13, [[WIE.rugzak, 0.1, -1]]); scherm(p, -2.2, -0.2, 0.13, WIT); scherm(p, 2.2, 0.1, 0.13, BLAUW);
    zet(los, p, 4.4, 0.2, 0, 0.9).verf(STAAL, MAT.glans).blok(-0.17, 0, -0.12, 0.17, 0.02, 0.12).verf([150, 196, 255], MAT.lamp).vlak([0.16, 0.02, 0.13], [-0.16, 0.02, 0.13], [-0.16, 0.22, 0.2], [0.16, 0.22, 0.2]).verf(STAAL).vlak([-0.17, 0.02, 0.14], [0.17, 0.02, 0.14], [0.17, 0.23, 0.21], [-0.17, 0.23, 0.21]); // nog even die ene mail
  });
  const S = TERRAS.schaak; schaakbord(zet(los, S)); const [ax, ay] = naar(S, -0.9, 4.1), [bx, by] = naar(S, 0.4, -4.2), [cx, cy] = naar(S, 4.5, 0.6); volk.los(WIE.pak, ax, ay, S.w + Math.PI, KLIP.kijk, {}, true); volk.los(WIE.blazer, bx, by, S.w, KLIP.praat, {}, true); volk.los(WIE.vest, cx, cy, S.w - Math.PI / 2, KLIP.kijk);
  const P = TERRAS.tafeltennis; tafeltennis(zet(los, P)); zet(bots, P).blok(-1.37, 0, -0.76, 1.37, 0.8, 0.76); { const [x, y] = naar(P, -2.05, 0.1), [q, r] = naar(P, 2.05, -0.1); volk.los(WIE.trui, x, y, P.w + Math.PI / 2, KLIP.zwaai, {}, true); volk.los(WIE.hijab, q, r, P.w - Math.PI / 2, KLIP.zwaai, {}, true); }
  TERRAS.banken.forEach((p, i) => { bank(zet(los, p)); zet(bots, p).blok(-1.3, 0, -0.3, 1.3, 0.46, 0.3); if (i !== 1) zit([WIE.jas, 0, WIE.puffer][i], p, -0.5, 0.02, 0, -0.06); if (i < 2) zit(i ? WIE.pak : WIE.trui, p, 0.45, 0.02, 0, -0.06); });
  tafel(TERRAS.tafel, 0, 0, 0, [[WIE.vest, -0.4, -1], [WIE.rugzak, 0.35, 1]]); scherm(TERRAS.tafel, 1.9, 0, 0, WIT); los.zet(); bots.zet();
}

/** Waar het balletje is, `t` seconden na het begin: het gaat over het net, stuitert een keer en komt altijd terug. */
export function balletje(t: number): P3 {
  const slag = Math.floor(t / 0.95), v = t / 0.95 - slag, heen = slag % 2 ? -1 : 1, k = (n: number) => 0.42 * Math.sin(n * 2.3), h = v < 0.74 ? 1.02 - 0.25 * (v / 0.74) + 0.9 * (v / 0.74) * (1 - v / 0.74) : 0.77 + 0.25 * ((v - 0.74) / 0.26) + 0.34 * ((v - 0.74) / 0.26) * (1 - (v - 0.74) / 0.26);
  const P = TERRAS.tafeltennis, x = heen * (-1.6 + 3.2 * v), z = k(slag) + (k(slag + 1) - k(slag)) * v; return [P.x + Math.cos(P.w) * x + Math.sin(P.w) * z, P.h + h, -P.y - Math.sin(P.w) * x + Math.cos(P.w) * z];
}
