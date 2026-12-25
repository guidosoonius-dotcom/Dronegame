import { existsSync, readFileSync, statSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import type { SpulKop } from '../src/beeld/spullen';
import { Pakket } from '../src/beeld/vormen';
import { BANEN } from '../src/route';
import { maakOmgeving } from '../src/sim/botsing';
import { loop, type Pak, type Spul } from '../src/stad/aankleding';
import { rijdRit } from '../src/stad/leven';
import { TJALKEN, ZWANEN } from '../src/stad/plattegrond';
import { gouda, lees, stad } from './hulp';

const PAKKEN: Pak[] = ['beide', 'autos', 'goud', 'pijpaarde'], bij = (pak: Pak, wat: string) => new URL(`../src/beeld/later/spullen-${pak}.${wat}`, import.meta.url), open = (pak: Pak) => { const b = inflateRawSync(Buffer.from(readFileSync(bij(pak, 'txt'), 'utf8'), 'base64')); return new Pakket<SpulKop>(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer); };
const pakken = new Map(PAKKEN.map(p => [p, open(p)])), winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde'), uit = new Vector3(), vrij = (x: number, z: number, h: number) => { const p = new Vector3(x, h, z); return Math.min(gouda.afstand(p, uit), winter.afstand(p, uit)); };
const AUTO: Spul[] = ['stadsauto', 'hatchback', 'stationwagen', 'bestelbus'], MAAT: Partial<Record<Spul, [number, number]>> = { stadsauto: [0.86, 1.88], hatchback: [0.93, 2.13], stationwagen: [0.95, 2.45], bestelbus: [1.03, 2.98] };
const autos = stad.groepen.filter(g => AUTO.includes(g.spul!)).flatMap(g => Array.from({ length: g.plek.length / 4 }, (_, i) => ({ spul: g.spul!, x: g.plek[i * 4], z: g.plek[i * 4 + 2], w: g.plek[i * 4 + 3] })));
/** Hoe ver een punt van een rechthoek af ligt die naar `w` wijst: halve breedte a, halve lengte b. */
const los = (o: { x: number; z: number; w: number }, a: number, b: number, x: number, z: number) => { const dx = x - o.x, dz = z - o.z, c = Math.cos(o.w), s = Math.sin(o.w), u = Math.abs(dx * c - dz * s) - a, v = Math.abs(dx * s + dz * c) - b; return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); };
const rand = (o: { x: number; z: number; w: number }, a: number, b: number) => Array.from({ length: 32 }, (_, i) => { const t = (i % 8) / 4 - 1, [u, v] = [[t * a, b], [a, -t * b], [-t * a, -b], [-a, t * b]][i >> 3], c = Math.cos(o.w), s = Math.sin(o.w); return [o.x + c * u + s * v, o.z - s * u + c * v]; });
/** De kaderanden, als [x0, y0, x1, y1] in kaartmeters, en of een punt in het water ligt: dan zie je naar het oosten een oneven aantal randen. */
const ruw = new Int16Array(lees('kade.txt')), kade = Array.from({ length: ruw.length / 4 }, (_, i) => Array.from(ruw.subarray(i * 4, i * 4 + 4), v => v / 40)), nat = (x: number, y: number) => kade.filter(([ax, ay, bx, by]) => ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)).length % 2 === 1;
const totKade = (x: number, y: number) => Math.min(...kade.map(([ax, ay, bx, by]) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.min(Math.max(((x - ax) * dx + (y - ay) * dy) / l, 0), 1) : 0; return Math.hypot(ax + dx * t - x, ay + dy * t - y); }));
const lijn = BANEN.flatMap(b => Array.from({ length: 900 }, (_, i) => b.lijn.getPointAt(i / 900)));

