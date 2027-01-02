// Klinkt 1670 zoals het moet? Alles hoor je op de plek waar het is, elk moment uit het verhaal maakt geluid, en het klokkenspel staat vals. Zonder luidsprekers: een nagemaakte geluidskaart schrijft mee.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BANEN } from '../../src/route';
import { VERLOOP } from '../../src/spel/verloop';
import { Geluid, hoort, KLOKKEN, overwelfd, PLEK, WIJS, type Bron } from '../../src/gouda1670/geluid';
import { BEGINT } from '../../src/gouda1670/spel/verloop';
import { kijk, naarStart, TIJD } from '../../src/gouda1670/spel/sprongpad';
import { BOOG } from '../../src/gouda1670/stad/muren';
import { POORTHUIS } from '../../src/gouda1670/stad/raam';
import { SLUIS } from '../../src/gouda1670/stad/sluis';
import { TIJ, TONEEL } from '../../src/gouda1670/stad/toneel';
import { WP } from '../../src/gouda1670/stad/waag';

const V = VERLOOP!, baan = BANEN[0], N = Math.round(baan.lengte), lijn = baan.lijn.getSpacedPoints(N), VAART = 11.9;
/** Elke bron: na hoeveel meter je hem hoort te horen, en na hoeveel meter juist niet. */
const WAAR: Record<Exclude<Bron, 'water'>, [wel: number[], niet: number]> = {
  hoef: [[82], 600], slee: [[1716], 1000], schip: [[98], 600], stemmen: [[512, 790, 946, 1100, 1480, 1700], 250], sluis: [[1066], 700], vuur: [[632], 1200], leeuwerik: [[26], 900], koekoek: [[4, 60], 900], zwaluw: [[172, 1230, 1620], 560], koe: [[20, 92, 1740], 700], kip: [[620, 1680], 250], gans: [[90], 700],
  hond: [[1638], 700], eend: [[116], 800], ooievaar: [[1794], 1000], pot: [[630], 1000], pijp: [[512], 900], wiek: [[668], 1400], kraan: [[1112], 600], roep: [[946, 1700], 250], beitel: [[1608], 1000], straat: [[1638], 1000], schaal: [[1620], 1000], hoorn: [[1462], 900], kuiper: [[1172], 700], zaag: [[370, 772], 1200], toren: [[1042, 1262], 300],
};

/** Een geluidskaart die niets laat horen, maar net zo streng is als een echte: een getal dat niet kan, geeft een fout. */
class Kaart {
  static laatste: Kaart; currentTime = 0; readonly sampleRate = 8000; readonly state = 'running'; readonly destination = this.knoop('uit'); los: { van: number; tot: number; soort: string }[] = [];
  constructor() { Kaart.laatste = this; }
  private param(value = 0) {
    const ok = (v: number, t: number) => { if (!Number.isFinite(v) || !Number.isFinite(t) || t < 0) throw new Error(`geen getal: ${v} op ${t}`); }, p = { value, top: 0, setValueAtTime: (v: number, t: number) => { ok(v, t); p.top = Math.max(p.top, v); return p; }, linearRampToValueAtTime: (v: number, t: number) => { ok(v, t); p.top = Math.max(p.top, v); return p; }, exponentialRampToValueAtTime: (v: number, t: number) => { ok(v, t); if (v <= 0) throw new Error('nul kan niet'); return p; }, setTargetAtTime: (v: number, t: number) => { ok(v, t); p.value = v; return p; } }; return p;
  }
  private knoop(soort: string) { const k = { soort, gain: this.param(1), frequency: this.param(440), Q: this.param(1), pan: this.param(), detune: this.param(), playbackRate: this.param(1), connect: (n: unknown) => n, disconnect: () => {} }; return k; }
  private bron(soort: string) { let van = -1; const k = { ...this.knoop(soort), loop: false, buffer: null, type: 'sine', onended: null, start: (t = this.currentTime) => { if (!(t >= 0)) throw new Error(`start op ${t}`); van = t; }, stop: (t: number) => { if (!(t >= van)) throw new Error('stopt voor het begint'); this.los.push({ van, tot: t, soort }); } }; return k; }
  createGain() { return this.knoop('gain'); } createBiquadFilter() { return { ...this.knoop('filter'), type: 'lowpass' }; } createStereoPanner() { return this.knoop('kant'); } createConvolver() { return { ...this.knoop('galm'), buffer: null }; } createDynamicsCompressor() { return { ...this.knoop('druk'), threshold: this.param(), ratio: this.param(), knee: this.param(), attack: this.param(), release: this.param() }; }
  createOscillator() { return this.bron('toon'); } createBufferSource() { return this.bron('ruis'); } createAnalyser() { return { ...this.knoop('meter'), fftSize: 32, frequencyBinCount: 16, getByteTimeDomainData: () => {}, getByteFrequencyData: () => {} }; }
  createBuffer(n: number, lang: number, hz: number) { const d = Array.from({ length: n }, () => new Float32Array(Math.floor(lang))); return { length: Math.floor(lang), sampleRate: hz, duration: lang / hz, numberOfChannels: n, getChannelData: (i: number) => d[i], copyToChannel: (q: Float32Array, i: number) => d[i].set(q.subarray(0, d[i].length)) }; }
  resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); }
}
const maak = () => { const g = new Geluid(); g.muziek.koppel = () => {}; g.start(); return { g, k: Kaart.laatste }; };
beforeEach(() => { vi.stubGlobal('AudioContext', Kaart); vi.stubGlobal('document', { hidden: false, addEventListener: () => {} }); V.begin(); });
afterEach(() => { vi.unstubAllGlobals(); V.terug(0, 0); });

