import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { BANEN } from '../../src/gouda1670/route';
import { maakOmgeving } from '../../src/sim/botsing';
import { golf, JAAR, jaar, kijk, MIDDEN, naarStart, SCHOTEN, schotTijd, STENEN, TIJD, tussen } from '../../src/gouda1670/spel/sprongpad';
import { WAAG } from '../../src/gouda1670/stad/waag';
import { stad } from './hulp';

describe('de sprong naar 1670', () => {
  const s = BANEN[0].start, begin = new Vector3(s.pos.x, s.pos.y, s.pos.z);
  it('begint voor de Waag en laat alles heel', () => { const b = kijk(0), oost = b.pos.x - WAAG.x, noord = -b.pos.z - WAAG.y, diep = oost * WAAG.ux + noord * WAAG.uy; expect(diep).toBeLessThan(-18); expect(Math.hypot(oost, noord)).toBeLessThan(40); expect(STENEN).toBe(false); });
  it('eindigt precies waar de route begint, met de neus de goede kant op', () => {
    naarStart(begin, s.yaw); const b = kijk(TIJD.eind), neus = b.naar.clone().sub(b.pos).setY(0).normalize();
    expect(b.pos.distanceTo(begin)).toBeLessThan(0.05); expect(neus.x).toBeCloseTo(-Math.sin(s.yaw), 2); expect(neus.z).toBeCloseTo(-Math.cos(s.yaw), 2);
  });
  it('vliegt vloeiend: geen sprongen in plek of kijkrichting', () => {
    naarStart(begin, s.yaw); let was = kijk(0); for (let t = 1 / 60; t <= TIJD.eind; t += 1 / 60) { const b = kijk(t), a = was.naar.clone().sub(was.pos).normalize(), c = b.naar.clone().sub(b.pos).normalize(); expect(b.pos.distanceTo(was.pos), `plek op ${t.toFixed(2)}`).toBeLessThan(4); expect(a.angleTo(c), `blik op ${t.toFixed(2)}`).toBeLessThan(0.03); was = b; }
  });
  it('blijft de hele tijd vrij van huizen, muren en torens', () => { naarStart(begin, s.yaw); const om = maakOmgeving(stad.bots, stad.botsStijl, () => 'goud'), weg = new Vector3(); for (let t = 0; t <= TIJD.eind; t += 0.1) expect(om.afstand(kijk(t).pos, weg), `op ${t.toFixed(1)} s`).toBeGreaterThan(1.5); });
  it('laat de golf bij de Waag beginnen en eerst langzaam over het plein kruipen', () => { expect(golf(TIJD.golf - 0.01)).toBe(0); expect(golf(TIJD.golf)).toBeLessThan(6); expect(golf(TIJD.golf + 2)).toBeLessThan(26); expect(golf(TIJD.golfAf)).toBeGreaterThan(230); expect(Math.hypot(MIDDEN.x - WAAG.x, MIDDEN.y - WAAG.y)).toBeLessThan(7); let w = 0; for (let t = 0; t <= TIJD.golfAf; t += 0.05) { expect(golf(t)).toBeGreaterThanOrEqual(w); w = golf(t); } });
  it('telt van nu terug naar 1670 en nooit vooruit', () => { expect(JAAR).toBe(1670); expect(jaar(0, 2027)).toBe(2027); expect(jaar(TIJD.golfAf, 2027)).toBe(1670); let w = 2027; for (let t = 0; t < TIJD.eind; t += 0.05) { const j = jaar(t, 2027); expect(j).toBeLessThanOrEqual(w); w = j; } });
  it('zit altijd tussen twee opnamen, ook als het rondje voorbij is', () => { for (let t = 0; t < TIJD.eind; t += 0.1) { const [i, d] = tussen(t); expect(i).toBeGreaterThanOrEqual(0); expect(i + 1).toBeLessThan(SCHOTEN.aantal); expect(d).toBeGreaterThanOrEqual(0); expect(d).toBeLessThanOrEqual(1); } expect(schotTijd(SCHOTEN.aantal - 1)).toBeCloseTo(SCHOTEN.tot); });
});
