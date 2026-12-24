// De strook tussen de route en het Stadhuis: weekmarkt met kaas in het gouden uur, ijsbaan met kersthuisjes in pijpaarde.
// Alles staat in één eigen stelsel: `a` loopt langs de strook naar het noorden, `b` naar het Stadhuis toe.
import { Matrix4 } from 'three';
import { LEEG, type Groep, type Spul, type Stijl } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { POSE } from './mensen';
import type { Kist } from './modellen';
import { lampje, vlam } from './lichtjes';
import { ballon, kaas as kaasvorm, REUS, reuzenballen, sneeuwpop } from './rond';
import { gekapt } from './spar';

const M = { x: 30.3, y: 21, hoek: 1.279, a: 18, b: 7.7 }, C = Math.cos(M.hoek), S = Math.sin(M.hoek);
/** Van de strook naar de kaart (oost, noord). */
export const opMarkt = (a: number, b: number): [number, number] => [M.x + a * C + b * S, M.y + a * S - b * C];
export const inMarkt = (x: number, y: number, rand = 0) => { const p = x - M.x, q = y - M.y; return Math.abs(p * C + q * S) < M.a + rand && Math.abs(p * S - q * C) < M.b + rand; };

const NAAR = M.hoek - Math.PI / 2, VAN = M.hoek + Math.PI / 2, LANGS = M.hoek; // kijkrichting: naar het Stadhuis, ervan af, en langs de strook
type Plaats = [a: number, b: number, kijkt: number];
/** Waar de klanten staan. Dezelfde mensen kijken in de winter naar de schaatsers. */
export const KLANTEN: { goud: Plaats; pijpaarde: Plaats }[] = ([
  [[-13.9, -4.1, VAN], [-6.2, 1.35, VAN]], [[-9.4, -4.2, VAN], [-1.9, 1.3, VAN]], [[-8.6, -4.0, VAN + 0.3], [-1.2, 1.4, VAN + 0.4]], [[-3.1, -4.2, VAN], [2.3, 1.3, VAN]], [[6.6, -4.1, VAN], [6.4, 1.35, VAN]], [[12.4, -4.2, VAN], [11.2, 1.3, VAN]],
  [[-6.1, 3.1, NAAR], [4.4, 2.7, NAAR]], [[-0.6, 3.0, NAAR], [3.5, 2.6, NAAR]], [[-1.5, 3.1, NAAR + 0.3], [-5.2, 2.6, NAAR]], [[5.0, 3.0, NAAR], [9.3, 2.7, NAAR]], [[10.4, 3.1, NAAR], [13.4, 2.6, NAAR]], [[15.0, 3.0, NAAR], [14.3, 2.8, NAAR + 0.4]],
  [[-9.2, -6.9, NAAR], [-9.0, -4.6, LANGS]], [[-14.6, -6.9, NAAR], [-9.4, -5.6, LANGS]], [[6.0, -6.9, NAAR], [-1.0, -8.6, NAAR]], [[12.0, -6.9, NAAR], [6.4, -8.6, NAAR]], [[-1.2, 5.9, VAN], [7.2, -8.5, NAAR + 0.2]], [[4.6, 5.9, VAN], [13.0, -8.6, NAAR]],
  [[1.3, -6.0, VAN], [-11.6, -3.2, LANGS]], [[0.4, -6.7, LANGS - 0.6], [-11.4, 0.4, LANGS + 2]], [[2.2, -2.4, NAAR], [-13.6, -1.0, LANGS + 2.6]], [[5.8, -2.3, NAAR], [-14.4, -1.6, LANGS - 0.4]], [[10.9, -0.6, LANGS], [16.9, 0.9, LANGS + 3]], [[-9.1, -2.6, NAAR], [17.2, -4.2, LANGS + 3.1]],
] as [Plaats, Plaats][]).map(([goud, pijpaarde]) => ({ goud, pijpaarde }));

