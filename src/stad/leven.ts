// Leven in de straten langs alle drie de routes: fietsers, bakfietsen, varende sloepen, groepjes, spelende kinderen, een muzikant, een hengelaar.
// De plekken komen uit tools/stad/leven.py. Alles is alleen om naar te kijken: niets hiervan verandert waar je tegenaan vliegt.
import { Matrix4 } from 'three';
import { fiets, FIETSSCHIM, JASSEN, MENS, REGENJAS, sloep, wiel, type Groep, type Plek } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { kans } from './gevels';
import { lampje } from './lichtjes';
import { mens, POSE, VORMEN, type Vorm } from './mensen';
import type { Kist } from './modellen';
import type { Ding } from './straat';

/** De soorten in leven.txt. `a` en `b` staan bij elke soort in tools/stad/leven.py. */
export const LEEF = { loper: 0, stel: 1, rek: 2, sloep: 3, wagen: 4, duif: 10, meeuw: 11, eend: 12, bank: 13, boei: 14, roeiboot: 15, lelies: 16, fiets: 17, kat: 18, praat: 30, kinderen: 31, muzikant: 32, hengelaar: 33, schilder: 34, veger: 35, ladder: 36, bloemen: 37, pad: 60 } as const;

/** Een gesloten rondje van punten (x, z) die allemaal even ver uit elkaar liggen. `h`: hoe hoog de weg daar ligt. */
export interface Lijn { p: Float32Array; stap: number; lang: number; h?: Float32Array }
/** Nummer `i` van een groep rijdt over `lijn`. `voor`, `zij` en `y`: waar hij zit ten opzichte van dat punt; `neus`: over hoeveel meter hij de bocht neemt; `hop`: hoe hoog hij tussen begin en keerpunt opspringt. */
export interface Rit { i: number; lijn: Lijn; start: number; snel: number; voor: number; zij: number; y: number; draai: number; neus: number; hop: number; deint: number }
/** Iemand die er in de straten bij komt. `w` is de draai in het model: 0 kijkt naar +z. `stip`: alleen in de verte, want dichtbij heeft hij een eigen vorm. */
export interface Wie { x: number; y: number; w: number; v: Vorm; tint: Kleur; maat: number; lang?: number; vaart?: number; begin?: number; hoogte?: number; rit?: Rit; stip?: boolean }

const kwart = Math.PI / 2, WIT: Kleur = [255, 255, 255], HOUT: Kleur = [150, 104, 66], STAAL: Kleur = [58, 62, 68], HUID: Kleur = [3, 204, 255];
const FIETS: Kleur[] = [[30, 32, 36], [120, 34, 38], [36, 74, 108], [54, 94, 74], [206, 200, 184], [214, 158, 52], [92, 60, 96]], BOOT: Kleur[] = [[56, 104, 142], [58, 112, 84], [176, 66, 54], [214, 158, 62]], ROMP: Kleur[] = [[30, 62, 84], [120, 34, 38], [236, 232, 222], [44, 74, 58]], VACHT: Kleur[] = [[206, 134, 74], [92, 84, 80], [58, 52, 50], [214, 196, 170]], BLOEI: Kleur[] = [[214, 74, 104], [244, 236, 226], [236, 172, 74], [168, 44, 72], [232, 140, 156]];

