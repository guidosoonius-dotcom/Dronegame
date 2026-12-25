import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BANEN } from '../../src/route';
import { maakOmgeving } from '../../src/sim/botsing';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { LANDMARKS } from '../../src/spel/panden';
import type { Groep } from '../../src/stad/aankleding';
import type { Binnenwerk } from '../../src/amstelveen/beeld/binnen';
import type { BaanId } from '../../src/amstelveen/route';
import type { Verkeer } from '../../src/amstelveen/stad/verkeer';
import { Terrein, VIADUCT, dek } from '../../src/amstelveen/stad/terrein';
import { metDaktuin, vloer } from '../../src/amstelveen/stad/inrichting';
import { KERSTBOOM } from '../../src/amstelveen/stad/markt';
import { boomMaat, VOET } from '../../src/amstelveen/stad/tuin';
import { ATRIUM, GARAGE, waar } from '../../src/amstelveen/stad/ruimte';
import { DIKTE } from '../../src/amstelveen/stad/uitpakken';
import { VERSTOPT } from '../../src/amstelveen/stad/verstopt';
import { amstelveen as om, lees, stad } from './hulp';

const uit = new Vector3(), p = new Vector3(), NEER = new Vector3(0, -1, 0), vrij = (x: number, y: number, h: number) => om.afstand(p.set(x, h, -y), uit), hoogte = (x: number, y: number, van = 77) => van - om.kijk(p.set(x, van, -y), NEER, van);
const plek = (g: Groep, i: number) => ({ x: g.plek[i * 4], h: g.plek[i * 4 + 1], y: -g.plek[i * 4 + 2] }), aantal = (g: Groep) => g.plek.length / 4, winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde');
const lijnen = BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return { id: b.id as string as BaanId, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }; });
const t = new Terrein(lees('dijk.txt')), IN_BEELD = 380;

describe('Langerhuize', () => {
  it('heeft de hoogtes van de kaart: vier armen, het midden, daktuinen en liftkernen', () => {
    for (const [wat, x, y, h] of [['westarm', -150, 33, 28.4], ['noordwestarm', -131, 95, 35.4], ['midden', -30, 50, 35.4], ['noordoostarm', 50, 42, 42.4], ['kop van de noordoostarm', 88, 45, 46], ['zuidarm', 54, -31, 39.4], ['daktuin oost', 84, 24, 5.8], ['daktuin west', -160, 56, 5.8], ['punt van een liftkern', 46, 16, 56], ['punt van een liftkern in het westen', -109, 63.4, 47]] as const) expect(Math.abs(hoogte(x, y) - h), `${wat}: ${hoogte(x, y).toFixed(1)} m`).toBeLessThan(1.2);
  });
  it('is stevig, en onder de zwevende vergaderzalen kun je door', () => { for (const [x, y, h] of [[70, 47, 22], [-140, 29.8, 20]]) expect(vrij(x, y, h)).toBeLessThan(3); for (const h of [8, 11, 14]) expect(vrij(35, 48, h), `${h} m hoog`).toBeGreaterThan(1.5); expect(vrij(35, 53, 24)).toBeLessThan(1); });
  it('noemt KPMG nergens als plek of opdracht: de naam staat alleen op het gebouw', () => { expect(JSON.stringify([LANDMARKS.map(l => l.naam), BANEN.map(b => [b.naam, b.opdrachten])])).not.toMatch(/kpmg/i); });
});

