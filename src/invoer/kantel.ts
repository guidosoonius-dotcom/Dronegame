import { omhoog, type Richting } from './hoeken';

export type Toegang = 'ja' | 'geweigerd' | 'geen';
type MetToestemming = { requestPermission?: () => Promise<'granted' | 'denied'> };

/** Leest de stand van het toestel. iOS voegt gyroscoop en versnellingsmeter hiervoor zelf samen. */
export class Kantel {
  u: Richting | null = null;
  tijdstip = 0; // moment van de laatste meting, op dezelfde klok als performance.now()
  hz = 0;
  private luistert = false;

  static get mogelijk() { return typeof DeviceOrientationEvent !== 'undefined' && navigator.maxTouchPoints > 0; }

  private readonly bij = (e: DeviceOrientationEvent) => {
    if (e.beta === null || e.gamma === null) return;
    const nu = e.timeStamp || performance.now(), dt = nu - this.tijdstip;
    if (dt > 0 && dt < 500) this.hz += (1000 / dt - this.hz) * 0.05;
    this.tijdstip = nu; this.u = omhoog(e.beta, e.gamma);
  };

  /** Moet rechtstreeks vanuit een tik worden aangeroepen, anders weigert iOS de vraag. */
  async vraag(): Promise<Toegang> {
    if (!Kantel.mogelijk) return 'geen';
    const vraag = (DeviceOrientationEvent as unknown as MetToestemming).requestPermission;
    if (vraag) { try { if ((await vraag.call(DeviceOrientationEvent)) !== 'granted') return 'geweigerd'; } catch { return 'geweigerd'; } }
    if (!this.luistert) { addEventListener('deviceorientation', this.bij); this.luistert = true; }
    for (let i = 0; i < 24 && !this.u; i++) await new Promise(r => setTimeout(r, 50)); // toestellen zonder sensor melden niets
    if (this.u) return 'ja';
    this.stop(); return 'geen';
  }

  stop() { removeEventListener('deviceorientation', this.bij); this.luistert = false; this.u = null; this.hz = 0; }
}
