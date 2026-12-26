// Het grote plein van het Gouweplein: in het gouden uur staat er een kleine weekmarkt, in de winter liggen er twee curlingbanen met een kerstboom en huisjes ernaast. In januari wordt hier echt om de curlingcup gespeeld.
// `a` loopt naar het oosten en `b` naar het zuiden, vanaf het midden van MARKT. De eerste route komt op drie meter hoogte langs y = -79, dus daar blijft het vrij.
import type { Groep, Spul, Stijl } from '../../stad/aankleding';
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import { vlam } from '../../stad/lichtjes';
import { opMarkt, peer, Plein } from '../../stad/markt';
import type { Kist } from '../../stad/modellen';
import { ballon, sneeuwpop } from '../../stad/rond';
import { BAAN, KERSTBOOM, MARKT as M } from './plattegrond';
export { inMarkt, opMarkt, peer } from '../../stad/markt';
export { KERSTBOOM } from './plattegrond';

type Plaats = [a: number, b: number, kijkt: number];
const OOST = 0, NOORD = Math.PI / 2, WEST = Math.PI, ZUID = -Math.PI / 2, op = (x: number, y: number, kijkt: number): Plaats => [x - M.x, M.y - y, kijkt];
/** Waar de klanten staan; in de winter staan dezelfde mensen bij de curlingbaan en de huisjes. Twaalf tot en met zeventien staan in het gouden uur achter een kraam, achttien verkoopt ballonnen en eenentwintig maakt een foto (src/stad/volk.ts). */
export const KLANTEN: { goud: Plaats; pijpaarde: Plaats }[] = ([
  [op(-380.9, -74.3, NOORD), op(-381.9, -71.2, OOST)], [op(-375.6, -74.4, NOORD), op(-382, -74.6, OOST + 0.2)], [op(-374.3, -74.3, NOORD - 0.2), op(-381.9, -75.7, OOST)], [op(-369.4, -74.4, NOORD), op(-363.9, -74.9, WEST)], [op(-370.4, -74.5, NOORD + 0.3), op(-363.8, -73.6, WEST)], [op(-389.6, -84.2, ZUID), op(-388.6, -84.0, ZUID)],
  [op(-366.9, -84.2, ZUID), op(-366.1, -84.0, ZUID)], [op(-361.8, -84.1, ZUID), op(-361.9, -84.1, ZUID)], [op(-360.8, -84.2, ZUID - 0.3), op(-360.9, -84.0, ZUID - 0.2)], [op(-356.4, -84.2, ZUID), op(-355.7, -84.0, ZUID)], [op(-355.5, -84.1, ZUID - 0.2), op(-374.6, -68.6, ZUID)], [op(-367.6, -67.7, ZUID), op(-368.4, -68.6, ZUID + 0.2)],
  [op(-379.7, -71.1, ZUID), op(-375.9, -68.8, ZUID)], [op(-374.6, -71.1, ZUID), op(-366.6, -68.6, ZUID)], [op(-369.8, -71.0, ZUID), op(-370.2, -68.5, ZUID)], [op(-388.8, -87.8, NOORD), op(-398.4, -72.8, WEST)], [op(-361.2, -87.7, NOORD), op(-398.5, -74.4, WEST + 0.3)], [op(-356.0, -87.7, NOORD), op(-399.2, -75.6, NOORD + 0.6)],
  [op(-400.9, -78.4, OOST), op(-364, -71.2, WEST)], [op(-400.3, -79.7, NOORD), op(-382, -72.6, OOST)], [op(-374.4, -76.0, NOORD), op(-387.2, -83.9, NOORD + 0.5)], [op(-364.3, -77.1, WEST + 0.3), op(-363.7, -78.2, NOORD + 0.8)], [op(-383.2, -85.0, WEST), op(-352.9, -84.6, NOORD)], [op(-369.6, -67.4, WEST), op(-371.6, -68.7, ZUID)],
] as [Plaats, Plaats][]).map(([goud, pijpaarde]) => ({ goud, pijpaarde }));

