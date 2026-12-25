// De Markt van Delft, tussen het Stadhuis en de Nieuwe Kerk: op donderdag staat er de weekmarkt met lange rijen witte kramen, in de winter staan er kersthuisjes rond de grote boom.
// Alles staat in één eigen stelsel: `a` loopt van het Stadhuis naar de kerk, `b` van de noordkant naar de zuidkant. Over het brede pad in het midden vliegen de routes.
import { LEEG, type Groep, type Spul, type Stijl } from '../../stad/aankleding';
import { MAT, type Kleur } from '../../stad/bouwer';
import { vlam } from '../../stad/lichtjes';
import { opMarkt, peer, Plein } from '../../stad/markt';
import type { Kist } from '../../stad/modellen';
import { ballon, sneeuwpop } from '../../stad/rond';
import { KERSTBOOM, MARKT as M } from './plattegrond';
export { inMarkt, opMarkt, peer } from '../../stad/markt';
export { KERSTBOOM } from './plattegrond';

const LANGS = M.hoek, TERUG = M.hoek + Math.PI, ZUID = M.hoek - Math.PI / 2, NOORD = M.hoek + Math.PI / 2; // kijkrichting: naar de kerk, naar het Stadhuis, en naar de zuid- en de noordkant
type Plaats = [a: number, b: number, kijkt: number];
/** Waar de klanten staan; in de winter staan dezelfde mensen bij de kersthuisjes. Twaalf tot en met zeventien staan in het gouden uur achter een kraam, achttien verkoopt ballonnen en eenentwintig maakt een foto (src/stad/volk.ts). */
export const KLANTEN: { goud: Plaats; pijpaarde: Plaats }[] = ([
  [[-25.6, -12.6, NOORD], [-23.4, -5.6, NOORD]], [[-9.8, -12.7, NOORD], [-12.6, -5.7, NOORD]], [[10.8, -12.6, NOORD + 0.3], [-1.6, -5.6, NOORD + 0.2]], [[-20.4, -10.6, ZUID], [3.9, -5.6, NOORD]], [[5.0, -10.7, ZUID], [14.9, -5.7, NOORD]], [[20.6, -10.6, ZUID + 0.2], [25.9, -5.6, NOORD]],
  [[-26.2, -2.9, NOORD], [-8.6, 6.0, ZUID]], [[-15.4, -3.0, NOORD], [-3.1, 5.9, ZUID]], [[-5.0, -2.9, NOORD - 0.3], [2.3, 6.0, ZUID]], [[5.6, -3.1, NOORD], [7.9, 6.1, ZUID]], [[-20.6, 2.4, ZUID], [13.2, 6.9, ZUID]], [[0.4, 2.3, ZUID], [24.3, 6.9, ZUID + 0.3]],
  [[-15.6, -15.8, ZUID], [-24.5, -1.4, TERUG]], [[-10.3, -7.6, NOORD], [-27.3, -1.6, LANGS + 0.5]], [[15.8, -6.0, ZUID], [-10.9, 1.6, LANGS + 2.6]], [[-5.0, 5.4, NOORD], [-13.8, 1.2, LANGS - 0.4]], [[10.3, 7.0, ZUID], [-1.4, 1.9, LANGS + 1]], [[-20.6, 15.8, NOORD], [1.4, 2.6, LANGS + 2.4]],
  [[-36.2, 3.4, TERUG], [-13.2, 12.4, TERUG]], [[-37.0, 3.0, LANGS - 0.4], [-14.6, 5.4, TERUG - 0.5]], [[-0.2, -6.0, ZUID], [-24.8, 5.2, TERUG + 2.4]], [[-40.6, -7.4, LANGS + 0.1], [-39.6, -4.2, LANGS + 0.1]], [[-15.2, 10.0, ZUID], [-27.2, 9.0, LANGS - 0.2]], [[5.2, 12.9, ZUID], [-26.0, 14.8, LANGS + 0.6]],
] as [Plaats, Plaats][]).map(([goud, pijpaarde]) => ({ goud, pijpaarde }));