describe('het geluid van 1670', () => {
  it('elk geluid hoor je waar het is, en nergens anders langs de route', () => {
    const op = (b: Bron, s: number) => { V.toon(s / VAART); return hoort(b, lijn[s], s / VAART).v; }, water = lijn.filter((_, i) => i % 2 === 0).map(p => hoort('water', p).v);
    for (const [b, [wel, niet]] of Object.entries(WAAR) as [Bron, [number[], number]][]) { for (const s of wel) expect.soft(op(b, s), `${b} na ${s} m`).toBeGreaterThan(0.08); expect.soft(op(b, niet), `${b} na ${niet} m`).toBeLessThan(0.01); }
    const nat = (a: number, b: number) => water.slice(a / 2, b / 2).reduce((x, y) => x + y, 0) / ((b - a) / 2); expect(nat(0, 600)).toBeGreaterThan(0.5); expect(nat(1020, 1140)).toBeGreaterThan(0.4); expect(nat(1640, 1830)).toBeLessThan(0.05); expect(hoort('water', { x: -400, y: 16, z: 0 }).v).toBe(0);
  });
  it('geen stuk van de route is stil: er is altijd iets dichtbij', () => { const B = [...Object.keys(WAAR), 'water'] as Bron[]; for (let s = 0; s <= N; s += 5) { V.toon(s / VAART); expect(Math.max(...B.filter(b => b !== 'toren').map(b => hoort(b, lijn[s], s / VAART).v)), `na ${s} m`).toBeGreaterThan(0.06); } });
  it('in een gewelf hoor je jezelf terug, buiten niet', () => {
    const p = (x: number, y: number, h: number) => overwelfd({ x, y: h, z: -y }), [wx, wy] = WP(0, 6.6); expect(p(SLUIS.x, SLUIS.y, 0.8)).toBeGreaterThan(0.95); expect(p(SLUIS.x, SLUIS.y, 5)).toBe(0); expect(p(BOOG.x, BOOG.y, 1.5)).toBeGreaterThan(0.4); expect(p(BOOG.x, BOOG.y, 8)).toBe(0); expect(p(POORTHUIS.x + POORTHUIS.ux * 4.7, POORTHUIS.y + POORTHUIS.uy * 4.7, 1.6)).toBeGreaterThan(0.6); expect(p(wx, wy, 1.9)).toBeGreaterThan(0.4); expect(p(39, 60, 3)).toBe(0);
    let stuk = 0, was = 0; for (const q of lijn) { const v = overwelfd(q); if (v > 0.3 && was <= 0.3) stuk++; was = v; } expect(stuk, 'vier keer onderdoor').toBe(4);
  });
  it('de sluis zwijgt als het water gelijk staat, en het hardst klinkt hij vlak voor de deuren dicht zijn', () => {
    const { g, k } = maak(), P = { x: SLUIS.x, y: 1, z: -SLUIS.y }, meet = (haven: number, deur: number) => { Object.assign(TONEEL, { aan: true, haven, deur }); k.currentTime += 1; g.omringd({ pos: P, yaw: 0 }, k.currentTime); const b = (g as unknown as { bed: Record<string, { gain: { value: number } }> }).bed; return b.stroom.gain.value + b.spuit.gain.value; };
    expect(meet(TIJ.stad, 0)).toBe(0); const open = meet(TIJ.vloed, 0), smal = meet(TIJ.vloed, 0.9), toe = meet(TIJ.vloed, 1); expect(open).toBeGreaterThan(0.2); expect(smal).toBeGreaterThan(0.2); expect(toe).toBeLessThan(0.15);
  });
});