export function maakLijn(punten: [number, number][], stap = 0.5): Lijn {
  const n = punten.length, s = [0]; for (let i = 0; i < n; i++) { const [a, b] = [punten[i], punten[(i + 1) % n]]; s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const lang = s[n], m = Math.max(8, Math.round(lang / stap)), p = new Float32Array(m * 2); for (let j = 0, i = 0; j < m; j++) { const d = (j / m) * lang; while (i < n - 1 && s[i + 1] <= d) i++; const t = (d - s[i]) / (s[i + 1] - s[i] || 1), a = punten[i], b = punten[(i + 1) % n]; p[j * 2] = a[0] + (b[0] - a[0]) * t; p[j * 2 + 1] = a[1] + (b[1] - a[1]) * t; }
  return { p, stap: lang / m, lang };
}
const op = ({ p, stap }: Lijn, d: number, as: 0 | 1) => { const n = p.length / 2, u = d / stap, i = Math.floor(u), t = u - i, a = (((i % n) + n) % n) * 2 + as, b = ((((i + 1) % n) + n) % n) * 2 + as; return p[a] + (p[b] - p[a]) * t; };

const hoogteOp = (h: Float32Array, u: number) => { const i = Math.floor(u), a = h[i % h.length]; return a + (h[(i + 1) % h.length] - a) * (u - i); };

/** Zet alles wat rijdt, vaart en rent op zijn plek voor dit tijdstip. */
export function rijdRit(g: Groep, tijd: number) {
  for (const r of g.rit!) {
    const d = (r.start + tijd * r.snel) % r.lijn.lang, dx = op(r.lijn, d + r.neus, 0) - op(r.lijn, d - r.neus, 0), dz = op(r.lijn, d + r.neus, 1) - op(r.lijn, d - r.neus, 1), l = Math.hypot(dx, dz) || 1, s = dx / l, c = dz / l;
    g.plek[r.i * 4] = op(r.lijn, d, 0) + s * r.voor + c * r.zij; g.plek[r.i * 4 + 2] = op(r.lijn, d, 1) + c * r.voor - s * r.zij; g.plek[r.i * 4 + 3] = Math.atan2(s, c) + r.draai;
    g.plek[r.i * 4 + 1] = r.y + (r.lijn.h ? hoogteOp(r.lijn.h, d / r.lijn.stap) : 0) + (r.hop ? r.hop * Math.abs(Math.sin((d / r.lijn.lang) * 2 * Math.PI)) : 0) + (r.deint ? r.deint * Math.sin(tijd * 1.1 + r.start) : 0);
  }
}

const BASIS = { voor: 0, zij: 0, y: 0, draai: 0, neus: 0.9, hop: 0, deint: 0 };
interface Exemplaar { x?: number; y?: number; h?: number; w?: number; tint?: Kleur; maat?: number; rit?: Omit<Rit, 'i'> }
function groep(vorm: Groep['vorm'], lijst: Exemplaar[], meer: Partial<Groep> = {}): Groep {
  const rit = lijst.flatMap((e, i) => (e.rit ? [{ i, ...e.rit }] : [])), g: Groep = { vorm, plek: Float32Array.from(lijst.flatMap(e => [e.x ?? 0, e.h ?? 0, -(e.y ?? 0), e.w ?? 0])), tint: Float32Array.from(lijst.flatMap(e => [...(e.tint ?? WIT).map(v => v / 255), e.maat ?? 1])), ...meer };
  if (rit.length) { g.rit = rit; rijdRit(g, 0); } return g;
}

// --- vormen ---
/** Een bakfiets: `leeg` zonder lading. Rijdt net als een gewone fiets naar +x. */
function bakfiets() {
  const b = wiel(wiel(new Bouwer(), -0.53, 0.33), 1.52, 0.25); b.verf(WIT, MAT.glans); for (const [p, q] of [[[-0.53, 0.35], [-0.12, 0.3]], [[-0.12, 0.3], [-0.2, 0.86]], [[-0.53, 0.35], [-0.2, 0.8]], [[-0.12, 0.3], [0.34, 0.86]], [[-0.12, 0.26], [1.5, 0.27]], [[0.34, 0.5], [0.3, 1.0]]] as const) b.staaf([p[0], p[1], 0], [q[0], q[1], 0], 0.024, 4);
  b.verf([44, 34, 28]).blok(-0.34, 0.88, -0.07, -0.08, 0.95, 0.07).staaf([0.3, 1.02, -0.27], [0.3, 1.02, 0.27], 0.016, 4);
  const x0 = 0.42, x1 = 1.36, r = 0.34; b.verf([168, 122, 78]).vlak([x0, 0.3, r], [x1, 0.36, r * 0.8], [x1 + 0.08, 0.82, r * 0.86], [x0 - 0.04, 0.78, r]).vlak([x1, 0.36, -r * 0.8], [x0, 0.3, -r], [x0 - 0.04, 0.78, -r], [x1 + 0.08, 0.82, -r * 0.86]).vlak([x1, 0.36, r * 0.8], [x1, 0.36, -r * 0.8], [x1 + 0.08, 0.82, -r * 0.86], [x1 + 0.08, 0.82, r * 0.86]).vlak([x0, 0.3, -r], [x0, 0.3, r], [x0 - 0.04, 0.78, r], [x0 - 0.04, 0.78, -r]).verf([120, 84, 54]).vlak([x0, 0.4, r * 0.97], [x1, 0.42, r * 0.8], [x1, 0.42, -r * 0.8], [x0, 0.4, -r * 0.97]).verf([255, 226, 160], MAT.lamp).blok(1.44, 0.68, -0.04, 1.49, 0.75, 0.04);
  return b.bouw();
}
function kazen() { const b = new Bouwer(), K: Kleur[] = [[250, 192, 62], [244, 178, 46], [252, 204, 92], [206, 60, 44]]; for (let i = 0; i < 8; i++) { const x = 0.62 + (i % 2) * 0.36, z = Math.floor(i / 2) % 2 ? 0.125 : -0.125, y = 0.5 + Math.floor(i / 4) * 0.16; b.verf(K[(i * 5) % 4]).ring(x, z, 0.115, 0.135, y, y + 0.04, 9).ring(x, z, 0.135, 0.115, y + 0.04, y + 0.15, 9, 0.5, true).schijf(x, y + 0.15, z, 0.115, 9); } return b.bouw(); }
function wagen() {
  const b = new Bouwer(); for (const [x, z] of [[-0.26, -0.3], [0.26, -0.3], [-0.22, 0.34], [0.22, 0.34]]) { b.verf([32, 32, 34]); for (let i = 0; i < 9; i++) { const p = (i / 9) * 6.2832, q = ((i + 1) / 9) * 6.2832; b.staaf([x, 0.14 + Math.cos(p) * 0.13, z + Math.sin(p) * 0.13], [x, 0.14 + Math.cos(q) * 0.13, z + Math.sin(q) * 0.13], 0.02, 3); } }
  b.verf([150, 152, 156], MAT.glans); for (const s of [-1, 1]) b.staaf([s * 0.24, 0.14, 0.34], [s * 0.25, 0.98, -0.5], 0.014, 4).staaf([s * 0.26, 0.14, -0.3], [s * 0.24, 0.62, 0.22], 0.014, 4); b.verf([48, 38, 34]).staaf([-0.27, 0.99, -0.51], [0.27, 0.99, -0.51], 0.022, 5);
  b.verf(WIT).net([[0.46, 0.14, 0.26, 0.04], [0.52, 0.21, 0.36, 0.04], [0.66, 0.24, 0.42, 0.04], [0.74, 0.245, 0.43, 0.04]], Array.from({ length: 10 }, (_, i) => -Math.PI + ((i + 0.5) / 10) * Math.PI * 2)).verf([240, 234, 220]).schijf(0, 0.72, 0.04, 0.24, 10);
  const m = 6; b.verf(WIT); for (let i = 0; i < m; i++) { const p = (i / m) * 1.75, q = ((i + 1) / m) * 1.75, P = (a: number, x: number): [number, number, number] => [x, 0.73 + Math.sin(a) * 0.36, 0.42 - Math.cos(a) * -0.04 - 0.36 + Math.cos(a) * 0.36]; b.vlak(P(p, 0.24), P(q, 0.23), P(q, -0.23), P(p, -0.24)); }
  return b.bouw();
}
/** Een sleetje aan een touw, voor achter een ouder in de sneeuw. */
function sleetje() { const b = new Bouwer(); b.verf([164, 112, 66]); for (const s of [-1, 1]) b.blok(s * 0.19 - 0.018, 0, -0.42, s * 0.19 + 0.018, 0.04, 0.44).staaf([s * 0.19, 0.02, 0.44], [s * 0.19, 0.2, 0.54], 0.018, 4).blok(s * 0.19 - 0.014, 0.04, -0.26, s * 0.19 + 0.014, 0.2, -0.22).blok(s * 0.19 - 0.014, 0.04, 0.2, s * 0.19 + 0.014, 0.2, 0.24); for (const x of [-0.15, -0.05, 0.05, 0.15]) b.blok(x - 0.04, 0.2, -0.42, x + 0.04, 0.225, 0.4); b.verf([186, 58, 48]).staaf([0, 0.2, 0.52], [0.18, 0.76, 1.42], 0.008, 3); return b.bouw(); }
function bal() { const b = new Bouwer(); b.verf([238, 132, 50]).romp([[-0.11, 0.01, 0.01], [-0.07, 0.085, 0.085], [0, 0.112, 0.112], [0.07, 0.085, 0.085], [0.11, 0.01, 0.01]], 9); return b.bouw(); }

/** Vier soorten groen voor de deur: een pot geraniums, een houten bak, een half vat, en stokrozen tegen de gevel. +z wijst van de gevel af. */
function bloempot(b: Bouwer, soort: number, bloei: Kleur) {
  const bos = (x: number, y: number, z: number, w: number, h: number, welk: 0 | 1 | 2, n = 3) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI + 0.35, c = Math.cos(a) * w, s = Math.sin(a) * w; b.plant([[x - c, y, z - s], [x + c, y, z + s], [x + c, y + h, z + s], [x - c, y + h, z - s]], welk, i % 2 > 0); } };
  if (soort === 0) { b.verf([178, 98, 66]).ring(0, 0, 0.15, 0.21, 0, 0.34, 9).ring(0, 0, 0.235, 0.235, 0.33, 0.4, 9).verf([72, 54, 42]).schijf(0, 0.385, 0, 0.22, 9); bos(0, 0.34, 0, 0.42, 0.56, 0); b.verf([168, 90, 60]).ring(0.42, 0.06, 0.09, 0.13, 0, 0.22, 7).verf([72, 54, 42]).schijf(0.42, 0.21, 0.06, 0.12, 7); bos(0.42, 0.18, 0.06, 0.26, 0.36, 1, 2); }
  if (soort === 1) { b.verf([112, 82, 58]).blok(-0.55, 0.04, -0.18, 0.55, 0.42, 0.18, 'o').verf([72, 54, 42]).vlak([-0.52, 0.425, 0.15], [0.52, 0.425, 0.15], [0.52, 0.425, -0.15], [-0.52, 0.425, -0.15]); for (const z of [-0.08, 0.1]) b.plant([[-0.62, 0.38, z], [0.62, 0.38, z], [0.66, 0.96, z + 0.05], [-0.66, 0.96, z + 0.05]], 0, z > 0); bos(-0.36, 0.36, 0, 0.3, 0.52, 0, 2); bos(0.36, 0.36, 0, 0.3, 0.52, 0, 2); }
  if (soort === 2) { b.verf([126, 90, 58]).ring(0, 0, 0.27, 0.32, 0, 0.42, 11).verf(STAAL).ring(0, 0, 0.288, 0.296, 0.08, 0.13, 11).ring(0, 0, 0.314, 0.32, 0.3, 0.35, 11).verf([72, 54, 42]).schijf(0, 0.4, 0, 0.31, 11); bos(0, 0.36, 0, 0.5, 0.62, 0); bos(0, 0.36, 0, 0.42, 0.95, 1, 2); }
  if (soort === 3) for (let i = 0; i < 5; i++) { // stokrozen
    const x = -0.52 + i * 0.26, z = -0.16 + 0.1 * Math.sin(i * 2.3), h = 1.25 + 0.55 * Math.abs(Math.sin(i * 1.7 + 0.6)), scheef = 0.07 * Math.sin(i * 3.1); b.verf([92, 116, 62]).staaf([x, 0, z], [x + scheef, h, z], 0.012, 3); for (let j = 0; j < 3; j++) { const a = j * 2.1 + i, y = 0.12 + j * 0.14, r = 0.17 - 0.03 * j; b.verf([84 + 10 * j, 114, 60]).drie([x, y, z], [x + Math.cos(a) * r - Math.sin(a) * 0.07, y + 0.05, z + Math.sin(a) * r + Math.cos(a) * 0.07], [x + Math.cos(a) * r + Math.sin(a) * 0.07, y + 0.05, z + Math.sin(a) * r - Math.cos(a) * 0.07]); }
    for (let j = 0; j < 8; j++) { const t = 0.36 + 0.62 * (j / 7), a = j * 2.4 + i, r = 0.072 * (1.2 - 0.75 * (j / 7)), c: [number, number, number] = [x + scheef * t + Math.cos(a) * 0.04, h * t, z + 0.03 + Math.abs(Math.sin(a)) * 0.04], P = (q: number): [number, number, number] => [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r, c[2] + 0.025]; b.verf(i % 2 ? bloei : BLOEI[(i + 1) % 5]); for (let q = 0; q < 5; q++) b.drie([c[0], c[1], c[2]], P((q / 5) * 6.2832), P(((q + 1) / 5) * 6.2832)); }
  }
}

