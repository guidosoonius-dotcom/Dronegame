// Het leven in Amstelveen: het verkeer met zijn lampen, de verkeerslichten, en de mensen. De modellen komen pas binnen als het menu er al staat; tot die tijd zijn de straten even leeg.
import * as THREE from 'three';
import { Gloed } from '../../beeld/gloed';
import type { Blik } from '../../beeld/keuze';
import type { Levend, Podium } from '../../beeld/levend';
import type { Stijl } from '../../beeld/sfeer';
import { adem, stapel, warm } from '../../beeld/stapel';
import { Vlakvuller } from '../../beeld/vlakvuller';
import { Volkbeeld, type MensKop } from '../../beeld/volk';
import { Pakket } from '../../beeld/vormen';
import { beeldVan, pakUit } from '../../stad/halen';
import type { Wie } from '../../stad/dieren';
import type { Stad } from '../../stad/uitpakken';
import { licht } from '../stad/kruisen';
import { PLEK } from '../spel/vondsten';
import { balletje, TERRAS } from '../stad/terras';
import type { Maker } from '../stad/maker';
import { SOORT, type Verkeer, type Wagen } from '../stad/verkeer';
import type { Volk } from '../stad/volk';
import { garagewagens } from '../stad/garage';
import { LENZEN } from '../stad/wegdek';
import beeldenFoto from './data/beelden.webp?url';
import beeldenUrl from './data/beelden.txt?url';
import bermFoto from './data/berm.webp?url';
import mensenFoto from './data/mensen.webp?url';
import mensenUrl from './data/mensen.txt?url';
import rietUrl from './data/riet.txt?url';
import wagensFoto from './data/wagens.webp?url';
import wagensUrl from './data/wagens.txt?url';
import { Ballon } from './ballon';
import { Beelden, type BeeldKop } from './beelden';
import { Berm } from './berm';
import { Binnen, overal, type Binnenwerk } from './binnen';
import { Wagenpark, type WagenKop } from './wagenpark';

/** Wat src/amstelveen/stad/inrichting.ts en uitpakken.ts meegeven. */
export interface Inwoners { verkeer: Verkeer; volk: Volk; eenden: Float32Array; maker: Maker; binnen: Binnenwerk }

const LAMP = [[9, 0.45, 0.2], [9, 4, 0.25], [0.4, 7, 3]] as const;

class Straatleven implements Levend {
  private readonly p: Podium; private readonly i: Inwoners; private readonly gloed: Gloed; private park: Wagenpark | null = null; private volk: Volkbeeld | null = null; private berm: Berm | null = null; private beelden: Beelden | null = null; private readonly bus: Wagen | undefined; private readonly binnen: Binnen; private readonly ballon: Ballon; private geruis = 0; private readonly podium: Podium; private readonly blad = { value: null as THREE.Texture | null }; private readonly bijlicht = { value: new THREE.Vector4(0, -99, 0, 0) };
  private readonly kegel = new THREE.Frustum(); private readonly kijk = new THREE.Matrix4();
  constructor(p: Podium, i: Inwoners) { this.p = p; this.i = i; this.podium = overal(p); this.binnen = new Binnen(p, new Vlakvuller(p.gl), i.binnen); this.ballon = new Ballon(p, i.maker.ballon); this.gloed = new Gloed(p); p.u.uBeelden = this.blad; p.u.uBijlicht = this.bijlicht; this.bus = i.verkeer.wagens.find(w => w.soort === SOORT.lijnbus && w.plaat < 8); void this.haal().catch(e => console.warn('Het verkeer bleef weg:', e)); }

