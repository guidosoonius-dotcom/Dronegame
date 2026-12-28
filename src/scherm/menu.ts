// Het startscherm. De menupunten zijn gewone knoppen; de rode lijn in de stad loopt precies door hun punten,
// draait dan om de toren van de Sint-Jan en eindigt bij de drone, onder het album. Elke schermmaat krijgt zo zijn eigen lijn.
import { Vector3 } from 'three';
import type { Beeld, Stand } from '../beeld/beeld';
import type { Stijl } from '../beeld/sfeer';
import { PLAATS } from '../plaats';
import type { Houding } from '../spel/opname';
import { $ } from './hud';

const TOREN = new Vector3(...PLAATS.menu.toren), OOG = new Vector3(...PLAATS.menu.oog), NEUS = PLAATS.menu.neus, LAAG = PLAATS.menu.laag, MIDDEN = PLAATS.menu.midden, DRAAI = PLAATS.menu.draai, VER = PLAATS.menu.ver, G = Math.PI / 180;
/** Het rondje om de spits: hoogte, afstand en richting, gerekend vanaf een camera die naar het noorden kijkt; `draai` draait het mee met een andere camera. */
const RONDJE = [[0, 11.5, 85], [4, 11, 30], [8, 11, -35], [11.5, 11, -100], [14.5, 11, -165], [17, 12, 135]].map(([h, r, g]) => new Vector3(TOREN.x + r * Math.cos((g + DRAAI) * G), TOREN.y + h, TOREN.z + r * Math.sin((g + DRAAI) * G)));
const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), zacht = (v: number) => v * v * (3 - 2 * v);

export const menuAvond = (s: Stijl) => (s === 'goud' ? 0.08 : 0.4);

/** Het schuifje op het startscherm: tikken wisselt, slepen kan ook. */
export function koppelSchuif(el: HTMLElement, lees: () => boolean, zet: (aan: boolean) => void) {
  let van = 0, gesleept = false; const naar = (aan: boolean) => { if (aan !== lees()) zet(aan); };
  el.addEventListener('pointerdown', e => { van = e.clientX; gesleept = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (el.hasPointerCapture(e.pointerId) && Math.abs(e.clientX - van) > 14) { gesleept = true; naar(e.clientX > van); van = e.clientX; } });
  el.addEventListener('click', () => { if (gesleept) gesleept = false; else naar(!lees()); });
}

export class Menubeeld {
  private readonly beeld: Beeld; private readonly rustig: boolean;
  private stand: Stand = { pos: OOG, yaw: 0, neus: NEUS, hoek: 1, schuif: 0, hef: 0 };
  private staand = false; private tijd = 0; private duur = 2.8; private vanaf = 0; private opzij = 0;
  private readonly drone: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; private readonly raak = new Vector3();
  /** Staan de instellingen open? Dan schuift de toren naar de rand. */
  open = false;

  constructor(beeld: Beeld, rustig: boolean) {
    this.beeld = beeld; this.rustig = rustig; const opnieuw = () => { if (!$('menu').hidden) this.legUit(); };
    new ResizeObserver(opnieuw).observe($('start')); new ResizeObserver(opnieuw).observe($('menu')); new ResizeObserver(opnieuw).observe($('onder')); void document.fonts.ready.then(opnieuw);
  }

  /** De lijn begint opnieuw te lopen; na een vlucht wat vlotter dan de eerste keer. `vanaf`: zo ver was de drone op het laadscherm al. */
  begin(eerste: boolean, vanaf = 0) { this.tijd = 0; this.duur = eerste ? 2.8 - 0.8 * vanaf : 1.5; this.vanaf = vanaf; this.opzij = 0; this.beeld.lint.deel = vanaf; this.legUit(); }

