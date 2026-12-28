// De soundtrack vliegt mee: rustig in het menu, open zodra je vertrekt, met slagwerk als je vaart en flow hebt, en als een band die blijft hangen als je crasht.
import type { Stijl } from './beeld/sfeer';
import { PARTITUUR, type Nummer } from './partituur';
import { tuning } from './tuning';

export type Moment = 'rust' | 'straks' | 'vlucht' | 'klap' | 'terug' | 'leeg' | 'pauze';
/** `hard` en `slag` gaan van 0 tot 1, `open` is tot welke hoogte je alles hoort (hertz), `loop` hoe snel de band loopt, `vlot` hoe snel het daarheen gaat (seconden). */
export interface Menging { hard: number; slag: number; open: number; loop: number; vlot: number }

const klem = (v: number) => Math.min(1, Math.max(0, v));
const VAST: Record<Exclude<Moment, 'vlucht'>, Menging> = {
  rust: { hard: 0.6, slag: 0, open: 5200, loop: 1, vlot: 0.5 },
  straks: { hard: 0.55, slag: 0, open: 420, loop: 1, vlot: 0.28 }, // je hangt klaar: de muziek houdt de adem in
  klap: { hard: 0.85, slag: 0, open: 260, loop: 0.42, vlot: 0.07 },
  terug: { hard: 0.8, slag: 0, open: 900, loop: 0.8, vlot: 0.22 },
  leeg: { hard: 0, slag: 0.4, open: 500, loop: 0.05, vlot: 0.42 },
  pauze: { hard: 0.35, slag: 0, open: 480, loop: 1, vlot: 0.15 },
};
/** Hoe de muziek klinkt bij wat je doet. `alles`: de hele band speelt, in een race en als je net een record vloog. */
export function meng(m: Moment, vaart: number, flow: number, alles: boolean): Menging {
  if (m === 'rust' && alles) return { hard: 0.8, slag: 0.9, open: 12000, loop: 1, vlot: 0.3 };
  if (m !== 'vlucht') return VAST[m];
  const v = klem(vaart / tuning.vlucht.kruis); return { hard: 1, slag: alles ? 1 : klem(0.1 + 0.36 * v * v + 0.2 * (flow - 1)), open: 1800 * 10 ** v, loop: 1, vlot: 0.35 };
}

/** Waar de band is op klokslag `t`, ook als hij net vertraagt of weer op gang komt. */
export interface Band { op: number; bij: number; van: number; naar: number; tau: number }
export function bandOp(b: Band, t: number, [begin, eind]: readonly [number, number]): number {
  const d = Math.max(0, t - b.op), p = b.bij + b.naar * d + (b.van - b.naar) * b.tau * (1 - Math.exp(-d / b.tau)); return p < eind ? p : begin + ((p - begin) % (eind - begin));
}
/** Van waar tot waar een nummer rondloopt. */
export const lus = (n: Pick<Nummer, 'maten'>): [number, number] => [n.maten[0], n.maten[n.maten.length - 1]];
/** Hoe lang het vanaf `plek` nog duurt tot de volgende tel. */
export function totTel(plek: number, maten: readonly number[]): number {
  let i = maten.length - 2; while (i > 0 && maten[i] > plek) i--;
  const tel = (maten[i + 1] - maten[i]) / 4, x = (plek - maten[i]) / tel; return (Math.ceil(x - 1e-6) - x) * tel;
}

interface Deck { n: Nummer; bron: AudioBufferSourceNode[]; vaag: GainNode[]; buffers: AudioBuffer[]; band: Band }
const HARD = 0.5; // zo blijven klokken, wind en motor erboven te horen

export class Muziek {
  private c: AudioContext | null = null; private zeef!: BiquadFilterNode; private hard!: GainNode; private duik!: GainNode; private lagen: GainNode[] = [];
  private deck: Deck | null = null; private nummer: Nummer | null = null; private bezig: Nummer | null = null; private bytes: { n: Nummer; p: Promise<ArrayBuffer[]> } | null = null;
  /** Hoe ver de muziek op de achtergrond moet blijven, van 0 tot 1: in de kerk speelt het orgel. */
  demp = 0; private gedempt = 0;
  private mag = false; private vorige: Menging | null = null; private moment: Moment = 'rust'; private laatst = -1;

  /** De grondtoon van het klokkenspel op dit moment. */
  get toon() { const p = this.plek; let t = 523.25; if (this.deck) for (const [vanaf, hertz] of this.deck.n.toon) if (p >= vanaf) t = hertz; return t; }
  get speelt() { return !!this.deck; }
  /** Hoe lang een tel nu duurt, en hoe lang het duurt tot de volgende maat. */
  get maat(): { tel: number; tot: number } { const d = this.deck; if (!d) return { tel: 0.535, tot: 0 }; const m = d.n.maten, p = this.plek; let i = m.length - 2; while (i > 0 && m[i] > p) i--; return { tel: (m[i + 1] - m[i]) / 4, tot: Math.max(0, m[i + 1] - p) }; }
  /** Waar het nummer nu is, in seconden. */
  get plek() { return this.deck && this.c ? bandOp(this.deck.band, this.c.currentTime, lus(this.deck.n)) : 0; }

  get aan() { return this.mag; }
  set aan(v: boolean) { if (v === this.mag) return; this.mag = v; if (v) this.leg(); else { this.stopDeck(0.25); this.bytes = null; } }
  /** Bij elk moment van de dag hoort een nummer. Ophalen mag vast; klinken doet het pas na een tik. */
  kies(stijl: Stijl) { this.nummer = PARTITUUR[stijl] ?? PARTITUUR.goud ?? null; this.leg(); }

