// Hoe de Sint-Jan klinkt, live gemaakt: de lange galm van de ruimte, en het grote orgel dat een koraal speelt in de toonsoort van de muziek. Hoe dichter je bij het orgel komt, hoe voller het wordt; van buiten hoor je het zacht door de open deuren.
/** `galm`: hoeveel je van de ruimte hoort. `orgel`: hoe hard het speelt. `helder`: hoeveel hoge tonen er overblijven. Alles van 0 tot 1. */
export interface Klinkt { galm: number; orgel: number; helder: number }

/** Het koraal: per akkoord de bas, twee middenstemmen, de bovenstem, en soms een doorgangsnoot op de tweede tel. In halve tonen boven de grondtoon. */
export const KORAAL: readonly (readonly [bas: number, tenor: number, alt: number, sopraan: number, door?: number])[] = [
  [-24, -5, 0, 4, 5], [-25, -5, -1, 7], [-27, 0, 4, 9], [-29, -1, 4, 7], [-19, 0, 5, 9, 11], [-20, -5, 0, 7, 5], [-22, -3, 0, 5, 4], [-29, -5, -1, 2, 7],
  [-24, 4, 7, 12], [-25, 2, 7, 11], [-27, 4, 9, 12, 14], [-19, 5, 9, 12, 14], [-17, 4, 7, 16, 14], [-19, 5, 9, 12, 9], [-29, 2, 5, 11, 9], [-24, 4, 7, 12, 7],
];
/** De boventonen: een prestantenkoor voor de handen, en een zestienvoets pedaal. */
const HAND = [0, 1, 0.52, 0.22, 0.34, 0.08, 0.16, 0.02, 0.17, 0.02, 0.05, 0, 0.06, 0, 0, 0, 0.05], PEDAAL = [0, 0.8, 1, 0.12, 0.5, 0.05, 0.22, 0.02, 0.24, 0.02, 0.06, 0, 0.1, 0, 0, 0, 0.06];
const VOL = 0.05, LANG = 4.6;

export class Zaalklank {
  private readonly c: BaseAudioContext; private readonly pijp: PeriodicWave; private readonly voet: PeriodicWave; private readonly wind: AudioBuffer;
  private readonly kast: BiquadFilterNode; private readonly hard: GainNode; private readonly droog: GainNode; private readonly nat: GainNode; private readonly zend: GainNode;
  private nr = 0; private straks = 0; private vorig: Klinkt = { galm: -1, orgel: -1, helder: -1 };

  /** `motor`: wat je van je toestel hoort; dat galmt binnen mee. */
  constructor(c: BaseAudioContext, motor: AudioNode | null, uit: AudioNode = c.destination) {
    this.c = c; const w = (v: number) => { const g = c.createGain(); g.gain.value = v; return g; }, golf = (h: number[]) => c.createPeriodicWave(new Float32Array(h.length), Float32Array.from(h)); this.pijp = golf(HAND); this.voet = golf(PEDAAL);
    // een zaal van steen en hout: het hoog sterft eerder uit dan het laag, en de eerste weerkaatsing komt pas na een paar honderdste seconde
    const g = c.createBuffer(2, Math.round(c.sampleRate * LANG), c.sampleRate), begin = Math.round(c.sampleRate * 0.018); for (const k of [0, 1]) { const d = g.getChannelData(k); let laag = 0; for (let i = begin; i < d.length; i++) { const t = (i - begin) / c.sampleRate, a = 0.62 * Math.exp(-t * 1.1) + 0.1; laag += a * (Math.random() * 2 - 1 - laag); d[i] = laag * Math.exp(-t * 1.45) * Math.min(1, t * 30 + 0.25); } }
    const zaal = c.createConvolver(); zaal.buffer = g; this.nat = w(0); zaal.connect(this.nat).connect(uit);
    this.wind = c.createBuffer(1, Math.round(c.sampleRate * 0.12), c.sampleRate); { const d = this.wind.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; }
    this.kast = c.createBiquadFilter(); this.kast.type = 'lowpass'; this.kast.frequency.value = 800; this.kast.Q.value = 0.4; this.hard = w(0); this.droog = w(0.5); this.kast.connect(this.hard); this.hard.connect(this.droog).connect(uit); this.hard.connect(zaal); this.zend = w(0); motor?.connect(this.zend); this.zend.connect(zaal);
  }

  private noot(f: number, op: number, lang: number, sterk: number, golf: PeriodicWave) {
    const c = this.c, g = c.createGain(); g.gain.setValueAtTime(0, op); g.gain.linearRampToValueAtTime(sterk, op + 0.045); g.gain.setValueAtTime(sterk, op + lang - 0.03); g.gain.linearRampToValueAtTime(0, op + lang + 0.1); g.connect(this.kast);
    for (const cent of [-2.6, 2.6]) { const o = c.createOscillator(); o.setPeriodicWave(golf); o.frequency.value = f; o.detune.value = cent; o.connect(g); o.start(op); o.stop(op + lang + 0.12); }
    const s = c.createBufferSource(), q = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.wind; q.type = 'bandpass'; q.frequency.value = Math.min(6000, f * 3); q.Q.value = 2; v.gain.value = sterk * 0.35; s.connect(q).connect(v).connect(this.kast); s.start(op); // het tikje lucht als een pijp aanspreekt
  }

  /** Elk beeld. `toon`: de grondtoon van dit moment; `tel`: hoe lang een tel duurt; `tot`: hoeveel seconden tot de volgende tel. */
  stap(k: Klinkt, toon: number, tel: number, tot: number) {
    const c = this.c, nu = c.currentTime, o = this.vorig; if (Math.abs(k.galm - o.galm) + Math.abs(k.orgel - o.orgel) + Math.abs(k.helder - o.helder) > 0.02 || (k.galm + k.orgel === 0 && o.galm + o.orgel > 0)) { this.vorig = { ...k }; this.nat.gain.setTargetAtTime(Math.max(k.galm, k.orgel > 0 ? 0.35 : 0) * 1.1, nu, 0.25); this.zend.gain.setTargetAtTime(k.galm * 0.5, nu, 0.2); this.hard.gain.setTargetAtTime(k.orgel, nu, 0.22); this.droog.gain.setTargetAtTime(0.15 + 0.55 * k.helder * k.orgel, nu, 0.3); this.kast.frequency.setTargetAtTime(500 * 14 ** k.helder, nu, 0.3); }
    if (k.orgel <= 0) { if (this.straks < nu) { this.straks = 0; this.nr = 0; } return; } if (!this.straks) this.straks = nu + 0.04 + tot;
    while (this.straks < nu + 0.25) { const [b, t, a, s, d] = KORAAL[this.nr++ % KORAAL.length], op = Math.max(this.straks, nu + 0.01), lang = tel * 2, f = (n: number) => (toon / 2) * 2 ** (n / 12); this.noot(f(b), op, lang, VOL * 1.5, this.voet); this.noot(f(t), op, lang, VOL, this.pijp); this.noot(f(a), op, lang, VOL, this.pijp); if (d === undefined) this.noot(f(s), op, lang, VOL * 1.3, this.pijp); else { this.noot(f(s), op, tel, VOL * 1.3, this.pijp); this.noot(f(d), op + tel, tel, VOL * 1.2, this.pijp); } this.straks += lang; }
  }
}
