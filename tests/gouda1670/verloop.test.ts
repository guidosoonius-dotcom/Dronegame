// Het water is de klok: alles op tijd, niemand komt klem te zitten, en terugspoelen en herhalen laten hetzelfde zien.
import { Vector3 } from 'three';
import { beforeEach, describe, expect, it } from 'vitest';
import { nieuweActies } from '../../src/invoer/acties';
import { BANEN } from '../../src/route';
import { nieuweToestand, stap, zetNeer, type Toestand } from '../../src/sim/vlucht';
import { rondeLijn } from '../../src/spel/gids';
import { hangLichtjes } from '../../src/spel/lichtjes';
import { VERLOOP, type Voorval } from '../../src/spel/verloop';
import { BEGINT, rug } from '../../src/gouda1670/spel/verloop';
import { BIJBOOG, HAVENVLOOT, hetSchip, MAAT, VAART, VLOOT } from '../../src/gouda1670/stad/schepen';
import { DEUR, inSluis, SLUIS } from '../../src/gouda1670/stad/sluis';
import { krimp, SLAGEN, SLUITEN, TIJ, TIJDPOORT, TONEEL } from '../../src/gouda1670/stad/toneel';
import { toen as om } from './hulp';

const V = VERLOOP!, DT = 1 / 120, baan = BANEN[0], lichtjes = hangLichtjes(om, baan), p = new Vector3(), weg = new Vector3();
/** Volgt het spoor en laat het verhaal meelopen. Met `stunts` wacht het water bij elke stunt, net als in het spel. Tussen `van` en `tot` meter staat de rem op `rem`. */
function vlieg(o: { stunts?: boolean; rem?: number; van?: number; tot?: number; elke?: (t: Toestand, tijd: number, s: number) => void } = {}) {
  const g = rondeLijn(lichtjes, baan), t = nieuweToestand(), a = nieuweActies(28), was = new Vector3(), gebeurd: { v: Voorval; tijd: number; s: number }[] = [], knap: { naam: string; punten: number }[] = [], langs = { schip: 99, dek: 99, duwen: 0 }, deur = { dicht: 9, hoog: 0 };
  let klok = 0, tijd = 0, door = -1; zetNeer(t, baan.start.pos, baan.start.yaw); V.begin();
  while (klok < baan.accu + 2 && door < 0) {
    g.hef = V.hef ?? null; g.volg(t.pos); g.op(g.s + 9, p); const w = Math.atan2(t.pos.x - p.x, t.pos.z - p.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw)); a.bocht = Math.max(-1, Math.min(1, -d * 2)); a.hoogte = Math.max(-1, Math.min(1, (p.y - t.pos.y) * 0.5)); a.rem = g.s > (o.van ?? 1e9) && g.s < (o.tot ?? 1e9) ? (o.rem ?? 1) : 0;
    for (let i = 0; i < 4; i++) {
      was.copy(t.pos); expect(stap(t, a, om, DT), `klap na ${tijd.toFixed(1)} s, ${g.s} m`).toBeFalsy(); tijd += DT; klok += DT; if (V.duw(t)) langs.duwen++; for (const v of V.stap(g.s, tijd, klok / baan.accu)) gebeurd.push({ v, tijd, s: g.s });
      const k = V.knap(t); if (k) { knap.push(k); if (o.stunts) klok = Math.max(0, klok - V.winst); } if (V.door(was, t.pos)) { door = tijd; break; }
      const [u, z] = inSluis(t.pos.x, -t.pos.z); if (Math.abs(z) < 3 && Math.abs(u - SLUIS.spil) < 0.4) { deur.dicht = Math.min(deur.dicht, TONEEL.deur); deur.hoog = Math.max(deur.hoog, t.pos.y); }
    }
    const [x, y, h] = hetSchip(), dx = t.pos.x - x, dy = -t.pos.z - y, u = dx * Math.cos(h) + dy * Math.sin(h), z = -dx * Math.sin(h) + dy * Math.cos(h); langs.schip = Math.min(langs.schip, Math.hypot(dx, dy)); if (Math.abs(z) < 1.7 && Math.abs(u) < 7) langs.dek = Math.min(langs.dek, t.pos.y - rug(u)); o.elke?.(t, tijd, g.s);
  }
  return { gebeurd, door, klok, langs, deur, g, knap };
}
beforeEach(() => V.begin());