const HOUT: Kleur = [150, 108, 70], LAMP: Kleur = [255, 212, 138], WIT: Kleur = [246, 245, 238], BLAUW: Kleur = [30, 62, 140], BALLON: Kleur[] = [[222, 66, 62], [246, 196, 60], [62, 138, 178], [238, 132, 50], [98, 164, 92], [232, 120, 150], [244, 240, 232]];
/** Bijna allemaal witte daken, met hier en daar een kleur ertussen. */
const DOEK: Kleur[] = [[240, 238, 230], [240, 238, 230], [232, 230, 222], [240, 238, 230], [54, 92, 156], [240, 238, 230], [236, 234, 226], [58, 112, 88]];
/** De rijen: op welke b, welke kant de kraam op kijkt, en van waar tot waar. Rij twee en drie, en vier en vijf, staan met de rug naar elkaar toe. */
const RIJEN: [b: number, zuid: boolean, van: number, tot: number][] = [[-14.4, true, -31, 31], [-8.9, false, -31, 31], [-4.6, true, -31, 31], [4, false, -31, 7], [8.4, true, -31, 28], [14.4, false, -31, 31]];
const VUUR = [[-25.9, -1.5], [-12.4, 1.4], [0, 2.3], [-33.6, 5.4]] as const, HUISJES: [a: number, b: number, zuid: boolean][] = [...[-28.9, -23.4, -17.9, -12.4, -6.9, -1.4, 4.1, 9.6, 15.1, 20.6, 26.1].map((a): [number, number, boolean] => [a, -8.2, true]), ...[-8.4, -2.9, 2.6, 8.1].map((a): [number, number, boolean] => [a, 8.6, false]), ...[13.6, 19.1, 24.6].map((a): [number, number, boolean] => [a, 9.5, false])];
/** De vuurkorf die in de winter binnen `ver` meter van deze plek op de kaart staat, als die er is. */
export const vuurBij = (x: number, y: number, ver: number) => VUUR.map(([a, b]) => opMarkt(a, b)).find(v => Math.hypot(v[0] - x, v[1] - y) < ver);
/** Wat er in de winter op de Markt nog meer licht geeft: de vuurkorven en de huisjes. */
export const WINTERLICHT = [...VUUR.map(([a, b]) => opMarkt(a, b)), ...HUISJES.map(([a, b, zuid]) => opMarkt(a, b + (zuid ? 1.6 : -1.6)))];

