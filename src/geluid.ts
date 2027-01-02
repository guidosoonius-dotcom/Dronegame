// Motor, wind en een zoef bij rakelingse passages, live gemaakt. Start pas na een tik, zoals browsers eisen.
import { Muziek } from './muziek';
import type { Klinkt, Zaalklank } from './orgel';

export class Geluid {
  aan = true; readonly muziek = new Muziek();
  protected c: AudioContext | null = null;
  protected vol!: GainNode; private filter!: BiquadFilterNode; private wind!: GainNode; private zoef!: GainNode; private dreun!: GainNode; private brom!: GainNode;
  private readonly motor: [OscillatorNode, number][] = [];
  protected ruisB!: AudioBuffer; protected galm!: ConvolverNode; private hal: Zaalklank | null = null; private haalt = false;

  start() {
    if (this.c) { if (this.c.state !== 'running' && !document.hidden) void this.c.resume().catch(() => {}); return; }
    if (typeof AudioContext === 'undefined') return;
    const c = (this.c = new AudioContext());
    this.vol = c.createGain(); this.vol.gain.value = 0; this.vol.connect(c.destination);
    this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 900; this.brom = c.createGain(); this.filter.connect(this.brom).connect(this.vol);
    for (const f of [1, 1.013, 2.02]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; g.gain.value = 0.1 / f;
      o.connect(g).connect(this.filter); o.start(); this.motor.push([o, f]);
    }
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
    this.ruisB = b; // een korte galm van stenen gevels, voor de klokken
    const g = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate); for (const k of [0, 1]) { const d = g.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    this.galm = c.createConvolver(); this.galm.buffer = g; const nat = c.createGain(); nat.gain.value = 0.32; this.galm.connect(nat).connect(c.destination);
    const ruis = (hz: number, soort: BiquadFilterType = 'bandpass') => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = soort; f.frequency.value = hz; f.Q.value = 0.7; g.gain.value = 0;
      s.connect(f).connect(g).connect(this.vol); s.start(); return g;
    };
    this.wind = ruis(500); this.zoef = ruis(1900); this.dreun = ruis(190, 'lowpass'); this.muziek.koppel(c);
  }
  /** Uit beeld is stil, ook de muziek. Terug in beeld gaat alles verder; lukt dat niet vanzelf, dan bij de eerste tik. */
  slaap(weg: boolean) { if (this.c) void (weg ? this.c.suspend() : this.c.resume()).catch(() => {}); }

  protected zet(p: AudioParam, v: number, t = 0.08) { p.setTargetAtTime(v, this.c!.currentTime, t); }

  /** `dreun`: hoe hard een vliegtuig overkomt, van 0 tot 1. */
  volg(vliegt: boolean, vaart: number, bocht: number, nabij: number, dreun = 0) {
    if (!this.c) return;
    this.zet(this.vol.gain, vliegt && this.aan ? 0.5 : 0); this.zet(this.brom.gain, this.muziek.speelt ? 0.55 : 1, 0.5);
    const f = 88 + vaart * 7 + Math.abs(bocht) * 16; for (const [o, k] of this.motor) this.zet(o.frequency, f * k);
    this.zet(this.filter.frequency, 500 + vaart * 70); this.zet(this.wind.gain, 0.02 + vaart * vaart * 0.0007); this.zet(this.zoef.gain, nabij * 0.22, 0.04); this.zet(this.dreun.gain, dreun * 0.9, 0.4);
  }

  /** Hoe het klinkt waar je bent: in een grote ruimte galmt alles na en speelt het orgel, en houdt de muziek zich stil. Zonder muziek zwijgt ook het orgel. */
  zaal(z: Klinkt | null) {
    if (!this.c) return; const hoor = !!z && this.aan && z.galm + z.orgel > 0; if (!this.hal) { if (hoor && !this.haalt) { this.haalt = true; void import('./orgel').then(m => { this.hal = new m.Zaalklank(this.c!, this.vol); }, () => {}); } return; }
    const speelt = hoor && this.muziek.aan ? z.orgel : 0, { tel, tot } = this.muziek.maat; this.muziek.demp = speelt ? z!.galm : 0; this.hal.stap(hoor ? { ...z, orgel: speelt } : { galm: 0, orgel: 0, helder: 0 }, this.muziek.toon, tel, tot);
  }

  /** Het filmpje voor de eerste vlucht: hoe ver het is, in seconden. */
  tijdreis(_t: number) {}
  /** Het geluid bij iets wat onderweg gebeurt (src/spel/verloop.ts). */
  voorval(_naam: string, _slagen = 0) {}
  /** Wat je om je heen hoort terwijl je vliegt; `null` als je stilhangt. `tijd` is de klok van de stad, voor alles wat rijdt en loopt. Alleen een stad met eigen straatgeluid vult dit in. */
  omringd(_oog: { pos: { x: number; y: number; z: number }; yaw: number } | null, _tijd = 0) {}

  private toon(van: number, naar: number, sterk: number, duur: number, vorm: OscillatorType) {
    if (!this.c || !this.aan) return;
    const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = vorm;
    o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(naar, t + duur * 0.6);
    g.gain.setValueAtTime(sterk, t); g.gain.exponentialRampToValueAtTime(0.001, t + duur); o.connect(g).connect(c.destination); o.start(); o.stop(t + duur + 0.01);
  }
  /** Een torenklok: grondtoon met de scheve boventonen van brons. */
  protected klok(f: number, sterk: number, over = 0) {
    if (!this.c || !this.aan) return; const c = this.c, t = c.currentTime + over;
    for (const [k, v, d] of [[0.5, 0.35, 2.4], [1, 1, 1.9], [1.19, 0.45, 1.3], [1.5, 0.22, 1], [2, 0.5, 0.9], [2.74, 0.22, 0.5], [4.07, 0.1, 0.25]]) {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(sterk * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); g.connect(this.galm); o.start(t); o.stop(t + d + 0.02);
    }
  }
  private blaas(van: number, naar: number, sterk: number, duur: number, q = 1.2) {
    if (!this.c || !this.aan) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruisB; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(van, t); f.frequency.exponentialRampToValueAtTime(naar, t + duur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(sterk, t + duur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + duur); s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random()); s.stop(t + duur + 0.02);
  }
  /** Vijf klokken van de toren, als een landmark erop staat. */
  carillon() { this.muziek.wijk(1.1); [0, 4, 7, 12, 9].forEach((n, i) => this.klok(this.muziek.toon * 2 ** (n / 12), 0.075, i * 0.13)); }
  /** Iets verstopts gevonden: vier noten, een voor elke letter. */
  vondst() { this.muziek.wijk(0.9); [4, 7, 12, 16].forEach((n, i) => { const f = this.muziek.toon * 2 ** (n / 12); this.klok(f, 0.06, i * 0.11); setTimeout(() => this.toon(f, f * 1.003, 0.05, 0.16, 'triangle'), i * 110); }); }
  /** De sluiter van een fototoestel: twee droge tikjes. */
  sluiter() { this.blaas(3600, 2400, 0.34, 0.05, 2.4); setTimeout(() => this.blaas(2100, 1500, 0.3, 0.07, 2), 70); }
  /** Door een steeg of boomkruin. */
  zoefje() { this.blaas(500, 2600, 0.3, 0.5); }
  /** De flow gaat een trede omhoog. */
  trede(n: number) { const f = this.muziek.toon * 2 ** (([0, 0, 2, 4, 7, 9][n] - 5) / 12); this.toon(f, f * 1.5, 0.05, 0.22, 'triangle'); }
  /** De accu raakt leeg: korte piepjes, meer naarmate het dringt. */
  piep(keer: number) { for (let i = 0; i < keer; i++) setTimeout(() => this.toon(1480, 1470, 0.045, 0.13, 'triangle'), i * 190); }
  /** De motoren vallen stil. */
  leeg() { this.toon(430, 70, 0.07, 1.3, 'sawtooth'); }
  /** Vleugels die klapperen als een groep duiven opvliegt. */
  wieken() { for (let i = 0; i < 9; i++) setTimeout(() => this.blaas(620 + 90 * (i % 3), 420, 0.13 * (1 - i / 11), 0.07, 1.6), i * 62 + 14 * (i % 2)); }
  mis() { this.toon(240, 150, 0.12, 0.32, 'triangle'); }
  spoel() { this.blaas(3200, 420, 0.28, 0.8, 2.4); this.toon(900, 240, 0.04, 0.75, 'sawtooth'); }
  klap() { this.toon(900, 90, 0.18, 0.14, 'square'); }
  /** Elk volgend lichtje klinkt een trede hoger, als een klein carillon. */
  bel(n: number) { this.klok(this.muziek.toon * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + Math.floor((n % 15) / 5)), 0.07); }
}
