// Wat het spel over je opdrachten zegt: welke er aan de beurt is, wat je ervoor doet, en de woorden onder een foto.
import { Vector3 } from 'three';
import { afterAll, describe, expect, it } from 'vitest';
import { nieuweToestand } from '../src/sim/vlucht';
import { nieuweStand } from '../src/spel/opdrachten';
import { gevorderd, stapNu, Wenker, type Route } from '../src/spel/wenken';
import { BANEN, baanVan } from '../src/route';
import { in_, ruimOp } from './talen';

afterAll(ruimOp);

/** Een route waarop je ergens bent, met de lijn van de baan zelf. */
const route = (id: string): Route & { s: number; zet(s: number): Vector3 } => { const b = baanVan(id as never), n = Math.round(b.lengte), P = Array.from({ length: n }, (_, i) => b.lijn.getPointAt(i / n)); return { s: 0, lengte: n, dichtstOver(x, z) { let best = 0, d = 1e9; P.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; best = i; } }); return best; }, zet(s) { this.s = s; return P[Math.round(s) % n].clone(); } }; };

describe('de opdracht die aan de beurt is', () => {
  it('is steeds de plek die het eerst voor je ligt', () => {
    for (const b of BANEN) {
      const r = route(b.id), st = b.opdrachten.map(nieuweStand), w = new Wenker(b.opdrachten, r), t = nieuweToestand(); w.vers(st, () => false); let vorig = Infinity, naam = '';
      for (let s = 0; s < r.lengte; s += 2) { t.pos.copy(r.zet(s)); t.vel.set(0, 0, -12); t.dichtst = 5; const q = w.stap(st, t, 0.2); expect(q.nummer).toBeGreaterThanOrEqual(0); expect(q.wat.length).toBeGreaterThan(2); if (w.naam === naam && q.ver !== null && vorig > 60) expect(q.ver, `${b.id} ${s} ${naam}`).toBeLessThanOrEqual(vorig + 1); if (w.naam !== naam) vorig = Infinity; naam = w.naam; if (q.ver !== null) vorig = q.ver; }
    }
  });
  it('slaat over wat je al hebt, en noemt aan het eind je eindshot', () => {
    const b = baanVan('gracht'), r = route('gracht'), st = b.opdrachten.map(nieuweStand), w = new Wenker(b.opdrachten, r), t = nieuweToestand(), gezien = new Set<string>(['Stadhuis']); w.vers(st, n => gezien.has(n));
    for (let s = 0; s < r.lengte; s += 4) { t.pos.copy(r.zet(s)); w.stap(st, t, 0.4); expect(w.naam).not.toBe('Stadhuis'); } gezien.delete('Stadhuis'); gezien.add('De Zalm'); gezien.add('De Waag'); st[0].deel = 2 / 3; w.vers(st, n => gezien.has(n)); t.pos.set(70, 6, -60); r.s = r.dichtstOver(70, -60); expect(w.stap(st, t, 0.4)).toMatchObject({ doe: 'Film', wat: 'Stadhuis', stand: '2 van 3' }); // vlak ernaast, ook al ligt het op de route achter je
    for (const s of st) { s.klaar = true; s.deel = 1; } w.vers(st, () => true); expect(w.stap(st, t, 0.1).nummer).toBe(-1);
  });
  it('wijst per stap wat er moet: eerst de steeg in, dan het Stadhuis in beeld', () => {
    const o = baanVan('stegen').opdrachten[2], s = nieuweStand(), t = nieuweToestand(); expect(stapNu(o, s, t)).toMatchObject({ doe: 'Vlieg door', wat: 'Kerksteeg' }); s.deel = 0.5; expect(stapNu(o, s, t)).toMatchObject({ doe: 'Kom eruit en film', wat: 'Stadhuis' });
    const B = baanVan('stegen'), r = route('stegen'), W = new Wenker(B.opdrachten, r), st = B.opdrachten.map(nieuweStand), q = nieuweToestand(); W.vers(st, () => false); st[2].deel = 0.5; q.pos.copy(r.zet(60)); expect(W.stap(st, q, 0.1)).toMatchObject({ doe: 'Kom eruit en film', ver: 0 }); // geen afstand tot de steeg waar je net uit komt
    const d = baanVan('daken').opdrachten[2]; t.pos.y = 6; expect(stapNu(d, nieuweStand(), t).doe).toMatch(/^Eerst hoog/); t.pos.y = 26; expect(stapNu(d, nieuweStand(), t).doe).toBe('Duik en film');
    const v = baanVan('turfmarkt').opdrachten[1], h = nieuweStand(); h.h = [62.4]; h.deel = 0.4; expect(stapNu(v, h, t).stand).toBe('62 van 150 m'); expect(gevorderd(v, h)).toBe('40%');
  });
});

it('de woorden passen in beeld, in beide talen', async () => {
  const haal = async () => ({ r: await import('../src/route'), w: await import('../src/spel/wenken'), o: await import('../src/spel/opdrachten'), v: await import('../src/sim/vlucht') });
  for (const taal of ['nl', 'en'] as const) { const m = await in_(taal, haal); for (const b of m.r.BANEN) { const namen = b.opdrachten.map(m.w.kort); expect(new Set(namen).size).toBe(3); for (const n of namen) expect(n.length, n).toBeLessThan(31); for (const o of b.opdrachten) for (const p of m.o.merken(o)) { const q = m.w.stapNu(o, m.o.nieuweStand(), m.v.nieuweToestand(), p.naam); expect(q.doe.length, q.doe).toBeLessThan(29); expect(q.wat.length, q.wat).toBeLessThan(33); } } }
});