describe('het verhaal van 1670', () => {
  const r = vlieg(), DELEN = ['mast', 'boog', 'eb', 'raam', 'vloed', 'vis', 'sluis', 'haven', 'kerk', 'waag', 'markt', 'open', 'nest'];
  it('vertelt alles op volgorde', () => { expect(r.gebeurd.map(x => x.v.naam).filter(n => !['tik', 'slag', 'touw', 'twaalf'].includes(n))).toEqual(DELEN); });
  it('wie alleen de lijn volgt komt in de laatste tien tellen aan, en haalt het nog net', () => { expect(r.door).toBeGreaterThan(0); expect(r.klok).toBeGreaterThan(baan.accu - SLAGEN); expect(r.klok).toBeLessThan(baan.accu - 4); });
  it('elke stunt telt één keer en laat het water wachten: dan ben je ruim op tijd', () => { const m = vlieg({ stunts: true }); expect(new Set(m.knap.map(k => k.naam)).size).toBe(m.knap.length); expect(m.knap.length).toBeGreaterThanOrEqual(5); expect(m.klok).toBeLessThan(baan.accu - SLAGEN); expect(m.klok).toBeGreaterThan(baan.accu * 0.75); expect(m.gebeurd.some(x => x.v.naam === 'slag')).toBe(false); });
  it('zegt bij elk deel of je voor of achter ligt', () => { expect(r.gebeurd.filter(x => x.v.briefje).map(x => x.v.naam)).toEqual(['raam', 'vis', 'kerk', 'waag', 'open']); V.begin(); const laat = V.stap(BEGINT.raam, 60, 60 / baan.accu).find(v => v.naam === 'raam')!; expect(laat.briefje![1]).toBe(false); });
  it('geeft elk deel de tijd: minstens zes tellen tussen twee titels, en twee tussen twee meldingen', () => { const k = (f: (v: Voorval) => unknown) => r.gebeurd.filter(x => f(x.v)).map(x => x.tijd), t = k(v => v.kop), m = k(v => v.meld && v.naam !== 'touw'); for (let i = 1; i < t.length; i++) expect(t[i] - t[i - 1], `titel ${i}`).toBeGreaterThan(6); for (let i = 1; i < m.length; i++) expect(m[i] - m[i - 1], `melding ${i}`).toBeGreaterThan(2); });
  it('geen titel in de Waag: daar heb je je ogen nodig', () => { for (const x of r.gebeurd) if (x.v.kop) expect(x.s > 1596 && x.s < 1632, x.v.naam).toBe(false); });
});

describe('het schip', () => {
  it('is tegelijk met jou bij de boog, en je scheert over het dek zonder het te raken', () => { const r = vlieg(); expect(r.langs.schip).toBeLessThan(3); expect(r.langs.dek).toBeGreaterThan(0.5); expect(r.langs.duwen).toBe(0); });
  it('wacht op wie treuzelt: ook dan vaar je samen door de boog', () => { let bij = 99; vlieg({ rem: 0.6, van: 20, tot: 190, elke: (_, __, s) => { if (s > 165 && s < 189) bij = Math.min(bij, Math.abs(TONEEL.schip - BIJBOOG)); } }); expect(bij).toBeLessThan(14); });
  it('vaart zonder sprongen en nooit achteruit', () => { let was = -1, tijd = -1; vlieg({ elke: (_, t) => { if (tijd >= 0) { const d = TONEEL.schip - was; expect(d).toBeGreaterThanOrEqual(-1e-6); expect(d / (t - tijd)).toBeLessThan(6.5); } was = TONEEL.schip; tijd = t; } }); });
  it('raakt geen schip aan de kade', () => {
    const fout: string[] = [], L = MAAT.kaag.L, B = MAAT.kaag.B; for (let s = 0; s < VAART.lang; s += 1) { TONEEL.schip = s; const [x, y, h] = hetSchip(); for (const l of [...VLOOT, ...HAVENVLOOT]) { const m = MAAT[l.soort], dx = x - l.x, dy = y - l.y; if (Math.hypot(dx, dy) > 20) continue; for (const u of [-0.45, -0.25, 0, 0.25, 0.45]) { const a = dx + Math.cos(h) * u * L, b = dy + Math.sin(h) * u * L, lang = a * Math.cos(l.hoek) + b * Math.sin(l.hoek), dwars = Math.abs(-a * Math.sin(l.hoek) + b * Math.cos(l.hoek)); if (Math.abs(lang) < m.L / 2 && dwars < m.B / 2 + (B / 2) * (1 - (2 * u) ** 4)) fout.push(`${s} m: ${l.soort} bij ${l.x}, ${l.y}`); } } } expect(fout).toEqual([]);
  });
  it('strijkt de mast op tijd: voor de brug ligt hij plat', () => { let plat = -1; vlieg({ elke: () => { if (plat < 0 && TONEEL.mast > 0.97) plat = TONEEL.schip; } }); expect(plat).toBeGreaterThan(10); expect(plat).toBeLessThan(31); });
});

