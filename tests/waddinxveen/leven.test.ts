import { Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import type { MensKop } from '../../src/beeld/volk';
import { Pakket } from '../../src/beeld/vormen';
import { BANEN } from '../../src/route';
import { maakOmgeving } from '../../src/sim/botsing';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { loop, rijd, zetStijl, type Stijl } from '../../src/stad/aankleding';
import { rijdRit } from '../../src/stad/leven';
import { BIJ, KLIP, type Mens } from '../../src/stad/mens';
import { op } from '../../src/stad/rijden';
import { Volk, WIE } from '../../src/stad/volk';
import { EXTRA } from '../../src/waddinxveen/stad/extra';
import { bijY, HEF, hefStap, hefTerug, opGouwe } from '../../src/waddinxveen/stad/hef';
import { opBrug } from '../../src/waddinxveen/stad/hefbrug';
import { BANEN as WEGEN, MET, RAND, RICHTINGEN } from '../../src/waddinxveen/stad/kruisen';
import { opSpoor, OVERWEG_Y } from '../../src/waddinxveen/stad/spoorlijn';
import { SPUL } from '../../src/waddinxveen/stad/spullen';
import { HALF as TREINHALF, NOORD, OVERWEG, TREINEN, treinStap, treinTerug, treinY, ZUID } from '../../src/waddinxveen/stad/trein';
import { Verkeer } from '../../src/waddinxveen/stad/verkeer';
import { lees, stad, waddinxveen as om } from './hulp';

const uit = new Vector3(), p = new Vector3(), STIJLEN: Stijl[] = ['goud', 'pijpaarde'], winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde'), vrij = (x: number, h: number, z: number, o = om) => o.afstand(p.set(x, h, z), uit), naam = (o: object, i?: number) => Object.entries(o).find(([, v]) => v === i)?.[0] ?? '-';
const lijnen = BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return { id: b.id as string, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }; }), ver = { x: 600, y: -600 }, bij = (x: number, z: number) => `${x.toFixed(0)}, ${(-z).toFixed(0)}`;
afterEach(() => { hefTerug(); treinTerug(); });
/** Als `expect`, maar dan snel genoeg om miljoenen keren te vragen. */
const eis = (goed: boolean, wat: () => string) => { if (!goed) throw new Error(wat()); };

/** Een blok op de grond: het midden, de rijrichting en de halve lengte en breedte. */
interface Bak { x: number; z: number; s: number; c: number; h: number; b: number }
const bak = (x: number, z: number, w: number, h: number, b: number): Bak => ({ x, z, s: Math.sin(w), c: Math.cos(w), h, b });
/** Hoeveel meter twee blokken in elkaar zitten; onder nul is er ruimte. */
const raak = (a: Bak, o: Bak) => { const dx = o.x - a.x, dz = o.z - a.z; if (Math.max(Math.abs(a.x), Math.abs(a.z), Math.abs(o.x), Math.abs(o.z)) > RAND || dx * dx + dz * dz > (a.h + o.h + 2) ** 2) return -9; let m = -9; for (const [e, f] of [[a, o], [o, a]]) { const cc = Math.abs(e.s * f.s + e.c * f.c), ss = Math.abs(e.s * f.c - e.c * f.s); m = Math.max(m, Math.abs(dx * e.s + dz * e.c) - e.h - f.h * cc - f.b * ss, Math.abs(dx * e.c - dz * e.s) - e.b - f.h * ss - f.b * cc); } return -m; };

