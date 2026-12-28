import { describe, expect, it } from 'vitest';
import { Quaternion, Vector3 } from 'three';
import { choreografie, dansen, type MensKop } from '../src/beeld/volk';
import { Pakket } from '../src/beeld/vormen';
import { BANEN } from '../src/route';
import { terug, VLOER } from '../src/stad/bieb';
import { TAFELS } from '../src/stad/biebspul';
import { maakOmgeving } from '../src/sim/botsing';
import { loop, rijd, zetStijl, type Stijl } from '../src/stad/aankleding';
import { rijdRit } from '../src/stad/leven';
import { WINTERLICHT } from '../src/stad/markt';
import { BIJ, KLIP, type Mens } from '../src/stad/mens';
import { terug as inKerk } from '../src/stad/sintjan';
import { EXTRA, plekVan, Volk, WIE } from '../src/stad/volk';
import { lees, stad } from './hulp';

const pak = new Pakket<MensKop>(lees('../../beeld/later/mensen.txt')), { wie, klips, los = [] } = pak.kop, STIJLEN: Stijl[] = ['goud', 'pijpaarde'], naam = (o: object, i?: number) => Object.entries(o).find(([, v]) => v === i)?.[0] ?? '-';
const zet = (stijl: Stijl, t: number) => { for (const g of stad.groepen) { zetStijl(g, stijl); if (g.loopt) loop(g, t); else if (g.rond) rijd(g, t); if (g.rit) rijdRit(g, t); } }, heet = (m: Mens) => `${naam(WIE, m.wie)} ${naam(KLIP, m.klip)} bij ${m.x.toFixed(1)}, ${(-m.z).toFixed(1)}`;
/** Iedereen die in deze stijl buiten is, een tijdje nadat de stad begon te leven. */
const buiten = (stijl: Stijl, t = 20) => { zet(stijl, t); const v = new Volk(stad.groepen, wie, stijl); v.stap(t, null); return { v, l: v.mensen.filter(m => !m.weg) }; };

/** Wie in de bibliotheek aan tafel zit, of in de kerk op een stoel of een koorbank: tafels en rijen stoelen zijn voor de botsingen samen één blok. */
const aanTafel = (m: Mens) => { if (m.binnen) { const [u, v] = inKerk(m.x, -m.z); return u > 29.2 && u < 66.9 && Math.abs(v) > 1.46 && Math.abs(v) < 4.25 || u > 84 && u < 92 && Math.abs(v) < 4.4; } const [u, v] = terug(m.x, -m.z); return TAFELS.some(([l, a, b]) => Math.abs(m.h - VLOER[l]) < 0.5 && Math.abs(u - a) < 1.25 && Math.abs(v - b) < 1.25); };

