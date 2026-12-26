// Het leven in Waddinxveen: de mensen, dieren en boten zoals in Gouda, met daarbij het verkeer uit Amstelveen dat hier op de hefbrug let, de brug die opengaat als er een drone of een schip aankomt, en de treinen. De auto's komen pas binnen als het menu er al staat.
import { Wagenpark, type WagenKop } from '../../amstelveen/beeld/wagenpark';
import wagensFoto from '../../amstelveen/beeld/data/wagens.webp?url';
import wagensUrl from '../../amstelveen/beeld/data/wagens.txt?url';
import { wagenSchaduw as gewoneSchaduw } from '../../amstelveen/beeld/shaders/wagen';
import type { Gloed } from '../../beeld/gloed';
import { Grapjes } from '../../beeld/grapjes';
import type { Blik } from '../../beeld/keuze';
import { Stadsleven, type Levend, type Podium } from '../../beeld/levend';
import type { Stijl } from '../../beeld/sfeer';
import { BRON } from '../../beeld/spullen';
import { adem, stapel, warm } from '../../beeld/stapel';
import { Vlakvuller } from '../../beeld/vlakvuller';
import { Pakket } from '../../beeld/vormen';
import type { Wie } from '../../stad/dieren';
import { beeldVan, pakUit } from '../../stad/halen';
import type { Rit } from '../../stad/leven';
import { maakWagen } from '../../stad/rijden';
import type { Stad } from '../../stad/uitpakken';
import { PLEK } from '../spel/vondsten';
import { HEF, hefStap, opGouwe, SCHIP } from '../stad/hef';
import { BRUG } from '../stad/hefbrug';
import { FIETSLIJNEN, RAND, TREKKERLIJN } from '../stad/kruisen';
import { LENZEN } from '../stad/seinen';
import { treinStap } from '../stad/trein';
import { Verkeer, type Rijder } from '../stad/verkeer';
import { KAT, ROEREND } from '../stad/verstopt';
import { Hefbeeld } from './hef';
import polderFoto from './later/spullen-polder.webp?url';
import polderUrl from './later/spullen-polder.txt?url';
import { wagenSchaduw } from './shaders/schaduw';
import { Treinbeeld } from './trein';
import { Trekkerbeeld } from './trekker';

const LAMP = [[9, 0.45, 0.2], [9, 4, 0.25], [0.4, 7, 3]] as const;

BRON.polder = [polderUrl, polderFoto]; // koeien, schapen, reigers en jachten

class Waddinxleven extends Stadsleven {
  private readonly hef: Hefbeeld; private readonly trein: Treinbeeld; private readonly verkeer: Verkeer; private readonly trekker: Trekkerbeeld; private readonly grapjes: Grapjes; private readonly boer: Rijder; private readonly fietsers: { rit: Rit; nr: number; y: number }[] = []; private park: Wagenpark | null = null; private vorig = -1; private rommel = 0;
  constructor(p: Podium, s: Stad) {
    super(p, s.groepen, false); p.u.uBeelden = { value: null }; this.hef = new Hefbeeld(p); this.trein = new Treinbeeld(p); this.trekker = new Trekkerbeeld(p); this.grapjes = new Grapjes(p, ROEREND); const g = s.groepen.find(g => g.auto);
    this.verkeer = new Verkeer(g ? Array.from({ length: g.plek.length / 4 }, (_, i) => maakWagen(0, 900 + i, { x: g.plek[i * 4], h: g.plek[i * 4 + 1] + 0.02, z: g.plek[i * 4 + 2], w: g.plek[i * 4 + 3] })) : []); this.boer = this.verkeer.rijders.find(r => r.b.lang === TREKKERLIJN.lang)!;
    for (const { rit } of s.groepen) for (const r of rit ?? []) if (FIETSLIJNEN.includes(r.lijn) || r.lijn === TREKKERLIJN) this.fietsers.push({ rit: r, nr: r.lijn === TREKKERLIJN ? -1 : r.start, y: r.y }); this.rijdMee(); void this.haalAutos().catch(e => console.warn("De auto's bleven weg:", e)).then(() => this.spullen.haal('polder'));
  }
  get gerommel() { return this.rommel; }
  override sfeer(stijl: Stijl) { super.sfeer(stijl); this.grapjes.sfeer(stijl); }
  /** Drie grapjes rijden, varen of glijden: houd bij waar ze zijn (src/waddinxveen/spel/vondsten.ts). */
  private volg() { const { w } = this.boer, s = opGouwe(SCHIP.s + 1.5, SCHIP.rechts); PLEK.trekker[0] = w.x; PLEK.trekker[1] = w.h < -9 ? -99 : w.h + 1.9; PLEK.trekker[2] = w.z; PLEK.schip[0] = s.x; PLEK.schip[1] = 2.9; PLEK.schip[2] = -s.y; PLEK.kat[0] = KAT.x; PLEK.kat[2] = -KAT.y; }