describe('het verkeer', () => {
  it('rijdt een kwartier lang zonder botsing, stopt voor rood, en staat nooit op de brug als die omhoog gaat', () => {
    const v = new Verkeer([]), DT = 0.05, beurt = Array.from({ length: RICHTINGEN }, () => new Set<number>()), voor = Uint8Array.from(v.regeling.kleur), stil = new Float32Array(v.rijders.length + v.fietsen.length); let drone: { x: number; y: number; h: number; s: number } | null = null, open = 0, was = 0; expect(v.wagens.length).toBeGreaterThan(70); expect(v.fietsen.length).toBeGreaterThan(20);
    for (let i = 0, t = 0; t < 900; i++, t += DT) {
      if (i % 4400 === 1200) drone = { x: 0, y: 0, h: 4, s: bijY(169) - 340 }; if (drone) { drone.s += 12 * DT; const q = opGouwe(drone.s); drone.x = q.x; drone.y = q.y; if (drone.s > bijY(169) + 345) drone = null; }
      v.stap(t); hefStap(DT, drone, ver); treinStap(DT, null, ver); if (HEF.h > 0 && !was) open++; was = HEF.h; const K = v.regeling.kleur;
      for (let a = 0; a < RICHTINGEN; a++) { beurt[a].add(K[a]); if (K[a] !== voor[a]) expect(K[a], `richting ${a} na ${t.toFixed(1)} s`).toBe(voor[a] === 2 ? 1 : voor[a] === 1 ? 0 : 2); voor[a] = K[a]; if (K[a] === 2) for (const b of MET[a]) eis(K[b] === 0, () => `richting ${a} en ${b} na ${t.toFixed(1)} s`); }
      const A = v.rijders.map(r => bak(r.w.x, r.w.z, r.w.w, r.half, r.lijn === 7 ? 1.2 : 0.9)), F = v.fietsen.flatMap(q => Array.from({ length: q.rijen.length / 3 }, (_, r) => { const s = q.s - r * 2.35, x0 = op(q.b, q.b.x, s - 0.9), z0 = op(q.b, q.b.z, s - 0.9), x1 = op(q.b, q.b.x, s + 0.9), z1 = op(q.b, q.b.z, s + 0.9), w = Math.atan2(x1 - x0, z1 - z0), o = q.breed ? 0.36 : 0; return bak((x0 + x1) / 2 + o * Math.cos(w), (z0 + z1) / 2 - o * Math.sin(w), w, 0.9, q.breed ? 0.62 : 0.26); }));
      if (HEF.h > 0.05) for (const q of [...A, ...F]) { const [a, b] = opBrug(q.x, -q.z); if (Math.abs(b) < 7) eis(Math.abs(a) > 13.4 + q.h - 0.01, () => `op het val na ${t.toFixed(0)} s`); }
      [...v.rijders, ...v.fietsen].forEach((r, k) => { stil[k] = r.v < 0.2 ? stil[k] + DT : 0; if (stil[k] > 200) throw new Error(`${k} staat al ${stil[k].toFixed(0)} s stil`); }); if (i % 5) continue;
      for (let a = 0; a < A.length; a++) { for (let b = a + 1; b < A.length; b++) eis(raak(A[a], A[b]) < 0.3, () => `auto's bij ${bij(A[a].x, A[a].z)} na ${t.toFixed(0)} s`); for (const q of F) eis(raak(A[a], q) < 0.3, () => `auto en fietser bij ${bij(q.x, q.z)} na ${t.toFixed(0)} s`); }
    }
    expect(open).toBeGreaterThan(3); for (const [a, b] of beurt.entries()) expect(b.size, `richting ${a}`).toBe(3);
  }, 90_000);
  it('komt nergens door een muur, een paal of een geparkeerde auto', () => { const mis = new Set<string>(); WEGEN.forEach((b, nr) => { for (let i = 0; i < b.n; i += 2) { if (Math.max(Math.abs(b.x[i]), Math.abs(b.z[i])) > RAND - 6) continue; if (vrij(b.x[i], b.h[i] + 1.1, b.z[i]) < 0.95) mis.add(`rondje ${nr} bij ${bij(b.x[i], b.z[i])}`); } }); expect([...mis]).toEqual([]); });
});

describe('het spoor', () => {
  it('heeft een overweg die op tijd dichtgaat, en treinen die elkaar niet tegenkomen', () => {
    const v = new Verkeer([]); let over = 0, dicht = 0, langst = 0, krap = 99; const tel = [0, 0], vorig = ['', '']; for (let t = 0; t < 1200; t += 0.05) {
      v.stap(t); treinStap(0.05, null, { x: 300, y: 0 }); dicht = OVERWEG.rood ? dicht + 0.05 : 0; langst = Math.max(langst, dicht);
      if (ZUID.fase !== 'weg' && NOORD.fase !== 'weg') for (let a = -TREINHALF; a <= TREINHALF; a += 8) for (let b = -TREINHALF; b <= TREINHALF; b += 8) krap = Math.min(krap, Math.hypot(opSpoor(ZUID.lijn, ZUID.lijn.x, ZUID.s + a) - opSpoor(NOORD.lijn, NOORD.lijn.x, NOORD.s + b), treinY(ZUID, a) - treinY(NOORD, b)));
      TREINEN.forEach((q, i) => { if (q.fase !== vorig[i] && q.fase === 'gaat') tel[i]++; vorig[i] = q.fase; const a = treinY(q, TREINHALF), b = treinY(q, -TREINHALF); if (q.fase === 'weg' || Math.min(a, b) > OVERWEG_Y + 3 || Math.max(a, b) < OVERWEG_Y - 3) return; over++; eis(OVERWEG.boom === 1, () => `de boom staat open na ${t.toFixed(0)} s`); for (const c of v.rijders) eis(Math.abs(c.w.x + 471) > 5 + c.half || Math.abs(-c.w.z - OVERWEG_Y) > 7, () => `auto op het spoor na ${t.toFixed(0)} s`); });
    } expect(over).toBeGreaterThan(200); expect(Math.min(...tel)).toBeGreaterThan(4); expect(langst).toBeLessThan(30); expect(krap).toBeGreaterThan(3);
  }, 40_000);
});

