import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { engels, PAGINA, PAREN } from '../../src/gouda1450/pagina';
import { GELIJK, in_, ruimOp, teksten } from '../talen';

afterAll(ruimOp);

describe('de pagina in twee talen', () => {
  const html = PAGINA.reduce((h, [oud, nieuw]) => h.replace(oud, () => nieuw), readFileSync('index.html', 'utf8'));
  it('heeft van elke vaste tekst een Engelse versie', () => { const M = new Map(PAREN); expect(teksten(html).filter(t => !M.has(t) && ![...GELIJK, 'Gouda in 1450'].includes(t))).toEqual([]); });
  it('kan heen en terug: elke tekst staat er in beide talen maar één keer in', () => { expect(new Set(PAREN.map(p => p[0])).size).toBe(PAREN.length); expect(new Set(PAREN.map(p => p[1])).size).toBe(PAREN.length); });
  it('laat na het omzetten geen Nederlands achter', () => { const en = engels(html, PAREN); expect(en).toContain('<html lang="en">'); const nl = new Set(PAREN.map(p => p[0])); expect(teksten(en).filter(t => nl.has(t))).toEqual([]); });
});

describe('de teksten van het spel', () => {
  const haal = async () => ({ feiten: await import('../../src/gouda1450/spel/feiten'), route: await import('../../src/gouda1450/route'), plaats: await import('../../src/gouda1450/plaats'), vondsten: await import('../../src/gouda1450/spel/vondsten'), namen: await import('../../src/gouda1450/namen') });
  it('zijn er allemaal in twee talen, en kort genoeg', async () => {
    const nl = await in_('nl', haal), en = await in_('en', haal), hier: Record<string, string> = nl.feiten.FEITEN; expect(Object.keys(en.feiten.FEITEN)).toEqual(Object.keys(hier)); for (const [k, v] of Object.entries(en.feiten.FEITEN)) { expect(v).not.toBe(hier[k]); expect(v.length, v).toBeLessThan(155); }
    en.feiten.TIPS.forEach(([kop, tekst], i) => { expect(kop).not.toBe(nl.feiten.TIPS[i][0]); expect(tekst).not.toBe(nl.feiten.TIPS[i][1]); });
    en.route.BANEN.forEach((b, i) => { const a = nl.route.BANEN[i]; expect(b.id).toBe(a.id); expect(b.naam).not.toBe(a.naam); expect(b.wat).not.toBe(a.wat); b.opdrachten.forEach((o, j) => { expect(o.tekst).not.toBe(a.opdrachten[j].tekst); for (const t of [o.tekst, a.opdrachten[j].tekst]) expect(t.length, t).toBeLessThan(84); }); });
    en.vondsten.VONDSTEN.forEach((v, i) => { const a = nl.vondsten.VONDSTEN[i]; expect(v.id).toBe(a.id); expect(v.tekst).not.toBe(a.tekst); expect(v.kop).not.toBe(a.kop); for (const t of [v.tekst, a.tekst]) expect(t.length, t).toBeLessThan(150); for (const t of [v.kop, a.kop]) expect(t.length, t).toBeLessThan(29); });
    expect(en.plaats.PLAATS.mis).not.toBe(nl.plaats.PLAATS.mis); expect(en.plaats.PLAATS.deel).not.toBe(nl.plaats.PLAATS.deel);
    for (const n of new Set([...en.route.BANEN.flatMap(b => b.haltes.map(h => h.naam)), ...Object.keys(en.feiten.FEITEN)])) expect(n in en.namen.NAMEN || ['Uiterste Brug', 'Donkere Sluis', 'Markt'].includes(n), n).toBe(true); // straten en bruggen houden hun naam
  });
});

describe('je punten in 1450', () => {
  it('blijven op je eigen toestel: er gaat niets de deur uit', async () => {
    const { Bord } = await import('../../src/gouda1450/online/bord'), vraag = vi.fn(async () => null) as never, kast = { speler: { sleutel: '0'.repeat(32), naam: 'Vlieger' }, wacht: [] }, b = new Bord(kast, () => {}, vraag);
    await b.vertrek(); expect(await b.meldTake()).toEqual({ stand: 'nee' }); expect(await b.meldRace()).toEqual({ stand: 'nee' }); await b.rij(); await b.lees(); expect(vraag).not.toHaveBeenCalled(); expect(kast.wacht).toEqual([]);
  });
});
