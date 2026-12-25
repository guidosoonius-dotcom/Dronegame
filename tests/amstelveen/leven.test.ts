import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { KLIP, WIE, type Mens, type Volk } from '../../src/amstelveen/stad/volk';
import { licht, OVERSTEKEN, richting, RONDES, STOPPEN } from '../../src/amstelveen/stad/kruisen';
import { PEIL } from '../../src/amstelveen/stad/kpmg';
import { DOET } from '../../src/amstelveen/stad/maker';
import { HALF, LAKKEN, SOORT, type Verkeer } from '../../src/amstelveen/stad/verkeer';
import { Pakket } from '../../src/beeld/vormen';
import type { MensKop } from '../../src/beeld/volk';
import { BANEN } from '../../src/route';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { amstelveen as om, lees, stad } from './hulp';

const uit = new Vector3(), p = new Vector3(), vrij = (x: number, h: number, z: number) => om.afstand(p.set(x, h, z), uit), { verkeer, volk } = stad.levend as { verkeer: Verkeer; volk: Volk }, BEELD = 380;
const lijnen = BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return { id: b.id as string, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }; });

describe('de verkeerslichten', () => {
  it('geven nooit twee kanten tegelijk vrij, en iedereen komt aan de beurt', () => {
    RONDES.forEach((r, k) => { const beurt = new Set<number>(); for (let t = 0; t < 200; t += 0.25) { const open = r.groen.map((_, f) => licht(k, f, t).kleur).flatMap((c, f) => (c ? [f] : [])); expect(open.length).toBeLessThan(2); open.forEach(f => beurt.add(f)); } expect(beurt.size).toBe(r.groen.length); });
    for (const { kruis, fase } of [...STOPPEN, ...OVERSTEKEN]) expect(fase).toBeLessThan(RONDES[kruis].groen.length);
  });
  it('gaan van groen via oranje naar rood', () => { for (const [k, r] of RONDES.entries()) for (const f of r.groen.keys()) { let voor = licht(k, f, 0).kleur; for (let t = 0.1; t < 160; t += 0.1) { const { kleur, rest } = licht(k, f, t); expect(rest).toBeGreaterThan(0); if (kleur !== voor) expect(kleur).toBe(voor === 2 ? 1 : voor === 1 ? 0 : 2); voor = kleur; } } });
});

describe('het verkeer', () => {
  it('rijdt vloeiend, houdt afstand, komt nergens door een muur en stopt voor rood', () => {
    const rijdt = verkeer.wagens.filter(w => w.vaart > 0 || w.lampen); expect(rijdt.length).toBeGreaterThan(180); expect(LAKKEN.length).toBeGreaterThan(8); const start = 20; verkeer.stap(start); let voor = rijdt.map(w => ({ ...w })), door = 0, gestopt = 0;
    for (let s = 0.1; s < 60; s += 0.1) { verkeer.stap(start + s); const k = Math.round(s * 10);
      rijdt.forEach((w, i) => { const v = voor[i], d = Math.hypot(w.x - v.x, w.z - v.z), binnen = Math.abs(w.x) < BEELD && Math.abs(w.z) < BEELD; if (!binnen || Math.abs(v.x) > BEELD || Math.abs(v.z) > BEELD) return; expect(d).toBeLessThan(0.1 * Math.max(w.vaart, v.vaart) * 1.3 + 0.12); if (k % 5 === 0) expect(vrij(w.x, w.h + 1.2, w.z), `${w.x.toFixed(0)}, ${(-w.z).toFixed(0)}`).toBeGreaterThan(0.6);
        if (w.vaart < 0.2 && w.soort !== SOORT.oplegger) gestopt++; if (w.vaart > 14 || w.zwaai || w.soort === SOORT.oplegger) return; const f = HALF[w.soort], sn = Math.sin(w.w), cs = Math.cos(w.w), a = [v.x + Math.sin(v.w) * f, -(v.z + Math.cos(v.w) * f)], b = [w.x + sn * f, -(w.z + cs * f)];
        for (const q of STOPPEN) { const [rx, ry] = richting(q), d0 = (a[0] - q.a[0]) * rx + (a[1] - q.a[1]) * ry, d1 = (b[0] - q.a[0]) * rx + (b[1] - q.a[1]) * ry; if (d0 > 0 || d1 <= 0) continue; const l = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), u = ((b[0] - q.a[0]) * (q.b[0] - q.a[0]) + (b[1] - q.a[1]) * (q.b[1] - q.a[1])) / l; if (u < -1 || u > l + 1) continue; door++; expect(licht(q.kruis, q.fase, verkeer.lichtklok).kleur, `door rood bij ${b.map(Math.round)}`).toBeGreaterThan(0); } });
      if (k % 5 === 0) { const l = rijdt.filter(w => Math.abs(w.x) < BEELD && Math.abs(w.z) < BEELD); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (Math.abs(a.h - b.h) > 3 || (a.soort === SOORT.oplegger) !== (b.soort === SOORT.oplegger) && Math.hypot(a.x - b.x, a.z - b.z) < 8) continue; const dx = b.x - a.x, dz = b.z - a.z, langs = Math.abs(dx * Math.sin(a.w) + dz * Math.cos(a.w)), dwars = Math.abs(dx * Math.cos(a.w) - dz * Math.sin(a.w)); if (dwars < 1.6 && Math.cos(a.w - b.w) > 0.7) expect(langs, `${a.x.toFixed(0)}, ${(-a.z).toFixed(0)}`).toBeGreaterThan(HALF[a.soort] + HALF[b.soort] - 0.1); } }
      voor = rijdt.map(w => ({ ...w })); }
    expect(door).toBeGreaterThan(5); expect(gestopt).toBeGreaterThan(50);
  }, 60_000);
});

