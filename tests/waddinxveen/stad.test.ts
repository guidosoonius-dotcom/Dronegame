import { Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { BANEN } from '../../src/route';
import { maakOmgeving } from '../../src/sim/botsing';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import type { Groep } from '../../src/stad/aankleding';
import { bijY, dozen, HEF, hefStap, hefTerug, opGouwe, SCHIP } from '../../src/waddinxveen/stad/hef';
import { BRUG, opBrug, TOREN, VAL } from '../../src/waddinxveen/stad/hefbrug';
import { HOOG } from '../../src/waddinxveen/stad/helling';
import { KERSTBOOM } from '../../src/waddinxveen/stad/plattegrond';
import { NAARNOORD, NAARZUID, spoorHoogte } from '../../src/waddinxveen/stad/spoorlijn';
import { treinTerug } from '../../src/waddinxveen/stad/trein';
import { boomMaat, metTuin } from '../../src/waddinxveen/stad/tuin';
import { lees, stad, waddinxveen as om } from './hulp';

const uit = new Vector3(), p = new Vector3(), NEER = new Vector3(0, -1, 0), OP = new Vector3(0, 1, 0), vrij = (x: number, y: number, h: number) => om.afstand(p.set(x, h, -y), uit), hoogte = (x: number, y: number, van = 125) => van - om.kijk(p.set(x, van, -y), NEER, van), dak = (x: number, y: number, van = 1) => van + om.kijk(p.set(x, van, -y), OP, 80);
/** Het hoogste punt binnen `r` meter: schoorstenen en torentjes zijn dun. */
const top = (x: number, y: number, r: number) => { let m = 0; for (let a = -r; a <= r; a += 0.12) for (let b = -r; b <= r; b += 0.12) m = Math.max(m, hoogte(x + a, y + b)); return m; };
const plek = (g: Groep, i: number) => ({ x: g.plek[i * 4], h: g.plek[i * 4 + 1], y: -g.plek[i * 4 + 2] }), aantal = (g: Groep) => g.plek.length / 4, winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde');
const lijnen = BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return { id: b.id as string, strak: b.strak, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }; });
afterEach(() => { hefTerug(); treinTerug(); });

describe('de gebouwen van Waddinxveen', () => {
  it('zijn zo hoog als in het echt', () => {
    for (const [wat, x, y, r, h] of [['westtoren van de hefbrug', 182.6, 172.3, 3, 44], ['oosttoren van de hefbrug', 215.9, 166.4, 3, 44], ['Brugkerk', 97, 224, 10, 25.9], ['Theo Thijssenschool', 55, 238, 9, 12.3], ['De Stuurman', 75, 390, 10, 10.6], ['Remonstrantse kerk', 92, -363, 7, 10.4], ['Gemaal Van der Breggen', -343, -476, 5, 7.9], ['noordelijke Wokkel', -726.8, -437.4, 1.5, 12.6], ['zuidelijke Wokkel', -727, -450.6, 1.5, 12.6], ['toren met de kantelen', -362, -95, 6, 25.6], ['hal met de klok', -368, -236, 4, 6.4]] as const) expect(Math.abs(top(x, y, r) - h), `${wat}: ${top(x, y, r).toFixed(1)} m`).toBeLessThan(1.3);
  });
  it('hebben doorgangen waar je echt doorheen kunt', () => {
    const [x, y] = [BRUG.x, BRUG.y]; expect(dak(x, y), 'onder de hefbrug').toBeCloseTo(HOOG + VAL.onder, 1);
    for (const [wat, a, b, h, ruim, boven] of [['tunneltje', 267.55, 164.3, 1.1, 1, 2.25], ['onder de rode beuk', 122.6, 383, 2.9, 2.4, 80], ['Smalle doorgang', -367, -150.9, 2.6, 0.95, 80], ['tussen de Wokkels', -727, -444, 3, 4, 80], ['onder het spoor', -494, -291.5, 2, 1.5, 4.72]] as const) { expect(vrij(a, b, h), wat).toBeGreaterThan(ruim); if (boven < 80) expect(dak(a, b), wat).toBeCloseTo(boven, 0); else expect(dak(a, b), wat).toBe(81); }
    const b = new Int16Array(lees('bomen.txt')), n = (soort: number, x: number, y: number) => { let t = 0; for (let i = 0; i < b.length; i += 3) if (Math.floor(b[i + 2] / 1000) === soort && Math.hypot(b[i] / 40 - x, b[i + 1] / 40 - y) < 6) t++; return t; }; expect([n(32, 122.7, 387.6), n(1, 122.7, 387.6), n(28, 712.9, 196.4), n(0, 712.9, 196.4)], 'de beuk en de treurwilg hebben hun eigen kruin').toEqual([4, 0, 4, 0]); // die gaan verloren als de kaart opnieuw gebakken wordt zonder perceel.py
    expect(vrij(-368, -236, 2.6), 'hal met de klok').toBeGreaterThan(1.2); expect(dak(-368, -236)).toBeGreaterThan(4.5);
  });
});

