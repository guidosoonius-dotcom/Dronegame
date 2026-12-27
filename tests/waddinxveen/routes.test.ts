import { readdirSync, readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { nieuweActies, type Acties } from '../../src/invoer/acties';
import { BANEN, baanVan } from '../../src/route';
import { nieuweToestand, stap, zetNeer, type Toestand } from '../../src/sim/vlucht';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { knopTip, merken, nieuweStand } from '../../src/spel/opdrachten';
import { LANDMARKS, vind } from '../../src/spel/panden';
import { Race, rondeOpname } from '../../src/spel/race';
import { startplek } from '../../src/spel/samen';
import { Take } from '../../src/spel/take';
import { Straatnaam } from '../../src/stad/straten';
import { tuning } from '../../src/tuning';
import { AARD, vlieg as beginner } from './beginner';
import { hefStap, hefTerug } from '../../src/waddinxveen/stad/hef';
import { waddinxveen as om } from './hulp';

afterEach(hefTerug);
const DT = 1 / 120, niets = new Float32Array(), p = new Vector3(), q = new Vector3(), weg = new Vector3(), p3 = (x: number, y: number, h: number) => new Vector3(x, h, -y);
const spoor = (id: string) => { const b = baanVan(id); return { b, g: rondeLijn(hangLichtjes(om, b), b) }; };

describe.each(BANEN)('samen racen op $naam', baan => {
  const g = rondeLijn(hangLichtjes(om, baan), baan), lijn = rondeOpname(g, baan), plekken = Array.from({ length: 8 }, (_, i) => startplek(i, 8, baan.start, om));
  it('geeft acht drones een eigen plek op de start', () => { for (const [i, a] of plekken.entries()) { expect(om.afstand(a, weg)).toBeGreaterThan(0.5); for (const b of plekken.slice(i + 1)) expect(a.distanceTo(b)).toBeGreaterThan(0.5); } });
  it('is te halen vanaf elke startplek, zonder botsing of gemiste poort', () => {
    for (const plek of plekken) {
      const r = new Race(lijn, om, []), t = nieuweToestand(), a = nieuweActies(12), vooruit = baan.strak ? 3.4 : 4.6; zetNeer(t, plek, baan.start.yaw, 6); let s = 0, uit: string | null = null;
      for (let i = 0; i < 120 * (60 + g.lengte / 8) && uit !== 'klaar'; i++) {
        while (s < g.lengte && g.op(s, p).distanceTo(t.pos) < vooruit) s += 0.5; g.op(Math.min(s, g.lengte), p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
        a.bocht = Math.max(-1, Math.min(1, -d * 2.4)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.8)); a.rem = Math.min(1, Math.max(0, Math.abs(d) - (baan.strak ? 0.3 : 0.5)) * (baan.strak ? 2.4 : 1.6)); a.gas = !baan.strak && Math.abs(d) < 0.2 ? 1 : 0;
        expect(stap(t, a, om, DT), `botst bij ${t.pos.toArray().map(Math.round)}`).toBeFalsy(); uit = r.stap(t, DT); expect(uit, `mist poort ${r.bij}`).not.toBe('mis');
      }
      expect(uit).toBe('klaar');
    }
  }, 60_000);
});

it('het scorebord kent elke route, met de goede lengte, de accu en het aantal plekken om te filmen', () => {
  const map = 'supabase/migrations/', sql = readdirSync(map).sort().map(f => readFileSync(map + f, 'utf8')).filter(s => s.includes('function public.meld_score')).at(-1)!, check = sql.match(/check \(baan in \(([^)]*)\)\)/)![1], accu = sql.match(/accu double precision := case p_baan (.*) end;/)![1];
  for (const b of BANEN) { const m = sql.match(new RegExp(`when '${b.id}' then (\\d+)`)); expect(m, b.id).not.toBeNull(); expect(Math.abs(+m![1] - spoor(b.id).g.lengte), b.id).toBeLessThan(3); expect(check).toContain(`'${b.id}'`); expect(+(accu.match(new RegExp(`when '${b.id}' then (\\d+)`))?.[1] ?? accu.match(/else (\d+)/)![1]), b.id).toBe(b.accu ?? tuning.take.duur); }
  expect(+sql.match(/'wokkels'\) and kader > (\d+) \* 1250/)![1]).toBe(LANDMARKS.length);
});

