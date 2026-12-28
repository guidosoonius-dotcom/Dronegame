import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BANEN } from '../src/route';
import { nieuweActies } from '../src/invoer/acties';
import { nieuweToestand, stap, zetNeer } from '../src/sim/vlucht';
import { rondeLijn, wijs } from '../src/spel/gids';
import { hangLichtjes } from '../src/spel/lichtjes';
import { gouda } from './hulp';

const p = new Vector3(), q = new Vector3(), weg = new Vector3();

describe.each(BANEN)('de gids op $naam', baan => {
  const lichtjes = hangLichtjes(gouda, baan), gids = () => rondeLijn(lichtjes, baan), { start } = baan;
  it('is een gesloten ronde die nergens te krap langs een gevel loopt', () => {
    const g = gids(); expect(g.op(0, p).distanceTo(start.pos)).toBeLessThan(0.01); expect(g.op(g.lengte, p).distanceTo(start.pos)).toBeLessThan(0.01);
    for (let s = 0; s < g.lengte; s += 0.5) expect(gouda.afstand(g.op(s, p), weg), `op ${s} m`).toBeGreaterThan(baan.strak ? 0.6 : 1); // de drone is een halve meter breed
  });
  it('is overal te vliegen: nooit steiler dan het toestel aankan', () => {
    const g = gids(); for (let s = 0; s < g.lengte; s += 4) { g.op(s, p); g.op(s + 4, q); expect(Math.abs(q.y - p.y) / Math.hypot(q.x - p.x, q.z - p.z), `op ${s} m`).toBeLessThan(0.62); }
  });
  it('gaat door elk lichtje', () => { const g = gids(); for (const l of lichtjes) { let d = 9; for (let s = 0; s < g.lengte; s += 0.5) d = Math.min(d, g.op(s, p).distanceTo(l)); expect(d).toBeLessThan(0.6); } });
  it('noemt alle plekken op volgorde, met een kloppende afstand', () => {
    const g = gids(); const namen = baan.haltes.map(h => h.naam); expect(g.haltes.map(h => h.naam)).toEqual(namen); expect(g.volgende!.naam).toBe(namen[0]); expect(namen.at(-1)).toBe('Je piloot');
    g.s = g.haltes[2].s - 30; expect(g.volgende).toEqual({ naam: namen[2], ver: 30 }); g.s = g.lengte - 1; expect(g.volgende!.naam).toBe(namen[0]);
  });
  it('raakt je niet kwijt en springt niet naar een ander stuk van de route', () => {
    const g = gids(), scheef = (a: number, b: number) => Math.abs(((a - b + g.lengte * 1.5) % g.lengte) - g.lengte / 2); // rond: 0 en het eind zijn dezelfde plek
    for (let s = 0; s < g.lengte * 2; s += 0.7) { g.volg(g.op(s, p).add(q.set(Math.sin(s) * 3, 1, Math.cos(s) * 3))); expect(scheef(g.s, s % g.lengte), `op ${s} m`).toBeLessThan(9); }
  });
  it('haakt weer aan als je een heel eind verderop de route kruist', () => { const g = gids(); g.s = 40; const doel = g.haltes[3].s; g.volg(g.op(doel, p)); expect(Math.abs(g.s - doel)).toBeLessThan(6); expect(g.naast).toBeLessThan(4); });
  it('wie het spoor volgt vliegt de hele ronde zonder crash', () => {
    const g = gids(), t = nieuweToestand(), a = nieuweActies(28); zetNeer(t, start.pos, start.yaw); let af = 0, was = 0, tijd = 0;
    while (af < g.lengte && tijd < baan.accu + 15) {
      g.volg(t.pos); af += ((g.s - was + g.lengte * 1.5) % g.lengte) - g.lengte / 2; was = g.s; g.op(g.s + (baan.strak ? 6 : 9), p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
      a.bocht = Math.max(-1, Math.min(1, -d * 2)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.5)); a.gas = baan.gas && Math.abs(d) < 0.2 ? 1 : 0; a.rem = baan.strak ? Math.min(1, Math.max(0, Math.abs(d) - 0.4) * 1.8) : 0; for (let i = 0; i < 4; i++) { expect(stap(t, a, gouda, 1 / 120), `na ${tijd.toFixed(1)} s bij ${t.pos.toArray().map(Math.round)}`).toBeFalsy(); tijd += 1 / 120; }
    }
    expect(af).toBeGreaterThanOrEqual(g.lengte); expect(tijd).toBeLessThan(baan.accu); // voor je accu leeg is terug bij je piloot
  });
});

describe('de pijl aan de rand', () => {
  it('blijft weg zolang je de goede kant op vliegt', () => { expect(wijs(new Vector3(4, 1, -20), 2, false)).toBeNull(); });
  it('wijst naar de kant waar de route ligt', () => {
    expect(wijs(new Vector3(30, 0, -5), 3, false)!.hoek).toBeCloseTo(0); expect(Math.abs(wijs(new Vector3(-30, 0, -5), 3, false)!.hoek)).toBeCloseTo(Math.PI);
    expect(wijs(new Vector3(-2, 1, 25), 3, false)!.hoek).toBeCloseTo(Math.PI); // achter je: draai de kortste kant om
    expect(wijs(new Vector3(1, -20, -12), 3, false)!.hoek).toBeLessThan(-1.2); // onder je
  });
  it('knippert niet op de grens', () => { const rand = new Vector3(Math.tan(0.65) * 20, 0, -20); expect(wijs(rand, 2, false)).toBeNull(); expect(wijs(rand, 2, true)).not.toBeNull(); });
});