describe('de mensen van Gouda', () => {
  it('komen heel uit de doos: zelfde namen, gewone lengte, en elke driehoek aan een bot', () => {
    expect(wie.map(w => w.naam)).toEqual(Object.keys(WIE)); expect(klips.map(k => k.naam)).toEqual(Object.keys(KLIP));
    for (const w of wie) { const kind = w.naam === 'jongen' || w.naam === 'meisje'; expect(w.hoog, w.naam).toBeGreaterThan(kind ? 1.2 : 1.55); expect(w.hoog, w.naam).toBeLessThan(kind ? 1.4 : 1.95);
      w.lod.forEach(([, ...m], l) => { const v = pak.vorm(m, true); let laag = 9, hoog = -9; expect(v.ix.length / 3).toBeLessThan([2700, 900, 260][l]); for (let i = 0; i < v.n; i++) { laag = Math.min(laag, v.plek[i * 3 + 1]); hoog = Math.max(hoog, v.plek[i * 3 + 1]); expect(Math.max(v.bot![i * 4], v.bot![i * 4 + 1])).toBeLessThan(22); } expect(Math.abs(laag), w.naam).toBeLessThan(0.05); expect(Math.abs(hoog - w.hoog), w.naam).toBeLessThan(0.06); }); }
  });
  it('staan waar het spel ze telt, in beide stijlen', () => { // wie omkeert doet dat rustig, en wie voor of achter een ander zit (kinderwagen, slee) draait in een halve kring mee; en waar 's winters een vuur brandt staan de gasten eromheen
    for (const stijl of STIJLEN) for (const t of [3, 20, 47.3]) { const { v } = buiten(stijl, t); let k = 0; for (const g of stad.groepen) { if (!g.volk) continue; expect(g.volk.length).toBe(g.plek.length / 4); for (let i = 0; i < g.volk.length; i++) { const m = v.mensen[k++]; if (g.stijl && g.stijl !== stijl) { expect(m.weg).toBe(true); continue; } if (Math.hypot(m.x - g.plek[i * 4], m.z - g.plek[i * 4 + 2]) > (g.voor ? Math.max(1.9, 2 * Math.abs(g.voor) + 0.1) : g.loopt ? 0.8 : 0.12)) expect(m.bij, heet(m)).toBe(BIJ.beker); } } expect(k).toBeGreaterThan(700); }
  });
  it('raken het stuur, de trappers, de helmstok en hun eigen mond', () => { // hoe lang hun armen en benen ook zijn: het spel rekent het per persoon uit
    const p = new Pakket<MensKop>(lees('../../beeld/later/mensen.txt')); for (const w of wie) for (const [, ...m] of w.lod) p.vorm(m, true); const dans = dansen(p), groot = wie.filter(w => w.hoog > 1.5 && w.naam !== 'kerstman'), draai = new Quaternion(); expect(groot).toHaveLength(16);
    for (const w of groot) for (const soort of [KLIP.fiets, KLIP.stuurt, KLIP.drink, KLIP.slok, KLIP.proost]) { const k = klips[soort], uit = new Float32Array(k.n * 176), heet = `${w.naam} ${k.naam}`; choreografie(k, soort, dans[soort].q, dans[soort].h, w, uit, f => f * 176);
      for (let f = 0; f < k.n; f++) { const om = (j: number) => draai.fromArray(uit, f * 176 + j * 8), waar = (j: number) => new Vector3(...w.rust[j]).applyQuaternion(om(j)).add(new Vector3().fromArray(uit, f * 176 + j * 8 + 4)), bij = (j: number, x: number, y: number, z: number) => expect(waar(j).distanceTo(new Vector3(x, y, z)), `${heet} beeld ${f}`).toBeLessThan(0.02);
        if (soort === KLIP.fiets) { bij(9, 0.268, 1.098, 0.1); bij(13, -0.268, 1.098, 0.1); for (const [j, kant] of [[16, 1], [20, -1]]) { const t = (f / k.n) * 2 * Math.PI, zool = new Vector3(0, -w.rust[j][1], 0.115).applyQuaternion(om(j)).add(waar(j)); expect(Math.hypot(zool.y - 0.3 - kant * 0.165 * Math.cos(t), zool.z + 0.12 - kant * 0.165 * Math.sin(t)), heet).toBeLessThan(0.05); } }
        else if (soort === KLIP.stuurt) bij(13, -0.27, 0.845 - Math.max(0.035, 0.4 - w.laag!), 0.355);
        else if (k.mond!.mee[f] === 1) { const { arm, bij: b } = k.mond!, [y, z] = w.mond!; bij(arm + 2, ...new Vector3(b[0], y + b[1], z + b[2]).applyQuaternion(om(5)).add(waar(5)).toArray()); } } }
  });
  it('hebben alles in hun handen wat ze horen te hebben', () => {
    const er = new Set(los.map(d => `${d.naam} ${wie[d.wie].naam}`)); for (const stijl of STIJLEN) for (const m of buiten(stijl).l) if (m.bij !== undefined && m.bij !== BIJ.niets) expect(er.has(`${naam(BIJ, m.bij)} ${naam(WIE, m.wie)}`), `${naam(BIJ, m.bij)} ${heet(m)}`).toBe(true);
  });
  it('staan niet in een muur, in het vuur of in elkaar', () => {
    const uit = new Vector3(), p = new Vector3(), mis: string[] = [];
    for (const stijl of STIJLEN) { const om = maakOmgeving(stad.bots, stad.botsStijl, () => stijl), { l } = buiten(stijl); expect(l.length).toBeGreaterThan(700);
      for (const m of l) { if (m.klip !== KLIP.zeem && !aanTafel(m) && om.afstand(p.set(m.x, m.h + 1, m.z), uit) < 0.18) mis.push(`muur: ${heet(m)}`); if (stijl === 'pijpaarde') for (const [x, y] of WINTERLICHT.slice(0, 3)) if (Math.hypot(x - m.x, y + m.z) < 0.95) mis.push(`vuur: ${heet(m)}`); }
      const rij = l.filter(m => m.klip !== KLIP.slee && m.bij !== BIJ.zitje && m.trap < 0).sort((a, b) => a.x - b.x); for (let i = 0; i < rij.length; i++) for (let j = i + 1; j < rij.length && rij[j].x - rij[i].x < 0.4; j++) if (Math.hypot(rij[i].x - rij[j].x, rij[i].z - rij[j].z) < 0.4 && klips[rij[i].klip].gang === 0 && klips[rij[j].klip].gang === 0) mis.push(`samen: ${heet(rij[i])} en ${heet(rij[j])}`); }
    expect(mis).toEqual([]);
  });
  it('hebben op de Markt gezelschap dat nergens in de vlieglijn staat', () => {
    const laag = BANEN.flatMap(b => Array.from({ length: 900 }, (_, i) => b.lijn.getPointAt(i / 900)).filter(p => p.y < 4.7)), binnen = BANEN.filter(b => b.id === 'chocola' || b.id === 'sintjan').flatMap(b => b.lijn.getSpacedPoints(1500)); expect(EXTRA.length).toBeGreaterThan(15); // wie in de bibliotheek of de kerk zit of staat (h) telt alleen op zijn eigen verdieping
    for (const e of EXTRA) { const [x, y] = plekVan(e), c = Math.cos(e.naar), s = Math.sin(e.naar); for (let d = 0; d <= (e.lang ?? 0); d += 0.5) for (const p of e.h === undefined ? laag : binnen) if (e.h === undefined || Math.abs(p.y - e.h - 1) < 2.2) expect(Math.hypot(p.x - x - c * d, p.z + y + s * d), `${naam(WIE, e.wie)} ${x.toFixed(1)}, ${y.toFixed(1)}`).toBeGreaterThan(e.h === undefined ? 2.5 : 1.7); }
  });
  it('lopen vloeiend, ook waar ze omkeren', () => {
    for (const stijl of STIJLEN) { const { v, l } = buiten(stijl, 5), lopers = l.filter(m => m.trap < 0 && klips[m.klip].gang > 0 && m.klip !== KLIP.schaats); expect(lopers.length).toBeGreaterThan(150); let voor = lopers.map(m => [m.x, m.z]); for (let t = 5.05; t < 40; t += 0.05) { zet(stijl, t); v.stap(t, null); lopers.forEach((m, i) => { expect(Math.hypot(m.x - voor[i][0], m.z - voor[i][1]), heet(m)).toBeLessThan(m.klip === KLIP.ren ? 0.3 : 0.16); }); voor = lopers.map(m => [m.x, m.z]); } }
  });
  it('staan precies hetzelfde als wie te ver weg is wordt overgeslagen', () => {
    const alles = buiten('goud', 31).l, zuinig = new Volk(stad.groepen, wie, 'goud'), cam = { x: 30, z: -20 }; zuinig.stap(31, null, cam); let dicht = 0, ver = 0; zuinig.mensen.filter(m => !m.weg).forEach((m, i) => { const a = alles[i]; if (Math.hypot(a.x - cam.x, a.z - cam.z) > 211) { ver++; return; } dicht++; expect([m.x, m.h, m.z, m.w, m.klok, m.klok2, m.mix, m.trap]).toEqual([a.x, a.h, a.z, a.w, a.klok, a.klok2, a.mix, a.trap]); }); expect(dicht).toBeGreaterThan(150); expect(ver).toBeGreaterThan(150);
  });
  it('hebben geen dubbelganger naast zich zitten of staan', () => { // wie in werkkleding bij elkaar hoort mag er wel hetzelfde uitzien
    const werk: number[] = [WIE.kaasboer, WIE.dracht, WIE.ober];
    for (const stijl of STIJLEN) { const eerst = buiten(stijl, 5).l.map(m => [m.x, m.z]), stil = buiten(stijl, 26).l.filter((m, i) => Math.hypot(m.x - eerst[i][0], m.z - eerst[i][1]) < 0.05 && !werk.includes(m.wie)); expect(stil.length).toBeGreaterThan(250); let zelfde = 0;
      stil.forEach((a, i) => stil.slice(i + 1).forEach(b => { if (Math.hypot(a.x - b.x, a.z - b.z) > 3 || a.wie !== b.wie) return; zelfde++; expect(a.stof === b.stof, `${heet(a)} en ${heet(b)}`).toBe(false); })); expect(zelfde, stijl).toBeLessThan(12); }
  });
  it('kijken op en zwaaien als de drone langskomt', () => {
    const { v, l } = buiten('goud', 5), staat = l.filter(m => m.klip === KLIP.kijk && m.trap < 0); let groet = 0; for (const m of staat.slice(0, 12)) for (let t = 0; t < 4; t += 0.1) { v.stap(100 + t, { x: m.x + 3, y: m.h + 3, z: m.z + 2 }); if (m.mix > 0.5 && (m.klip2 === KLIP.zwaai || m.klip2 === KLIP.juich)) groet++; } expect(groet).toBeGreaterThan(20);
  });
});