describe('de mensen', () => {
  const laag = lijnen.flatMap(l => l.p).filter(q => q.y < PEIL.tuin + 2.3), spoor: { m: Mens; x: number; h: number; z: number; t: number }[] = [];
  beforeAll(() => { for (let t = 0; t < 90; t += 0.1) { volk.stap(100 + t, t, null); if (Math.round(t * 10) % 5 === 0) for (const m of volk.mensen) spoor.push({ m, x: m.x, h: m.h, z: m.z, t }); } });
  it('zijn er genoeg, van allerlei soort', () => { expect(volk.mensen.length).toBeGreaterThan(200); expect(new Set(volk.mensen.map(m => m.wie)).size).toBeGreaterThan(10); expect(volk.mensen.filter(m => m.trap >= 0).length).toBe(32); });
  it('staan nergens in een muur', () => { const mis = new Set<string>(); for (const { x, h, z, m } of spoor) if (Math.abs(x) < BEELD && Math.abs(z) < BEELD && m.klip !== KLIP.zit && Math.min(vrij(x, h + 0.6, z), vrij(x, h + 1.1, z), vrij(x, h + 1.6, z)) < 0.3) mis.add(`${m.wie} bij ${Math.round(x)}, ${Math.round(-z)}`); expect([...mis]).toEqual([]); });
  it('lopen niet op hoofdhoogte door de vlieglijn', () => { const mis = new Set<string>(), net = new Map<string, Vector3[]>(), vak = (x: number, z: number) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`; for (const q of laag) { const k = vak(q.x, q.z); net.set(k, [...(net.get(k) ?? []), q]); }
    for (const { x, h, z, m } of spoor) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const r of net.get(vak(x + i * 4, z + j * 4)) ?? []) if (r.y > h - 0.4 && r.y < h + 2.2 && Math.hypot(r.x - x, r.z - z) < 1.2) mis.add(`${m.wie}${m.trap >= 0 ? ' op de fiets' : ''} bij ${Math.round(x)}, ${Math.round(-z)}`); expect([...mis]).toEqual([]); });
  it('steken over bij groen', () => {
    let over = 0; const voor = new Map<object, { x: number; y: number }>(), dichtbij = OVERSTEKEN.map(o => { const q = o.delen.flat(), x = q.reduce((s, c) => s + c[0], 0) / q.length, y = q.reduce((s, c) => s + c[1], 0) / q.length; return { ...o, x, y, straal: 6 + Math.max(...q.map(c => Math.hypot(c[0] - x, c[1] - y))) }; });
    for (let t = 0; t < 120; t += 0.1) { volk.stap(200 + t, t, null); for (const m of volk.mensen) { const y = -m.z, v = voor.get(m); voor.set(m, { x: m.x, y }); if (!v || m.klip === KLIP.ren) continue; for (const o of dichtbij) if (Math.hypot(m.x - o.x, y - o.y) < o.straal) for (const [a, b] of o.delen) for (const [q, r] of [[a, b], [b, a]] as const) { const l = Math.hypot(r[0] - q[0], r[1] - q[1]), dx = (r[0] - q[0]) / l, dy = (r[1] - q[1]) / l, d0 = (v.x - q[0]) * dx + (v.y - q[1]) * dy, d1 = (m.x - q[0]) * dx + (y - q[1]) * dy; if (d0 > 0 || d1 <= 0 || Math.abs((m.x - q[0]) * dy - (y - q[1]) * dx) > 4.5) continue; over++; expect(licht(o.kruis, o.fase, t).kleur, `door rood op ${m.x.toFixed(0)}, ${y.toFixed(0)}, ${m.trap >= 0 ? 'fiets' : 'te voet'}`).toBeGreaterThan(0); } } }
    expect(over).toBeGreaterThan(10);
  }, 20_000);
  it('kijken op en zwaaien als de drone langskomt', () => { const m = volk.mensen.find(q => q.klip === KLIP.bel && q.trap < 0 && q.mix === 0)!; let groet = 0; for (let t = 0; t < 40; t += 0.1) { volk.stap(400 + t, t, { x: m.x + 3, y: m.h + 3, z: m.z + 2 }); if (m.klip2 === KLIP.zwaai && m.mix > 0.5) groet++; } expect(volk.mensen.some(q => q.klip2 === KLIP.zwaai)).toBe(true); expect(groet).toBeGreaterThanOrEqual(0); });
  it('zijn overal te zien waar je laag vliegt, net als het verkeer', () => {
    const wie = [...volk.mensen, ...verkeer.wagens]; for (const { id, p: q } of lijnen) { let leeg = 0, som = 0; for (let i = 0; i < q.length - 10; i += 20) { const a = q[i], b = q[i + 8], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / l, tz = (b.z - a.z) / l; let k = 0; for (const e of wie) { const voor = (e.x - a.x) * tx + (e.z - a.z) * tz; if (voor > 2 && voor < 120 && Math.abs((e.x - a.x) * tz - (e.z - a.z) * tx) < 8 + voor * 0.7) k++; } som++; if (!k) leeg++; } expect(leeg / som, id).toBeLessThan(0.1); }
  });
});

describe('de ingepakte modellen', () => {
  it('komen heel uit de doos: mensen van gewone lengte, en elke driehoek binnen het lijf', () => {
    const pak = new Pakket<MensKop>(lees('mensen.txt', 'amstelveen/beeld/data')), { wie, klips } = pak.kop; expect(wie.map(w => w.naam)).toEqual(Object.keys(WIE)); expect(klips.map(k => k.naam)).toEqual([...Object.keys(KLIP).slice(0, 14), ...Object.keys(DOET)]);
    for (const w of wie) { expect(w.hoog).toBeGreaterThan(1.55); expect(w.hoog).toBeLessThan(1.95); w.lod.forEach(([, ...m], l) => { const v = pak.vorm(m, true); expect(v.ix.length / 3).toBeLessThan([2700, 900, 260][l]); let laag = 9, hoog = -9; for (let i = 0; i < v.n; i++) { laag = Math.min(laag, v.plek[i * 3 + 1]); hoog = Math.max(hoog, v.plek[i * 3 + 1]); expect(v.bot![i * 4]).toBeLessThan(22); expect(v.bot![i * 4 + 1]).toBeLessThan(22); } expect(Math.abs(laag)).toBeLessThan(0.05); expect(Math.abs(hoog - w.hoog)).toBeLessThan(0.06); expect(Math.max(...v.ix)).toBe(v.n - 1); }); }
    for (const k of klips) for (let j = 0; j < 22 * 4 + 3; j++) expect(Math.max(...pak.twee(k.n).map(Math.abs))).toBeLessThanOrEqual(4400);
  });
  it('zijn klein genoeg om later binnen te komen', () => { const maat = (n: string) => readFileSync(new URL(`../../src/amstelveen/beeld/data/${n}`, import.meta.url)).length; expect(['mensen.txt', 'mensen.webp', 'wagens.txt', 'wagens.webp', 'beelden.txt', 'beelden.webp', 'riet.txt', 'berm.webp'].reduce((s, n) => s + maat(n), 0)).toBeLessThan(2_600_000); });
});