describe('de hefbrug', () => {
  const laag = { x: opGouwe(bijY(100)).x, y: 100, h: 3 }, ver = { x: 600, y: -600 };
  it('gaat open voor een drone die laag over de Gouwe komt, en daarna weer dicht', () => {
    let t = 0; for (; t < 90 && HEF.h < 23.9; t += 0.05) hefStap(0.05, laag, ver); expect(t).toBeGreaterThan(6); expect(t).toBeLessThan(35); expect(HEF.bomen.every(b => b === 1)).toBe(true); expect(dak(BRUG.x, BRUG.y)).toBeCloseTo(HOOG + VAL.onder + 24, 0);
    for (t = 0; t < 240 && HEF.fase !== 'dicht'; t += 0.05) hefStap(0.05, null, ver); expect(HEF.fase).toBe('dicht'); expect(HEF.h).toBe(0); expect(HEF.bomen).toEqual([0, 0, 0, 0]);
  });
  it('blijft dicht voor wie hoog of over de Brugweg vliegt', () => { for (const d of [{ x: laag.x, y: 100, h: 30 }, { x: 300, y: 168, h: 5 }]) { hefTerug(); SCHIP.s = 0; for (let t = 0; t < 20; t += 0.05) hefStap(0.05, d, ver); expect(HEF.fase).toBe('dicht'); } });
  it('laat het schip pas door als het dek hoog genoeg hangt', () => {
    let langs = 0; for (let t = 0; t < 900; t += 0.05) { hefStap(0.05, null, ver); const q = opGouwe(SCHIP.s), d = Math.abs(q.y - BRUG.y); if (d < SCHIP.lang / 2 + 8) { langs++; expect(HEF.h, `na ${t.toFixed(0)} s`).toBeGreaterThan(8); } } expect(langs).toBeGreaterThan(100);
  });
  it('raakt nooit iemand die het spoor volgt: niet met het dek, niet met de contragewichten en niet met het schip', () => {
    const bij = lijnen.map(l => ({ id: l.id, strak: l.strak, p: l.p.filter(q => { const [u, z] = opBrug(q.x, -q.z); return Math.abs(u) < TOREN.voet + 6 && Math.abs(z) < 20; }) })).filter(l => l.p.length); expect(bij.length).toBeGreaterThan(1); SCHIP.s = 0;
    for (let h = 0; h <= 24; h += 1.5) { HEF.h = h; for (const l of bij) for (const q of l.p) expect(om.afstand(q, uit), `${l.id} bij ${q.x.toFixed(0)}, ${(-q.z).toFixed(0)}, ${q.y.toFixed(0)} m, dek op ${h}`).toBeGreaterThan(0.9); }
    HEF.h = 24; const water = lijnen.map(l => ({ id: l.id, p: l.p.filter(q => q.y < 9 && Math.abs(q.x - opGouwe(bijY(-q.z)).x) < 25) })); for (let s = 60; s < 1500; s += 6) { SCHIP.s = s; dozen(); for (const l of water) for (const q of l.p) if (Math.abs(-q.z - opGouwe(s).y) < 45) expect(om.afstand(q, uit), `${l.id} langs het schip bij ${q.x.toFixed(0)}, ${(-q.z).toFixed(0)}`).toBeGreaterThan(0.9); }
  });
});

it('de trein rijdt overal ruim langs de routes', () => {
  for (const spoor of [NAARZUID, NAARNOORD]) for (const l of lijnen) for (const q of l.p) { if (Math.abs(q.x + 480) > 60) continue; let d = 99; for (let i = 0; i < spoor.x.length; i++) if (Math.abs(spoor.y[i] + q.z) < 8) { const h = spoorHoogte(spoor.y[i]); d = Math.min(d, Math.hypot(Math.max(0, Math.hypot(spoor.x[i] - q.x, spoor.y[i] + q.z) - 1.46), Math.max(0, q.y - h - 4.6, h - 0.85 - q.y))); } expect(d, `${l.id} bij ${q.x.toFixed(0)}, ${(-q.z).toFixed(0)}`).toBeGreaterThan(1); }
});