describe.each(BANEN)('de ronde $naam', baan => {
  const lichtjes = hangLichtjes(om, baan), g = rondeLijn(lichtjes, baan);
  it('is gesloten, loopt nergens te krap en is overal te vliegen', () => {
    expect(g.op(0, p).distanceTo(baan.start.pos)).toBeLessThan(0.01); expect(g.op(g.lengte, p).distanceTo(baan.start.pos)).toBeLessThan(0.01);
    for (let s = 0; s < g.lengte; s += 0.5) expect(om.afstand(g.op(s, p), weg), `op ${s} m`).toBeGreaterThan(baan.strak ? 0.7 : 1.5);
    for (let s = 0; s < g.lengte; s += 4) { g.op(s, p); g.op(s + 4, q); expect(Math.abs(q.y - p.y) / Math.hypot(q.x - p.x, q.z - p.z), `op ${s} m`).toBeLessThan(0.62); }
    for (const l of lichtjes) { let d = 9; for (let s = 0; s < g.lengte; s += 0.5) d = Math.min(d, g.op(s, p).distanceTo(l)); expect(d).toBeLessThan(0.6); }
  });
  it('noemt alle plekken op volgorde en eindigt bij je piloot', () => { expect(g.haltes.map(h => h.naam)).toEqual(baan.haltes.map(h => h.naam)); expect(baan.haltes.at(-1)!.naam).toBe('Je piloot'); expect(baan.haltes.length).toBeGreaterThan(3); });
  it('past in één accu: wie het spoor volgt is op tijd terug, zonder crash', () => {
    const v = rondeLijn(lichtjes, baan), t = nieuweToestand(), a = nieuweActies(28); zetNeer(t, baan.start.pos, baan.start.yaw); let af = 0, was = 0, tijd = 0;
    while (af < v.lengte && tijd < baan.accu * 1.2) {
      v.volg(t.pos); af += ((v.s - was + v.lengte * 1.5) % v.lengte) - v.lengte / 2; was = v.s; v.op(v.s + (baan.strak ? 6 : 9), p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
      a.bocht = Math.max(-1, Math.min(1, -d * 2)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.5)); a.gas = baan.gas && Math.abs(d) < 0.2 ? 1 : 0; a.rem = baan.strak ? Math.min(1, Math.max(0, Math.abs(d) - 0.4) * 1.8) : 0; for (let i = 0; i < 4; i++) { expect(stap(t, a, om, DT), `na ${tijd.toFixed(1)} s bij ${t.pos.toArray().map(Math.round)}`).toBeFalsy(); tijd += DT; }
    }
    expect(af).toBeGreaterThanOrEqual(v.lengte); expect(tijd).toBeLessThan(baan.accu * 0.95);
  });
  it('is te doen voor een handige speler', () => { let goed = 0; for (let k = 1; k <= 8; k++) if (beginner(AARD.handig, k * 31, 45, baan).tijd >= 45) goed++; expect(goed).toBeGreaterThanOrEqual(6); });
  it('elk icoon is vanaf de route lang genoeg te filmen', () => {
    const t = nieuweToestand(), a = nieuweActies(10), o = baan.opdrachten[0].doel; if (o.wat !== 'iconen') throw new Error('geen iconen');
    for (const naam of o.namen) {
      const l = vind(naam); let meters = 0; for (let s = 0; s < g.lengte; s += 2) {
        g.op(s, t.pos); if (t.pos.distanceTo(l.pos) > l.straal * 1.6 + 45) continue; t.yaw = Math.atan2(t.pos.x - l.pos.x, t.pos.z - l.pos.z); t.vel.set(0, 0, 0); const k = new Take(om, niets, baan.opdrachten, baan.accu); for (let i = 0; i < 130; i++) k.stap(t, a, DT, 99); if (k.s.kaders[naam] >= 1) meters += 2;
      }
      expect(meters, naam).toBeGreaterThanOrEqual(14); // ruim een seconde vliegen
    }
  });
});