describe('de voorwerpen met een echt model', () => {
  it('zitten allemaal in een pakket, en dat pakket hoort bij de stijl waarin ze te zien zijn', () => {
    const waar = new Map([...pakken].flatMap(([pak, p]) => p.kop.map(k => [k.naam, pak] as const))); expect(waar.size).toBe([...pakken.values()].reduce((n, p) => n + p.kop.length, 0));
    const nodig = new Set<Spul>(); for (const g of stad.groepen) if (g.spul) { nodig.add(g.spul); const pak = waar.get(g.spul); expect(pak, g.spul).toBeDefined(); if (g.stijl && pak !== 'beide' && pak !== 'autos') expect(pak, g.spul).toBe(g.stijl); }
    for (const naam of waar.keys()) expect(nodig.has(naam) || naam === 'bestelbus', naam).toBe(true);
  });
  it('zijn van dichtbij fijn en van verre licht', () => {
    for (const [pak, p] of pakken) { expect(existsSync(bij(pak, 'webp'))).toBe(true); expect(statSync(bij(pak, 'txt')).size + statSync(bij(pak, 'webp')).size, pak).toBeLessThan(1_250_000); for (const k of p.kop) { const vlak = k.lod.map(m => (m[1] / 3) * (k.half ? 2 : 1)); expect(vlak[0], k.naam).toBeLessThan(16500); for (let i = 1; i < vlak.length; i++) expect(vlak[i], k.naam).toBeLessThan(vlak[i - 1] * 0.5); if (vlak.length > 2) expect(vlak.at(-1), k.naam).toBeLessThan(1500); } }
  });
});

describe('geparkeerde auto’s', () => {
  it('staan er, vrij van muren, water en elkaar', () => {
    expect(autos.length).toBeGreaterThan(30); for (const a of autos) { const [b, l] = MAAT[a.spul]!; for (const [x, z] of rand(a, b, l)) { expect(vrij(x, z, 1), `${a.spul} ${x} ${z}`).toBeGreaterThan(0.05); expect(nat(x, -z)).toBe(false); } for (const o of autos) if (o !== a) for (const [x, z] of rand(o, ...MAAT[o.spul]!)) expect(los(a, b, l, x, z)).toBeGreaterThan(0.2); }
  });
  it('staan nergens in de weg van een lage vlieglijn', () => {
    for (const a of autos) for (const p of lijn) if (p.y < 4.2) expect(los(a, ...MAAT[a.spul]!, p.x, p.z), `${a.spul} ${a.x} ${-a.z}`).toBeGreaterThan(2.4);
  });
  it('worden door niemand doorkruist: geen wandelaar, geen fietser', () => {
    for (let t = 0; t < 60; t += 0.5) for (const g of stad.groepen) { if (!g.volk) continue; if (g.loopt) loop(g, t); if (g.rit) rijdRit(g, t); const P = g.beeld ?? g.plek; for (let i = 0; i < P.length; i += 4) if (P[i + 1] > -0.5 && P[i + 1] < 2) for (const a of autos) if (Math.abs(P[i] - a.x) < 4 && Math.abs(P[i + 2] - a.z) < 4) expect(los(a, ...MAAT[a.spul]!, P[i], P[i + 2]), `${a.spul} ${a.x} ${-a.z}`).toBeGreaterThan(0.15); }
  });
});

describe('op het water', () => {
  const tjalken = TJALKEN.map(t => ({ x: t.x, z: -t.y, w: t.w + Math.PI / 2 })), varend = stad.groepen.filter(g => g.rit?.length && g.spul === 'sloep').flatMap(g => g.rit!.map(r => r.lijn.p));
  it('liggen de tjalken vrij van de kade, van elkaar en van wie er langs vaart', () => {
    expect(varend.length).toBeGreaterThan(3); for (const t of tjalken) { for (const [x, z] of rand(t, 1.85, 7.4)) { expect(nat(x, -z), `${x} ${-z}`).toBe(true); expect(totKade(x, -z)).toBeGreaterThan(0.12); } for (const l of varend) for (let i = 0; i < l.length; i += 4) expect(los(t, 1.95, 7.6, l[i], l[i + 1])).toBeGreaterThan(1.0); }
  });
  it('steekt geen mast door een vlieglijn', () => { for (const t of tjalken) for (const p of lijn) if (p.y < 9) expect(los(t, 1.95, 7.6, p.x, p.z)).toBeGreaterThan(0.8); });
  it('zwemmen de zwanen hun rondje zonder de kade te raken', () => {
    for (const { x, y, w, a, b } of ZWANEN) for (let i = 0; i < 60; i++) { const t = (i / 60) * 2 * Math.PI, u = Math.cos(t) * a, v = Math.sin(t) * b, px = x + Math.cos(w) * u - Math.sin(w) * v, py = y + Math.sin(w) * u + Math.cos(w) * v; expect(nat(px, py)).toBe(true); expect(totKade(px, py), `${px} ${py}`).toBeGreaterThan(0.4); }
  });
});
