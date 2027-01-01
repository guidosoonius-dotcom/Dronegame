// De titel van een nieuw deel van de vlucht, met eronder wat er gebeurt. Staat links bovenin, buiten het midden, en is na een paar tellen weg.
import { $ } from './hud';
import './deel.css';

let klok = 0;
export function toonDeel(kop: string, tekst = '', sec = 3.2) {
  let d = document.getElementById('deel'); if (!d) { d = document.createElement('div'); d.id = 'deel'; d.setAttribute('role', 'status'); d.append(document.createElement('b'), document.createElement('span')); $('spel').append(d); }
  d.querySelector('b')!.textContent = kop; d.querySelector('span')!.textContent = tekst; d.hidden = true; void d.offsetWidth; d.hidden = !kop; clearTimeout(klok); if (kop) klok = window.setTimeout(() => { d.hidden = true; }, sec * 1000);
}
export const deelWeg = () => { const d = document.getElementById('deel'); if (d) d.hidden = true; };
