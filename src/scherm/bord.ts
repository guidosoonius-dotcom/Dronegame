// Het scorebord: per route de beste takes en de snelste races, van deze week of van altijd.
import type { Beeld } from '../beeld/beeld';
import type { Bord, BordSoort, Rij } from '../online/bord';
import { BANEN, KORT, type Baan } from '../route';
import { halte } from './halte';
import type { Gids } from '../spel/gids';
import { EN, rang, zeg } from '../taal';
import { $, nl } from './hud';
import type { Kaart } from './kaart';
import { routeKaart } from './routes';

const el = (soort: string, klasse = '', tekst = '') => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.textContent = tekst; return e; };
export const racetijd = (s: number) => { const c = Math.round(s * 100), m = Math.floor(c / 6000); return m ? `${m}${EN ? ':' : '.'}${String(Math.floor((c % 6000) / 100)).padStart(2, '0')}${EN ? '.' : ','}${String(c % 100).padStart(2, '0')}` : `${nl(c / 100, 2)} s`; };

export class Bordscherm {
  kaart: Kaart | null = null; baan: Baan = BANEN[0]; private soort: BordSoort = 'take'; private week = true; private beurt = 0; private getekend: Baan | null = null;
  private readonly beeld: Beeld; private readonly rustig: boolean; private readonly bord: Bord; private readonly gids: (b: Baan) => Gids;
  constructor(beeld: Beeld, rustig: boolean, bord: Bord, gids: (b: Baan) => Gids) {
    this.beeld = beeld; this.rustig = rustig; this.bord = bord; this.gids = gids;
    $('bordbaan').replaceChildren(...BANEN.map(b => { const k = el('button', halte(b.id), ''); k.append(el('i'), KORT[b.id]); k.onclick = () => { this.baan = b; void this.toon(); }; return k; }));
    for (const k of $('bordkeus').querySelectorAll('button')) k.onclick = () => { const v = k.dataset.v!; if (v === 'take' || v === 'race') this.soort = v; else this.week = v === 'week'; void this.toon(); };
  }
  open(baan: Baan, soort: BordSoort) { this.baan = baan; this.soort = soort; $('bord').hidden = false; void this.toon(); }
  dicht() { this.beurt++; $('bord').hidden = true; this.kaart?.toon(false); this.kaart = this.getekend = null; }

  private async toon() {
    const beurt = ++this.beurt; [...$('bordbaan').children].forEach((k, i) => k.setAttribute('aria-pressed', String(BANEN[i] === this.baan))); for (const k of $('bordkeus').querySelectorAll('button')) k.setAttribute('aria-pressed', String(k.dataset.v === this.soort || k.dataset.v === (this.week ? 'week' : 'altijd')));
    if (this.getekend !== this.baan) { this.kaart?.toon(false); this.kaart = routeKaart(this.beeld, this.baan, this.gids(this.baan), this.rustig, $('bord')); this.getekend = this.baan; }
    const lijst = $('bordlijst'), tekst = $('bordtekst'); lijst.replaceChildren(); tekst.textContent = zeg('Scores ophalen', 'Fetching scores'); const s = await this.bord.lees(this.baan.id, this.soort, this.week); if (beurt !== this.beurt) return;
    if (!s) { tekst.textContent = zeg('Het scorebord is nu niet bereikbaar. Je scores blijven op je toestel staan en gaan later mee.', 'The scoreboard can\'t be reached right now. Your scores stay on your device and will be sent later.'); return; }
    lijst.replaceChildren(...s.rijen.map(r => this.rij(r))); lijst.scrollTop = 0;
    tekst.textContent = !s.rijen.length ? (this.soort === 'take' ? zeg(`Nog geen takes${this.week ? ' deze week' : ''}. Jij kunt de eerste zijn.`, `No takes yet${this.week ? ' this week' : ''}. You could be the first.`) : zeg(`Nog geen races${this.week ? ' deze week' : ''}. Vlieg een ronde via Samen racen.`, `No races yet${this.week ? ' this week' : ''}. Fly a lap from Race together.`))
      : s.jij && !s.rijen.some(r => r.jij) ? zeg(`Jij staat ${rang(s.jij.plek)} van ${nl(s.aantal)}, met ${this.waarde(s.jij.waarde)}.`, `You are ${rang(s.jij.plek)} of ${nl(s.aantal)}, with ${this.waarde(s.jij.waarde)}.`) : '';
    lijst.querySelector('.jij')?.scrollIntoView({ block: 'nearest' });
  }
  private waarde(w: number) { return this.soort === 'take' ? nl(w) : racetijd(w / 1000); }
  private rij(r: Rij) { const li = el('li', r.jij ? 'jij' : ''); li.append(el('i', '', String(r.plek)), el('span', '', r.naam), el('b', '', this.waarde(r.waarde))); if (r.jij) li.append(el('span', 'stem', zeg('Dit ben jij', 'This is you'))); return li; }
}
