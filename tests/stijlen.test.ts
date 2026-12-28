import { describe, expect, it } from 'vitest';
import boek from '../src/stad/data/gevelboek.json';
import daken from '../src/stad/data/daken.json';
import { Bouwer } from '../src/stad/bouwer';
import { SMAL } from '../src/stad/gevelboek';
import { kans, leesGevels, waar, winkelpanden, type Pand } from '../src/stad/gevels';
import { isIcoon } from '../src/stad/iconen';
import { LICHTSNOER, MARKTPANDEN, snoerUit } from '../src/stad/marktpanden';
import { kiesStijlen, maakStijl, MUUR, ramen, STIJLEN, vakBreed } from '../src/stad/stijlen';
import { lagen } from '../src/stad/vrij';
import { lees, stad } from './hulp';

const d = new DataView(lees('stad.txt')), n = d.getUint32(4, true), panden: Pand[] = Array.from({ length: n }, (_, i) => ({ jaar: d.getUint16(16 + i * 6, true), goot: d.getUint16(18 + i * 6, true) / 40, soort: d.getUint16(20 + i * 6, true) }));
const huizen = boek.huis as Record<string, { m: number; s: string; v?: number; r?: number; t?: string; l?: string }>;
const gevels = leesGevels(new Int16Array(lees('gevels.txt'))), keuze = kiesStijlen(gevels, panden), straat = [...new Set(gevels.filter(g => g.straat && !isIcoon(g.nr)).map(g => g.nr))];

describe('bouwstijlen', () => {
  it('passen allemaal in één kommagetal zonder iets te verliezen', () => {
    for (const s of STIJLEN) for (let i = 0; i < 40; i++) {
      const k = maakStijl(s, x => kans(i, x)), code = -Math.fround(k.code) - 1; expect(code).toBe(-k.code - 1); expect(code).toBeGreaterThanOrEqual(0); expect(code).toBeLessThan(2 ** 24);
      expect(code & 31).toBe(k.muur); expect((code >> 7) & 7).toBe(k.vak); expect((code >> 12) & 7).toBe(k.ruit); expect((code >> 17) & 7).toBe(k.rand); expect((code >> 20) & 3).toBe(k.luik); expect(k.muur).toBeLessThan(MUUR.length);
    }
    for (const s of STIJLEN) for (const l of [s.muur, s.vak, s.ruit, s.rand, s.boog, s.kozijn, s.dak, s.top, s.lijst]) expect(l.length, s.naam).toBeGreaterThan(0);
  });
  it('kloppen met het bouwjaar, en er is er voor elk jaar minstens één', () => {
    for (let j = 1400; j <= 2030; j++) expect(STIJLEN.some(s => j >= s.van && j <= s.tot), String(j)).toBe(true);
    for (const nr of straat) { const { jaar } = panden[nr], { stijl } = keuze[nr]; if (jaar > 1399) expect((jaar >= stijl.van || !!huizen[nr]) && jaar <= stijl.tot, `${nr} ${jaar} ${stijl.naam}`).toBe(true); } // een oud huis kan volgens het gevelboek een jongere gevel hebben, andersom nooit
  });
  it('geven afwisseling: alle stijlen komen voor, weinig is wit en buren verschillen', () => {
    expect(new Set(straat.map(nr => keuze[nr].stijl.naam)).size).toBe(STIJLEN.length); expect(straat.filter(nr => [11, 16].includes(keuze[nr].muur)).length / straat.length).toBeLessThan(0.14);
    let paren = 0, gelijk = 0; const hoek = gevels.filter(g => g.straat && !isIcoon(g.nr)).flatMap(g => [0, g.w].map(s => [g.x + g.tx * s, g.y + g.ty * s, g.nr])); const gezien = new Set<string>();
    for (const a of hoek) for (const b of hoek) if (a[2] < b[2] && Math.abs(a[0] - b[0]) < 0.6 && Math.abs(a[1] - b[1]) < 0.6 && !gezien.has(`${a[2]},${b[2]}`)) { gezien.add(`${a[2]},${b[2]}`); if (huizen[a[2]] && huizen[b[2]]) continue; paren++; if (keuze[a[2]].muur === keuze[b[2]].muur) gelijk++; } // in het echt staan er wel twee witte huizen naast elkaar
    expect(paren).toBeGreaterThan(300); expect(gelijk / paren).toBeLessThan(0.03);
  });
  it('zetten bloembakken en kapjes waar de shader zijn ramen tekent', () => {
    for (const nr of straat.slice(0, 200)) for (const w of [3.4, 5, 7.7, 12]) { const r = ramen(keuze[nr], w, panden[nr].goot, 1); expect(r.x[0] - r.b).toBeGreaterThan(0.1); expect(r.x.at(-1)! + r.b).toBeLessThan(w - 0.1); if (r.x.length > 1) expect(r.x[1] - r.x[0]).toBeGreaterThan(2 * r.b); }
  });
});