/** Vliegt met de echte besturing naar een rij punten. `kijk` houdt de neus op een plek zolang dat kan. */
function vlieg(o: Take, t: Toestand, rij: Vector3[], { rem = 0, sec = 200, gas = false }: { rem?: number; sec?: number; gas?: boolean } = {}) {
  const a: Acties = nieuweActies(20); let i = 0;
  for (let n = 0; n < sec * 120 && i < rij.length; n++) {
    while (i < rij.length && Math.hypot(rij[i].x - t.pos.x, rij[i].z - t.pos.z) < 3) i++; const w3 = rij[Math.min(i, rij.length - 1)], w = Math.atan2(t.pos.x - w3.x, t.pos.z - w3.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
    a.bocht = Math.max(-1, Math.min(1, -d * 2.2)); a.hoogte = Math.max(-1, Math.min(1, (w3.y - t.pos.y) * 0.8)); a.rem = Math.max(rem, Math.min(1, Math.max(0, Math.abs(d) - 0.5) * 1.6)); a.gas = gas && Math.abs(d) < 0.25 ? 1 : 0; if (stap(t, a, om, DT)) return `klap bij ${t.pos.toArray().map(v => Math.round(v))}`; o.stap(t, a, DT, 99);
  }
  return '';
}
const nr = (o: Take, soort: string) => o.s.opdrachten[o.opdrachten.findIndex(x => x.soort === soort)], begin = (id: string) => { const { b, g } = spoor(id), o = new Take(om, niets, b.opdrachten, b.accu), t = nieuweToestand(); zetNeer(t, b.start.pos, b.start.yaw, 8); return { b, g, o, t, rij: Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 5, new Vector3())) }; };

