// Kerst langs de hele route, alleen in pijpaarde: kransen aan de lantaarns, versierde boompjes bij de winkels en op de sloepen,
// dennenslingers op de brugleuningen, lichtsnoeren over straat en gracht, en lampjes langs de randen van het Stadhuis.
// Kransen op deuren, ijspegellampjes onder de dakrand en kaarsenbogen achter de ramen tekent de gevelshader; lampjes in de bomen zitten in src/beeld/bomen.ts.
import type { Groep, Plek } from './aankleding';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { kans, type Gevel } from './gevels';
import { stadhuisRanden, STADHUIS } from './stadhuis';
import { KERSTBOOM, peer } from './markt';
import type { Kist } from './modellen';
import { LICHTSNOER, MARKTPANDEN, snoerUit } from './marktpanden';
import { DING, type Ding } from './straat';

const DEN: Kleur = [66, 104, 66], KERST = { stijl: 'pijpaarde', schim: null } as const;
type P = [number, number, number];

/** Een ster van licht, aan twee kanten te zien. */
function ster(b: Bouwer, [x, y, z]: P, r: number) {
  const punt = (i: number): P => { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * 0.42 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; };
  b.verf([255, 214, 132], MAT.lamp); for (let i = 0; i < 10; i++) b.drie([x, y, z + 0.06], punt(i), punt(i + 1)).drie([x, y, z - 0.06], punt(i + 1), punt(i));
}

/** Een slinger van dennengroen met lampjes, van muur tot muur, en in het midden een ster. */
function lichtsnoer(b: Bouwer, breed: number, hoog: number) {
  const half = breed / 2 + 0.12, zak = Math.min(1.1, 0.35 + breed * 0.04), h = (x: number) => hoog - zak * (1 - (x / half) ** 2), n = Math.max(8, Math.round(breed / 1.5)), X = (i: number) => -half + (i / n) * 2 * half;
  b.verf(DEN, MAT.den); for (let i = 0; i < n; i++) b.staaf([X(i), h(X(i)), 0], [X(i + 1), h(X(i + 1)), 0], 0.065, 4);
  const m = Math.round(breed / 0.42); for (let i = 1; i < m; i++) { const x = -half + (i / m) * 2 * half; peer(b, x, h(x) - 0.1 - 0.05 * (i % 2), i % 2 ? 0.05 : -0.05, 0.055); }
  b.verf([60, 60, 62]).staaf([0, h(0), 0], [0, h(0) - 0.3, 0], 0.012, 3); ster(b, [0, h(0) - 0.78, 0], 0.5);
  if (breed > 13) for (const s of [-1, 1]) { const x = s * half * 0.5; b.verf([60, 60, 62]).staaf([x, h(x), 0], [x, h(x) - 0.25, 0], 0.01, 3); ster(b, [x, h(x) - 0.52, 0], 0.3); }
}

const op = (lijst: { x: number; y: number; h?: number; hoek: number; maat?: number }[]) => ({ plek: Float32Array.from(lijst.flatMap(p => [p.x, p.h ?? 0, -p.y, p.hoek])), tint: Float32Array.from(lijst.flatMap(p => [1, 1, 1, p.maat ?? 1])) });

