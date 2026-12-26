import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { nieuweActies } from '../src/invoer/acties';
import { opLijn, veer } from '../src/scherm/voorfilm';
import { nieuweToestand } from '../src/sim/vlucht';
import { FEITEN, TIPS } from '../src/spel/feiten';
import { LANDMARKS, Take } from '../src/spel/take';
import { ALLES, SAMEN } from '../src/stad/bestanden';
import { eerst, LATER } from '../src/stad/halen';
import { tuning } from '../src/tuning';

const mappen = ['src/stad/data', 'src/beeld/data'].flatMap(m => readdirSync(m).filter(f => /\.(txt|webp)$/.test(f)).map(f => `${m}/${f}`));

const nodig = (stijl: 'goud' | 'pijpaarde') => eerst(stijl).reduce((s, k) => s + statSync(join('src/stad', k)).size, 0);

describe('laadscherm', () => {
  it('telt alles mee in de voortgang wat je voor het menu nodig hebt', () => { expect(Object.keys(ALLES).length).toBe(mappen.length); for (const s of ['goud', 'pijpaarde'] as const) { expect(eerst(s).length).toBe(mappen.length - LATER[s].length); expect(Math.abs(SAMEN[s] / nodig(s) - 1)).toBeLessThan(0.01); } });
  it('blijft klein: samen met het laadbeeld onder de 6,5 MB', () => { // je haalt alleen het beeld van je eigen stijl op
    const beeld = readdirSync('src/scherm/beeld').filter(f => f !== 'pijpaarde.avif').map(f => statSync(`src/scherm/beeld/${f}`).size); expect(beeld.reduce((a, b) => a + b, 0)).toBeLessThan(260_000);
    for (const s of ['goud', 'pijpaarde'] as const) expect(nodig(s) + beeld.reduce((a, b) => a + b, 0) + 420_000).toBeLessThan(6_500_000); // de code is ingepakt ongeveer 0,4 MB
  });
  it('vliegt altijd vooruit en schiet niet door', () => {
    for (const [p, v, doel, sec] of [[0, 0, 0.5, 1], [0.2, 0.9, 0.24, 1], [0.5, 0, 0.95, 5], [0.6, 2, 1, 0.5]]) { let vorige = p; for (let t = 0; t <= sec; t += sec / 40) { const [q] = veer(p, v, doel, 6.5 / sec, t); expect(q).toBeGreaterThanOrEqual(vorige - 1e-9); expect(q).toBeLessThanOrEqual(doel); vorige = q; } expect(vorige).toBeGreaterThan(p + (doel - p) * 0.98); }
  });
  it('gaat van links onder in beeld de verte in, naar de voet van de toren', () => {
    const [x0, y0, m0] = opLijn(0, -0.04), [x1, y1, m1] = opLijn(1, -0.04); expect(x0).toBeLessThan(0); expect(y0).toBeGreaterThan(y1); expect(m0).toBeCloseTo(1); expect(m1).toBeLessThan(0.15); expect(x1).toBeGreaterThan(0.7); expect(x1).toBeLessThan(0.8);
  });
  it('weet iets over elk pand dat je kunt filmen, kort genoeg om te lezen', () => { expect(LANDMARKS.map(l => l.naam).sort()).toEqual(Object.keys(FEITEN).sort()); for (const t of [...Object.values(FEITEN), ...TIPS.map(x => x[1])]) expect(t.length).toBeLessThan(110); });
  it('vertelt over het vliegen wat ook echt zo is', () => {
    const punten = (d: number) => { const take = new Take({ afstand: () => 14, kijk: (_, __, m) => m }, new Float32Array()), t = nieuweToestand(); t.pos.set(0, 9, 0); t.vel.set(0, 0, -10); t.dichtst = d; take.stap(t, nieuweActies(1), 0.01, 99); return take.s.rakel / take.s.meters; };
    expect(punten(0.59)).toBeCloseTo(8, 1); expect(punten(1.55)).toBeCloseTo(1, 1); expect(tuning.take.duur).toBe(75); expect(TIPS.map(t => t[1]).join()).toMatch(/75 seconden/);
  });
});
