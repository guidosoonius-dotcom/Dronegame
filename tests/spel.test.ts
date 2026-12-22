import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Beeldtijden, Kwaliteit } from '../src/beeld/kwaliteit';
import { alsTekst, gehaald, nieuweRonde, noteer, stand } from '../src/spel/proef';
import { hangLichtjes, Teller } from '../src/spel/lichtjes';
import { nieuweActies } from '../src/invoer/acties';
import { nieuweToestand, stap, zetNeer } from '../src/sim/vlucht';
import { BANEN } from '../src/route';
import { tuning } from '../src/tuning';
import { gouda } from './hulp';

const { start } = BANEN[0], goed = { tijd: 20, lichtjes: 12, fps: 60 }, mis = { tijd: 7.2, lichtjes: 3, fps: 58 }, traag = { tijd: 20, lichtjes: 4, fps: 60 };

describe('testronde', () => {
  it('geeft elke tester hooguit drie pogingen en stopt bij vijf testers', () => {
    const r = nieuweRonde('kantelen', new Date('2026-12-22T10:00:00Z'));
    expect(stand(r)).toMatchObject({ tester: 1, poging: 1, testerKlaar: false, oordeel: 'bezig' });
    noteer(r, mis); expect(stand(r)).toMatchObject({ tester: 1, poging: 2, testerKlaar: false });
    noteer(r, goed); expect(stand(r)).toMatchObject({ tester: 2, poging: 1, testerKlaar: true, geslaagd: 1 });
    for (let i = 0; i < 3; i++) noteer(r, mis); expect(stand(r)).toMatchObject({ tester: 3, testerKlaar: true, geslaagd: 1 });
    for (let i = 0; i < 3; i++) noteer(r, goed); expect(stand(r)).toMatchObject({ alles: true, geslaagd: 4, oordeel: 'gehaald' });
    noteer(r, goed); expect(r.testers).toHaveLength(5);
    expect(alsTekst(r, 'proef')).toContain('Gehaald: 4 van 5 testers. De toets is gehaald.');
  });
  it('drie van de vijf is niet genoeg, en twintig seconden zonder te sturen telt niet', () => {
    const r = nieuweRonde('duimen'); expect(gehaald(traag)).toBe(false);
    for (let i = 0; i < 3; i++) noteer(r, goed); for (let i = 0; i < 6; i++) noteer(r, traag);
    expect(stand(r)).toMatchObject({ alles: true, geslaagd: 3, oordeel: 'niet gehaald' });
    expect(alsTekst(r, 'proef')).toContain('Alleen 20 seconden zonder crash: 5 van 5');
  });
});

describe('lichtjes', () => {
  const slinger = hangLichtjes(gouda);
  it('hangen vrij van muren, ook op de rechte lijn naar het volgende', () => {
    const w = new Vector3(), p = new Vector3(); expect(slinger.length).toBeGreaterThan(40);
    slinger.forEach((l, i) => { expect(gouda.afstand(l, w)).toBeGreaterThan(1.7); if (i) for (let s = 0; s <= 1; s += 0.05) expect(gouda.afstand(p.lerpVectors(slinger[i - 1], l, s), w)).toBeGreaterThan(1.5); });
  });
  it('klimmen nergens steiler dan een voorzichtige speler aankan', () => {
    const V = tuning.vlucht; slinger.forEach((l, i) => { if (i) { const v = slinger[i - 1]; expect((l.y - v.y) / Math.hypot(l.x - v.x, l.z - v.z)).toBeLessThan((V.klim / V.kruis) * 0.5); } });
  });
  it('zijn niet te pakken door niets te doen', () => {
    for (const scheef of [0, 0.02, -0.02, 0.05, -0.05, 0.1, -0.1]) {
      const t = nieuweToestand(), a = nieuweActies(tuning.kantel.vlot), teller = new Teller(slinger); a.bocht = scheef; zetNeer(t, start.pos, start.yaw);
      for (let i = 0; i < tuning.proef.doel * 120 && !stap(t, a, gouda, 1 / 120); i++) teller.kijk(t.pos);
      expect(teller.gepakt).toBeLessThan(tuning.proef.lichtjes);
    }
  });
  it('tellen elk één keer', () => { const teller = new Teller(slinger); expect(teller.kijk(slinger[3])).toBe(3); expect(teller.kijk(slinger[3])).toBe(-1); expect(teller.gepakt).toBe(1); teller.opnieuw(); expect(teller.kijk(slinger[3])).toBe(3); });
});

describe('scherpte', () => {
  const draai = (k: Kwaliteit, tijd: (px: number) => number, sec = 40) => { for (let s = 0; s < sec; ) { const dt = tijd(k.px); k.meet(dt); s += dt; } return k.px; };
  it('blijft vol op een snel toestel', () => expect(draai(new Kwaliteit(3), () => 1 / 60)).toBe(2));
  it('zakt tot het vloeiend is', () => { const px = draai(new Kwaliteit(3), p => 0.008 + 0.006 * p * p); expect(px).toBeLessThan(2); expect(0.008 + 0.006 * px * px).toBeLessThan(0.022); });
  it('blijft scherp in de energiestand, waar 30 beelden het plafond is', () => expect(draai(new Kwaliteit(3), () => 1 / 30)).toBe(2));
  it('meet beeldsnelheid en de traagste beelden', () => { const b = new Beeldtijden(); for (let i = 0; i < 99; i++) b.voeg(1 / 60); b.voeg(0.1); expect(b.uitslag.traagste).toBeCloseTo(10); expect(b.uitslag.fps).toBeGreaterThan(55); });
});
