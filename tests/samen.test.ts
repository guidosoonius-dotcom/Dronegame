import { Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import type { Bus, BusOren, MaakBus } from '../src/online/bus';
import { Bord } from '../src/online/bord';
import { Verschil } from '../src/online/klok';
import { Kamer, MAX, netteCode, nieuweCode, type KamerOren, type Plan } from '../src/online/kamer';
import { netteNaam } from '../src/online/server';
import { BANEN } from '../src/route';
import { nieuweToestand, zetNeer } from '../src/sim/vlucht';
import { rondeLijn } from '../src/spel/gids';
import { hangLichtjes } from '../src/spel/lichtjes';
import type { Houding } from '../src/spel/opname';
import { Race, rondeOpname } from '../src/spel/race';
import { Ander, Samenrace, startplek } from '../src/spel/samen';
import { gouda } from './hulp';

/** Een ontmoetingsplek in het geheugen, met vertraging en een teller voor hoeveel berichten hij bezorgt. */
function plein() {
  const kamers = new Map<string, Map<string, { oren: BusOren; wie: object | null }>>(); const S = { bezorgd: 0, traag: 0, kwijt: () => false };
  const naarAllen = (k: Map<string, { oren: BusOren; wie: object | null }>) => { const l = [...k.values()].map(x => x.wie).filter(x => x !== null); for (const x of k.values()) x.oren.leden(structuredClone(l)); };
  const maak: MaakBus = async (code, id, oren) => {
    const k = kamers.get(code) ?? new Map(); kamers.set(code, k); k.set(id, { oren, wie: null }); oren.verbonden(true); oren.leden(structuredClone([...k.values()].map(x => x.wie).filter(x => x !== null)));
    const bus: Bus = { stuur(soort, d) { for (const [wie, x] of k) if (wie !== id) { S.bezorgd++; if (S.kwijt()) continue; const kopie = structuredClone(d); setTimeout(() => { if (k.get(wie) === x) x.oren.bericht(soort, kopie); }, S.traag); } else S.bezorgd++; }, toon(w) { const x = k.get(id); if (x) { x.wie = structuredClone(w); naarAllen(k); } }, sluit() { k.delete(id); naarAllen(k); } };
    return bus;
  };
  return { maak, S };
}
const oren = (extra: Partial<KamerOren> = {}): KamerOren => ({ anders() {}, start() {}, plek() {}, stand() {}, dicht() {}, ...extra });

describe('een race met vrienden', () => {
  const doe = async (p: ReturnType<typeof plein>, naam: string, code?: string, o: Partial<KamerOren> = {}, scheef = 0) => Kamer.open({ naam, code, baan: 'gracht', maakBus: p.maak, links: false, tijd: () => Date.now() + scheef }, oren(o));
  const nep = () => { vi.useFakeTimers({ now: 1e12 }); }, echt = () => vi.useRealTimers();

  it('geeft codes die je makkelijk doorgeeft', () => { for (let i = 0; i < 50; i++) expect(nieuweCode()).toMatch(/^[BCDFGHJKLMNPQRSTVWXZ]{5}$/); expect(netteCode(' krt-mb9 ')).toBe('KRTMB'); });
  it('laat binnen met de code, houdt de volgorde aan en geeft iedereen een eigen kleur', async () => {
    const p = plein(), a = await doe(p, 'Anna'), b = await doe(p, 'Bram', a.code), c = await doe(p, 'Cas', a.code);
    for (const k of [a, b, c]) { expect(k.leden.map(l => l.naam)).toEqual(['Anna', 'Bram', 'Cas']); expect(new Set(k.leden.map(l => l.kleur)).size).toBe(3); expect(k.leider.naam).toBe('Anna'); }
    a.zetBaan('haven'); expect(c.baan).toBe('haven'); b.zetBaan('stegen'); expect(c.baan).toBe('haven'); // alleen wie leidt kiest
    a.sluit(); expect(b.benLeider).toBe(true); expect(c.leden.map(l => l.naam)).toEqual(['Bram', 'Cas']); b.sluit(); c.sluit();
  });
  it('weigert een code die niet bestaat en een negende speler', async () => {
    const p = plein(); await expect(doe(p, 'Niemand', 'KRTMB')).rejects.toThrow('leeg'); const a = await doe(p, 'Een'), rest: Kamer[] = []; for (let i = 1; i < MAX; i++) rest.push(await doe(p, `P${i}`, a.code)); expect(a.leden.length).toBe(MAX);
    await expect(doe(p, 'Negen', a.code)).rejects.toThrow('vol'); rest.pop()!.sluit(); const weer = await doe(p, 'Negen', a.code); expect(weer.leden.length).toBe(MAX); for (const k of [a, weer, ...rest]) k.sluit();
  });
  it('start voor iedereen op hetzelfde moment, ook als de klokken uiteenlopen en berichten kwijtraken', async () => {
    nep(); try {
      const p = plein(), plannen: Record<string, Plan> = {}, scheef = { Anna: 0, Bram: 40000, Cas: -70000 }, K: Record<string, Kamer> = {}; let n = 0; p.S.traag = 60; p.S.kwijt = () => n++ % 4 === 3;
      for (const naam of ['Anna', 'Bram', 'Cas'] as const) K[naam] = await doe(p, naam, K.Anna?.code, { start: x => { plannen[naam] = x; } }, scheef[naam]);
      const L = await doe(p, 'Laat', K.Anna.code, { start: () => { throw new Error('was niet klaar'); } }); K.Bram.zetKlaar(true); K.Cas.zetKlaar(true); await vi.advanceTimersByTimeAsync(12000); // genoeg voor een paar metingen
      K.Anna.start(); await vi.advanceTimersByTimeAsync(5000); expect(Object.keys(plannen).sort()).toEqual(['Anna', 'Bram', 'Cas']); expect(plannen.Bram.op).toBeNull();
      K.Anna.gereed(); K.Bram.gereed(); await vi.advanceTimersByTimeAsync(3000); expect(K.Anna.nogNiet.map(x => x.naam)).toEqual(['Cas']); expect(plannen.Anna.op).toBeNull(); K.Cas.gereed(); await vi.advanceTimersByTimeAsync(3000);
      const op = (['Anna', 'Bram', 'Cas'] as const).map(x => plannen[x].op! - scheef[x]); for (const x of op) expect(Math.abs(x - op[0])).toBeLessThan(15); expect(op[0]).toBeGreaterThan(Date.now() - 1000); L.sluit(); for (const k of Object.values(K)) k.sluit();
    } finally { echt(); }
  });
  it('begint zonder wie wegvalt, en een nieuwe leider maakt het af', async () => {
    nep(); try {
      const p = plein(), a = await doe(p, 'Anna'), b = await doe(p, 'Bram', a.code), c = await doe(p, 'Cas', a.code); b.zetKlaar(true); c.zetKlaar(true); a.start(); await vi.advanceTimersByTimeAsync(300); b.gereed(); c.gereed(); a.sluit(); await vi.advanceTimersByTimeAsync(1500);
      expect(b.benLeider).toBe(true); expect(b.plan!.op).not.toBeNull(); expect(Math.abs(b.plan!.op! - c.plan!.op!)).toBeLessThan(80); b.sluit(); c.sluit();
    } finally { echt(); }
  });
  it('blijft met acht spelers zonder rechtstreekse verbinding binnen de gratis honderd berichten per seconde', async () => {
    nep(); try {
      const p = plein(), K: Kamer[] = [], gehoord = new Map<string, number>(); for (let i = 0; i < MAX; i++) K.push(await doe(p, `P${i}`, K[0]?.code, i ? {} : { plek: v => { gehoord.set(v, (gehoord.get(v) ?? 0) + 1); } })); for (const k of K.slice(1)) k.zetKlaar(true); K[0].start(); await vi.advanceTimersByTimeAsync(400); for (const k of K) k.gereed(); await vi.advanceTimersByTimeAsync(5000);
      p.S.bezorgd = 0; for (let f = 0; f < 600; f++) { K.forEach((k, i) => { k.plek([f / 60, i, 3, f, 0, 0, 0]); if (f % 180 === i * 9) k.stand(Array.from({ length: 1 + Math.floor(f / 180) }, (_, j) => j * 3 + 3), null); }); await vi.advanceTimersByTimeAsync(1000 / 60); }
      expect(p.S.bezorgd / 10).toBeLessThan(100); expect(gehoord.size).toBe(MAX - 1); for (const n of gehoord.values()) expect(n).toBeGreaterThan(8); for (const k of K) k.sluit();
    } finally { echt(); }
  });
});

describe('de anderen in beeld', () => {
  it('vliegen vloeiend, ook als hun plekken in schokken binnenkomen', () => {
    const a = new Ander({ id: 'x', naam: 'X', kleur: 1 }), h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; let wacht: number[] = [], vorig = 0, grootst = 0, stil = 0;
    for (let f = 0; f < 60 * 12; f++) { const nu = f / 60; if (f % 6 === 0) wacht.push(nu, nu * 12, 3, 0, 0, 0, 0); if (f % 54 === 53) { a.plekken(wacht.slice(0, -7), nu); wacht = wacht.slice(-7); } if (a.op(nu, 1 / 60, h) && nu > 5) { const stap = h.pos.x - vorig; grootst = Math.max(grootst, stap); if (stap < 0.02) stil++; } vorig = h.pos.x; }
    expect(grootst).toBeLessThan(0.45); expect(stil).toBeLessThan(6); expect(a.vertraging).toBeLessThan(1.4); expect(Math.abs(h.pos.x - (12 - 1 / 60 - a.vertraging) * 12)).toBeLessThan(2);
  });
  it('lopen bij een goede verbinding nauwelijks achter en slikken geen onzin', () => {
    const a = new Ander({ id: 'x', naam: 'X', kleur: 1 }), h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; for (let f = 0; f < 600; f++) { const nu = f / 60; if (f % 3 === 0 && f % 21) a.plekken([nu - 0.04, nu * 12, 3, 0, 0, 0, 0], nu); a.op(nu, 1 / 60, h); } expect(a.vertraging).toBeLessThan(0.2);
    const n = a.spoor.aantal; a.plekken([NaN, 1, 1, 1, 0, 0, 0, 11, 1e9, 0, 0, 0, 0, 0, 999, 1, 1, 1, 0, 0, 0, 1], 11); expect(a.spoor.aantal).toBe(n);
  });
});

describe('de stand', () => {
  const wie = ['a', 'b', 'c', 'd'].map((id, kleur) => ({ id, naam: id.toUpperCase(), kleur }));
  it('telt poorten, tijden, wie binnen is en wie stopte', () => {
    const s = new Samenrace(wie, 'a'); expect(s.verschil()).toBeNull(); s.hoor('b', [3.1, 6.4], null, false); s.hoor('c', [2.9], null, false); expect(s.poort(1, 3.3)).toBe(true); expect(s.verschil()).toEqual({ naam: 'B', sec: expect.closeTo(0.2) }); expect(s.stand.map(u => u.id)).toEqual(['b', 'c', 'a', 'd']);
    s.poort(3, 9.5); expect(s.splits).toEqual([3.3, 9.5, 9.5]); expect(s.plaats).toBe(1); s.hoor('b', [3.1, 6.4, 9.6], null, false); expect(s.verschil()).toEqual({ naam: 'B', sec: expect.closeTo(-0.1) });
    s.hoor('d', [], null, true); s.eind = 50; s.hoor('b', [1, 2, 3, 4], 49.2, false); s.hoor('b', [1], null, false); expect(s.stand.map(u => u.id)).toEqual(['b', 'a', 'c', 'd']); expect(s.klaar).toBe(false); s.hoor('c', [2.9], 61, false); expect(s.klaar).toBe(true); s.hoor('onbekend', [1], 1, false); expect(s.stand.length).toBe(4);
  });
  it('meet de klok van een ander aan de snelste heen-en-weer', () => { const v = new Verschil(); expect(v.ms).toBe(0); v.hoor(1040, 1000); v.hoor(1020, 1000); expect(v.ms).toBe(40); v.meet(0, 180, 200); v.meet(1000, 1062, 1020); expect(v.ms).toBe(52); });
});

describe.each(BANEN)('racen op $naam', b => {
  const g = rondeLijn(hangLichtjes(gouda, b), b), lijn = rondeOpname(g, b);
  it('gaat de hele ronde rond, door poorten die iedereen kan halen', () => {
    const r = new Race(lijn, gouda, []); expect(Math.abs(r.lengte - g.lengte)).toBeLessThan(g.lengte * 0.02); expect(r.poorten.length).toBeGreaterThan(b.lengte > 500 ? 13 : 9); expect(r.poorten.at(-1)!.pos.distanceTo(b.start.pos)).toBeLessThan(3.5);
    const t = nieuweToestand(), h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; zetNeer(t, b.start.pos, b.start.yaw); let uit: string | null = null; for (let s = 0; s < lijn.duur + 1 && uit !== 'klaar'; s += 1 / 120) { lijn.op(s, h); t.pos.copy(h.pos); t.yaw = h.yaw; uit = r.stap(t, 1 / 120); expect(uit).not.toBe('mis'); } expect(uit).toBe('klaar'); expect(r.gemist).toBe(0);
  });
  it('geeft acht drones een eigen plek op de start, even ver van de eerste poort', () => {
    const p = Array.from({ length: MAX }, (_, i) => startplek(i, MAX, b.start, gouda)), weg = new Vector3(); for (let i = 0; i < MAX; i++) { expect(gouda.afstand(p[i], weg)).toBeGreaterThan(0.5); expect(Math.abs(p[i].clone().sub(b.start.pos).setY(0).dot(new Vector3(-Math.sin(b.start.yaw), 0, -Math.cos(b.start.yaw))))).toBeLessThan(0.01); for (let j = 0; j < i; j++) expect(p[i].distanceTo(p[j])).toBeGreaterThan(0.5); }
    expect(startplek(0, 1, b.start, gouda).distanceTo(b.start.pos)).toBeLessThan(0.01);
  });
});

describe('vastzitten', () => {
  it('zet je na een botsing op de lijn, waar ook je tegen de muur hing, en daar botst het niet opnieuw', () => {
    for (const b of BANEN) {
      const g = rondeLijn(hangLichtjes(gouda, b), b), r = new Race(rondeOpname(g, b), gouda, []), t = nieuweToestand(), h: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }, w = new Vector3();
      for (let x = 0; x < r.poorten.at(-1)!.tijd; x += 0.7) {
        r.bij = r.poorten.findIndex(p => p.tijd > x); r.lijn.op(x, h); const kant = new Vector3(Math.cos(h.yaw), 0, -Math.sin(h.yaw)), muur = h.pos.clone(); for (let i = 0; i < 40 && gouda.afstand(muur, w) > 0.3; i++) muur.addScaledVector(kant, 0.25); // schuif opzij tot je tegen een gevel hangt
        const straf = r.straf; t.pos.copy(muur); r.botsing(t); expect(r.straf).toBe(straf + 1); expect(gouda.afstand(t.pos, w)).toBeGreaterThan(0.45); expect(t.pos.distanceTo(muur)).toBeLessThan(45); let naast = Infinity; for (let y = r.poorten[r.bij - 1]?.tijd ?? 0; y <= r.poorten[r.bij].tijd; y += 0.02) naast = Math.min(naast, r.lijn.op(y, h).pos.distanceTo(t.pos)); expect(naast).toBeLessThan(0.3); // op de lijn, en nog voor de volgende poort
      }
    }
  });
});

