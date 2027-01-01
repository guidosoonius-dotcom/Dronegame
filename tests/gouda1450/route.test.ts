import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { nieuweActies, type Acties } from '../../src/invoer/acties';
import { BANEN } from '../../src/route';
import { nieuweToestand, stap, zetNeer, type Toestand } from '../../src/sim/vlucht';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { knopTip, merken, nieuweStand } from '../../src/spel/opdrachten';
import { PLAATS } from '../../src/plaats';
import { LANDMARKS, vind } from '../../src/spel/panden';
import { Take } from '../../src/spel/take';
import { AARD, vlieg as beginner } from './beginner';
import { toen as om } from './hulp';

const DT = 1 / 120, niets = new Float32Array(), p = new Vector3(), q = new Vector3(), weg = new Vector3(), p3 = (x: number, y: number, h: number) => new Vector3(x, h, -y);
const baan = BANEN[0], lichtjes = hangLichtjes(om, baan), g = rondeLijn(lichtjes, baan);

describe('de vlucht door 1450', () => {
  it('kent de toren die in de uitslag wordt genoemd', () => { expect(vind(PLAATS.toren.naam).straal).toBeGreaterThan(5); });
  it('is gesloten, loopt nergens te krap en is overal te vliegen', () => {
    expect(BANEN).toHaveLength(1); expect(g.op(0, p).distanceTo(baan.start.pos)).toBeLessThan(0.01); expect(g.op(g.lengte, p).distanceTo(baan.start.pos)).toBeLessThan(0.01);
    const krap: string[] = []; for (let s = 0; s < g.lengte; s += 0.5) { const d = om.afstand(g.op(s, p), weg); if (d <= 1.4) krap.push(`${s} m bij ${Math.round(p.x)}, ${Math.round(-p.z)}, ${p.y.toFixed(1)}: ${d.toFixed(2)}`); } expect(krap).toEqual([]);
    for (let s = 0; s < g.lengte; s += 4) { g.op(s, p); g.op(s + 4, q); expect(Math.abs(q.y - p.y) / Math.hypot(q.x - p.x, q.z - p.z), `op ${s} m`).toBeLessThan(0.62); }
  });
  it('noemt alle plekken op volgorde en eindigt bij je piloot', () => { expect(g.haltes.map(h => h.naam)).toEqual(baan.haltes.map(h => h.naam)); expect(baan.haltes.at(-1)!.naam).toBe('Je piloot'); });
  it('past voor twaalf uur: wie het spoor volgt is ruim op tijd bij de tijdpoort, zonder crash', () => {
    const v = rondeLijn(lichtjes, baan), t = nieuweToestand(), a = nieuweActies(28); zetNeer(t, baan.start.pos, baan.start.yaw); let af = 0, was = 0, tijd = 0;
    while (af < baan.lengte && tijd < baan.accu * 1.2) {
      v.volg(t.pos); af += ((v.s - was + v.lengte * 1.5) % v.lengte) - v.lengte / 2; was = v.s; v.op(v.s + 9, p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
      a.bocht = Math.max(-1, Math.min(1, -d * 2)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.5)); for (let i = 0; i < 4; i++) { expect(stap(t, a, om, DT), `na ${tijd.toFixed(1)} s bij ${t.pos.toArray().map(Math.round)}`).toBeFalsy(); tijd += DT; }
    }
    expect(af).toBeGreaterThanOrEqual(baan.lengte); expect(tijd).toBeLessThan(baan.accu * 0.85); // verder dan de tijdpoort hoeft niet; zie verloop.test.ts
  });
  it('is te doen voor een handige speler', () => { let goed = 0; for (let k = 1; k <= 8; k++) if (beginner(AARD.handig, k * 31, 45, baan).tijd >= 45) goed++; expect(goed).toBeGreaterThanOrEqual(6); });
});

/** Vliegt met de echte besturing naar een rij punten. */
function vlieg(o: Take, t: Toestand, rij: Vector3[], rem = 0, sec = 200) {
  const a: Acties = nieuweActies(20); let i = 0;
  for (let n = 0; n < sec * 120 && i < rij.length; n++) {
    while (i < rij.length && Math.hypot(rij[i].x - t.pos.x, rij[i].z - t.pos.z) < 3) i++; const w3 = rij[Math.min(i, rij.length - 1)], w = Math.atan2(t.pos.x - w3.x, t.pos.z - w3.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
    a.bocht = Math.max(-1, Math.min(1, -d * 2.2)); a.hoogte = Math.max(-1, Math.min(1, (w3.y - t.pos.y) * 0.8)); a.rem = Math.max(rem, Math.min(1, Math.max(0, Math.abs(d) - 0.5) * 1.6)); if (stap(t, a, om, DT)) return `klap bij ${t.pos.toArray().map(v => Math.round(v))}`; o.stap(t, a, DT, 99);
  }
  return '';
}
const spoor = () => Array.from({ length: Math.floor(baan.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 5, new Vector3()));

describe('de opdrachten van 1450', () => {
  it('zijn er drie, over plekken die bestaan', () => { expect(baan.opdrachten).toHaveLength(3); expect(new Set(LANDMARKS.map(l => l.naam)).size).toBe(LANDMARKS.length); for (const o of baan.opdrachten) for (const m of merken(o)) expect(Number.isFinite(m.pos.x + m.pos.y + m.pos.z)).toBe(true); });
  it('wie het spoor volgt haalt de masten en de sluisdeur, zonder klap', () => { const o = new Take(om, niets, baan.opdrachten, baan.accu), t = nieuweToestand(); zetNeer(t, baan.start.pos, baan.start.yaw, 8); expect(vlieg(o, t, spoor())).toBe(''); expect(o.s.opdrachten.slice(0, 2).map(x => x.klaar)).toEqual([true, true]); expect(o.tijd).toBeLessThan(baan.accu); });
  it('over de sluisdeur heen telt niet', () => { const o = new Take(om, niets, baan.opdrachten), t = nieuweToestand(); zetNeer(t, p3(66, -172, 14), 0.9, 8); expect(vlieg(o, t, [p3(47, -154.4, 14), p3(34, -145.7, 14), p3(20, -140, 14)])).toBe(''); expect(o.s.opdrachten[1].deel).toBe(0); });
  it('vraagt nergens om een knop', () => { const t = nieuweToestand(); for (let s = 0; s < g.lengte; s += 9) { g.op(s, t.pos); expect(knopTip(baan.opdrachten, [nieuweStand(), nieuweStand(), nieuweStand()], t)).toBe(null); } });
  it('elk pand is onderweg te filmen', () => {
    const t = nieuweToestand(), a = nieuweActies(10), mis: string[] = []; for (const l of LANDMARKS) { let kan = false; for (let s = 0; s < g.lengte && !kan; s += 5) { g.op(s, t.pos); if (t.pos.distanceTo(l.pos) > l.straal * 1.6 + 45) continue; t.yaw = Math.atan2(t.pos.x - l.pos.x, t.pos.z - l.pos.z); t.vel.set(0, 0, 0); const k = new Take(om, niets); for (let i = 0; i < 130; i++) k.stap(t, a, DT, 99); kan = k.s.kaders[l.naam] >= 1; } if (!kan) mis.push(l.naam); } expect(mis).toEqual([]);
  });
});
