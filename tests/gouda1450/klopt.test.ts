// Het kaartje 'Klopt dit?': elke plek eerlijk, in twee talen, met beelden die er zijn en bronnen die kloppen van vorm.
import { existsSync, readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { in_, ruimOp } from '../talen';

afterAll(ruimOp);
const haal = async () => ({ inhoud: await import('../../src/gouda1450/scherm/kloptinhoud'), feiten: await import('../../src/gouda1450/spel/feiten') });

describe('Klopt dit?', () => {
  it('zet per plek het spel naast een bron, met beelden die bestaan', async () => {
    const { inhoud } = await in_('nl', haal); expect(new Set(inhoud.PLEKKEN.map(p => p.id)).size).toBe(inhoud.PLEKKEN.length);
    for (const p of inhoud.PLEKKEN) for (const kant of ['spel', 'bron'] as const) { expect(existsSync(`src/gouda1450/scherm/beeld/klopt/${p.id}-${kant}.webp`), `${p.id} ${kant}`).toBe(true); expect(p[kant].src).toContain(`${p.id}-${kant}`); expect(p[kant].alt.length).toBeGreaterThan(15); }
  });
  it('geeft elk onderdeel een teken, en laat op elke plek zien wat we zelf kozen of niet zeker weten', async () => {
    const { inhoud, feiten } = await in_('nl', haal);
    for (const p of inhoud.PLEKKEN) { expect(p.delen.length).toBe(4); for (const d of p.delen) { expect(d.teken in feiten.TEKEN, d.kop).toBe(true); expect(d.spel ?? d.bron, d.kop).toBeDefined(); for (const q of [d.spel, d.bron]) if (q) for (const x of q) { expect(x).toBeGreaterThan(4); expect(x).toBeLessThan(96); } } expect(p.delen.some(d => d.teken !== 'zeker'), p.id).toBe(true); }
  });
  it('houdt zijn opmaak binnen het kaartje: namen als groot en bron bestaan ook in het menu', () => {
    const css = readFileSync('src/gouda1450/scherm/klopt.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); const kiezers = [...css.matchAll(/([^{}]+)\{/g)].map(m => m[1].trim()).filter(k => !k.startsWith('@')).flatMap(k => k.split(/,(?![^(]*\))/));
    expect(kiezers.length).toBeGreaterThan(40); expect(kiezers.filter(k => !k.includes('#klopt'))).toEqual([]);
  });
  it('verwijst alleen veilig naar buiten', async () => { const { inhoud } = await in_('nl', haal); for (const l of [...inhoud.PLEKKEN.map(p => p.bron.link), ...inhoud.SLOT.bronnen.map(b => b[2])]) expect(new URL(l).protocol).toBe('https:'); });
  it('is er helemaal in het Engels, en kort genoeg voor een telefoon', async () => {
    const nl = (await in_('nl', haal)).inhoud, en = (await in_('en', haal)).inhoud, gelijk = new Set(['Route', 'Donkere Sluis', 'Streekarchief Midden-Holland, CC0']);
    const anders = (a: string, b: string) => { if (!gelijk.has(a)) expect(b, a).not.toBe(a); };
    nl.PLEKKEN.forEach((p, i) => { const q = en.PLEKKEN[i]; anders(p.stop, q.stop); anders(p.kop, q.kop); anders(p.verschil, q.verschil); anders(p.bron.van, q.bron.van); anders(p.bron.naam, q.bron.naam); anders(p.spel.alt, q.spel.alt); anders(p.bron.alt, q.bron.alt); p.delen.forEach((d, j) => { anders(d.kop, q.delen[j].kop); anders(d.tekst, q.delen[j].tekst); for (const t of [d.tekst, q.delen[j].tekst]) expect(t.length, t).toBeLessThan(86); for (const t of [d.kop, q.delen[j].kop]) expect(t.length, t).toBeLessThan(24); }); });
    nl.SLOT.keuzes.forEach((k, i) => anders(k, en.SLOT.keuzes[i])); anders(nl.SLOT.dank, en.SLOT.dank);
  });
});
