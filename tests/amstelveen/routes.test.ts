import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { nieuweActies, type Acties } from '../../src/invoer/acties';
import { BANEN, baanVan } from '../../src/route';
import { tempo } from '../../src/amstelveen/sim/botsing';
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
import { amstelveen as om } from './hulp';

const DT = 1 / 120, niets = new Float32Array(), p = new Vector3(), q = new Vector3(), weg = new Vector3(), p3 = (x: number, y: number, h: number) => new Vector3(x, h, -y);
const spoor = (id: string) => { const b = baanVan(id); return { b, g: rondeLijn(hangLichtjes(om, b), b) }; };

describe.each(BANEN)('samen racen op $naam', baan => {
  const g = rondeLijn(hangLichtjes(om, baan), baan), lijn = rondeOpname(g, baan), plekken = Array.from({ length: 8 }, (_, i) => startplek(i, 8, baan.start, om));
  it('geeft acht drones een eigen plek op de start', () => { for (const [i, a] of plekken.entries()) { expect(om.afstand(a, weg)).toBeGreaterThan(0.5); for (const b of plekken.slice(i + 1)) expect(a.distanceTo(b)).toBeGreaterThan(0.5); } });
  it('is met vol gas te halen vanaf elke startplek, zonder botsing of gemiste poort', () => {
    for (const plek of plekken) {
      const r = new Race(lijn, om, []), t = nieuweToestand(), a = nieuweActies(12); zetNeer(t, plek, baan.start.yaw, 6); let s = 0, uit: string | null = null;
      for (let i = 0; i < 120 * 90 && uit !== 'klaar'; i++) {
        while (s < g.lengte && g.op(s, p).distanceTo(t.pos) < 4.6) s += 0.5; g.op(Math.min(s, g.lengte), p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
        a.bocht = Math.max(-1, Math.min(1, -d * 2.4)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.8)); a.rem = Math.min(1, Math.max(0, Math.abs(d) - 0.5) * 1.6); a.gas = Math.abs(d) < 0.2 ? 1 : 0;
        expect(stap(t, a, om, DT), `botst bij ${t.pos.toArray().map(Math.round)}`).toBeFalsy(); uit = r.stap(t, DT); expect(uit, `mist poort ${r.bij}`).not.toBe('mis');
      }
      expect(uit).toBe('klaar');
    }
  });
});

