import { describe, expect, it } from 'vitest';
import { bandOp, lus, meng, totTel, type Moment } from '../src/muziek';
import { PARTITUUR } from '../src/partituur';
import { tuning } from '../src/tuning';
import { keur } from './klanken';

const { kruis, top } = tuning.vlucht;

describe('de muziek vliegt mee', () => {
  it('is in het menu rustig, zonder slagwerk, en houdt vlak voor het vertrek de adem in', () => {
    const rust = meng('rust', 0, 1, false), straks = meng('straks', 0, 1, false), weg = meng('vlucht', kruis, 1, false);
    expect(rust.slag).toBe(0); expect(rust.hard).toBeLessThan(weg.hard); expect(straks.open).toBeLessThan(rust.open / 4); expect(weg.open).toBeGreaterThan(straks.open * 10);
  });
  it('krijgt meer slagwerk en meer hoog naarmate je harder gaat en meer flow hebt', () => {
    for (const [a, b] of [[meng('vlucht', 2, 1, false), meng('vlucht', kruis, 1, false)], [meng('vlucht', kruis, 1, false), meng('vlucht', kruis, 4, false)]]) { expect(b.slag).toBeGreaterThan(a.slag + 0.2); expect(b.open).toBeGreaterThanOrEqual(a.open); }
    expect(meng('vlucht', top, 5, false).slag).toBe(1); expect(meng('vlucht', 0, 1, false).slag).toBeLessThan(0.2);
  });
  it('speelt in een race en na een record de hele band', () => { expect(meng('vlucht', 0, 1, true).slag).toBe(1); expect(meng('rust', 0, 1, true).slag).toBeGreaterThan(0.8); });
  it('zakt na een crash in als een band die blijft hangen, en valt met de accu stil', () => {
    const klap = meng('klap', 0, 1, true), leeg = meng('leeg', 0, 1, true); expect(klap.loop).toBeLessThan(0.6); expect(klap.open).toBeLessThan(400); expect(klap.vlot).toBeLessThan(0.1); expect(leeg.loop).toBeLessThan(0.1); expect(leeg.hard).toBe(0);
  });
  it('blijft altijd binnen de grenzen', () => {
    for (const m of ['rust', 'straks', 'vlucht', 'klap', 'terug', 'leeg', 'pauze'] as Moment[]) for (const v of [0, 7, 40]) for (const f of [0, 1, 5, 9]) for (const a of [true, false]) {
      const g = meng(m, v, f, a); expect(g.hard).toBeGreaterThanOrEqual(0); expect(g.hard).toBeLessThanOrEqual(1); expect(g.slag).toBeGreaterThanOrEqual(0); expect(g.slag).toBeLessThanOrEqual(1); expect(g.open).toBeGreaterThan(100); expect(g.open).toBeLessThanOrEqual(18000); expect(g.loop).toBeGreaterThan(0); expect(g.vlot).toBeGreaterThan(0);
    }
  });
});

describe('waar de band is', () => {
  const maten = Array.from({ length: 17 }, (_, i) => 4 + i * 2), rond = lus({ maten });
  it('loopt rond zonder een tel te missen', () => {
    const b = { op: 10, bij: 0, van: 1, naar: 1, tau: 1 }; expect(rond).toEqual([4, 36]); expect(bandOp(b, 10, rond)).toBe(0); expect(bandOp(b, 45.9, rond)).toBeCloseTo(35.9); expect(bandOp(b, 46, rond)).toBeCloseTo(4); expect(bandOp(b, 46 + 32 * 3 + 5, rond)).toBeCloseTo(9);
  });
  it('klopt ook als hij vertraagt', () => {
    const b = { op: 0, bij: 10, van: 1, naar: 0.4, tau: 0.2 }; let p = 10; for (let t = 0; t < 3; t += 1e-4) p += (0.4 + 0.6 * Math.exp(-t / 0.2)) * 1e-4; expect(bandOp(b, 3, rond)).toBeCloseTo(p, 3);
  });
  it('vindt de volgende tel', () => { expect(totTel(4, maten)).toBeCloseTo(0); expect(totTel(4.1, maten)).toBeCloseTo(0.4); expect(totTel(20.45, maten)).toBeCloseTo(0.05); expect(totTel(1.3, maten)).toBeCloseTo(0.2); for (let p = 0; p < 36; p += 0.137) expect(totTel(p, maten)).toBeLessThanOrEqual(0.5); });
  it('volgt muzikanten die iets versnellen', () => { const m = [1, 3, 4.96, 6.88]; expect(totTel(3.1, m)).toBeCloseTo(0.39); expect(totTel(4.96, m)).toBeCloseTo(0); expect(totTel(5.1, m)).toBeCloseTo(0.34); expect(totTel(4.95, m)).toBeCloseTo(0.01); });
});

describe('de nummers van Gouda', () => {
  it('heeft er een voor het gouden uur en een voor de winter', () => { expect(Object.keys(PARTITUUR).sort()).toEqual(['goud', 'pijpaarde']); });
  it.each(Object.entries(PARTITUUR))('%s past bij elkaar en loopt rond', (_, n) => keur(n));
});
