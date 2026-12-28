// De foto's van je take. Haal je een opdracht, dan bewaart het spel het beeld van dat moment, laat het even zien en zet het op de uitslag.
// Een foto is een verkleinde kopie van het beeld dat er net staat; dat kost bijna niets en er gaat niets het toestel uit. In het album (album.ts) kun je ze later terugzien.
import { zeg } from '../taal';
import { $ } from './hud';

export const FOTO = { b: 400, h: 250 };
export interface Foto { nummer: number; tijd: number; doek: HTMLCanvasElement }
/** Waar de foto om draait: het midden en de hoogte in delen van het beeld. Zonder uitsnede is het hele beeld de foto. */
export interface Uitsnede { x: number; y: number; h: number }

/** Een uitsnede van het beeld dat nu op het scherm staat. Alleen direct na het tekenen: daarna is het beeld alweer weg. */
export function kiek(bron: HTMLCanvasElement, u: Uitsnede = { x: 0.5, y: 0.5, h: 1 }): HTMLCanvasElement {
  const doek = document.createElement('canvas'), k = FOTO.b / FOTO.h, B = bron.width, H = bron.height, h = Math.min(H, B / k, Math.max(0.36, u.h) * H), b = h * k; doek.width = FOTO.b; doek.height = FOTO.h;
  doek.getContext('2d')?.drawImage(bron, Math.min(B - b, Math.max(0, u.x * B - b / 2)), Math.min(H - h, Math.max(0, u.y * H - h / 2)), b, h, 0, 0, FOTO.b, FOTO.h); return doek;
}

export class Fotorol {
  fotos: Foto[] = [];
  private klok = 0;

  leeg() { this.fotos = []; this.weg(); }
  weg() { clearTimeout(this.klok); $('kiek').hidden = true; }
  /** Na het terugspoelen zijn de momenten van daarna niet gebeurd. */
  terug(tijd: number) { this.fotos = this.fotos.filter(f => f.tijd <= tijd); this.weg(); }
  van(nummer: number) { return this.fotos.filter(f => f.nummer === nummer).map(f => f.doek); }

  /** Bewaart de foto en laat hem even zien, rechts onder je opdracht. */
  toon(f: Foto, kop: string, sub: string, klaar: boolean) {
    this.fotos.push(f); const e = $('kiek'), [b, s] = $('kiektekst').children; e.querySelector('canvas')?.remove(); e.prepend(f.doek); b.textContent = kop; s.textContent = sub; e.classList.toggle('klaar', klaar); e.classList.remove('uit'); e.hidden = true; void e.offsetWidth; e.hidden = false;
    clearTimeout(this.klok); this.klok = window.setTimeout(() => { e.classList.add('uit'); this.klok = window.setTimeout(() => { e.hidden = true; }, 320); }, klaar ? 3800 : 2500);
  }
}

/** Een lijstje met foto's die elkaar afwisselen, als dia's. */
export function dias(doeken: HTMLCanvasElement[], rustig: boolean): HTMLElement {
  const e = document.createElement('span'), n = doeken.length, D = 1900; e.className = 'dias'; e.append(...doeken); if (n < 2) return e;
  doeken.forEach((d, i) => { if (rustig) { d.hidden = i < n - 1; return; } if (i) d.animate([{ opacity: 0 }, { opacity: 0, offset: i / n }, { opacity: 1, offset: i / n + 0.05 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], { duration: D * n, iterations: Infinity }); });
  return e;
}
export const GEHAALD = zeg('Opdracht gehaald', 'Mission complete');
