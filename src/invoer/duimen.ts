import { tuning } from '../tuning';

export type Besturing = 'kantelen' | 'duimen';
interface Vinger { x: number; y: number; links: boolean; stip: HTMLElement; begin: number; ver: number }
interface Opties {
  vlak: HTMLElement;
  stippen: [HTMLElement, HTMLElement];
  lokaal(e: PointerEvent): { x: number; y: number; breed: number };
  actief(): boolean;
  tweeTik(): void;
}

const kromme = (x: number) => Math.sign(x) * Math.min(1, Math.abs(x)) ** tuning.duim.macht;

/** Duimen op het scherm. Bij kantelen zijn het twee grote knoppen, anders twee sticks. */
export class Duimen {
  soort: Besturing = 'duimen';
  readonly stand = { bocht: 0, hoogte: 0, gas: 0, rem: 0 };
  gebruikt = { links: false, rechts: false };
  private readonly vingers = new Map<number, Vinger>();
  private tik = { eerste: 0, tweede: 0 };
  private readonly o: Opties;

  constructor(o: Opties) {
    this.o = o;
    const v = o.vlak;
    v.addEventListener('pointerdown', this.neer);
    v.addEventListener('pointermove', this.beweeg);
    for (const t of ['pointerup', 'pointercancel'] as const) v.addEventListener(t, this.los);
    v.addEventListener('contextmenu', e => { if (o.actief()) e.preventDefault(); });
    // houdt Safari tegen bij vegen vanaf de rand, dubbeltikken en knijpen
    v.addEventListener('touchstart', e => { if (o.actief() && !(e.target as Element).closest('button')) e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', e => { if (o.actief()) e.preventDefault(); });
  }

  private readonly neer = (e: PointerEvent) => {
    if (!this.o.actief() || (e.target as Element).closest('button')) return;
    e.preventDefault(); this.o.vlak.setPointerCapture(e.pointerId);
    const p = this.o.lokaal(e), links = p.x < p.breed / 2 || (e.pointerType === 'mouse' && this.soort === 'duimen'), stip = this.o.stippen[links ? 0 : 1];
    this.vingers.set(e.pointerId, { x: p.x, y: p.y, links, stip, begin: e.timeStamp, ver: 0 });
    this.gebruikt[links ? 'links' : 'rechts'] = true;
    stip.style.left = `${p.x}px`; stip.style.top = `${p.y}px`; stip.hidden = this.soort === 'kantelen'; stip.querySelector('i')!.style.transform = ''; // bij kantelen licht de knop zelf op
    if (this.vingers.size === 1) this.tik = { eerste: e.timeStamp, tweede: 0 }; else if (this.vingers.size === 2) this.tik.tweede = e.timeStamp;
    if (this.soort === 'kantelen') this.stand[links ? 'rem' : 'gas'] = 1;
  };

  private readonly beweeg = (e: PointerEvent) => {
    const f = this.vingers.get(e.pointerId); if (!f) return;
    const p = this.o.lokaal(e), R = tuning.duim.straal, l = Math.hypot(p.x - f.x, p.y - f.y), k = l > R ? R / l : 1, dx = (p.x - f.x) * k, dy = (p.y - f.y) * k;
    f.ver = Math.max(f.ver, l);
    if (this.soort === 'kantelen') return;
    f.stip.querySelector('i')!.style.transform = `translate(${f.links ? dx : 0}px,${dy}px)`;
    if (f.links) { this.stand.bocht = kromme(dx / R); this.stand.hoogte = kromme(-dy / R); }
    else { this.stand.gas = Math.max(0, -dy / R); this.stand.rem = Math.max(0, dy / R); }
  };

  private readonly los = (e: PointerEvent) => {
    const f = this.vingers.get(e.pointerId); if (!f) return;
    this.vingers.delete(e.pointerId);
    if (![...this.vingers.values()].some(v => v.links === f.links)) {
      f.stip.hidden = true;
      if (this.soort === 'kantelen') this.stand[f.links ? 'rem' : 'gas'] = 0;
      else if (f.links) this.stand.bocht = this.stand.hoogte = 0; else this.stand.gas = this.stand.rem = 0;
    }
    // tik met twee vingers: samen neer, kort en zonder schuiven
    const { eerste, tweede } = this.tik;
    if (this.soort === 'kantelen' && tweede && tweede - eerste < 180 && e.timeStamp - eerste < 380 && f.ver < 14) { this.tik.tweede = 0; this.o.tweeTik(); }
  };

  get raakt() { return this.vingers.size > 0; }
  /** Of er nu een duim op de rechterhelft staat. */
  get gebruiktNu() { return [...this.vingers.values()].some(v => !v.links); }

  laatLos() {
    this.vingers.clear(); Object.assign(this.stand, { bocht: 0, hoogte: 0, gas: 0, rem: 0 });
    for (const s of this.o.stippen) s.hidden = true;
  }
}