export function bouwKerst(k: Kist, dingen: Ding[], plekken: Plek[], gevels: Gevel[], winkels: Set<number>, leuning: Int16Array): Groep[] {
  // kransen: twee ruggelings om elke lantaarnpaal
  const krans = new Bouwer(); for (const s of [0, 1]) { k.giet('krans', krans, { y: 2.3 - 1.6, z: s ? -0.06 : 0.06, hoek: s * Math.PI }); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; peer(krans, Math.cos(a) * 0.25, 2.3 + Math.sin(a) * 0.25, (s ? -1 : 1) * 0.19, 0.028); } }
  const boom = k.giet('boompje', new Bouwer()); for (let i = 0; i < 26; i++) { const y = 0.52 + 1.16 * (i / 26), r = 0.31 * (1 - (y - 0.45) / 1.45) + 0.035, a = i * 2.4; peer(boom, Math.cos(a) * r, y, Math.sin(a) * r, 0.026); } ster(boom, [0, 1.86, 0], 0.13);
  const slinger = k.giet('slinger', new Bouwer()); for (let i = 0; i < 16; i++) { const x = -1.88 + i * 0.2507, s = ((x + 2) % (4 / 3)) / (4 / 3); peer(slinger, x, 1.0 - 0.42 * 4 * s * (1 - s), 0.15, 0.03); }

  // boompjes: naast de deur van een deel van de winkels, en één op elke sloep
  const vol = plekken.filter(p => p.soort === 1 || p.soort === 2 || p.soort === 4), dicht = dingen.filter(d => d.soort >= DING.bank && d.soort <= DING.kat), staat = new Set<number>(), bomen: Parameters<typeof op>[0] = [];
  for (const g of gevels) for (const kant of [0, 1]) {
    if (!g.straat || !winkels.has(g.nr) || staat.has(g.nr * 2 + kant) || kans(g.nr, 110 + kant) > 0.55) continue; staat.add(g.nr * 2 + kant);
    const u = kant ? g.w - 0.42 : 0.42, x = g.x + g.tx * u + g.ty * 0.52, y = g.y + g.ty * u - g.tx * 0.52; if (vol.some(p => Math.hypot(p.x - x, p.y - y) < (p.soort === 1 ? 0.7 : 1.9)) || dicht.some(d => Math.hypot(d.x - x, d.y - y) < 1.3)) continue;
    bomen.push({ x, y, hoek: kans(g.nr, 112) * 6, maat: 0.86 + 0.3 * kans(g.nr, 113 + kant) });
  }
  for (const p of plekken) if (p.soort === 3) bomen.push({ x: p.x + Math.cos(p.hoek) * 0.55, y: p.y + Math.sin(p.hoek) * 0.55, h: -1.0, hoek: p.x, maat: 0.92 });

  // slingers: zoveel stukken per leuning dat ze precies passen
  const stukken: Parameters<typeof op>[0] = []; for (let i = 0; i < leuning.length; i += 4) {
    const [x0, y0, x1, y1] = [0, 1, 2, 3].map(j => leuning[i + j] / 40), l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / 4); if (n < 1 || l < 3) continue;
    const hoek = Math.atan2(y1 - y0, x1 - x0), maat = l / n / 4; for (let j = 0; j < n; j++) { const s = (j + 0.5) / n; stukken.push({ x: x0 + (x1 - x0) * s - Math.sin(hoek) * 0.06, y: y0 + (y1 - y0) * s + Math.cos(hoek) * 0.06, h: 1.12 - 1.03 * maat, hoek, maat }); }
  }

  // wat over straat hangt, per buurt samen in één vorm
  const snoeren = [DING.vlaggen, DING.licht].map((soort): Groep => {
    const l = dingen.filter(d => d.soort === soort), x = l.reduce((s, d) => s + d.x, 0) / l.length, y = l.reduce((s, d) => s + d.y, 0) / l.length, b = new Bouwer();
    for (const d of l) { b.zet(d.x - x, 0, y - d.y, d.hoek); lichtsnoer(b, d.a, d.h); }
    return { vorm: b.bouw(), ...op([{ x, y, hoek: 0 }]), ...KERST, straal: Math.max(...l.map(d => Math.hypot(d.x - x, d.y - y))) + 8, ver: 110 };
  });

  const huis = new Bouwer(); for (const [x, y, z, r] of stadhuisRanden()) peer(huis, x, y, z, r);
  const rij = new Bouwer(); for (const { nr, voor } of MARKTPANDEN) { // onder elke lijst aan de Markt een snoer lampjes, licht doorgezakt
    const [a, e] = voor!, l = Math.hypot(e[0] - a[0], e[1] - a[1]), tx = (e[0] - a[0]) / l, ty = (e[1] - a[1]) / l, n = Math.round(l / 0.36), uit = snoerUit(nr); for (let i = 0; i <= n; i++) { const s = 0.08 + ((l - 0.16) * i) / n; peer(rij, a[0] + tx * s + ty * uit - STADHUIS.x, LICHTSNOER[nr] - 0.07 * Math.abs(Math.sin((i / 5) * Math.PI)), STADHUIS.y - (a[1] + ty * s - tx * uit), 0.035); } }
  return [
    { vorm: rij.bouw(), ...op([{ x: STADHUIS.x, y: STADHUIS.y, hoek: 0 }]), ...KERST, straal: 70, ver: 150 },
    { vorm: krans.bouw(), ...op(plekken.filter(p => p.soort === 1).map(p => ({ ...p, maat: 1 }))), ...KERST, ver: 62, zacht: 12 }, { vorm: boom.bouw(), ...op(bomen), ...KERST, ver: 72, zacht: 14 },
    { vorm: slinger.bouw(), ...op(stukken), ...KERST, ver: 78, zacht: 14, straal: 2 }, ...snoeren, { vorm: huis.bouw(), ...op([{ x: STADHUIS.x, y: STADHUIS.y, hoek: 0 }]), ...KERST, straal: 45, ver: 260 },
  ];
}

/** Hoort er iemand niet door de kerstboom, de cadeaus en de slee te lopen? Dan wordt zijn stukje straat korter. */
export function omDeBoom(p: Plek) {
  if (p.extra < 3) return; const R = 6.6, dx = KERSTBOOM.x - p.x, dy = KERSTBOOM.y - p.y, langs = dx * Math.cos(p.hoek) + dy * Math.sin(p.hoek), opzij = Math.abs(dy * Math.cos(p.hoek) - dx * Math.sin(p.hoek)); if (opzij >= R) return;
  const h = Math.sqrt(R * R - opzij * opzij), van = langs - h, tot = langs + h; if (tot < 0 || van > p.extra) return;
  if (van > p.extra - tot) p.extra = van; else { p.x += Math.cos(p.hoek) * tot; p.y += Math.sin(p.hoek) * tot; p.extra = Math.max(3, p.extra - tot); }
}