  private async haal() {
    const vul = new Vlakvuller(this.p.gl), [plek, groen] = await Promise.all([pakUit(rietUrl), beeldVan(bermFoto)]), berm = new Berm(this.p, vul, new Int16Array(plek), groen); await warm(this.p, berm.beelden); berm.toon(); this.berm = berm;
    const [rauw, foto] = await Promise.all([pakUit(wagensUrl), beeldVan(wagensFoto)]); await adem();
    const lagen = stapel(vul, foto, 14, 512, i => (i < 8 ? [1024 + (i % 4) * 256, 1536 + (i >> 2) * 256] : [(i - 8) * 256, 2048])); await adem();
    const park = new Wagenpark(this.podium, new Pakket<WagenKop>(rauw), lagen, [...this.i.verkeer.wagens, ...garagewagens()]); await warm(this.p, park.beelden); this.park = park;
    const [vormen, blad] = await Promise.all([pakUit(beeldenUrl), beeldVan(beeldenFoto)]), t = new THREE.Texture(blad); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true; this.blad.value = t; const beelden = new Beelden(this.p, new Pakket<BeeldKop>(vormen), this.i.eenden); await warm(this.p, beelden.beelden); beelden.toon(); this.beelden = beelden; await adem();
    const [lijven, huid] = await Promise.all([pakUit(mensenUrl), beeldVan(mensenFoto)]); await adem(); const pak = new Pakket<MensKop>(lijven), n = pak.kop.lagen, vellen = stapel(vul, huid, n, 512, i => [((n + (i >> 2)) % 4) * 512 + (i % 2) * 256, ((n + (i >> 2)) >> 2) * 512 + ((i % 4) >> 1) * 256]); await adem();
    const volk = new Volkbeeld(this.podium, pak, vellen, this.i.volk.mensen); await warm(this.p, volk.beelden); this.volk = volk;
  }

  stap(tijd: number, b: Blik, wie: Wie) {
    const { verkeer, maker } = this.i, wit = (this.p.u.uEffen.value as number) > 0.5, g = this.gloed, cam = this.p.cam.position, donker = this.p.u.uLampen.value as number; verkeer.stap(tijd); const klok = verkeer.lichtklok;
    if (!(this.p.u.uEffen.value as number)) for (const l of LENZEN) {
      const dx = cam.x - l.x, dy = -cam.z - l.y, d = Math.hypot(dx, dy); if (d > 260) continue; const voor = (Math.cos(l.kijkt) * dx + Math.sin(l.kijkt) * dy) / Math.max(d, 0.1); if (voor < 0.12) continue; const { kleur, rest } = licht(l.kruis, l.fase, klok);
      if (l.loopt ? l.plek !== (kleur === 2 ? 2 : 0) || (kleur === 2 && rest < 4 && klok % 0.8 > 0.45) : l.plek !== kleur) continue; const [r, gr, bl] = LAMP[l.plek]; g.zet(l.x, l.h, -l.y, l.maat * 1.02, r, gr, bl, -1); const k = (0.10 + 0.32 * donker) * voor; g.zet(l.x, l.h, -l.y, l.maat * 6, r * k, gr * k, bl * k, 0.5);
    }
    if (Math.hypot(cam.x - TERRAS.tafeltennis.x, cam.z + TERRAS.tafeltennis.y) < 45) { const [x, y, z] = balletje(tijd); g.zet(x, y, z, 0.034, 0.9 + donker, 0.88 + donker, 0.8 + donker, -1); }
    this.kegel.setFromProjectionMatrix(this.kijk.multiplyMatrices(this.p.cam.projectionMatrix, this.p.cam.matrixWorldInverse));
    maker.stap(tijd, wie); this.geruis = maker.geruis(cam); maker.bijlicht(cam, donker, this.bijlicht.value); this.binnen.kooi.value = maker.kooi; this.binnen.stap(this.kegel); const { dicht, garage, atrium } = this.binnen; this.ballon.stap(this.kegel, !dicht); if (!dicht && !wit) maker.lichten(g, cam, donker, tijd); if (!dicht) { this.berm?.stap(b, cam); this.beelden?.stap(tijd, b, cam, donker, g); } this.park?.stap(b, cam, tijd, donker, g, this.kegel, !dicht, garage); if (this.bus) { const { x, z, h, w } = this.bus; PLEK.bus[0] = x + Math.sin(w) * 5; PLEK.bus[1] = h + 2.6; PLEK.bus[2] = z + Math.cos(w) * 5; } if (this.volk) { this.i.volk.stap(tijd, klok, wie); this.volk.stap(b, cam, donker, g, this.kegel, !dicht, garage || atrium); } g.klaar();
  }
  sfeer(stijl: Stijl) { this.i.maker.sfeer(stijl === 'pijpaarde'); }
  get gerommel() { return Math.max(this.beelden?.gerommel ?? 0, this.geruis); } // een vliegtuig, of de brander van de ballon
  get dicht() { return this.binnen.dicht; }
}

export const bouwLevend = (p: Podium, s: Stad): Levend | null => new Straatleven(p, s.levend as Inwoners);
