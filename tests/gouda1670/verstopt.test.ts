import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { BANEN } from '../../src/gouda1670/route';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { VONDSTEN } from '../../src/gouda1670/spel/vondsten';
import { passen, ROEREND, touw, VERSTOPT } from '../../src/gouda1670/stad/verstopt';
import { toen } from './hulp';
import { in_, ruimOp } from '../talen';

afterAll(ruimOp);
const LIJN = BANEN[0].lijn.getSpacedPoints(Math.round(BANEN[0].lijn.getLength())), g = rondeLijn(hangLichtjes(toen, BANEN[0]), BANEN[0]), RONDE = Array.from({ length: Math.floor(g.lengte) }, (_, i) => g.op(i, new Vector3()));

describe('de verstopte verhalen van 1670', () => {
  it('hebben elk een eigen naam, een eigen plek en een teken', () => {
    expect(VONDSTEN).toHaveLength(14); expect(VONDSTEN.map(v => v.id.replace('1670.', '')).sort()).toEqual(Object.keys(VERSTOPT).sort());
    expect(readFileSync('src/gouda1450/spel/vondsten.ts', 'utf8')).toContain('id: `toen.${id}`'); // de twee levels delen één album: hun namen mogen niet botsen
    for (const [i, a] of VONDSTEN.entries()) { expect(a.tekst).toMatch(/[●◐◇○]/); for (const b of VONDSTEN.slice(i + 1)) expect(Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]), `${a.id} en ${b.id}`).toBeGreaterThan(4); }
  });
  it('zijn in twee talen verteld, en kort genoeg', async () => {
    const haal = () => import('../../src/gouda1670/spel/vondsten'), nl = await in_('nl', haal), en = await in_('en', haal); expect(en.ZOEK).not.toBe(nl.ZOEK);
    en.VONDSTEN.forEach((v, i) => { const a = nl.VONDSTEN[i]; expect(v.id).toBe(a.id); expect(v.kop).not.toBe(a.kop); for (const t of [v.tekst, a.tekst]) expect(t.length, t).toBeLessThan(125); for (const t of [v.kop, a.kop]) expect(t.length, t).toBeLessThan(27); });
  });
  it('zie je allemaal als je de route vliegt', () => {
    const breed = Math.tan((50 * Math.PI) / 180) * 0.8, hoog = Math.tan((50 * Math.PI) / 180) * (393 / 852) * 0.86, q = new Vector3(), uit: string[] = [];
    for (const v of VONDSTEN) { let beste = 0;
      for (const p of [LIJN, RONDE]) { let n = 0; for (let i = 0; i < p.length - 1; i++) { const a = p[i], c = p[(i + 6) % (p.length - 1)], L = Math.hypot(c.x - a.x, c.z - a.z) || 1, fx = (c.x - a.x) / L, fz = (c.z - a.z) / L; q.set(...v.pos).sub(a); const d = q.length(), voor = q.x * fx + q.z * fz, opzij = -q.x * fz + q.z * fx;
        n = d < v.straal && voor > 0.5 && Math.abs(opzij / voor) < breed && Math.abs(q.y / voor) < hoog && toen.kijk(a, q.divideScalar(d), d) > d - 1 ? n + 1 : 0; beste = Math.max(beste, n); } }
      if (beste <= 7) uit.push(`${v.id}: ${beste}`); }
    expect(uit).toEqual([]);
  });
  it('staan nergens in de vlieglijn', () => { for (const [id, v] of Object.entries(VERSTOPT)) for (const p of [...LIJN, ...RONDE]) if (p.y < v.h + 4 && p.y > v.h - 2) expect(Math.hypot(p.x - v.x, p.z + v.y), id).toBeGreaterThan(2.6); });
  it('het pak brieven gaat met rukjes omhoog en weer naar beneden, en de gevelsteen zoekt zijn hoogte', () => {
    let hoogst = 9, laagst = 0, sprong = 0; for (let t = 0; t < 48; t += 0.1) { const l = touw(t); hoogst = Math.min(hoogst, l); laagst = Math.max(laagst, l); sprong = Math.max(sprong, Math.abs(touw(t + 0.1) - l), Math.abs(passen(t + 0.1) - passen(t))); } expect(hoogst).toBeGreaterThan(0.9); expect(hoogst).toBeLessThan(1.6); expect(laagst).toBeGreaterThan(5.5); expect(laagst).toBeLessThan(6.6); expect(sprong).toBeLessThan(0.25);
  });
  it('bewegen rustig op hun plek', () => {
    const p = new Vector3(), m = new Vector3(); for (const r of ROEREND) { const q = r.vorm().getAttribute('position'); expect(q.count / 3).toBeLessThan(5000); m.set(r.bij.x, r.bij.h + r.straal, -r.bij.y); for (let t = 0; t < 30; t += 2) for (let j = 0; j < q.count; j += 11) expect(p.fromBufferAttribute(q, j).applyMatrix4(r.stand(t)).distanceTo(m)).toBeLessThan(r.straal * 1.5); }
  });
});
