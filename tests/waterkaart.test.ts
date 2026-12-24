import { expect, test } from 'vitest';
import { Waterkaart } from '../src/beeld/waterkaart';

const N = 40, VAK = 8; let zaad = 5; const kans = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;

test('wat in het water te zien is wordt nooit overgeslagen, en veel van de rest wel', () => {
  let overgeslagen = 0, samen = 0;
  for (let k = 0; k < 60; k++) {
    const nat = Array.from({ length: N * N }, () => kans() < 0.012), kaart = new Waterkaart(N, VAK, -160, -160, (x, y) => nat[y * N + x]), ligt = (x: number, z: number) => { const i = Math.floor((x + 160) / VAK), j = Math.floor((-z + 160) / VAK); return i >= 0 && j >= 0 && i < N && j < N && nat[j * N + i]; };
    for (let m = 0; m < 40; m++) {
      const ox = (kans() - 0.5) * 300, oz = (kans() - 0.5) * 300, oog = 0.5 + kans() * 30, x0 = (kans() - 0.5) * 300, z0 = (kans() - 0.5) * 300, b = 1 + kans() * 60, d = 1 + kans() * 60, top = kans() * 40; let ziet = false;
      for (let i = 0; i < 400 && !ziet; i++) { const x = x0 + kans() * b, z = z0 + kans() * d, h = kans() * top, t = oog / (oog + h); ziet = ligt(ox + (x - ox) * t, oz + (z - oz) * t); }
      const ja = kaart.raakt(ox, oog, oz, x0, z0, x0 + b, z0 + d, top); if (ziet) expect(ja).toBe(true); samen++; if (!ja) overgeslagen++;
    }
  }
  expect(overgeslagen / samen).toBeGreaterThan(0.1);
});

test('zonder water is er niets te zien, en vlak achter een vijver wel', () => {
  const leeg = new Waterkaart(N, VAK, -160, -160, () => false); expect(leeg.raakt(0, 5, 0, 10, 10, 12, 12, 8)).toBe(false);
  const vijver = new Waterkaart(N, VAK, -160, -160, (x, y) => x === 25 && y === 20); // van 40 tot 48 oost, 0 tot 8 noord
  expect(vijver.raakt(20, 5, -4, 60, -8, 64, 0, 12)).toBe(true); expect(vijver.raakt(20, 5, -4, 60, 60, 64, 64, 12)).toBe(false); expect(vijver.raakt(20, 5, -4, 120, -8, 124, 0, 1.5)).toBe(false);
});
