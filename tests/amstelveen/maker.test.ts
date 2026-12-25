import { spawnSync } from 'node:child_process';
import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { tempo } from '../../src/amstelveen/sim/botsing';
import { ballonBots, bouwBallon, MAAT } from '../../src/amstelveen/stad/ballon';
import { DOET, GEZICHT, PLEKKEN, rondje, type Maker } from '../../src/amstelveen/stad/maker';
import { ATRIUM, verdieping, waar } from '../../src/amstelveen/stad/ruimte';
import { WIE, type Volk } from '../../src/amstelveen/stad/volk';
import { Pakket } from '../../src/beeld/vormen';
import type { MensKop } from '../../src/beeld/volk';
import { BANEN } from '../../src/route';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { MAKERS, VONDSTEN } from '../../src/spel/vondsten';
import { Bouwer } from '../../src/stad/bouwer';
import { BIJ } from '../../src/stad/mens';
import { tuning } from '../../src/tuning';
import { amstelveen as om, lees, stad } from './hulp';

const { maker, volk } = stad.levend as { maker: Maker; volk: Volk }, G = Math.PI / 180, uit = new Vector3(), ruimte = (p: Vector3) => om.afstand(p, uit);
const lijnen = new Map(BANEN.map(b => { const g = rondeLijn(hangLichtjes(om, b), b); return [b.id as string, { g, p: Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3())) }]; }));

describe('de maker van het spel', () => {
  it('duikt op elke route precies één keer op, elke keer ergens anders', () => {
    expect(MAKERS.map(m => m.id).sort()).toEqual(BANEN.map(b => `maker-${b.id}`).sort()); expect(Object.keys(PLEKKEN).sort()).toEqual(BANEN.map(b => b.id as string).sort()); expect(volk.mensen.filter(m => m.wie === WIE.maker).length).toBe(BANEN.length);
    for (const [i, a] of MAKERS.entries()) { expect(VONDSTEN.some(v => v.id === a.id)).toBe(false); for (const b of [...MAKERS.slice(i + 1), ...VONDSTEN]) expect(Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]), `${a.id} en ${b.id}`).toBeGreaterThan(3); }
  });

  it('komt lang genoeg in beeld als je de route vliegt, met vrij zicht, en je botst er niet tegenaan', () => {
    const cam = new PerspectiveCamera((2 * Math.atan(Math.tan((tuning.camera.hoek * G) / 2) / (852 / 393))) / G, 852 / 393, 0.1, 1500), p = new Vector3(), q = new Vector3(), zij = new Vector3();
    for (const v of MAKERS) { const { g } = lijnen.get(v.id.slice(6))!; for (const [opzij, hoger, begin] of [[0, 0, 0], [1.5, 0.6, 9], [-1.5, -0.6, 19]]) {
      let tijd = begin, lang = 0, langst = 0, dichtst = 1e3; maker.stap(tijd, null);
      for (let s = 0; s < g.lengte; s += 0.5) {
        g.op(s, p); g.op(s + 1.5, q); const yaw = Math.atan2(p.x - q.x, p.z - q.z), neus = Math.max(-0.35, Math.min(0.35, Math.atan2(q.y - p.y, Math.hypot(q.x - p.x, q.z - p.z)) * 0.6)), dt = 0.5 / (tuning.vlucht.kruis * tempo(p.x, -p.z, p.y)); p.addScaledVector(zij.set(Math.cos(yaw), 0, -Math.sin(yaw)), opzij); p.y += hoger; for (let k = 0; k < 3; k++) maker.stap((tijd += dt / 3), p);
        cam.position.copy(p); cam.rotation.set(neus, yaw, 0, 'YXZ'); cam.updateMatrixWorld(); const d = q.set(...v.pos).distanceTo(p); dichtst = Math.min(dichtst, d); const op = q.clone().project(cam), ziet = d < v.straal && op.z < 1 && Math.abs(op.x) < 0.8 && Math.abs(op.y) < 0.86 && om.kijk(p, q.sub(p).divideScalar(d), d) > d - 2.5; lang = ziet ? lang + 0.5 : 0; langst = Math.max(langst, lang); // net als `speur` in main.ts
      }
      expect(langst, `${v.id}: meters in beeld`).toBeGreaterThan(10); expect(dichtst, `${v.id}: te dichtbij`).toBeGreaterThan(3); expect(dichtst, `${v.id}: te ver weg`).toBeLessThan(11);
    } }
  });

  it('staat nergens in een muur, en niet op andermans route', () => {
    maker.stap(1, null); for (const [k, m] of Object.entries(maker.mens)) { const [x, h, z] = GEZICHT[k as keyof typeof GEZICHT]; if (k !== 'garage') expect(ruimte(uit.clone().set(x, h, z)), k).toBeGreaterThan(0.25); for (const [id, l] of lijnen) for (const q of l.p) { const boven = q.y - m.h; if (boven > -1 && boven < 2.6) expect(Math.hypot(q.x - m.x, q.z - m.z), `${k} op ${id}`).toBeGreaterThan(2.6); } }
  });

  it('kijkt je na, zwaait als je langskomt, en krijgt in de winter een kerstmuts op', () => {
    const { laan, garage, tuinen } = maker.mens; let zwaait = 0; for (let t = 100; t < 112; t += 0.05) { maker.stap(t, { x: laan.x - 5, y: 3, z: laan.z + 6 }); zwaait = Math.max(zwaait, laan.mix); } expect(zwaait).toBeGreaterThan(0.95); expect(Math.cos(laan.w - Math.atan2(-5, 6))).toBeGreaterThan(0.99); expect(laan.klip).toBe(DOET.zender);
    const voor = tuinen.x; for (let t = 200; t < 210; t += 0.05) maker.stap(t, null); expect(tuinen.x).not.toBe(voor); expect(Math.hypot(tuinen.x - PLEKKEN.tuinen.x, tuinen.z + PLEKKEN.tuinen.y)).toBeLessThan(0.7); expect(garage.mix).toBe(0);
    maker.sfeer(true); expect(Object.values(maker.mens).map(m => m.bij)).toEqual([BIJ.trekkermuts, BIJ.zendermuts, BIJ.muts, BIJ.muts, BIJ.krantmuts, BIJ.muts]); maker.sfeer(false); expect(maker.mens.vinnen.bij).toBe(BIJ.trekker); expect(garage.bij).toBe(BIJ.niets);
  });
});

