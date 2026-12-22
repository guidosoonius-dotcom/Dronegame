import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { hangLichtjes } from '../src/spel/lichtjes';
import { maakOmgeving } from '../src/sim/botsing';
import { BANEN } from '../src/route';
import { Dieren, DIER } from '../src/stad/dieren';
import { KERSTBOOM, KLANTEN, opMarkt } from '../src/stad/markt';
import { Kist } from '../src/stad/modellen';
import { DING, leesDingen } from '../src/stad/straat';
import { gouda, lees, stad } from './hulp';

const route = BANEN[0].lijn, dingen = leesDingen(new Int16Array(lees('dingen.txt'))), kist = new Kist(lees('modellen.txt')), nieuw = () => new Dieren(kist, dingen, stad.groepen.filter(g => g.loopt));
const winter = maakOmgeving(stad.bots, stad.botsStijl, () => 'pijpaarde'), weg = { x: 0, y: 400, z: 0 }, uit = new Vector3();
const plek = (g: { plek: Float32Array }, i: number) => new Vector3(g.plek[i * 4], g.plek[i * 4 + 1], g.plek[i * 4 + 2]);

describe('duiven en meeuwen', () => {
  const vogels = dingen.filter(d => d.soort === DING.duif || d.soort === DING.meeuw);
  it('blijven zitten als er niemand is, en vliegen op als je laag overkomt', () => {
    const d = nieuw(), [zit, , vlucht] = d.groepen; expect(d.stap(10, weg)).toBe(0); expect(zit.plek[0]).toBeCloseTo(vogels[0].x); expect(vlucht.plek[0]).toBeGreaterThan(9e4);
    const wie = { x: vogels[0].x + 3, y: 5, z: -vogels[0].y }; expect(d.stap(10.02, wie)).toBeGreaterThan(3); d.stap(12, wie); expect(zit.plek[0]).toBeGreaterThan(9e4); expect(vlucht.plek[1]).toBeGreaterThan(2);
    for (let t = 12; t < 22; t += 0.1) d.stap(t, weg); expect(zit.plek[0]).toBeCloseTo(vogels[0].x); // en dan zitten ze weer
  });
  it('vliegen nergens doorheen', () => {
    let krapst = 99; for (const [i, v] of vogels.entries()) {
      const d = nieuw(); d.stap(5, weg); d.stap(5.1, { x: v.x + 4, y: v.h + 2, z: -v.y + 1 }); for (let t = 6.4; t < 11.4; t += 0.35) { d.stap(t, weg); const p = plek(d.groepen[2], i); if (p.x < 9e4) krapst = Math.min(krapst, gouda.afstand(p, uit), winter.afstand(p, uit)); }
    }
    expect(krapst).toBeGreaterThan(0.4);
  });
});

it('eenden schieten opzij, maar blijven bij hun eigen stuk water', () => {
  const d = nieuw(), eend = d.groepen[3], e = dingen.filter(x => x.soort === DING.eend); d.stap(1, weg); const voor = plek(eend, 0), wie = { x: voor.x + 1, y: 2.5, z: voor.z };
  for (let t = 1; t < 2.5; t += 0.05) { d.stap(t, wie); e.forEach((x, i) => { const p = plek(eend, i); expect(Math.hypot(p.x - x.x, p.z + x.y)).toBeLessThan(x.a + DIER.eendOpzij + 0.01); }); }
  expect(plek(eend, 0).x).toBeLessThan(voor.x);
});

describe('de Markt', () => {
  it('laat in beide stijlen de route vrij, met de lichtjes op dezelfde plek', () => {
    let krapst = 99; for (let i = 0; i <= 400; i++) krapst = Math.min(krapst, winter.afstand(route.getPointAt(i / 400), uit)); expect(krapst).toBeGreaterThan(1.2);
    for (const baan of BANEN) { const a = hangLichtjes(gouda, baan), b = hangLichtjes(winter, baan); expect(a.length).toBe(b.length); a.forEach((p, i) => expect(p.distanceTo(b[i])).toBeLessThan(1e-6)); }
  });
  it('zet niemand in een kraam, in een huisje of op een ander', () => {
    for (const [stijl, om] of [['goud', gouda], ['pijpaarde', winter]] as const) KLANTEN.forEach((k, i) => {
      const [x, y] = opMarkt(k[stijl][0], k[stijl][1]); expect(om.afstand(new Vector3(x, 1, -y), uit), `${stijl} ${i}`).toBeGreaterThan(0.3);
      for (const q of KLANTEN.slice(i + 1)) expect(Math.hypot(k[stijl][0] - q[stijl][0], k[stijl][1] - q[stijl][1]), `${stijl} ${i}`).toBeGreaterThan(0.55);
    });
  });
  it('is stevig: je botst tegen een kraam, en alleen in het gouden uur', () => {
    const [x, y] = opMarkt(-9, -5.6), p = new Vector3(x, 2.2, -y); expect(gouda.afstand(p, uit)).toBeLessThan(0.3); expect(winter.afstand(p, uit)).toBeGreaterThan(0.5);
  });
});

describe('de kerst', () => {
  const groep = (g: { plek: Float32Array }) => Array.from({ length: g.plek.length / 4 }, (_, i) => plek(g, i)), wit = stad.groepen.filter(g => g.stijl === 'pijpaarde' && !g.loopt);
  it('hangt alleen in pijpaarde: in het gouden uur wappert er een vlaggenlijn', () => {
    expect(wit.length).toBeGreaterThan(6); const v = dingen.find(d => d.soort === DING.vlaggen)!; expect(stad.groepen.some(g => g.stijl === 'goud' && g.plek[0] === Math.fround(v.x) && g.plek[2] === Math.fround(-v.y))).toBe(true);
  });
  it('spant lichtsnoeren ver boven de vlieghoogte, over de gracht en over de straat', () => {
    const licht = dingen.filter(d => d.soort === DING.licht); expect(licht.length).toBeGreaterThan(8);
    for (const d of licht) for (let i = 0; i <= 200; i++) { const p = route.getPointAt(i / 200); if (Math.hypot(p.x - d.x, -p.z - d.y) < d.a / 2) expect(d.h - 2.2 - p.y).toBeGreaterThan(0.8); }
  });
  it('laat niemand door de kerstboom of de slee lopen', () => {
    for (const g of stad.groepen.filter(x => x.loopt)) for (let i = 0; i < g.plek.length / 4; i++) { const p = plek(g, i); expect(Math.hypot(p.x - KERSTBOOM.x, p.z + KERSTBOOM.y)).toBeGreaterThan(5.5); }
  });
  it('zet elk boompje, elke krans en elke slinger op een getal dat klopt', () => { for (const g of wit) for (const p of groep(g)) { expect(Number.isFinite(p.x + p.y + p.z)).toBe(true); expect(p.y).toBeGreaterThan(-1.5); } });
});