  legUit() {
    const m = $('menu').getBoundingClientRect(), b = m.width, h = m.height; if (!b || !h) return;
    const haltes = [...document.querySelectorAll('#start .punt')].map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => ({ x: (r.left + r.width / 2 - m.left) / b, y: (r.top + r.height / 2 - m.top) / h })); if (!haltes.length) return;
    // liggend staat de toren rechts, staand onderaan met het menu in de lucht erboven
    const staand = (this.staand = h > b), f = staand ? Math.min(h, b * 2.2) : b * 0.832, tx = staand ? 0.68 : 0.738, dx = TOREN.x - OOG.x, dz = OOG.z - TOREN.z;
    const onder = ($('onder').offsetTop - 16) / h; // het rondje blijft boven de knoppen onderaan
    this.stand = { pos: OOG, yaw: -(Math.atan2(dx, dz) - Math.atan(((tx - 0.5) * b) / f)), neus: NEUS, hoek: 2 * Math.atan(b / 2 / f), schuif: 0, hef: staand ? -Math.max(0, Math.min(0.12 + (MIDDEN * f) / h, onder - 0.5 - (LAAG * f) / h)) : 0 };
    const uit = (x: number, y: number, diep: number) => this.beeld.uitScherm(this.stand, x, y, diep), eerste = haltes[0], laatste = haltes.at(-1)!;
    const laag = 0.5 - this.stand.hef + (LAAG * f) / h; // zo hoog begint het rondje op het scherm
    const lijn = staand
      ? [uit(-0.08, eerste.y - 0.1, 24), uit(eerste.x * 0.55, eerste.y - 0.05, 26), ...haltes.map((p, i) => uit(p.x, p.y, 28 + i * 7)), uit(laatste.x + 0.05, laatste.y + (laag - laatste.y) * 0.62, 60), uit(tx - 0.3, laag + 0.005, 74)]
      : [uit(-0.04, eerste.y + 0.14, 11), ...haltes.map(p => uit(p.x, p.y, 12 + 90 * p.x)), ...(laatste.x < 0.68 ? [uit((laatste.x + 0.79) / 2, laatste.y + (laag - laatste.y) * 0.45, (48 + 45 * laatste.x) * VER)] : [])]; // halverwege het laatste menupunt en het rondje; twee punten vlak bij elkaar geven een knik
    lijn.push(...RONDJE, ...(staand ? [uit(0.78, 0.585 - this.stand.hef * 0.1, 62), uit(0.8, 0.52, 50), uit(0.86, 0.45, 38)] : [uit(0.8, 0.455, 66), uit(0.885, 0.47, 56), uit(0.952, 0.435, 40)]));
    this.beeld.lint.leg(lijn, 0.07, (staand ? 1.7 : 1.5) * klem(b / (staand ? 393 : 852), 1, 1.6) / f);
  }

  stap(dt: number, klok: number) {
    this.tijd += dt; const B = this.beeld, L = B.lint, deel = this.rustig ? 1 : this.vanaf + (1 - this.vanaf) * zacht(klem(this.tijd / this.duur, 0, 1)), D = this.drone; L.deel = deel; L.toon(true);
    L.op(deel, D.pos); L.richting(deel, this.raak); D.yaw = Math.atan2(-this.raak.x, -this.raak.z);
    const hangt = this.rustig ? 0 : klem((this.tijd - this.duur) / 1.2, 0, 1); D.klim = -0.4 + 0.12 * Math.sin(klok * 1.1) * hangt; D.rol = 0.4 + 0.1 * Math.sin(klok * 0.8) * hangt; D.pos.y += 0.12 * Math.sin(klok * 1.7) * hangt; D.pos.x += 0.1 * Math.sin(klok * 1.2) * hangt;
    B.zetDrone(0, D, 4.4);
    const doel = this.open && !this.staand ? 1 : 0; this.opzij = this.rustig ? doel : this.opzij + (doel - this.opzij) * (1 - Math.exp(-6 * dt)); const o = this.opzij, s = this.stand;
    B.kijk(o > 0.001 ? { ...s, hoek: 2 * Math.atan(Math.tan(s.hoek / 2) / (1 + 0.25 * o)), schuif: s.schuif + 0.05 * o, hef: s.hef - 0.03 * o } : s, klok);
  }
  weg() { this.beeld.lint.toon(false); this.beeld.zetDrone(0, null); }
}