describe('de glazen lift', () => {
  it('doet uit zichzelf drie verdiepingen aan, zonder te springen', () => { const hoogtes = new Set<string>(); let voor = rondje(0); for (let t = 0; t < 60; t += 0.05) { const h = rondje(t); expect(h).toBeGreaterThan(-1e-6); expect(h).toBeLessThan(verdieping(1) + 1e-6); expect(Math.abs(h - voor)).toBeLessThan(0.14); if (h === voor) hoogtes.add(h.toFixed(2)); voor = h; } expect(hoogtes).toEqual(new Set([0, verdieping(0), verdieping(1)].map(h => h.toFixed(2)))); });
  it('gaat met je mee zodra je in het atrium bent, en blijft in zijn koker', () => {
    const { lift } = ATRIUM, op = (h: number, van: number) => { for (let t = van; t < van + 9; t += 0.04) { maker.stap(t, { x: lift.x, y: h, z: -lift.y - 9 }); expect(maker.kooi).toBeGreaterThanOrEqual(0); expect(maker.kooi).toBeLessThanOrEqual(verdieping(1)); expect(maker.mens.garage.h).toBeCloseTo(maker.kooi + PLEKKEN.garage.h, 6); } return maker.kooi; };
    expect(waar(lift.x, lift.y + 9, 2)).toBe(2); expect(op(5, 300)).toBeCloseTo(3.35, 1); expect(op(30, 310)).toBeCloseTo(verdieping(1), 1); expect(op(1, 320)).toBeCloseTo(0, 1); expect(verdieping(1) + 2.6).toBeLessThan(lift.hoog); // het dak van de kooi blijft onder dat van de koker
  });
});

describe('de luchtballon', () => {
  it('stijgt als je aankomt en zakt daarna weer, ruim naast elke route', () => {
    let langs = 0; const { ballon } = maker, p = PLEKKEN.snelweg, bij = { x: p.x - 20, y: 14, z: -p.y }; for (let t = 400; t < 412; t += 0.05) maker.stap(t, bij); expect(ballon.h - p.h).toBeGreaterThan(1.7); expect(ballon.h - p.h).toBeLessThanOrEqual(1.8); expect(GEZICHT.snelweg[1]).toBeCloseTo(ballon.h + 1.66, 6); for (let t = 412; t < 440; t += 0.05) maker.stap(t, null); expect(ballon.h - p.h).toBeLessThan(0.05);
    for (const [id, l] of lijnen) for (const q of l.p) if (q.y > p.h - 2 && q.y < p.h + MAAT.top + 4 && Math.hypot(q.x - p.x, -q.z - p.y) < MAAT.rond + 8) { expect(ruimte(q), `${id} langs de ballon`).toBeGreaterThan(3); langs++; } expect(langs).toBeGreaterThan(20);
  });
  it('is dicht: je vliegt er niet doorheen, en hij blijft licht genoeg voor een telefoon', () => { const b = new Bouwer(); ballonBots(b, 1.8); const v = b.bouw().attributes.position, hoog = Array.from({ length: v.count }, (_, i) => v.getY(i)); expect(Math.min(...hoog)).toBeLessThan(0.05); expect(Math.max(...hoog)).toBeGreaterThan(MAAT.top + 1.7); expect(v.count / 3).toBeLessThan(600); const g = bouwBallon(); expect((g.index?.count ?? g.attributes.position.count) / 3).toBeLessThan(5000); });
});

it('de maker zit in het pak met mensen, met de eigen bewegingen achteraan', () => {
  const { klips, wie, los } = new Pakket<MensKop>(lees('mensen.txt', 'amstelveen/beeld/data')).kop; for (const [naam, nr] of Object.entries(DOET)) expect(klips[nr].naam).toBe(naam); expect(klips.length).toBe(14 + Object.keys(DOET).length); expect(wie[WIE.maker].naam).toBe('maker');
  const van = (los ?? []).filter(d => d.wie === WIE.maker).map(d => d.naam); for (const n of ['trekker', 'trekkermuts', 'zender', 'zendermuts', 'krant', 'krantmuts', 'muts']) expect(van, n).toContain(n);
});

it('het slot met het echte gezicht hoort bij dit pak: wie het pak opnieuw maakt, maakt ook het slot opnieuw', () => { const r = spawnSync(process.execPath, ['tools/amstelveen/gezicht.mjs', 'klopt'], { encoding: 'utf8' }); expect(r.stderr).toBe(''); expect(r.status).toBe(0); });