describe('de klokken van Thomas Both', () => {
  it('zijn er zestien, en ze staan hoorbaar vals', () => { expect(KLOKKEN.length).toBe(16); const c = KLOKKEN.map(k => Math.abs(k[1])); expect(c.filter(x => x > 25).length).toBeGreaterThan(6); expect(Math.max(...c)).toBeLessThan(65); for (let i = 1; i < 16; i++) expect(KLOKKEN[i][0]).toBeGreaterThan(KLOKKEN[i - 1][0]); });
  it('spelen een wijsje op klokken die er zijn', () => { for (const [tel, k, h] of WIJS) { expect(KLOKKEN[k], `klok ${k}`).toBeDefined(); expect(tel).toBeGreaterThanOrEqual(0); expect(tel).toBeLessThan(24); expect(h).toBeGreaterThan(0); } expect(new Set(WIJS.map(w => w[1])).size).toBeGreaterThan(8); });
  it('klinken een voor een en niet allemaal tegelijk klaargezet, en zwijgen als je stilstaat', () => {
    const { g, k } = maak(), toren = { x: 60, y: 20, z: 110 }, stap = (d: number, p: typeof toren | null = toren) => { k.currentTime += d; const n = k.los.length; g.omringd(p && { pos: p, yaw: 0 }, k.currentTime); return k.los.length - n; }; stap(0.1); const voor = k.los.length; g.voorval('kerk'); expect(k.los.length - voor).toBeLessThan(20);
    let samen = 0, totaal = 0; for (let t = 0; t < 27; t += 0.05) { const n = stap(0.05); samen = Math.max(samen, n); totaal += n; } expect(totaal).toBeGreaterThan(WIJS.length * 7); expect(samen).toBeLessThan(70); g.voorval('kerk'); stap(0.05, null); const na = k.los.length; for (let t = 0; t < 5; t += 0.1) stap(0.1, null); expect(k.los.length).toBe(na);
  });
});

describe('het verhaal', () => {
  it('elk moment maakt geluid', () => { const { g, k } = maak(); g.omringd({ pos: { x: 3000, y: 300, z: 3000 }, yaw: 0 }, 0); k.currentTime = 1; for (const naam of [...Object.keys(BEGINT), 'vloed', 'toe', 'twaalf', 'dicht', 'tik', 'touw', 'winst', 'thuis', 'slag']) { const n = k.los.length; g.voorval(naam, 4); g.omringd({ pos: { x: 48, y: 30, z: 85 }, yaw: 0 }, (k.currentTime += 0.3)); expect(k.los.length - n, naam).toBeGreaterThan(0); expect(k.los.length - n, `${naam} zet niet te veel klaar`).toBeLessThan(75); } });
  it('een hele vlucht geeft nooit een fout en nooit te veel tegelijk', () => {
    const { g, k } = maak(); let samen = 0; for (let s = 0, tijd = 0; s < N; s += VAART / 20, tijd += 0.05) { k.currentTime = tijd; const n = k.los.length, p = lijn[Math.floor(s)], q = lijn[Math.min(N, Math.floor(s) + 3)]; for (const v of V.stap(s, tijd, tijd / baan.accu)) g.voorval(v.naam, v.slagen); g.omringd({ pos: p, yaw: Math.atan2(p.x - q.x, p.z - q.z) }, tijd + 20); samen = Math.max(samen, k.los.length - n); }
    expect(samen).toBeLessThan(90); let druk = 0; for (let t = 0; t < N / VAART; t += 0.25) druk = Math.max(druk, k.los.filter(x => x.van <= t && x.tot > t).length); expect(druk, 'tegelijk klinkend').toBeLessThan(150); expect(druk).toBeGreaterThan(10);
  });
  it('bij de sprong hoor je eerst nu, dan de golf, en daarna de stad van toen', () => {
    naarStart(baan.start.pos, baan.start.yaw); const { g, k } = maak(), per: number[] = Array(Math.ceil(TIJD.eind) + 1).fill(0); for (let t = 0.02; t < TIJD.eind; t += 1 / 30) { k.currentTime = t; const n = k.los.length; g.tijdreis(t); g.omringd(null, t); per[Math.floor(t)] += k.los.length - n; } expect(per[8] + per[9], 'de klokken').toBeGreaterThan(WIJS.filter(w => w[0] < 8).length * 7);
    expect(per[0]).toBeGreaterThan(0); for (const t of [3, 5, 9, 14, 15]) expect(per[t], `na ${t} tellen`).toBeGreaterThan(0); const { pos } = kijk(TIJD.eind); expect(Math.max(...(['leeuwerik', 'koekoek', 'gans', 'hoef', 'water'] as Bron[]).map(b => hoort(b, pos).v))).toBeGreaterThan(0.1);
  });
  it('elke plek ligt binnen de kaart', () => { for (const [n, l] of Object.entries(PLEK)) for (const [x, y, , ver] of l) { expect(Math.abs(x + 130), n).toBeLessThan(640); expect(Math.abs(y + 50), n).toBeLessThan(560); expect(ver, n).toBeGreaterThan(10); } });
});