describe('de garage en het atrium', () => {
  const OP = new Vector3(0, 1, 0), boven = (x: number, y: number, h: number, max = 60) => om.kijk(p.set(x, h, -y), OP, max), lijn = lijnen.find(l => l.id === ('garage' as string))!.p;
  it('zijn hol: de route gaat van buiten door de garage en het atrium weer naar buiten', () => { const w = lijn.map(q => waar(q.x, -q.z, q.y)); expect(w.filter((v, i) => v !== w[i - 1])).toEqual([0, 1, 2, 0]); expect(w.filter(v => v === 1).length / 2).toBeGreaterThan(120); expect(w.filter(v => v === 2).length / 2).toBeGreaterThan(70); });
  it('hebben een dak: in de garage laag, in het atrium hoog, en alleen door het luik kun je eruit', () => {
    for (const x of [-60, -45.5, -20]) expect(boven(x, 20, 1.2) + 1.2, `garage bij ${x}`).toBeLessThan(GARAGE.hoog + 0.1); expect(boven(ATRIUM.x, 40, 1.2) + 1.2).toBeGreaterThan(2.5); const { x0, x1, y0, y1 } = ATRIUM.luik;
    for (const [x, y] of [[x0 + 0.8, y0 + 0.8], [x1 - 0.8, y0 + 0.8], [ATRIUM.x, (y0 + y1) / 2], [x1 - 0.8, y1 - 0.8]]) expect(boven(x, y, 28), `luik bij ${x}, ${y}`).toBe(60); for (const [x, y] of [[ATRIUM.x, y1 + 1.5], [ATRIUM.x, y0 - 1.5], [ATRIUM.x, 36], [x1 + 1.5, 20]]) expect(boven(x, y, 28), `kap bij ${x}, ${y}`).toBeLessThan(7);
  });
  it('blijven klein genoeg voor een telefoon', () => { const { garage, atrium, glas } = (stad.levend as { binnen: Binnenwerk }).binnen, n = (g: Binnenwerk['garage']) => (g.index?.count ?? g.attributes.position.count) / 3; expect(n(garage)).toBeLessThan(15_000); expect(n(atrium)).toBeLessThan(25_000); expect(n(glas)).toBeLessThan(1_500); });
});

describe('het groen', () => {
  it('hangt nergens in de vlieglijn: elke kruin blijft er ruim onder of naast', () => { // de maten van de kruin zijn die van boomMaat in src/beeld/shaders/groen.ts
    const a = metDaktuin(new Int16Array(lees('bomen.txt'))), h = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
    for (const { id, p: lijn } of lijnen) for (let i = 0; i < a.length; i += 3) {
      const { soort, straal } = boomMaat(a[i + 2]), x = a[i] / 40, y = a[i + 1] / 40, z = h(x * 0.37 + y * 0.71), rr = straal * 1.12, s = soort % 10, hoog = rr * (1.08 + z * 0.3), c = VOET[Math.floor(soort / 10)] + (s === 0 || s % 2 ? 2.5 + z * 1.3 : 0.12) + hoog * 0.78;
      for (const q of lijn) if (Math.abs(q.x - x) < 9 && Math.abs(q.z + y) < 9) expect(Math.hypot(Math.hypot(q.x - x, q.z + y) / (rr + 0.3), (q.y - c) / (hoog + 0.3)), `${id}: boom op ${x.toFixed(1)}, ${y.toFixed(1)}`).toBeGreaterThan(1);
    }
  });
});

