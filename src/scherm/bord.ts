// Het scorebord: per route de beste takes en de snelste races, van deze week of van altijd.
import type { Beeld } from '../beeld/beeld';
import type { Bord, BordSoort, Rij } from '../online/bord';
import { BANEN, type Baan, type BaanId } from '../route';
import type { Gids } from '../spel/gids';
import { $, nl } from './hud';
import type { Kaart } from './kaart';
import { routeKaart } from './routes';

const el = (soort: string, klasse = '', tekst = '') => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.textContent = tekst; return e; };
export const racetijd = (s: number) => { const c = Math.round(s * 100), m = Math.floor(c / 6000); return m ? `${m}.${String(Math.floor((c % 6000) / 100)).padStart(2, '0')},${String(c % 100).padStart(2, '0')}` : `${nl(c / 100, 2)} s`; };
export const KORT: Record<BaanId, string> = { gracht: 'Gracht', haven: 'Haven', stegen: 'Stegen' };

export class Bordscherm {
  kaart: Kaart | null = null; baan: Baan = BANEN[0]; private soort: BordSoort = 'take'; private week = true; private beurt = 0; private getekend: Baan | null = null;
  private readonly beeld: Beeld; private readonly rustig: boolean; private readonly bord: Bord; private readonly gids: (b: Baan) => Gids;
  constructor(beeld: Beeld, rustig: boolean, bord: Bord, gids: (b: Baan) => Gids) {
    this.beeld = beeld; this.rustig = rustig; this.bord = bord; this.gids = gids;
    $('bordbaan').replaceChildren(...BANEN.map(b => { const k = el('button', '', ''); k.append(el('i'), KORT[b.id]); k.onclick = () => { this.baan = b; void this.toon(); }; return k; }));
    for (const k of $('bordkeus').querySelectorAll('button')) k.onclick = () => { const v = k.dataset.v!; if (v === 'take' || v === 'race') this.soort = v; else this.week = v === 'week'; void this.toon(); };
  }
  open(baan: Baan, soort: BordSoort) { this.baan = baan; this.soort = soort; $('bord').hidden = false; void this.toon(); }
  dicht() { this.beurt++; $('bord').hidden = true; this.kaart?.toon(false); this.kaart = this.getekend = null; }

  private async toon() {
    const beurt = ++this.beurt; [...$('bordbaan').children].forEach((k, i) => k.setAttribute('aria-pressed', String(BANEN[i] === this.baan))); for (const k of $('bordkeus').querySelectorAll('button')) k.setAttribute('aria-pressed', String(k.dataset.v === this.soort || k.dataset.v === (this.week ? 'week' : 'altijd')));
    if (this.getekend !== this.baan) { this.kaart?.toon(false); this.kaart = routeKaart(this.beeld, this.baan, this.gids(this.baan), this.rustig, $('bord')); this.getekend = this.baan; }
    const lijst = $('bordlijst'), tekst = $('bordtekst'); lijst.replaceChildren(); tekst.textContent = 'Scores ophalen'; const s = await this.bord.lees(this.baan.id, this.soort, this.week); if (beurt !== this.beurt) return;
    if (!s) { tekst.textContent = 'Het scorebord is nu niet bereikbaar. Je scores blijven op je toestel staan en gaan later mee.'; return; }
    lijst.replaceChildren(...s.rijen.map(r => this.rij(r))); lijst.scrollTop = 0;
    tekst.textContent = !s.rijen.length ? (this.soort === 'take' ? `Nog geen takes${this.week ? ' deze week' : ''}. Jij kunt de eerste zijn.` : `Nog geen races${this.week ? ' deze week' : ''}. Vlieg een ronde via Samen racen.`)
      : s.jij && !s.rijen.some(r => r.jij) ? `Jij staat ${s.jij.plek}e van ${nl(s.aantal)}, met ${this.waarde(s.jij.waarde)}.` : '';
    lijst.querySelector('.jij')?.scrollIntoView({ block: 'nearest' });
  }
  private waarde(w: number) { return this.soort === 'take' ? nl(w) : racetijd(w / 1000); }
  private rij(r: Rij) { const li = el('li', r.jij ? 'jij' : ''); li.append(el('i', '', String(r.plek)), el('span', '', r.naam), el('b', '', this.waarde(r.waarde))); if (r.jij) li.append(el('span', 'stem', 'Dit ben jij')); return li; }
}
