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
import { WP } from '../../src/gouda1670/stad/waag';
import { AARD, vlieg as beginner } from './beginner';
import { toen as om } from './hulp';

const DT = 1 / 120, niets = new Float32Array(), p = new Vector3(), q = new Vector3(), weg = new Vector3(), p3 = (x: number, y: number, h: number) => new Vector3(x, h, -y);
const baan = BANEN[0], lichtjes = hangLichtjes(om, baan), g = rondeLijn(lichtjes, baan);

describe('de vlucht door 1670', () => {
  it('kent de toren die in de uitslag wordt genoemd', () => { expect(vind(PLAATS.toren.naam).straal).toBeGreaterThan(5); });
  it('is gesloten, loopt nergens te krap en is overal te vliegen', () => {
    expect(BANEN).toHaveLength(1); expect(g.op(0, p).distanceTo(baan.start.pos)).toBeLessThan(0.01); expect(g.op(g.lengte, p).distanceTo(baan.start.pos)).toBeLessThan(0.01);
    const krap: string[] = []; for (let s = 0; s < g.lengte; s += 0.5) { const d = om.afstand(g.op(s, p), weg); if (d <= (s > 1590 && s < 1634 ? 0.85 : 1.3)) krap.push(`${s} m bij ${Math.round(p.x)}, ${Math.round(-p.z)}, ${p.y.toFixed(1)}: ${d.toFixed(2)}`); } expect(krap).toEqual([]);
    for (let s = 0; s < g.lengte; s += 4) { g.op(s, p); g.op(s + 4, q); expect(Math.abs(q.y - p.y) / Math.hypot(q.x - p.x, q.z - p.z), `op ${s} m`).toBeLessThan(0.62); }
  });
  it('de lichtjes hangen op de lijn en nergens in een muur', () => { expect(lichtjes.length).toBeGreaterThan(150); for (const l of lichtjes) expect(om.afstand(l, weg), `bij ${l.toArray().map(Math.round)}`).toBeGreaterThan(0.8); });
  it('noemt alle plekken op volgorde en eindigt bij je piloot', () => { expect(g.haltes.map(h => h.naam)).toEqual(baan.haltes.map(h => h.naam)); expect(baan.haltes.at(-1)!.naam).toBe('Je piloot'); for (let i = 1; i < g.haltes.length; i++) expect(g.haltes[i].s, g.haltes[i].naam).toBeGreaterThan(g.haltes[i - 1].s); });
  it('is te doen voor een handige speler', () => { let goed = 0; for (let k = 1; k <= 8; k++) if (beginner(AARD.handig, k * 31, 45, baan).tijd >= 45) goed++; expect(goed).toBeGreaterThanOrEqual(6); });
});

