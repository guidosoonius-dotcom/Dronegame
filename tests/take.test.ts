import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { nieuweActies } from '../src/invoer/acties';
import { BANEN } from '../src/route';
import { nieuweToestand, stap, zetNeer, type Omgeving, type Toestand } from '../src/sim/vlucht';
import { Opname } from '../src/spel/opname';
import { geschikt, Race } from '../src/spel/race';
import { Regie } from '../src/spel/regie';
import { LANDMARKS, Take } from '../src/spel/take';
import { tuning } from '../src/tuning';
import { gouda } from './hulp';

const { lijn: route, lengte: routeLengte, start } = BANEN[0], DT = 1 / 120, leeg: Omgeving = { afstand: (_, u) => { u.set(0, 1, 0); return 14; }, kijk: (_, __, m) => m };
const niets = new Float32Array();
/** Vliegt rechtuit met vaste vaart en vaste afstand tot een muur. */
function recht(om: Omgeving, sec: number, o: { d?: number; vaart?: number; hoog?: number; mens?: number; neus?: boolean } = {}) {
  const k = new Take(om, niets), t = nieuweToestand(), a = nieuweActies(10); zetNeer(t, new Vector3(0, o.hoog ?? 3, 0), 0, o.vaart ?? 12); t.dichtst = o.d ?? 99;
  for (let i = 0; i < sec * 120; i++) { t.pos.addScaledVector(t.vel, DT); k.stap(t, a, DT, o.mens ?? 99); }
  return { k, t };
}
/** Volgt route 1 met een simpele piloot. */
function vliegRoute(om: Omgeving, sec = 75) {
  const k = new Take(om, niets), t = nieuweToestand(), a = nieuweActies(14); zetNeer(t, start.pos, start.yaw, 12); let weg = 0, klappen = 0; const doel = new Vector3();
  for (let i = 0; i < sec * 120 && weg < routeLengte - 8; i++) {
    while (weg < routeLengte && route.getPointAt(Math.min(1, weg / routeLengte), doel).distanceTo(t.pos) < 7) weg += 1;
    const wil = Math.atan2(-(doel.x - t.pos.x), -(doel.z - t.pos.z)), d = Math.atan2(Math.sin(wil - t.yaw), Math.cos(wil - t.yaw)); a.bocht = Math.max(-1, Math.min(1, -d * 2.4)); a.hoogte = Math.max(-1, Math.min(1, (doel.y - t.pos.y) * 0.7));
    if (stap(t, a, om, DT)) { klappen++; if (!k.terug(t)) break; } else k.stap(t, a, DT, 99);
  }
  return { k, t, klappen };
}

