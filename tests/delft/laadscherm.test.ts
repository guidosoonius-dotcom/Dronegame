import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAGINA } from '../../src/delft/pagina';
import { PLAATS } from '../../src/plaats';
import { BANEN, KORT } from '../../src/route';
import { opLijn } from '../../src/scherm/voorfilm';
import { FEITEN, TIPS } from '../../src/spel/feiten';
import { LANDMARKS } from '../../src/spel/take';
import { ALLES, SAMEN } from '../../src/stad/bestanden';
import { eerst, LATER } from '../../src/stad/halen';

const mappen = ['src/delft/stad/data', 'src/beeld/data'].flatMap(m => readdirSync(m).filter(f => /\.(txt|webp)$/.test(f)).map(f => `${m}/${f}`)).concat('src/stad/data/modellen.txt'), eigen = (f: string) => f.replace('src/', 'src/delft/'), maat = (f: string) => statSync(existsSync(eigen(f)) ? eigen(f) : f).size;
const som = Object.fromEntries((['goud', 'pijpaarde'] as const).map(s => [s, mappen.filter(f => !LATER[s].some(l => f.endsWith(`/${l}.webp`))).reduce((t, f) => t + maat(f), 0)])) as Record<'goud' | 'pijpaarde', number>;

describe('laadscherm', () => {
  it('haalt de kaart van Delft op, en niets van de Goudse stad', () => { const namen = Object.keys(ALLES).map(k => k.split('/').at(-1)); expect(namen.sort()).toEqual(mappen.map(f => f.split('/').at(-1)).sort()); for (const s of ['goud', 'pijpaarde'] as const) expect(Math.abs(SAMEN[s] / som[s] - 1), `${s}: ${som[s]}`).toBeLessThan(0.02); expect(eerst('goud').length).toBe(mappen.length - LATER.goud.length); });
  it('blijft klein: samen met het laadbeeld onder de 6,5 MB', () => { const map = 'src/delft/scherm/beeld'; expect(readdirSync(map).sort()).toEqual(['goud.avif', 'klei.avif', 'pijpaarde.avif']); const beeld = readdirSync(map).filter(f => f !== 'pijpaarde.avif').reduce((s, f) => s + statSync(`${map}/${f}`).size, 0); expect(beeld).toBeLessThan(260_000); expect(Math.max(som.goud, som.pijpaarde) + beeld + 420_000).toBeLessThan(6_500_000); });
  it('vliegt van links onder in beeld de verte in, naar het torentje bij de ingang', () => { const [x0, y0, m0] = opLijn(0, -0.04), [x1, y1, m1] = opLijn(1, -0.04); expect(x0).toBeLessThan(0); expect(y0).toBeGreaterThan(y1); expect(m0).toBeCloseTo(1); expect(m1).toBeLessThan(0.15); expect(x1).toBeGreaterThan(0.69); expect(x1).toBeLessThan(0.8); let was = -1; for (let i = 0; i <= 40; i++) { const [x] = opLijn(i / 40, -0.04); expect(x).toBeGreaterThan(was); was = x; } });
  it('weet iets over elke plek die je kunt filmen, kort genoeg om te lezen', () => { expect(LANDMARKS.map(l => l.naam).sort()).toEqual(Object.keys(FEITEN).sort()); for (const n of Object.keys(PLAATS.teZien)) expect(Object.keys(FEITEN)).toContain(n); for (const t of [...Object.values(FEITEN), ...TIPS.map(x => x[1])]) { expect(t.length, t).toBeLessThan(110); expect(t).not.toMatch(/Gouda|Goudse|Amstelveen/); } });
});

describe('de pagina', () => {
  const html = PAGINA.reduce((h, [oud, nieuw]) => { expect(h.split(oud).length, oud).toBe(2); return h.replace(oud, () => nieuw); }, readFileSync('index.html', 'utf8'));
  it('heeft het nergens meer over Gouda', () => { expect(html).not.toMatch(/gouda|goudse/i); expect(html).toContain('data-stad="delft"'); expect(BANEN.every(b => KORT[b.id].length < 11)).toBe(true); });
  it('zegt dat het geen product van DUWO is, en gebruikt de naam verder niet', () => { const keer = html.match(/[^.>]*DUWO[^.<]*/g)!; expect(keer.length).toBe(2); for (const k of keer) expect(k).toMatch(/[Gg]een product van DUWO/); });
});