const HOUT: Kleur = [150, 108, 70], LAMP: Kleur = [255, 212, 138], GRANIET: Kleur = [112, 114, 118], ROOD: Kleur = [206, 48, 42], GEEL: Kleur = [244, 196, 44], BLAUW: Kleur = [42, 92, 176], WIT: Kleur = [244, 246, 246];
const BALLON: Kleur[] = [[222, 66, 62], [246, 196, 60], [62, 138, 178], [238, 132, 50], [98, 164, 92], [232, 120, 150], [244, 240, 232]];
/** De kramen: waar, of ze naar het zuiden kijken, wat ze verkopen en de kleur van het zeil. */
const KRAMEN: [x: number, y: number, zuid: boolean, wat: Spul, zeil: Kleur][] = [[-380, -72.6, true, 'groentekraam', [54, 118, 78]], [-374.85, -72.6, true, 'kaaskraam', [240, 238, 230]], [-369.7, -72.6, true, 'broodkraam', [196, 62, 50]], [-367.4, -69.4, false, 'groentekraam', [240, 238, 230]], [-389, -86.2, false, 'broodkraam', [232, 158, 52]], [-366.5, -86.1, false, 'groentekraam', [54, 92, 156]], [-361.3, -86.1, false, 'kaaskraam', [240, 238, 230]], [-356.1, -86.1, false, 'broodkraam', [54, 118, 78]]];
const HUISJES: [x: number, y: number][] = [[-389, -86.2], [-366.5, -86.1], [-361.3, -86.1], [-356.1, -86.1]], VUUR: [x: number, y: number][] = [[-380.8, -84.6], [-370.9, -83.9], [-399.6, -80.6]];
/** De vuurkorf die in de winter binnen `ver` meter van deze plek op de kaart staat, als die er is. */
export const vuurBij = (x: number, y: number, ver: number): [number, number] | undefined => VUUR.find(v => Math.hypot(v[0] - x, v[1] - y) < ver);
/** Wat er in de winter op het plein nog meer licht geeft: de vuurkorven, de huisjes en de lampjes boven de baan. */
export const WINTERLICHT: [number, number][] = [...VUUR, ...HUISJES.map(([x, y]): [number, number] => [x, y + 1.6]), ...[-5, 5].map((d): [number, number] => opMarkt(BAAN.a + d, BAAN.b))];

const bij = (p: Plein, x: number, y: number, draai = 0): Bouwer => p.op(x - M.x, M.y - y, draai);
/** Een kraam van twee zeilen breed. Zolang het echte model er nog niet is staat er een tafel met een dak. */
function kraam(p: Plein, x: number, y: number, draai: number, echt: Spul, kleur: Kleur) {
  const [a, b] = [x - M.x, M.y - y], B = p.op(a, b, draai); for (const u of [-1.05, 1.05]) { B.verf([40, 40, 44]).staaf([u, 1.96, 0.18], [u, 2.4, 0.18], 0.006, 3); peer(B, u, 1.92, 0.18, 0.07); } B.zet();
  p.spul(echt, p.plek(a, b, draai), () => { const O = p.op(a, b, draai); O.verf(HOUT).blok(-2.15, 0.1, -0.34, 2.15, 1, 0.34, 'o').verf(kleur, MAT.doek).vlak([-2.3, 2.05, 0.95], [2.3, 2.05, 0.95], [2.3, 2.5, 0], [-2.3, 2.5, 0]).vlak([2.3, 2.05, -0.95], [-2.3, 2.05, -0.95], [-2.3, 2.5, 0], [2.3, 2.5, 0]).verf([96, 96, 98]); for (const u of [-2.2, 0, 2.2]) for (const z of [-0.8, 0.8]) O.staaf([u, 0, z], [u, 2.15, z], 0.02, 4);
    p.blok(a, b, draai, [-2.25, 2, -0.66, 2.25, 2.34, 0.66]); p.blok(a, b, draai, [-2.15, 0, -0.34, 2.15, 1.05, 0.34]); }, kleur);
}

