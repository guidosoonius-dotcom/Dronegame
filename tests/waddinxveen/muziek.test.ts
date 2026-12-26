import { describe, expect, it } from 'vitest';
import { PARTITUUR } from '../../src/partituur';
import { keur } from '../klanken';

describe('de nummers van Waddinxveen', () => {
  it('zijn andere dan die van Gouda', () => { expect(Object.keys(PARTITUUR).sort()).toEqual(['goud', 'pijpaarde']); for (const n of Object.values(PARTITUUR)) for (const u of [n.melodie, n.slag]) expect(u).toContain('waddinxveen/klank/'); });
  it.each(Object.entries(PARTITUUR))('%s past bij elkaar en loopt rond', (_, n) => keur(n));
});