describe('de Donkere Sluis', () => {
  it('gaat dicht terwijl jij eraan komt, maar wie doorvliegt haalt het', () => { const r = vlieg(); expect(r.deur.dicht).toBeGreaterThan(0.25); expect(r.deur.dicht).toBeLessThan(SLUITEN.over); expect(r.deur.hoog).toBeLessThan(DEUR.top); expect(r.knap.some(k => k.punten === 300)).toBe(true); });
  it('wie te laat is vliegt over de straat heen, zonder klap, en komt gewoon verder', () => { const r = vlieg({ stunts: true, rem: 1, van: 700, tot: 985 }); expect(r.gebeurd.find(x => x.v.naam === 'sluis')!.v.meld).toMatch(/Te laat|Too late/); expect(r.deur.dicht).toBe(1); expect(r.deur.hoog).toBeGreaterThan(4.5); expect(r.gebeurd.some(x => x.v.naam === 'haven')).toBe(true); });
  it('wie in het gewelf treuzelt krijgt de deuren niet tegen zich aan: de sluiswachter wacht op een kier', () => { const r = vlieg({ stunts: true, rem: 1, van: 1000, tot: 1080 }); expect(r.deur.dicht).toBeLessThanOrEqual(SLUITEN.over + 0.02); expect(r.deur.dicht).toBeGreaterThan(0.58); expect(r.knap.some(k => k.punten === 500)).toBe(true); expect(TONEEL.deur).toBe(1); });
});

describe('het water', () => {
  it('stijgt van eb naar vloed, zakt nooit en wacht bij een stunt', () => { let was = TIJ.eb - 1, sprong = 0; vlieg({ stunts: true, elke: () => { const d = TONEEL.haven - was; if (was > TIJ.eb - 1) { expect(d).toBeGreaterThanOrEqual(-1e-6); sprong = Math.max(sprong, d); } was = TONEEL.haven; } }); expect(sprong).toBeLessThan(0.05); V.begin(); V.stap(0, 0, 0); expect(TONEEL.haven).toBeCloseTo(TIJ.eb, 1); V.stap(0, 1, 1); expect(TONEEL.haven).toBeCloseTo(TIJ.vloed, 1); });
  it('telt af in voeten', () => { const n = (d: number) => Number(V.klok(d).replace(',', '.').match(/[\d.]+/)![0]); expect(n(0)).toBeCloseTo((TIJ.vloed - TIJ.eb) / 0.314, 0); expect(n(1)).toBe(0); for (let d = 0; d < 1; d += 0.05) expect(n(d)).toBeGreaterThanOrEqual(n(d + 0.05)); });
  it('tikt in het laatste stuk en telt daarna af van tien naar een', () => {
    const uit: { v: Voorval; t: number }[] = []; for (let t = 0; t <= baan.accu + 2; t += DT) for (const v of V.stap(BEGINT.open, t, Math.min(1, t / baan.accu))) uit.push({ v, t });
    const slag = uit.filter(x => x.v.naam === 'slag'), tik = uit.filter(x => x.v.naam === 'tik'), dicht = uit.find(x => x.v.naam === 'dicht')!; expect(slag.map(x => x.v.tel)).toEqual(Array.from({ length: SLAGEN }, (_, i) => SLAGEN - i)); for (let i = 1; i < slag.length; i++) expect(slag[i].t - slag[i - 1].t).toBeCloseTo(1, 1); expect(dicht.t).toBeGreaterThan(slag.at(-1)!.t);
    expect(tik.length).toBeGreaterThan(10); for (let i = 1; i < tik.length; i++) expect(tik[i].t - tik[i - 1].t).toBeGreaterThan(0.99); expect(tik.at(-1)!.t).toBeLessThan(slag[0].t);
  });
  it('in de laatste tien tellen levert een stunt niets meer op', () => { V.stap(BEGINT.markt, 80, 0.7); expect(V.winst).toBe(3); V.stap(BEGINT.markt, 151, 1 - (SLAGEN - 1) / baan.accu); expect(V.winst).toBe(0); });
});

