import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BANEN } from '../../src/route';
import { maakOmgeving } from '../../src/sim/botsing';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { LANDMARKS } from '../../src/spel/panden';
import type { Groep } from '../../src/stad/aankleding';
import { dek } from '../../src/delft/stad/brug';
import { KERSTBOOM } from '../../src/delft/stad/plattegrond';
import { boomMaat, metTuin } from '../../src/delft/stad/tuin';
import { delft as om, lees, stad } from './hulp';

const uit = new Vector3(), p = new Vector3(), NEER = new Vector3(0, -1, 0), OP = new Vector3(0, 1, 0), vrij = (x: number, y: number, h: number) => om.afstand(p.set(x, h, -y), uit), hoogte = (x: number, y: number, van = 125) => van - om.kijk(p.set(x, van, -y), NEER, van);
/** Het hoogste punt binnen `r` meter: spitsen en torentjes zijn dun. */
const top = (x: number, y: number, r: number) => { let m = 0; for (let a = -r; a <= r; a += 0.12) for (let b = -r; b <= r; b += 0.12) m = Math.max(m, hoogte(x + a, y + b)); return m; };
const plek = (g: Groep, i: number) => ({ x: g.plek[i * 4], h: g.plek[i * 4 + 1], y: -g.plek[i * 4 + 2] }), aantal = (g: Groep) => g.plek.length / 4, winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde');
const lijnen = BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return { id: b.id as string, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }; });

describe('de gebouwen van Delft', () => {
  it('zijn zo hoog als op de kaart: kantoor, kerken, stadhuis, poort en sterrenwacht', () => {
    for (const [wat, x, y, r, h] of [['toren van de Nieuwe Kerk', -254.2, 279.7, 1.5, 108.4], ['oosttoren van de Maria van Jesse', -187.1, 197.3, 1.5, 65], ['westtoren van de Maria van Jesse', -200.7, 187.1, 1.5, 65], ['toren van het Stadhuis', -383.2, 207.2, 1, 43], ['torentje bij de ingang van het laboratorium', 233.2, -244.8, 1.5, 26.3], ['nok van het laboratorium', 214, -254, 3, 20.8], ['koepel van de sterrenwacht', 307.8, -133.8, 2.5, 30.8], ['spits van de Oostpoort', 318, 130, 6, 25.1], ['Hugo de Groot', -286, 264, 1, 6.3]] as const) expect(Math.abs(top(x, y, r) - h), `${wat}: ${top(x, y, r).toFixed(1)} m`).toBeLessThan(1.6);
  });
  it('hebben open poorten en bruggen: je vliegt eronderdoor zoals in het echt', () => {
    for (const [wat, x, y, h, ruim, dak] of [['Sebastiaansbrug boven het water', 119, -212.5, 0.8, 2.5, 4.1], ['Sebastiaansbrug boven de Kanaalweg', 130.5, -237, 1.5, 2, 3.63], ['Sebastiaansbrug, noordkant', 110.4, -190.5, 1.5, 1.7, 3.72], ['landpoort', 319.4, 128.8, 1.8, 1.2, 4.1]] as const) { expect(vrij(x, y, h), wat).toBeGreaterThan(ruim); expect(1 + om.kijk(p.set(x, 1, -y), OP, 60), wat).toBeCloseTo(dak, 0); }
    expect(vrij(110, 184, 2.5), 'Yperstraat').toBeGreaterThan(1.4); expect(1 + om.kijk(p.set(328, 1, -116), OP, 60), 'ophaalbrug: boven je is het open').toBe(61);
  });
  it('laten de Sebastiaansbrug doorlopen: een vloeiend dek zonder drempel', () => {
    let hoogst = 0, was: number | null = null; for (let s = 0; s <= 1; s += 0.004) { const x = 146 - 56 * s, y = -262 + 104 * s, h = dek(x, y); if (h !== null) { hoogst = Math.max(hoogst, h); if (was !== null) expect(Math.abs(h - was), `${x.toFixed(0)}, ${y.toFixed(0)}`).toBeLessThan(0.12); } was = h; } expect(hoogst).toBeGreaterThan(4); expect(hoogst).toBeLessThan(6);
  });
  it('noemen DUWO nergens als plek of opdracht: de naam staat alleen op het gebouw', () => { expect(JSON.stringify([LANDMARKS.map(l => l.naam), BANEN.map(b => [b.naam, b.wat, b.haltes.map(h => h.naam), b.opdrachten])])).not.toMatch(/duwo/i); });
});