/** Armen in een vaste houding: per kant de elleboog en de hand. `mat` beslist of ze meezwaaien. */
function armen(b: Bouwer, L: [number, number, number][], R: [number, number, number][], mat: number = MAT.armR) { for (const [s, [e, h]] of [[-1, L], [1, R]] as const) { const d = Math.hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2]), v = [0, 1, 2].map(i => h[i] + ((h[i] - e[i]) / d) * 0.06) as [number, number, number]; b.verf(WIT, mat).staaf([s * 0.19, 1.39, 0], e, 0.056, 6).staaf(e, h, 0.046, 6).verf(HUID, mat).staaf(h, v, 0.034, 6); } }

/** Iemand met iets in zijn handen: dichtbij fijn, verderop in weinig vlakken. */
function vakman(v: Vorm, wie: Exemplaar[], extra: (b: Bouwer) => void, meer: Partial<Groep> = {}): Groep[] {
  const schim = new Bouwer(); extra(schim); const g = groep(mens(v, { armen: false, extra }), wie, { ver: MENS.dichtbij, straal: 1.5, mens: true, ...meer }), kaal = mens(v, { fijn: 'grof' }); g.schim = kaal;
  return [g, { vorm: mens(v, { fijn: 'ver', armen: false, extra }), schim: kaal, plek: g.plek, tint: g.tint, vanaf: MENS.dichtbij, ver: MENS.midden, straal: 1.5, stijl: g.stijl }];
}