describe('de A9', () => {
  it('ligt als een doorlopend talud, zonder kuil waar het viaduct begint', () => {
    const { verkeer } = stad.levend as { verkeer: Verkeer }, hoog = new Map<number, { h: number; x: number; z: number }>(); let n = 0;
    for (let k = 0; k < 160; k++) { verkeer.stap(k * 0.1); verkeer.wagens.forEach((w, i) => { if (w.vaart < 15 || Math.abs(w.x) > IN_BEELD || Math.abs(w.z) > IN_BEELD) { hoog.delete(i); return; } n++; if (k % 10 === 0) expect(Math.abs(w.h - hoogte(w.x, -w.z, w.h + 4.2)), `auto op ${w.x.toFixed(0)}, ${(-w.z).toFixed(0)}`).toBeLessThan(0.45); const v = hoog.get(i); if (v) expect(Math.abs(w.h - v.h)).toBeLessThan(0.3); hoog.set(i, { h: w.h, x: w.x, z: w.z }); }); } expect(n).toBeGreaterThan(2000);
  });
  it('gaat hoog genoeg over de Burgemeester Boersweg om onderdoor te vliegen', () => {
    const [x, y] = [(VIADUCT[0][0] + VIADUCT[2][0]) / 2, (VIADUCT[0][1] + VIADUCT[2][1]) / 2]; expect(dek(x, y) - DIKTE).toBeGreaterThan(5); expect(t.op(x, y)).toBeCloseTo(dek(x, y)); expect(hoogte(x, y)).toBeCloseTo(dek(x, y), 0);
    const g = lijnen.find(l => l.id === 'snelweg')!.p.filter(q => q.x > 150 && q.x < 245 && -q.z > 95 && -q.z < 150); expect(g.length).toBeGreaterThan(40); for (const q of g) expect(q.y).toBeLessThan(dek(q.x, -q.z) - DIKTE);
  });
});

describe('de routes in beide stijlen', () => {
  it('blijven vrij van lantaarns en masten, met de lichtjes op dezelfde plek', () => {
    for (const b of BANEN) { const x = hangLichtjes(om, b), y = hangLichtjes(winter, b); expect(x.length).toBe(y.length); x.forEach((q, i) => expect(q.distanceTo(y[i])).toBeLessThan(1e-6)); }
    for (const [ver, hoog] of [[260, 5.1], [600, 13.8]]) { const g = stad.groepen.find(x => x.ver === ver)!; expect(aantal(g)).toBeGreaterThan(10); for (let i = 0; i < aantal(g); i++) { const m = plek(g, i); for (const { id, p: q } of lijnen) for (const r of q) if (r.y < m.h + hoog + 0.6) expect(Math.hypot(r.x - m.x, r.z + m.y), `${id} bij ${m.x}, ${m.y}`).toBeGreaterThan(1.8); } }
  });
  it('hangen kerst alleen in de winter op, op een plek die klopt', () => { const alles = stad.groepen.filter(g => g.stijl === 'pijpaarde'), pop = VERSTOPT.sneeuwpop, k = alles.filter(g => Math.hypot(plek(g, 0).x - pop.x, plek(g, 0).y - pop.y) > 0.1); expect(alles.length - k.length).toBe(1); expect(k.length).toBe(3); for (const g of k) for (let i = 0; i < aantal(g); i++) { const q = plek(g, i); expect(Number.isFinite(q.x + q.y + q.h)).toBe(true); expect(q.h).toBeGreaterThan(vloer(q.x, q.y) - 0.1); expect(q.h).toBeLessThan(7); } });
  it('gaan overal ruim langs de grote kerstboom', () => { const b = KERSTBOOM; expect(Math.abs(b.h - vloer(b.x, b.y))).toBeLessThan(0.6); for (const l of lijnen) for (const q of l.p) { const op = (q.y - b.h) / 15.5; if (op < 1) expect(Math.hypot(q.x - b.x, -q.z - b.y), `${l.id} bij ${q.x.toFixed(0)},${(-q.z).toFixed(0)}`).toBeGreaterThan(4 * (1 - op) + 3); } });
});

it('blijft klein genoeg voor een telefoon', () => {
  const tel = (g: Groep) => (g.vorm.index?.count ?? g.vorm.attributes.position.count) / 3; expect(stad.driehoeken).toBeLessThan(25_000); expect(stad.muren.attributes.position.count / 3).toBeLessThan(30_000); expect(stad.detail.index!.count / 3).toBeLessThan(49_000); // daarvan 3.000 voor de plekken van de maker; getekend wordt alleen het vak dat in beeld is
  for (const g of stad.groepen) if ((g.ver ?? 999) > 200 && g.vanaf === undefined && aantal(g) > 20) expect(tel(g)).toBeLessThan(120); // wat ver weg nog staat is simpel
});
