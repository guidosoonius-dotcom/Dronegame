// Motor, wind en een zoef bij rakelingse passages, live gemaakt. Start pas na een tik, zoals browsers eisen.
export class Geluid {
  aan = true;
  private c: AudioContext | null = null;
  private vol!: GainNode; private filter!: BiquadFilterNode; private wind!: GainNode; private zoef!: GainNode;
  private readonly motor: [OscillatorNode, number][] = [];

  start() {
    if (this.c) { void this.c.resume(); return; }
    if (typeof AudioContext === 'undefined') return;
    const c = (this.c = new AudioContext());
    this.vol = c.createGain(); this.vol.gain.value = 0; this.vol.connect(c.destination);
    this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 900; this.filter.connect(this.vol);
    for (const f of [1, 1.013, 2.02]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; g.gain.value = 0.1 / f;
      o.connect(g).connect(this.filter); o.start(); this.motor.push([o, f]);
    }
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
    const ruis = (hz: number) => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = 0.7; g.gain.value = 0;
      s.connect(f).connect(g).connect(this.vol); s.start(); return g;
    };
    this.wind = ruis(500); this.zoef = ruis(1900);
  }

  private zet(p: AudioParam, v: number, t = 0.08) { p.setTargetAtTime(v, this.c!.currentTime, t); }

  volg(vliegt: boolean, vaart: number, bocht: number, nabij: number) {
    if (!this.c) return;
    this.zet(this.vol.gain, vliegt && this.aan ? 0.5 : 0);
    const f = 88 + vaart * 7 + Math.abs(bocht) * 16; for (const [o, k] of this.motor) this.zet(o.frequency, f * k);
    this.zet(this.filter.frequency, 500 + vaart * 70); this.zet(this.wind.gain, 0.02 + vaart * vaart * 0.0007); this.zet(this.zoef.gain, nabij * 0.22, 0.04);
  }

  private toon(van: number, naar: number, sterk: number, duur: number, vorm: OscillatorType) {
    if (!this.c || !this.aan) return;
    const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = vorm;
    o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(naar, t + duur * 0.6);
    g.gain.setValueAtTime(sterk, t); g.gain.exponentialRampToValueAtTime(0.001, t + duur); o.connect(g).connect(c.destination); o.start(); o.stop(t + duur + 0.01);
  }
  klap() { this.toon(900, 90, 0.18, 0.14, 'square'); }
  /** Elk volgend lichtje klinkt een trede hoger, als een klein carillon. */
  bel(n: number) { const f = 523.25 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + Math.floor((n % 15) / 5)); this.toon(f, f, 0.13, 0.7, 'sine'); this.toon(f * 2.76, f * 2.76, 0.035, 0.3, 'sine'); }
}