export interface Leven { wie: Wie[]; plekken: Plek[]; dieren: Ding[]; groepen: Groep[] }

export function bouwLeven(k: Kist, leven: Ding[]): Leven {
  const van = (soort: number) => leven.filter(d => d.soort === soort), wie: Wie[] = [], groepen: Groep[] = [], kies = <T,>(l: readonly T[], i: number, n: number) => l[Math.floor(kans(i, n) * l.length)];
  let nr = 0; // elk mens een eigen nummer, dus elke keer dezelfde kleren
  const iemand = (p: Partial<Wie> & { pose: number; kind?: boolean; kort?: boolean }): Wie => {
    const i = nr++, kind = p.kind ?? (!p.v && kans(i, 3) < 0.1), v = p.v ?? (kind ? 'kind' : p.kort ? kies(['jack', 'trui', 'pet', 'winter', 'trui', 'jack'] as const, i, 4) : VORMEN[Math.floor(kans(i, 4) * 7)]);
    const maat = p.maat ?? (v === 'kind' ? 0.62 + 0.14 * kans(i, 5) : v === 'rok' || v === 'jas' ? 0.92 + 0.1 * kans(i, 5) : 0.97 + 0.11 * kans(i, 5)), { pose, kind: _, kort: __, ...rest } = p;
    const w: Wie = { x: 0, y: 0, w: 0, tint: v === 'kind' ? kies(REGENJAS, i, 6) : kies(JASSEN, i, 6), ...rest, v, maat: maat + pose }; wie.push(w); return w;
  };
  const naast = (d: Ding, w: number, voor: number, zij: number) => ({ x: d.x + Math.sin(w) * voor + Math.cos(w) * zij, y: d.y - Math.cos(w) * voor + Math.sin(w) * zij, w }); // `w` in modeldraai

  // --- wie loopt ---
  for (const d of van(LEEF.loper)) iemand({ x: d.x, y: d.y, w: d.hoek + kwart, lang: d.a, vaart: 0.85 + 0.55 * kans(nr, 7), begin: kans(nr, 8) * 60, pose: d.a < 3 ? POSE.staat : POSE.loopt });
  for (const d of van(LEEF.stel)) { const w = d.hoek + kwart, vaart = 0.8 + 0.25 * d.b, begin = d.b * 60, kind = kans(nr, 9) < 0.35; for (const s of [-1, 1]) iemand({ ...naast(d, w, 0, s * 0.31), lang: d.a, vaart, begin, kind: kind && s > 0, pose: POSE.loopt }); }
  const duwers = van(LEEF.wagen).map(d => ({ d, loopt: [d.x, -d.y, Math.cos(d.hoek), -Math.sin(d.hoek), d.a, 0.95, d.b * 60] })); for (const { d } of duwers) iemand({ x: d.x, y: d.y, w: d.hoek + kwart, lang: d.a, vaart: 0.95, begin: d.b * 60, kort: true, pose: POSE.duwt });
  const mee = (vorm: Groep['vorm'], voor: number, tint: (i: number) => Kleur, maat: number, meer: Partial<Groep>): Groep => ({ ...groep(vorm, duwers.map(({ d }, i) => ({ x: d.x, y: d.y, w: d.hoek + kwart, tint: tint(i), maat })), { ver: 90, zacht: 10, ...meer }), loopt: Float32Array.from(duwers.flatMap(p => p.loopt)), voor });
  groepen.push(mee(wagen(), 0.78, i => ([[44, 62, 84], [150, 60, 58], [96, 116, 92]] as Kleur[])[i % 3], 1, { stijl: 'goud' }), mee(sleetje(), -1.5, () => WIT, 1, { stijl: 'pijpaarde' }), { ...mee(mens('kind'), -1.6, i => REGENJAS[i % 4], 0.6 + POSE.zit, { stijl: 'pijpaarde', ver: 60 }), schim: mens('kind', { fijn: 'grof' }) }); // in de sneeuw gaat het kind op de slee

  // --- wie staat ---
  for (const d of van(LEEF.praat)) { const n = Math.round(d.a), r = n > 2 ? 0.62 : 0.48; for (let j = 0; j < n; j++) { const a = d.hoek + (j / n) * 2 * Math.PI + 0.3 * (kans(nr, 10) - 0.5); iemand({ x: d.x + Math.cos(a) * r, y: d.y + Math.sin(a) * r, w: a - kwart, pose: POSE.staat }); } }
  const banken = van(LEEF.bank); for (const d of banken) for (let j = 0; j < d.a; j++) iemand({ ...naast(d, d.hoek, -0.02, d.a > 1 ? (j ? 0.42 : -0.38) : 0.3 * (kans(nr, 11) - 0.5)), pose: POSE.zit });
  for (const d of van(LEEF.muzikant)) for (let j = 0; j < 4; j++) { const a = d.hoek + (j - 1.5) * 0.5, r = 2 + 0.3 * kans(nr, 12); iemand({ x: d.x + Math.cos(a) * r, y: d.y + Math.sin(a) * r, w: a - kwart, kind: j === 1, pose: POSE.staat }); }

  // --- kinderen: tikkertje, of een bal; in de winter staat daar een sneeuwpop ---
  const ballen: Exemplaar[] = [], poppen: Exemplaar[] = [], jeugd = { ...BASIS, neus: 0.35 };
  for (const d of van(LEEF.kinderen)) {
    if (d.a) { const c = Math.cos(d.hoek) * 1.7, s = Math.sin(d.hoek) * 1.7; for (const j of [-1, 1]) iemand({ x: d.x + c * j, y: d.y + s * j, w: d.hoek + (j < 0 ? kwart : -kwart), kind: true, pose: POSE.staat }); ballen.push({ rit: { ...BASIS, lijn: maakLijn([[d.x - c * 0.82, -d.y + s * 0.82], [d.x + c * 0.82, -d.y - s * 0.82]], 0.2), start: 0, snel: 3.1, y: 0.14, hop: 0.95 } }); poppen.push({ x: d.x, y: d.y, w: d.hoek, maat: 1.15 }); }
    else { const lijn = maakLijn(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 2 * Math.PI, r = 1.65 + 0.4 * Math.sin(a * 3 + d.x); return [d.x + Math.cos(a) * r, -d.y + Math.sin(a) * r]; }), 0.2); for (const start of [0, 1.7, 5.6]) iemand({ kind: true, pose: POSE.rent, rit: { ...jeugd, i: 0, lijn, start, snel: 2.3 } }); }
  }
  groepen.push(groep(bal(), ballen, { stijl: 'goud', ver: 60 }));

  // --- wat rijdt en vaart ---
  const wegen = new Map<number, Ding[]>(); for (const d of van(LEEF.pad)) wegen.set(d.a, [...(wegen.get(d.a) ?? []), d]);
  const fietsen: Exemplaar[] = [], bakken: Exemplaar[] = [], lading: Exemplaar[] = [], boten: Exemplaar[] = []; let n = 0;
  for (const punten of wegen.values()) {
    const lijn = maakLijn(punten.map(d => [d.x, -d.y])), water = punten[0].b > 0, hoeveel = Math.max(1, Math.round(lijn.lang / (water ? 150 : 58))), snel = water ? 1.5 : 3.3 + 0.6 * kans(punten.length, 13);
    for (let j = 0; j < hoeveel; j++, n++) {
      const rit = { ...BASIS, lijn, start: ((j + 0.5 * kans(n, 14)) / hoeveel) * lijn.lang, snel }, kort = { kort: true, kind: false };
      if (water) { const b = { ...rit, neus: 2.6, y: -1.08, deint: 0.025 }; boten.push({ tint: ROMP[n % 4], rit: { ...b, draai: -kwart } }); for (const [voor, zij, kind] of [[-1.62, 0.12, 0], [0.02, -0.38, 0], [0.02, 0.36, 0], [1.05, 0, 1]] as const) if (!kind || kans(n, 15) < 0.7) iemand({ ...(kind ? { kind: true } : { ...kort, kort: voor < 0 }), pose: POSE.zit, rit: { ...b, i: 0, voor, zij, y: -1.12 + (kind ? 0.12 : 0) } }); continue; }
      iemand({ ...kort, pose: POSE.fietst, rit: { ...rit, i: 0 } }); const draai = { ...rit, draai: -kwart };
      if (n % 6 === 2) { bakken.push({ tint: kies(FIETS, n, 16), rit: draai }); if (n % 12 === 2) for (const voor of [0.62, 1.02]) iemand({ kind: true, maat: 0.6, pose: POSE.zit, rit: { ...rit, i: 0, voor, y: 0.4 } }); else lading.push({ rit: draai }); }
      else { fietsen.push({ tint: kies(FIETS, n, 16), rit: draai }); if (n % 5 === 1) iemand({ kind: true, maat: 0.52, pose: POSE.zit, rit: { ...rit, i: 0, voor: -0.62, y: 0.5 } }); }
    }
  }
  const boom = new Bouwer(); k.giet('boompje', boom, { x: 0.86, y: 0.42, maat: 0.95 }); const kaasbak = kazen();
  groepen.push(groep(fiets(true), fietsen, { ver: 120, zacht: 15, schim: FIETSSCHIM }), groep(bakfiets(), bakken, { ver: 120, zacht: 15, schim: bakschim() }), groep(kaasbak, lading, { stijl: 'goud', ver: 90, zacht: 10, schim: null }), groep(boom.bouw(), lading, { stijl: 'pijpaarde', ver: 90, zacht: 10, schim: null }), groep(vaarboot(), boten, { schim: null, ver: 260 }), groep(snoer(), boten, { schim: null, ver: 160, stijl: 'pijpaarde' }));

  // --- wie iets doet ---
  const doet = (soort: number, draai: number, pose: number, h = 0, voor = 0) => van(soort).map((d): Exemplaar => { const w = d.hoek + kwart + draai, p = naast(d, w, voor, 0); return { x: p.x, y: p.y, w, h, tint: kies(JASSEN, nr++, 6), maat: 1 + 0.06 * kans(nr, 5) + pose }; }).map(e => { wie.push({ x: e.x!, y: e.y!, w: e.w!, v: 'jack', tint: e.tint!, maat: 1 + (pose === POSE.zit ? pose : POSE.staat), hoogte: h, stip: true }); return e; });
  groepen.push(...vakman('colbert', doet(LEEF.hengelaar, 0, POSE.zit), b => { armen(b, [[-0.25, 1.12, 0.06], [-0.05, 1.12, 0.3]], [[0.25, 1.12, 0.06], [0.08, 1.08, 0.24]], MAT.lijf); b.verf([70, 54, 40]).staaf([0.08, 0.62, 0.05], [0.02, 1.02, 1.0], 0.014, 4).staaf([0.02, 1.02, 1.0], [0, 1.72, 3.1], 0.007, 3).verf([220, 220, 216]).staaf([0, 1.72, 3.1], [0, -1.1, 3.25], 0.0035, 3).verf([214, 62, 48]).ring(0, 3.25, 0.03, 0.03, -1.12, -1.03, 5); kruk(b); b.verf([62, 104, 128]).ring(0.5, 0.05, 0.12, 0.15, 0, 0.27, 9).verf([40, 58, 64]).schijf(0.5, 0.22, 0.05, 0.145, 9); }));
  groepen.push(...vakman('trui', doet(LEEF.schilder, 0, POSE.staat), b => { armen(b, [[-0.26, 1.1, 0.05], [-0.16, 1.06, 0.26]], [[0.26, 1.14, 0.1], [0.14, 1.24, 0.38]], MAT.lijf); b.verf([176, 128, 82]).blok(-0.3, 1.05, 0.24, -0.06, 1.066, 0.42).staaf([0.14, 1.25, 0.4], [0.1, 1.3, 0.62], 0.007, 4); for (const [i, c] of ([[200, 60, 48], [236, 180, 62], [52, 96, 140], [240, 238, 230]] as Kleur[]).entries()) b.verf(c).schijf(-0.24 + 0.05 * i, 1.07, 0.33 + 0.03 * (i % 2), 0.02, 6); ezel(b); }));
  groepen.push(...vakman('pet', doet(LEEF.muzikant, 0, POSE.doet), b => { armen(b, [[-0.34, 1.16, 0.04], [-0.27, 1.16, 0.24]], [[0.34, 1.16, 0.04], [0.27, 1.16, 0.24]]); const A = MAT.armR; for (const s of [-1, 1]) b.verf([150, 34, 38], A).blok(Math.min(s * 0.17, s * 0.26), 0.98, 0.15, Math.max(s * 0.17, s * 0.26), 1.36, 0.34).verf([240, 236, 226], A).blok(Math.min(s * 0.2, s * 0.25), 1.0, 0.34, Math.max(s * 0.2, s * 0.25), 1.34, 0.36); for (let i = 0; i < 6; i++) b.verf(i % 2 ? [34, 30, 32] : [196, 160, 92], A).blok(-0.17 + i * 0.057, 1.0 - 0.012 * (i % 2), 0.16 - 0.01 * (i % 2), -0.115 + i * 0.057, 1.34 + 0.012 * (i % 2), 0.33 + 0.01 * (i % 2)); b.verf([52, 44, 42]).ring(0.35, 0.85, 0.2, 0.21, 0, 0.025, 10).ring(0.35, 0.85, 0.12, 0.13, 0.02, 0.12, 10).verf([222, 182, 84]).schijf(0.35, 0.06, 0.85, 0.12, 8); }));
  const langs = doet(LEEF.veger, 0, POSE.doet), greep: [[number, number, number], [number, number, number]][] = [[[-0.24, 1.12, 0.12], [-0.02, 1.02, 0.36]], [[0.27, 1.16, 0.06], [0.1, 1.24, 0.27]]];
  groepen.push(...vakman('trui', langs, b => { armen(b, greep[0], greep[1]); b.verf(HOUT, MAT.armR).staaf([0.12, 1.42, 0.2], [-0.12, 0.12, 0.74], 0.014, 5).verf([186, 146, 82], MAT.armR).net([[0.02, 0.2, 0.035, 0.78, -0.13], [0.14, 0.13, 0.03, 0.74, -0.12]], [-3, -2, -1, 0, 1, 2]); }, { stijl: 'goud' }));
  groepen.push(...vakman('winter', langs, b => { armen(b, greep[0], greep[1]); b.verf(HOUT, MAT.armR).staaf([0.12, 1.42, 0.2], [-0.12, 0.2, 0.7], 0.016, 5).verf([186, 58, 48], MAT.armR).blok(-0.36, 0.02, 0.7, 0.12, 0.3, 0.73).blok(-0.36, 0.02, 0.73, 0.12, 0.04, 0.96); }, { stijl: 'pijpaarde' }));
  groepen.push(...vakman('trui', doet(LEEF.ladder, Math.PI, POSE.doet, 1.86, 0.1), b => { armen(b, [[-0.28, 1.2, 0.12], [-0.17, 1.3, 0.34]], [[0.3, 1.5, 0.16], [0.18, 1.78, 0.36]]); b.verf([236, 214, 96], MAT.armR).blok(0.1, 1.82, 0.38, 0.28, 1.9, 0.44); b.verf([176, 180, 186], MAT.glans); const P = (t: number, x: number): [number, number, number] => [x, -1.86 + 4.7 * t, -0.16 + 0.84 * t]; for (const s of [-1, 1]) b.staaf(P(0, s * 0.21), P(1, s * 0.19), 0.024, 4); for (let i = 1; i < 17; i++) b.staaf(P(i / 17, -0.2), P(i / 17, 0.2), 0.014, 4); b.verf([52, 96, 150]).ring(0.34, 0.24, 0.1, 0.13, 0.95, 1.18, 8).verf(STAAL).staaf([0.22, 1.24, 0.38], [0.34, 1.18, 0.24], 0.008, 3); }));

  // --- roeiboten: dichtbij helemaal, verderop als eenvoudige sloep ---
  const roei = van(LEEF.roeiboot).map((d, i): Exemplaar => ({ x: d.x, y: d.y, h: -1.02, w: d.hoek + kwart, tint: kies(BOOT, i, 18) })), ver = groep(sloep().bouw(), roei.map(e => ({ ...e, h: -1.08, w: e.w! - kwart, maat: 0.74 })), { ver: 130, vanaf: 38, schim: null });
  groepen.push(groep(k.vorm('roeiboot'), roei, { ver: 38, schim: null }), ver);
  // --- alles wat stilstaat: per buurtje en per stijl één vorm ---
  for (const stijl of ['goud', 'pijpaarde'] as const) groepen.push(...buurten(k, leven, langs, poppen, stijl));

  const als = (soort: number, wordt: number) => van(soort).map(d => ({ ...d, soort: wordt }));
  return { wie, groepen: groepen.filter(g => g.plek.length), dieren: [...als(LEEF.duif, 0), ...als(LEEF.meeuw, 1), ...als(LEEF.eend, 2)], plekken: [...van(LEEF.rek).map(d => ({ soort: 2, x: d.x, y: d.y, hoek: d.hoek, extra: Math.round(d.a) })), ...van(LEEF.sloep).map(d => ({ soort: 3, x: d.x, y: d.y, hoek: d.hoek, extra: 0 }))] };
}

