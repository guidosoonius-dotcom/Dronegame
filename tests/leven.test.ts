import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { BANEN } from '../src/route';
import { maakOmgeving } from '../src/sim/botsing';
import { loop, MENS } from '../src/stad/aankleding';
import { LEEF, rijdRit } from '../src/stad/leven';
import { KERSTBOOM } from '../src/stad/markt';
import { gouda, lees, stad } from './hulp';

const ruw = new Int16Array(lees('leven.txt')), leven = Array.from({ length: ruw.length / 7 }, (_, i) => ({ soort: ruw[i * 7], x: ruw[i * 7 + 1] / 40, y: ruw[i * 7 + 2] / 40, a: ruw[i * 7 + 5] / 40, b: ruw[i * 7 + 6] / 40 })), van = (...s: number[]) => leven.filter(d => s.includes(d.soort));
const winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde'), uit = new Vector3(), vrij = (x: number, y: number, h = 1) => { const p = new Vector3(x, h, -y); return Math.min(gouda.afstand(p, uit), winter.afstand(p, uit)); };
const { loper, stel, wagen, praat, kinderen, muzikant, hengelaar, schilder, veger, pad, bloemen, duif, meeuw, eend, lelies } = LEEF, staat: number[] = [praat, kinderen, muzikant, hengelaar, schilder, veger], rijdend = stad.groepen.filter(g => g.rit?.length);
const laag = BANEN.flatMap(b => Array.from({ length: 900 }, (_, i) => b.lijn.getPointAt(i / 900)).filter(p => p.y < 4.7));

describe('leven in de straten', () => {
  it('is er langs alle vijf de routes, en niet op de Markt', () => {
    expect(van(loper, stel, wagen, ...staat).length).toBeGreaterThan(120);
    for (const g of stad.groepen) { if (g.loopt) loop(g, 12); if (g.rit) rijdRit(g, 12); }
    const wie = stad.groepen.filter(g => g.ver === MENS.dichtbij && g.vanaf === undefined && g.stijl !== 'pijpaarde').flatMap(g => Array.from({ length: g.plek.length / 4 }, (_, i) => [g.plek[i * 4], g.plek[i * 4 + 2]]));
    for (const b of BANEN) { let som = 0, keer = 0; for (let s = 0; s < 1; s += 0.02) { // overal waar je laag vliegt loopt, zit of fietst er iemand voor je uit
      const p = b.lijn.getPointAt(s), t = b.lijn.getTangentAt(s); if (p.y > 7) continue; let n = 0; for (const [x, z] of wie) { const voor = (x - p.x) * t.x + (z - p.z) * t.z; if (voor > 2 && voor < 50 && Math.abs((x - p.x) * t.z - (z - p.z) * t.x) < 6 + voor * 0.6) n++; } expect(n, `${b.id} ${s.toFixed(2)}`).toBeGreaterThan(0); som += n; keer++;
    } expect(som / keer, b.id).toBeGreaterThan(8); }
    for (const d of leven) if (!([pad, duif, meeuw, eend, lelies] as number[]).includes(d.soort)) expect(Math.hypot(d.x - 42, d.y - 12), `soort ${d.soort}`).toBeGreaterThan(60);
    for (const d of leven) expect(Math.hypot(d.x - KERSTBOOM.x, d.y - KERSTBOOM.y)).toBeGreaterThan(5.5);
  });
  it('zet niemand in een muur of in de vlieglijn', () => {
    for (const d of van(loper, stel, wagen, ...staat)) { expect(vrij(d.x, d.y), `${d.soort} ${d.x} ${d.y}`).toBeGreaterThan(0.3); if (staat.includes(d.soort)) for (const p of laag) expect(Math.hypot(p.x - d.x, p.z + d.y)).toBeGreaterThan(2.5); }
  });
  it('laat fietsers, boten en spelende kinderen nergens doorheen rijden', () => {
    let n = 0; for (const g of rijdend) for (const r of g.rit!) { n++; const l = r.lijn.p; expect(r.lijn.lang).toBeGreaterThan(2); for (let i = 0; i < l.length; i += 8) expect(vrij(l[i], -l[i + 1], 1.2), `${l[i].toFixed(1)} ${(-l[i + 1]).toFixed(1)}`).toBeGreaterThan(0.3); }
    expect(n).toBeGreaterThan(40);
  });
  it('rijdt vloeiend: geen sprong in plaats of richting, ook niet waar het rondje sluit', () => {
    for (const g of rijdend) { rijdRit(g, 0); let voor = g.plek.slice(); for (let t = 0.05; t < 30; t += 0.05) { rijdRit(g, t); for (const r of g.rit!) { const i = r.i * 4; expect(Math.hypot(g.plek[i] - voor[i], g.plek[i + 2] - voor[i + 2])).toBeLessThan(0.05 * r.snel * 3 + 0.02); } voor = g.plek.slice(); } }
  });
  it('houdt een kinderwagen altijd vlak voor wie hem duwt', () => {
    const duwers = stad.groepen.filter(g => g.loopt && !g.voor), wagens = stad.groepen.find(g => g.voor! > 0)!; for (const t of [0, 7.3, 21, 64]) { loop(wagens, t); for (const g of duwers) loop(g, t); for (let i = 0; i < wagens.plek.length; i += 4) { let d = 9; for (const g of duwers) for (let j = 0; j < g.plek.length; j += 4) d = Math.min(d, Math.hypot(g.plek[j] - wagens.plek[i], g.plek[j + 2] - wagens.plek[i + 2])); expect(d).toBeCloseTo(0.78, 1); } }
  });
  it('tekent iedereen op elke afstand precies één keer', () => {
    const dichtbij = stad.groepen.filter(g => g.ver === MENS.dichtbij && g.vanaf === undefined && g.stijl !== 'pijpaarde'), midden = stad.groepen.filter(g => g.vanaf === MENS.dichtbij && g.ver === MENS.midden && g.stijl !== 'pijpaarde'), ver = stad.groepen.filter(g => g.vanaf === MENS.midden && g.ver === MENS.ver), tel = (l: typeof ver) => l.reduce((s, g) => s + g.plek.length / 4, 0);
    expect(tel(midden)).toBe(tel(dichtbij)); expect(tel(ver)).toBe(tel(dichtbij)); expect(ver.length).toBe(2);
    const water = stad.groepen.filter(g => g.spiegel === 'alleen'); expect(tel(water)).toBe(tel(ver));
    const g = dichtbij.find(x => x.loopt)!; loop(g, 0); const x = g.plek[0]; loop(g, 5); expect(g.plek[0]).not.toBe(x); expect(ver.some(m => m.plek.includes(g.plek[0]))).toBe(true); // de menigte loopt mee
  });
  it('heeft bloempotten, bankjes en katten in een paar vormen per buurt', () => {
    const buurt = stad.groepen.filter(g => g.ver === 70 && g.plek.length === 4 && g.stijl); expect(van(bloemen).length).toBeGreaterThan(50); expect(buurt.length).toBeGreaterThan(12); expect(buurt.length).toBeLessThan(125);
    for (const g of buurt) { expect((g.vorm.index?.count ?? g.vorm.attributes.position.count) / 3).toBeLessThan(7000); expect(g.straal).toBeLessThan(40); }
  });
});
