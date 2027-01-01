// De klok en de gebeurtenissen: alles op tijd, niemand komt klem te zitten, en terugspoelen en herhalen laten hetzelfde zien.
import { Vector3 } from 'three';
import { beforeEach, describe, expect, it } from 'vitest';
import { nieuweActies } from '../../src/invoer/acties';
import { BANEN } from '../../src/route';
import { nieuweToestand, stap, zetNeer, type Toestand } from '../../src/sim/vlucht';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { VERLOOP, type Voorval } from '../../src/spel/verloop';
import { schip } from '../../src/gouda1450/spel/verloop';
import { schipOp, TEGENLIGGER, TIJDPOORT, TONEEL } from '../../src/gouda1450/stad/toneel';
import { havenvloot } from '../../src/gouda1450/stad/schepen';
import { toen as om } from './hulp';

const V = VERLOOP!, DT = 1 / 120, baan = BANEN[0], lichtjes = hangLichtjes(om, baan), p = new Vector3(), weg = new Vector3();
/** Volgt het spoor en laat het verhaal meelopen. `ernaast` meter links van het spoor; `tot` seconden. */
function vlieg(o: { ernaast?: number; tot?: number; elke?: (t: Toestand, tijd: number) => void } = {}) {
  const g = rondeLijn(lichtjes, baan), t = nieuweToestand(), a = nieuweActies(28), was = new Vector3(), gebeurd: { v: Voorval; tijd: number; s: number }[] = [], dicht = { schip: 99, duwen: 0 }, knap: string[] = []; zetNeer(t, baan.start.pos, baan.start.yaw); V.begin(); let tijd = 0, door = -1;
  while (tijd < (o.tot ?? baan.accu) && door < 0) {
    g.volg(t.pos); g.op(g.s + 9, p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw)); a.bocht = Math.max(-1, Math.min(1, -d * 2)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.5));
    for (let i = 0; i < 4; i++) { was.copy(t.pos); expect(stap(t, a, om, DT), `klap na ${tijd.toFixed(1)} s`).toBeFalsy(); tijd += DT; if (V.duw(t)) dicht.duwen++; for (const v of V.stap(g.s, tijd, tijd / baan.accu)) gebeurd.push({ v, tijd, s: g.s }); const k = V.knap(t); if (k) knap.push(k.naam); if (V.door(was, t.pos)) { door = tijd; break; } }
    const q = schip()!; dicht.schip = Math.min(dicht.schip, Math.hypot(q.x - t.pos.x, q.y + t.pos.z)); o.elke?.(t, tijd);
  }
  return { gebeurd, door, dicht, t, g, knap };
}
beforeEach(() => V.begin());

describe('het verhaal van 1450', () => {
  const r = vlieg();
  it('vertelt de vier delen op volgorde en opent daarna de poort', () => { expect(r.gebeurd.map(x => x.v.naam).filter(n => n !== 'uur')).toEqual(['poort', 'kade', 'haven', 'wijk', 'markt', 'open']); });
  it('wie het spoor volgt is ruim op tijd thuis, maar niet zo ruim dat de klok niets uitmaakt', () => { expect(r.door).toBeGreaterThan(baan.accu * 0.6); expect(r.door).toBeLessThan(baan.accu * 0.86); });
  it('geeft elk deel de tijd: minstens zes tellen tussen twee titels', () => { const k = r.gebeurd.filter(x => x.v.kop).map(x => x.tijd); for (let i = 1; i < k.length; i++) expect(k[i] - k[i - 1]).toBeGreaterThan(6); });
  it('het schip komt vlakbij, wijkt uit en duwt je hooguit even opzij', () => { expect(r.dicht.schip).toBeLessThan(6); expect(r.dicht.duwen).toBeLessThan(90); });
  it('het schip raakt geen schepen aan de kade', () => {
    const vloot = havenvloot(); V.begin(); const fout: string[] = []; for (let k = 0; k < 2; k++) for (let t = 0; t < 40; t += 0.25) { Object.assign(TONEEL, { aan: true, haven: t, wijk: k ? t - 6 : -1 }); const q = schip()!; for (const l of vloot) for (const u of [-0.45, -0.2, 0, 0.2, 0.45]) { const x = q.x + Math.cos(q.hoek) * u * TEGENLIGGER.lang - l.x, y = q.y + Math.sin(q.hoek) * u * TEGENLIGGER.lang - l.y, lang = x * Math.cos(l.hoek) + y * Math.sin(l.hoek), dwars = Math.abs(-x * Math.sin(l.hoek) + y * Math.cos(l.hoek)), buik = TEGENLIGGER.lang * 0.155 * (1 - Math.abs(2 * u) ** 2.7) ** 0.58; if (Math.abs(lang) < l.lang / 2 && dwars < l.lang * 0.155 * (1 - Math.abs((2 * lang) / l.lang) ** 2.7) ** 0.58 + buik + 0.1) fout.push(`${t} s bij ${Math.round(l.x)}, ${Math.round(l.y)}: ${dwars.toFixed(1)}`); } }
    expect(fout).toEqual([]);
  });
  it('blijft varen zonder sprongen en stopt voor de brug', () => { for (let t = 0.1; t < 60; t += 0.1) { const d = schipOp(t - 0.1) - schipOp(t); expect(d).toBeGreaterThanOrEqual(0); expect(d).toBeLessThan(0.5); } expect(schipOp(99)).toBeGreaterThan(TEGENLIGGER.tot - 1); });
});

