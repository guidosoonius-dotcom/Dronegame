import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BANEN } from '../../src/route';
import { maakOmgeving } from '../../src/sim/botsing';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { LANDMARKS } from '../../src/spel/panden';
import { MENS, type Groep } from '../../src/stad/aankleding';
import type { BaanId } from '../../src/amstelveen/route';
import { rijdRit } from '../../src/stad/leven';
import { LAKKEN } from '../../src/amstelveen/stad/autos';
import { PEIL } from '../../src/amstelveen/stad/kpmg';
import { Terrein, VIADUCT, dek } from '../../src/amstelveen/stad/terrein';
import { DIKTE } from '../../src/amstelveen/stad/uitpakken';
import { amstelveen as om, lees, stad } from './hulp';

const uit = new Vector3(), p = new Vector3(), NEER = new Vector3(0, -1, 0), vrij = (x: number, y: number, h: number) => om.afstand(p.set(x, h, -y), uit), hoogte = (x: number, y: number, van = 77) => van - om.kijk(p.set(x, van, -y), NEER, van);
const plek = (g: Groep, i: number) => ({ x: g.plek[i * 4], h: g.plek[i * 4 + 1], y: -g.plek[i * 4 + 2] }), aantal = (g: Groep) => g.plek.length / 4, winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde');
const lijnen = BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return { id: b.id as string as BaanId, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }; });
const t = new Terrein(lees('dijk.txt')), rijdend = stad.groepen.filter(g => g.rit?.length), snelweg = rijdend.filter(g => g.rit!.some(r => r.lijn.h)), IN_BEELD = 380;

describe('Langerhuize', () => {
  it('heeft de hoogtes van de kaart: vier armen, het midden, daktuinen en liftkernen', () => {
    for (const [wat, x, y, h] of [['westarm', -150, 33, 28.4], ['noordwestarm', -131, 95, 35.4], ['midden', -30, 50, 35.4], ['noordoostarm', 50, 42, 42.4], ['kop van de noordoostarm', 88, 45, 46], ['zuidarm', 54, -31, 39.4], ['daktuin oost', 84, 24, 5.8], ['daktuin west', -160, 56, 5.8], ['punt van een liftkern', 46, 16, 56], ['punt van een liftkern in het westen', -109, 63.4, 47]] as const) expect(Math.abs(hoogte(x, y) - h), `${wat}: ${hoogte(x, y).toFixed(1)} m`).toBeLessThan(1.2);
  });
  it('is stevig, en onder de zwevende vergaderzalen kun je door', () => { for (const [x, y, h] of [[70, 47, 22], [-140, 29.8, 20]]) expect(vrij(x, y, h)).toBeLessThan(3); for (const h of [8, 11, 14]) expect(vrij(35, 48, h), `${h} m hoog`).toBeGreaterThan(1.5); expect(vrij(35, 53, 24)).toBeLessThan(1); });
  it('noemt KPMG nergens als plek of opdracht: de naam staat alleen op het gebouw', () => { expect(JSON.stringify([LANDMARKS.map(l => l.naam), BANEN.map(b => [b.naam, b.opdrachten])])).not.toMatch(/kpmg/i); });
});

describe('de A9', () => {
  it('ligt als een doorlopend talud, zonder kuil waar het viaduct begint', () => {
    for (const g of snelweg) for (let k = 0; k < 40; k++) { rijdRit(g, k * 1.7); for (const r of g.rit!) { const { x, h, y } = plek(g, r.i); if (Math.abs(x) > IN_BEELD || Math.abs(y) > IN_BEELD) continue; const op = hoogte(x, y, h + 4.2); expect(Math.abs(h - op), `auto op ${x.toFixed(0)}, ${y.toFixed(0)}`).toBeLessThan(0.35); } }
    for (const { lijn } of new Set(snelweg.flatMap(g => g.rit!))) for (let i = 1; i < lijn.h!.length; i++) expect(Math.abs(lijn.h![i] - lijn.h![i - 1])).toBeLessThan(0.3);
  });
  it('gaat hoog genoeg over de Burgemeester Boersweg om onderdoor te vliegen', () => {
    const [x, y] = [(VIADUCT[0][0] + VIADUCT[2][0]) / 2, (VIADUCT[0][1] + VIADUCT[2][1]) / 2]; expect(dek(x, y) - DIKTE).toBeGreaterThan(5); expect(t.op(x, y)).toBeCloseTo(dek(x, y)); expect(hoogte(x, y)).toBeCloseTo(dek(x, y), 0);
    const g = lijnen.find(l => l.id === 'snelweg')!.p.filter(q => q.x > 150 && q.x < 245 && -q.z > 95 && -q.z < 150); expect(g.length).toBeGreaterThan(40); for (const q of g) expect(q.y).toBeLessThan(dek(q.x, -q.z) - DIKTE);
  });
});

