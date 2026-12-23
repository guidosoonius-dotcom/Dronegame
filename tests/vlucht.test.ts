import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { nieuweActies } from '../src/invoer/acties';
import { nieuweToestand, stap, vooruit, zetNeer, type Omgeving } from '../src/sim/vlucht';
import { BANEN } from '../src/route';
import { tuning } from '../src/tuning';
import { gouda, stad, toeval } from './hulp';

const { lijn: route, start } = BANEN[0], DT = 1 / tuning.ritme.hz;
const leeg: Omgeving = { afstand: (_, uit) => (uit.set(0, 1, 0), 14), kijk: (_, __, max) => max };

describe('stad', () => {
  it('is compleet uitgepakt', () => { expect(stad.panden).toBe(2335); expect(stad.driehoeken).toBeGreaterThan(125000); }); // zonder de kerk, het Stadhuis en de gevels die met de hand gebouwd zijn
  it.each(BANEN)('laat op $naam overal ruimte', b => {
    const uit = new Vector3(); let krapst = 99;
    for (let i = 0; i <= 400; i++) krapst = Math.min(krapst, gouda.afstand(b.lijn.getPointAt(i / 400), uit));
    expect(krapst).toBeGreaterThan(b.id === 'gracht' ? 1.2 : 0.5); expect(b.lengte).toBeGreaterThan(500);
  });
});

describe('vlucht', () => {
  it('doet met dezelfde invoer altijd hetzelfde', () => {
    const vlieg = () => { const t = nieuweToestand(), a = nieuweActies(20); zetNeer(t, start.pos, start.yaw); for (let i = 0; i < 1200; i++) { a.bocht = Math.sin(i / 90) * 0.4; a.hoogte = 0.25; stap(t, a, gouda, DT); } return [...t.pos.toArray(), t.yaw]; };
    expect(vlieg()).toEqual(vlieg());
  });
  it('haalt kruissnelheid, gas en rem uit het ontwerp', () => {
    const vaart = (gas: number, rem: number) => { const t = nieuweToestand(), a = nieuweActies(20); a.gas = gas; a.rem = rem; for (let i = 0; i < 480; i++) stap(t, a, leeg, DT); return t.vel.length(); };
    expect(vaart(0, 0)).toBeCloseTo(12, 1); expect(vaart(1, 0)).toBeCloseTo(20, 1); expect(vaart(0, 1)).toBeCloseTo(6, 1); expect(vaart(1, 1)).toBeCloseTo(6, 1);
  });
  it('stuurt de goede kant op', () => {
    const t = nieuweToestand(), a = nieuweActies(28); a.bocht = 1; a.hoogte = 1; for (let i = 0; i < 60; i++) stap(t, a, leeg, DT);
    expect(t.pos.x).toBeGreaterThan(0); expect(t.pos.y).toBeGreaterThan(1); expect(t.rol).toBeGreaterThan(0.3);
  });
  it('volgt kantelen binnen 60 ms voor meer dan driekwart', () => {
    const t = nieuweToestand(), a = nieuweActies(tuning.kantel.vlot); a.rol = 0.35; a.bocht = 0.64; for (let i = 0; i * DT < 0.06; i++) stap(t, a, leeg, DT);
    expect(t.rol / 0.35).toBeGreaterThan(0.75); expect(t.bocht / 0.64).toBeGreaterThan(0.75);
  });
  it('gaat op topsnelheid nooit door een muur', () => {
    const r = toeval(7), uit = new Vector3(), dir = new Vector3(); let klappen = 0;
    for (let n = 0; n < 60; n++) {
      const t = nieuweToestand(), a = nieuweActies(28); a.gas = 1;
      zetNeer(t, route.getPointAt(r() * 0.6), r() * Math.PI * 2, 20);
      for (let i = 0; i < 360; i++) {
        const oud = t.pos.clone(), klap = stap(t, a, gouda, DT), lang = oud.distanceTo(t.pos);
        if (lang > 1e-6) expect(gouda.kijk(oud, dir.copy(t.pos).sub(oud).normalize(), lang)).toBeGreaterThan(lang - 1e-3);
        if (klap) { klappen++; break; }
      }
      expect(gouda.afstand(t.pos, uit)).toBeGreaterThan(0.02);
    }
    expect(klappen).toBeGreaterThan(5);
  });
  it('houdt je binnen het speelveld', () => {
    const t = nieuweToestand(), a = nieuweActies(20); zetNeer(t, new Vector3(0, 50, -300), 0, 12); a.gas = 1; let ver = 0;
    for (let i = 0; i < 120 * 30; i++) { stap(t, a, gouda, DT); ver = Math.max(ver, Math.hypot(t.pos.x, t.pos.z)); }
    expect(ver).toBeLessThan(390); expect(vooruit(0, new Vector3()).z).toBe(-1);
  });
});