describe('het gevelboek', () => {
  it('gaat over echte panden, en het spel volgt het', () => {
    expect(boek.gebruik.length).toBe(n); expect(daken.length).toBe(n); expect(Object.keys(huizen).length).toBeGreaterThan(500);
    for (const [nr, h] of Object.entries(huizen)) { const k = keuze[+nr]; expect(+nr).toBeLessThan(n); expect(k.muur, nr).toBe(h.m); expect(h.s, nr).toContain('abcdefghijklmno'[STIJLEN.findIndex(s => s.naam === k.stijl.naam)]); if (h.v !== undefined) expect(k.vak, nr).toBe(h.v); if (h.r !== undefined) expect(k.ruit, nr).toBe(h.r); if (h.t) expect(k.top, nr).toBe(h.t); if (h.l) expect(k.lijst, nr).toBe(h.l); }
    for (let nr = 0; nr < n; nr++) expect((-keuze[nr].code - 1) >> 5 & 3, String(nr)).toBe(+daken[nr]);
  });
  it('kent smalle huizen met drie ramen naast elkaar', () => {
    expect(vakBreed(7)).toBe(SMAL); expect(Math.floor(3.5 / vakBreed(7))).toBe(3); const smal = gevels.filter(g => g.straat && huizen[g.nr]?.v === 7 && g.w > 3.4 && g.w < 4.4); expect(smal.length).toBeGreaterThan(8);
    for (const g of smal) { const r = ramen(keuze[g.nr], g.w, panden[g.nr].goot, 1); expect(r.x.length, String(g.nr)).toBe(3); expect(r.b, String(g.nr)).toBeGreaterThan(0.27); }
  });
  it('zet winkels waar ze volgens de BAG zijn, en een café alleen waar horeca zit', () => {
    const w = winkelpanden(gevels); expect(w.size).toBeGreaterThan(200); for (const nr of w) { expect(boek.gebruik[nr], String(nr)).not.toBe('0'); expect(waar(nr) === 3, String(nr)).toBe(boek.gebruik[nr] === '2'); }
  });
});

describe('de verdiepingen', () => {
  const m = stad.beeld.getAttribute('aMuur'), p = stad.beeld.getAttribute('aPand'), muren = new Map<number, Set<number>>(); for (let i = 0; i < m.count; i++) if (m.getY(i) > 0.01) (muren.get(p.getX(i)) ?? muren.set(p.getX(i), new Set()).get(p.getX(i))!).add(m.getZ(i));
  it('kloppen met de foto\'s: hoge oude huizen hebben er minder dan een nieuw huis van die hoogte', () => {
    for (const [nr, hoog, n] of [[446, 11.8, 3], [1148, 11.7, 3], [816, 11.6, 3], [2, 12, 3], [330, 15.1, 4], [1151, 9.2, 2], [326, 8.8, 2], [325, 8.8, 2], [969, 7.7, 2]]) expect([...muren.get(nr)!].some(z => Math.abs((z % 100) - hoog) < 0.1 && lagen(z) === n), `${nr}: ${[...muren.get(nr)!].join(' ')}`).toBe(true);
  });
  it('gaan tot bovenaan, ook in een toren die op een laag blok staat', () => { const z = Math.max(...[...muren.get(2633)!].map(v => v % 100)); expect(z).toBeGreaterThan(36); expect(z).toBeLessThan(44); });
  it('zijn nooit lager dan een mens of hoger dan een zaal', () => { for (const [nr, s] of muren) for (const z of s) { const h = (z % 100) / lagen(z); if (z % 100 > 3 && (h < 2 || h > 6.6)) throw new Error(`${nr}: ${z}`); } });
});

describe('de gevels van de foto\'s', () => {
  it('staan aansluitend op hun echte plek aan de Markt', () => {
    expect(MARKTPANDEN.length).toBe(15);
    for (const rij of [MARKTPANDEN.slice(0, 7), MARKTPANDEN.slice(7)]) for (let i = 1; i < rij.length; i++) { const e = rij[i - 1].voor![1], a = rij[i].voor![0]; expect(Math.hypot(e[0] - a[0], e[1] - a[1]), rij[i].naam).toBeLessThan(0.45); }
  });
  it('hebben hun winterse lampjes vóór de muur, onder de bovenrand en boven de winkel', () => {
    for (const p of MARKTPANDEN) {
      const b = new Bouwer(); p.bouw!(b, new Bouwer()); const q = b.bouw().attributes.position, h = LICHTSNOER[p.nr], [a, e] = p.voor!, l = Math.hypot(e[0] - a[0], e[1] - a[1]); let top = 0, muur = 0;
      for (let i = 0; i < q.count; i += 3) { const k = [i, i + 1, i + 2], y = k.map(j => q.getY(j)); top = Math.max(top, ...y); if (Math.min(...y) < h + 0.04 && Math.max(...y) > h - 0.12) for (const j of k) muur = Math.max(muur, ((q.getX(j) - a[0]) * (e[1] - a[1]) + (q.getZ(j) + a[1]) * (e[0] - a[0])) / l); }
      expect(muur, p.naam).toBeLessThan(snoerUit(p.nr) - 0.01); expect(h, p.naam).toBeLessThan(top); expect(h, p.naam).toBeGreaterThan(4);
    }
  });
  it('en alle details samen blijven binnen de maat', () => { expect(stad.detail.index!.count / 3).toBeLessThan(650_000); }); // met de buurt van de Chocoladefabriek, de Kleiweg, de Nieuwehaven, de tuinen achter de kerk en de Goudse grapjes erbij; per beeld telt alleen wat dichtbij staat
});
