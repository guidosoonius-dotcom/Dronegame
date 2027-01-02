// Hoe Gouda in 1450 klinkt, live gemaakt: hamers bij het stadhuis, stemmen op de markt, water in de Haven, meeuwen boven de IJssel, krakende loopraderen en de raadklok.
// Verder doet alles het zoals in het Gouda van nu. Het geluid van 1670 (src/gouda1670/geluid.ts) bouwt hierop voort: de losse klanken hieronder zijn voor allebei.
import { Geluid as Gewoon } from '../geluid';
import { KADEROND } from './stad/dierplan';
import { TIJD } from './spel/sprongpad';
import { BIG } from './stad/verstopt';

export type Bron = 'markt' | 'water' | 'bouw' | 'klok' | 'rad' | 'meeuw' | 'gans' | 'paard' | 'bel';
/** Waar het geluid vandaan komt (x, hoogte, z) en tot hoeveel meter je het hoort. */
const PLEK: Record<Exclude<Bron, 'water' | 'bel'>, [x: number, h: number, z: number, ver: number]> = {
  markt: [40, 1.5, 5, 78], bouw: [60, 2, -6, 72], klok: [17.6, 12.6, 24.3, 175], rad: [40.5, 6, 150, 46], meeuw: [150, 9, 560, 170], gans: [36.6, 0.5, 19.6, 26], paard: [162, 1, 513, 46],
};
/** Langs dit water vlieg je: rivier, havenmond, Haven, sluis. */
const NAT: [number, number][] = [[-100, 580], [60, 556], [230, 530], [252, 490], [217, 420], [155, 300], [100, 208], [40, 150], [24, 138]];
/** Hoe ver een plek van een lijn ligt. */
export const naarLijn = (x: number, z: number, lijn: readonly (readonly [number, number])[] = NAT) => { let d = 1e9; for (let i = 1; i < lijn.length; i++) { const [a, b] = lijn[i - 1], [c, e] = lijn[i], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(x - a - (c - a) * t, z - b - (e - b) * t)); } return d; };
/** Hoe hard je iets hoort op deze plek, van 0 tot 1. */
export function hoort(b: Bron, p: { x: number; y: number; z: number }): number {
  if (b === 'water') return Math.max(0, 1 - naarLijn(p.x, p.z) / 24) * Math.max(0, 1 - p.y / 14);
  const [x, h, z, ver] = b === 'bel' ? [...BIG, 24] : PLEK[b], v = Math.max(0, 1 - Math.hypot(p.x - x, (p.y - h) * 1.3, p.z - z) / ver); return v * v;
}
/** Een straat vol stemmen: elke stem is een rij lettergrepen met een eigen toonhoogte en klinkers, zonder dat er iets te verstaan valt. */
export function stemmen(hz: number, sec: number, hoeveel: number, r: () => number): Float32Array<ArrayBuffer> {
  const n = Math.round(hz * sec), uit = new Float32Array(n), KLINKER = [[700, 1150], [420, 1900], [300, 2200], [480, 850], [330, 720], [560, 1600]];
  for (let s = 0; s < hoeveel; s++) {
    const grond = s % 2 ? 105 + 40 * r() : 185 + 60 * r(), hard = 0.4 + 0.6 * r(), y = [0, 0, 0, 0]; let i = Math.floor(r() * 0.3 * hz), fase = 0;
    while (i < n) {
      const l = Math.floor((0.1 + 0.13 * r()) * hz), [f1, f2] = KLINKER[Math.floor(r() * 6)], toon = grond * (0.86 + 0.34 * r()), R = 0.965, a1 = 2 * R * Math.cos((2 * Math.PI * f1) / hz), a2 = 2 * R * Math.cos((2 * Math.PI * f2) / hz);
      for (let j = 0; j < l && i < n; j++, i++) { fase += (toon * (1 - (0.12 * j) / l)) / hz; const puls = fase >= 1 ? ((fase -= 1), 1) : 0, sis = j < l * 0.18 ? (r() - 0.5) * 0.16 : 0, in_ = puls + sis, p = in_ + a1 * y[0] - R * R * y[1], q = in_ + a2 * y[2] - R * R * y[3]; y[1] = y[0]; y[0] = p; y[3] = y[2]; y[2] = q; uit[i] += (p + 0.55 * q) * hard * Math.sin((Math.PI * j) / l); }
      i += Math.floor((r() < 0.22 ? 0.35 + 0.9 * r() : 0.015 + 0.05 * r()) * hz);
    }
  }
  const rand = Math.min(n >> 2, Math.round(hz * 0.4)); for (let i = 0; i < rand; i++) { const a = i / rand; uit[i] = uit[i] * a + uit[n - rand + i] * (1 - a); } // het eind loopt over in het begin
  let top = 0; for (const v of uit) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) uit[i] /= top || 1; return uit.slice(0, n - rand);
}

