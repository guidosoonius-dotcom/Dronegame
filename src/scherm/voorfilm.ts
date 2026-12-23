// Het laadscherm. Gouda staat er eerst als papieren maquette; de drone vliegt de rode lijn van het startscherm en waar hij langs is, krijgt de stad kleur.
// De beelden komen uit het spel zelf, met de camera van Menubeeld. Als alles binnen is, vloeit het stilstaande beeld dus over in de echte stad en vliegt de drone gewoon door.
// Alles beweegt met transform en dekking via de browser: dat loopt soepel door, ook als de stad intussen gebouwd wordt en de code even geen tijd heeft.
import type { Stijl } from '../beeld/sfeer';
import { FEITEN, TIPS, type Pandnaam } from '../spel/feiten';
import goud from './beeld/goud.avif?url';
import pijpaarde from './beeld/pijpaarde.avif?url';

/** De rode lijn van het startscherm op een iPhone: plek in het beeld (0 tot 1) en hoe ver weg hij daar is. Zo wordt de drone vanzelf kleiner. */
const LIJN: [x: number, y: number, ver: number][] = [[-0.040, 0.732, 11.0], [0.025, 0.691, 14.2], [0.062, 0.666, 17.4], [0.095, 0.650, 20.6], [0.132, 0.642, 23.8], [0.167, 0.637, 26.9], [0.201, 0.634, 30.0], [0.234, 0.632, 33.1], [0.267, 0.631, 36.1], [0.300, 0.631, 39.1], [0.333, 0.631, 41.9], [0.365, 0.631, 44.8], [0.396, 0.632, 47.6], [0.426, 0.633, 50.3], [0.456, 0.634, 53.1], [0.486, 0.635, 55.7], [0.516, 0.635, 58.3], [0.545, 0.636, 60.8], [0.572, 0.638, 63.3], [0.599, 0.641, 65.9], [0.625, 0.645, 68.4], [0.651, 0.651, 70.9], [0.677, 0.658, 73.4], [0.703, 0.667, 75.7], [0.731, 0.679, 77.8], [0.760, 0.692, 79.8], [0.787, 0.700, 82.0]];
/** Vanaf dit deel van zijn lijn vliegt de drone op het startscherm verder. */
export const VERDER = 26 / 60;
/** Panden die in het beeld te zien zijn, met hun plek erin. Een weetje daarover krijgt een ring om het pand. */
const TE_ZIEN: Partial<Record<Pandnaam, [x: number, y: number]>> = { 'Toren van de Sint-Jan': [0.738, 0.632], 'Stadhuis': [0.541, 0.737] };

const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), op = (id: string) => document.getElementById(id)!, STAP = 32, AF = 6.5;
const wacht = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
/** Waar de drone is als hij deel `p` van zijn lijn heeft gevlogen: plek in het beeld, en hoe groot. Staand is alleen het midden van het beeld te zien; dan begint hij daar. */
export function opLijn(p: number, links = innerHeight > innerWidth ? 0.45 : LIJN[0][0]): [x: number, y: number, maat: number] {
  const x = links + klem(p, 0, 1) * (LIJN[LIJN.length - 1][0] - links), i = klem(LIJN.findIndex(l => l[0] >= x), 1, LIJN.length - 1), [a, b] = [LIJN[i - 1], LIJN[i]], k = (x - a[0]) / (b[0] - a[0]);
  return [x, a[1] + (b[1] - a[1]) * k, LIJN[0][2] / (a[2] + (b[2] - a[2]) * k)];
}
/** Een veer zonder doorzwaai: vloeiend naar het doel, ook als dat onderweg verspringt. Geeft plek en vaart na `t` seconden. */
export function veer(p: number, v: number, doel: number, w: number, t: number): [number, number] {
  const c = p - doel, d = v + w * c, e = Math.exp(-w * t), q = doel + (c + d * t) * e; return q >= doel ? [doel, 0] : [q, (d - w * (c + d * t)) * e];
}

class Voorfilm {
  private p = 0; private v = 0; private doel = 0; private w = 1; private t0 = 0; // de veer sinds het laatste doel
  private lopend: Animation[] = []; private rustig = false;
  private rij: [string, string][] = []; private klok = 0; private bezig = false;
  /** Het beeld van de stad is er, of het duurt te lang: vanaf nu mag de rest van de lijn gebruikmaken. */
  klaarOmTeLaden: Promise<unknown> = Promise.resolve();