describe.each(BANEN)('de ronde $naam', baan => {
  const lichtjes = hangLichtjes(om, baan), g = rondeLijn(lichtjes, baan);
  it('is gesloten, loopt nergens te krap en is overal te vliegen', () => {
    expect(g.op(0, p).distanceTo(baan.start.pos)).toBeLessThan(0.01); expect(g.op(g.lengte, p).distanceTo(baan.start.pos)).toBeLessThan(0.01);
    for (let s = 0; s < g.lengte; s += 0.5) expect(om.afstand(g.op(s, p), weg), `op ${s} m`).toBeGreaterThan((baan.id as string) === 'garage' ? 1.15 : 1.5); // in de garage hangt het plafond laag, maar daar vlieg je ook langzamer
    for (let s = 0; s < g.lengte; s += 4) { g.op(s, p); g.op(s + 4, q); expect(Math.abs(q.y - p.y) / Math.hypot(q.x - p.x, q.z - p.z), `op ${s} m`).toBeLessThan(0.62); }
    for (const l of lichtjes) { let d = 9; for (let s = 0; s < g.lengte; s += 0.5) d = Math.min(d, g.op(s, p).distanceTo(l)); expect(d).toBeLessThan(0.6); }
  });
  it('noemt alle plekken op volgorde en eindigt bij je piloot', () => { expect(g.haltes.map(h => h.naam)).toEqual(baan.haltes.map(h => h.naam)); expect(baan.haltes.at(-1)!.naam).toBe('Je piloot'); expect(baan.haltes.length).toBeGreaterThan(3); });
  it('past in één accu: wie het spoor volgt is op tijd terug, zonder crash', () => {
    const v = rondeLijn(lichtjes, baan), t = nieuweToestand(), a = nieuweActies(28); zetNeer(t, baan.start.pos, baan.start.yaw); let af = 0, was = 0, tijd = 0;
    while (af < v.lengte && tijd < 90) {
      v.volg(t.pos); af += ((v.s - was + v.lengte * 1.5) % v.lengte) - v.lengte / 2; was = v.s; v.op(v.s + (baan.strak ? 6 : 9), p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
      a.bocht = Math.max(-1, Math.min(1, -d * 2)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.5)); a.gas = baan.gas && Math.abs(d) < 0.2 ? 1 : 0; a.rem = baan.strak ? Math.min(1, Math.max(0, Math.abs(d) - 0.4) * 1.8) : 0; for (let i = 0; i < 4; i++) { expect(stap(t, a, om, DT), `na ${tijd.toFixed(1)} s bij ${t.pos.toArray().map(Math.round)}`).toBeFalsy(); tijd += DT; }
    }
    expect(af).toBeGreaterThanOrEqual(v.lengte); expect(tijd).toBeLessThan(tuning.take.duur);
  });
  it('is te doen voor een handige speler', () => { let goed = 0; for (let k = 1; k <= 8; k++) if (beginner(AARD.handig, k * 31, 45, baan).tijd >= 45) goed++; expect(goed).toBeGreaterThanOrEqual(6); });
  it('elk icoon is vanaf de route lang genoeg te filmen', () => {
    const t = nieuweToestand(), a = nieuweActies(10), o = baan.opdrachten[0].doel; if (o.wat !== 'iconen') throw new Error('geen iconen');
    for (const naam of o.namen) {
      const l = vind(naam); let meters = 0; for (let s = 0; s < g.lengte; s += 2) {
        g.op(s, t.pos); if (t.pos.distanceTo(l.pos) > l.straal * 1.6 + 45) continue; t.yaw = Math.atan2(t.pos.x - l.pos.x, t.pos.z - l.pos.z); t.vel.set(0, 0, 0); const k = new Take(om, niets, baan.opdrachten); for (let i = 0; i < 130; i++) k.stap(t, a, DT, 99); if (k.s.kaders[naam] >= 1) meters += 2;
      }
      expect(meters, naam).toBeGreaterThanOrEqual(14); // ruim een seconde vliegen
    }
  });
});

/** Vliegt met de echte besturing naar een rij punten. `kijk` houdt de neus op een plek zolang dat kan. */
function vlieg(o: Take, t: Toestand, rij: Vector3[], { rem = 0, sec = 75, gas = false }: { rem?: number; sec?: number; gas?: boolean } = {}) {
  const a: Acties = nieuweActies(20); let i = 0;
  for (let n = 0; n < sec * 120 && i < rij.length; n++) {
    while (i < rij.length && Math.hypot(rij[i].x - t.pos.x, rij[i].z - t.pos.z) < 3) i++; const w3 = rij[Math.min(i, rij.length - 1)], w = Math.atan2(t.pos.x - w3.x, t.pos.z - w3.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
    a.bocht = Math.max(-1, Math.min(1, -d * 2.2)); a.hoogte = Math.max(-1, Math.min(1, (w3.y - t.pos.y) * 0.8)); a.rem = Math.max(rem, Math.min(1, Math.max(0, Math.abs(d) - 0.5) * 1.6)); a.gas = gas && Math.abs(d) < 0.25 ? 1 : 0; if (stap(t, a, om, DT)) return `klap bij ${t.pos.toArray().map(v => Math.round(v))}`; o.stap(t, a, DT, 99);
  }
  return '';
}
const nr = (o: Take, soort: string) => o.s.opdrachten[o.opdrachten.findIndex(x => x.soort === soort)], begin = (id: string) => { const { b, g } = spoor(id), o = new Take(om, niets, b.opdrachten), t = nieuweToestand(); zetNeer(t, b.start.pos, b.start.yaw, 8); return { b, g, o, t, rij: Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 5, new Vector3())) }; };

