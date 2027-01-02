// Het kaartje 'Klopt dit?' van 1670: elke plek eerlijk, in twee talen, met beelden die er zijn en bronnen die kloppen van vorm.
import { existsSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { in_, ruimOp } from '../talen';

afterAll(ruimOp);
const haal = async () => ({ inhoud: await import('../../src/gouda1670/scherm/kloptinhoud'), feiten: await import('../../src/gouda1670/spel/feiten') });

describe('Klopt dit?', () => {
  it('zet per plek het spel naast een bron, met beelden die bestaan', async () => {
    const { inhoud } = await in_('nl', haal); expect(new Set(inhoud.PLEKKEN.map(p => p.id)).size).toBe(inhoud.PLEKKEN.length);
    for (const p of inhoud.PLEKKEN) for (const kant of ['spel', 'bron'] as const) { expect(existsSync(`src/gouda1670/scherm/beeld/klopt/${p.id}-${kant}.webp`), `${p.id} ${kant}`).toBe(true); expect(p[kant].src).toContain(`${p.id}-${kant}`); expect(p[kant].alt.length).toBeGreaterThan(15); }
  });
  it('geeft elk onderdeel een teken, en laat op elke plek zien wat we zelf kozen of niet zeker weten', async () => {
    const { inhoud, feiten } = await in_('nl', haal);
    for (const p of inhoud.PLEKKEN) { expect(p.delen.length).toBe(4); for (const d of p.delen) { expect(d.teken in feiten.TEKEN, d.kop).toBe(true); expect(d.spel ?? d.bron, d.kop).toBeDefined(); for (const q of [d.spel, d.bron]) if (q) for (const x of q) { expect(x).toBeGreaterThan(4); expect(x).toBeLessThan(96); } } expect(p.delen.some(d => d.teken !== 'zeker'), p.id).toBe(true); }
  });
  it('laat in het kleine kader elk cijfer zien', async () => {
    const { inhoud } = await in_('nl', haal);
    for (const p of inhoud.PLEKKEN) for (const kant of ['spel', 'bron'] as const) { const b = p[kant], kader = p.breed ? 1400 / 408 : 2.12, deel = Math.min(1, b.maat[0] / b.maat[1] / kader) * 100, van = (100 - deel) * (b.y ?? 50) / 100; for (const d of p.delen) { const q = d[kant]; if (!q) continue; expect(q[1], `${p.id} ${kant} ${d.kop}`).toBeGreaterThan(van + 3.5); expect(q[1], `${p.id} ${kant} ${d.kop}`).toBeLessThan(van + deel - 3.5); } }
  });
  it('verwijst alleen veilig naar buiten', async () => { const { inhoud } = await in_('nl', haal); for (const l of [...inhoud.PLEKKEN.map(p => p.bron.link), ...inhoud.SLOT.bronnen.map(b => b[2])]) expect(new URL(l).protocol).toBe('https:'); });
  it('is er helemaal in het Engels, en kort genoeg voor een telefoon', async () => {
    const nl = (await in_('nl', haal)).inhoud, en = (await in_('en', haal)).inhoud, gelijk = new Set(['Route', 'Gouwe', 'Donkere Sluis']);
    const anders = (a: string, b: string) => { if (!gelijk.has(a)) expect(b, a).not.toBe(a); };
    nl.PLEKKEN.forEach((p, i) => { const q = en.PLEKKEN[i]; anders(p.stop, q.stop); anders(p.kop, q.kop); anders(p.verschil, q.verschil); anders(p.bron.van, q.bron.van); anders(p.bron.naam, q.bron.naam); anders(p.spel.alt, q.spel.alt); anders(p.bron.alt, q.bron.alt); p.delen.forEach((d, j) => { anders(d.kop, q.delen[j].kop); anders(d.tekst, q.delen[j].tekst); for (const t of [d.tekst, q.delen[j].tekst]) expect(t.length, t).toBeLessThan(86); for (const t of [d.kop, q.delen[j].kop]) expect(t.length, t).toBeLessThan(24); }); });
    nl.SLOT.keuzes.forEach((k, i) => anders(k, en.SLOT.keuzes[i])); anders(nl.SLOT.dank, en.SLOT.dank);
  });
});