describe('take', () => {
  it('geeft punten per gevlogen meter en meer naarmate je dichterbij komt', () => {
    const [ver, twee, een, rakel] = [5, 2.5, 1, 0.4].map(d => recht(leeg, 4, { d }).k.s.rakel);
    expect(ver).toBe(0); expect(twee).toBeGreaterThan(0); expect(een).toBeGreaterThan(twee * 2.5); expect(rakel).toBeGreaterThan(een * 2.2);
    expect(recht(leeg, 10, { d: 0.4, vaart: 0 }).k.s.punten).toBe(0);
  });
  it('bouwt flow op tot vijf en straft rukken', () => {
    const { k, t } = recht(leeg, 20, { d: 1 }); expect(k.s.flow).toBe(5); const a = nieuweActies(10);
    for (let i = 0; i < 240; i++) { a.bocht = i % 40 < 20 ? 1 : -1; k.stap(t, a, DT, 99); } expect(k.s.flow).toBeLessThan(5);
  });
  it('heeft een accu van 75 seconden die gelijkmatig leegloopt, en piept bij 30, 12 en 5 procent', () => {
    expect(recht(leeg, 74.9).k.avond).toBeLessThan(1); expect(recht(leeg, 75.1).k.avond).toBe(1); expect(recht(leeg, 37.5, { mens: 1, vaart: 2 }).k.avond).toBeCloseTo(0.5, 2);
    const k = new Take(leeg, niets), t = nieuweToestand(), a = nieuweActies(10), P: [number, number][] = []; zetNeer(t, new Vector3(0, 3, 0), 0, 12); for (let i = 0; i < 75 * 120; i++) for (const g of k.stap(t, a, DT, 99)) if (g.soort === 'accu') P.push([g.deel, Math.round(k.tijd)]);
    expect(P).toEqual([[0.3, 53], [0.12, 66], [0.05, 71]]);
  });
  it('spoelt drie seconden terug, drie keer, en haalt dan het keurmerk weg', () => {
    const { k, t } = recht(leeg, 30, { d: 1 }), toen = k.tijd, p = k.s.punten; expect(k.terug(t)).toBe(true);
    expect(toen - k.tijd).toBeGreaterThan(2.9); expect(toen - k.tijd).toBeLessThan(3.3); expect(k.s.punten).toBeLessThan(p); expect(k.s.flow).toBe(1); expect(k.lijn.duur).toBeLessThanOrEqual(k.tijd + 1e-6); expect(-t.pos.z).toBeCloseTo(k.tijd * 12, 0);
    expect(k.klaar(t, 'accu').keurmerken).not.toContain('Eén take'); k.terug(t); k.terug(t); expect(k.terug(t)).toBe(false);
  });
  it('vergeet bij terugspoelen ook wat je in die drie seconden haalde', () => {
    const { k, t } = recht(leeg, 20, { d: 1 }), voor = { soort: 'doorgang' as const, naam: 'Steeg', punten: 400, tijd: 5 }; k.s.momenten.push(voor); const { k: ref } = recht(leeg, 1); expect(ref.s.momenten).toEqual([]);
    for (let i = 0; i < 480; i++) { t.pos.addScaledVector(t.vel, DT); k.stap(t, nieuweActies(10), DT, 99); } k.s.momenten.push({ ...voor, naam: 'Boomkruin', tijd: k.tijd - 0.5 }); k.terug(t);
    expect(k.s.momenten.map(m => m.naam)).toEqual(['Steeg']); expect(k.s.dichtstOp).toBeLessThanOrEqual(k.tijd);
  });
  it('kent de keurmerken toe', () => {
    const { k, t } = recht(leeg, 25); expect(k.klaar(t, 'accu').keurmerken).toEqual(['Eén take', 'Nette piloot']);
    k.s.lagen = 7; expect(k.klaar(t, 'accu').keurmerken).toContain('Drie hoogtes'); t.pos.set(0, 3, -0.1); expect(k.klaar(t, 'accu').keurmerken).toContain('Loop'); expect(k.klaar(t, 'crash').keurmerken).not.toContain('Eén take');
  });
  it('beloont een steeg naar breedte en een landmark dat een seconde in beeld blijft', () => {
    const steeg: Omgeving = { ...leeg, kijk: (p, r, m) => (Math.abs(r.x) > 0.9 && p.z < -10 && p.z > -30 ? 1.5 : m) }, { k } = recht(steeg, 4); expect(k.s.doorgang).toBeGreaterThanOrEqual(400);
    const L = LANDMARKS[0], q = new Take(leeg, niets), t: Toestand = nieuweToestand(); zetNeer(t, L.pos.clone().add(new Vector3(0, 0, 45)), 0, 0); for (let i = 0; i < 60; i++) q.stap(t, nieuweActies(10), DT, 99); expect(q.s.kader).toBe(0); expect(q.kaderNu?.landmark.naam).toBe('Stadhuis');
    for (let i = 0; i < 90; i++) q.stap(t, nieuweActies(10), DT, 99); expect(q.s.kader).toBe(250); expect(q.klaar(t, 'zelf').kaartjes).toEqual(['Stadhuis']);
  });
  it('telt elke boomkruin en elke steeg één keer per take', () => {
    const heenEnWeer = (om: Omgeving, bomen: Float32Array, y: number, keer: number) => { const k = new Take(om, bomen), t = nieuweToestand(); zetNeer(t, new Vector3(0, y, 20), 0, 12); for (let i = 0; i < keer * 400; i++) { const terug = Math.floor(i / 400) % 2; t.vel.set(0, 0, terug ? 12 : -12); t.pos.z += t.vel.z * DT; k.stap(t, nieuweActies(10), DT, 99); } return k.s; };
    const boom = new Float32Array([0, 0, 3]), steeg: Omgeving = { ...leeg, kijk: (p, r, m) => (Math.abs(r.x) > 0.9 && Math.abs(p.z) < 8 ? 1.5 : m) };
    for (const [om, b, y] of [[leeg, boom, 6], [steeg, niets, 3]] as const) { const een = heenEnWeer(om, b, y, 1), vier = heenEnWeer(om, b, y, 4); expect(een.doorgang).toBeGreaterThan(0); expect(vier.doorgang).toBe(een.doorgang); }
  });
  it('is op route 1 echt te vliegen: punten, een landmark en geen crash', () => {
    const { k, t, klappen } = vliegRoute(gouda), u = k.klaar(t, 'zelf'); console.log('route 1:', JSON.stringify(u));
    expect(klappen).toBe(0); expect(u.punten).toBeGreaterThan(300); expect(u.kaartjes.length).toBeGreaterThan(0); expect(u.keurmerken).toContain('Drie hoogtes');
  });
});