describe('verkeer en mensen', () => {
  const mensen = stad.groepen.filter(g => g.ver === MENS.dichtbij && g.vanaf === undefined);
  it('rijdt vloeiend: geen sprong in plaats of hoogte, en nergens door een muur', () => {
    expect(rijdend.reduce((n, g) => n + g.rit!.length, 0)).toBeGreaterThan(180);
    for (const g of rijdend) { rijdRit(g, 0); let voor = g.plek.slice(); for (let s = 0.05; s < 24; s += 0.05) { rijdRit(g, s); for (const r of g.rit!) { const i = r.i * 4, { x, y, h } = plek(g, r.i); if (Math.abs(x) > IN_BEELD || Math.abs(y) > IN_BEELD) continue; expect(Math.hypot(g.plek[i] - voor[i], g.plek[i + 1] - voor[i + 1], g.plek[i + 2] - voor[i + 2])).toBeLessThan(0.05 * r.snel * 2.2 + 0.02); if (Math.round(s * 20) % 10 === 0) expect(vrij(x, y, h + 1.2), `${x.toFixed(0)}, ${y.toFixed(0)}`).toBeGreaterThan(0.6); } voor = g.plek.slice(); } }
  });
  it('houdt afstand: geen twee auto\'s in elkaar', () => {
    const autos = rijdend.filter(g => g.ver === 75); for (let s = 0; s < 40; s += 0.5) { const alle = autos.flatMap(g => { rijdRit(g, s); return g.rit!.map(r => ({ ...plek(g, r.i), w: g.plek[r.i * 4 + 3], half: Math.max(2, g.straal! - 0.4) })); }).filter(a => Math.abs(a.x) < IN_BEELD && Math.abs(a.y) < IN_BEELD);
      alle.forEach((a, i) => alle.slice(i + 1).forEach(b => { if (Math.abs(a.h - b.h) > 3) return; const dx = b.x - a.x, dz = a.y - b.y, langs = Math.abs(dx * Math.sin(a.w) + dz * Math.cos(a.w)), dwars = Math.abs(dx * Math.cos(a.w) - dz * Math.sin(a.w)); if (dwars < 1.6) expect(langs, `${a.x.toFixed(0)}, ${a.y.toFixed(0)}`).toBeGreaterThan(a.half + b.half); })); }
  });
  it('zet niemand in een muur en niemand op hoofdhoogte in de vlieglijn', () => {
    const laag = lijnen.flatMap(l => l.p).filter(q => q.y < PEIL.tuin + 2.3); let n = 0; for (const g of mensen) { const l = g.loopt!; for (let i = 0, j = 0; j < l.length; i++, j += 7) { n++; const h = plek(g, i).h, lang = Math.max(0, l[j + 4]); for (let d = 0; d <= lang; d += 0.5) {
      const x = l[j] + l[j + 2] * d, y = -(l[j + 1] + l[j + 3] * d); expect(Math.min(vrij(x, y, h + 0.5), vrij(x, y, h + 1), vrij(x, y, h + 1.5)), `muur bij ${x.toFixed(1)}, ${y.toFixed(1)}`).toBeGreaterThan(0.35);
      let krap = 99; for (const r of laag) if (r.y > h - 0.5 && r.y < h + 2.3) krap = Math.min(krap, Math.hypot(r.x - x, r.z + y)); expect(krap, `vlieglijn bij ${x.toFixed(1)}, ${y.toFixed(1)}`).toBeGreaterThan(1.5); } } }
    expect(n).toBeGreaterThan(120);
  });
  it('laat overal op straathoogte iemand zien: een auto, een fietser of een wandelaar', () => {
    for (const { id, p: q } of lijnen) { let leeg = 0, som = 0; for (let i = 0; i < q.length - 10; i += 20) { const a = q[i], b = q[i + 8], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / l, tz = (b.z - a.z) / l; let k = 0; for (const g of [...mensen, ...stad.groepen.filter(x => x.ver === 75)]) for (let j = 0; j < aantal(g); j++) { const e = plek(g, j), voor = (e.x - a.x) * tx + (-e.y - a.z) * tz; if (voor > 2 && voor < 120 && Math.abs((e.x - a.x) * tz - (-e.y - a.z) * tx) < 8 + voor * 0.7) k++; } som++; if (!k) leeg++; } expect(leeg / som, id).toBeLessThan(0.15); }
  });
});

describe('de routes in beide stijlen', () => {
  it('blijven vrij van lantaarns en masten, met de lichtjes op dezelfde plek', () => {
    for (const b of BANEN) { const x = hangLichtjes(om, b), y = hangLichtjes(winter, b); expect(x.length).toBe(y.length); x.forEach((q, i) => expect(q.distanceTo(y[i])).toBeLessThan(1e-6)); }
    for (const [ver, hoog] of [[260, 5.1], [600, 13.8]]) { const g = stad.groepen.find(x => x.ver === ver)!; expect(aantal(g)).toBeGreaterThan(10); for (let i = 0; i < aantal(g); i++) { const m = plek(g, i); for (const { id, p: q } of lijnen) for (const r of q) if (r.y < m.h + hoog + 0.6) expect(Math.hypot(r.x - m.x, r.z + m.y), `${id} bij ${m.x}, ${m.y}`).toBeGreaterThan(1.8); } }
  });
  it('hangen kerst alleen in de winter op, op een plek die klopt', () => { const k = stad.groepen.filter(g => g.stijl === 'pijpaarde'); expect(k.length).toBe(3); for (const g of k) for (let i = 0; i < aantal(g); i++) { const q = plek(g, i); expect(Number.isFinite(q.x + q.y + q.h)).toBe(true); expect(q.h).toBeGreaterThan(2); expect(q.h).toBeLessThan(7); } });
});

it('blijft klein genoeg voor een telefoon', () => {
  const tel = (g: Groep) => (g.vorm.index?.count ?? g.vorm.attributes.position.count) / 3; expect(stad.driehoeken).toBeLessThan(25_000); expect(stad.muren.attributes.position.count / 3).toBeLessThan(30_000); expect(stad.detail.index!.count / 3).toBeLessThan(20_000);
  for (const g of stad.groepen) if ((g.ver ?? 999) > 200 && g.vanaf === undefined && aantal(g) > 20) expect(tel(g)).toBeLessThan(120); // wat ver weg nog staat is simpel
  expect(LAKKEN.length).toBeGreaterThan(8);
});