  koppel(c: AudioContext) {
    this.c = c; const w = (v: number) => { const g = c.createGain(); g.gain.value = v; return g; };
    this.zeef = c.createBiquadFilter(); this.zeef.type = 'lowpass'; this.zeef.Q.value = 0.5; this.zeef.frequency.value = 400; this.hard = w(0); this.duik = w(HARD); this.lagen = [w(1), w(0)];
    for (const l of this.lagen) l.connect(this.zeef); this.zeef.connect(this.hard).connect(this.duik).connect(c.destination); this.leg();
  }

  private haal(n: Nummer) {
    if (this.bytes?.n !== n) this.bytes = { n, p: Promise.all([n.melodie, n.slag].map(async u => { const r = await fetch(u); if (!r.ok) throw new Error(`muziek ${r.status}`); return r.arrayBuffer(); })) }; return this.bytes.p;
  }
  private leg() {
    const n = this.nummer, c = this.c; if (!n || !this.mag || this.bezig === n || this.deck?.n === n) return; const p = this.haal(n); p.catch(() => {}); if (!c) return; this.bezig = n;
    void p.then(d => Promise.all(d.map(b => c.decodeAudioData(b)))).then(b => { if (this.nummer === n && this.mag) { this.begin(n, b, n.maten[0], c.currentTime + 0.05, 0.9); this.vorige = null; } }, () => {}) // zonder muziek vlieg je net zo goed
      .finally(() => { if (this.bytes?.n === n) this.bytes = null; if (this.bezig === n) this.bezig = null; if (this.nummer !== n) this.leg(); });
  }
  private stopDeck(uit: number, op = this.c?.currentTime ?? 0) { const d = this.deck; if (!d) return; this.deck = null; for (const g of d.vaag) { g.gain.setValueAtTime(1, op); g.gain.linearRampToValueAtTime(0, op + uit); } for (const s of d.bron) s.stop(op + uit + 0.02); }
  /** Beide lagen starten op dezelfde klokslag, dus ze lopen voor altijd gelijk. */
  private begin(n: Nummer, buffers: AudioBuffer[], bij: number, op: number, uit: number) {
    const c = this.c!; this.stopDeck(uit, op); const vaag: GainNode[] = [], bron = buffers.map((b, i) => {
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = lus(n); g.gain.setValueAtTime(0, op); g.gain.linearRampToValueAtTime(1, op + 0.02); s.connect(g).connect(this.lagen[i]); s.start(op, bij); vaag.push(g); return s;
    });
    this.deck = { n, bron, vaag, buffers, band: { op, bij, van: 1, naar: 1, tau: 1 } };
  }

  /** Je vertrekt: op de eerstvolgende tel begint het thema van voren af aan. Zo valt de climax steeds op hetzelfde stuk van de route. */
  thema() { const d = this.deck, c = this.c; if (!d || !c) return this.leg(); const nu = c.currentTime + 0.03; this.begin(d.n, d.buffers, d.n.maten[0], nu + (d.band.naar === 1 ? totTel(bandOp(d.band, nu, lus(d.n)), d.n.maten) : 0), 0.05); }

  /** Elk beeld: wat je doet, hoe hard je gaat, en je flow van 1 tot 5. */
  volg(m: Moment, vaart: number, flow: number, alles: boolean) {
    const c = this.c, d = this.deck; if (!c || !d) return; if (this.moment === 'leeg' && m !== 'leeg') { this.begin(d.n, d.buffers, d.n.maten[0], c.currentTime + 0.05, 0.05); this.vorige = null; }
    const nieuw = m !== this.moment || !this.vorige || Math.abs(this.demp - this.gedempt) > 0.04, w = meng(m, vaart, flow, alles), z = this.demp, g = z ? { ...w, hard: w.hard * (1 - 0.88 * z), open: Math.min(w.open, 18000 * 0.035 ** z) } : w, o = this.vorige, nu = c.currentTime; this.moment = m;
    if (!nieuw && (nu - this.laatst < 0.09 || (Math.abs(g.slag - o!.slag) < 0.02 && Math.abs(g.open / o!.open - 1) < 0.04 && g.hard === o!.hard))) return;
    const t = nu + 0.02; this.laatst = nu; this.vorige = g; this.gedempt = z; this.hard.gain.setTargetAtTime(g.hard, t, g.vlot); this.lagen[1].gain.setTargetAtTime(g.slag, t, g.vlot * 1.6); this.zeef.frequency.setTargetAtTime(Math.min(g.open, c.sampleRate * 0.45), t, g.vlot);
    const b = this.deck!.band; if (g.loop !== b.naar) { const e = Math.exp(-Math.max(0, t - b.op) / b.tau); this.deck!.band = { op: t, bij: bandOp(b, t, lus(d.n)), van: b.naar + (b.van - b.naar) * e, naar: g.loop, tau: g.vlot }; for (const s of this.deck!.bron) s.playbackRate.setTargetAtTime(g.loop, t, g.vlot); }
  }
  /** Even wat zachter, zodat je het carillon hoort. */
  wijk(lang = 1) { if (!this.c || !this.deck) return; const t = this.c.currentTime, g = this.duik.gain; g.cancelScheduledValues(t); g.setTargetAtTime(HARD * 0.5, t, 0.03); g.setTargetAtTime(HARD, t + lang, 0.45); }
}