const kans = (n: number, k: number) => { const v = Math.sin(n * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };

/** Een kraam van twee zeilen breed. Zolang het echte model er nog niet is staat er een tafel met een dak. */
function kraam(p: Plein, a: number, b: number, draai: number, echt: Spul, kleur: Kleur) {
  const B = p.op(a, b, draai); for (const x of [-1.05, 1.05]) { B.verf([40, 40, 44]).staaf([x, 1.96, 0.18], [x, 2.4, 0.18], 0.006, 3); peer(B, x, 1.92, 0.18, 0.07); } B.zet();
  p.spul(echt, p.plek(a, b, draai), () => { const O = p.op(a, b, draai); O.verf(HOUT).blok(-2.15, 0.1, -0.34, 2.15, 1, 0.34, 'o').verf(kleur, MAT.doek).vlak([-2.3, 2.05, 0.95], [2.3, 2.05, 0.95], [2.3, 2.5, 0], [-2.3, 2.5, 0]).vlak([2.3, 2.05, -0.95], [-2.3, 2.05, -0.95], [-2.3, 2.5, 0], [2.3, 2.5, 0]).verf([96, 96, 98]); for (const x of [-2.2, 0, 2.2]) for (const z of [-0.8, 0.8]) O.staaf([x, 0, z], [x, 2.15, z], 0.02, 4);
    p.blok(a, b, draai, [-2.25, 2, -0.66, 2.25, 2.34, 0.66]); p.blok(a, b, draai, [-2.15, 0, -0.34, 2.15, 1.05, 0.34]); }, kleur);
}

/** Een kraam vol Delfts blauw: vazen, kannen en borden, wit met blauwe banden en een blauw randje. */
function aardewerk(p: Plein, a: number, b: number, draai: number, nr: number) {
  const K = 1.15, s = Math.cos(draai) > 0 ? 1 : -1; for (const kant of [-1, 1]) { p.model('kraamleeg', a + kant * 1.12 * s, b, draai, 0, K, [240, 240, 236]); const B = p.op(a + kant * 1.12 * s, b, draai);
    B.verf([232, 236, 242], MAT.doek).blok(-1.02, 0.3, 0.36, 1.02, 1.035, 0.375).verf(BLAUW, MAT.doek).blok(-1.02, 0.42, 0.372, 1.02, 0.5, 0.38); peer(B, 0, 1.92, 0.18, 0.07);
    for (let i = 0; i < 9; i++) { const r = kans(nr * 9 + i, kant + 3), x = -0.88 + i * 0.22, z = i % 2 ? 0.12 : -0.16, y = 1.04, R = 0.055 + 0.035 * r, h = 0.2 + 0.22 * kans(i + nr, kant + 5);
      if (i % 4 === 3) { B.verf(WIT, MAT.glans).rondel(x, y + 0.15, z, 0.14, 16).verf(BLAUW, MAT.glans); const n = 16; for (let j = 0; j < n; j++) { const [t, u] = [j, j + 1].map(q => (q / n) * 2 * Math.PI), P = (w: number, q: number): [number, number, number] => [x + Math.cos(w) * q, y + 0.15 + Math.sin(w) * q, z + 0.004]; B.vlak(P(t, 0.105), P(t, 0.142), P(u, 0.142), P(u, 0.105)); } B.rondel(x, y + 0.15, z + 0.004, 0.045, 7); continue; }
      const ring = (c: Kleur, y0: number, y1: number, r0: number, r1: number) => B.verf(c, MAT.glans).ring(x, z, r0, r1, y + h * y0, y + h * y1, 10, 0, true); ring(BLAUW, 0, 0.06, R * 0.62, R * 0.6); ring(WIT, 0.06, 0.36, R * 0.6, R); ring(BLAUW, 0.36, 0.48, R, R * 0.99); ring(WIT, 0.48, 0.72, R * 0.99, R * 0.5); ring(BLAUW, 0.72, 0.77, R * 0.5, R * 0.42); ring(WIT, 0.77, 0.95, R * 0.42, R * 0.46); ring(BLAUW, 0.95, 1, R * 0.5, R * 0.62); }
  } p.b.zet(); p.blok(a, b, draai, [-2.25, 2, -0.66, 2.25, 2.34, 0.66]); p.blok(a, b, draai, [-2.15, 0, -0.34, 2.15, 1.05, 0.34]);
}

function weekmarkt(k: Kist): Plein {
  const p = new Plein(k); let nr = 0; RIJEN.forEach(([b, zuid, van, tot], r) => { for (let a = van; a <= tot; a += 5.15, nr++) {
    if (kans(nr, 1) < 0.1) { for (const [d, n] of [[-1.2, 'kist'], [-0.4, 'mand'], [0.9, 'kist']] as const) { p.model(n, a + d, b, d, 0, n === 'mand' ? 1.15 : 0.85); if (n === 'kist') p.model('mand', a + d, b, d, 0.18, 1); } continue; } // een open plek met kisten
    const draai = zuid ? 0 : Math.PI; if ((r === 2 && Math.abs(a - 10.2) < 1.5) || (r === 1 && Math.abs(a + 15.55) < 1.5)) { aardewerk(p, a, b, draai, nr); continue; }
    kraam(p, a, b, draai, (['groentekraam', 'broodkraam', 'kaaskraam', 'groentekraam', 'broodkraam'] as const)[Math.floor(kans(nr, 2) * 5)], DOEK[Math.floor(kans(nr, 3) * DOEK.length)]); if (kans(nr, 4) < 0.4) { p.model(kans(nr, 5) < 0.5 ? 'kist' : 'mand', a + 2.5, b, nr, 0, 0.9); p.blok(a + 2.5, b, 0, [-0.25, 0, -0.25, 0.25, 0.5, 0.25], 's'); } } });
  p.spul('orgel', p.plek(-34.6, -1.4, -Math.PI / 2), () => { p.model('orgel', -34.6, -1.4, -Math.PI / 2, 0, 1.45); p.blok(-34.6, -1.4, -Math.PI / 2, [-1.1, 0, -0.6, 1.2, 2, 0.6]); });
  p.spul('bloemenkar', p.plek(33.9, -8.4, 1.25), () => { p.model('bloemenkar', 33.9, -8.4, 1.25, 0, 1.15); p.blok(33.9, -8.4, 1.25, [-0.55, 0.3, -1.15, 0.55, 1.45, 1.15]); });
  p.spul('wafelkar', p.plek(-33.8, 11.4, -1.2), () => { p.model('notenkar', -33.8, 11.4, -1.2, 0, 1.12); p.blok(-33.8, 11.4, -1.2, [-0.8, 0, -0.4, 0.8, 1.1, 0.4]); p.blok(-33.8, 11.4, -1.2, [-0.3, 2.1, -0.75, 1.2, 2.5, 0.75]); });
  const T = p.op(-36.2, 3.4); for (let i = 0; i < 11; i++) { const h = i * 2.4, r = 0.16 + (0.24 * ((i * 5) % 7)) / 7, x = Math.cos(h) * r, z = Math.sin(h) * r, y = 2.5 + 0.075 * ((i * 4) % 11), q = 0.17; ballon(T, [x, y, z], q, BALLON[i % 7]); T.verf([230, 226, 216]).staaf([0, 1.2, 0], [x, y - q * 1.2, z], 0.004, 3); }
  p.blok(-36.2, 3.4, 0, [-0.4, 2.35, -0.4, 0.4, 3.4, 0.4]); return p;
}

function kerstmarkt(k: Kist): Plein {
  const p = new Plein(k);
  HUISJES.forEach(([a, b, zuid], i) => { const draai = zuid ? 0 : Math.PI, r = p.op(a, b, draai); for (const s of [-1, 1]) for (let j = 0; j < 11; j++) { const u = 0.17 + j * 0.162; peer(r, s * u, 4.02 - 0.9 * u, 1.54, 0.062); } for (let j = 0; j < 7; j++) peer(r, -1.44 + j * 0.48, 2.2 - 0.05 * (j % 2), 1.71, 0.06); r.zet(); // langs de slinger op de gevel en onder de luifel
    p.spul('kerstkraam', p.plek(a, b, draai), () => { p.op(a, b, draai).verf([124, 84, 52], MAT.den).blok(-1.6, 0, -1.4, 1.6, 2.5, 1.2, 'o').verf([112, 68, 32], MAT.lamp).vlak([-1.5, 1.1, 1.21], [1.5, 1.1, 1.21], [1.5, 2.2, 1.21], [-1.5, 2.2, 1.21]).verf([238, 242, 248]).vlak([0, 4.2, 1.6], [0, 4.2, -1.6], [-1.9, 2.4, -1.6], [-1.9, 2.4, 1.6]).vlak([0, 4.2, -1.6], [0, 4.2, 1.6], [1.9, 2.4, 1.6], [1.9, 2.4, -1.6]);
      p.blok(a, b, 0, [-1.8, 0, -1.7, 1.8, 2.7, 1.7]); p.blok(a, b, 0, [-1.3, 2.7, -1.7, 1.3, 3.7, 1.7]); p.blok(a, b, 0, [-0.5, 3.7, -1.7, 0.5, 4.8, 1.7]); }, i % 3 === 1 ? [226, 232, 244] : [255, 255, 255]); });
  // snoeren met lampjes kriskras boven het pad, laag genoeg om eroverheen te vliegen
  const palen: [number, number][] = [-31, -24.5, -18, -11.5, -5, 1.5].flatMap((a, i): [number, number][] => [[a, i % 2 ? 4.6 : -4.6]]), snoer = ([a0, b0]: [number, number], [a1, b1]: [number, number]) => { const l = Math.hypot(a1 - a0, b1 - b0), n = Math.round(l / 0.7), q = p.op(a0, b0, Math.atan2(-(b1 - b0), a1 - a0)), h = (i: number) => 4.2 - 0.6 * 4 * (i / n) * (1 - i / n); for (let i = 0; i < n; i++) { q.verf([40, 40, 44]).staaf([(i / n) * l, h(i), 0], [((i + 1) / n) * l, h(i + 1), 0], 0.012, 3); if (i) peer(q, (i / n) * l, h(i) - 0.09, 0, 0.075); } };
  for (const [a, b] of palen) { p.op(a, b).verf([30, 56, 48], MAT.glans).ring(0, 0, 0.06, 0.045, 0, 4.3, 6).verf(LAMP, MAT.lamp).ring(0, 0, 0.13, 0.13, 4.3, 4.52, 6).ring(0, 0, 0.13, 0.01, 4.52, 4.64, 6); p.blok(a, b, 0, [-0.08, 0, -0.08, 0.08, 4.5, 0.08]); } palen.forEach((q, i) => i && snoer(palen[i - 1], q));
  sneeuwpop(p.b, { ...p.plek(-31.8, 1.2, 1.4), maat: 1.25 }); p.blok(-31.8, 1.2, 0, [-0.45, 0, -0.45, 0.45, 1.75, 0.45]);
  // onder de boom: cadeaus, grote kerstballen, een arrenslee en rendieren van licht
  const { x, y, maat } = KERSTBOOM; for (const u of [p.schim.zet(x - M.x, 0, M.y - y), p.bots.zet(x, 0, -y)]) u.ring(0, 0, 0.4, 0.4, 0, 1.4, 5).ring(0, 0, 2.44 * maat, 0.1, 1.2, 9.7 * maat, 9);
  const bij = (naam: string, r: number, h: number, draai: number, m: number, blok?: [number, number, number, number, number, number]) => { const px = x + Math.cos(h) * r, py = y + Math.sin(h) * r; if (naam) k.giet(naam, p.b, { x: px - M.x, z: M.y - py, hoek: draai, maat: m }); if (blok) { p.schim.zet(px - M.x, 0, M.y - py, draai).blok(...blok, 'o'); p.bots.zet(px, 0, -py, draai).blok(...blok, 'o'); } };
  for (const [naam, r, h, m] of [['cadeaus', 2.1, 0.3, 1.25], ['cadeau', 2.5, 1.15, 1.1], ['cadeaus', 2.2, 2.2, 1.1], ['cadeau', 1.9, 3.1, 0.8], ['cadeaus', 2.3, 4.0, 1.3], ['cadeau', 2.3, 4.9, 1.25], ['cadeaus', 2.2, 5.6, 1.0]] as const) bij(naam, r, h, h * 2, m);
  for (const [r, h, m] of [[4.9, 2.55, 1.05], [5.3, 2.82, 0.8], [5.0, 5.6, 1.0]]) { bij('', r, h, h, m, [-0.4 * m, 0, -0.4 * m, 0.4 * m, m, 0.4 * m]); p.ballen.push({ x: Math.cos(h) * r, z: -Math.sin(h) * r, r: 0.46 * m, hoek: h + 0.9 }); }
  const voor = 1.1; p.spul('slee', { x: x + Math.cos(voor) * 5.4 - M.x, z: M.y - y - Math.sin(voor) * 5.4, hoek: voor }, () => bij('slee', 5.4, voor, voor, 1, [-0.8, 0, -1.4, 0.8, 1.6, 1.4])); for (const [r, h, m] of [[6.2, voor - 0.7, 1.25], [5.7, voor - 1.02, 1.1], [5.6, 4.3, 1.2], [5.2, 4.7, 0.95]]) bij('rendier', r, h, h, m);
  p.model('bomenkraam', 1.2, 15.4, Math.PI); p.blok(1.2, 15.4, 0, [-2, 0, -0.9, 2, 1.1, 0.9]); p.blok(1.2, 15.4, 0, [-2, 2.5, -1, 2, 3.5, 1]); p.model('brievenbus', -5.6, 7.6, Math.PI, 0, 1.05); p.blok(-5.6, 7.6, 0, [-0.3, 0, -0.3, 0.3, 1.35, 0.3]);
  for (const [a, b] of VUUR) { p.model('vuurkorf', a, b); p.blok(a, b, 0, [-0.3, 0, -0.3, 0.3, 1.2, 0.3]); vlam(p.op(a, b), 0, 0.8, 0, 1.05); }
  return p;
}

/** De bloemenmarkt op de Brabantse Turfmarkt: karren vol bloemen langs de kant. */
const BLOEMEN: [x: number, y: number, hoek: number][] = [[-206.5, 152, 1.9], [-203.8, 143.4, 2.1], [-212.6, 118, -1.2], [-205.4, 109, 1.8]];

export function bouwMarkt(k: Kist): { groepen: Groep[]; bots: Record<Stijl, Float32Array> } {
  const g = weekmarkt(k), w = kerstmarkt(k), n = BLOEMEN.length;
  return { groepen: [...g.groepen('goud', 44, 190), ...w.groepen('pijpaarde', 44, 190), { vorm: LEEG, spul: 'bloemenkar', stijl: 'goud', plek: Float32Array.from(BLOEMEN.flatMap(([x, y, h]) => [x, 0, -y, h])), tint: new Float32Array(n * 4).fill(1) }], bots: { goud: new Float32Array(g.bots.punten), pijpaarde: new Float32Array(w.bots.punten) } };
}
