import { describe, expect, it } from 'vitest';
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { kiesLigging, maakNulstand, naarActies, omhoog, standUitZwaartekracht, uitslag, type Stand } from '../src/invoer/hoeken';

const G = Math.PI / 180;

/**
 * Zet een denkbeeldig toestel in een kamer (x rechts, y vooruit, z omhoog, gezien door de speler)
 * en geeft de hoeken terug die de browser volgens de W3C-norm zou melden.
 */
function sensor(stand: Stand, stuur: number, voorover: number, rug = 0) {
  // basis: beeld rechtop voor de speler. Het toestel zelf is `stand` graden linksom gedraaid.
  const q = new Quaternion().setFromEuler(new Euler(90 * G, 0, 0)) // scherm rechtop, naar de speler toe
    .premultiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -(voorover + rug) * G)); // bovenkant van je af
  q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -stuur * G)); // stuur rechtsom
  q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), stand * G));
  const e = new Matrix4().makeRotationFromQuaternion(q).elements, m = (r: number, k: number) => e[k * 4 + r];
  // terugrekenen van R = Rz(alfa) Rx(beta) Ry(gamma), met gamma tussen -90 en 90
  let beta = Math.asin(Math.max(-1, Math.min(1, m(2, 1)))) / G, gamma = Math.atan2(-m(2, 0), m(2, 2)) / G;
  if (gamma >= 90) { gamma -= 180; beta = 180 - beta; } else if (gamma < -90) { gamma += 180; beta = 180 - beta; }
  if (beta >= 180) beta -= 360;
  return omhoog(beta, gamma);
}

describe('richting omhoog', () => {
  it('klopt voor bekende houdingen', () => {
    const dicht = (u: readonly number[], v: number[]) => u.forEach((x, i) => expect(x).toBeCloseTo(v[i], 6));
    dicht(omhoog(0, 0), [0, 0, 1]); // plat op tafel
    dicht(omhoog(90, 0), [0, 1, 0]); // staand rechtop
    dicht(omhoog(0, -90), [1, 0, 0]); // liggend, bovenkant links
    dicht(omhoog(0, 90), [-1, 0, 0]); // liggend, bovenkant rechts
  });
  it('springt niet waar beta en gamma wel springen', () => {
    let vorig = sensor(90, 0, -30);
    for (let v = -30; v <= 30; v += 0.5) { const u = sensor(90, 0, v); expect(Math.hypot(...u.map((x, i) => x - vorig[i]))).toBeLessThan(0.02); vorig = u; }
  });
  it('ziet welke kant boven zit', () => {
    for (const s of [0, 90, 180, 270] as Stand[]) expect(standUitZwaartekracht(sensor(s, 12, 25))).toBe(s);
    expect(standUitZwaartekracht(omhoog(3, 4))).toBeNull();
  });
});

describe('ligging van het beeld', () => {
  const s90 = { rot: 90, stand: 90 } as const, s270 = { rot: 270, stand: 270 } as const, plat90 = { rot: 0, stand: 90 } as const;
  it('draait zichzelf bij staandvergrendeling, naar de kant waar jij hem houdt', () => {
    expect(kiesLigging({ staand: true, hoek: 0, u: sensor(90, 5, 20), voor: plat90, vrij: true })).toEqual(s90);
    expect(kiesLigging({ staand: true, hoek: 0, u: sensor(270, 5, 20), voor: s90, vrij: true })).toEqual(s270);
    expect(kiesLigging({ staand: true, hoek: 0, u: null, voor: { rot: 0, stand: 0 }, vrij: true })).toEqual(s90);
  });
  it('blijft liggen bij een scherpe bocht', () => {
    for (const stuur of [-60, 60]) {
      expect(kiesLigging({ staand: true, hoek: 0, u: sensor(90, stuur, 10), voor: s90, vrij: false })).toEqual(s90);
      expect(kiesLigging({ staand: false, hoek: 90, u: sensor(90, stuur, 10), voor: plat90, vrij: false })).toEqual(plat90);
    }
  });
  it('houdt dezelfde stand als het toestel het beeld tijdens een bocht toch omdraait', () => {
    expect(kiesLigging({ staand: true, hoek: 0, u: sensor(270, 50, 10), voor: { rot: 0, stand: 270 }, vrij: false })).toEqual(s270);
    expect(kiesLigging({ staand: false, hoek: 90, u: sensor(90, 10, 10), voor: s90, vrij: false })).toEqual(plat90);
  });
  it('vertrouwt liggend de zwaartekracht als de browser een verkeerde hoek meldt', () => {
    expect(kiesLigging({ staand: false, hoek: 0, u: sensor(270, 0, 10), voor: plat90, vrij: true }).stand).toBe(270);
    expect(kiesLigging({ staand: false, hoek: 270, u: sensor(90, 0, 10), voor: plat90, vrij: true }).stand).toBe(90);
    expect(kiesLigging({ staand: false, hoek: 90, u: sensor(0, 0, 10), voor: plat90, vrij: true }).stand).toBe(90); // nog rechtop: wachten
  });
});