/** Vliegt met de echte besturing naar een rij punten. */
function vlieg(o: Take, t: Toestand, rij: Vector3[], rem = 0, sec = 220, ruim = 3) {
  const a: Acties = nieuweActies(20); let i = 0;
  for (let n = 0; n < sec * 120 && i < rij.length; n++) {
    while (i < rij.length && Math.hypot(rij[i].x - t.pos.x, rij[i].z - t.pos.z) < ruim) i++; const w3 = rij[Math.min(i, rij.length - 1)], w = Math.atan2(t.pos.x - w3.x, t.pos.z - w3.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
    a.bocht = Math.max(-1, Math.min(1, -d * 2.2)); a.hoogte = Math.max(-1, Math.min(1, (w3.y - t.pos.y) * 0.8)); a.rem = Math.max(rem, Math.min(1, Math.max(0, Math.abs(d) - 0.5) * 1.6)); if (stap(t, a, om, DT)) return `klap bij ${t.pos.toArray().map(v => v.toFixed(1))}`; o.stap(t, a, DT, 99);
  }
  return '';
}
const spoor = (van = 5, tot = baan.lengte - 6) => Array.from({ length: Math.floor((tot - van) / 3) }, (_, i) => g.op(van + i * 3, new Vector3())), binnen = (u: number, v: number, h = 1.9) => { const [x, y] = WP(u, v); return p3(x, y, h); };
/** Zet de drone vlak achter de Waag neer en vliegt hem langs deze plekken, in meters vanaf de as en vanaf de voorgevel. */
function doorDeWaag(rij: [u: number, v: number][], rem = 0.6, h = 1.9) { const o = new Take(om, niets, baan.opdrachten, baan.accu), t = nieuweToestand(), [a, b] = [binnen(...rij[0], h), binnen(...rij[1], h)]; zetNeer(t, a, Math.atan2(a.x - b.x, a.z - b.z), 7); return { fout: vlieg(o, t, rij.slice(1).map(r => binnen(...r, h)), rem, 20, 1.4), o }; }

describe('de opdrachten van 1670', () => {
  it('zijn er drie, over plekken die bestaan', () => { expect(baan.opdrachten).toHaveLength(3); expect(new Set(LANDMARKS.map(l => l.naam)).size).toBe(LANDMARKS.length); for (const o of baan.opdrachten) for (const m of merken(o)) expect(Number.isFinite(m.pos.x + m.pos.y + m.pos.z)).toBe(true); });
  it('wie het spoor volgt vaart door de boog en volgt de pijpen, zonder klap', () => { const o = new Take(om, niets, baan.opdrachten, baan.accu * 2), t = nieuweToestand(); zetNeer(t, baan.start.pos, baan.start.yaw, 8); expect(vlieg(o, t, spoor())).toBe(''); expect(o.s.opdrachten.map(x => x.klaar).slice(0, 2)).toEqual([true, true]); });
  it('over de muur heen telt niet', () => { const o = new Take(om, niets, baan.opdrachten), t = nieuweToestand(), a = g.op(140, new Vector3()).setY(11), b = g.op(170, new Vector3()).setY(11), c = g.op(215, new Vector3()).setY(11); zetNeer(t, a, Math.atan2(a.x - b.x, a.z - b.z), 8); expect(vlieg(o, t, [b, g.op(185, new Vector3()).setY(11), c])).toBe(''); expect(o.s.opdrachten[0].deel).toBe(0); });
  it('langs de schalen kan altijd, maar dan haal je de opdracht niet', () => { const r = doorDeWaag([[-5, 23], [-2, 16.5], [0, 13], [1.9, 9.8], [2.3, 7.5], [2.3, 5.6], [1.9, 4], [0.9, 1.8], [-0.1, -0.5], [-3, -6]]); expect(r.fout).toBe(''); expect(r.o.s.opdrachten[2].klaar).toBe(false); });
  it('tussen de touwen door telt, bij de eerste schaal en, voor wie flink remt, ook bij de tweede', () => {
    const een = doorDeWaag([[-2.6, 22], [-1.2, 16], [-0.5, 13], [0.3, 9.5], [1.5, 6.6], [1.9, 4.2], [0.9, 1.8], [-0.1, -0.5], [-3, -6]]); expect(een.fout).toBe(''); expect(een.o.s.opdrachten[2].klaar).toBe(true);
    const twee = doorDeWaag([[-5, 23], [-2.2, 16.5], [-0.2, 13], [1.5, 9.8], [1.5, 7.8], [0.9, 5.9], [-0.2, 4], [-0.4, 1.5], [0, -1], [-0.6, -7]], 1); expect(twee.fout).toBe(''); expect(twee.o.s.opdrachten[2].klaar).toBe(true);
  });
  it('over de balk heen telt niet', () => { const o = new Take(om, niets, baan.opdrachten), t = nieuweToestand(), a = binnen(0.2, 11, 3.6), b = binnen(0.2, 7.2, 3.9); zetNeer(t, a, Math.atan2(a.x - b.x, a.z - b.z), 6); vlieg(o, t, [b], 1, 2); expect(o.s.opdrachten[2].klaar).toBe(false); });
  it('vraagt nergens om een knop', () => { const t = nieuweToestand(); for (let s = 0; s < g.lengte; s += 9) { g.op(s, t.pos); expect(knopTip(baan.opdrachten, [nieuweStand(), nieuweStand(), nieuweStand()], t)).toBe(null); } });
  it('elk pand is onderweg te filmen', () => {
    const t = nieuweToestand(), a = nieuweActies(10), mis: string[] = []; for (const l of LANDMARKS) { let kan = false; for (let s = 0; s < g.lengte && !kan; s += 5) { g.op(s, t.pos); if (t.pos.distanceTo(l.pos) > l.straal * 1.6 + 45) continue; t.yaw = Math.atan2(t.pos.x - l.pos.x, t.pos.z - l.pos.z); t.vel.set(0, 0, 0); const k = new Take(om, niets); for (let i = 0; i < 130; i++) k.stap(t, a, DT, 99); kan = k.s.kaders[l.naam] >= 1; } if (!kan) mis.push(l.naam); } expect(mis).toEqual([]);
  });
});