describe('het scorebord', () => {
  const uitslag = { punten: 4200, duur: 60, meters: 700, rakel: 3000, kader: 500, doorgang: 200, slot: 0, bonus: 500 } as Parameters<Bord['meldTake']>[1];
  const kast = (naam = 'Guido') => ({ speler: { sleutel: '', naam }, wacht: [] as Parameters<Bord['rij']>[0][] as never[] });
  const maak = (antwoord: (f: string, g: Record<string, unknown>) => unknown, naam?: string) => { const k = kast(naam), roep: string[] = []; const b = new Bord(k, () => {}, (async (f: string, g: Record<string, unknown>) => { roep.push(f); return antwoord(f, g); }) as never); return { b, k, roep }; };
  const goed = (f: string) => (f === 'begin_vlucht' ? true : { ok: true, beter: true, week: { plek: 2, waarde: 4200 }, altijd: { plek: 5, waarde: 4200 } });

  it('plaatst een take en vertelt op welke plek je staat', async () => { const { b, k } = maak(goed); expect(k.speler.sleutel).toMatch(/^[0-9a-f]{32}$/); await b.vertrek(); expect(await b.meldTake('gracht', uitslag)).toEqual({ stand: 'geplaatst', beter: true, week: { plek: 2, waarde: 4200 }, altijd: { plek: 5, waarde: 4200 } }); expect(b.aantalWacht).toBe(0); });
  it('bewaart een score zonder verbinding en stuurt hem later alsnog', async () => { let aan = false; const { b } = maak(f => (aan ? goed(f) : null)); expect(await b.meldTake('haven', uitslag)).toEqual({ stand: 'wacht' }); expect(b.aantalWacht).toBe(1); aan = true; await b.lees('haven', 'take', true); expect(b.aantalWacht).toBe(0); });
  it('vraagt eerst om een naam', async () => { const { b, k, roep } = maak(goed, ''); expect((await b.meldTake('gracht', uitslag)).stand).toBe('naam'); expect(roep).toEqual([]); expect(await b.noem('Zoë')).toBe('goed'); expect(k.speler.naam).toBe('Zoë'); await b.rij(); expect(b.aantalWacht).toBe(0); });
  it('gooit een score weg die niet kan, en houdt een score vast die te vroeg kwam', async () => { let fout = 'waarde'; const { b } = maak(f => (f === 'begin_vlucht' ? true : { ok: false, fout })); expect((await b.meldRace('gracht', 41.2, 41.2)).stand).toBe('nee'); expect(b.aantalWacht).toBe(0); fout = 'tijd'; expect((await b.meldRace('gracht', 41.2, 41.2)).stand).toBe('wacht'); expect(b.aantalWacht).toBe(1); });
  it('maakt namen netjes', () => { expect(netteNaam('  Jan\n<b> Piet ')).toBe('Jan b Piet'); expect(netteNaam('x'.repeat(40))).toHaveLength(16); expect(netteNaam(12)).toBe(''); expect(netteNaam('🙂')).toBe(''); });
});
