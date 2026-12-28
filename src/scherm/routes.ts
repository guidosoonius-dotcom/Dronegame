// Het keuzescherm: links een tegel per route met de opdrachten van de gekozen route eronder, rechts de gekozen route als rode lijn over het witte kleimodel van de stad.
import { Vector3 } from 'three';
import type { Beeld } from '../beeld/beeld';
import { baanStand, type Bewaard } from '../opslag';
import { BANEN, baanVan, type Baan } from '../route';
import { gekozen, knoppenIn, tegels } from './tegels';
import type { Gids } from '../spel/gids';
import type { Bijschrift } from '../spel/kaart';
import { merken, SOORTNAAM } from '../spel/opdrachten';
import { heet, zeg } from '../taal';
import { $, nl } from './hud';
import { Kaart } from './kaart';
import { teken } from './teken';

const el = (soort: string, klasse = '', tekst = '') => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.textContent = tekst; return e; };
export const trio = (gehaald: boolean[]) => { const t = el('span', 'trio'); t.append(...[0, 1, 2].map(i => el('i', gehaald[i] ? 'aan' : '')), el('span', 'stem', zeg(`${gehaald.filter(Boolean).length} van 3 opdrachten gehaald`, `${gehaald.filter(Boolean).length} of 3 missions complete`))); return t; };

/** Bijschriften voor een route: de plekken van de opdrachten, elk één keer, op het punt van de lijn waar je er het dichtst bij bent. */
export function routeLabels(b: Baan, g: Gids): Bijschrift[] {
  const uit: Bijschrift[] = [{ tekst: 'Start', pos: b.start.pos.clone(), tijd: 0 }];
  for (const o of b.opdrachten) for (const m of merken(o)) if (!uit.some(x => x.tekst === heet(m.naam))) uit.push({ tekst: heet(m.naam), pos: m.pos, tijd: g.dichtstOver(m.pos.x, m.pos.z) });
  return uit;
}

/** Een route als rode lijn over het witte kleimodel, naast een scherm met tekst. */
export function routeKaart(beeld: Beeld, b: Baan, g: Gids, rustig: boolean, paneel: HTMLElement): Kaart {
  const P: { pos: Vector3; tijd: number }[] = []; for (let s = 0; s <= g.lengte; s += 2) P.push({ pos: g.op(Math.min(s, g.lengte - 0.01), new Vector3()), tijd: s }); $('kaartrand').hidden = false; return new Kaart(beeld, P, routeLabels(b, g), rustig, paneel);
}

export class Routes {
  baan: Baan; kaart: Kaart | null = null;
  private readonly beeld: Beeld; private readonly rustig: boolean; private readonly bewaard: Bewaard; private readonly gids: (b: Baan) => Gids;
  constructor(beeld: Beeld, rustig: boolean, bewaard: Bewaard, gids: (b: Baan) => Gids) { this.beeld = beeld; this.rustig = rustig; this.bewaard = bewaard; this.gids = gids; this.baan = baanVan(bewaard.baan); }

  open() { $('routes').hidden = false; this.kies(baanVan(this.bewaard.baan)); }
  dicht() { $('routes').hidden = true; this.kaart?.toon(false); this.kaart = null; }

  private kies(b: Baan) {
    this.baan = b; const S = baanStand(this.bewaard, b.id), g = this.gids(b);
    if (!$('routelijst').childElementCount) tegels($('routelijst'), x => { if (x !== this.baan) this.kies(x); }, () => trio([])); gekozen($('routelijst'), b);
    knoppenIn($('routelijst')).forEach((e, i) => e.querySelector('.trio')!.replaceWith(trio(baanStand(this.bewaard, BANEN[i].id).gehaald)));
    $('routenaam').textContent = b.naam; $('routenaam').style.setProperty('--n', String(b.naam.length)); $('routezwaar').textContent = b.zwaar; $('routezwaar').hidden = b.niveau !== undefined; if (b.niveau !== undefined) $('routerace').after($('routebeste')); /* het niveau staat al boven de tegels, en die kosten hoogte */ $('routewat').textContent = b.wat; const beste = [S.shot && `${zeg('Beste take', 'Best take')} ${nl(S.shot.punten)}`, S.race && `${zeg('snelste race', b.niveau === undefined ? 'fastest race' : 'best race')} ${nl(S.race.tijd, 1)} s`].filter(Boolean).join(b.niveau === undefined ? ', ' : '\n'); $('routebeste').textContent = beste; $('routebeste').hidden = !beste;
    $('opdrachten').replaceChildren(...b.opdrachten.map((o, i) => { const li = el('li', S.gehaald[i] ? 'aan' : ''); li.append(teken(o.soort, S.gehaald[i]), el('span', 'stem', `${SOORTNAAM[o.soort]}${S.gehaald[i] ? zeg(', gehaald', ', complete') : ''}: `), el('span', '', o.tekst.replace(/(\w)-(\w)/g, '$1\u2060-\u2060$2'))); return li; })); // geen regeleinde midden in Sint-Jan
    $('routerace').hidden = !S.shot;
    this.kaart?.toon(false); this.kaart = routeKaart(this.beeld, b, g, this.rustig, $('routes'));
  }
}