describe('de klok', () => {
  it('loopt van zeven tot twaalf', () => { expect([0, 0.2, 0.5, 0.99, 1].map(x => V.klok(x))).toEqual(['7:00', '8:00', '9:30', '11:57', '12:00']); });
  it('slaat elk uur één keer, en opent de poort ook voor wie treuzelt', () => { const uit: Voorval[] = []; for (let t = 0; t <= 160; t += 0.1) uit.push(...V.stap(0, t, Math.min(1, t / 160))); expect(uit.filter(v => v.naam === 'uur').map(v => v.slagen)).toEqual([8, 9, 10, 11]); expect(uit.some(v => v.naam === 'open')).toBe(true); });
  it('laat je alleen door de poort als die open is', () => {
    const a = new Vector3(TIJDPOORT.x - 1, TIJDPOORT.h, -(TIJDPOORT.y - 2)), b = new Vector3(TIJDPOORT.x + 1, TIJDPOORT.h, -(TIJDPOORT.y + 2)), langs = new Vector3(6, 0, 0); expect(V.door(a, b)).toBe(false); V.stap(0, 140, 0.875); V.stap(0, 142, 0.8875); expect(V.door(a, b)).toBe(true); expect(V.door(b, a)).toBe(true); expect(V.door(a.clone().add(langs), b.clone().add(langs))).toBe(false); V.stap(0, 160, 1); expect(V.door(a, b)).toBe(false);
  });
  it('hangt de poort vrij van de gevels', () => { for (let i = 0; i < 12; i++) { const h = (i / 12) * Math.PI * 2, l = Math.hypot(...TIJDPOORT.naar), c = Math.cos(h) * TIJDPOORT.straal; expect(om.afstand(new Vector3(TIJDPOORT.x + (TIJDPOORT.naar[1] / l) * c, TIJDPOORT.h + Math.sin(h) * TIJDPOORT.straal, -(TIJDPOORT.y - (TIJDPOORT.naar[0] / l) * c)), weg)).toBeGreaterThan(0.3); } });
});

describe('terugspoelen en herhalen', () => {
  it('draait terug wat er na dat moment begon, en laat het daarna opnieuw gebeuren', () => { V.stap(110, 11, 11 / 160); expect(TONEEL.poort).toBe(0); V.terug(8.5); expect(TONEEL.poort).toBe(-1); expect(V.stap(110, 9, 9 / 160).map(v => v.naam)).toEqual(['poort']); });
  it('toont in de herhaling op elk moment dezelfde stand en hetzelfde licht', () => { const foto: [number, string, number][] = []; const r = vlieg({ elke: (_, tijd) => { if (Math.floor(tijd) % 9 === 0) foto.push([tijd, JSON.stringify({ ...TONEEL }), V.licht(tijd)]); } }); expect(r.door).toBeGreaterThan(0); for (const [tijd, stand, licht] of foto) { V.toon(tijd); const nu = { ...TONEEL }, toen = JSON.parse(stand) as typeof TONEEL; for (const k of ['poort', 'kade', 'haven', 'wijk', 'markt', 'open'] as const) expect(nu[k]).toBeCloseTo(toen[k], 4); expect(V.licht(tijd)).toBeCloseTo(licht, 1); } });
  it('wordt het alleen maar lichter, en nooit met een sprong', () => { const r = vlieg(); let was = 0; for (let t = 0; t < r.door; t += 0.1) { const l = V.licht(t); expect(l).toBeGreaterThanOrEqual(was - 0.004); expect(l - was).toBeLessThan(0.012); was = l; } expect(was).toBeGreaterThan(0.9); });
  it('zonder vlucht is er geen verhaal', () => { V.rust(); expect(schip()).toBe(null); expect(TONEEL.aan).toBe(false); });
});
