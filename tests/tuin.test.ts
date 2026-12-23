import { expect, test } from 'vitest';
import { lees } from './hulp';
import { Bouwer } from '../src/stad/bouwer';
import { boomMaat, bouwTuin, metTuin, tuinBots } from '../src/stad/tuin';
import { BANEN } from '../src/route';

test('de tuin bij het Willem Vroesenhuis houdt de route vrij en is licht genoeg', () => {
  const oud = new Int16Array(lees('bomen.txt')), nieuw = metTuin(oud); let beuk = 0, anders = 0;
  for (let i = 0; i < oud.length; i++) if (oud[i] !== nieuw[i]) anders++; expect(anders).toBeLessThan(4); // er schuift één boom: de rode beuk
  const b = new Bouwer(); tuinBots(b); const p = b.bouw().attributes.position.array, muur: [number, number][] = []; for (let i = 0; i < p.length; i += 3) muur.push([p[i], -p[i + 2]]);
  for (const baan of BANEN) for (const { x, y: h, z } of baan.lijn.getSpacedPoints(Math.ceil(baan.lengte / 2))) { const y = -z; if (Math.hypot(x - 192, y + 92) > 45) continue;
    for (let i = 0; i < nieuw.length; i += 3) { const { soort, straal } = boomMaat(nieuw[i + 2]); if (!soort || h > 3.8 + straal * 2.75) continue; // hoger dan de hoogste kruin van die maat
      if (soort === 1) beuk++; expect(Math.hypot(nieuw[i] / 40 - x, nieuw[i + 1] / 40 - y) - straal, `${baan.id} boom ${i / 3}`).toBeGreaterThan(h > 3.8 ? 1 : 2); }
    for (const [u, v] of muur) if (h < 3) expect(Math.hypot(u - x, v - y)).toBeGreaterThan(1.5);
  }
  expect(beuk).toBeGreaterThan(0); const t = new Bouwer(); bouwTuin(t); expect(t.bouw().attributes.position.count / 3).toBeLessThan(6000);
});
