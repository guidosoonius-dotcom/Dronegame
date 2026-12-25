// Het lijstje met verstopte dingen: wat je vond met het verhaal erbij, en van de rest alleen dat het er nog is.
import { VONDSTEN, ZOEK } from '../spel/vondsten';
import { zeg } from '../taal';
import { $ } from './hud';

export function toonVondsten(gevonden: readonly string[]) {
  const er = VONDSTEN.filter(v => gevonden.includes(v.id)), over = VONDSTEN.length - er.length, regel = (kop: string, tekst: string, klasse = '') => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); li.className = klasse; b.textContent = kop; s.textContent = tekst; li.append(b, s); return li; };
  $('vondsten').replaceChildren(...er.map(v => regel(v.kop, v.tekst)), ...(over ? [regel(zeg(`Nog ${over} te vinden`, `${over} more to find`), ZOEK + (VONDSTEN.some(v => v.stijl && !gevonden.includes(v.id)) ? zeg(' En eentje houdt van sneeuw.', ' And one of them loves snow.') : ''), 'over')] : []));
  $<HTMLDialogElement>('vondstvel').showModal();
}
