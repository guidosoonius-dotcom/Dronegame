import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { Box3, BufferGeometry, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { PAGINA } from '../../src/amstelveen/pagina';
import { BANEN, KORT } from '../../src/route';
import { opLijn } from '../../src/scherm/voorfilm';
import { FEITEN, TIPS } from '../../src/spel/feiten';
import { LANDMARKS } from '../../src/spel/take';
import { ALLES, SAMEN } from '../../src/stad/bestanden';
import { MAT } from '../../src/stad/bouwer';
import { eerst, LATER } from '../../src/stad/halen';
import { stad } from './hulp';

const WEG = ['platen', 'stof_handvorm', 'stof_lei']; // alleen in Gouda te zien
const mappen = ['src/amstelveen/stad/data', 'src/beeld/data'].flatMap(m => readdirSync(m).filter(f => /\.(txt|webp)$/.test(f)).map(f => `${m}/${f}`)).concat('src/stad/data/modellen.txt').filter(f => !WEG.some(w => f.endsWith(`/${w}.webp`))), eigen = (f: string) => f.replace('src/', 'src/amstelveen/'), maat = (f: string) => statSync(existsSync(eigen(f)) ? eigen(f) : f).size, som = Math.max(...(['goud', 'pijpaarde'] as const).map(s => mappen.filter(f => !LATER[s].some(l => f.endsWith(`/${l}.webp`))).reduce((t, f) => t + maat(f), 0))); // een eigen bestand met dezelfde naam komt in de plaats van dat van Gouda

describe('laadscherm', () => {
  it('haalt de kaart van Amstelveen op, en niets van de Goudse stad', () => { const namen = Object.keys(ALLES).map(k => k.split('/').at(-1)); expect(namen.sort()).toEqual(mappen.map(f => f.split('/').at(-1)).sort()); for (const s of ['goud', 'pijpaarde'] as const) expect(Math.abs(SAMEN[s] / som - 1)).toBeLessThan(0.02); expect(eerst('goud').length).toBe(mappen.length - LATER.goud.length); });
  it('blijft klein: samen met het laadbeeld onder de 5 MB', () => { const map = 'src/amstelveen/scherm/beeld'; expect(readdirSync(map).sort()).toEqual(['goud.avif', 'klei.avif', 'pijpaarde.avif']); const beeld = readdirSync(map).filter(f => f !== 'pijpaarde.avif').reduce((s, f) => s + statSync(`${map}/${f}`).size, 0); expect(beeld).toBeLessThan(260_000); expect(som + beeld + 420_000).toBeLessThan(5_000_000); });
  it('laat alleen weg wat er niet staat: geen lei, geen etalages of planten; het water houdt zijn kroos', () => {
    const codes = new Set<number>(), tel = (g: BufferGeometry) => { const k = g.attributes.aKleur, p = g.attributes.position, lens = new Box3(), q = new Vector3(); if (k) for (let i = 0; i < k.count; i++) { const m = Math.round(k.getW(i) * 255); codes.add(m); if (m === MAT.ruit) lens.expandByPoint(q.fromBufferAttribute(p, i)); } if (!lens.isEmpty()) expect(lens.getSize(q).length()).toBeLessThan(0.1); }; // het enige glas is de lens van een drone
    tel(stad.detail); for (const g of stad.groepen) for (const v of Object.values(g)) if (v instanceof BufferGeometry) tel(v); expect(codes.size).toBeGreaterThan(4);
    for (const m of [MAT.lei, MAT.plant, MAT.glas, MAT.lood, MAT.etalage, MAT.raam]) expect(codes.has(m), `materiaal ${m}`).toBe(false);
    for (const f of ['gebouw', 'omgeving', 'binnen']) expect(readFileSync(`src/amstelveen/beeld/shaders/${f}.ts`, 'utf8'), f).not.toMatch(/\bplaat(Fijn)?\(|uPlaat/);
    expect(readFileSync('src/beeld/shaders/omgeving.ts', 'utf8').match(/\bplaat(Fijn)?\([^;]*;/g)).toEqual(['plaat((e+drijf)/3.4,4.);']); // het water van Gouda gebruikt alleen het kroos
  });
  it('vliegt van links onder in beeld de verte in, naar de Zuidvin', () => { const [x0, y0, m0] = opLijn(0, -0.04), [x1, y1, m1] = opLijn(1, -0.04); expect(x0).toBeLessThan(0); expect(y0).toBeGreaterThan(y1); expect(m0).toBeCloseTo(1); expect(m1).toBeLessThan(0.15); expect(x1).toBeGreaterThan(0.7); expect(x1).toBeLessThan(0.8); });
  it('weet iets over elke plek die je kunt filmen, kort genoeg om te lezen', () => { expect(LANDMARKS.map(l => l.naam).sort()).toEqual(Object.keys(FEITEN).sort()); for (const t of [...Object.values(FEITEN), ...TIPS.map(x => x[1])]) { expect(t.length).toBeLessThan(110); expect(t).not.toMatch(/Gouda|Goudse/); } });
});

describe('de pagina', () => {
  const html = PAGINA.reduce((h, [oud, nieuw]) => { expect(h.split(oud).length, oud).toBe(2); return h.replace(oud, () => nieuw); }, readFileSync('index.html', 'utf8'));
  it('heeft het nergens meer over Gouda', () => { expect(html).not.toMatch(/gouda|goudse/i); expect(html).toContain('data-stad="amstelveen"'); expect(BANEN.every(b => KORT[b.id].length < 9)).toBe(true); });
  it('zegt dat het geen product van KPMG is, en gebruikt de naam verder niet', () => { const keer = html.match(/[^.>]*KPMG[^.<]*/g)!; expect(keer.length).toBeGreaterThanOrEqual(2); for (const k of keer) expect(k).toMatch(/geen product van KPMG|Geen product van KPMG|geen band met KPMG/); });
});