type Los = { ruis?: boolean; van: number; naar: number; duur: number; hard: number; kant: number; q?: number; over?: number; band?: number; galm?: boolean; vorm?: OscillatorType; /** een aangehouden toon in plaats van een klap, of met een getal: aanzwellen tot dat deel van de tijd, en dan weer weg */ aan?: boolean | number; /** ruis met meer laag dan hoog, zoals een golf tegen de kade */ donker?: boolean };
export type Plek3 = { x: number; y: number; z: number };

export class Geluid extends Gewoon {
  protected uit: GainNode | null = null; protected readonly bed: Record<string, GainNode> = {}; private readonly straks: Record<string, number> = {}; private slagen = 0;

  /** Wat altijd doorklinkt, door een filter: eerst stil, en harder als je dichterbij komt. */
  protected laag(b: AudioBuffer, hz: number, soort: BiquadFilterType = 'lowpass', q = 1): GainNode { const c = this.c!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = soort; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; s.connect(f).connect(g).connect(this.uit!); s.start(); return g; }
  protected bouw(c: AudioContext) {
    this.uit = c.createGain(); this.uit.gain.value = 0; this.uit.connect(c.destination);
    const q = stemmen(16000, 7, 9, Math.random), b = c.createBuffer(1, q.length, 16000); b.copyToChannel(q, 0); this.bed.markt = this.laag(b, 2600); this.bed.water = this.laag(this.ruisB, 420);
  }
  /** Klaar om te klinken? Zo niet, dan null. */
  protected klaar(): AudioContext | null { const c = this.c; if (!c || !this.aan) return null; if (!this.uit) this.bouw(c); return c; }
  private bruin: AudioBuffer | null = null;
  private donker(): AudioBuffer { if (this.bruin) return this.bruin; const a = this.ruisB.getChannelData(0), b = this.c!.createBuffer(1, a.length, this.ruisB.sampleRate), q = b.getChannelData(0); let v = 0, top = 0; for (let i = 0; i < a.length * 2; i++) { v = v * 0.985 + a[i % a.length] * 0.12; q[i % a.length] = v; } for (const x of q) top = Math.max(top, Math.abs(x)); for (let i = 0; i < q.length; i++) q[i] /= top; return (this.bruin = b); }
  /** Eén los geluid: ruis of een toon door een filter, links of rechts van je. */
  protected los(o: Los) {
    const c = this.c!, t = c.currentTime + (o.over ?? 0), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); f.type = 'bandpass'; f.Q.value = o.q ?? 1; p.pan.value = o.kant;
    const bron: AudioScheduledSourceNode = o.ruis ? Object.assign(c.createBufferSource(), { buffer: o.donker ? this.donker() : this.ruisB, loop: o.duur > 1.9 }) : Object.assign(c.createOscillator(), { type: o.vorm ?? 'sine' }), glijdt = o.ruis ? f.frequency : (bron as OscillatorNode).frequency; if (!o.ruis) f.frequency.value = o.band ?? o.van;
    glijdt.setValueAtTime(o.van, t); glijdt.exponentialRampToValueAtTime(o.naar, t + o.duur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.hard, t + (typeof o.aan === 'number' ? o.duur * o.aan : Math.min(o.aan ? 0.06 : 0.01, o.duur * 0.2))); if (o.aan) { if (o.aan === true) g.gain.setValueAtTime(o.hard, t + o.duur * 0.72); g.gain.linearRampToValueAtTime(0.0001, t + o.duur); } else g.gain.exponentialRampToValueAtTime(0.0001, t + o.duur);
    bron.connect(f).connect(g).connect(p).connect(this.uit!); if (o.galm) p.connect(this.galm); bron.start(t); bron.stop(t + o.duur + 0.02);
  }

  /** Een aantal slagen op een klok, met een lagere eronder. */
  protected luid(n: number, hz: number, hard: number, om = 1.15) { for (let i = 0; i < n; i++) { this.klok(hz, hard, i * om); this.klok(hz * 0.5, hard * 0.6, i * om); } }
  /** Hout dat kraakt. */
  protected kraak(over: number, hz: number, hard: number, kant = 0, duur = 0.5) { this.los({ ruis: true, van: hz, naar: hz * 1.5, duur, hard, kant, q: 16, over, galm: true }); }
  /** Iemand roept; verstaan doe je het niet. */
  protected roep(over: number, hz: number, kant: number, hard = 0.11) { for (const [f, q] of [[520, 4], [1150, 6]]) { this.los({ van: hz, naar: hz * 1.22, duur: 0.16, hard, kant, vorm: 'sawtooth', band: f, q, over, galm: true }); this.los({ van: hz * 1.2, naar: hz * 0.86, duur: 0.42, hard, kant, vorm: 'sawtooth', band: f * 0.9, q, over: over + 0.2, galm: true }); } }
  /** Een beitel op steen, en soms een hamer op hout ertegenaan. */
  protected beitel(v: number, k: number) { this.slagen++; const f = 2300 + 500 * Math.random(); this.los({ van: f, naar: f * 0.98, duur: 0.09, hard: 0.085 * v, kant: k, q: 4, galm: true }); this.los({ van: f * 1.62, naar: f * 1.6, duur: 0.05, hard: 0.05 * v, kant: k, q: 4 }); this.los({ ruis: true, van: 1700, naar: 900, duur: 0.045, hard: 0.2 * v, kant: k }); if (Math.random() < 0.35) this.los({ ruis: true, van: 260, naar: 180, duur: 0.12, hard: 0.5 * v, kant: -k, over: 0.17, q: 2 }); }
  /** Zoveel tellen tot de volgende slag van de beitel: vier vlot na elkaar, dan even kijken. */
  protected beitelt() { return this.slagen % 5 === 4 ? 0.7 + Math.random() : 0.34 + 0.05 * Math.random(); }
  protected gak(v: number, k: number) { const f = 430 + 120 * Math.random(); for (let i = 0; i < 1 + Math.floor(Math.random() * 3); i++) this.los({ van: f, naar: f * 0.8, duur: 0.17, hard: 0.13 * v, kant: k, vorm: 'sawtooth', band: 1150, q: 3, over: i * 0.23 }); }
  /** Links of rechts van je: rechts van je kijkrichting is positief. */
  protected kant(p: Plek3, yaw: number, x: number, z: number) { const d = Math.hypot(x - p.x, z - p.z) || 1; return 0.75 * (((x - p.x) * Math.cos(yaw) - (z - p.z) * Math.sin(yaw)) / d); }
  /** Is dit geluid aan de beurt? Eens in de `rust` seconden, zolang je het hier hoort. */
  protected beurt(b: string, v: number, rust: number) { const nu = this.c!.currentTime; if (v < 0.004) { this.straks[b] = nu + 0.3 * rust; return false; } if (nu < (this.straks[b] ?? 0)) return false; this.straks[b] = nu + rust; return true; }

  private reis = -1; private tak = false;
  /** Het begin van de sprong: een fietsbel op de Markt van nu, wind die aanzwelt, en tikken die steeds sneller gaan. Je krijgt terug of een tijdstip net voorbij is. */
  protected vertrek(t: number): ((moment: number) => boolean) | null {
    const c = this.klaar(); if (!c) return null; this.uit!.gain.value = 1; const was = t < this.reis ? -1 : this.reis, nu = c.currentTime, om = (m: number) => was < m && t >= m; this.reis = t;
    if (was < 0) for (const d of [0.5, 0.62]) this.klok(2350, 0.012, d); // een fietsbel op de Markt van nu
    if (om(TIJD.stenen - 0.4)) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), duur = TIJD.golfAf - TIJD.stenen + 1.4, piek = TIJD.golf - TIJD.stenen + 0.9; s.buffer = this.ruisB; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(170, nu); f.frequency.exponentialRampToValueAtTime(2900, nu + piek); f.frequency.exponentialRampToValueAtTime(190, nu + duur); g.gain.setValueAtTime(0.0001, nu); g.gain.exponentialRampToValueAtTime(0.34, nu + piek); g.gain.exponentialRampToValueAtTime(0.0001, nu + duur); s.connect(f).connect(g); g.connect(c.destination); g.connect(this.galm); s.start(nu); s.stop(nu + duur + 0.1); }
    if (t > TIJD.stenen && t < TIJD.stenenAf) { const tik = (x: number) => Math.floor(3 * x + 1.9 * x * x); if (tik(t - TIJD.stenen) !== tik(Math.max(was, TIJD.stenen) - TIJD.stenen)) this.los({ van: 1900, naar: 1500, duur: 0.035, hard: 0.1, kant: 0, q: 5 }); } // de klok loopt achteruit
    return om;
  }
  /** De sprong naar 1450: stenen die loskomen, en in 1450 een zware klok. */
  override tijdreis(t: number) {
    const om = this.vertrek(t); if (!om) return; if (t > TIJD.stenen && t < TIJD.stenenAf && Math.random() < 0.34 * Math.sin((Math.PI * (t - TIJD.stenen)) / (TIJD.stenenAf - TIJD.stenen)) + 0.04) this.los({ ruis: true, van: 300 + 900 * Math.random(), naar: 180, duur: 0.07 + 0.12 * Math.random(), hard: 0.34, kant: Math.random() * 1.6 - 0.8, q: 2.4, galm: true });
    if (om(TIJD.golfAf - 0.5)) for (const [d, v] of [[0, 0.19], [1.9, 0.12], [3.8, 0.07]]) { this.klok(196, v, d); this.klok(147, v * 0.7, d); }
  }
  /** De stad laat horen wat er gebeurt: kettingen, een krakende giek, een roeper in de Haven, en de klok. */
  override voorval(naam: string, slagen = 0) {
    if (!this.klaar()) return; const kraak = this.kraak.bind(this), roep = this.roep.bind(this);
    if (naam === 'poort') { this.luid(3, 262, 0.1, 0.9); for (let i = 0; i < 26; i++) this.los({ van: 900 + 500 * Math.random(), naar: 700, duur: 0.06, hard: 0.05, kant: -0.3, q: 6, over: 0.5 + i * 0.17, galm: true }); for (let i = 0; i < 6; i++) kraak(0.3 + i * 0.7, 170 + 30 * i, 0.5, -0.3); roep(1.6, 150, -0.4); }
    else if (naam === 'kade') { for (let i = 0; i < 7; i++) kraak(0.3 + i * 0.75, 210 + 60 * (i % 3), 0.75, -0.4 + i * 0.12, 0.6); roep(0.5, 165, -0.5); roep(2.3, 205, 0.3); }
    else if (naam === 'haven') { this.los({ van: 156, naar: 150, duur: 1.5, hard: 0.16, kant: 0, vorm: 'sawtooth', band: 420, q: 2, galm: true }); this.los({ van: 156, naar: 150, duur: 0.9, hard: 0.14, kant: 0, vorm: 'sawtooth', band: 420, q: 2, over: 1.9, galm: true }); roep(0.9, 190, 0); } // een koehoorn
    else if (naam === 'wijk') { roep(0, 230, -0.2, 0.15); roep(0.7, 250, -0.2, 0.15); this.los({ ruis: true, van: 500, naar: 1300, duur: 1.6, hard: 0.3, kant: -0.3, q: 0.8 }); kraak(0.2, 260, 0.9, -0.3, 0.9); }
    else if (naam === 'markt') { for (let i = 0; i < 9; i++) kraak(0.4 + i * 1.1, 190 + 40 * (i % 2), 0.45, 0.4, 0.7); for (const o of [0.2, 0.9, 1.5]) roep(o, 170 + 60 * Math.random(), 0.3 - o * 0.3, 0.09); this.luid(2, 392, 0.1, 0.7); }
    else if (naam === 'open') { [0, 7, 12, 16, 19, 24].forEach((n, i) => this.klok(294 * 2 ** (n / 12), 0.1, i * 0.09)); this.los({ ruis: true, van: 300, naar: 2600, duur: 1.7, hard: 0.3, kant: 0, q: 1.2, galm: true }); }
    else if (naam === 'thuis') { this.los({ ruis: true, van: 2600, naar: 260, duur: 1.5, hard: 0.4, kant: 0, q: 0.9, galm: true }); [0, 4, 7, 12, 16].forEach((n, i) => this.klok(392 * 2 ** (n / 12), 0.1, 0.1 + i * 0.11)); for (const o of [0.7, 0.84]) this.klok(2350, 0.012, o); } // en een fietsbel
    else if (naam === 'dicht') { this.los({ van: 90, naar: 42, duur: 0.9, hard: 0.5, kant: 0, q: 0.8 }); this.los({ ruis: true, van: 2000, naar: 90, duur: 1.1, hard: 0.5, kant: 0, q: 1, galm: true }); }
    else if (naam === 'erf') { for (let i = 0; i < 5; i++) { const f = 150 + 60 * Math.random(), o = 0.1 + i * 0.5 + 0.2 * Math.random(); for (let k = 0; k < 3; k++) this.los({ van: f, naar: f * 0.72, duur: 0.13, hard: 0.16, kant: i % 2 ? 0.6 : -0.5, vorm: 'sawtooth', band: 480 + 90 * k, q: 2.5, over: o + k * 0.15, galm: true }); } for (const k of [-0.5, 0.4]) this.los({ van: 205, naar: 226, duur: 2.6, hard: 0.03, kant: k, vorm: 'sawtooth', band: 900, q: 3, over: 0.3 }); } // knorrende varkens en vliegen
    else if (naam === 'winst') [0, 5, 9, 14].forEach((n, i) => this.klok(587 * 2 ** (n / 12), 0.07, i * 0.055)); // de klok loopt een stukje terug
    else if (naam === 'tik') { this.los({ van: (this.tak = !this.tak) ? 1250 : 980, naar: 700, duur: 0.05, hard: 0.09, kant: 0, q: 5 }); this.los({ van: 74, naar: 48, duur: 0.13, hard: 0.2, kant: 0, q: 0.8 }); } // het uurwerk, met je eigen hartslag erdoor
    else if (naam === 'slag') { const v = 0.13 + 0.008 * slagen; this.klok(147, v); this.klok(294, v * 0.45); this.klok(73.5, v * 0.8); this.los({ van: 82, naar: 40, duur: 0.28, hard: 0.22 + 0.02 * slagen, kant: 0, q: 0.8 }); if (slagen > 8) this.los({ ruis: true, van: 240, naar: 900, duur: 0.85, hard: 0.05 * (slagen - 8), kant: 0, q: 1.2 }); }
    else if (naam === 'uur') this.luid(slagen, 233, 0.085, 0.62);
  }
  override omringd(oog: { pos: Plek3; yaw: number } | null, _tijd = 0) {
    const c = this.c; if (!c) return; const aan = !!oog && this.aan; if (!this.uit) { if (!aan) return; this.bouw(c); }
    this.zet(this.uit!.gain, aan ? 1 : 0, 0.5); if (!aan) return; const p = oog!.pos, nu = c.currentTime;
    this.zet(this.bed.markt.gain, 0.17 * hoort('markt', p), 0.3); this.zet(this.bed.water.gain, 0.34 * hoort('water', p) * (0.7 + 0.3 * Math.sin(nu * 1.7) * Math.sin(nu * 0.63)), 0.25);
    const om = (b: Exclude<Bron, 'markt' | 'water'>, rust: number, doe: (v: number, k: number) => void) => { const v = hoort(b, p); if (!this.beurt(b, v, rust)) return; const [x, , z] = b === 'bel' ? BIG : PLEK[b]; doe(v, this.kant(p, oog!.yaw, x, z)); };
    om('bouw', this.beitelt(), (v, k) => this.beitel(v, k));
    om('klok', 2.35, v => this.klok(392, 0.16 * Math.sqrt(v)));
    om('rad', 0.95, (v, k) => { this.los({ ruis: true, van: 330, naar: 250, duur: 0.42, hard: 0.7 * v, kant: k, q: 14 }); this.los({ ruis: true, van: 720, naar: 860, duur: 0.2, hard: 0.24 * v, kant: k, q: 18, over: 0.36 }); this.los({ van: 96, naar: 70, duur: 0.12, hard: 0.3 * v, kant: k, over: 0.52 }); });
    om('meeuw', 3 + 5 * Math.random(), v => { const k = Math.random() * 1.6 - 0.8, n = 2 + Math.floor(Math.random() * 4), f = 1050 + 250 * Math.random(); for (let i = 0; i < n; i++) { this.los({ van: f * 0.86, naar: f * 1.3, duur: 0.1, hard: 0.028 * Math.sqrt(v), kant: k, vorm: 'sawtooth', band: 1900, q: 2, over: i * 0.31, galm: true }); this.los({ van: f * 1.3, naar: f * 0.8, duur: 0.24, hard: 0.032 * Math.sqrt(v), kant: k, vorm: 'sawtooth', band: 2100, q: 2, over: i * 0.31 + 0.08, galm: true }); } });
    om('gans', 1.6 + 3 * Math.random(), (v, k) => this.gak(v, k));
    om('paard', 0.98, (v, k) => { for (const [o, f] of [[0, 210], [0.24, 250], [0.5, 200], [0.73, 240]]) this.los({ van: f, naar: f * 0.7, duur: 0.07, hard: 0.3 * v, kant: k, over: o, q: 1.4 }); });
    om('bel', 1.1 + 1.4 * Math.random(), (v, k) => { for (const [f, h] of [[1730, 1], [2790, 0.5], [4300, 0.25]]) this.los({ van: f, naar: f * 0.996, duur: 0.5, hard: 0.07 * v * h, kant: k, q: 8 }); if (Math.random() < 0.6) this.los({ ruis: true, van: 240, naar: 150, duur: 0.16, hard: 0.5 * v, kant: k, q: 5, over: 0.4 }); });
  }
}
/** Het midden van het rondje dat de voerman rijdt; de test bewaakt dat het geluid daar ook vandaan komt. */
export const VOERMAN = KADEROND.reduce(([a, b], [x, y]) => [a + x / KADEROND.length, b - y / KADEROND.length], [0, 0]);