  private async haalAutos() {
    const p = this.p, [rauw, foto] = await Promise.all([pakUit(wagensUrl), beeldVan(wagensFoto)]); await adem();
    const lagen = stapel(new Vlakvuller(p.gl), foto, 14, 512, i => (i < 8 ? [1024 + (i % 4) * 256, 1536 + (i >> 2) * 256] : [(i - 8) * 256, 2048])); await adem(); const q: Podium = { gl: p.gl, cam: p.cam, wereld: p.wereld, u: p.u, spiegelt: p.spiegelt, mat: (s, e) => p.mat(s === gewoneSchaduw ? wagenSchaduw : s, e), zet: (o, orde) => p.zet(o, orde) }, park = new Wagenpark(q, new Pakket<WagenKop>(rauw), lagen, this.verkeer.wagens, 300); await warm(p, park.beelden); this.park = park;
  }
  /** De fietsers en de boer rijden in het verkeer mee: hun plek op het rondje komt uit verkeer.ts, en wie stilstaat zet een voet aan de grond. Voorbij de rand van de kaart zie je ze niet. */
  private rijdMee() { const { verkeer: v, boer } = this; for (const { rit, nr, y } of this.fietsers) if (nr < 0) { rit.start = boer.w.weg; rit.y = boer.w.h < -9 ? -60 : y; } else { const f = v.fietsen[nr]; rit.start = v.fiets(nr); rit.rust = f.rust; rit.y = Math.max(Math.abs(f.x), Math.abs(f.z)) > RAND ? -60 : y; } }

  protected erbij(tijd: number, b: Blik, wie: Wie, g: Gloed) {
    const { p, verkeer } = this, cam = p.cam.position, donker = p.u.uLampen.value as number, dt = this.vorig < 0 ? 0 : Math.min(0.1, Math.max(0, tijd - this.vorig)); this.vorig = tijd;
    const drone = wie ? { x: wie.x, y: -wie.z, h: wie.y } : null, oog = { x: cam.x, y: -cam.z }; verkeer.stap(tijd); this.rijdMee(); if (dt) { hefStap(dt, drone, oog); treinStap(dt, drone, oog); }
    this.hef.stap(cam, tijd, donker, g, this.kegel); this.trein.stap(cam, tijd, donker, g, this.kegel); this.trekker.stap(this.boer, cam, tijd, donker, g, this.kegel); this.grapjes.stap(cam, tijd, this.kegel); this.volg(); this.park?.stap(b, cam, tijd, donker, g, this.kegel);
    const ver = Math.hypot(cam.x - BRUG.x, cam.y - 20, cam.z + BRUG.y); this.rommel += (Math.max((Math.abs(HEF.snel) / 4) * Math.max(0, 1 - ver / 170) * 0.5, this.trein.dreun * 0.6) - this.rommel) * Math.min(1, dt * 3);
    if (ver > 260 || (p.u.uEffen.value as number)) return; const { kleur } = verkeer.regeling; // en wat er aan de stoplichten brandt
    for (const l of LENZEN) { if (l.plek !== (l.nr < 0 ? 0 : kleur[l.nr])) continue; const dx = cam.x - l.x, dy = -cam.z - l.y, d = Math.hypot(dx, dy), voor = (Math.cos(l.kijkt) * dx + Math.sin(l.kijkt) * dy) / Math.max(d, 0.1); if (voor < 0.12) continue; const [r, gr, bl] = LAMP[l.plek], k = (0.1 + 0.32 * donker) * voor; g.zet(l.x, l.h, -l.y, l.maat * 1.02, r, gr, bl, -1); g.zet(l.x, l.h, -l.y, l.maat * 6, r * k, gr * k, bl * k, 0.5); }
  }
}

export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Waddinxleven(p, s);
