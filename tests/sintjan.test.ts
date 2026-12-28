// De Sint-Janskerk van binnen: past de drone erdoor, zit alles dicht, staat er niemand in een zuil, en merkt wie er buiten langs vliegt er niets van?
import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { BANEN } from '../src/route';
import { rondeLijn } from '../src/spel/gids';
import { hangLichtjes } from '../src/spel/lichtjes';
import { KERKGANGERS } from '../src/stad/kerkgangers';
import { DWARS, kaart, klinkt, KRONEN, LIJN, POORT, SMAL, STRAATBOOG, terug, TOREN, waar, ZUILEN } from '../src/stad/sintjan';
import { tempo } from '../src/stad/tempo';
import { gouda, lees } from './hulp';
import { toeval } from './toeval';

const route = BANEN.find(b => b.id === 'sintjan')!, uit = new Vector3(), punt = (u: number, v: number, h: number) => { const [x, y] = kaart(u, v); return new Vector3(x, h, -y); }, plek = (p: Vector3) => waar(p.x, -p.z, p.y);
/** De rode lijn zoals je hem vliegt, elke halve meter een punt. */
const ring = (b: (typeof BANEN)[number]) => { const g = rondeLijn(hangLichtjes(gouda, b), b); return Array.from({ length: Math.floor(g.lengte * 2) }, (_, i) => g.op(i / 2, new Vector3()).clone()); };

