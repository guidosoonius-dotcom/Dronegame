import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { MensKop } from '../../src/beeld/volk';
import { Pakket } from '../../src/beeld/vormen';
import { AUTOPALEN, BANEN as WEGEN, KRUISEN, licht, ROOSTER, TRAM, tramOp } from '../../src/delft/stad/kruisen';
import { dek } from '../../src/delft/stad/brug';
import { SPUL } from '../../src/delft/stad/spullen';
import { RAND, Verkeer } from '../../src/delft/stad/verkeer';
import { BANEN } from '../../src/route';
import { maakOmgeving } from '../../src/sim/botsing';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { loop, rijd, zetStijl, type Stijl } from '../../src/stad/aankleding';
import { rijdRit } from '../../src/stad/leven';
import { BIJ, KLIP, type Mens } from '../../src/stad/mens';
import { HALF, op } from '../../src/stad/rijden';
import { Volk, WIE } from '../../src/stad/volk';
import { delft as om, lees, stad } from './hulp';

const uit = new Vector3(), p = new Vector3(), STIJLEN: Stijl[] = ['goud', 'pijpaarde'], winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde'), vrij = (x: number, h: number, z: number, o = om) => o.afstand(p.set(x, h, z), uit), naam = (o: object, i?: number) => Object.entries(o).find(([, v]) => v === i)?.[0] ?? '-';
const lijnen = BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return { id: b.id as string, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }; }), spoor = WEGEN[2], tramBij = (nr: number, t: number, m = 0): [number, number] => { const { s } = tramOp(nr, t); return [op(spoor, spoor.x, s + m), op(spoor, spoor.z, s + m)]; }, LANG = (TRAM.delen * TRAM.deel) / 2;

describe('de verkeerslichten', () => {
  it('gaan van groen via oranje naar rood, en komen altijd weer op groen', () => { KRUISEN.forEach((k, i) => { if (k.voorrang) return; const beurt = new Set<number>(); let voor = licht(i, 0).kleur; for (let t = 0.1; t < ROOSTER.duur; t += 0.1) { const { kleur, rest } = licht(i, t); beurt.add(kleur); expect(rest).toBeGreaterThan(0); if (kleur !== voor) expect(kleur, `kruispunt ${i} op ${t.toFixed(1)} s`).toBe(voor === 2 ? 1 : voor === 1 ? 0 : 2); voor = kleur; } expect(beurt.size).toBe(3); }); });
  it('staan op rood zolang er een tram over het kruispunt rijdt', () => { let over = 0; KRUISEN.forEach((k, i) => { for (const [x, y] of k.spoor) for (let t = 0; t < ROOSTER.duur; t += 0.5) for (let nr = 0; nr < TRAM.aantal; nr++) for (let m = -LANG; m <= LANG; m += 2) { const [a, b] = tramBij(nr, t, m); if (Math.hypot(a - x, b + y) > 1.6) continue; over++; expect(licht(i, t).kleur, `tram ${nr} op kruispunt ${i} na ${t} s`).toBe(0); } }); expect(over).toBeGreaterThan(200); });
  it('staan naast de rijbaan', () => { for (const q of AUTOPALEN) { if (Math.max(Math.abs(q.x), Math.abs(q.y)) > RAND) continue; let d = 99; for (const b of WEGEN) for (let i = 0; i < b.n; i++) d = Math.min(d, Math.hypot(b.x[i] - q.x, b.z[i] + q.y)); expect(d).toBeGreaterThan(1.7); } });
});