function weekmarkt(k: Kist): Plein {
  const p = new Plein(k); for (const [x, y, zuid, wat, zeil] of KRAMEN) kraam(p, x, y, zuid ? 0 : Math.PI, wat, zeil);
  for (const [x, y, d, n] of [[-377.4, -72.9, 0.3, 'kist'], [-377.5, -72.2, 0.1, 'mand'], [-372.3, -72.8, 0.7, 'mand'], [-363.9, -86, 0.2, 'kist'], [-358.7, -85.9, 1.1, 'mand'], [-386.4, -86.1, 0.4, 'kist'], [-364.8, -69.7, 0.2, 'kist']] as const) { const [a, b] = [x - M.x, M.y - y]; p.model(n, a, b, d, 0, n === 'mand' ? 1.15 : 0.85); if (n === 'kist') p.model('mand', a, b, d, 0.18, 1); p.blok(a, b, d, [-0.25, 0, -0.25, 0.25, 0.5, 0.25], 's'); }
  const los = (naam: Spul, oud: string, x: number, y: number, draai: number, maat: number, ...blok: [number, number, number, number, number, number][]) => { const [a, b] = [x - M.x, M.y - y]; p.spul(naam, p.plek(a, b, draai), () => { p.model(oud, a, b, draai, 0, maat); for (const q of blok) p.blok(a, b, draai, q); }); };
  los('wafelkar', 'notenkar', -402.4, -73.2, 0.75, 1.12, [-0.8, 0, -0.4, 0.8, 1.1, 0.4], [-0.3, 2.1, -0.75, 1.2, 2.5, 0.75]); los('bloemenkar', 'bloemenkar', -384.4, -86.2, 1.5, 1.15, [-0.55, 0.3, -1.15, 0.55, 1.45, 1.15]);
  const T = bij(p, -400.9, -78.4); for (let i = 0; i < 11; i++) { const h = i * 2.4, r = 0.16 + (0.24 * ((i * 5) % 7)) / 7, x = Math.cos(h) * r, z = Math.sin(h) * r, y = 2.5 + 0.075 * ((i * 4) % 11), q = 0.17; ballon(T, [x, y, z], q, BALLON[i % 7]); T.verf([230, 226, 216]).staaf([0, 1.2, 0], [x, y - q * 1.2, z], 0.004, 3); }
  p.blok(-400.9 - M.x, M.y + 78.4, 0, [-0.4, 2.35, -0.4, 0.4, 3.4, 0.4]); return p;
}

/** Een gekleurde ring op het ijs. */
const krans = (b: Bouwer, x: number, z: number, r0: number, r1: number, kleur: Kleur, n = 28) => { b.verf(kleur, MAT.dier); for (let i = 0; i < n; i++) { const [u, v] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI], P = (w: number, r: number): [number, number, number] => [x + Math.cos(w) * r, 0.062, z + Math.sin(w) * r]; b.vlak(P(v, r1), P(u, r1), P(u, r0), P(v, r0)); } };
/** Een curlingsteen: graniet met een gekleurde greep. */
function steen(b: Bouwer, x: number, z: number, kleur: Kleur, draai = 0) {
  b.verf(GRANIET, MAT.dier).ring(x, z, 0.1, 0.145, 0.06, 0.095, 12, 0, true).ring(x, z, 0.145, 0.145, 0.095, 0.13, 12, 0, true).ring(x, z, 0.145, 0.09, 0.13, 0.17, 12, 0, true); const c = Math.cos(draai), s = Math.sin(draai); b.verf(kleur, MAT.dier).schijf(x, 0.172, z, 0.088, 10).staaf([x, 0.17, z], [x, 0.225, z], 0.022, 5).staaf([x, 0.225, z], [x + c * 0.13, 0.235, z + s * 0.13], 0.02, 5);
}
/** Stenen per baan: hoe ver van het midden, hoe ver opzij, en welke kleur. */
const STENEN: [u: number, z: number, rood: boolean][][] = [[[-5.3, 0.2, true], [-5.9, -0.5, false], [-4.6, 0.7, true], [-6.3, 0.6, false], [-5.0, -0.95, true], [5.7, 0.35, false]], [[5.4, -0.15, false], [5.0, 0.55, true], [6.1, -0.6, true], [4.3, -0.5, false], [-5.6, 0.8, true], [6.4, 0.75, false], [-6.6, -1.2, false], [-6.6, -0.9, true]]];