const HOUT: Kleur = [140, 98, 62], KAAS: Kleur[] = [[250, 192, 62], [244, 178, 46], [252, 204, 92], [214, 128, 42]], LAMP: Kleur = [255, 212, 138];
const ZEIL: Kleur[] = [[186, 58, 48], [44, 96, 82], [50, 86, 128], [222, 150, 54]], BALLON: Kleur[] = [[222, 66, 62], [246, 196, 60], [62, 138, 178], [238, 132, 50], [98, 164, 92], [232, 120, 150], [244, 240, 232]];
const WAAR: Kleur[] = [[176, 44, 44], [222, 176, 84], [236, 230, 218], [66, 106, 76], [92, 112, 150]];
export const KERSTBOOM = { x: 31, y: -19, maat: 1.6 }, BAAN = { a: 4, b: -3.6, lang: 24, breed: 8 };

/** De boompjes in het rek vervangen we door echte takken. */
const GROEN = new Set(['516833', 'e9f2fc', '644024']), VUUR = [[-11.6, 1.6], [7.8, 1.6], [-12.9, -5.6]] as const;
/** De vuurkorf die in de winter binnen `ver` meter van deze plek op de kaart staat, als die er is. */
export const vuurBij = (x: number, y: number, ver: number) => VUUR.map(([a, b]) => opMarkt(a, b)).find(v => Math.hypot(v[0] - x, v[1] - y) < ver);
/** Wat er in de winter op de Markt nog meer licht geeft: de vuurkorven en de huisjes. */
export const WINTERLICHT = [...VUUR, ...[-5.5, -0.7, 4.1, 8.9, 13.7].map(a => [a, 3.9] as const)].map(([a, b]) => opMarkt(a, b));

/** Bouwt in kaartmeters ten opzichte van het midden van de strook. `op` zet de bouwer op een plek in de strook. */
class Plein {
  b = new Bouwer(); schim = new Bouwer(); readonly bots = new Bouwer(); private readonly oud = { b: new Bouwer(), schim: new Bouwer() }; private readonly echt = new Map<Spul, number[][]>();
  private readonly k: Kist; readonly kazen: number[][] = []; readonly ballen: Parameters<typeof reuzenballen>[0] = [];
  constructor(k: Kist) { this.k = k; }
  /** Hier komt een echt model te staan. `oud` bouwt de eenvoudige vorm die er staat tot dat binnen is; waar je tegenaan botst verandert nooit. */
  spul(naam: Spul, { x, z, hoek }: { x: number; z: number; hoek: number }, oud: () => void, tint: Kleur = [255, 255, 255]) { this.echt.set(naam, [...(this.echt.get(naam) ?? []), [M.x + x, 0, z - M.y, hoek, ...tint.map(v => v / 255), 1]]); const { b, schim } = this; this.b = this.oud.b; this.schim = this.oud.schim; oud(); this.b = b; this.schim = schim; }
  plek(a: number, b: number, draai = 0, y = 0) { const [x, n] = opMarkt(a, b); return { x: x - M.x, y, z: M.y - n, hoek: M.hoek + draai }; }
  op(a: number, b: number, draai = 0, y = 0) { const p = this.plek(a, b, draai, y); this.b.zet(p.x, y, p.z, p.hoek); return this.b; }
  model(naam: string, a: number, b: number, draai = 0, y = 0, maat = 1, tint?: Kleur) { this.k.giet(naam, this.b, { ...this.plek(a, b, draai, y), maat, tint }); }
  /** Een blok voor de slagschaduw, voor het botsen, of voor allebei. */
  blok(a: number, b: number, draai: number, maten: [number, number, number, number, number, number], voor = 'sb') {
    const p = this.plek(a, b, draai), [x, n] = opMarkt(a, b); if (voor.includes('s')) this.schim.zet(p.x, 0, p.z, p.hoek).blok(...maten, 'o'); if (voor.includes('b')) this.bots.zet(x, 0, -n, p.hoek).blok(...maten, 'o');
  }
  groepen(stijl: Stijl): Groep[] {
    const strook = { plek: new Float32Array([M.x, 0, -M.y, 0]), tint: new Float32Array([1, 1, 1, 1]), stijl, straal: 26, ver: 130 };
    return [{ ...strook, vorm: this.b.bouw(), schim: this.schim.bouw() }, { ...strook, vorm: this.oud.b.bouw(), schim: this.oud.schim.bouw(), wijkt: stijl }, ...(this.kazen.length ? [true, false].map((dicht): Groep => ({ vorm: kaasvorm(dicht), plek: Float32Array.from(this.kazen.flatMap(r => r.slice(0, 4))), tint: Float32Array.from(this.kazen.flatMap(r => r.slice(4))), stijl, schim: null, ...(dicht ? { ver: 15 } : { ver: 130, vanaf: 15 }) })) : []), ...(this.ballen.length ? [{ vorm: reuzenballen(this.ballen), plek: new Float32Array([KERSTBOOM.x, 0, -KERSTBOOM.y, 0]), tint: new Float32Array([1, 1, 1, REUS]), stijl, schim: null, straal: 6, ver: 130 }] : []), ...[...this.echt].map(([spul, l]): Groep => ({ vorm: LEEG, spul, stijl, plek: Float32Array.from(l.flatMap(r => r.slice(0, 4))), tint: Float32Array.from(l.flatMap(r => r.slice(4))) }))];
  }
}

