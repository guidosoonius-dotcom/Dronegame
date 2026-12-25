import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { engels, PAGINA, PAREN } from '../../src/delft/pagina';
import { VONDSTEN } from '../../src/spel/vondsten';
import { GELIJK, in_, ruimOp, teksten } from '../talen';

afterAll(ruimOp);

describe('de pagina in twee talen', () => {
  const html = PAGINA.reduce((h, [oud, nieuw]) => h.replace(oud, () => nieuw), readFileSync('index.html', 'utf8'));
  it('heeft van elke vaste tekst een Engelse versie', () => { const M = new Map(PAREN); expect(teksten(html).filter(t => !M.has(t) && !GELIJK.includes(t))).toEqual([]); });
  it('kan heen en terug: elke tekst staat er in beide talen maar één keer in', () => { expect(new Set(PAREN.map(p => p[0])).size).toBe(PAREN.length); expect(new Set(PAREN.map(p => p[1])).size).toBe(PAREN.length); });
  it('laat na het omzetten geen Nederlands achter', () => { const en = engels(html, PAREN); expect(en).toContain('<html lang="en">'); const nl = new Set(PAREN.map(p => p[0])); expect(teksten(en).filter(t => nl.has(t))).toEqual([]); });
});

describe('de verstopte grapjes', () => {
  it('hebben elk een eigen naam en staan niet boven op elkaar', () => { expect(VONDSTEN.length).toBe(15); expect(new Set(VONDSTEN.map(v => v.id)).size).toBe(15); for (const [i, a] of VONDSTEN.entries()) for (const b of VONDSTEN.slice(i + 1)) expect(Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]), `${a.id} en ${b.id}`).toBeGreaterThan(4); });
  it('gaan nergens over DUWO: die naam staat alleen op het gebouw', () => { expect(JSON.stringify(VONDSTEN)).not.toMatch(/duwo/i); });
});

describe('de teksten van het spel', () => {
  const haal = async () => ({ feiten: await import('../../src/spel/feiten'), route: await import('../../src/route'), taal: await import('../../src/taal'), plaats: await import('../../src/plaats'), vondsten: await import('../../src/spel/vondsten') });
  it('zijn er allemaal in twee talen, en kort genoeg', async () => {
    const nl = await in_('nl', haal), en = await in_('en', haal); expect(nl.taal.EN).toBe(false); expect(en.taal.EN).toBe(true);
    expect(Object.keys(en.feiten.FEITEN)).toEqual(Object.keys(nl.feiten.FEITEN)); const hier: Record<string, string> = nl.feiten.FEITEN; for (const [k, v] of Object.entries(en.feiten.FEITEN)) { expect(v).not.toBe(hier[k]); expect(v.length, v).toBeLessThan(120); }
    en.feiten.TIPS.forEach(([kop, tekst], i) => { expect(kop).not.toBe(nl.feiten.TIPS[i][0]); expect(tekst).not.toBe(nl.feiten.TIPS[i][1]); expect(tekst.length, tekst).toBeLessThan(120); });
    en.route.BANEN.forEach((b, i) => { const a = nl.route.BANEN[i]; expect(b.id).toBe(a.id); expect(b.naam).not.toBe(a.naam); expect(b.wat).not.toBe(a.wat); expect(b.zwaar).not.toBe(a.zwaar); expect(en.route.KORT[b.id].length).toBeLessThan(10); b.opdrachten.forEach((o, j) => { expect(o.tekst).not.toBe(a.opdrachten[j].tekst); for (const t of [o.tekst, a.opdrachten[j].tekst]) expect(t.length, t).toBeLessThan(76); }); });
    en.vondsten.VONDSTEN.forEach((v, i) => { const a = nl.vondsten.VONDSTEN[i]; expect(v.id).toBe(a.id); expect(v.tekst).not.toBe(a.tekst); expect(v.kop).not.toBe(a.kop); for (const t of [v.tekst, a.tekst]) expect(t.length, t).toBeLessThan(115); for (const t of [v.kop, a.kop]) expect(t.length, t).toBeLessThan(29); });
    expect(en.vondsten.MAKERS).toEqual([]); expect(en.vondsten.ZOEK).not.toBe(nl.vondsten.ZOEK); expect(en.plaats.PLAATS.mis).not.toBe(nl.plaats.PLAATS.mis); expect(en.plaats.PLAATS.deel).not.toBe(nl.plaats.PLAATS.deel);
  });
  it('beginnen in het Nederlands, tot je iets anders kiest', async () => { expect((await import('../../src/moedertaal')).MOEDERTAAL).toBe('nl'); });
});