describe('de opdrachten', () => {
  it('elke route heeft er drie, van elk soort een, over plekken die bestaan', () => {
    expect(BANEN.map(b => b.id)).toEqual(['brugweg', 'oranjelaan', 'gouweplein', 'hefbrug', 'wokkels']); expect(new Set(LANDMARKS.map(l => l.naam)).size).toBe(LANDMARKS.length); expect(() => vind('Domtoren')).toThrow();
    for (const b of BANEN) { expect(b.opdrachten.map(o => o.soort)).toEqual(['iconen', 'precies', 'film']); for (const o of b.opdrachten) for (const m of merken(o)) { expect(Number.isFinite(m.pos.x + m.pos.y + m.pos.z)).toBe(true); expect(`${m.naam} ${m.tekst} ${o.tekst}`).not.toMatch(/carillon|Turf|dit dak|Sint-Jan|Langerhuize|DUWO/); } }
  });
  it('elk pand is op minstens één route te filmen', () => {
    const t = nieuweToestand(), a = nieuweActies(10); for (const l of LANDMARKS) {
      const kan = BANEN.some(b => { const { g } = spoor(b.id); for (let s = 0; s < g.lengte; s += 5) { g.op(s, t.pos); if (t.pos.distanceTo(l.pos) > l.straal * 1.6 + 45) continue; t.yaw = Math.atan2(t.pos.x - l.pos.x, t.pos.z - l.pos.z); t.vel.set(0, 0, 0); const k = new Take(om, niets); for (let i = 0; i < 130; i++) k.stap(t, a, DT, 99); if (k.s.kaders[l.naam] >= 1) return true; } return false; }); expect(kan, l.naam).toBe(true);
    }
  });
  it('Brugweg: laag over de sloot blijft de hefbrug lang genoeg in beeld, en het tunneltje is van beide kanten te doen', () => {
    const { b, o, t, rij } = begin('brugweg'); expect(vlieg(o, t, rij)).toBe(''); expect(nr(o, 'film').klaar).toBe(true); expect(nr(o, 'precies').klaar).toBe(false); expect(o.tijd).toBeLessThan(b.accu);
    for (const [plek, yaw, punten] of [[p3(267.55, 181, 1.8), Math.PI, [p3(267.55, 171, 1.2), p3(267.55, 164, 1.1), p3(267.55, 155.3, 1.5), p3(259.5, 156, 2.4), p3(252, 155.4, 3.6)]], [p3(254, 155.4, 2), -Math.PI / 2, [p3(262, 155.2, 1.6), p3(268.6, 154.9, 1.3), p3(267.55, 164, 1.15), p3(267.55, 172, 1.3), p3(267.55, 180, 2)]]] as const) { const k = new Take(om, niets, b.opdrachten), u = nieuweToestand(); zetNeer(u, plek, yaw, 4); expect(vlieg(k, u, [...punten], { rem: 0.95 })).toBe(''); expect(nr(k, 'precies').klaar).toBe(true); }
    const over = new Take(om, niets, b.opdrachten), w = nieuweToestand(); zetNeer(w, p3(267.55, 178, 9.6), Math.PI, 8); expect(vlieg(over, w, [p3(267.55, 164, 9.6), p3(267.55, 150, 9.6)])).toBe(''); expect(nr(over, 'precies').deel).toBe(0); // over de weg heen telt niet
  });
  it('Oranjelaan: het spoor blijft op straat, aan de voorkant van Oranjelaan 1, en voor de Brugkerk moet je zelf omhoog', () => {
    const { b, g, o, t, rij } = begin('oranjelaan'); let dicht = 99; for (let s = 0; s < 150; s++) { g.op(s, p); const x = p.x, y = -p.z; if (x > 98 && x < 142) expect(y, `${x.toFixed(0)}, ${y.toFixed(0)}`).toBeLessThan(372.5 + Math.max(0, x - 98) * 0.8); dicht = Math.min(dicht, Math.hypot(x - 111, y - 386.5)); } expect(dicht).toBeLessThan(11); expect(vlieg(o, t, rij)).toBe(''); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(false); expect(o.tijd).toBeLessThan(b.accu);
    const k = new Take(om, niets, b.opdrachten), u = nieuweToestand(); zetNeer(u, p3(44, 213, 6), -Math.PI / 2, 6); expect(vlieg(k, u, [p3(52, 214, 12), p3(60, 215, 18), p3(68, 216.5, 20), p3(74, 217, 20)], { rem: 0.7 })).toBe(''); expect(nr(k, 'film').klaar).toBe(true);
  });
  it('Gouweplein: door de hal en de smalle doorgang, en van de daken de straat in tot De Kroon in beeld is', () => { const { b, o, t, rij } = begin('gouweplein'); expect(vlieg(o, t, rij, { rem: 0.15 })).toBe(''); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true); expect(o.tijd).toBeLessThan(b.accu); });
  it('Hefbrug: onder het dek door telt alleen laag, en langs de torens omhoog lukt in tien tellen', () => {
    const { b, o, t, rij } = begin('hefbrug'); expect(vlieg(o, t, rij)).toBe(''); expect(nr(o, 'precies').klaar).toBe(true); expect(o.tijd).toBeLessThan(b.accu);
    const k = new Take(om, niets, b.opdrachten), u = nieuweToestand(); zetNeer(u, p3(170, 72, 6), -0.3, 6); expect(vlieg(k, u, [p3(173, 82, 15), p3(177, 94, 27), p3(181, 107, 39), p3(184, 118, 43), p3(187, 130, 43)], { rem: 0.75 })).toBe(''); expect(nr(k, 'film').klaar).toBe(true);
    const over = new Take(om, niets, b.opdrachten), w = nieuweToestand(); zetNeer(w, p3(184, 140, 12), -0.2, 8); expect(vlieg(over, w, [p3(190, 165, 12), p3(196, 190, 12)])).toBe(''); expect(nr(over, 'precies').deel).toBe(0); // over het dek heen telt niet
  });
  it('Wokkels: met gas haal je de hele ronde van ruim drie kilometer in één accu, met beide vliegopdrachten', () => {
    const { b, g, o, t, rij } = begin('wokkels'); expect(b.gas).toBe(true); expect(g.lengte / tuning.vlucht.kruis).toBeGreaterThan(b.accu); expect(vlieg(o, t, rij, { gas: true, sec: 300 })).toBe(''); expect(o.tijd).toBeLessThan(b.accu); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('wie onder de brug door wil komt er altijd langs, ook als hij net beweegt', () => { const { b, g, t } = begin('hefbrug'), o = new Take(om, niets, b.opdrachten); for (let i = 0; i < 260; i++) hefStap(0.05, { x: 184, y: 150, h: 2 }, { x: 184, y: -150 }); expect(vlieg(o, t, Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 5, new Vector3())))).toBe(''); });
  it('vraagt nergens om een knop: geen van de opdrachten heeft gas of rem nodig', () => { const t = nieuweToestand(); for (const b of BANEN) { const { g } = spoor(b.id); for (let s = 0; s < g.lengte; s += 9) { g.op(s, t.pos); expect(knopTip(b.opdrachten, [nieuweStand(), nieuweStand(), nieuweStand()], t)).toBe(null); } } });
});

describe('straatnamen', () => {
  const namen = (id: string) => { const { g } = spoor(id), s = new Straatnaam(), v = new Vector3(), uit: string[] = []; for (let w = 0; w < g.lengte; w += 0.2) { g.op(w, p); g.op(w + 0.5, q); v.subVectors(q, p).setLength(12); const n = s.stap(p, v, om, 1 / 60); if (n) uit.push(n); } return uit; };
  it('noemt de straten waar je echt langs vliegt', () => { for (const [id, wil] of [['brugweg', ['Brugweg']], ['oranjelaan', ['Oranjelaan']], ['gouweplein', ['Gouweplein']], ['hefbrug', ['Zuidkade']], ['wokkels', ['Kerkweg-Oost']]] as const) { const n = namen(id); for (const w of wil) expect(n, id).toContain(w); } });
});