/** De eenvoudige kaas op een kraam, voor zolang het echte model er nog niet is. */
function kaas(b: Bouwer, x: number, y: number, z: number, r: number, h: number, kleur: Kleur) { b.verf(kleur).ring(x, z, r * 0.9, r, y, y + h * 0.3, 8).ring(x, z, r, r * 0.88, y + h * 0.3, y + h, 8, 0.5, true).schijf(x, y + h, z, r * 0.88, 8); }
/** Een lampje. */
export const peer = (b: Bouwer, x: number, y: number, z: number, r = 0.055) => lampje(b, x, y, z, r * 0.8);

/** Een kraam van twee zeilen breed, met onder het zeil twee lampen. De toonbank ligt op 1 m. */
function kraam(p: Plein, a: number, b: number, draai: number, echt: Spul, soort: 'groente' | 'kaas' | 'brood' | 'stof' | 'manden', kleur: Kleur, nr: number) {
  const K = 1.15, kr = (i: number) => ((Math.sin(nr * 91.7 + i * 47.3) * 43758.5453) % 1 + 1) % 1, s = Math.cos(draai) > 0 ? 1 : -1;
  for (const kant of [-1, 1]) { const B = p.op(a + kant * 1.12 * s, b, draai); B.verf([40, 40, 44]).staaf([0, 1.96, 0.18], [0, 2.4, 0.18], 0.006, 3); peer(B, 0, 1.92, 0.18, 0.07); } p.b.zet();
  p.spul(echt, p.plek(a, b, draai), () => { for (const kant of [-1, 1]) {
    const m = a + kant * 1.12 * s; p.model(soort === 'groente' ? 'kraam' : 'kraamleeg', m, b, draai, 0, K, kleur); const B = p.op(m, b, draai);
    if (soort === 'kaas') for (let i = 0; i < 4; i++) { const n = 2 + Math.floor(kr(i + kant) * 3); for (let j = 0; j < n; j++) kaas(B, -0.66 + i * 0.44, 1.03 + j * 0.125, 0.02 + 0.05 * kr(i * 3 + j), 0.2, 0.12, KAAS[(i + j + nr) % 4]); }
    if (soort === 'brood') for (let i = 0; i < 9; i++) { const x = -0.7 + (i % 5) * 0.35, z = i < 5 ? 0.12 : -0.1, y = 1.03 + (i < 5 ? 0 : 0.1); B.verf(([[196, 132, 68], [170, 104, 52], [214, 164, 100]] as Kleur[])[i % 3]).romp([[y, 0.1, 0.08, z, x], [y + 0.07, 0.15, 0.11, z, x], [y + 0.14, 0.03, 0.02, z, x]], 6); }
    if (soort === 'stof') for (let i = 0; i < 6; i++) for (let j = 0; j < 2 + (i % 2); j++) B.verf(([[158, 48, 60], [40, 82, 112], [226, 200, 150], [74, 108, 84], [196, 120, 60], [108, 74, 116]] as Kleur[])[(i * 2 + j + nr) % 6], MAT.doek).blok(-0.82 + i * 0.28, 1.03 + j * 0.09, -0.24, -0.58 + i * 0.28, 1.11 + j * 0.09, 0.24, 'o');
    if (soort === 'manden') for (const i of [-1, 0, 1]) p.model('mand', m + i * 0.5, b, draai + i, 1.03, 0.95);
  }
  p.b.zet(); p.blok(a, b, draai, [-2.25, 2.0, -0.66, 2.25, 2.34, 0.66]); p.blok(a, b, draai, [-2.15, 0, -0.34, 2.15, 1.05, 0.34]); }, kleur);
}