function curling(k: Kist): Plein {
  const p = new Plein(k), { a: A, b: Bm, lang: L, breed: W } = BAAN, B = p.op(A, Bm);
  B.verf([170, 204, 224], MAT.ijs); for (let i = 0; i < L / 4; i++) B.vlak([-L / 2 + i * 4, 0.05, W / 2], [-L / 2 + i * 4 + 4, 0.05, W / 2], [-L / 2 + i * 4 + 4, 0.05, -W / 2], [-L / 2 + i * 4, 0.05, -W / 2]);
  for (const [i, z] of [-W / 4, W / 4].entries()) { // twee banen met aan elke kant een huis: blauw, wit, rood en een witte knoop
    for (const s of [-1, 1]) { const x = s * (L / 2 - 2.4); krans(B, x, z, 0.98, 1.5, BLAUW); krans(B, x, z, 0.5, 0.98, WIT); krans(B, x, z, 0.17, 0.5, ROOD); krans(B, x, z, 0.001, 0.17, WIT, 12); B.verf(ROOD, MAT.dier).vlak([s * 2.6 - 0.05, 0.06, z + 1.85], [s * 2.6 + 0.05, 0.06, z + 1.85], [s * 2.6 + 0.05, 0.06, z - 1.85], [s * 2.6 - 0.05, 0.06, z - 1.85]); }
    B.verf([70, 78, 88], MAT.dier).vlak([-L / 2 + 0.4, 0.058, z + 0.02], [L / 2 - 0.4, 0.058, z + 0.02], [L / 2 - 0.4, 0.058, z - 0.02], [-L / 2 + 0.4, 0.058, z - 0.02]); STENEN[i].forEach(([u, zij, rood], j) => steen(B, u, z + zij, rood ? ROOD : GEEL, j * 1.7)); }
  B.verf([232, 238, 244]).blok(-L / 2 + 0.2, 0.05, -0.09, L / 2 - 0.2, 0.17, 0.09, 'o');
  const rand = (a: number, b: number, d: number) => p.model('boarding', a, b, d); for (let i = 0; i < L / 4; i++) for (const s of [-1, 1]) rand(A - L / 2 + 2 + i * 4, Bm + (s * W) / 2, s > 0 ? Math.PI : 0); for (let i = 0; i < W / 4; i++) for (const s of [-1, 1]) rand(A + (s * L) / 2, Bm - W / 2 + 2 + i * 4, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (const s of [-1, 1]) { p.blok(A, Bm + (s * W) / 2, 0, [-L / 2, 0, -0.1, L / 2, 1.18, 0.1]); p.blok(A + (s * L) / 2, Bm, 0, [-0.1, 0, -W / 2, 0.1, 1.18, W / 2]); }
  // masten met lampjes boven de banen, en slingers eroverheen
  const mast: [number, number][] = [[-1, -1], [0, -1], [1, -1], [1, 1], [0, 1], [-1, 1]].map(([s, t]) => [A + (s * L) / 2, Bm + t * (W / 2 + 0.12)]), snoer = ([a0, b0]: [number, number], [a1, b1]: [number, number]) => { const l = Math.hypot(a1 - a0, b1 - b0), n = Math.round(l / 0.7), q = p.op(a0, b0, Math.atan2(-(b1 - b0), a1 - a0)), h = (i: number) => 4 - 0.6 * 4 * (i / n) * (1 - i / n); for (let i = 0; i < n; i++) { q.verf([40, 40, 44]).staaf([(i / n) * l, h(i), 0], [((i + 1) / n) * l, h(i + 1), 0], 0.012, 3); if (i) peer(q, (i / n) * l, h(i) - 0.09, 0, 0.075); } };
  for (const [a, b] of mast) { p.op(a, b).verf([64, 70, 74], MAT.glans).ring(0, 0, 0.06, 0.045, 0, 4.1, 6).verf(LAMP, MAT.lamp).ring(0, 0, 0.12, 0.12, 4.1, 4.3, 6).ring(0, 0, 0.12, 0.01, 4.3, 4.42, 6); p.blok(a, b, 0, [-0.08, 0, -0.08, 0.08, 4.3, 0.08]); }
  for (let i = 0; i < 6; i++) snoer(mast[i], mast[(i + 1) % 6]); snoer(mast[0], mast[4]); snoer(mast[1], mast[5]); snoer(mast[1], mast[3]); snoer(mast[2], mast[4]);
  HUISJES.forEach(([x, y], i) => { const [a, b] = [x - M.x, M.y - y], r = p.op(a, b, Math.PI); for (const s of [-1, 1]) for (let j = 0; j < 11; j++) { const u = 0.17 + j * 0.162; peer(r, s * u, 4.02 - 0.9 * u, 1.54, 0.062); } for (let j = 0; j < 7; j++) peer(r, -1.44 + j * 0.48, 2.2 - 0.05 * (j % 2), 1.71, 0.06); r.zet(); // langs de slinger op de gevel en onder de luifel
    p.spul('kerstkraam', p.plek(a, b, Math.PI), () => { p.op(a, b, Math.PI).verf([124, 84, 52], MAT.den).blok(-1.6, 0, -1.4, 1.6, 2.5, 1.2, 'o').verf([112, 68, 32], MAT.lamp).vlak([-1.5, 1.1, 1.21], [1.5, 1.1, 1.21], [1.5, 2.2, 1.21], [-1.5, 2.2, 1.21]).verf([238, 242, 248]).vlak([0, 4.2, 1.6], [0, 4.2, -1.6], [-1.9, 2.4, -1.6], [-1.9, 2.4, 1.6]).vlak([0, 4.2, -1.6], [0, 4.2, 1.6], [1.9, 2.4, 1.6], [1.9, 2.4, -1.6]);
      p.blok(a, b, 0, [-1.8, 0, -1.7, 1.8, 2.7, 1.7]); p.blok(a, b, 0, [-1.3, 2.7, -1.7, 1.3, 3.7, 1.7]); p.blok(a, b, 0, [-0.5, 3.7, -1.7, 0.5, 4.8, 1.7]); }, i % 3 === 1 ? [226, 232, 244] : [255, 255, 255]); });
  { const [a, b] = [-385.4 - M.x, M.y + 81.9 + 3.4]; sneeuwpop(p.b, { ...p.plek(a, b, Math.PI - 0.3), maat: 1.2 }); p.blok(a, b, 0, [-0.45, 0, -0.45, 0.45, 1.7, 0.45]); }
  // onder de boom: cadeaus, grote kerstballen, een arrenslee en rendieren van licht
  const { x, y, maat } = KERSTBOOM; for (const u of [p.schim.zet(x - M.x, 0, M.y - y), p.bots.zet(x, 0, -y)]) u.ring(0, 0, 0.4, 0.4, 0, 1.4, 5).ring(0, 0, 2.44 * maat, 0.1, 1.2, 9.7 * maat, 9);
  const om = (naam: string, u: number, v: number, draai: number, m: number, blok?: [number, number, number, number, number, number]) => { const px = x + u, py = y + v; if (naam) k.giet(naam, p.b, { x: px - M.x, z: M.y - py, hoek: draai, maat: m }); if (blok) { p.schim.zet(px - M.x, 0, M.y - py, draai).blok(...blok, 'o'); p.bots.zet(px, 0, -py, draai).blok(...blok, 'o'); } };
  for (const [naam, r, h, m] of [['cadeaus', 1.9, 0.3, 1.2], ['cadeau', 2.3, 1.15, 1.05], ['cadeaus', 2, 2.2, 1.05], ['cadeau', 1.7, 3.1, 0.8], ['cadeaus', 2.1, 4.0, 1.25], ['cadeau', 2.1, 4.9, 1.2], ['cadeaus', 2, 5.6, 1.0]] as const) om(naam, Math.cos(h) * r, Math.sin(h) * r, h * 2, m);
  for (const [u, v, m] of [[3.4, 3.4, 1.05], [2.6, 4.5, 0.8], [-3.2, 3.6, 0.9]]) { om('', u, v, 0, m, [-0.4 * m, 0, -0.4 * m, 0.4 * m, m, 0.4 * m]); p.ballen.push({ x: u, z: -v, r: 0.46 * m, hoek: Math.atan2(v, u) + 0.9 }); }
  p.spul('slee', { x: x + 0.9 - M.x, z: M.y - y + 6.4, hoek: 1.35 }, () => om('slee', 0.9, -6.4, 1.35, 1, [-0.8, 0, -1.4, 0.8, 1.6, 1.4])); for (const [u, v, h, m] of [[-2.7, -5.4, 1.5, 1.2], [-2.6, -7.3, 1.7, 1.1]]) om('rendier', u, v, h, m);
  p.model('brievenbus', -399.2 - M.x, M.y + 68.4, Math.PI / 2, 0, 1.05); p.blok(-399.2 - M.x, M.y + 68.4, 0, [-0.3, 0, -0.3, 0.3, 1.35, 0.3]);
  for (const [vx, vy] of VUUR) { const [a, b] = [vx - M.x, M.y - vy]; p.model('vuurkorf', a, b); p.blok(a, b, 0, [-0.3, 0, -0.3, 0.3, 1.2, 0.3]); vlam(p.op(a, b), 0, 0.8, 0, 1.05); }
  return p;
}

export function bouwMarkt(k: Kist): { groepen: Groep[]; bots: Record<Stijl, Float32Array> } {
  const g = weekmarkt(k), w = curling(k); return { groepen: [...g.groepen('goud', 40, 190), ...w.groepen('pijpaarde', 40, 190)], bots: { goud: new Float32Array(g.bots.punten), pijpaarde: new Float32Array(w.bots.punten) } };
}