describe('het groen', () => {
  it('hangt nergens in de vlieglijn: elke kruin blijft ernaast of eronder', () => {
    // de maten van de kruin zijn die van boomMaat in src/waddinxveen/beeld/shaders/groen.ts; tools/stad/snoei.py houdt de lijnen vrij
    const a = metTuin(new Int16Array(lees('bomen.txt'))), h = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }, mis: string[] = []; expect(a.length / 3).toBeGreaterThan(2500);
    for (const { id, p: lijn } of lijnen) for (let i = 0; i < a.length; i += 3) { const { soort, straal } = boomMaat(a[i + 2]), x = a[i] / 40, y = a[i + 1] / 40, z = h(x * 0.37 + y * 0.71), rr = straal * 1.12, hoog = rr * (1.08 + z * 0.3) * (soort === 20 ? 1.35 : soort === 18 ? 0.58 : soort === 31 ? 1.8 : soort > 31 ? 0.72 : soort > 27 ? 0.63 : 1), stam = soort === 22 ? 6.3 + z * 0.7 : soort === 31 ? 1.65 : soort > 31 ? 5.4 : soort > 29 ? 1.9 + z * 0.3 : soort > 27 ? 7.3 : soort > 23 ? 4.6 : soort === 10 || soort === 20 ? 1.5 : soort === 12 ? 0.8 : soort === 0 || soort % 2 ? 2.5 + z * 1.3 : 0.12, c = stam + hoog * 0.78; for (const q of lijn) if (Math.abs(q.x - x) < 9 && Math.abs(q.z + y) < 9 && Math.hypot(Math.hypot(q.x - x, q.z + y) / (rr + 0.25), (q.y - c) / (hoog + 0.25)) < 1) { mis.push(`${id}: boom ${soort} op ${x.toFixed(1)}, ${y.toFixed(1)}`); break; } }
    expect(mis).toEqual([]);
  });
});

describe('de routes in beide stijlen', () => {
  it('hebben de lichtjes op dezelfde plek, en ook in de winter overal ruimte', () => {
    for (const b of BANEN) { const x = hangLichtjes(om, b), y = hangLichtjes(winter, b); expect(x.length).toBe(y.length); x.forEach((q, i) => expect(q.distanceTo(y[i])).toBeLessThan(1e-6)); }
    for (const b of BANEN) for (const q of lijnen.find(l => l.id === b.id)!.p) expect(winter.afstand(q, uit), `${b.id} bij ${q.x.toFixed(0)}, ${(-q.z).toFixed(0)}`).toBeGreaterThan(b.strak ? 0.7 : 1.2);
  });
  it('gaan ruim langs de grote kerstboom op het Gouweplein', () => { const hoog = 9.7 * KERSTBOOM.maat, straal = 2.45 * KERSTBOOM.maat; for (const l of lijnen) for (const q of l.p) { const op = q.y / hoog; if (op < 1) expect(Math.hypot(q.x - KERSTBOOM.x, -q.z - KERSTBOOM.y), `${l.id} bij ${q.x.toFixed(0)}, ${(-q.z).toFixed(0)}`).toBeGreaterThan(straal * (1 - op) + 2); } });
  it('hangen kerst alleen in de winter op, op een plek die klopt', () => { const wit = stad.groepen.filter(g => g.stijl === 'pijpaarde'); expect(wit.length).toBeGreaterThan(6); for (const g of wit) for (let i = 0; i < aantal(g); i++) { const q = plek(g, i); expect(Number.isFinite(q.x + q.y + q.h)).toBe(true); expect(q.h).toBeGreaterThan(-1.5); expect(q.h).toBeLessThan(80); } });
});

it('blijft klein genoeg voor een telefoon', () => {
  expect(stad.driehoeken).toBeLessThan(190_000); expect(stad.muren.attributes.position.count / 3).toBeLessThan(30_000); expect(stad.detail.index!.count / 3).toBeLessThan(830_000); // meer dan tweehonderd huizen zijn precies nagebouwd, maar getekend wordt alleen het vak dat in beeld is, en ver weg een grove versie (TEGELS in src/waddinxveen/kaart.ts)
  const tel = (g: Groep) => (g.vorm.index?.count ?? g.vorm.attributes.position?.count ?? 0) / 3; for (const g of stad.groepen) if ((g.ver ?? 999) > 200 && g.vanaf === undefined && !g.volk && aantal(g) > 40) expect(tel(g), `${g.ver} m, ${aantal(g)} keer`).toBeLessThan(400); // wat ver weg nog staat is simpel
});
