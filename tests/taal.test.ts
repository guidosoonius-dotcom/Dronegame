import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { engels, PAREN } from '../src/pagina';
import { GELIJK, in_, ruimOp, teksten } from './talen';

afterAll(ruimOp);

describe('de pagina in twee talen', () => {
  const html = readFileSync('index.html', 'utf8');
  it('heeft van elke vaste tekst een Engelse versie', () => { const M = new Map(PAREN); expect(teksten(html).filter(t => !M.has(t) && !GELIJK.includes(t))).toEqual([]); });
  it('kan heen en terug: elke tekst staat er in beide talen maar één keer in', () => { expect(new Set(PAREN.map(p => p[0])).size).toBe(PAREN.length); expect(new Set(PAREN.map(p => p[1])).size).toBe(PAREN.length); });
  it('laat na het omzetten geen Nederlands achter', () => { const en = engels(html, PAREN); expect(en).toContain('<html lang="en">'); const nl = new Set(PAREN.map(p => p[0])); expect(teksten(en).filter(t => nl.has(t))).toEqual([]); });
});

describe('de teksten van het spel', () => {
  const haal = async () => ({ feiten: await import('../src/spel/feiten'), route: await import('../src/route'), taal: await import('../src/taal'), plaats: await import('../src/plaats') });
  it('zijn er allemaal in twee talen, en kort genoeg', async () => {
    const nl = await in_('nl', haal), en = await in_('en', haal); expect(nl.taal.EN).toBe(false); expect(en.taal.EN).toBe(true);
    expect(Object.keys(en.feiten.FEITEN)).toEqual(Object.keys(nl.feiten.FEITEN)); const hier: Record<string, string> = nl.feiten.FEITEN; for (const [k, v] of Object.entries(en.feiten.FEITEN)) { expect(v).not.toBe(hier[k]); expect(v.length, v).toBeLessThan(120); }
    en.feiten.TIPS.forEach(([kop, tekst], i) => { expect(kop).not.toBe(nl.feiten.TIPS[i][0]); expect(tekst).not.toBe(nl.feiten.TIPS[i][1]); expect(tekst.length, tekst).toBeLessThan(120); });
    en.route.BANEN.forEach((b, i) => { const a = nl.route.BANEN[i]; expect(b.id).toBe(a.id); expect(b.wat).not.toBe(a.wat); expect(b.zwaar).not.toBe(a.zwaar); expect(en.route.KORT[b.id].length).toBeLessThan(10); b.opdrachten.forEach((o, j) => { expect(o.tekst).not.toBe(a.opdrachten[j].tekst); expect(o.tekst.length, o.tekst).toBeLessThan(76); }); });
    expect(en.plaats.PLAATS.mis).not.toBe(nl.plaats.PLAATS.mis); expect(en.plaats.PLAATS.deel).not.toBe(nl.plaats.PLAATS.deel);
  });
  it('schrijven getallen en plaatsen zoals het hoort', async () => {
    const nl = await in_('nl', () => import('../src/taal')), en = await in_('en', () => import('../src/taal'));
    expect([nl.getal(1234.5, 1), en.getal(1234.5, 1)]).toEqual(['1.234,5', '1,234.5']); expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(en.rang)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']); expect(nl.rang(3)).toBe('3e');
  });
});
