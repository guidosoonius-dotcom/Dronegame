// Het lijstje met verstopte dingen: wat je vond met het verhaal erbij, en van de rest alleen dat het er nog is.
import type { Stijl } from '../beeld/sfeer';
import { MAKER, MAKERS, VONDSTEN, ZOEK, type Vondst } from '../spel/vondsten';
import { zeg } from '../taal';
import { $, portret } from './hud';

/** Hoeveel je er van een rijtje hebt. */
export const hoeveel = (l: readonly Vondst[], gevonden: readonly string[]) => l.filter(v => gevonden.includes(v.id)).length;

export function toonVondsten(gevonden: readonly string[], stijl: Stijl) {
  const er = VONDSTEN.filter(v => gevonden.includes(v.id)), over = VONDSTEN.length - er.length, maker = MAKERS.filter(v => gevonden.includes(v.id)), regel = (kop: string, tekst: string, klasse = '', beeld?: string) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); li.className = klasse; b.textContent = kop; s.textContent = tekst; li.append(b, s); if (beeld) li.prepend(portret(beeld)); return li; };
  $('vondsten').replaceChildren(...er.map(v => regel(v.kop, v.tekst)), ...(over ? [regel(zeg(`Nog ${over} te vinden`, `${over} more to find`), ZOEK + (VONDSTEN.some(v => v.stijl && !gevonden.includes(v.id)) ? zeg(' En eentje houdt van sneeuw.', ' And one of them loves snow.') : ''), 'over')] : []), ...(MAKERS.length ? [regel(`${MAKERS[0].kop}: ${zeg(`${maker.length} van ${MAKERS.length}`, `${maker.length} of ${MAKERS.length}`)}`, [...maker.map(v => v.tekst), maker.length < MAKERS.length ? MAKER.zoek : MAKER.klaar].join(' '), maker.length ? '' : 'over', maker[0]?.beeld?.[stijl])] : []));
  $<HTMLDialogElement>('vondstvel').showModal();
}
