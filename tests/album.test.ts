import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BANEN, baanVan } from '../src/route';
import { leegAlbum, leesAlbum, maakFilmpje, opStuk, pakStuk, plak, sleutel, vliegNa } from '../src/spel/album';
import { Opname, type Houding } from '../src/spel/opname';
import { LANDMARKS } from '../src/spel/panden';
import { beeldhoek, pandDoel } from '../src/spel/uitkijk';
import { filmDuur } from '../src/spel/wenken';
import { gouda } from './hulp';
import { niets, rondje, verborgen } from './plakboek';

const h = (): Houding => ({ pos: new Vector3(), yaw: 0, rol: 0, klim: 0 });
const T = new Map(BANEN.map(b => b.id).map(id => [id, rondje(gouda, baanVan(id))]));

describe('het album', () => {
  it('bewaart een stukje vlucht tot op de centimeter, in een paar kilobyte', () => {
    const L = T.get('stegen')!.lijn, s = pakStuk(L, 20, 26.4, 25.5, 'Stadhuis'), o = opStuk(s), a = h(), b = h(); expect(s.d.length).toBeLessThan(1800); expect(s.op).toBe(5.5); expect(s.wie).toBe('Stadhuis'); expect(o.duur).toBeCloseTo(6.4, 2);
    for (let t = 0; t <= 6.4; t += 0.05) { L.op(20 + t, a); o.op(t, b); expect(a.pos.distanceTo(b.pos)).toBeLessThan(0.06); expect(Math.abs(a.yaw - b.yaw)).toBeLessThan(0.03); }
  });
  it('knipt bij elke gehaalde opdracht het moment uit, en bij iconen elk pand apart', () => {
    let gezien = 0;
    for (const [id, x] of T) { const b = baanVan(id); b.opdrachten.forEach((o, i) => { const f = maakFilmpje(x.lijn, x.s.momenten, b, i, 'goud', 900); if (!x.s.opdrachten[i].klaar) { expect(f).toBeNull(); return; } gezien++; const n = o.doel.wat === 'iconen' ? o.doel.namen.length : 1;
      expect(f!.stukken).toHaveLength(n); for (const s of f!.stukken) { expect(s.op).toBeGreaterThan(0); expect(s.op).toBeLessThanOrEqual(s.duur); expect(s.duur).toBeLessThan(filmDuur(o) + 1.6); if (n > 1) expect(LANDMARKS.some(l => l.naam === s.wie)).toBe(true); } expect(f!.avond).toBeGreaterThan(0); expect(f!.avond).toBeLessThanOrEqual(1); }); }
    expect(gezien).toBeGreaterThan(5);
  });
  it('een betere take vervangt een oude, een slechtere niet', () => {
    const a = leegAlbum(), b = baanVan('stegen'), x = T.get('stegen')!; expect(plak(a, b, x.lijn, x.s.momenten, 'goud', 500).length).toBeGreaterThan(0); const k = sleutel('stegen', 1); expect(a.films[k].punten).toBe(500);
    expect(plak(a, b, x.lijn, x.s.momenten, 'pijpaarde', 400)).toEqual([]); expect(a.films[k].stijl).toBe('goud'); expect(plak(a, b, x.lijn, x.s.momenten, 'pijpaarde', 500)).toContain(k); expect(a.films[k].stijl).toBe('pijpaarde'); expect(a.films[k].nr).toBe(2);
    expect(plak(leegAlbum(), b, x.lijn, x.s.momenten, 'goud', 500, [false, true, false])).toEqual([k]);
  });
  it('haalt de momenten terug uit een beste take van voordat er een album was', () => {
    for (const { id } of BANEN) { // zo staat hij in de opslag: half zoveel punten, op de centimeter
      const x = T.get(id)!, b = baanVan(id), oud = Opname.lees(JSON.parse(JSON.stringify(x.lijn.bewaar())))!, werk = vliegNa(oud, b, gouda, niets); let r = werk.next(), happen = 0; while (!r.done) { happen++; r = werk.next(); } expect(happen).toBeGreaterThan(20);
      const af = (m: typeof x.s.momenten) => m.filter(q => q.soort === 'opdracht').map(q => q.naam).sort(); expect(af(r.value)).toEqual(af(x.s.momenten)); for (const q of r.value) if (q.soort === 'opdracht') expect(Math.abs(q.tijd - x.s.momenten.find(p => p.soort === 'opdracht' && p.naam === q.naam)!.tijd)).toBeLessThan(0.5);
    }
  });
  it('leest zijn eigen opslag terug en gooit onzin weg', () => {
    const a = leegAlbum(), x = T.get('stegen')!; plak(a, baanVan('stegen'), x.lijn, x.s.momenten, 'goud', 500); a.gezocht.push('haven'); a.voor.push({ id: 'stegen.1', foto: 'data:image/jpeg;base64,AA' }); expect(leesAlbum(JSON.stringify(a))).toEqual(a);
    expect(leesAlbum(null)).toEqual(leegAlbum()); expect(leesAlbum('{kapot')).toEqual(leegAlbum()); expect(leesAlbum(JSON.stringify({ films: { 'stegen.1': { stijl: 'paars' }, 'haven.0': null }, voor: [{ id: 'a', foto: 'https://elders' }], gezocht: [1] }))).toEqual(leegAlbum());
  });
});

describe('een plek om iets te bekijken', () => {
  it('elk pand en elk verstopt ding is ergens vandaan goed te zien', () => { expect(verborgen(gouda)).toEqual([]); });
  it('kiest een beeldhoek die past bij de foto en het scherm', () => {
    const d = pandDoel(new Vector3(), 10); expect(beeldhoek(d, 40, 1.6, 2.17)).toBeGreaterThan(beeldhoek(d, 80, 1.6, 2.17)); expect(beeldhoek(d, 24, 1.6, 0.46)).toBeGreaterThanOrEqual(18); expect(beeldhoek(d, 5, 1.6, 2.17)).toBeLessThanOrEqual(100);
  });
});