describe('sturen door te kantelen', () => {
  const standen: Stand[] = [90, 270, 0];
  it('volgt een stuurbeweging graad voor graad, in elke liggende stand', () => {
    for (const s of standen) for (const hoek of [-30, -20, -7, 0, 7, 20, 30]) {
      const nul = maakNulstand(sensor(s, 0, 0), s), h = uitslag(sensor(s, hoek, 0), s, nul);
      expect(h.helling).toBeCloseTo(hoek, 4); expect(h.neiging).toBeCloseTo(0, 4);
    }
  });
  it('rechtsom is naar rechts, bovenkant van je af is dalen', () => {
    for (const s of standen) {
      const nul = maakNulstand(sensor(s, 0, 20), s);
      expect(naarActies(uitslag(sensor(s, 15, 20), s, nul), 'normaal', false).bocht).toBeGreaterThan(0.3);
      expect(naarActies(uitslag(sensor(s, 0, 32), s, nul), 'normaal', false).hoogte).toBeLessThan(-0.3);
      expect(naarActies(uitslag(sensor(s, 0, 8), s, nul), 'normaal', false).hoogte).toBeGreaterThan(0.3);
      expect(naarActies(uitslag(sensor(s, 0, 8), s, nul), 'normaal', true).hoogte).toBeLessThan(-0.3);
    }
  });
  it('werkt zittend, onderuit gezakt en op je rug', () => {
    for (const rug of [0, 30, 55, -40, -70]) {
      const nul = maakNulstand(sensor(90, 0, 0, rug), 90), h = uitslag(sensor(90, 20, 0, rug), 90, nul), n = uitslag(sensor(90, 0, 10, rug), 90, nul);
      expect(h.helling).toBeGreaterThan(10); expect(h.helling).toBeLessThan(26);
      expect(n.neiging).toBeCloseTo(-10, 3); expect(n.helling).toBeCloseTo(0, 3);
    }
  });
  it('houdt sturen en duiken uit elkaar', () => {
    const nul = maakNulstand(sensor(90, 0, 15), 90), h = uitslag(sensor(90, 25, 25), 90, nul);
    expect(h.helling).toBeGreaterThan(19); expect(h.helling).toBeLessThan(31); expect(h.neiging).toBeLessThan(-6); expect(h.neiging).toBeGreaterThan(-14);
  });
  it('negeert een kleine scheefstand bij de start en een trillende hand', () => {
    const nul = maakNulstand(sensor(90, 6, 0), 90);
    expect(uitslag(sensor(90, 0, 0), 90, nul).helling).toBeCloseTo(0, 6);
    const a = naarActies(uitslag(sensor(90, 1.5, 1.5), 90, nul), 'normaal', false);
    expect(a.bocht).toBeCloseTo(0); expect(a.hoogte).toBeCloseTo(0);
  });
});