describe('de tijdpoort', () => {
  it('gaat ook open voor wie treuzelt', () => { const uit: Voorval[] = []; for (let t = 0; t <= 158; t += 0.1) uit.push(...V.stap(0, t, t / baan.accu)); expect(uit.some(v => v.naam === 'open')).toBe(true); });
  it('krimpt bij elke tel, maar je past er tot het eind door', () => { let was = 9; for (let t = 0; t < baan.accu; t += 0.1) { V.stap(BEGINT.open, t, t / baan.accu); const k = krimp(); expect(k).toBeLessThanOrEqual(was + 1e-6); was = k; } expect(was).toBeLessThan(0.65); expect(was * TIJDPOORT.straal).toBeGreaterThan(0.9); });
  it('laat je alleen door als hij open is', () => {
    const P = TIJDPOORT, a = new Vector3(P.x - P.naar[0] * 2, P.h, -(P.y - P.naar[1] * 2)), b = new Vector3(P.x + P.naar[0] * 2, P.h, -(P.y + P.naar[1] * 2)), langs = new Vector3(6, 0, 0); expect(V.door(a, b)).toBe(false); V.stap(0, 142, 0.885); V.stap(0, 144, 0.9); expect(V.door(a, b)).toBe(true); expect(V.door(b, a)).toBe(true); expect(V.door(a.clone().add(langs), b.clone().add(langs))).toBe(false); V.stap(0, 160, 1); expect(V.door(a, b)).toBe(false);
  });
  it('hangt vrij van de gevels', () => { for (let i = 0; i < 12; i++) { const h = (i / 12) * Math.PI * 2, c = Math.cos(h) * TIJDPOORT.straal; expect(om.afstand(new Vector3(TIJDPOORT.x + TIJDPOORT.naar[1] * c, TIJDPOORT.h + Math.sin(h) * TIJDPOORT.straal, -(TIJDPOORT.y - TIJDPOORT.naar[0] * c)), weg)).toBeGreaterThan(0.3); } });
});

describe('terugspoelen en herhalen', () => {
  it('draait terug wat er na dat moment begon, en laat het daarna opnieuw gebeuren', () => { for (let t = 0; t < 84; t += 0.25) V.stap(Math.min(990, t * 11.9), t, t / baan.accu); expect(TONEEL.hijs).toBeGreaterThan(0); V.terug(70, 70 / baan.accu); expect(TONEEL.hijs).toBe(-1); expect(TONEEL.deur).toBe(0); let weer = ''; for (let t = 70; t < 90 && !weer; t += 0.25) weer = V.stap(Math.min(990, t * 11.9), t, t / baan.accu).find(v => v.naam === 'sluis')?.naam ?? ''; expect(weer).toBe('sluis'); });
  it('wie in de laatste tien tellen terugspoelt hoort de gemiste tellen opnieuw, en niet dubbel', () => { const n = (t: number) => V.stap(BEGINT.open, t, t / baan.accu).filter(v => v.naam === 'slag').map(v => v.tel); for (let t = 140; t < 153.2; t += 0.1) n(t); V.terug(151.5, 151.5 / baan.accu); const weer: unknown[] = []; for (let t = 151.5; t < 154.2; t += 0.1) weer.push(...n(t)); expect(weer).toEqual([8, 7, 6]); });
  it('toont in de herhaling op elk moment dezelfde stand en hetzelfde licht', () => {
    for (const o of [{}, { stunts: true, rem: 1, van: 1000, tot: 1080 }]) { const foto: [number, string, number][] = []; const r = vlieg({ ...o, elke: (_, tijd) => { if (Math.floor(tijd) % 7 === 0) foto.push([tijd, JSON.stringify(TONEEL), V.licht(tijd)]); } }); expect(r.door).toBeGreaterThan(0); for (const [tijd, stand, licht] of foto) { V.toon(tijd); const toen = JSON.parse(stand) as typeof TONEEL; for (const k of ['schip', 'mast', 'hijs', 'nest', 'poort', 'open', 'deur', 'haven'] as const) expect(Math.abs(TONEEL[k] - toen[k]), `${k} op ${tijd.toFixed(1)} s`).toBeLessThan(0.03); for (let i = 0; i < 6; i++) expect(TONEEL.zwaai[i]).toBeCloseTo(toen.zwaai[i], 4); expect(V.licht(tijd)).toBeCloseTo(licht, 1); } }
  });
  it('wordt het alleen maar lichter, en nooit met een sprong', () => { const r = vlieg(); let was = 0; for (let t = 0; t < r.door; t += 0.1) { const l = V.licht(t); expect(l).toBeGreaterThanOrEqual(was - 0.004); expect(l - was).toBeLessThan(0.012); was = l; } expect(was).toBeGreaterThan(0.9); });
  it('zonder vlucht is er geen verhaal', () => { V.rust(); expect(TONEEL.aan).toBe(false); expect(TONEEL.hijs).toBe(-1); expect(V.hef ?? null).toBe(null); });
});