function weekmarkt(k: Kist): Plein {
  const p = new Plein(k), naar = 0, van = Math.PI;
  ([[-14.5, -5.6, naar, 'groentekraam', 'groente'], [-9, -5.6, naar, 'kaaskraam', 'kaas'], [-3.5, -5.6, naar, 'broodkraam', 'brood'], [6.2, -5.6, naar, 'kaaskraam', 'manden'], [11.8, -5.6, naar, 'groentekraam', 'groente'], [-6.5, 4.6, van, 'broodkraam', 'stof'], [-1, 4.6, van, 'kaaskraam', 'kaas'], [4.5, 4.6, van, 'groentekraam', 'groente'], [10, 4.6, van, 'broodkraam', 'brood'], [15.5, 4.6, van, 'kaaskraam', 'manden']] as const).forEach(([a, b, d, e, s], i) => kraam(p, a, b, d, e, s, ZEIL[(i * 3 + (i > 4 ? 1 : 0)) % 4], i));
  // de kaasmarkt: rijen Goudse kazen op houten berries
  for (let r = 0; r < 4; r++) { const b0 = -1.35 + r * 0.82, B = p.op(4, b0); B.verf(HOUT).blok(-4.3, 0.05, -0.27, 4.3, 0.12, 0.27, 'o'); for (let i = 0; i < 17; i++) { const hoog = (i * 7 + r * 5) % 11 < 5 ? 2 : 1; for (let j = 0; j < hoog; j++) { const s = p.plek(i * 0.5 + 0.014 * (((i * 11 + r + j * 3) % 5) - 2) * j, b0 + ((i * 13 + j * 5) % 5) * 0.012); p.kazen.push([M.x + s.x, 0.12 + j * 0.147, s.z - M.y, (i * 2.4 + r + j * 1.3) % 6.28, ...KAAS[(i * 3 + j + r) % 4].map(v => v / 255), 0.975 + 0.012 * ((i * 7 + r * 3 + j) % 5)]); } B.verf([92, 58, 38]).schijf(-4 + i * 0.5, 0.1215, ((i * 13) % 5) * 0.012, 0.246, 14); } }
  p.blok(4, -0.1, 0, [-4.3, 0, -1.6, 4.3, 0.32, 1.6]);
  p.spul('orgel', p.plek(-8.3, -0.4, Math.PI), () => { p.model('orgel', -8.3, -0.4, Math.PI, 0, 1.45); p.blok(-8.3, -0.4, Math.PI, [-1.1, 0, -0.6, 1.2, 2, 0.6]); });
  p.spul('bloemenkar', p.plek(13.2, -0.5, 1.25), () => { p.model('bloemenkar', 13.2, -0.5, 1.25, 0, 1.15); p.blok(13.2, -0.5, 1.25, [-0.55, 0.3, -1.15, 0.55, 1.45, 1.15]); });
  p.spul('wafelkar', p.plek(-15.4, -0.9, 2.4), () => { p.model('notenkar', -15.4, -0.9, 2.4, 0, 1.12); p.blok(-15.4, -0.9, 2.4, [-0.8, 0, -0.4, 0.8, 1.1, 0.4]); p.blok(-15.4, -0.9, 2.4, [-0.3, 2.1, -0.75, 1.2, 2.5, 0.75]); });
  for (const [a, b, d, n] of [[-11.7, -5.3, 0.3, 'kist'], [-11.8, -5.9, 0.1, 'mand'], [-6.2, -5.2, 0.7, 'mand'], [9.0, -5.5, 0.2, 'kist'], [9.05, -4.9, 1.1, 'mand'], [14.6, -5.4, 0.4, 'kist'], [1.9, 4.4, 0.2, 'kist'], [7.2, 4.5, 0.9, 'mand'], [-3.8, 4.4, 0.4, 'kist'], [12.7, 4.3, 0.1, 'kist'], [12.8, 4.9, 1.4, 'mand']] as const) { p.model(n, a, b, d, 0, n === 'mand' ? 1.15 : 0.85); if (n === 'kist') p.model('mand', a, b, d, 0.18, 1); p.blok(a, b, d, [-0.25, 0, -0.25, 0.25, 0.5, 0.25], 's'); }
  const T = p.op(1.62, -5.95); for (let i = 0; i < 11; i++) { const h = i * 2.4, r = 0.16 + 0.24 * ((i * 5) % 7) / 7, x = Math.cos(h) * r, z = Math.sin(h) * r, y = 2.5 + 0.075 * ((i * 4) % 11), q = 0.17; ballon(T, [x, y, z], q, BALLON[i % 7]); T.verf([230, 226, 216]).staaf([0, 1.2, 0], [x, y - q * 1.2, z], 0.004, 3); }
  p.blok(1.62, -5.95, 0, [-0.4, 2.35, -0.4, 0.4, 3.4, 0.4]); return p;
}