describe('het groen', () => {
  it('hangt nergens in de vlieglijn: elke kruin blijft ernaast of eronder', () => {
    // de maten van de kruin zijn die van boomMaat in src/beeld/shaders/groen.ts; tools/stad/snoei.py houdt de lijnen vrij
    const a = metTuin(new Int16Array(lees('bomen.txt'))), h = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }, mis: string[] = []; expect(a.length / 3).toBeGreaterThan(2000);
    for (const { id, p: lijn } of lijnen) for (let i = 0; i < a.length; i += 3) { const { soort, straal } = boomMaat(a[i + 2]), x = a[i] / 40, y = a[i + 1] / 40, z = h(x * 0.37 + y * 0.71), rr = straal * 1.12, hoog = rr * (1.08 + z * 0.3), c = (soort === 0 || soort % 2 ? 2.5 + z * 1.3 : 0.12) + hoog * 0.78; for (const q of lijn) if (Math.abs(q.x - x) < 9 && Math.abs(q.z + y) < 9 && Math.hypot(Math.hypot(q.x - x, q.z + y) / (rr + 0.25), (q.y - c) / (hoog + 0.25)) < 1) { mis.push(`${id}: boom op ${x.toFixed(1)}, ${y.toFixed(1)}`); break; } }
    expect(mis).toEqual([]);
  });
});

describe('de routes in beide stijlen', () => {
  it('hebben de lichtjes op dezelfde plek, en ook in de winter overal ruimte', () => {
    for (const b of BANEN) { const x = hangLichtjes(om, b), y = hangLichtjes(winter, b); expect(x.length).toBe(y.length); x.forEach((q, i) => expect(q.distanceTo(y[i])).toBeLessThan(1e-6)); }
    for (const b of BANEN) for (const q of lijnen.find(l => l.id === b.id)!.p) expect(winter.afstand(q, uit), `${b.id} bij ${q.x.toFixed(0)}, ${(-q.z).toFixed(0)}`).toBeGreaterThan(b.strak ? 0.7 : 1.2);
  });
  it('gaan ruim langs de grote kerstboom op de Markt', () => { const hoog = 9.7 * KERSTBOOM.maat, straal = 2.45 * KERSTBOOM.maat; for (const l of lijnen) for (const q of l.p) { const op = q.y / hoog; if (op < 1) expect(Math.hypot(q.x - KERSTBOOM.x, -q.z - KERSTBOOM.y), `${l.id} bij ${q.x.toFixed(0)}, ${(-q.z).toFixed(0)}`).toBeGreaterThan(straal * (1 - op) + 2); } });
  it('hangen kerst alleen in de winter op, op een plek die klopt', () => { const wit = stad.groepen.filter(g => g.stijl === 'pijpaarde'); expect(wit.length).toBeGreaterThan(6); for (const g of wit) for (let i = 0; i < aantal(g); i++) { const q = plek(g, i); expect(Number.isFinite(q.x + q.y + q.h)).toBe(true); expect(q.h).toBeGreaterThan(-1.5); expect(q.h).toBeLessThan(80); } });
});

it('blijft klein genoeg voor een telefoon', () => {
  expect(stad.driehoeken).toBeLessThan(190_000); expect(stad.muren.attributes.position.count / 3).toBeLessThan(30_000); expect(stad.detail.index!.count / 3).toBeLessThan(490_000); // getekend wordt alleen het vak dat in beeld is: per beeld is dat evenveel als in Gouda
  const tel = (g: Groep) => (g.vorm.index?.count ?? g.vorm.attributes.position?.count ?? 0) / 3; for (const g of stad.groepen) if ((g.ver ?? 999) > 200 && g.vanaf === undefined && !g.volk && aantal(g) > 40) expect(tel(g), `${g.ver} m, ${aantal(g)} keer`).toBeLessThan(400); // wat ver weg nog staat is simpel
});