describe('het verkeer', () => {
  it('rijdt vloeiend, houdt afstand, komt nergens door een muur, stopt voor rood en laat de tram voor', () => {
    const v = new Verkeer([]), W = v.wagens, IN = RAND - 20; expect(W.length).toBeGreaterThan(30); let was = W.map(w => ({ x: w.x, z: w.z })), gestopt = 0; const dicht = new Map<number, number>();
    for (let t = 0.1; t < 240; t += 0.1) { v.stap(t); const nu = v.lichtklok, trams = Array.from({ length: TRAM.aantal }, (_, nr) => tramBij(nr, nu)), kwart = Math.round(t * 10) % 3 === 0;
      W.forEach((w, i) => { const a = was[i], binnen = Math.max(Math.abs(w.x), Math.abs(w.z), Math.abs(a.x), Math.abs(a.z)) < IN; was[i] = { x: w.x, z: w.z }; if (!binnen) return; expect(Math.hypot(w.x - a.x, w.z - a.z)).toBeLessThan(0.1 * w.vaart * 1.35 + 0.15); if (w.vaart < 0.2) gestopt++; if (!kwart) return;
        expect(vrij(w.x, w.h + 1.1, w.z), `muur bij ${w.x.toFixed(0)}, ${(-w.z).toFixed(0)}`).toBeGreaterThan(0.6); for (let j = 0; j < i; j++) { const o = W[j]; if (Math.max(Math.abs(o.x), Math.abs(o.z)) > IN || Math.cos(w.w - o.w) < 0.7) continue; const dx = o.x - w.x, dz = o.z - w.z, langs = Math.abs(dx * Math.sin(w.w) + dz * Math.cos(w.w)), dwars = Math.abs(dx * Math.cos(w.w) - dz * Math.sin(w.w)); if (dwars < 1.5) expect(langs, `${w.x.toFixed(0)}, ${(-w.z).toFixed(0)}`).toBeGreaterThan(HALF[w.soort] + HALF[o.soort] - 0.2); }
        trams.forEach(([x, z], nr) => { if (Math.hypot(w.x - x, w.z - z) > LANG + 4) return; for (let m = -LANG; m <= LANG; m += 1) { const [q, r] = tramBij(nr, nu, m), d = Math.hypot(w.x - q, w.z - r); dicht.set(nr, Math.min(dicht.get(nr) ?? 99, d)); expect(d, `tram bij ${w.x.toFixed(0)}, ${(-w.z).toFixed(0)}`).toBeGreaterThan(2.4); } }); }); }
    expect(gestopt).toBeGreaterThan(50); expect(dicht.size).toBeGreaterThan(0);
  }, 60_000);
  it('rijdt ook als tram vloeiend, stopt bij de haltes en raakt niets', () => {
    for (let nr = 0; nr < TRAM.aantal; nr++) { let [a, b] = tramBij(nr, 0), stil = 0; for (let t = 0.1; t < ROOSTER.duur; t += 0.1) { const [x, z] = tramBij(nr, t), d = Math.hypot(x - a, z - b); expect(d).toBeLessThan(1.2); if (d < 0.003) stil++; [a, b] = [x, z]; if (Math.round(t * 10) % 10 === 0 && Math.max(Math.abs(x), Math.abs(z)) < RAND) { const v = dek(x, -z) ?? 0; for (const h of [1.9, 2.8]) expect(vrij(x, v + h, z), `${x.toFixed(0)}, ${(-z).toFixed(0)}`).toBeGreaterThan(1.4); } } expect(stil / 10).toBeGreaterThan(50); }
    for (let t = 0; t < ROOSTER.duur; t += 5) for (let i = 0; i < TRAM.aantal; i++) for (let j = 0; j < i; j++) { const [a, b] = tramBij(i, t), [x, z] = tramBij(j, t); expect(Math.hypot(a - x, b - z)).toBeGreaterThan(3); }
  });
});