describe('de mensen', () => {
  const pak = new Pakket<MensKop>(lees('mensen.txt', 'beeld/later')), { wie, klips, los = [] } = pak.kop, heet = (m: Mens) => `${naam(WIE, m.wie)} ${naam(KLIP, m.klip)} bij ${m.x.toFixed(1)}, ${(-m.z).toFixed(1)}`, zet = (stijl: Stijl, t: number) => { for (const g of stad.groepen) { zetStijl(g, stijl); if (g.loopt) loop(g, t); else if (g.rond) rijd(g, t); if (g.rit) rijdRit(g, t); } }, KAART = 780;
  /** Iedereen die in deze stijl buiten is, een tijdje nadat de stad begon te leven. */
  const buiten = (stijl: Stijl, t = 20) => { zet(stijl, t); const v = new Volk(stad.groepen, wie, stijl); v.stap(t, null); return { v, l: v.mensen.filter(m => !m.weg) }; };
  it('zijn er genoeg, van allerlei soort, en hebben alles in hun handen wat ze horen te hebben', () => { const er = new Set(los.map(d => `${d.naam} ${wie[d.wie].naam}`)); for (const stijl of STIJLEN) { const { l } = buiten(stijl); expect(l.length).toBeGreaterThan(900); expect(new Set(l.map(m => m.wie)).size).toBeGreaterThan(10); for (const m of l) if (m.bij !== undefined && m.bij !== BIJ.niets) expect(er.has(`${naam(BIJ, m.bij)} ${naam(WIE, m.wie)}`), `${naam(BIJ, m.bij)} ${heet(m)}`).toBe(true); } });
  it('staan nergens in een muur of in elkaar, en alleen in een bushokje om op de bus te wachten', () => {
    const plekken = new Int16Array(lees('plekken.txt')), hokjes = Array.from({ length: plekken.length / 5 }, (_, i) => Array.from(plekken.slice(i * 5, i * 5 + 5))).filter(q => q[0] === SPUL.abri).map(q => [q[1] / 40, q[2] / 40]), wacht = (m: Mens) => hokjes.some(([x, y]) => Math.hypot(m.x - x, m.z + y) < 1.5); expect(hokjes.length).toBeGreaterThan(1);
    const mis: string[] = []; for (const stijl of STIJLEN) for (const t of [20, 61]) { const { l } = buiten(stijl, t); for (const m of l) if (m.klip !== KLIP.zeem && Math.max(Math.abs(m.x), Math.abs(m.z)) < KAART && !wacht(m) && vrij(m.x, m.h + 1, m.z, stijl === 'goud' ? om : winter) < 0.18) mis.push(`muur: ${heet(m)}`);
      const rij = l.filter(m => m.klip !== KLIP.slee && m.bij !== BIJ.zitje && m.trap < 0).sort((a, b) => a.x - b.x); for (let i = 0; i < rij.length; i++) for (let j = i + 1; j < rij.length && rij[j].x - rij[i].x < 0.4; j++) if (Math.hypot(rij[i].x - rij[j].x, rij[i].z - rij[j].z) < 0.4 && Math.abs(rij[i].h - rij[j].h) < 1 && klips[rij[i].klip].gang === 0 && klips[rij[j].klip].gang === 0) mis.push(`samen: ${heet(rij[i])} en ${heet(rij[j])}`); } expect([...new Set(mis)]).toEqual([]);
  });
  it('staan op de grond, op een dak of op het perron: alleen wie op de trampoline springt komt los', () => { const NEER = new Vector3(0, -1, 0), mis: string[] = [], springt = (m: Mens) => EXTRA.some(e => e.hop && Math.hypot(e.a - m.x, e.b + m.z) < 0.1); for (const stijl of STIJLEN) for (const m of buiten(stijl).l) { if (m.h < 0.12 || m.zweeft || springt(m) || m.trap >= 0 || Math.max(Math.abs(m.x), Math.abs(m.z)) > KAART || [KLIP.zeem, KLIP.zit, KLIP.zitzwaai, KLIP.vis, KLIP.vaar, KLIP.vaarzwaai, KLIP.stuurt, KLIP.slee].some(k => k === m.klip)) continue; const onder = om.kijk(p.set(m.x, m.h + 0.6, m.z), NEER, 9); if (Math.abs(onder - 0.6) > 0.35) mis.push(`${heet(m)}: ${m.h.toFixed(2)} m, ${(onder - 0.6).toFixed(2)} m boven de vloer`); } expect([...new Set(mis)]).toEqual([]); });
  it('lopen hun hele pad zonder een muur, kraam of paal te raken', () => {
    for (const stijl of STIJLEN) { const mis = new Set<string>(), o = stijl === 'goud' ? om : winter; for (const g of stad.groepen) { if (!g.loopt || !g.volk || (g.stijl && g.stijl !== stijl)) continue; zetStijl(g, stijl); for (let t = 0; t < 160; t += 0.8) { loop(g, t); for (let i = 0; i < (g.telt ?? g.plek.length / 4); i++) { const x = g.plek[i * 4], h = g.plek[i * 4 + 1], z = g.plek[i * 4 + 2]; if (g.loopt[i * 7 + 4] < 3 || Math.max(Math.abs(x), Math.abs(z)) > KAART) continue; if (vrij(x, h + 1, z, o) < 0.18) mis.add(`pad van ${g.loopt[i * 7].toFixed(1)}, ${(-g.loopt[i * 7 + 1]).toFixed(1)}: bij ${x.toFixed(1)}, ${(-z).toFixed(1)}`); } } } expect([...mis], stijl).toEqual([]); }
  }, 60_000);
  it('lopen vloeiend, en komen op hoofdhoogte niet door de vlieglijn', () => {
    const net = new Map<string, Vector3[]>(), vak = (x: number, z: number) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`; for (const l of lijnen) for (const q of l.p) { const k = vak(q.x, q.z); net.set(k, [...(net.get(k) ?? []), q]); }
    for (const stijl of STIJLEN) { const { v, l } = buiten(stijl, 5), mis = new Set<string>(), loopt = l.filter(m => m.trap < 0 && klips[m.klip].gang > 0 && m.klip !== KLIP.schaats); expect(loopt.length).toBeGreaterThan(200); let voor = loopt.map(m => [m.x, m.z]);
      for (let k = 1; k < 500; k++) { const t = 5 + k * 0.1; zet(stijl, t); v.stap(t, null); loopt.forEach((m, i) => eis(Math.hypot(m.x - voor[i][0], m.z - voor[i][1]) < (m.klip === KLIP.ren || m.klip === KLIP.huppel ? 0.55 : 0.3), () => `${heet(m)} springt`)); voor = loopt.map(m => [m.x, m.z]); if (k % 5) continue;
        for (const m of l) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const r of net.get(vak(m.x + i * 4, m.z + j * 4)) ?? []) if (r.y > m.h - 0.3 && r.y < m.h + 2 && Math.hypot(r.x - m.x, r.z - m.z) < 1) mis.add(heet(m)); } expect([...mis], stijl).toEqual([]); }
  }, 60_000);
  it('zijn overal te zien waar je laag door het dorp vliegt, samen met het verkeer', () => {
    const { l } = buiten('goud', 12), v = new Verkeer([]); v.stap(12); const wie = [...l, ...v.wagens]; for (const { id, p: q } of lijnen) { let leeg = 0, som = 0; const waar: string[] = []; for (let i = 0; i < q.length - 10; i += 20) { const a = q[i], b = q[i + 8], n = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / n, tz = (b.z - a.z) / n; if (a.y > 9) continue; som++; if (!wie.some(e => { const voor = (e.x - a.x) * tx + (e.z - a.z) * tz; return voor > 2 && voor < 80 && Math.abs((e.x - a.x) * tz - (e.z - a.z) * tx) < 6 + voor * 0.6; })) { leeg++; waar.push(bij(a.x, a.z)); } } expect(leeg / som, `${id}: ${waar.join(' | ')}`).toBeLessThan(0.08); }
  });
  it('kijken op en zwaaien als de drone langskomt', () => { const { v, l } = buiten('goud', 5), staat = l.filter(m => m.klip === KLIP.kijk && m.trap < 0); let groet = 0; for (const m of staat.slice(0, 12)) for (let t = 0; t < 4; t += 0.1) { v.stap(100 + t, { x: m.x + 3, y: m.h + 3, z: m.z + 2 }); if (m.mix > 0.5 && (m.klip2 === KLIP.zwaai || m.klip2 === KLIP.juich)) groet++; } expect(groet).toBeGreaterThan(20); });
});
