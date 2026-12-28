import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { nieuweActies, type Acties } from '../src/invoer/acties';
import { haalOver } from '../src/opslag';
import { BANEN, baanVan } from '../src/route';
import { nieuweToestand, stap, zetNeer, type Omgeving, type Toestand } from '../src/sim/vlucht';
import { rondeLijn } from '../src/spel/gids';
import { hangLichtjes } from '../src/spel/lichtjes';
import { readdirSync, readFileSync } from 'node:fs';
import { knopTip, merken, nieuweStand, stapOpdracht, type Doel, type Kijk, type OpStand } from '../src/spel/opdrachten';
import { LANDMARKS, vind } from '../src/spel/panden';
import { Take } from '../src/spel/take';
import { terug as inKerk } from '../src/stad/sintjan';
import { tuning } from '../src/tuning';
import { gouda } from './hulp';

const DT = 1 / 120, niets = new Float32Array(), leeg: Omgeving = { afstand: (_, u) => { u.set(0, 1, 0); return 14; }, kijk: (_, __, m) => m };
const doel = <W extends Doel['wat']>(baan: string, wat: W) => { const o = baanVan(baan).opdrachten.find(x => x.doel.wat === wat)!; return { o, d: o.doel as Extract<Doel, { wat: W }> }; };
/** Voert een opdracht een rij plekken (oost, noord, hoog) en geeft de stand terug. */
function langs(o: ReturnType<typeof doel>['o'], rij: [number, number, number][], extra: Partial<Kijk> = {}, s: OpStand = nieuweStand()) {
  const t = nieuweToestand(); let vorig: Vector3 | null = null, tijd = 0; const gemeld: string[] = [];
  for (const [x, y, z] of rij) { t.pos.set(x, z, -y); const weg = vorig ? vorig.distanceTo(t.pos) : 0; vorig = t.pos.clone(); tijd += weg / 10 || 0.05; const m = stapOpdracht(o, s, { t, tijd, weg, gefilmd: () => false, inBeeld: () => false, ...extra }); if (m !== null) gemeld.push(m); }
  return { s, gemeld };
}
const recht = (a: readonly [number, number], b: readonly [number, number], hoog: number, van = -0.1, tot = 1.1): [number, number, number][] => Array.from({ length: 61 }, (_, i) => { const u = van + ((tot - van) * i) / 60; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, hoog]; });

