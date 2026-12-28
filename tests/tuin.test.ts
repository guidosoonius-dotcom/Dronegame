import { Vector3 } from 'three';
import { expect, test } from 'vitest';
import { gouda, lees } from './hulp';
import { Bouwer } from '../src/stad/bouwer';
import { boomMaat, bouwTuin, metTuin, tuinBots } from '../src/stad/tuin';
import { BANEN } from '../src/route';
import { rondeLijn } from '../src/spel/gids';
import { hangLichtjes } from '../src/spel/lichtjes';
import { vrijZicht } from '../src/stad/iconen';

test('de tuinen bij het Willem Vroesenhuis en het museum houden de route vrij en zijn licht genoeg', () => {
  const oud = new Int16Array(lees('bomen.txt')), nieuw = metTuin(oud); let beuk = 0, anders = 0;
  for (let i = 0; i < oud.length; i++) if (oud[i] !== nieuw[i]) anders++; expect(anders).toBeLessThan(4); // er schuift één boom: de rode beuk
  const b = new Bouwer(); tuinBots(b); const p = b.bouw().attributes.position.array, muur: [number, number][] = []; for (let i = 0; i < p.length; i += 3) if (p[i + 1] < 4) muur.push([p[i], -p[i + 2]]); // de gewelven van de kerk hangen hoger
  for (const baan of BANEN) for (const { x, y: h, z } of baan.lijn.getSpacedPoints(Math.ceil(baan.lengte / 2))) { const y = -z; if (Math.hypot(x - 192, y + 92) > 45 && Math.hypot(x - 98, y + 126) > 45) continue; // bij het Willem Vroesenhuis en achter het museum
    for (let i = 0; i < nieuw.length; i += 3) { const { soort, straal } = boomMaat(nieuw[i + 2]); if (soort < 1 || h > (soort === 1 ? 3.8 : 0.7) + straal * 2.75) continue; // hoger dan de hoogste kruin van die maat; een heester heeft geen stam
      if (soort === 1) beuk++; expect(Math.hypot(nieuw[i] / 40 - x, nieuw[i + 1] / 40 - y) - straal, `${baan.id} boom ${i / 3}`).toBeGreaterThan(h > 3.8 ? 1 : 2); }
    for (const [u, v] of muur) if (h < 3) expect(Math.hypot(u - x, v - y)).toBeGreaterThan(1.5);
  }
  expect(beuk).toBeGreaterThan(0); const t = new Bouwer(); bouwTuin(t); expect(t.bouw().attributes.position.count / 3).toBeLessThan(12000);
});

test('geen route gaat door een boomkruin: anders zie je onderweg niets van de stad', () => {
  const b = metTuin(vrijZicht(new Int16Array(lees('bomen.txt')))), mis: string[] = []; let hoog = 0;
  const lijn = BANEN.flatMap(baan => { const g = rondeLijn(hangLichtjes(gouda, baan), baan); return [...baan.lijn.getSpacedPoints(Math.round(baan.lengte)), ...Array.from({ length: Math.floor(g.lengte) }, (_, i) => g.op(i, new Vector3()))].map(p => ({ id: baan.id, p })); });
  for (let i = 0; i < b.length; i += 3) {
    const x = b[i] / 40, y = b[i + 1] / 40, { soort, straal } = boomMaat(b[i + 2]), rr = straal * 1.12; if (soort > 0) continue; if (soort < 0) hoog++;
    const dicht = lijn.filter(({ p }) => Math.hypot(p.x - x, p.z + y) < rr); // de vorm van een kruin staat in `boomMaat` in shaders/groen.ts; hoe hoog hij is loot de videokaart
    for (const z of [0, 1]) { const h = rr * (1.08 + z * 0.3), top = 2.5 + z * 1.3 + (soort < 0 ? 4.2 : 0) + h * 0.78, fout = dicht.find(({ p }) => Math.hypot(Math.hypot(p.x - x, p.z + y) / rr, (p.y - top) / h) < 0.97); if (fout) mis.push(`${fout.id}: boom op ${x},${y}`); }
  }
  expect(mis).toEqual([]); expect(hoog).toBeGreaterThan(8); expect(hoog).toBeLessThan(40);
});