function ijsbaan(k: Kist): Plein {
  const p = new Plein(k), { a: A, b: Bm, lang: L, breed: W } = BAAN, B = p.op(A, Bm);
  B.verf([150, 190, 214], MAT.ijs); for (let i = 0; i < L / 4; i++) B.vlak([-L / 2 + i * 4, 0.05, W / 2], [-L / 2 + i * 4 + 4, 0.05, W / 2], [-L / 2 + i * 4 + 4, 0.05, -W / 2], [-L / 2 + i * 4, 0.05, -W / 2]);
  const rand = (a: number, b: number, d: number) => p.model('boarding', a, b, d); for (let i = 0; i < L / 4; i++) for (const s of [-1, 1]) rand(A - L / 2 + 2 + i * 4, Bm + (s * W) / 2, s > 0 ? Math.PI : 0); for (let i = 0; i < W / 4; i++) for (const s of [-1, 1]) rand(A + (s * L) / 2, Bm - W / 2 + 2 + i * 4, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (const s of [-1, 1]) { p.blok(A, Bm + (s * W) / 2, 0, [-L / 2, 0, -0.1, L / 2, 1.18, 0.1]); p.blok(A + (s * L) / 2, Bm, 0, [-0.1, 0, -W / 2, 0.1, 1.18, W / 2]); }
  // masten met lampjes boven de baan
  const mast: [number, number][] = [[-1, -1], [0, -1], [1, -1], [1, 1], [0, 1], [-1, 1]].map(([s, t]) => [A + (s * L) / 2, Bm + t * (W / 2 + 0.15)]), snoer = ([a0, b0]: [number, number], [a1, b1]: [number, number]) => { const l = Math.hypot(a1 - a0, b1 - b0), n = Math.round(l / 0.75), q = p.op(a0, b0, Math.atan2(-(b1 - b0), a1 - a0)), h = (i: number) => 4.3 - 0.75 * 4 * (i / n) * (1 - i / n); for (let i = 0; i < n; i++) { q.verf([40, 40, 44]).staaf([(i / n) * l, h(i), 0], [((i + 1) / n) * l, h(i + 1), 0], 0.012, 3); if (i) peer(q, (i / n) * l, h(i) - 0.09, 0, 0.075); } };
  for (const [a, b] of mast) { p.op(a, b).verf([52, 58, 60], MAT.glans).ring(0, 0, 0.06, 0.045, 0, 4.4, 6).verf(LAMP, MAT.lamp).ring(0, 0, 0.13, 0.13, 4.4, 4.62, 6).ring(0, 0, 0.13, 0.01, 4.62, 4.74, 6); p.blok(a, b, 0, [-0.08, 0, -0.08, 0.08, 4.6, 0.08]); }
  for (let i = 0; i < 6; i++) snoer(mast[i], mast[(i + 1) % 6]); snoer(mast[0], mast[4]); snoer(mast[1], mast[3]); snoer(mast[1], mast[5]); snoer(mast[2], mast[4]);
  for (const [i, a] of [-5.5, -0.7, 4.1, 8.9, 13.7].entries()) { const r = p.op(a, 5.4, Math.PI); for (const s of [-1, 1]) for (let j = 0; j < 11; j++) { const u = 0.17 + j * 0.162; peer(r, s * u, 4.02 - 0.9 * u, 1.54, 0.062); } for (let j = 0; j < 7; j++) peer(r, -1.44 + j * 0.48, 2.2 - 0.05 * (j % 2), 1.71, 0.06); // langs de slinger op de gevel en onder de luifel
    p.spul('kerstkraam', p.plek(a, 5.4, Math.PI), () => { p.model(i === 2 ? 'chocola' : 'kerstkraam', a, 5.4, Math.PI); const q = p.op(a, 5.4, Math.PI); q.verf([112, 68, 32], MAT.lamp).vlak([-1.5, 1.1, 0.25], [1.5, 1.1, 0.25], [1.5, 2.35, 0.25], [-1.5, 2.35, 0.25]); for (const [j, y] of [1.42, 1.86].entries()) { q.verf([74, 50, 34], MAT.den).blok(-1.45, y, 0.27, 1.45, y + 0.04, 0.5); for (let n = 0; n < 8; n++) { const x = -1.25 + n * 0.355, v = 0.07 + 0.035 * ((n * 5 + i + j) % 3); q.verf(WAAR[(n * 3 + i + j * 2) % 5], MAT.den).ring(x, 0.38, v * 0.8, v, y + 0.04, y + 0.04 + v * 1.3, 5).ring(x, 0.38, v, 0, y + 0.04 + v * 1.3, y + 0.04 + v * 2.2, 5); } }
    p.blok(a, 5.4, 0, [-1.8, 0, -1.7, 1.8, 2.7, 1.7]); p.blok(a, 5.4, 0, [-1.3, 2.7, -1.7, 1.3, 3.7, 1.7]); p.blok(a, 5.4, 0, [-0.5, 3.7, -1.7, 0.5, 4.8, 1.7]); }); }
  sneeuwpop(p.b, { ...p.plek(-10.6, -3.9, -1.9), maat: 1.25 }); p.blok(-10.6, -3.9, 0, [-0.45, 0, -0.45, 0.45, 1.75, 0.45]);
  const { x, y, maat } = KERSTBOOM; for (const u of [p.schim.zet(x - M.x, 0, M.y - y), p.bots.zet(x, 0, -y)]) u.ring(0, 0, 0.4, 0.4, 0, 1.4, 5).ring(0, 0, 2.44 * maat, 0.1, 1.2, 9.7 * maat, 9);
  // onder de boom: cadeaus, grote kerstballen, een arrenslee en rendieren van licht
  const bij = (naam: string, r: number, h: number, draai: number, m: number, blok?: [number, number, number, number, number, number]) => { const px = x + Math.cos(h) * r, py = y + Math.sin(h) * r; if (naam) k.giet(naam, p.b, { x: px - M.x, z: M.y - py, hoek: draai, maat: m }); if (blok) { p.schim.zet(px - M.x, 0, M.y - py, draai).blok(...blok, 'o'); p.bots.zet(px, 0, -py, draai).blok(...blok, 'o'); } };
  for (const [naam, r, h, m] of [['cadeaus', 2.1, 0.3, 1.25], ['cadeau', 2.5, 1.15, 1.1], ['cadeaus', 2.2, 2.2, 1.1], ['cadeau', 1.9, 3.1, 0.8], ['cadeaus', 2.3, 4.0, 1.3], ['cadeau', 2.3, 4.9, 1.25], ['cadeaus', 2.2, 5.6, 1.0]] as const) bij(naam, r, h, h * 2, m);
  for (const [r, h, m] of [[4.9, 0.55, 1.05], [5.3, 0.82, 0.8], [5.0, 3.9, 1.0]]) { bij('', r, h, h, m, [-0.4 * m, 0, -0.4 * m, 0.4 * m, m, 0.4 * m]); p.ballen.push({ x: Math.cos(h) * r, z: -Math.sin(h) * r, r: 0.46 * m, hoek: h + 0.9 }); }
  const voor = 2.95; p.spul('slee', { x: x + Math.cos(voor) * 5.1 - M.x, z: M.y - y - Math.sin(voor) * 5.1, hoek: voor }, () => bij('slee', 5.1, voor, voor, 1, [-0.8, 0, -1.4, 0.8, 1.6, 1.4])); for (const [r, h, m] of [[5.9, voor - 0.72, 1.25], [5.4, voor - 1.02, 1.1], [5.6, 5.3, 1.2], [5.2, 5.65, 0.95]]) bij('rendier', r, h, h, m);
  // kerstbomen te koop, een brievenbus voor de kerstman en vuurkorven om je handen te warmen
  p.model('bomenkraam', -12.6, 5.2, Math.PI); p.blok(-12.6, 5.2, 0, [-2, 0, -0.9, 2, 1.1, 0.9]); p.blok(-12.6, 5.2, 0, [-2, 2.5, -1, 2, 3.5, 1]);
  { const { x: rx, z: rz, hoek } = p.plek(-15.9, -0.4, Math.PI / 2); k.giet('bomenrek', p.b, { x: rx, z: rz, hoek }, (_, kl) => !GROEN.has(kl)); gekapt(p.b, new Matrix4().makeRotationY(hoek).setPosition(rx, 0, rz)); } p.blok(-15.9, -0.4, Math.PI / 2, [-2, 0, -1, 2, 1.9, 1]); p.model('brievenbus', -9.4, 4.4, Math.PI, 0, 1.05); p.blok(-9.4, 4.4, 0, [-0.3, 0, -0.3, 0.3, 1.35, 0.3]);
  for (const [a, b] of VUUR) { p.model('vuurkorf', a, b); p.blok(a, b, 0, [-0.3, 0, -0.3, 0.3, 1.2, 0.3]); vlam(p.op(a, b), 0, 0.8, 0, 1.05); }
  return p;
}

/** Schaatsers die rondjes rijden over de baan. */
function schaatsers(): Groep {
  const n = 8, JAS: Kleur[] = [[196, 60, 54], [52, 92, 140], [226, 176, 70], [64, 112, 92], [150, 70, 110], [232, 226, 214], [70, 74, 96], [208, 110, 60]], [x, y] = opMarkt(BAAN.a, BAAN.b);
  return { vorm: LEEG, volk: JAS.map(() => ({ v: 'winter', doet: 'schaatst' })), stijl: 'pijpaarde', plek: new Float32Array(n * 4), tint: Float32Array.from(JAS.flatMap((k, i) => [...k.map(v => v / 255), 0.86 + 0.028 * i + POSE.staat])),
    rond: Float32Array.from(JAS.flatMap((_, i) => [x, -y, 5.2 + 0.72 * i, 0.9 + 0.29 * i, M.hoek, 2.4 + 0.42 * ((i * 5) % 8), i * 2.4])) };
}

export function bouwMarkt(k: Kist): { groepen: Groep[]; bots: Record<'goud' | 'pijpaarde', Float32Array> } {
  const g = weekmarkt(k), w = ijsbaan(k); return { groepen: [...g.groepen('goud'), ...w.groepen('pijpaarde'), schaatsers()], bots: { goud: new Float32Array(g.bots.punten), pijpaarde: new Float32Array(w.bots.punten) } };
}