  begin() {
    this.rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stijl: Stijl = 'goud'; try { if (JSON.parse(localStorage.getItem('rakelings.stap0') ?? '{}').stijl === 'pijpaarde') stijl = 'pijpaarde'; } catch { /* dan het gouden uur */ }
    const voor = op('voor'), kleur = voor.querySelector<HTMLImageElement>('.kleur')!; voor.dataset.stijl = stijl; kleur.src = stijl === 'goud' ? goud : pijpaarde; this.bezig = true;
    this.klaarOmTeLaden = Promise.race([Promise.all([...voor.querySelectorAll('img')].map(i => i.decode().catch(() => 0))), wacht(1500)]).then(() => { voor.classList.add('er'); this.naar(0.07, 1.6); });
    if (!this.rustig) {
      const lucht = voor.querySelector('.lucht')!, hap = document.createElement('div'); hap.className = 'zwerm'; // vallend blad of sneeuw, en een paar vogels die overtrekken
      for (let i = 0; i < (stijl === 'goud' ? 14 : 34); i++) { const b = document.createElement('i'), m = 0.6 + Math.random() * 0.9; b.style.left = `${Math.random() * 112 - 18}%`; b.style.scale = m.toFixed(2); b.style.animationDuration = `${(16 / m).toFixed(1)}s`; b.style.animationDelay = `${(-20 * Math.random()).toFixed(1)}s`; lucht.append(b); }
      [[0, 0, 0.8], [46, 17, 0.7], [88, 6, 0.6], [70, 40, 0.65], [128, 30, 0.55]].forEach(([x, y, m], i) => { const d = voor.querySelector('.duif')!.cloneNode(true) as SVGElement; d.removeAttribute('hidden'); d.style.cssText = `left:${x}px;top:${y}px;scale:${m}`; (d.firstElementChild as SVGElement).style.animationDuration = `${0.2 + 0.03 * i}s`; hap.append(d); }); lucht.append(hap);
    }
    voor.querySelector('.spoor path')!.setAttribute('d', lint()); this.t0 = performance.now();
    // eerst een pand dat je hier ziet staan, daarna alles door elkaar
    const schud = <T>(a: T[]) => a.map(x => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]), panden = Object.entries(FEITEN), hier = schud(panden.filter(([n]) => n in TE_ZIEN)), rest = schud([...panden.filter(([n]) => !(n in TE_ZIEN)), ...TIPS]);
    this.rij = [hier[0], rest[0], hier[1], ...rest.slice(1)]; this.weetje();
    op('menu').addEventListener('pointerdown', this.tik);
  }

  /** `deel` van 0 tot 1 en hoe vlug hij daar ongeveer moet zijn, in seconden. */
  naar(deel: number, sec: number) {
    if (!this.bezig) return; const [p, v] = this.nu(); if (deel <= this.doel && deel < 1) return;
    this.p = p; this.v = v; this.doel = deel; this.w = AF / sec; this.t0 = performance.now(); (op('laadbalk') as HTMLProgressElement).value = deel; this.speel(sec);
  }
  private nu() { return veer(this.p, this.v, this.doel, this.w, (performance.now() - this.t0) / 1000); }

  /** Zet de hele beweging tot het doel in één keer klaar; daarna heeft de browser ons niet meer nodig. */
  private speel(sec: number, verder = 0) {
    const plek = Array.from({ length: STAP + 1 }, (_, i) => opLijn(veer(this.p, this.v, this.doel, this.w, (i / STAP) * sec)[0])), voor = op('voor'), oud = this.lopend;
    const zet = (wat: string, f: (l: [number, number, number], i: number) => string) => voor.querySelector(wat)!.animate(plek.map((l, i) => ({ transform: f(l, i) })), { duration: sec * 1000, fill: 'forwards' });
    const rand = ([x]: [number, number, number], i: number) => (x + 0.035 - 1 + verder * (i / STAP) ** 1.5) * 50; // het venster is twee beelden breed
    this.lopend = [zet('.venster', (l, i) => `translateX(${rand(l, i)}%)`), zet('.venster>div', (l, i) => `translateX(${-rand(l, i)}%)`), zet('.spoor', ([x]) => `translateX(${(x - 1) * 100}%)`), zet('.spoor>svg', ([x]) => `translateX(${(1 - x) * 100}%)`), zet('.toestel', ([x, y, m]) => `translate(${x * 100}%,${y * 100}%) scale(${m})`)];
    for (const a of oud) a.cancel();
  }

  /** Laat de browser eerst een beeld tekenen. Daarna mag de code gerust een tijdje bezig zijn. */
  adem() { return new Promise<void>(r => { const ga = () => { clearTimeout(t); setTimeout(r, 0); }, t = setTimeout(r, 120); requestAnimationFrame(() => requestAnimationFrame(ga)); }); }

  /** De stad is klaar: de drone vliegt naar de voet van de toren en de laatste huizen krijgen kleur. */
  async land() { if (!this.bezig) return; const [p, v] = this.nu(), sec = 0.45 + 0.75 * (1 - p); this.p = p; this.v = v; this.doel = 1; this.w = AF / sec; this.t0 = performance.now(); this.speel(sec, 0.42); await wacht(sec * 1000); }
  /** Het stilstaande beeld lost op in de echte stad. */
  weg() {
    this.bezig = false; clearInterval(this.klok); op('menu').removeEventListener('pointerdown', this.tik); const v = op('voor');
    v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: this.rustig ? 200 : 800, easing: 'ease-in-out', fill: 'forwards' }).finished.finally(() => v.remove());
  }
  /** Laden lukt niet: alles staat stil en de melding komt op de plek van het weetje. */
  mis(tekst: string) { this.bezig = false; clearInterval(this.klok); op('laadbalk').hidden = true; op('pandring').hidden = true; op('weetkop').textContent = 'Dat ging mis'; op('laadtekst').textContent = tekst; for (const a of this.lopend) a.pause(); }

  private weetje() {
    clearInterval(this.klok); this.klok = window.setInterval(() => this.weetje(), 6000); const [kop, tekst] = this.rij.shift()!; this.rij.push([kop, tekst]); op('weetkop').textContent = kop; op('laadtekst').textContent = tekst;
    const plek = TE_ZIEN[kop as Pandnaam], ring = op('pandring'); ring.hidden = !plek; if (plek) { ring.style.left = `${plek[0] * 100}%`; ring.style.top = `${plek[1] * 100}%`; }
    for (const [e, ms] of [[op('weet'), 420], [ring, 700]] as const) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-out' });
  }

  /** Een tik op de stad: daar vliegen duiven op, en je krijgt het volgende weetje. */
  private readonly tik = (e: PointerEvent) => {
    if (!this.bezig || (e.target as Element).closest('a')) return; this.weetje(); if (this.rustig) return;
    const voor = op('voor'), r = voor.getBoundingClientRect(), bron = voor.querySelector('.duif')!;
    for (let i = 0; i < 9; i++) {
      const d = bron.cloneNode(true) as SVGElement, [a, b, c] = [Math.random(), Math.random(), Math.random()], kant = i % 2 ? 1 : -1, x = kant * (60 + 260 * a), y = -(170 + 260 * b); d.removeAttribute('hidden');
      d.style.left = `${e.clientX - r.left + (a - 0.5) * 44}px`; d.style.top = `${e.clientY - r.top + (c - 0.5) * 18}px`; voor.append(d);
      const f = Array.from({ length: 13 }, (_, k) => { const t = k / 12; return { transform: `translate(${x * t ** 1.25}px,${y * (1 - (1 - t) ** 1.7)}px) scale(${(0.8 + 0.35 * c) * (1 - 0.72 * t)})`, opacity: t < 0.7 ? 1 : (1 - t) / 0.3 }; });
      d.animate(f, { duration: 1500 + 900 * c, delay: 70 * i * b, fill: 'both' }).finished.finally(() => d.remove());
    }
  };
}

/** De lijn als lint dat smaller wordt in de verte, getekend op een vel van 1000 bij 750. */
function lint(): string {
  const rand = (kant: number) => Array.from({ length: 61 }, (_, i) => { const L = LIJN[0][0], [x, y, m] = opLijn(i / 60, L), [a, b] = opLijn(i / 60 + 0.01, L), [c, d] = opLijn(i / 60 - 0.01, L), hx = (a - c) * 1000, hy = (b - d) * 750, l = Math.hypot(hx, hy) || 1, dik = (1.75 + 4.4 * m) * klem(0.25 + i / 9, 0, 1); return `${(x * 1000 - (hy / l) * dik * kant).toFixed(1)} ${(y * 750 + (hx / l) * dik * kant).toFixed(1)}`; });
  return `M${rand(1).join('L')}L${rand(-1).reverse().join('L')}Z`;
}

export const voorfilm = new Voorfilm();