describe('opname en race', () => {
  const { k } = vliegRoute(gouda), lijn = k.lijn;
  it('leest zijn eigen opslag terug en weigert rommel', () => {
    const o = Opname.lees(lijn.bewaar())!, a = lijn.op(20, { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }), b = o.op(20, { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }); expect(a.pos.distanceTo(b.pos)).toBeLessThan(0.05); expect(Math.abs(o.lengte - lijn.lengte)).toBeLessThan(3); expect(JSON.stringify(lijn.bewaar()).length).toBeLessThan(80000);
    for (const x of [null, 'x', [1, 2], Array(80).fill('a'), Array(80).fill(NaN)]) expect(Opname.lees(x)).toBeNull();
  });
  it('zet om de 40 meter een poort waar je doorheen paste', () => {
    expect(geschikt(lijn)).toBe(true); expect(geschikt(new Opname())).toBe(false); const r = new Race(lijn, gouda), w = new Vector3(); expect(Math.abs(r.poorten.length - lijn.lengte / 40)).toBeLessThan(2);
    for (const p of r.poorten) { expect(p.straal).toBeGreaterThanOrEqual(1.2); expect(p.straal).toBeLessThanOrEqual(2.6); expect(gouda.afstand(p.pos, w)).toBeGreaterThan(0.25); }
  });
  it('telt poorten, straft een gemiste, en je eigen geest komt precies op tijd aan', () => {
    const r = new Race(lijn, gouda), t = nieuweToestand(); let uit: string | null = null; for (let i = 0; i < 120 * 90 && uit !== 'klaar'; i++) { lijn.op(r.tijd, t as never); uit = r.stap(t, DT); }
    expect(uit).toBe('klaar'); expect(r.gemist).toBe(0); expect(r.eind).toBeCloseTo(lijn.duur, 0);
    const m = new Race(lijn, gouda); for (let i = 0; i < 120 * 90 && uit; i++) { lijn.op(m.tijd, t as never); if (m.bij === 2) t.pos.y += 6; if (m.stap(t, DT) === 'klaar') break; } expect(m.gemist).toBe(1); expect(r.misPlek).toEqual([]); expect(m.misPlek).toEqual([m.poorten[2]]); expect(m.eind - m.tijd).toBe(tuning.race.straf);
  });
  it('heeft vier tegenstanders in volgorde en zoekt steeds de volgende', () => {
    const r = new Race(lijn, gouda); expect(r.tegen.map(g => g.naam)).toEqual(['Stagiair', 'Je eigen take', 'Piloot', 'Meester']); expect(r.rivaal(Infinity).naam).toBe('Stagiair'); expect(r.rivaal(lijn.duur * 0.95).naam).toBe('Piloot'); expect(r.rivaal(1).naam).toBe('Meester');
    expect(lijn.lengte / r.tegen[3].tijd).toBeLessThan(tuning.vlucht.top);
  });
  it('vindt voor de herhaling camerastandpunten buiten de muren die de drone zien', () => {
    const r = new Regie(lijn, gouda), w = new Vector3(), vast = r.shots.filter(s => s.soort === 'statief' || s.soort === 'kraan'); console.log(r.shots.map(s => `${s.soort} ${(s.tot - s.van).toFixed(1)}`).join(', ')); expect(vast.length).toBeGreaterThan(3); for (const s of vast) expect(gouda.afstand(s.pos, w)).toBeGreaterThan(0.6);
    expect(r.shots[0].van).toBe(0); expect(r.shots.at(-1)!.tot).toBeCloseTo(lijn.duur); r.shots.forEach((s, i) => i && expect(s.van).toBe(r.shots[i - 1].tot));
  });
  it('blijft bij een botsing in de race vliegen met een seconde straf', () => { const r = new Race(lijn, gouda), t = nieuweToestand(); for (let i = 0; i < 600; i++) { lijn.op(r.tijd, t as never); r.stap(t, DT); } r.botsing(t); expect(r.straf).toBe(1); expect(t.vel.length()).toBeCloseTo(4); });
});
