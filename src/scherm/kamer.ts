// Het racescherm: een nieuwe race openen, meedoen met een code, en wachten tot iedereen klaar is.
import type { Beeld } from '../beeld/beeld';
import type { Bord } from '../online/bord';
import { Kamer, MAX, netteCode, type KamerOren, type Weigering } from '../online/kamer';
import { netteNaam } from '../online/server';
import { BANEN, baanVan, type Baan, type BaanId } from '../route';
import type { Gids } from '../spel/gids';
import { css } from '../spel/kleuren';
import { KORT } from './bord';
import { $ } from './hud';
import type { Kaart } from './kaart';
import { NIETMAG } from './naam';
import { routeKaart } from './routes';

const el = (soort: string, klasse = '', tekst = '') => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.textContent = tekst; return e; };
const WAAROM: Record<Weigering, string> = { leeg: 'Er is geen race met deze code. Klopt de code, en is de race nog open?', vol: `Deze race zit vol. Er kunnen ${MAX} drones mee.`, versie: 'Jullie spelen niet dezelfde versie. Ververs allebei de pagina.', verbinding: 'Verbinden lukt nu niet. Controleer je internet en probeer het nog eens.' };

export interface KamerDoen { klaarzetten(): Promise<void>; oren: KamerOren; begin: BaanId }
export class Kamerscherm {
  kaart: Kaart | null = null; kamer: Kamer | null = null; private getekend: Baan | null = null; private bezig = false;
  private readonly beeld: Beeld; private readonly rustig: boolean; private readonly bord: Bord; private readonly gids: (b: Baan) => Gids; private readonly doen: KamerDoen;
  private readonly naam = $<HTMLInputElement>('kamernaam'); private readonly code = $<HTMLInputElement>('kamercode');

  constructor(beeld: Beeld, rustig: boolean, bord: Bord, gids: (b: Baan) => Gids, doen: KamerDoen) {
    this.beeld = beeld; this.rustig = rustig; this.bord = bord; this.gids = gids; this.doen = doen;
    this.code.oninput = () => { this.code.value = netteCode(this.code.value); this.knoppen(); if (this.code.value.length === 5) this.zeg(''); };
    $('kamervorm').onsubmit = e => { e.preventDefault(); void this.binnen(this.code.value); }; $('kamernieuw').onclick = () => void this.binnen();
    $('zaalroutes').replaceChildren(...BANEN.map(b => { const k = el('button', '', ''); k.append(el('i'), KORT[b.id]); k.onclick = () => this.kamer?.zetBaan(b.id); return k; }));
    $('zaalstart').onclick = () => void this.start(); $('zaaldeel').onclick = () => void this.deel(); $('zaaluit').onclick = () => { this.verlaat(); this.toon(); };
  }

  open(code = '') { if (!this.naam.value) this.naam.value = this.bord.naam; if (code) this.code.value = netteCode(code); this.zeg(''); $('kamer').hidden = false; this.getekend = null; this.toon(); }
  dicht() { $('kamer').hidden = true; this.kaart?.toon(false); this.kaart = this.getekend = null; }
  verlaat() { this.kamer?.sluit(); this.kamer = null; }
  private zeg(t: string) { $('kamerfout').textContent = t; }
  private knoppen() { $<HTMLButtonElement>('kamerin').disabled = this.bezig || this.code.value.length < 5; $<HTMLButtonElement>('kamernieuw').disabled = this.bezig; }

  private async binnen(code?: string) {
    if (this.bezig) return; const n = netteNaam(this.naam.value); this.naam.value = n; if (!n) { this.zeg('Vul eerst je naam in, dan weten je vrienden wie je bent.'); this.naam.focus(); return; }
    this.bezig = true; this.knoppen(); this.zeg('Verbinden'); (document.activeElement as HTMLElement | null)?.blur();
    try { if (n !== this.bord.naam && (await this.bord.noem(n)) === 'mag niet') { this.zeg(NIETMAG); return; } const k = await Kamer.open({ code, naam: this.bord.naam || n, baan: this.doen.begin }, this.doen.oren); if ($('kamer').hidden) { k.sluit(); return; } this.kamer = k; this.code.value = ''; this.zeg(''); }
    catch (e) { this.zeg(WAAROM[(e as Error).message as Weigering] ?? WAAROM.verbinding); }
    finally { this.bezig = false; this.toon(); }
  }
  private async start() {
    const k = this.kamer; if (!k) return; if (k.ik.klaar) { k.zetKlaar(false); return; } await this.doen.klaarzetten(); if (this.kamer !== k) return; if (k.benLeider) k.start(); else k.zetKlaar(true); // de sensor en het geluid mogen alleen vanuit deze tik aan
  }
  private async deel() {
    const code = this.kamer!.code, url = `${location.origin}/#race=${code}`, text = `Race met me mee over Gouda in Rakelings. De code is ${code}.`;
    try { if (navigator.share) { await navigator.share({ title: 'Rakelings', text, url }); return; } await navigator.clipboard.writeText(`${text} ${url}`); $('zaaldeel').textContent = 'Gekopieerd'; setTimeout(() => { $('zaaldeel').textContent = 'Deel'; }, 1800); } catch { /* geannuleerd */ }
  }

  /** Tekent wat er nu is: het begin, of de zaal met iedereen erin. */
  toon() {
    if ($('kamer').hidden) return; const k = this.kamer; $('kamerkeus').hidden = !!k; $('kamerzaal').hidden = !k; this.knoppen(); const b = baanVan(k?.baan ?? this.doen.begin);
    if (this.getekend !== b) { this.kaart?.toon(false); this.kaart = routeKaart(this.beeld, b, this.gids(b), this.rustig, $('kamer')); this.getekend = b; } if (!k) return;
    $('zaalcode').textContent = k.code; const anderen = k.leden.filter(l => l !== k.ik), klaar = anderen.filter(l => l.klaar && !l.bezig).length, bezig = anderen.some(l => l.bezig);
    $('zaalleden').replaceChildren(...k.leden.map(l => { const li = el('li', l === k.ik ? 'jij' : ''), stip = el('i', l.klaar ? 'klaar' : ''); stip.style.setProperty('--k', css(l.kleur)); li.append(stip, el('span', '', l.naam), el('small', '', l.bezig ? 'vliegt' : l === k.leider ? 'start' : l.klaar ? 'klaar' : '')); return li; }));
    [...$('zaalroutes').children].forEach((e, i) => { e.setAttribute('aria-pressed', String(BANEN[i] === b)); (e as HTMLButtonElement).disabled = !k.benLeider; });
    const start = $<HTMLButtonElement>('zaalstart'); start.disabled = !k.verbonden || (k.benLeider && !!anderen.length && !klaar); start.textContent = k.benLeider ? 'Start' : k.ik.klaar ? 'Toch niet klaar' : 'Klaar'; start.classList.toggle('stil', !k.benLeider && k.ik.klaar);
    $('zaalwat').textContent = !k.verbonden ? 'De verbinding is weg. We proberen het opnieuw.' : bezig && !k.benLeider ? 'De race is bezig. De volgende vlieg je mee.' : !anderen.length ? 'Deel de code met je vrienden. Nog niemand? Dan kun je ook alleen starten.' : k.benLeider ? (klaar === anderen.length ? 'Iedereen is klaar.' : klaar ? `${klaar} van de ${anderen.length} zijn klaar. Wie niet klaar is, vliegt niet mee.` : 'Wacht tot er iemand klaar is.') : k.ik.klaar ? `${k.leider.naam} geeft het startsein.` : 'Tik op Klaar als je wilt vliegen.';
  }
}
