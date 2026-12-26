// Het leven in Delft: de mensen, boten en kramen zoals in Gouda, met daarbij het verkeer uit Amstelveen, de tram, en verkeerslichten die op de tram letten. De auto's komen pas binnen als het menu er al staat.
import { Wagenpark, type WagenKop } from '../../amstelveen/beeld/wagenpark';
import wagensFoto from '../../amstelveen/beeld/data/wagens.webp?url';
import wagensUrl from '../../amstelveen/beeld/data/wagens.txt?url';
import type { Gloed } from '../../beeld/gloed';
import type { Blik } from '../../beeld/keuze';
import { Stadsleven, type Levend, type Podium } from '../../beeld/levend';
import { adem, stapel, warm } from '../../beeld/stapel';
import { Vlakvuller } from '../../beeld/vlakvuller';
import { Pakket } from '../../beeld/vormen';
import { wagenSchaduw as gewoneSchaduw } from '../../amstelveen/beeld/shaders/wagen';
import type { Wie } from '../../stad/dieren';
import { beeldVan, pakUit } from '../../stad/halen';
import { maakWagen } from '../../stad/rijden';
import type { Stad } from '../../stad/uitpakken';
import { LENZEN } from '../stad/spullen';
import { ROEREND } from '../stad/verstopt';
import { licht } from '../stad/kruisen';
import { Verkeer } from '../stad/verkeer';
import { wagenSchaduw } from './shaders/schaduw';
import { PLEK } from '../spel/vondsten';
import { Grapjes } from '../../beeld/grapjes';
import { Trambeeld } from './tram';

const LAMP = [[9, 0.45, 0.2], [9, 4, 0.25], [0.4, 7, 3]] as const;

class Delftsleven extends Stadsleven {
  private readonly verkeer: Verkeer; private readonly tram: Trambeeld; private readonly grapjes: Grapjes; private park: Wagenpark | null = null;
  constructor(p: Podium, s: Stad) {
    super(p, s.groepen, false); p.u.uBeelden = { value: null }; const g = s.groepen.find(g => g.auto);
    this.verkeer = new Verkeer(g ? Array.from({ length: g.plek.length / 4 }, (_, i) => maakWagen(0, 900 + i, { x: g.plek[i * 4], h: 0.02, z: g.plek[i * 4 + 2], w: g.plek[i * 4 + 3] })) : []); this.tram = new Trambeeld(p); this.grapjes = new Grapjes(p, ROEREND); void this.haalAutos().catch(e => console.warn("De auto's bleven weg:", e));
  }
  private async haalAutos() {
    const p = this.p, q: Podium = { gl: p.gl, cam: p.cam, wereld: p.wereld, u: p.u, spiegelt: p.spiegelt, mat: (s, e) => p.mat(s === gewoneSchaduw ? wagenSchaduw : s, e), zet: (o, orde) => p.zet(o, orde) }, [rauw, foto] = await Promise.all([pakUit(wagensUrl), beeldVan(wagensFoto)]); await adem();
    const lagen = stapel(new Vlakvuller(p.gl), foto, 14, 512, i => (i < 8 ? [1024 + (i % 4) * 256, 1536 + (i >> 2) * 256] : [(i - 8) * 256, 2048])); await adem(); const park = new Wagenpark(q, new Pakket<WagenKop>(rauw), lagen, this.verkeer.wagens, 300); await warm(p, park.beelden); this.park = park;
  }

  /** Er rijden vier trams met een drone op een tegel; je vindt hem op de dichtstbijzijnde. */
  private zoekTegel(cam: { x: number; z: number }) { const k = this.tram.bakken; let best = Infinity; for (let i = 0; i < k.length; i += 4) { const d = Math.hypot(k[i] - cam.x, k[i + 2] - cam.z); if (d < best) { best = d; PLEK.tegel[0] = k[i]; PLEK.tegel[1] = k[i + 1] + 1; PLEK.tegel[2] = k[i + 2]; } } }

  protected erbij(tijd: number, b: Blik, _wie: Wie, g: Gloed) {
    const { verkeer, p } = this, cam = p.cam.position, donker = p.u.uLampen.value as number; verkeer.stap(tijd); const klok = verkeer.lichtklok; this.tram.stap(b, cam, klok, donker, g, this.kegel); this.grapjes.stap(cam, tijd, this.kegel); this.zoekTegel(cam); this.park?.stap(b, cam, tijd, donker, g, this.kegel); if (p.u.uEffen.value as number) return;
    for (const l of LENZEN) {
      const dx = cam.x - l.x, dy = -cam.z - l.y, d = Math.hypot(dx, dy); if (d > 220) continue; const voor = (Math.cos(l.kijkt) * dx + Math.sin(l.kijkt) * dy) / Math.max(d, 0.1); if (voor < 0.12) continue; const { kleur, rest } = licht(l.kruis, klok);
      if (l.loopt ? l.plek !== (kleur ? 0 : 2) || (!kleur && rest < 4 && klok % 0.8 > 0.45) : l.plek !== kleur) continue; const [r, gr, bl] = LAMP[l.plek], k = (0.1 + 0.32 * donker) * voor; g.zet(l.x, l.h, -l.y, l.maat * 1.02, r, gr, bl, -1); g.zet(l.x, l.h, -l.y, l.maat * 6, r * k, gr * k, bl * k, 0.5); // wie oversteekt heeft groen als de auto's stilstaan
    }
  }
}

export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Delftsleven(p, s);