describe('de opdrachten', () => {
  it('elke route heeft er drie, van elk soort een, over plekken die bestaan', () => {
    expect(BANEN.map(b => b.id)).toEqual(['gracht', 'haven', 'kleiweg', 'turfmarkt', 'daken', 'groeneweg', 'stegen', 'sintjan', 'chocola']);
    for (const b of BANEN) { expect(b.opdrachten.map(o => o.soort)).toEqual(['iconen', 'precies', 'film']); for (const o of b.opdrachten) for (const m of merken(o)) { expect(m.open).toBe(true); expect(Number.isFinite(m.pos.x + m.pos.y + m.pos.z)).toBe(true); } }
    expect(new Set(LANDMARKS.map(l => l.naam)).size).toBe(LANDMARKS.length); expect(() => vind('Domtoren')).toThrow();
  });
  it('iconen: telt mee met wat je filmt en meldt elke stap', () => {
    const { o } = doel('gracht', 'iconen'), s = nieuweStand(), al = new Set<string>(), kijk = () => langs(o, [[0, 0, 9]], { gefilmd: n => al.has(n) }, s).gemeld;
    expect(kijk()).toEqual([]); al.add('De Waag'); expect(kijk()).toEqual(['1 van 3 iconen']); expect(kijk()).toEqual([]); al.add('Gouwekerk'); expect(kijk()).toEqual([]);
    expect(merken(o, s, n => al.has(n)).filter(m => m.open).map(m => m.naam)).toEqual(['Stadhuis', 'De Zalm']); al.add('Stadhuis').add('De Zalm'); expect(kijk()).toEqual(['']); expect(s.klaar).toBe(true); expect(kijk()).toEqual([]);
  });
  it('steeg: van voor tot achter telt, omkeren of overvliegen niet', () => {
    const { o, d } = doel('stegen', 'stegen'), [een, twee] = d.stegen; expect(langs(o, recht(een.a, een.b, 3)).s.deel).toBe(0.5); expect(langs(o, recht(een.b, een.a, 3)).s.deel).toBe(0.5);
    expect(langs(o, [...recht(een.a, een.b, 3, -0.1, 0.6), ...recht(een.b, een.a, 3, 0.4, 1.1)]).s.deel).toBe(0); expect(langs(o, recht(een.a, een.b, 16)).s.deel).toBe(0); expect(langs(o, recht(een.a, een.b, 3, 0.5, 1.1)).s.deel).toBe(0);
    const { s, gemeld } = langs(o, [...recht(een.a, een.b, 3), ...recht(twee.a, twee.b, 4)]); expect(s.klaar).toBe(true); expect(gemeld).toEqual(['Stoofsteeg, 1 van 2', '']);
  });
  it('onder het dak door: alleen laag en in één keer', () => {
    const { o, d } = doel('haven', 'onder'); for (const v of d.vakken) {
      const l = Math.hypot(v.b[0] - v.a[0], v.b[1] - v.a[1]), nx = (-(v.b[1] - v.a[1]) / l) * v.diep * 0.5, ny = ((v.b[0] - v.a[0]) / l) * v.diep * 0.5, a: [number, number] = [v.a[0] + nx, v.a[1] + ny], b: [number, number] = [v.b[0] + nx, v.b[1] + ny];
      expect(langs(o, recht(a, b, 1.7)).s.klaar).toBe(true); expect(langs(o, recht(a, b, 5)).s.klaar).toBe(false); expect(langs(o, [...recht(a, b, 1.7, 0.1, 0.5), ...recht(a, b, 4, 0.5, 0.6), ...recht(a, b, 1.7, 0.6, 1)]).s.klaar).toBe(false);
      expect(langs(o, recht([v.a[0] - nx, v.a[1] - ny], [v.b[0] - nx, v.b[1] - ny], 1.7)).s.klaar).toBe(false); // ernaast, over straat
    }
  });
  it('rondje: een hele cirkel, links- of rechtsom, zonder te ver weg te gaan', () => {
    const { o, d } = doel('gracht', 'rondje'), cirkel = (graden: number, r = 22): [number, number, number][] => Array.from({ length: Math.abs(graden) / 5 + 1 }, (_, i) => { const a = (Math.sign(graden) * i * 5 * Math.PI) / 180; return [d.x + Math.cos(a) * r, -(d.z + Math.sin(a) * r), 38]; });
    expect(langs(o, cirkel(360)).s.klaar).toBe(true); expect(langs(o, cirkel(-360)).s.klaar).toBe(true); expect(langs(o, cirkel(300)).s.klaar).toBe(false); expect(langs(o, cirkel(360, 40)).s.deel).toBe(0);
    expect(langs(o, [...cirkel(200), ...cirkel(200).reverse(), ...cirkel(200)]).s.klaar).toBe(false); // heen en weer is geen rondje
  });
  it('onthulling: eerst de steeg uit, dan snel het Stadhuis in beeld', () => {
    const { o, d } = doel('stegen', 'onthulling'), steeg = recht(d.steeg.a, d.steeg.b, 4, 0, 1), buiten = (n: number): [number, number, number][] => Array.from({ length: n }, (_, i) => [26 - i, -38, 5]);
    expect(langs(o, steeg).s.klaar).toBe(false); expect(langs(o, buiten(5), { inBeeld: n => n === 'Stadhuis' }).s.klaar).toBe(false); // wie niet uit de steeg komt, onthult niets
    const t = nieuweToestand(), z = nieuweStand(); let tijd = 0; const zet = (x: number, y: number, dt: number, zie: boolean) => { t.pos.set(x, 4, -y); tijd += dt; return stapOpdracht(o, z, { t, tijd, weg: dt * 10, gefilmd: () => false, inBeeld: () => zie }); };
    for (const [x, y] of steeg) zet(x, y, 0.05, true); expect(z.klaar).toBe(false); zet(24, -36, 2, false); expect(zet(22, -30, 1, true)).toBe(''); expect(z.klaar).toBe(true);
    const laat = nieuweStand(); tijd = 0; for (const [x, y] of steeg) { t.pos.set(x, 4, -y); tijd += 0.05; stapOpdracht(o, laat, { t, tijd, weg: 0.5, gefilmd: () => false, inBeeld: () => false }); } t.pos.set(20, 5, 30); stapOpdracht(o, laat, { t, tijd: tijd + d.sec + 1, weg: 1, gefilmd: () => false, inBeeld: () => true }); expect(laat.klaar).toBe(false);
  });
  it('omhoog: van laag naar hoog, op tijd en met het pand in beeld', () => {
    const { o, d } = doel('haven', 'kraan'), klim = (van: number, tot: number, traag = 1): [number, number, number][] => Array.from({ length: 41 }, (_, i) => [-92 + i * 0.4 * traag, -212 - i * 0.4 * traag, van + ((tot - van) * i) / 40]), zie = { inBeeld: (n: string) => n === d.toon };
    expect(langs(o, klim(3, 26), zie).s.klaar).toBe(true); expect(langs(o, klim(3, 26)).s.klaar).toBe(false); expect(langs(o, klim(9, 26), zie).s.klaar).toBe(false); expect(langs(o, klim(3, 26, 8), zie).s.klaar).toBe(false);
  });
  /** Vliegt recht van a naar b met een vaste snelheid, `sec` lang op dezelfde hoogte. */
  const hard = (o: ReturnType<typeof doel>['o'], a: readonly [number, number], b: readonly [number, number], hoog: number, snel: number, sec: number, s = nieuweStand(), begin = 0, extra: Partial<Kijk> = {}) => {
    const t = nieuweToestand(), l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; t.vel.set(dx * snel, 0, -dy * snel);
    for (let i = 0; i < sec * 30; i++) { const w = (i * snel) / 30; t.pos.set(a[0] + dx * w, hoog, -(a[1] + dy * w)); stapOpdracht(o, s, { t, tijd: begin + i / 30, weg: snel / 30, gefilmd: () => false, inBeeld: () => false, ...extra }); } return s;
  };
  it('de knop die je nodig hebt klopt: gas boven het rechte water, de rem bij het carillon, en anders niets', () => {
    const t = nieuweToestand(), zet = (x: number, y: number, z: number) => { t.pos.set(x, z, -y); return t; }, T = baanVan('turfmarkt').opdrachten, D = baanVan('daken').opdrachten, vers = () => [nieuweStand(), nieuweStand(), nieuweStand()], [, a, b] = doel('turfmarkt', 'sprint').d.langs[0], z = doel('daken', 'zweef').d;
    expect(knopTip(T, vers(), zet((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2))).toBe('gas'); expect(knopTip(T, vers(), zet((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 14))).toBe(null); const af = vers(); af[1].klaar = true; expect(knopTip(T, af, zet((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2))).toBe(null);
    expect(knopTip(D, vers(), zet(z.x - 20, -z.z + 10, 34))).toBe('rem'); expect(knopTip(D, vers(), zet(z.x - 20, -z.z + 10, 6))).toBe(null); expect(knopTip(baanVan('gracht').opdrachten, vers(), zet(0, 0, 2))).toBe(null);
  });
  it('het scorebord kent elke route, met de goede lengte en het aantal plekken om te filmen', () => {
    const map = 'supabase/migrations/', sql = readdirSync(map).sort().map(f => readFileSync(map + f, 'utf8')).filter(s => s.includes('function public.meld_score')).at(-1)!, check = sql.match(/check \(baan in \(([^)]*)\)\)/)![1];
    for (const b of BANEN) { const m = sql.match(new RegExp(`when '${b.id}' then (\\d+)`)); expect(m, b.id).not.toBeNull(); expect(Math.abs(+m![1] - rondeLijn(hangLichtjes(gouda, b), b).lengte), b.id).toBeLessThan(6); expect(check).toContain(`'${b.id}'`); }
    expect(+sql.match(/kader > (\d+) \* 1250/)![1]).toBe(LANDMARKS.length);
  });
  it('sprint: aan één stuk hard en laag over het water, een klein haperingetje mag', () => {
    const { o, d } = doel('turfmarkt', 'sprint'), [, a, b, c] = d.langs[0], n = d.meters / 19; expect(d.snel).toBeGreaterThan(tuning.vlucht.kruis + 2); expect(d.snel).toBeLessThan(tuning.vlucht.top - 2); // zonder gas lukt het niet
    expect(hard(o, b, c, 2.4, 19, n * 0.8).deel).toBeGreaterThan(0.7); expect(hard(o, a, b, 2.4, 12, 9).deel).toBe(0); expect(hard(o, a, b, 9, 19, 5).deel).toBe(0); expect(hard(o, [a[0], a[1] + 40], [b[0], b[1] + 40], 2.4, 19, 5).deel).toBe(0); // te traag, te hoog, over de daken
    const s = hard(o, a, b, 2.4, 19, 5); hard(o, b, c, 2.4, 13, 0.4, s, 5); expect(s.deel).toBeGreaterThan(0.6); hard(o, b, c, 2.4, 19, 4, s, 5.4); expect(s.klaar).toBe(true); const z = hard(o, a, b, 2.4, 19, 5); hard(o, b, c, 2.4, 13, 1.2, z, 5); expect(z.deel).toBe(0);
  });
  it('volgen: laag langs de Gouwe en de toren niet uit beeld verliezen', () => {
    const { o, d } = doel('turfmarkt', 'volg'), [, a, b, c] = d.langs, ver: number[] = [], zie = { inBeeld: (n: string, m?: number) => { ver.push(m ?? 0); return n === 'Gouwekerk'; } }, s = hard(o, a, b, 3, 12, 7, nieuweStand(), 0, zie); expect(s.klaar).toBe(true); expect(ver[0]).toBe(d.ver); // tot ver voorbij waar je een gewoon icoon nog filmt
    expect(hard(o, a, b, 3, 12, 6.2).deel).toBe(0); expect(hard(o, b, c, 12, 12, 6.2, nieuweStand(), 0, zie).deel).toBe(0);
  });
  it('zweven: alleen met de rem lukt het om lang genoeg bij het carillon te blijven', () => {
    const { o, d } = doel('daken', 'zweef'), bij: [number, number] = [d.x - 20, -d.z + 18], op: [number, number] = [d.x - 20, -d.z - 60]; expect(d.traag).toBeGreaterThan(tuning.vlucht.traag + 1); expect(d.traag).toBeLessThan(tuning.vlucht.kruis - 3);
    expect(hard(o, bij, op, 38, 6.2, d.sec + 0.3).klaar).toBe(true); expect(hard(o, bij, op, 38, 12, 3).deel).toBe(0); expect(hard(o, bij, op, 20, 6.2, 6).deel).toBe(0); expect(hard(o, [bij[0] - 60, bij[1]], op, 38, 6.2, 4).deel).toBe(0);
  });
  it('duiken: van boven de daken naar de Markt, op tijd en met het Stadhuis in beeld', () => {
    const { o, d } = doel('daken', 'duik'), val = (van: number, tot: number, traag = 1): [number, number, number][] => Array.from({ length: 41 }, (_, i) => [64, 90 - i * traag, van + ((tot - van) * i) / 40]), zie = { inBeeld: (n: string) => n === d.toon };
    expect(langs(o, val(23, 7), zie).s.klaar).toBe(true); expect(langs(o, val(23, 7)).s.klaar).toBe(false); expect(langs(o, val(18, 6), zie).s.klaar).toBe(false); expect(langs(o, val(23, 7, 4), zie).s.klaar).toBe(false);
  });
});

/** Vliegt met de echte besturing naar een rij punten. */
function vlieg(o: Take, t: Toestand, rij: Vector3[], rem = 0, sec = 40, gas = false) {
  const a: Acties = nieuweActies(20); let i = 0, klap = 0;
  for (let n = 0; n < sec * 120 && i < rij.length; n++) {
    while (i < rij.length && Math.hypot(rij[i].x - t.pos.x, rij[i].z - t.pos.z) < 3) i++; const q = rij[Math.min(i, rij.length - 1)], w = Math.atan2(t.pos.x - q.x, t.pos.z - q.z), d = Math.atan2(Math.sin(w - t.yaw), Math.cos(w - t.yaw));
    a.bocht = Math.max(-1, Math.min(1, -d * 2.2)); a.hoogte = Math.max(-1, Math.min(1, (q.y - t.pos.y) * 0.8)); a.rem = Math.max(rem, Math.min(1, Math.max(0, Math.abs(d) - 0.5) * 1.6)); a.gas = gas && Math.abs(d) < 0.25 ? 1 : 0; if (stap(t, a, gouda, DT)) { klap++; break; } o.stap(t, a, DT, 99);
  }
  return klap;
}
const p3 = (x: number, y: number, z: number) => new Vector3(x, z, -y), nr = (o: Take, soort: string) => o.s.opdrachten[o.opdrachten.findIndex(x => x.soort === soort)];

describe('de opdrachten in de echte stad', () => {
  it.each(BANEN)('$naam: elk icoon is vanaf de route lang genoeg te filmen', b => {
    const g = rondeLijn(hangLichtjes(gouda, b), b), t = nieuweToestand(), a = nieuweActies(10), o = b.opdrachten[0].doel; if (o.wat !== 'iconen') throw new Error('geen iconen');
    for (const naam of o.namen) {
      const l = vind(naam); let meters = 0; for (let s = 0; s < g.lengte; s += 2) {
        g.op(s, t.pos); if (t.pos.distanceTo(l.pos) > l.straal * 1.6 + 45) continue; t.yaw = Math.atan2(t.pos.x - l.pos.x, t.pos.z - l.pos.z); t.vel.set(0, 0, 0); const k = new Take(gouda, niets, b.opdrachten); for (let i = 0; i < 130; i++) k.stap(t, a, DT, 99); if (k.s.kaders[naam] >= 1) meters += 2;
      }
      expect(meters, naam).toBeGreaterThanOrEqual(14); // ruim een seconde vliegen
    }
  });
  it('Gracht en Markt: een rondje om de toren past boven het kerkdak', () => {
    const b = baanVan('gracht'), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(); zetNeer(t, p3(49, -52, 27), Math.PI, 10);
    expect(vlieg(o, t, [p3(40, -62, 31), ...Array.from({ length: 16 }, (_, i) => { const a = Math.PI * 0.62 + (i * Math.PI) / 7; return p3(49.3 + Math.cos(a) * 19, -84.9 + Math.sin(a) * 19, 38); })])).toBe(0); expect(nr(o, 'film').klaar).toBe(true); expect(o.s.bonus).toBe(tuning.take.opdracht);
  });
  it('Haven: onder het dak van de Visbanken door zonder iets te raken', () => {
    const b = baanVan('haven'), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(), a = [-31.6 - 1.2, -182.1 + 1.2], e = [-43.9 - 1.2, -194.4 + 1.2], dx = (e[0] - a[0]) / 17.4, dy = (e[1] - a[1]) / 17.4; zetNeer(t, p3(a[0] - dx * 7, a[1] - dy * 7, 1.7), Math.atan2(-dx, dy), 7);
    expect(vlieg(o, t, Array.from({ length: 14 }, (_, i) => p3(a[0] + dx * i * 2, a[1] + dy * i * 2, 1.7)), 0.55)).toBe(0); expect(nr(o, 'precies').klaar).toBe(true);
  });
  it('Haven: van het water omhoog met de Gouwekerk in beeld', () => {
    const b = baanVan('haven'), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(); zetNeer(t, p3(-72, -207, 2.4), Math.PI * 0.64, 9);
    expect(vlieg(o, t, [p3(-84, -213, 3), p3(-92, -219, 9), p3(-93, -226, 18), p3(-88, -232, 27), p3(-84, -235, 31)], 0.45)).toBe(0); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('Stegen: wie het spoor netjes volgt haalt de stegen en de onthulling', () => {
    const b = baanVan('stegen'), g = rondeLijn(hangLichtjes(gouda, b), b), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(); zetNeer(t, b.start.pos, b.start.yaw, 8);
    expect(vlieg(o, t, Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 4, new Vector3())), 0, 75)).toBe(0); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true); expect(o.klaar(t, 'zelf').opdrachten).toEqual([o.s.opdrachten[0].klaar, true, true]);
  });
  it('Turfmarkt: met gas over het water haal je de sprint, het volgen en de hele ronde in één accu', () => {
    const b = baanVan('turfmarkt'), g = rondeLijn(hangLichtjes(gouda, b), b), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(); zetNeer(t, b.start.pos, b.start.yaw, 8); expect(b.gas).toBe(true); expect(g.lengte / tuning.vlucht.kruis).toBeGreaterThan(tuning.take.duur);
    expect(vlieg(o, t, Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 6, new Vector3())), 0, 75, true)).toBe(0); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('Daken: de duik naar de Markt hoort bij de route, en met de rem erop haal je het carillon', () => {
    const b = baanVan('daken'), g = rondeLijn(hangLichtjes(gouda, b), b), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(), rij = Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 4, new Vector3())), dak = rij.findIndex(p => p.y > 34); zetNeer(t, b.start.pos, b.start.yaw, 8);
    expect(vlieg(o, t, rij.slice(0, dak), 0, 60)).toBe(0); expect(nr(o, 'film').klaar).toBe(true); expect(nr(o, 'precies').klaar).toBe(false); expect(vlieg(o, t, rij.slice(dak, dak + 30), 1, 60)).toBe(0); expect(nr(o, 'precies').klaar).toBe(true);
  });
  it('Chocoladefabriek: wie het spoor volgt vliegt de trap op, onder de pergola door en ziet de Sint-Jan, op één accu', () => {
    const b = baanVan('chocola'), g = rondeLijn(hangLichtjes(gouda, b), b), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(); zetNeer(t, b.start.pos, b.start.yaw, 8);
    expect(vlieg(o, t, Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 4, new Vector3())), 0, b.accu)).toBe(0); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('Chocoladefabriek: over het dak vliegen telt niet als binnendoor', () => {
    const { o, d } = doel('chocola', 'stegen'), [trap, pergola] = d.stegen; expect(langs(o, recht(trap.a, trap.b, 4)).s.deel).toBe(0.5); expect(langs(o, recht(trap.a, trap.b, 14.5)).s.deel).toBe(0); expect(langs(o, recht(pergola.a, pergola.b, 11)).s.deel).toBe(0.5); expect(langs(o, recht(pergola.a, pergola.b, 14)).s.deel).toBe(0);
  });
  it.each(['kleiweg', 'groeneweg'] as const)('%s: wie het spoor netjes volgt haalt het smalle stuk en het filmshot, op één accu', id => {
    const b = baanVan(id), g = rondeLijn(hangLichtjes(gouda, b), b), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(); zetNeer(t, b.start.pos, b.start.yaw, 8);
    expect(vlieg(o, t, Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 4, new Vector3())), 0, b.accu)).toBe(0); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('Door de Sint-Jan: het koorhek en het orgel liggen op de lijn, en wie na het koorhek wat hoger gaat haalt het filmshot', () => {
    const b = baanVan('sintjan'), g = rondeLijn(hangLichtjes(gouda, b), b), o = new Take(gouda, niets, b.opdrachten), t = nieuweToestand(), rij = Array.from({ length: Math.floor(g.lengte / 3) - 2 }, (_, i) => g.op(i * 3 + 4, new Vector3()).clone()), kop = rij.map(p => inKerk(p.x, -p.z)[0]), hek = kop.findLastIndex(u => u > 74); zetNeer(t, b.start.pos, b.start.yaw, 8);
    for (let i = hek; i < rij.length && kop[i] > 30; i++) rij[i].y += Math.min(2.2, (74 - kop[i]) * 0.12); expect(vlieg(o, t, rij, 0, b.accu)).toBe(0); expect(nr(o, 'precies').klaar).toBe(true); expect(nr(o, 'film').klaar).toBe(true);
  });
  it('terugspoelen na een crash zet ook de opdrachten terug', () => {
    const b = baanVan('gracht'), k = new Take(leeg, niets, b.opdrachten), t = nieuweToestand(), a = nieuweActies(10); zetNeer(t, p3(400, 400, 5), 0, 12); t.dichtst = 99; const vooruit = (sec: number, d: number) => { t.dichtst = d; for (let i = 0; i < sec * 120; i++) { t.pos.addScaledVector(t.vel, DT); k.stap(t, a, DT, 99); } };
    vooruit(4, 1); const toen = nr(k, 'precies').deel; expect(toen).toBeGreaterThan(0.4); vooruit(4, 1); expect(nr(k, 'precies').klaar).toBe(true); expect(k.s.bonus).toBe(tuning.take.opdracht); k.terug(t); expect(nr(k, 'precies').klaar).toBe(false); expect(k.s.bonus).toBe(0); expect(nr(k, 'precies').deel).toBeLessThan(1);
  });
});

describe('opslag', () => {
  it('neemt een beste take van vóór de drie routes mee naar Gracht en Markt', () => {
    const shot = { punten: 900, lijn: [1, 2] }; expect(haalOver({ shot, race: null, takes: 4 })).toEqual({ takes: 4, banen: { gracht: { shot, race: null, gehaald: [false, false, false] } } });
    const nieuw = { takes: 1, banen: { haven: { shot, race: null, gehaald: [true, false, false] } } }; expect(haalOver({ ...nieuw })).toEqual(nieuw); expect(haalOver({})).toEqual({}); expect(haalOver({ shot: null, race: null })).toEqual({});
  });
});
