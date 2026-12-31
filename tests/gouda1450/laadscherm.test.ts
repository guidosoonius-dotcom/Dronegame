import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PAGINA } from '../../src/gouda1450/pagina';
import { BANEN, KORT } from '../../src/route';
import { opLijn } from '../../src/scherm/voorfilm';
import { FEITEN, TEKEN, TIPS } from '../../src/gouda1450/spel/feiten';
import { LANDMARKS } from '../../src/spel/take';
import { ALLES, SAMEN } from '../../src/stad/bestanden';
import { eerst } from '../../src/stad/halen';
import { PLAATS } from '../../src/plaats';

const maat = (k: string) => { const f = k.replace(/^.*\/src\//, 'src/').split('?')[0]; for (const m of [f, `src/gouda1450/stad/data/${basename(f)}`, `src/gouda1450/beeld/data/${basename(f)}`, `src/beeld/data/${basename(f)}`]) { try { return statSync(m).size; } catch { /* de volgende map */ } } throw new Error(k); };
const som = Object.keys(ALLES).reduce((s, k) => s + maat(k), 0);

describe('laadscherm', () => {
  it('telt goed mee, en haalt alles in één keer op', () => { expect(eerst('goud').length).toBe(Object.keys(ALLES).length); for (const s of ['goud', 'pijpaarde'] as const) expect(Math.abs(SAMEN[s] / som - 1), `${s}: ${som}`).toBeLessThan(0.01); });
  it('blijft kleiner dan het Gouda van nu', () => { const map = 'src/gouda1450/scherm/beeld', beeld = readdirSync(map).filter(f => f !== 'pijpaarde.avif').reduce((s, f) => s + statSync(`${map}/${f}`).size, 0); expect(beeld).toBeLessThan(200_000); expect(som + beeld).toBeLessThan(5_700_284); });
  it('vliegt van links onder in beeld de verte in, naar het kasteel', () => { const [x0, y0, m0] = opLijn(0, -0.04), [x1, y1, m1] = opLijn(1, -0.04); expect(x0).toBeLessThan(0); expect(y0).toBeGreaterThan(y1); expect(m0).toBeCloseTo(1); expect(m1).toBeLessThan(0.15); expect(x1).toBeGreaterThan(0.69); let was = -1; for (let i = 0; i <= 40; i++) { const [x] = opLijn(i / 40, -0.04); expect(x).toBeGreaterThan(was); was = x; } });
  it('weet iets over elke plek die je kunt filmen, en zegt erbij hoe zeker dat is', () => {
    const namen = Object.keys(FEITEN); for (const l of LANDMARKS) expect(namen).toContain(l.naam); for (const n of Object.keys(PLAATS.teZien)) expect(namen).toContain(n); const tekens = Object.values(TEKEN);
    for (const t of Object.values(FEITEN)) { expect(tekens.filter(q => t.endsWith(q)).length, t).toBe(1); expect(t.length, t).toBeLessThan(152); } for (const [, t] of TIPS) expect(t.length, t).toBeLessThan(152);
  });
});

describe('de pagina', () => {
  const bron = readFileSync('index.html', 'utf8'), html = PAGINA.reduce((h, [oud, nieuw]) => { expect(h.split(oud).length, oud).toBe(2); return h.replace(oud, () => nieuw); }, bron);
  it('gaat heen en weer tussen nu en 1450', () => { expect(bron).toContain('id="tijdknop" href="/1450/"'); expect(html).toContain('id="tijdknop" href="/"'); expect(html).toContain('data-stad="toen"'); expect(BANEN.every(b => KORT[b.id].length < 11)).toBe(true); });
  it('heeft nog geen scorebord, geen samen racen en geen winter', () => { for (const id of ['raceknop', 'bordknop', 'moment', 'noemknop', 'wieben']) expect(html).toMatch(new RegExp(`id="${id}" hidden`)); });
});