const HOKJE = 48;
/** Bankjes, fietsen, bloempotten en katten: samen in één vorm per hokje van 48 meter, met één eenvoudige schaduw. */
function buurten(k: Kist, leven: Ding[], vegers: Exemplaar[], poppen: Exemplaar[], stijl: 'goud' | 'pijpaarde'): Groep[] {
  type Ding2 = { x: number; y: number; zet: (b: Bouwer, s: Bouwer, x: number, z: number) => void }; const dingen: Ding2[] = [], wit = stijl === 'pijpaarde', van = (soort: number) => leven.filter(d => d.soort === soort), kies = <T,>(l: readonly T[], i: number, n: number) => l[Math.floor(kans(i, n) * l.length)];
  const model = (naam: string, soort: number, draai: number, h: number, maat: number, tint: Kleur[] | undefined, delen: [number, number, number, number, number, number][]) => van(soort).forEach((d, i) => dingen.push({ x: d.x, y: d.y, zet: (b, s, x, z) => { k.giet(naam, b, { x, y: h, z, hoek: d.hoek + draai, maat, tint: tint && kies(tint, i, 18) }); s.zet(x, 0, z, d.hoek + draai); for (const m of delen) s.blok(...m, 'o'); } }));
  model('bank', LEEF.bank, 0, 0, 1, undefined, [[-0.88, 0.4, -0.3, 0.88, 0.47, 0.25], [-0.88, 0.45, -0.32, 0.88, 0.85, -0.26], [-0.9, 0, -0.3, -0.82, 0.45, 0.25], [0.82, 0, -0.3, 0.9, 0.45, 0.25]]); model('boei', LEEF.boei, 0, 0, 0.92, undefined, [[-0.07, 0, -0.07, 0.07, 1.45, 0.07], [-0.4, 0.55, -0.05, 0.4, 1.35, 0.08]]);
  model('fiets', LEEF.fiets, kwart, 0, 1, FIETS, [[-0.02, 0.45, -0.4, 0.02, 0.75, 0.4], [-0.02, 0.02, -0.82, 0.02, 0.62, -0.24], [-0.02, 0.02, 0.24, 0.02, 0.62, 0.82], [-0.3, 0.9, 0.3, 0.3, 0.98, 0.36]]); model('kat', LEEF.kat, kwart, 0, 1, VACHT, [[-0.06, 0.12, -0.2, 0.06, 0.26, 0.16], [-0.05, 0.2, 0.12, 0.05, 0.34, 0.25], [-0.05, 0, -0.18, 0.05, 0.14, 0.14]]);
  if (!wit) model('lelies', LEEF.lelies, 0, -1.085, 0.9, undefined, []);
  van(LEEF.bloemen).forEach((d, i) => { const soort = Math.round(d.b); if (wit && soort === 3) return dingen.push({ x: d.x, y: d.y, zet: (b, s, x, z) => { k.giet('boompje', b, { x, z, hoek: d.hoek, maat: 0.95 }); s.zet(x, 0, z).ring(0, 0, 0.27, 0.02, 0.3, 1.7, 5); } }); // in de winter staat er een kerstboompje in de pot
    dingen.push({ x: d.x, y: d.y, zet: (b, s, x, z) => { b.matrix(new Matrix4().makeRotationY(d.hoek + kwart).scale({ x: d.a, y: d.a, z: d.a } as never).setPosition(x, 0, z)); bloempot(b, soort, BLOEI[i % 5]); if (wit) k.giet('boompje', b, { x, y: (soort ? 0.37 : 0.33) * d.a - 0.27, z, hoek: d.hoek, maat: 0.8 + 0.14 * kans(i, 20) }); const w = soort === 1 ? 0.55 : 0.28; s.zet(x, 0, z, d.hoek + kwart).blok(-w * d.a, 0, -0.17, w * d.a, 0.42 * d.a, 0.17, 'o').blok(-w * 0.9 * d.a, 0.42 * d.a, -0.13, w * 0.9 * d.a, (soort === 3 ? 1.5 : 0.85) * d.a, 0.13, 'o'); return s; } }); return 0; });
  if (wit) for (const p of poppen) dingen.push({ x: p.x!, y: p.y!, zet: (b, s, x, z) => { k.giet('sneeuwpop', b, { x, z, hoek: p.w, maat: 1.15 }); s.zet(x, 0, z).ring(0, 0, 0.4, 0.36, 0, 0.7, 6).ring(0, 0, 0.3, 0.2, 0.7, 1.6, 6); } });
  for (const p of vegers) { const w = p.w!; dingen.push({ x: p.x! + Math.sin(w) * 1.25 + Math.cos(w) * 0.2, y: p.y! - Math.cos(w) * 1.25 + Math.sin(w) * 0.2, zet: (b, _, x, z) => { b.zet(x, 0, z, w); hoop(b, wit); } }); }
  const hokjes = new Map<string, Ding2[]>(); for (const d of dingen) { const h = `${Math.floor(d.x / HOKJE)},${Math.floor(d.y / HOKJE)}`; hokjes.set(h, [...(hokjes.get(h) ?? []), d]); }
  return [...hokjes.values()].map(l => { const x = l.reduce((s, d) => s + d.x, 0) / l.length, y = l.reduce((s, d) => s + d.y, 0) / l.length, b = new Bouwer(), s = new Bouwer(); for (const d of l) d.zet(b, s, d.x - x, y - d.y); return groep(b.bouw(), [{ x, y }], { schim: s.bouw(), stijl, straal: 2 + Math.max(...l.map(d => Math.hypot(d.x - x, d.y - y))), ver: 70 }); });
}
/** Een hoopje bij elkaar geveegd blad, of een berg sneeuw. */
function hoop(b: Bouwer, sneeuw: boolean) { b.verf(sneeuw ? [246, 248, 252] : [150, 96, 48]).romp(sneeuw ? [[0, 0.62, 0.5], [0.2, 0.44, 0.36], [0.4, 0.2, 0.18], [0.46, 0.02, 0.02]] : [[0, 0.36, 0.3], [0.08, 0.24, 0.2], [0.15, 0.03, 0.03]], 9); if (!sneeuw) for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.62 * Math.sqrt(kans(i, 17)), y = 0.02 + Math.max(0, 0.15 - r * 0.32), s = 0.05; b.verf(([[204, 132, 48], [172, 92, 44], [222, 170, 72]] as Kleur[])[i % 3]).drie([Math.cos(a) * r - s, y, Math.sin(a) * r], [Math.cos(a) * r + s * 0.6, y + 0.02, Math.sin(a) * r + s], [Math.cos(a) * r + s * 0.6, y + 0.015, Math.sin(a) * r - s]); } }
function bakschim() { const b = new Bouwer(); b.blok(0.42, 0.32, -0.3, 1.42, 0.82, 0.3); for (const [x, r] of [[-0.53, 0.33], [1.52, 0.25]]) for (let i = 0; i < 8; i++) { const p = (i / 8) * 6.2832, q = ((i + 1) / 8) * 6.2832, P = (a: number, s: number): [number, number, number] => [x + Math.cos(a) * s, r + 0.02 + Math.sin(a) * s, 0]; b.vlak(P(p, r - 0.03), P(p, r + 0.02), P(q, r + 0.02), P(q, r - 0.03)); } return b.blok(-0.4, 0.3, -0.02, 0.36, 0.36, 0.02).blok(-0.2, 0.3, -0.02, -0.14, 0.92, 0.02).blok(0.28, 0.3, -0.02, 0.33, 1.02, 0.02).blok(0.28, 1.0, -0.27, 0.32, 1.04, 0.27).bouw(); }