describe('de Sint-Jan van binnen', () => {
  it('rekent heen en terug tussen kerk en kaart', () => { for (const [u, v] of [[0, 0], [74, -12], [115, 4], [-3.7, 1]] as const) { const [a, b] = terug(...kaart(u, v)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(v, 6); } });
  it('ligt op de route tussen de zuiddeur en de toren, in één keer door', () => {
    const waarheen = ring(route).map(plek), stukken = waarheen.filter((w, i) => i === 0 || w !== waarheen[i - 1]); expect(stukken).toEqual([0, 1, 2, 0]);
    expect(waarheen.filter(w => w === 1).length / 2).toBeGreaterThan(220); // meer dan de helft van de vlucht is binnen
  });
  it('heeft overal ruimte voor een drone', () => {
    let krap = 99; for (const p of ring(route)) if (plek(p)) krap = Math.min(krap, gouda.afstand(p, uit)); expect(krap).toBeGreaterThan(0.8);
    for (const [u, v, h] of LIJN) for (const z of ZUILEN) if (h < z.h) expect(Math.hypot(u - z.u, v - z.v) - z.r, `${u}, ${v}`).toBeGreaterThan(1);
    for (const k of KRONEN) for (const p of ring(route)) { const [u, v] = terug(p.x, -p.z); if (Math.abs(p.y - k.y - 0.4) < 1.2) expect(Math.hypot(u - k.u, v - k.v) - k.r, `kroon ${k.u}`).toBeGreaterThan(0.4); }
  });
  it('is dicht: wie de deur mist, kan nergens door een muur, een raam of een gewelf', () => { // stralen alle kanten op, vanaf de hele lijn; alleen door de twee poorten mag er een naar buiten, en op de vloer houdt hij op
    const r = toeval(1722), d = new Vector3(), weg: string[] = []; let door = 0;
    for (const [u, v, h] of LIJN) { const van = punt(u, v, h); if (plek(van) !== 1) continue;
      for (let k = 0; k < 90; k++) { const z = r() * 2 - 1, a = r() * 2 * Math.PI, w = Math.sqrt(1 - z * z); d.set(w * Math.cos(a), z, w * Math.sin(a)); const ver = Math.min(gouda.kijk!(van, d, 170), z < -0.001 ? (h - 0.05) / -z : 170), eind = van.clone().addScaledVector(d, Math.max(0, ver - 0.4)); if (plek(eind)) continue;
        // waar de straal de kerk uit ging
        let s = 0; while (s < ver && plek(van.clone().addScaledVector(d, s + 0.1))) s += 0.1; const g = van.clone().addScaledVector(d, s), [gu, gv] = terug(g.x, -g.z);
        if ((Math.abs(gv - POORT.v) < POORT.b / 2 + 0.2 && gu < SMAL.wz + 0.4 || Math.abs(gv) < TOREN.v + 0.2 && gu < TOREN.u1 + 2) && g.y < 6.4) { door++; continue; } if (ver - s < 1.6) continue; // in de dikte van de muur, of in een nis
        const zij = new Vector3(d.z, 0, -d.x).normalize().multiplyScalar(0.2), op = new Vector3().crossVectors(zij, d).normalize().multiplyScalar(0.2); if ([zij, op].some(o => [1, -1].some(k => gouda.kijk!(van.clone().addScaledVector(o, k), d, s + 1.6) < s + 1.6))) continue; // een naad van een haarbreed, daar past geen drone door
        weg.push(`van ${u}, ${v} naar ${gu.toFixed(1)}, ${gv.toFixed(1)} op ${g.y.toFixed(1)}`); } }
    expect(weg).toEqual([]); expect(door).toBeLessThan(120);
  });
  it('laat andere routes met rust', () => { for (const b of BANEN) if (b !== route) for (const p of ring(b)) { expect(plek(p), b.id).toBe(0); expect(tempo!(p.x, -p.z, p.y) < 0.99 && Math.abs(p.x - 108) < 72, b.id).toBe(false); } });
  it('laat de straat naar het Lazaruspoortje vrij: je loopt en vliegt onder de steunbeer door', () => {
    const { u, v, pijler, voet } = STRAATBOOG, midden = (v + pijler) / 2; for (const h of [0.4, 1, 1.8, 2.6, voet]) for (const dv of [-0.6, 0, 0.6]) { const p = punt(u, midden + dv, h); expect(gouda.afstand(p, uit), `${h} ${dv}`).toBeGreaterThan(0.27); expect(gouda.kijk(punt(u - 2.5, midden + dv, h), punt(u + 2.5, midden + dv, h).sub(punt(u - 2.5, midden + dv, h)).normalize(), 5)).toBe(5); }
    expect(gouda.kijk(punt(u - 2, pijler + 0.4, 2), punt(u + 2, pijler + 0.4, 2).sub(punt(u - 2, pijler + 0.4, 2)).normalize(), 4)).toBeLessThan(2); // de pijler zelf staat er wel
    const L = ring(BANEN.find(b => b.id === 'stegen')!), door = L.filter(p => { const [a, b] = terug(p.x, -p.z); return Math.abs(a - u) < 0.6 && b > v && b < pijler; }); expect(door.length).toBeGreaterThan(1);
  });
  it('klinkt binnen vol en buiten alleen vlak voor de deur', () => {
    const [x, y] = kaart(10, 0), [a, b] = kaart(110, 9), [c, d] = kaart(POORT.buiten - 4, POORT.v), [e, f] = kaart(-60, 0), orgel = klinkt(x, y, 5)!, koor = klinkt(a, b, 5)!, deur = klinkt(c, d, 2)!;
    expect(orgel.galm).toBe(1); expect(orgel.orgel).toBeGreaterThan(0.9); expect(koor.orgel).toBeLessThan(0.55); expect(koor.galm).toBe(1); expect(deur.galm).toBe(0); expect(deur.orgel).toBeGreaterThan(0.05); expect(deur.orgel).toBeLessThan(0.3); expect(klinkt(e, f, 2)).toBeNull();
  });
  it('heeft bezoekers die nergens in een zuil of in de vlieglijn staan', () => {
    const laag = ring(route).filter(p => plek(p) && p.y < 3.4); expect(KERKGANGERS.length).toBeGreaterThan(60);
    for (const e of KERKGANGERS) { const [u, v] = terug(e.a, e.b); expect(waar(e.a, e.b, (e.h ?? 0) + 1), `${u.toFixed(1)}, ${v.toFixed(1)}`).toBeGreaterThan(0); for (const z of ZUILEN) expect(Math.hypot(u - z.u, v - z.v), `${u.toFixed(1)}, ${v.toFixed(1)}`).toBeGreaterThan(z.r + 0.15); if ((e.h ?? 0) < 1) for (const p of laag) expect(Math.hypot(p.x - e.a, p.z + e.b), `${u.toFixed(1)}, ${v.toFixed(1)}`).toBeGreaterThan(1.2); }
    expect(DWARS.u1 - DWARS.u0).toBeGreaterThan(8);
  });
  it('heeft voor beide seizoenen gebakken licht van dezelfde maat', () => { const g = lees('../../beeld/later/kerk-goud.txt'), w = lees('../../beeld/later/kerk-winter.txt'); expect(g.byteLength).toBeGreaterThan(100_000); expect(w.byteLength).toBe(g.byteLength); });
});
