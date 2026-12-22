import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BANEN } from '../src/route';
import type { Omgeving } from '../src/sim/vlucht';
import { Straatnaam } from '../src/stad/straten';
import { gouda } from './hulp';

const { lijn: route, lengte: routeLengte } = BANEN[0], DT = 1 / 60, leeg: Omgeving = { afstand: (_, u) => { u.set(0, 1, 0); return 14; }, kijk: (_, __, m) => m };
/** Vliegt langs punten (oost, noord, hoog) met vaste vaart en geeft de namen met het moment waarop ze verschijnen. */
function vlieg(P: [number, number, number][], om: Omgeving = leeg, vaart = 12, s = new Straatnaam()) {
  const uit: { naam: string; tijd: number }[] = []; let tijd = 0; const pos = new Vector3(), vel = new Vector3();
  for (let i = 0; i + 1 < P.length; i++) { const a = new Vector3(P[i][0], P[i][2], -P[i][1]), b = new Vector3(P[i + 1][0], P[i + 1][2], -P[i + 1][1]), l = a.distanceTo(b); vel.subVectors(b, a).setLength(vaart); for (let w = 0; w < l; w += vaart * DT) { pos.lerpVectors(a, b, w / l); tijd += DT; const n = s.stap(pos, vel, om, DT); if (n) uit.push({ naam: n, tijd }); } }
  return uit;
}

describe('straatnamen', () => {
  it('noemt op route 1 de straten in de goede volgorde, elk één keer en nooit gehaast', () => {
    const n = Math.round(routeLengte / 2), P = Array.from({ length: n + 1 }, (_, i): [number, number, number] => { const p = route.getPointAt(i / n); return [p.x, -p.z, p.y]; }), u = vlieg(P, gouda); console.log('route', u.map(x => `${x.naam} ${x.tijd.toFixed(1)}`).join(', '));
    const N = u.map(x => x.naam); expect(N[0]).toBe('Zeugstraat'); expect(u[0].tijd).toBeLessThan(1); expect(N.indexOf('Lange Tiendeweg')).toBeGreaterThan(0); expect(N.indexOf('Achter de Kerk')).toBeGreaterThan(N.indexOf('Lange Tiendeweg')); expect(N.at(-1)).toBe('Markt'); expect(new Set(N).size).toBe(N.length);
    for (let i = 1; i < u.length; i++) expect(u[i].tijd - u[i - 1].tijd).toBeGreaterThanOrEqual(1.98);
  });
  it('noemt een zijstraat niet als je die alleen kruist', () => { expect(vlieg([[128, 105, 3], [167, 46, 3], [180, 24, 3]]).map(x => x.naam)).toEqual(['Zeugstraat']); });
  it('zwijgt boven de daken en noemt dezelfde straat pas na een tijd weer', () => {
    expect(vlieg([[104, 125, 24], [180, 24, 24]])).toEqual([]); const s = new Straatnaam(), heen: [number, number, number][] = [[167, 46, 3], [180, 24, 3]]; expect(vlieg(heen, leeg, 12, s).length).toBe(1); expect(vlieg(heen, leeg, 12, s)).toEqual([]);
    vlieg([[180, 24, 40], [180, 350, 40]], leeg, 12, s); expect(vlieg(heen, leeg, 12, s).length).toBe(1); s.opnieuw(); expect(vlieg(heen, leeg, 12, s).length).toBe(1);
  });
  it('noemt niets als er een huis tussen jou en de straat staat', () => {
    const tuin: [number, number, number][] = [[104, 125, 3], [122, 111, 3]]; expect(vlieg(tuin).map(x => x.naam)).toEqual(['Zeugstraat']); expect(vlieg(tuin, { ...leeg, kijk: () => 1 })).toEqual([]);
  });
});
