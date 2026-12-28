// De kaart: Gouda als wit kleimodel, met een vlucht of een route als rode lijn en bijschriften bij de mooiste plekken.
import { Vector3 } from 'three';
import type { Beeld, Stand } from '../beeld/beeld';
import { kadreer, plaats, type Bijschrift, type Vak } from '../spel/kaart';
import type { Houding } from '../spel/opname';
import { $ } from './hud';

const YAW = 0.087, NEUS = -0.66, klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), zacht = (v: number) => v * v * (3 - 2 * v);
interface Label extends Bijschrift { deel: number; el: HTMLElement; stip: SVGCircleElement; streep: SVGLineElement; bij: { x: number; y: number; b: number; h: number } | null }

export class Kaart {
  private readonly beeld: Beeld; private readonly rustig: boolean; private readonly paneel: HTMLElement; private readonly alle: Vector3[]; private readonly lijn: Vector3[]; private readonly labels: Label[];
  private stand!: Stand; private maat = { b: 0, h: 0 }; private tijd = 0; private readonly duur: number;
  private readonly drone: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; private readonly v = new Vector3();

  /** `paneel` is het scherm waar de kaart naast ligt; het vlak met tekst heet daar .slip. */
  constructor(beeld: Beeld, P: { pos: Vector3; tijd: number }[], bij: Bijschrift[], rustig: boolean, paneel: HTMLElement) {
    this.beeld = beeld; this.rustig = rustig; this.paneel = paneel.querySelector<HTMLElement>('.slip')!; const lengte: number[] = [0]; for (let i = 1; i < P.length; i++) lengte.push(lengte[i - 1] + P[i].pos.distanceTo(P[i - 1].pos));
    const deel = (t: number) => { const i = P.findIndex(p => p.tijd >= t); return (i < 0 ? lengte.at(-1)! : lengte[i]) / Math.max(1, lengte.at(-1)!); };
    this.duur = klem(lengte.at(-1)! / 160, 1.8, 3.6); beeld.lint.leg(P.map(p => p.pos.clone().setY(p.pos.y + 1)), 0.5, 0.003);
    const svg = $('kaartlijn'); svg.replaceChildren(); $('bijschriften').replaceChildren();
    this.labels = bij.map(b => {
      const el = document.createElement('p'), ns = 'http://www.w3.org/2000/svg', stip = document.createElementNS(ns, 'circle'), streep = document.createElementNS(ns, 'line'); el.textContent = b.tekst; stip.setAttribute('r', '4'); svg.append(streep, stip); $('bijschriften').append(el);
      return { ...b, deel: deel(b.tijd), el, stip, streep, bij: null };
    });
    this.lijn = P.map(p => p.pos); this.alle = [...this.lijn, ...bij.map(b => b.pos)];
  }

  /** Het vrije stuk van het beeld: naast het vlak met tekst, en onder de rij met niveaus. */
  private get vak(): Vak { const { b, h } = this.maat, links = b > 560 ? this.paneel.offsetWidth : 0, rand = parseFloat(getComputedStyle($('kaartrand')).paddingRight) || 0, rij = this.paneel.querySelector<HTMLElement>('.niveaus'), onder = rij?.offsetHeight ? rij.offsetTop + rij.offsetHeight + 12 : 14; return links ? { l: links + 24, b: onder, r: b - Math.max(14, rand), o: h - 16 } : { l: 14, b: 14, r: b - 14, o: Math.max(h * 0.3, this.paneel.offsetTop + ([...this.paneel.children] as HTMLElement[]).find(e => e.offsetHeight > 4)!.offsetTop - 34) }; }

  legUit(b: number, h: number) {
    this.maat = { b, h }; const v = this.vak, m = Math.min(46, (v.o - v.b) * 0.13); this.stand = kadreer(this.alle, b, h, { l: v.l + 22, r: v.r - 14, b: v.b + m, o: v.o - m }, YAW, NEUS);
    this.beeld.kijk(this.stand, 0); const p = this.labels.map(l => this.opScherm(l.pos)), maten = this.labels.map(l => ({ b: l.el.offsetWidth, h: l.el.offsetHeight }));
    const knoppen = [$('wissel'), $('naarmenu')].filter(k => !k.hidden), slip = this.paneel, rij = slip.querySelector<HTMLElement>('.knoppen')!, dicht = (e: HTMLElement, x = 0, y = 0): Vak => ({ l: x + e.offsetLeft, b: y + e.offsetTop, r: x + e.offsetLeft + e.offsetWidth, o: y + e.offsetTop + e.offsetHeight });
    const P = plaats(p, maten, v, [dicht(rij, slip.offsetLeft, slip.offsetTop), ...knoppen.map(k => dicht(k))], this.lijn.map(q => this.opScherm(q))); this.labels.forEach((l, i) => { l.bij = P[i] && { x: P[i]!.x - p[i].x, y: P[i]!.y - p[i].y, ...maten[i] }; });
  }
  private opScherm(q: Vector3) { this.v.copy(q).project(this.beeld.cam); return { x: ((this.v.x + 1) / 2) * this.maat.b, y: ((1 - this.v.y) / 2) * this.maat.h }; }

  stap(dt: number, klok: number, breed: number, hoog: number) {
    if (breed !== this.maat.b || hoog !== this.maat.h) this.legUit(breed, hoog); this.tijd += dt; const L = this.beeld.lint, D = this.drone;
    const deel = this.rustig ? 1 : zacht(klem((this.tijd - 0.3) / this.duur, 0, 1)), na = this.tijd - this.duur - 1.6, u = this.rustig || na < 0 ? deel : (na / (this.duur * 3.2)) % 1; // daarna vliegt hij je lijn rustig nog eens
    L.toon(true); L.deel = deel; L.op(u, D.pos); L.richting(u, this.v); D.yaw = Math.atan2(-this.v.x, -this.v.z); D.rol = D.klim = 0; D.pos.lerp(this.stand.pos, 0.3); this.beeld.zetDrone(0, D, this.stand.pos.distanceTo(D.pos) * 0.14); // op weg naar de camera, dan hangt hij op dezelfde plek in beeld maar nooit achter een dak
    this.beeld.kijk(this.stand, klok);
    for (const l of this.labels) {
      const aan = !!l.bij && deel >= l.deel - 0.002; for (const e of [l.el, l.stip, l.streep]) e.classList.toggle('aan', aan); if (!l.bij) continue;
      const p = this.opScherm(l.pos), x = p.x + l.bij.x, y = p.y + l.bij.y; l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const qx = klem(p.x, x + 14, x + l.bij.b - 14), qy = klem(p.y, y, y + l.bij.h), zet = (e: Element, a: Record<string, number>) => { for (const k in a) e.setAttribute(k, a[k].toFixed(1)); }; zet(l.stip, { cx: p.x, cy: p.y }); zet(l.streep, { x1: p.x, y1: p.y, x2: qx, y2: qy });
    }
  }
  toon(aan: boolean) { $('kaartrand').hidden = !aan; if (!aan) { this.beeld.lint.toon(false); this.beeld.zetDrone(0, null); } else this.tijd = 99; }
}