describe('de opdrachten', () => {
  it('elke route heeft er drie, van elk soort een, over plekken die bestaan', () => {
    expect(BANEN.map(b => b.id)).toEqual(['vinnen', 'laan', 'tuinen', 'snelweg', 'kernen', 'garage']); expect(new Set(LANDMARKS.map(l => l.naam)).size).toBe(LANDMARKS.length); expect(() => vind('Domtoren')).toThrow();
    for (const b of BANEN) { expect(b.opdrachten.map(o => o.soort)).toEqual(['iconen', 'precies', 'film']); for (const o of b.opdrachten) for (const m of merken(o)) { expect(Number.isFinite(m.pos.x + m.pos.y + m.pos.z)).toBe(true); expect(`${m.naam} ${m.tekst} ${o.tekst}`).not.toMatch(/Markt|carillon|toren|Gouwe|Turf|dit dak/); } }
  });
  it('elk pand is op minstens één route te filmen', () => {
    const t = nieuweToestand(), a = nieuweActies(10); for (const l of LANDMARKS) {
      const kan = BANEN.some(b => { const { g } = spoor(b.id); for (let s = 0; s < g.lengte; s += 5) { g.op(s, t.pos); if (t.pos.distanceTo(l.pos) > l.straal * 1.6 + 45) continue; t.yaw = Math.atan2(t.pos.x - l.pos.x, t.pos.z - l.pos.z); t.vel.set(0, 0, 0); const k = new Take(om, niets); for (let i = 0; i < 130; i++) k.stap(t, a, DT, 99); if (k.s.kaders[l.naam] >= 1) return true; } return false; }); expect(kan, l.naam).toBe(true);
    }
  });
  it('Vinnen: wie laag langs het water vliegt haalt het filmshot, en langs de gebogen noordgevel haal je de rakel', () => {
    const { o, t, rij } = begin('vinnen'); expect(vlieg(o, t, rij)).toBe(''); expect(nr(o, 'film').klaar).toBe(true);
    for (const [bij, haalt] of [[-0.6, true], [0.5, false]] as const) { // de drone houdt zelf een beetje afstand: stuur je licht naar de gevel, dan schuurt hij er een meter langs
      const k = new Take(om, niets, baanVan('vinnen').opdrachten), u = nieuweToestand(), gevel = [[20, 46.4], [8, 47.8], [-4, 49.4], [-16, 51.1], [-28, 53.4], [-40, 55.9], [-52, 59.6], [-64, 63.7], [-76, 69.2]].map(([x, y]) => p3(x, y + bij, 22)); zetNeer(u, p3(26, 47.2, 22), Math.PI * 0.5, 8); expect(vlieg(k, u, gevel)).toBe(''); expect(nr(k, 'precies').klaar).toBe(haalt);
    }
  });
  it('Laan: vol gas over de sloot, en dan omhoog met de Westvin in beeld', () => {
    const { o, t, rij } = begin('laan'), bocht = rij.findIndex(r => r.x < -176); expect(vlieg(o, t, rij.slice(0, bocht), { gas: true })).toBe(''); expect(nr(o, 'precies').klaar).toBe(true);
    expect(vlieg(o, t, [p3(-183, -8, 7), p3(-184, 2, 11), p3(-185, 10, 13)], { rem: 0.5 })).toBe(''); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('Tuinen: het spoor gaat onder de vergaderzalen door en stijgt op tot boven het atrium', () => { const { o, t, rij } = begin('tuinen'); expect(vlieg(o, t, rij)).toBe(''); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true); });
  it('Tuinen: naast of boven de vergaderzalen langs telt niet', () => { for (const [y, h] of [[60, 12], [48, 34]]) { const k = new Take(om, niets, baanVan('tuinen').opdrachten), t = nieuweToestand(); zetNeer(t, p3(62, y, h), Math.PI / 2, 10); expect(vlieg(k, t, [p3(20, y, h)])).toBe(''); expect(nr(k, 'precies').deel).toBe(0); } });
  it('Snelweg: met gas haal je de sprint, de onthulling en de hele ronde in één accu', () => {
    const { b, g, o, t, rij } = begin('snelweg'); expect(b.gas).toBe(true); expect(g.lengte / tuning.vlucht.kruis).toBeGreaterThan(tuning.take.duur); expect(vlieg(o, t, rij, { gas: true })).toBe(''); expect(o.tijd).toBeLessThan(tuning.take.duur); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('Daken: de duik hoort bij de route, en met de rem erop lukt het zweven', () => {
    const { o, t, rij } = begin('kernen'); expect(vlieg(o, t, rij)).toBe(''); expect(nr(o, 'film').klaar).toBe(true); expect(nr(o, 'precies').klaar).toBe(false);
    const k = begin('kernen'), top = k.rij.findIndex(r => r.x < 66 && r.y > 50); zetNeer(k.t, k.rij[top], Math.atan2(k.rij[top].x - k.rij[top + 1].x, k.rij[top].z - k.rij[top + 1].z), 8); expect(vlieg(k.o, k.t, k.rij.slice(top, top + 18), { rem: 1 })).toBe(''); expect(nr(k.o, 'precies').klaar).toBe(true);
  });
  it('Garage: binnen ga je vanzelf rustiger, en wie het spoor volgt haalt de drie gangen en het filmshot', () => {
    for (const [x, y, h, deel] of [[0, -60, 10, 1], [-46, -8, 8, 1], [-45.5, 12, 1.1, 0.6], [34.5, 30, 12, 0.6], [34.5, 20, 34, 1], [34.5, 30, 60, 1]] as const) expect(tempo(x, y, h), `${x}, ${y}, ${h}`).toBeCloseTo(deel); let was = 1; for (let y = -20; y < 6; y += 0.5) { const n = tempo(-46.5, y, 1.4); expect(n).toBeLessThanOrEqual(was); expect(was - n).toBeLessThan(0.05); was = n; } // voor de ingang remt hij geleidelijk af
    const { o, t, rij } = begin('garage'); expect(vlieg(o, t, rij)).toBe(''); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true); expect(o.tijd).toBeLessThan(60);
  });
  it('de knop die je nodig hebt klopt: gas over het water, de rem tussen de liftkernen', () => {
    const t = nieuweToestand(), zet = (x: number, y: number, h: number) => { t.pos.set(x, h, -y); return t; }, vers = () => [nieuweStand(), nieuweStand(), nieuweStand()], op = (id: string) => baanVan(id).opdrachten;
    expect(knopTip(op('snelweg'), vers(), zet(-8, 96, 2.3))).toBe('gas'); expect(knopTip(op('laan'), vers(), zet(-64, -64, 2.1))).toBe('gas'); expect(knopTip(op('kernen'), vers(), zet(44, 12, 53))).toBe('rem'); expect(knopTip(op('kernen'), vers(), zet(44, 12, 20))).toBe(null); expect(knopTip(op('vinnen'), vers(), zet(-8, 96, 2.3))).toBe(null);
  });
  it('het scorebord kent elke route, met de goede lengte en het aantal plekken om te filmen', () => {
    const map = 'supabase/migrations/', sql = readdirSync(map).sort().map(f => readFileSync(map + f, 'utf8')).filter(s => s.includes('function public.meld_score')).at(-1)!, check = sql.match(/check \(baan in \(([^)]*)\)\)/)![1];
    for (const b of BANEN) { const m = sql.match(new RegExp(`when '${b.id}' then (\\d+)`)); expect(m, b.id).not.toBeNull(); expect(Math.abs(+m![1] - spoor(b.id).g.lengte), b.id).toBeLessThan(6); expect(check).toContain(`'${b.id}'`); }
    expect(+sql.match(/'kernen'\) and kader > (\d+) \* 1250/)![1]).toBe(LANDMARKS.length); expect(+sql.match(/kader > (\d+) \* 1250/)![1]).toBeGreaterThan(LANDMARKS.length); // in Gouda zijn het er meer; het juiste aantal telt de test van Gouda na
  });
});

describe('straatnamen', () => {
  const namen = (id: string) => { const { g } = spoor(id), s = new Straatnaam(), v = new Vector3(), uit: string[] = []; for (let w = 0; w < g.lengte; w += 0.2) { g.op(w, p); g.op(w + 0.5, q); v.subVectors(q, p).setLength(12); const n = s.stap(p, v, om, 1 / 60); if (n) uit.push(n); } return uit; };
  it('noemt de straten waar je echt langs vliegt', () => { expect(namen('laan')).toEqual(['Laan van Langerhuize', 'Groenelaan', 'Laan van Langerhuize']); expect(namen('snelweg')).toContain('A9'); expect(namen('snelweg')).toContain('Burgemeester Boersweg'); });
});
