// Het venster waarin je je naam kiest. Ligt los van het spel, dus ook goed te lezen als het toetsenbord het toestel rechtop zet.
import type { Bord } from '../online/bord';
import { netteNaam } from '../online/server';
import { zeg } from '../taal';
import { $ } from './hud';

let klaar: ((goed: boolean) => void) | null = null;
/** Vraagt om een naam en laat hem controleren. Geeft `false` als iemand het venster sluit. */
export function vraagNaam(bord: Bord): Promise<boolean> {
  const v = $<HTMLDialogElement>('naamvel'), veld = $<HTMLInputElement>('naamveld'); veld.value = bord.naam; $('naamfout').textContent = ''; v.showModal(); veld.focus(); veld.select(); klaar?.(false);
  return new Promise(k => { klaar = k; });
}
export const NIETMAG = zeg('Deze naam kan niet. Kies een andere.', 'This name isn\'t allowed. Pick another one.');
export function koppelNaam(bord: Bord) {
  const v = $<HTMLDialogElement>('naamvel'), veld = $<HTMLInputElement>('naamveld'), fout = $('naamfout'), knop = $<HTMLButtonElement>('naamgoed'); const af = (goed: boolean) => { const k = klaar; klaar = null; if (v.open) v.close(); k?.(goed); };
  $('naamvorm').onsubmit = async e => {
    e.preventDefault(); const n = netteNaam(veld.value); veld.value = n; if (!n) { fout.textContent = zeg('Vul een naam in van een of meer letters.', 'Enter a name of one or more letters.'); return; }
    knop.disabled = true; const r = await bord.noem(n); knop.disabled = false; if (r === 'mag niet') { fout.textContent = NIETMAG; veld.select(); return; } af(true);
  };
  $('naamniet').onclick = () => af(false); v.onclose = () => af(false);
}
