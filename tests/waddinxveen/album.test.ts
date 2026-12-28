import { describe, expect, it } from 'vitest';
import { BANEN } from '../../src/route';
import { maakFilmpje, vliegNa } from '../../src/spel/album';
import { Opname } from '../../src/spel/opname';
import { niets, rondje, verborgen } from '../plakboek';
import { waddinxveen } from './hulp';
import { PLEK } from '../../src/waddinxveen/spel/vondsten';
import { KAT } from '../../src/waddinxveen/stad/verstopt';

describe('het album', () => {
  it('elk pand en elk verstopt ding is ergens vandaan goed te zien', () => { expect(verborgen(waddinxveen)).toEqual([]); });
  it('weet waar de curlingkat is voordat het winter wordt', () => { expect(Math.hypot(KAT.x - PLEK.kat[0], KAT.y + PLEK.kat[2])).toBeLessThan(2); });
  it('knipt de momenten uit een take, ook als hij al in de opslag lag', () => {
    let gezien = 0; for (const b of BANEN) {
      const x = rondje(waddinxveen, b), oud = Opname.lees(JSON.parse(JSON.stringify(x.lijn.bewaar())))!, werk = vliegNa(oud, b, waddinxveen, niets); let r = werk.next(); while (!r.done) r = werk.next(); const af = (m: typeof x.s.momenten) => m.filter(q => q.soort === 'opdracht').map(q => q.naam).sort(); expect(af(r.value)).toEqual(af(x.s.momenten));
      b.opdrachten.forEach((o, i) => { const f = maakFilmpje(x.lijn, x.s.momenten, b, i, 'goud', 900); expect(!!f).toBe(x.s.opdrachten[i].klaar); if (f) { gezien++; expect(f.stukken).toHaveLength(o.doel.wat === 'iconen' ? o.doel.namen.length : 1); } });
    } expect(gezien).toBeGreaterThan(3);
  });
});
