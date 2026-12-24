// De muziekbestanden nameten, zonder ze af te spelen.
import { existsSync, readFileSync } from 'node:fs';
import { expect } from 'vitest';
import type { Nummer } from '../src/partituur';

const RAAM = [44100, 48000, 32000], KBIT = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
/** Hoe lang een mp3 duurt, in seconden: tel de blokjes. */
export function duur(pad: string): number {
  const b = readFileSync(pad); let p = b.toString('latin1', 0, 3) === 'ID3' ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0, t = 0;
  while (p + 4 < b.length && b[p] === 255 && (b[p + 1] & 0xfa) === 0xfa) { const hz = RAAM[(b[p + 2] >> 2) & 3]; t += 1152 / hz; p += Math.floor((144000 * KBIT[b[p + 2] >> 4]) / hz) + ((b[p + 2] >> 1) & 1); }
  return t;
}

/** Klopt een nummer: de bestanden zijn er, ze zijn klein genoeg voor onderweg, de twee lagen lopen gelijk en de maatstrepen passen erin. */
export function keur(n: Nummer) {
  const paden = [n.melodie, n.slag].map(u => u.replace(/^\//, '').replace(/\?.*$/, '')); for (const p of paden) expect(existsSync(p), p).toBe(true);
  const zwaar = paden.map(p => readFileSync(p).length); expect(zwaar[0] + zwaar[1]).toBeLessThan(2.6e6); const [a, b] = paden.map(duur); expect(Math.abs(a - b)).toBeLessThan(0.06);
  const m = n.maten, maat = m.slice(1).map((t, i) => t - m[i]), midden = [...maat].sort((x, y) => x - y)[maat.length >> 1]; expect(m[0]).toBeGreaterThan(0.1); expect(m[m.length - 1]).toBeLessThan(a); expect(m.length).toBeGreaterThan(24);
  for (const l of maat) expect(Math.abs(l / midden - 1)).toBeLessThan(0.04); // echte muzikanten, maar wel in de maat
  expect(m[m.length - 1] - m[0]).toBeGreaterThan(60); // een vlucht duurt 75 seconden: je hoort het hooguit één keer opnieuw beginnen
  expect(n.toon[0][0]).toBe(0); n.toon.forEach(([vanaf, hz], i) => { expect(hz).toBeGreaterThan(520); expect(hz).toBeLessThan(1050); if (i) { expect(vanaf).toBeGreaterThan(n.toon[i - 1][0]); expect(m.some(t => Math.abs(t - vanaf) < 0.05), `toon ${vanaf} valt op een maatstreep`).toBe(true); } });
}