describe('de mensen', () => {
  const pak = new Pakket<MensKop>(lees('mensen.txt', 'beeld/later')), { wie, klips, los = [] } = pak.kop, heet = (m: Mens) => `${naam(WIE, m.wie)} ${naam(KLIP, m.klip)} bij ${m.x.toFixed(1)}, ${(-m.z).toFixed(1)}`, zet = (stijl: Stijl, t: number) => { for (const g of stad.groepen) { zetStijl(g, stijl); if (g.loopt) loop(g, t); else if (g.rond) rijd(g, t); if (g.rit) rijdRit(g, t); } };
  /** Iedereen die in deze stijl buiten is, een tijdje nadat de stad begon te leven. */
  const buiten = (stijl: Stijl, t = 20) => { zet(stijl, t); const v = new Volk(stad.groepen, wie, stijl); v.stap(t, null); return { v, l: v.mensen.filter(m => !m.weg) }; };
  it('zijn er genoeg, van allerlei soort, en hebben alles in hun handen wat ze horen te hebben', () => { const er = new Set(los.map(d => `${d.naam} ${wie[d.wie].naam}`)); for (const stijl of STIJLEN) { const { l } = buiten(stijl); expect(l.length).toBeGreaterThan(600); expect(new Set(l.map(m => m.wie)).size).toBeGreaterThan(10); for (const m of l) if (m.bij !== undefined) expect(er.has(`${naam(BIJ, m.bij)} ${naam(WIE, m.wie)}`), `${naam(BIJ, m.bij)} ${heet(m)}`).toBe(true); } });
  it('staan nergens in een muur of in elkaar, en alleen in een wachthokje om op de tram te wachten', () => {
    const plekken = new Int16Array(lees('plekken.txt')), hokjes = Array.from({ length: plekken.length / 5 }, (_, i) => Array.from(plekken.slice(i * 5, i * 5 + 5))).filter(q => q[0] === SPUL.abri).map(q => [q[1] / 40, q[2] / 40]), wacht = (m: Mens) => hokjes.some(([x, y]) => Math.hypot(m.x - x, m.z + y) < 1.5); expect(hokjes.length).toBeGreaterThan(3);
    const mis: string[] = []; for (const stijl of STIJLEN) for (const t of [20, 61]) { const { l } = buiten(stijl, t); for (const m of l) if (m.klip !== KLIP.zeem && Math.max(Math.abs(m.x), Math.abs(m.z)) < 440 && !wacht(m) && vrij(m.x, m.h + 1, m.z, stijl === 'goud' ? om : winter) < 0.18) mis.push(`muur: ${heet(m)}`);
      const rij = l.filter(m => m.klip !== KLIP.slee && m.bij !== BIJ.zitje && m.trap < 0).sort((a, b) => a.x - b.x); for (let i = 0; i < rij.length; i++) for (let j = i + 1; j < rij.length && rij[j].x - rij[i].x < 0.4; j++) if (Math.hypot(rij[i].x - rij[j].x, rij[i].z - rij[j].z) < 0.4 && Math.abs(rij[i].h - rij[j].h) < 1 && klips[rij[i].klip].gang === 0 && klips[rij[j].klip].gang === 0) mis.push(`samen: ${heet(rij[i])} en ${heet(rij[j])}`); } expect(mis).toEqual([]);
  });
  it('lopen hun hele pad zonder een muur, kraam of paal te raken', () => {
    for (const stijl of STIJLEN) { const mis = new Set<string>(), o = stijl === 'goud' ? om : winter; for (const g of stad.groepen) { if (!g.loopt || !g.volk || (g.stijl && g.stijl !== stijl)) continue; zetStijl(g, stijl); for (let t = 0; t < 160; t += 0.8) { loop(g, t); for (let i = 0; i < (g.telt ?? g.plek.length / 4); i++) { const x = g.plek[i * 4], z = g.plek[i * 4 + 2]; if (g.loopt[i * 7 + 4] < 3 || Math.max(Math.abs(x), Math.abs(z)) > 440) continue; if (vrij(x, 1, z, o) < 0.18) mis.add(`pad van ${g.loopt[i * 7].toFixed(1)}, ${(-g.loopt[i * 7 + 1]).toFixed(1)}: bij ${x.toFixed(1)}, ${(-z).toFixed(1)}`); } } } expect([...mis], stijl).toEqual([]); }
  }, 30_000);
  it('lopen vloeiend, en komen op hoofdhoogte niet door de vlieglijn', () => {
    const net = new Map<string, Vector3[]>(), vak = (x: number, z: number) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`; for (const l of lijnen) for (const q of l.p) { const k = vak(q.x, q.z); net.set(k, [...(net.get(k) ?? []), q]); }
    for (const stijl of STIJLEN) { const { v, l } = buiten(stijl, 5), mis = new Set<string>(), loopt = l.filter(m => m.trap < 0 && klips[m.klip].gang > 0 && m.klip !== KLIP.schaats); expect(loopt.length).toBeGreaterThan(120); let voor = loopt.map(m => [m.x, m.z]);
      for (let k = 1; k < 500; k++) { const t = 5 + k * 0.1; zet(stijl, t); v.stap(t, null); loopt.forEach((m, i) => { expect(Math.hypot(m.x - voor[i][0], m.z - voor[i][1]), heet(m)).toBeLessThan(m.klip === KLIP.ren ? 0.55 : 0.3); }); voor = loopt.map(m => [m.x, m.z]); if (k % 5) continue;
        for (const m of l) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const r of net.get(vak(m.x + i * 4, m.z + j * 4)) ?? []) if (r.y > m.h - 0.3 && r.y < m.h + 2 && Math.hypot(r.x - m.x, r.z - m.z) < 1) mis.add(heet(m)); } expect([...mis], stijl).toEqual([]); }
  }, 30_000);
  it('zijn overal te zien waar je laag vliegt, samen met het verkeer', () => {
    const { l } = buiten('goud', 12), v = new Verkeer([]); v.stap(12); const wie = [...l, ...v.wagens]; for (const { id, p: q } of lijnen) { let leeg = 0, som = 0; for (let i = 0; i < q.length - 10; i += 20) { const a = q[i], b = q[i + 8], n = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / n, tz = (b.z - a.z) / n; if (a.y > 9) continue; som++; if (!wie.some(e => { const voor = (e.x - a.x) * tx + (e.z - a.z) * tz; return voor > 2 && voor < 80 && Math.abs((e.x - a.x) * tz - (e.z - a.z) * tx) < 6 + voor * 0.6; })) leeg++; } expect(leeg / som, id).toBeLessThan(0.08); }
  });
  it('kijken op en zwaaien als de drone langskomt', () => { const { v, l } = buiten('goud', 5), staat = l.filter(m => m.klip === KLIP.kijk && m.trap < 0); let groet = 0; for (const m of staat.slice(0, 12)) for (let t = 0; t < 4; t += 0.1) { v.stap(100 + t, { x: m.x + 3, y: m.h + 3, z: m.z + 2 }); if (m.mix > 0.5 && (m.klip2 === KLIP.zwaai || m.klip2 === KLIP.juich)) groet++; } expect(groet).toBeGreaterThan(20); });
});