function kruk(b: Bouwer) { b.verf([64, 92, 74], MAT.doek).blok(-0.2, 0.42, -0.2, 0.2, 0.45, 0.16).verf(STAAL); for (const s of [-1, 1]) b.staaf([s * 0.18, 0, -0.18], [s * 0.18, 0.43, 0.14], 0.012, 4).staaf([s * 0.18, 0, 0.14], [s * 0.18, 0.43, -0.18], 0.012, 4); }
/** Een ezel met een klein schilderij van een gracht erop, naar de schilder toe gekeerd. */
function ezel(b: Bouwer) {
  b.verf([158, 112, 70]).staaf([-0.34, 0, 0.72], [-0.05, 1.75, 0.92], 0.017, 4).staaf([0.34, 0, 0.72], [0.05, 1.75, 0.92], 0.017, 4).staaf([0, 0, 1.45], [0, 1.6, 0.93], 0.016, 4).blok(-0.36, 0.86, 0.74, 0.36, 0.9, 0.84);
  const z = (y: number) => 0.775 + (y - 0.9) * 0.115, V = (x0: number, y0: number, x1: number, y1: number, k: Kleur, uit = 0) => b.verf(k).vlak([x1, y0, z(y0) - uit], [x0, y0, z(y0) - uit], [x0, y1, z(y1) - uit], [x1, y1, z(y1) - uit]); b.verf([232, 226, 212]).blok(-0.41, 0.9, 0.79, 0.41, 1.46, 0.81);
  V(-0.4, 0.91, 0.4, 1.45, [236, 206, 158], 0.006); V(-0.4, 0.91, 0.4, 1.08, [92, 122, 134], 0.009); [[-0.4, 0.15, 1.32, [158, 84, 60]], [-0.25, 0.12, 1.38, [198, 158, 112]], [-0.13, 0.14, 1.28, [122, 70, 58]], [0.13, 0.13, 1.3, [176, 104, 70]], [0.26, 0.14, 1.36, [206, 182, 146]]].forEach(e => { const [x, w, h, k] = e as [number, number, number, Kleur]; V(x, 1.08, x + w, h, k, 0.012); b.vlak([x + w, h, z(h) - 0.012], [x, h, z(h) - 0.012], [x + w / 2, h + 0.06, z(h) - 0.005]); }); V(-0.06, 0.95, 0.07, 1.05, [244, 214, 150], 0.012);
}
/** De sloep die rondvaart: met een mast voor het licht en de vlag achterop. */
function vaarboot() { const b = sloep(); b.verf([176, 128, 82]).staaf([-2.42, 0.4, 0.34], [-2.78, 1.42, 0.34], 0.018, 4); const P = (t: number, d: number): [number, number, number] => [-2.6 - 0.18 * t - d * 0.62, 0.92 + 0.5 * t - d * 0.24, 0.34 + 0.05 * Math.sin(d * 5)]; ([[186, 40, 48], [240, 238, 232], [34, 62, 128]] as Kleur[]).forEach((k, i) => { b.verf(k, MAT.doek); for (let d = 0; d < 3; d++) b.vlak(P(1 - (i + 1) / 3, d / 3), P(1 - (i + 1) / 3, (d + 1) / 3), P(1 - i / 3, (d + 1) / 3), P(1 - i / 3, d / 3)); }); return b.bouw(); }
/** In de winter vaart de sloep met lampjes langs het boord. */
function snoer() { const b = new Bouwer(); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const t = i / 10, x = -2.4 + 4.6 * t, w = 0.85 * (t < 0.15 ? 0.72 + t * 1.9 : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.15) / 0.85, 2.6)))); lampje(b, x, 0.5 + 0.14 * t * t, s * w, 0.05); } const P = (t: number): [number, number, number] => [1.9 - 4.62 * t, 2.0 - 0.6 * t - 0.2 * Math.sin(t * Math.PI), 0.34 * t]; b.verf(HOUT).staaf([1.9, 0.4, 0], P(0), 0.02, 4); for (let i = 0; i < 10; i++) { b.verf(STAAL).staaf(P(i / 10), P((i + 1) / 10), 0.006, 3); if (i) lampje(b, ...P(i / 10), 0.055); } return b.bouw(); }
