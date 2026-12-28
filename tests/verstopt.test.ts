import { afterAll, describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { BANEN } from '../src/route';
import { maakOmgeving } from '../src/sim/botsing';
import { rondeLijn } from '../src/spel/gids';
import { hangLichtjes } from '../src/spel/lichtjes';
import { VONDSTEN } from '../src/spel/vondsten';
import { ROEREND, VERSTOPT } from '../src/stad/verstopt';
import { gouda, stad } from './hulp';
import { in_, ruimOp } from './talen';

afterAll(ruimOp);
const LIJNEN = BANEN.map(b => ({ id: b.id, p: b.lijn.getSpacedPoints(Math.round(b.lijn.getLength())) })), RONDES = BANEN.map(b => { const g = rondeLijn(hangLichtjes(gouda, b), b); return { id: `${b.id} langs de lichtjes`, p: Array.from({ length: Math.floor(g.lengte) }, (_, i) => g.op(i, new Vector3())) }; });

describe('de Goudse grapjes', () => {
  it('hebben elk een eigen naam en een eigen plek', () => {
    expect(VONDSTEN).toHaveLength(23); expect(new Set(VONDSTEN.map(v => v.id)).size).toBe(23); expect(VONDSTEN.map(v => v.id).sort()).toEqual(Object.keys(VERSTOPT).sort()); expect(VONDSTEN.filter(v => v.stijl).map(v => v.id)).toEqual(['sneeuwpop']);
    for (const [i, a] of VONDSTEN.entries()) for (const b of VONDSTEN.slice(i + 1)) expect(Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]), `${a.id} en ${b.id}`).toBeGreaterThan(4);
  });
  it('zijn in twee talen verteld, en kort genoeg', async () => {
    const haal = () => import('../src/spel/vondsten'), nl = await in_('nl', haal), en = await in_('en', haal); expect(en.MAKERS).toEqual([]); expect(en.ZOEK).not.toBe(nl.ZOEK);
    en.VONDSTEN.forEach((v, i) => { const a = nl.VONDSTEN[i]; expect(v.id).toBe(a.id); expect(v.kop).not.toBe(a.kop); expect(v.tekst).not.toBe(a.tekst); for (const t of [v.tekst, a.tekst]) expect(t.length, t).toBeLessThan(115); for (const t of [v.kop, a.kop]) expect(t.length, t).toBeLessThan(29); });
  });
  it('zie je allemaal als je de routes vliegt', () => { // zoals speur() in main.ts kijkt: dichtbij genoeg, in beeld en niets ervoor, en dat lang genoeg om het te herkennen
    const breed = Math.tan((50 * Math.PI) / 180) * 0.8, hoog = Math.tan((50 * Math.PI) / 180) * (393 / 852) * 0.86, q = new Vector3();
    for (const v of VONDSTEN) { const om = maakOmgeving(stad.bots, stad.botsStijl, () => v.stijl ?? 'goud'); let beste = 0;
      for (const { p } of RONDES) { let n = 0; for (let i = 0; i < p.length - 1; i++) { const a = p[i], c = p[(i + 6) % (p.length - 1)], L = Math.hypot(c.x - a.x, c.z - a.z) || 1, fx = (c.x - a.x) / L, fz = (c.z - a.z) / L; q.set(...v.pos).sub(a); const d = q.length(), diep = q.x * fx + q.z * fz; if (d < v.straal && diep > 0.5 && Math.abs(q.z * fx - q.x * fz) < breed * diep && Math.abs(q.y) < hoog * diep && om.kijk(a, q.divideScalar(d), d) > d - 2.5) n++; } beste = Math.max(beste, n); }
      expect(beste, v.id).toBeGreaterThan(7); }
  });
  it('staan nergens in de vlieglijn', () => {
    for (const [id, v] of Object.entries(VERSTOPT)) for (const l of [...LIJNEN, ...RONDES]) for (const p of l.p) { const hier = Math.hypot(p.x - v.x, p.z + v.y); if (p.y < v.h + 5 && p.y > v.h - 2) expect(hier, `${id} langs ${l.id}`).toBeGreaterThan(2.9); }
  });
  it('bewegen rustig en binnen het vak waarin ze getekend worden', () => {
    const p = new Vector3(), voor = new Vector3(), midden = new Vector3();
    for (const [i, r] of ROEREND.entries()) { const g = r.vorm(), q = g.getAttribute('position'); expect(q.count / 3, `nummer ${i}`).toBeLessThan(5000); midden.set(r.bij.x, r.bij.h + r.straal, -r.bij.y); let ver = 0, snel = 0;
      for (let t = 0; t < 30; t += 0.25) { const m = r.stand(t); for (let j = 0; j < q.count; j += 7) ver = Math.max(ver, p.fromBufferAttribute(q, j).applyMatrix4(m).distanceTo(midden)); }
      for (let t = 0; t < 40; t += 0.05) { const m = r.stand(t); p.setFromMatrixPosition(m); if (t && m.determinant() > 0.02) snel = Math.max(snel, p.distanceTo(voor) / 0.05); voor.copy(p); }
      expect(ver, `nummer ${i}`).toBeLessThan(r.straal * 1.5); expect(snel, `nummer ${i}`).toBeLessThan(3); }
  });
});
